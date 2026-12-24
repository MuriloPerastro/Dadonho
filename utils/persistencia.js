const {
    ChannelType,
    PermissionFlagsBits
} = require("discord.js");

const {
    lerConfiguracoes,
    salvarConfiguracoes,
    obterConfiguracao
} = require("./configuracoes");

// Backup das configurações em uma mensagem do Discord, mas somente em canal
// privado (ou no canal explicitamente definido em DADONHO_CONFIG_CHANNEL_ID).
// Isso faz canal/bônus/cargos sobreviverem a deploys que apagam a pasta dados/.
const MARCA = "DADONHO_CONFIG_V1";
const LIMITE_PARTE = 1500;
const MAX_CANAIS_BUSCA = 40;
const MAX_CANAIS_LIMPEZA = 25;

const canaisPorGuild = new Map();
const mensagensPorGuild = new Map();

let cliente = null;
let promessaInicializacao = null;
let fila = Promise.resolve();
let ultimaVersao = 0;

function novaVersao() {
    ultimaVersao = Math.max(Date.now(), ultimaVersao + 1);
    return ultimaVersao;
}

function valores(colecao) {
    if (!colecao) return [];
    if (typeof colecao.values === "function") return [...colecao.values()];
    return Array.isArray(colecao) ? colecao : [];
}

function temDados(configuracao) {
    if (!configuracao || typeof configuracao !== "object") return false;
    return Object.keys(configuracao).some((chave) => chave !== "atualizadoEm");
}

function idCanalEnv() {
    return process.env.DADONHO_CONFIG_CHANNEL_ID || process.env.CONFIG_CHANNEL_ID || "";
}

function podeUsarCanal(canal, guild) {
    if (!canal) return false;
    if (typeof canal.isTextBased === "function" && !canal.isTextBased()) return false;

    if (canal.type !== undefined &&
        canal.type !== ChannelType.GuildText &&
        canal.type !== ChannelType.GuildAnnouncement) {
        return false;
    }

    const eu = guild?.members?.me || guild?.members?.cache?.get(cliente?.user?.id);
    if (!eu || typeof canal.permissionsFor !== "function") return true;

    const permissoes = canal.permissionsFor(eu);
    if (!permissoes) return true;

    return (
        permissoes.has(PermissionFlagsBits.ViewChannel) &&
        permissoes.has(PermissionFlagsBits.SendMessages) &&
        permissoes.has(PermissionFlagsBits.ReadMessageHistory)
    );
}

function ehCanalPrivado(canal, guild) {
    const todos = guild?.roles?.everyone;
    if (!canal || !todos || typeof canal.permissionsFor !== "function") return false;

    const permissoes = canal.permissionsFor(todos);
    return Boolean(permissoes) && !permissoes.has(PermissionFlagsBits.ViewChannel);
}

function ehCanalDeBackupPermitido(canal, guild) {
    if (!podeUsarCanal(canal, guild)) return false;

    const idEnv = idCanalEnv();
    if (idEnv && canal.id === idEnv) return true;

    return ehCanalPrivado(canal, guild);
}

async function tentarCriarCanalConfig(guild) {
    const eu = guild?.members?.me || guild?.members?.cache?.get?.(cliente?.user?.id);
    const permissoes = eu?.permissions;

    if (!permissoes?.has?.(PermissionFlagsBits.ManageChannels)) return null;
    if (!cliente?.user?.id || !guild?.channels?.create || !guild?.roles?.everyone) return null;

    try {
        const canal = await guild.channels.create({
            name: "dadonho-config",
            type: ChannelType.GuildText,
            reason: "Canal privado de backup das configurações do Dadonho",
            permissionOverwrites: [
                {
                    id: guild.roles.everyone.id,
                    deny: [PermissionFlagsBits.ViewChannel]
                },
                {
                    id: cliente.user.id,
                    allow: [
                        PermissionFlagsBits.ViewChannel,
                        PermissionFlagsBits.SendMessages,
                        PermissionFlagsBits.ReadMessageHistory
                    ]
                }
            ]
        });

        console.log(`[persistencia] canal privado #${canal.name} criado em ${guild.name}.`);
        return canal;
    } catch (erro) {
        console.warn(
            `[persistencia] não consegui criar #dadonho-config privado em ${guild.name}: ` +
            `${erro.message}. Crie o canal manualmente ou defina DADONHO_CONFIG_CHANNEL_ID.`
        );
        return null;
    }
}

async function obterCanalSeguro(guild) {
    const idEnv = idCanalEnv();
    if (idEnv) {
        const canalEnv = guild.channels?.cache?.get?.(idEnv);
        if (podeUsarCanal(canalEnv, guild)) return canalEnv;
        console.warn(`[persistencia] DADONHO_CONFIG_CHANNEL_ID=${idEnv} não é um canal utilizável em ${guild.name}.`);
    }

    const nomeConfig = /^dadonho[\s_-]*config/i;
    const canalNomeado = guild.channels?.cache?.find?.(
        (canal) => nomeConfig.test(canal.name || "") && podeUsarCanal(canal, guild)
    );

    if (canalNomeado) {
        if (ehCanalPrivado(canalNomeado, guild)) return canalNomeado;
        console.warn(
            `[persistencia] #${canalNomeado.name} em ${guild.name} está público. ` +
            "Torne-o privado para usar como backup."
        );
    }

    const privados = valores(guild.channels?.cache)
        .filter((canal) => podeUsarCanal(canal, guild) && ehCanalPrivado(canal, guild));

    if (privados.length > 0) {
        const pontuacao = (canal) => (
            /(config|backup|bot|log|admin|mod|staff|privad)/i.test(canal.name || "") ? 1 : 0
        );
        privados.sort((a, b) =>
            pontuacao(b) - pontuacao(a) ||
            (a.rawPosition ?? a.position ?? 0) - (b.rawPosition ?? b.position ?? 0)
        );
        return privados[0];
    }

    return tentarCriarCanalConfig(guild);
}

function obterCanaisCandidatos(guild, configuracaoLocal) {
    const candidatos = [];
    const adicionar = (canal) => {
        if (canal && podeUsarCanal(canal, guild) && !candidatos.includes(canal)) {
            candidatos.push(canal);
        }
    };

    // Ordem de preferência: locais seguros primeiro, depois canais antigos/públicos
    // (usados só para localizar e migrar um backup que tenha ficado no chat).
    const idEnv = idCanalEnv();
    if (idEnv) adicionar(guild.channels?.cache?.get?.(idEnv));

    const nomeConfig = /^dadonho[\s_-]*config/i;
    adicionar(guild.channels?.cache?.find?.(
        (canal) => nomeConfig.test(canal.name || "") && podeUsarCanal(canal, guild)
    ));

    const privados = valores(guild.channels?.cache)
        .filter((canal) => podeUsarCanal(canal, guild) && ehCanalPrivado(canal, guild));
    for (const canal of privados) adicionar(canal);

    if (configuracaoLocal?.canal) {
        adicionar(guild.channels?.cache?.get?.(configuracaoLocal.canal));
    }

    adicionar(guild.channels?.cache?.find?.(
        (canal) => /(dadonho|1000|giro)/i.test(canal.name || "") && podeUsarCanal(canal, guild)
    ));

    adicionar(guild.systemChannel);

    const textuais = valores(guild.channels?.cache)
        .filter((canal) => podeUsarCanal(canal, guild))
        .sort((a, b) => (a.rawPosition ?? a.position ?? 0) - (b.rawPosition ?? b.position ?? 0));

    for (const canal of textuais) adicionar(canal);

    return candidatos;
}

function montarPartes(configuracao) {
    const json = JSON.stringify(configuracao || {});
    const pedacos = [];

    for (let i = 0; i < json.length; i += LIMITE_PARTE) {
        pedacos.push(json.slice(i, i + LIMITE_PARTE));
    }

    if (pedacos.length === 0) pedacos.push("{}");

    const versao = novaVersao();
    const prefixo = "-# Backup automático do Dadonho — não apague esta mensagem.\n";
    return pedacos.map((pedaco, indice) =>
        `${indice === 0 ? prefixo : ""}${MARCA}|${versao}|${indice + 1}|${pedacos.length}|${pedaco}`
    );
}

function extrairConfig(mensagens) {
    const porVersao = new Map();

    for (const mensagem of mensagens) {
        if (!mensagem?.content || !mensagem.content.includes(`${MARCA}|`)) continue;
        if (cliente?.user?.id && mensagem.author?.id !== cliente.user.id) continue;

        const encontrado = mensagem.content.match(
            /DADONHO_CONFIG_V1\|(\d+)\|(\d+)\|(\d+)\|([\s\S]*)$/
        );
        if (!encontrado) continue;

        const versao = Number(encontrado[1]);
        const parte = Number(encontrado[2]);
        const total = Number(encontrado[3]);
        const conteudo = encontrado[4];

        if (!Number.isInteger(versao) || !Number.isInteger(parte) || !Number.isInteger(total)) {
            continue;
        }

        if (!porVersao.has(versao)) {
            porVersao.set(versao, { total, partes: new Map() });
        }

        const grupo = porVersao.get(versao);
        grupo.total = Math.max(grupo.total, total);
        grupo.partes.set(parte, { conteudo, mensagem });
    }

    const versoes = [...porVersao.keys()].sort((a, b) => b - a);

    for (const versao of versoes) {
        const grupo = porVersao.get(versao);
        const partes = [];

        for (let i = 1; i <= grupo.total; i++) {
            const parte = grupo.partes.get(i);
            if (!parte) {
                partes.length = 0;
                break;
            }
            partes.push(parte);
        }

        if (partes.length !== grupo.total) continue;

        try {
            const configuracao = JSON.parse(partes.map((parte) => parte.conteudo).join(""));
            if (!configuracao || typeof configuracao !== "object") continue;

            return {
                configuracao,
                versao,
                mensagens: partes.map((parte) => parte.mensagem)
            };
        } catch {
            // tenta uma versão anterior
        }
    }

    return null;
}

async function buscarMensagens(canal, profundo = false) {
    const encontradas = new Map();

    try {
        const fixadas = await canal.messages.fetchPinned();
        for (const mensagem of valores(fixadas)) encontradas.set(mensagem.id, mensagem);
    } catch {
        // sem permissão para ver fixadas; segue para as recentes
    }

    let antes = null;
    const paginas = profundo ? 5 : 1;

    for (let pagina = 0; pagina < paginas; pagina++) {
        const opcoes = { limit: 100 };
        if (antes) opcoes.before = antes;

        let lote;
        try {
            lote = await canal.messages.fetch(opcoes);
        } catch {
            break;
        }

        const lista = valores(lote);
        if (lista.length === 0) break;

        let temMarcador = false;
        for (const mensagem of lista) {
            encontradas.set(mensagem.id, mensagem);
            if (mensagem.content?.includes(`${MARCA}|`)) temMarcador = true;
        }

        antes = lista[lista.length - 1]?.id;
        if (!antes) break;
        if (!profundo && temMarcador) break;
    }

    return [...encontradas.values()];
}

async function procurarConfig(guild, configuracaoLocal) {
    const candidatos = obterCanaisCandidatos(guild, configuracaoLocal);
    if (candidatos.length === 0) return null;

    const procurarFundo = !temDados(configuracaoLocal);

    for (let i = 0; i < candidatos.length && i < MAX_CANAIS_BUSCA; i++) {
        const canal = candidatos[i];
        const mensagens = await buscarMensagens(canal, procurarFundo && i < 5);
        const achado = extrairConfig(mensagens);

        if (achado) {
            return { canal, ...achado };
        }

        if (!procurarFundo) {
            return { canal, configuracao: null, mensagens: [] };
        }
    }

    return { canal: candidatos[0], configuracao: null, mensagens: [] };
}

async function removerMensagensDeBackup(mensagens, canalAntigo, canalSeguro) {
    if (!Array.isArray(mensagens) || mensagens.length === 0) return;
    if (canalAntigo && canalSeguro && canalAntigo.id === canalSeguro.id) return;

    for (const mensagem of mensagens) {
        try {
            await mensagem.delete();
        } catch {
            // talvez já tenha sido apagada
        }
    }
}

async function limparBackupsEmCanaisPublicos(guild) {
    if (!cliente) return;

    const canais = valores(guild?.channels?.cache)
        .filter((canal) => podeUsarCanal(canal, guild) && !ehCanalDeBackupPermitido(canal, guild))
        .slice(0, MAX_CANAIS_LIMPEZA);

    for (const canal of canais) {
        const mensagens = await buscarMensagens(canal, false);
        for (const mensagem of mensagens) {
            if (mensagem.author?.id !== cliente.user?.id) continue;
            if (!mensagem.content?.includes(`${MARCA}|`)) continue;

            try {
                await mensagem.delete();
            } catch {
                // sem permissão ou já apagada
            }
        }
    }
}

async function persistirGuild(guildId, canalParam = null, mensagensParam = null) {
    if (!cliente) return;

    const guild = cliente.guilds.cache.get(guildId);
    if (!guild) return;

    let canal = null;

    if (canalParam && ehCanalDeBackupPermitido(canalParam, guild)) {
        canal = canalParam;
    }

    if (!canal) {
        const anterior = canaisPorGuild.get(guildId);
        if (anterior && ehCanalDeBackupPermitido(anterior, guild)) canal = anterior;
    }

    if (!canal) {
        canal = await obterCanalSeguro(guild);
    }

    if (!canal) {
        console.warn(
            `[persistencia] nenhum canal privado de backup em ${guild.name}. ` +
            "Crie um canal privado #dadonho-config (ou defina DADONHO_CONFIG_CHANNEL_ID)."
        );
        return;
    }

    const canalAnterior = canaisPorGuild.get(guildId);
    let mensagens = Array.isArray(mensagensParam)
        ? mensagensParam
        : (mensagensPorGuild.get(guildId) || []);

    if (canalAnterior && canalAnterior.id !== canal.id) {
        mensagens = [];
    }

    if (!mensagens.length) {
        const encontradas = await buscarMensagens(canal, false);
        const achado = extrairConfig(encontradas);
        if (achado) mensagens = achado.mensagens;
    }

    const partes = montarPartes(obterConfiguracao(guildId));
    const novasMensagens = [];

    for (let i = 0; i < partes.length; i++) {
        const antiga = mensagens[i];

        if (antiga) {
            try {
                const editada = await antiga.edit(partes[i]);
                novasMensagens.push(editada || antiga);
                continue;
            } catch {
                // mensagem apagada ou sem permissão: envia uma nova abaixo
            }
        }

        const enviada = await canal.send(partes[i]);
        novasMensagens.push(enviada);
    }

    for (let i = partes.length; i < mensagens.length; i++) {
        try {
            await mensagens[i].delete();
        } catch {
            // ignora
        }
    }

    canaisPorGuild.set(guildId, canal);
    mensagensPorGuild.set(guildId, novasMensagens);
}

async function carregarGuild(guild) {
    const localInicial = obterConfiguracao(guild.id);
    const achado = await procurarConfig(guild, localInicial);
    const localTemDados = temDados(localInicial);
    let configuracaoAtual = localInicial;

    if (achado?.configuracao) {
        const remoto = achado.configuracao;
        const localTs = Number(localInicial.atualizadoEm) || 0;
        const remotoTs = Number(remoto.atualizadoEm) || 0;

        if (!localTemDados || remotoTs > localTs) {
            configuracaoAtual = {
                ...remoto,
                atualizadoEm: remotoTs || Date.now()
            };
            const todas = lerConfiguracoes();
            todas[guild.id] = configuracaoAtual;
            salvarConfiguracoes(todas);
            console.log(`[persistencia] configurações de ${guild.name} restauradas do Discord.`);
        }
    }

    if (temDados(configuracaoAtual) && !configuracaoAtual.atualizadoEm) {
        configuracaoAtual = { ...configuracaoAtual, atualizadoEm: Date.now() };
        const todas = lerConfiguracoes();
        todas[guild.id] = configuracaoAtual;
        salvarConfiguracoes(todas);
    }

    const canalSeguro = await obterCanalSeguro(guild);
    const backupJaLocalSeguro = Boolean(
        achado?.canal && canalSeguro && achado.canal.id === canalSeguro.id
    );

    if (backupJaLocalSeguro) {
        canaisPorGuild.set(guild.id, canalSeguro);
        mensagensPorGuild.set(guild.id, achado.mensagens || []);

        const localTs = Number(localInicial.atualizadoEm) || 0;
        const remotoTs = Number(achado.configuracao?.atualizadoEm) || 0;

        if (localTemDados && localTs > remotoTs) {
            await persistirGuild(guild.id, canalSeguro, achado.mensagens || []);
        }
        return;
    }

    // Backup não está em canal seguro (ou não existe): salva no canal seguro.
    if (canalSeguro) {
        canaisPorGuild.set(guild.id, canalSeguro);
        await persistirGuild(guild.id, canalSeguro, []);
    } else {
        console.warn(
            `[persistencia] nenhum canal privado de backup em ${guild.name}. ` +
            "Crie um canal privado #dadonho-config (ou defina DADONHO_CONFIG_CHANNEL_ID) " +
            "para as configurações sobreviverem a deploy."
        );
    }

    // Remove backup antigo que ficou em canal público (ex.: no chat do The 1000).
    if (achado?.mensagens?.length) {
        await removerMensagensDeBackup(achado.mensagens, achado.canal, canalSeguro);
    }
}

async function iniciar(client) {
    if (promessaInicializacao) return promessaInicializacao;

    cliente = client;
    promessaInicializacao = (async () => {
        const guilds = valores(client.guilds?.cache);

        for (const guild of guilds) {
            try {
                await carregarGuild(guild);
            } catch (erro) {
                console.error(`[persistencia] erro ao carregar ${guild.name}:`, erro);
            }
        }

        // Limpeza assíncrona de qualquer mensagem de backup que tenha sobrado em canal público.
        for (const guild of guilds) {
            limparBackupsEmCanaisPublicos(guild).catch((erro) => {
                console.error(`[persistencia] erro ao limpar backup antigo em ${guild.name}:`, erro);
            });
        }
    })().catch((erro) => {
        console.error("[persistencia] erro na inicialização:", erro);
    });

    return promessaInicializacao;
}

async function aguardar() {
    if (promessaInicializacao) await promessaInicializacao;
}

function agendarPersistencia(guildId) {
    if (!cliente) return;

    fila = fila
        .then(async () => {
            await aguardar();
            await persistirGuild(guildId);
        })
        .catch((erro) => {
            console.error(`[persistencia] erro ao salvar ${guildId}:`, erro);
        });
}

module.exports = {
    iniciar,
    aguardar,
    agendarPersistencia,
    // expostos para testes sem conexão com o Discord
    _teste: {
        montarPartes,
        extrairConfig,
        obterCanaisCandidatos,
        temDados,
        ehCanalPrivado,
        ehCanalDeBackupPermitido
    }
};
