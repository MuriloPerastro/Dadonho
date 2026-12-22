const {
    ChannelType,
    PermissionFlagsBits
} = require("discord.js");

const {
    lerConfiguracoes,
    salvarConfiguracoes,
    obterConfiguracao
} = require("./configuracoes");

// Backup das configurações em mensagens do Discord.
// Isso faz canal/bônus/cargos sobreviverem a deploys que apagam a pasta dados/.
const MARCA = "DADONHO_CONFIG_V1";
const LIMITE_PARTE = 1500;
const MAX_CANAIS_BUSCA = 40;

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

function obterCanaisCandidatos(guild, configuracaoLocal) {
    const candidatos = [];
    const adicionar = (canal) => {
        if (canal && podeUsarCanal(canal, guild) && !candidatos.includes(canal)) {
            candidatos.push(canal);
        }
    };

    const idEnv = process.env.DADONHO_CONFIG_CHANNEL_ID || process.env.CONFIG_CHANNEL_ID;
    if (idEnv) adicionar(guild.channels?.cache?.get?.(idEnv));

    const nomeConfig = /^dadonho[\s_-]*config/i;
    const canalNomeado = guild.channels?.cache?.find?.(
        (canal) => nomeConfig.test(canal.name || "") && podeUsarCanal(canal, guild)
    );
    adicionar(canalNomeado);

    // Pista para reencontrar o backup mesmo depois de perder o arquivo local.
    const canalJogo = guild.channels?.cache?.find?.(
        (canal) => /(dadonho|1000|giro)/i.test(canal.name || "") && podeUsarCanal(canal, guild)
    );
    adicionar(canalJogo);

    adicionar(guild.systemChannel);
    if (configuracaoLocal?.canal) {
        adicionar(guild.channels?.cache?.get?.(configuracaoLocal.canal));
    }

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

async function persistirGuild(guildId, canalParam = null, mensagensParam = null) {
    if (!cliente) return;

    const guild = cliente.guilds.cache.get(guildId);
    if (!guild) return;

    let canal = canalParam || canaisPorGuild.get(guildId);
    let mensagens = Array.isArray(mensagensParam)
        ? mensagensParam
        : (mensagensPorGuild.get(guildId) || []);

    if (!canal) {
        const achado = await procurarConfig(guild, obterConfiguracao(guildId));
        canal = achado?.canal || null;
        if (achado?.mensagens?.length) mensagens = achado.mensagens;
    }

    if (!canal) {
        console.warn(`[persistencia] nenhum canal disponível para salvar a configuração de ${guild.name}.`);
        return;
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
    const local = obterConfiguracao(guild.id);
    const achado = await procurarConfig(guild, local);
    const localTemDados = temDados(local);

    if (!achado) {
        console.warn(`[persistencia] não encontrei canal para ${guild.name}; configuração ficará só no arquivo local.`);
        return;
    }

    canaisPorGuild.set(guild.id, achado.canal);

    if (achado.configuracao) {
        const remoto = achado.configuracao;
        const localTs = Number(local.atualizadoEm) || 0;
        const remotoTs = Number(remoto.atualizadoEm) || 0;

        if (!localTemDados || remotoTs > localTs) {
            const todas = lerConfiguracoes();
            todas[guild.id] = {
                ...remoto,
                atualizadoEm: remotoTs || Date.now()
            };
            salvarConfiguracoes(todas);
            mensagensPorGuild.set(guild.id, achado.mensagens || []);
            console.log(`[persistencia] configurações de ${guild.name} restauradas do Discord.`);
            return;
        }

        mensagensPorGuild.set(guild.id, achado.mensagens || []);

        if (localTs > remotoTs) {
            await persistirGuild(guild.id, achado.canal, achado.mensagens || []);
        }
        return;
    }

    if (localTemDados && !local.atualizadoEm) {
        const todas = lerConfiguracoes();
        todas[guild.id] = { ...local, atualizadoEm: Date.now() };
        salvarConfiguracoes(todas);
    }

    await persistirGuild(guild.id, achado.canal, []);
}

async function iniciar(client) {
    if (promessaInicializacao) return promessaInicializacao;

    cliente = client;
    promessaInicializacao = (async () => {
        for (const guild of valores(client.guilds?.cache)) {
            try {
                await carregarGuild(guild);
            } catch (erro) {
                console.error(`[persistencia] erro ao carregar ${guild.name}:`, erro);
            }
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
        temDados
    }
};
