const { randomInt } = require("node:crypto");
const path = require("node:path");

const { registrarRecorde } = require("./ranking");
const { modoSemMemeAtivo } = require("./preferencias");
const {
    frasesNumericas,
    frasesSelf,
    frasesPlayer,
    frasesBoth,
    frasesEventoZoarAnterior,
    frasesEventoGeral,
    frasesCooldownAntigas,
    frasesCooldownNovasGerais,
    frasesCooldownNovasPrevio,
    frasesCooldownNovasDemora,
    frasePunicao50,
    frasesPunicao100,
    frasesPunicao100Repetida,
    USUARIO_ESPECIAL_ID,
    frasesUsuarioEspecial,
    frasesDaniel,
    fraseDadoEngolido,
    frasesJareGiro,
    frasesJareCooldown,
    frasesJarePunicao50,
    frasesJarePunicao100,
    frasesJarePunicao100Repetida
} = require("./frases");
const { dormir } = require("./espera");
const { ehJare, ehDaniel, rotuloUsuario, atrasoJareMs, semJare } = require("./jare");
const { obterCanal } = require("./configuracoes");
const { tentarGirar, tempoRestante } = require("./cooldowns");
const { calcularBonus } = require("./bonus");
const { obterUltimoGirador, registrarUltimoGirador } = require("./estado_giro");
const { rolarEventoColecionavel, fraseEventoColecionavel } = require("./eventos_colecao");
const { desbloquearItem } = require("./colecao");
const { caminhoImagemColecionavel } = require("./galeria");
const emojis = require("./emojis");
const dadosEngolidos = require("./dados_engolidos");
const historico = require("./historico");
const ia = require("./ia");

const MAXIMO = 1000;
const DELAY_FRASE_DEMORA = 5000;
const CHANCE_EMOJI = 60;
const CHANCE_DADO_ENGOLIDO = 10;
const VALOR_MAXIMO_DADO_ENGOLIDO = 30;
const PASTA_ASSETS = path.join(__dirname, "..", "assets");

const POOL_COOLDOWN_GERAL = [
    ...frasesCooldownAntigas,
    ...frasesCooldownNovasGerais
].map((texto) => ({ texto, delayMs: 0, tipo: "geral" }));

const POOL_COOLDOWN_DEMORA = frasesCooldownNovasDemora.map((texto) => ({
    texto,
    delayMs: DELAY_FRASE_DEMORA,
    tipo: "demora"
}));

const POOL_COOLDOWN_PREVIO = frasesCooldownNovasPrevio.map((texto) => ({
    texto,
    delayMs: 0,
    tipo: "previo"
}));

const POOL_COOLDOWN_SEM_PREV = [
    ...POOL_COOLDOWN_GERAL,
    ...POOL_COOLDOWN_DEMORA
];

const ultimaFrasePorUsuario = new Map();

function formatarTempo(milissegundos) {
    const ms = Number(milissegundos);
    if (!Number.isFinite(ms)) return "algumas horas";
    const segundosTotais = Math.max(0, Math.ceil(ms / 1000));
    const horas = Math.floor(segundosTotais / 3600);
    const minutos = Math.floor((segundosTotais % 3600) / 60);
    const segundos = segundosTotais % 60;
    return `${horas}h ${minutos}min ${segundos}s`;
}

function escolher(lista) {
    return lista[randomInt(0, lista.length)];
}

function escolherEvitandoRepeticao(lista, chave) {
    if (!Array.isArray(lista) || lista.length === 0) return null;
    if (lista.length === 1) return lista[0];

    const ultima = chave ? ultimaFrasePorUsuario.get(chave) : null;
    let escolhida = escolher(lista);

    for (let tentativa = 0; tentativa < 3 && escolhida?.texto === ultima; tentativa++) {
        escolhida = escolher(lista);
    }

    if (chave && escolhida?.texto === ultima) {
        const outras = lista.filter((item) => item.texto !== ultima);
        if (outras.length > 0) escolhida = escolher(outras);
    }

    if (chave && escolhida) ultimaFrasePorUsuario.set(chave, escolhida.texto);
    return escolhida;
}

function aplicarPlaceholders(texto, {
    x,
    player,
    prev,
    prevMencao,
    tempo,
    tempoPrev,
    dono,
    autoridade
}) {
    return String(texto)
        .replaceAll("{X}", "`" + x + "`")
        .replaceAll("{PLAYER}", player || "alguém")
        .replaceAll("{PREV_MENCAO}", prevMencao || prev || "alguém")
        .replaceAll("{PREV}", prev || "ninguém")
        .replaceAll("{TEMPO_PREV}", tempoPrev || "")
        .replaceAll("{TEMPO}", tempo || "")
        .replaceAll("{DONO}", dono || "o dono do servidor")
        .replaceAll("{AUTORIDADE}", autoridade || dono || "quem manda aqui");
}

const ultimaBuscaMembros = new Map();

async function obterContextoCooldown(guild, member, user) {
    const nomeJogador = member?.displayName || user?.globalName || user?.username || "jogador";
    const mencaoJogador = user?.id ? rotuloUsuario(user.id, nomeJogador) : nomeJogador;
    const servidor = guild || member?.guild || null;

    let donoId = servidor?.ownerId || null;
    let autoridadeId = donoId;

    if (servidor?.members?.cache) {
        let candidatos = [...servidor.members.cache.values()].filter(
            (candidato) => candidato && !candidato.user?.bot && candidato.id !== user?.id
        );

        // Sem GuildMembers Intent o cache pode ter só o autor. Tenta buscar uma vez
        // a cada 5 minutos; se o intent não estiver ativo, cai no dono do servidor.
        const agora = Date.now();
        const ultima = ultimaBuscaMembros.get(servidor.id) || 0;

        if (candidatos.length < 2 && typeof servidor.members.fetch === "function" && agora - ultima > 5 * 60 * 1000) {
            ultimaBuscaMembros.set(servidor.id, agora);
            try {
                await servidor.members.fetch();
                candidatos = [...servidor.members.cache.values()].filter(
                    (candidato) => candidato && !candidato.user?.bot && candidato.id !== user?.id
                );
            } catch {
                // sem permissão/intent: mantém o fallback no dono
            }
        }

        let melhor = null;

        for (const candidato of candidatos) {
            const posicao = candidato.roles?.highest?.position ?? -1;
            if (posicao <= 0) continue;
            if (!melhor || posicao > melhor.posicao) {
                melhor = { id: candidato.id, posicao };
            }
        }

        if (melhor) autoridadeId = melhor.id;
    }

    const dono = rotuloUsuario(donoId, "o dono do servidor");
    const autoridade = rotuloUsuario(autoridadeId, dono);

    return {
        nomeJogador,
        mencaoJogador,
        dono,
        autoridade,
        donoId,
        autoridadeId
    };
}

function obterContextoPrevio(guildId, userIdAtual) {
    try {
        const ultimo = obterUltimoGirador(guildId);
        if (!ultimo?.userId || ultimo.userId === userIdAtual) return null;

        const restante = tempoRestante(ultimo.userId);
        if (!(restante > 0)) return null;

        const nome = ultimo.nome || "o último girador";
        return {
            id: ultimo.userId,
            nome,
            mencao: rotuloUsuario(ultimo.userId),
            tempo: formatarTempo(restante)
        };
    } catch {
        return null;
    }
}

function escolherFrase({ resultado, nomeJogador, ultimoGirador, userId }) {
    const fraseNumero = frasesNumericas[String(resultado)];
    // Numero tem chance pequena de aparecer como tempero (20%) se existir, mas o tom continua aleatorio.
    const mencaoPrevio = ultimoGirador?.userId ? rotuloUsuario(ultimoGirador.userId) : undefined;
    if (fraseNumero && randomInt(0, 100) < 20) {
        return aplicarPlaceholders(fraseNumero, { x: resultado, player: nomeJogador, prev: mencaoPrevio });
    }

    const roll = randomInt(0, 100); // 0-99
    let base;

    if (roll < 5) {
        // 5% evento: tenta zoar quem girou antes; se nao houver outro, usa evento geral
        const prevValido = ultimoGirador && ultimoGirador.userId && ultimoGirador.userId !== userId;
        if (prevValido && frasesEventoZoarAnterior.length > 0) {
            base = escolher(frasesEventoZoarAnterior);
        } else {
            base = escolher(frasesEventoGeral);
        }
    } else if (roll < 40) {
        // 35% self
        base = escolher(frasesSelf);
    } else if (roll < 75) {
        // 35% player
        base = escolher(frasesPlayer);
    } else {
        // 25% both
        base = escolher(frasesBoth);
    }

    return aplicarPlaceholders(base, {
        x: resultado,
        player: nomeJogador,
        prev: mencaoPrevio
    });
}

function escolherFraseCooldown(tempoFormatado, contexto = {}) {
    const pool = contexto.prevValido
        ? [...POOL_COOLDOWN_GERAL, ...POOL_COOLDOWN_PREVIO, ...POOL_COOLDOWN_DEMORA]
        : POOL_COOLDOWN_SEM_PREV;

    const escolhida = escolherEvitandoRepeticao(pool, contexto.userId) || { texto: "", delayMs: 0 };
    const frase = aplicarPlaceholders(escolhida.texto, {
        x: 0,
        player: contexto.nomeJogador || "jogador",
        prev: contexto.prevNome || "ninguém",
        prevMencao: contexto.prevMencao || contexto.prevNome || "alguém",
        tempo: tempoFormatado,
        tempoPrev: contexto.tempoPrev || "",
        dono: contexto.dono,
        autoridade: contexto.autoridade
    });

    // Frases que dizem que o Dadonho "demora" ganham a pausa de 5s.
    let delayMs = escolhida.delayMs || 0;
    if (delayMs === 0 && /demor/i.test(escolhida.texto)) delayMs = DELAY_FRASE_DEMORA;

    return { frase, delayMs };
}

function escolherFraseCooldownJare(tempoFormatado, contexto = {}) {
    const lista = frasesJareCooldown.map((texto) => ({ texto, delayMs: DELAY_FRASE_DEMORA }));
    const escolhida = escolherEvitandoRepeticao(lista, "jare:cooldown") || lista[0];
    const frase = aplicarPlaceholders(escolhida.texto, {
        x: 0,
        player: "jare",
        prev: contexto.prevNome || "",
        prevMencao: contexto.prevMencao || "",
        tempo: tempoFormatado,
        tempoPrev: contexto.tempoPrev || "",
        dono: contexto.dono,
        autoridade: contexto.autoridade
    });
    return { frase, delayMs: DELAY_FRASE_DEMORA };
}

function escolherFrasePunicaoJare(tipo, tempoFormatado, contexto = {}) {
    const lista = tipo === "50h"
        ? frasesJarePunicao50
        : tipo === "100h_repetida"
            ? frasesJarePunicao100Repetida
            : frasesJarePunicao100;
    const base = escolher(lista);
    return aplicarPlaceholders(base, {
        x: 0,
        player: "jare",
        tempo: tempoFormatado,
        dono: contexto.dono,
        autoridade: contexto.autoridade
    });
}

function escolherFraseJareGiro(resultado, contexto = {}) {
    const lista = frasesJareGiro.map((texto) => ({ texto }));
    const escolhida = escolherEvitandoRepeticao(lista, "jare:giro") || lista[0];
    return aplicarPlaceholders(escolhida.texto, {
        x: resultado,
        player: "jare",
        prev: contexto.prev,
        prevMencao: contexto.prevMencao
    });
}

function escolherFrasePunicao(tipo, tempoFormatado, contexto = {}) {
    if (tipo === "50h") return frasePunicao50;

    const lista = tipo === "100h_repetida" ? frasesPunicao100Repetida : frasesPunicao100;
    const base = escolher(lista);

    return aplicarPlaceholders(base, {
        x: 0,
        player: contexto.nomeJogador || "jogador",
        prev: "",
        prevMencao: "",
        tempo: tempoFormatado,
        tempoPrev: "",
        dono: contexto.dono,
        autoridade: contexto.autoridade
    });
}

async function escolherEmojiDaMensagem(texto, { guildId, guild, semMeme }) {
    if (semMeme) return null;
    try {
        return await emojis.escolherEmoji(texto, { guildId, guild, chance: CHANCE_EMOJI });
    } catch {
        return null;
    }
}

function ehUsuarioEspecial(userId) {
    return String(userId) === USUARIO_ESPECIAL_ID;
}

// Dado engolido: 10% de chance quando o resultado é 30 ou menos.
// O valor fica escondido e é entregue 6 horas depois por utils/dados_engolidos.js.
let sortearEngolir = () => randomInt(0, 100);

function deveEngolirDado(total, sorteio) {
    const valor = sorteio === undefined ? sortearEngolir() : Number(sorteio);
    return Number(total) <= VALOR_MAXIMO_DADO_ENGOLIDO && valor < CHANCE_DADO_ENGOLIDO;
}

// Frases exclusivas do usuário especial e do Daniel: substituem todas as frases normais do giro.
function escolherFraseEspecial({ userId, resultado }) {
    if (ehDaniel(userId)) {
        const lista = frasesDaniel.map((texto) => ({ texto }));
        const item = escolherEvitandoRepeticao(lista, `daniel:${userId}`)
            || lista[0]
            || { texto: "daniel tirou {X}, larga a lactose e vai trabalhar." };
        return {
            texto: String(item.texto).replaceAll("{X}", "`" + resultado + "`"),
            files: [],
            mencionaJogador: false
        };
    }

    const item = escolherEvitandoRepeticao(frasesUsuarioEspecial, `especial:${userId}`)
        || frasesUsuarioEspecial[0];
    const mencao = `<@${userId}>`;
    const usaMencaoNoTexto = String(item.texto).includes("{JOGADOR}");

    let texto = String(item.texto)
        .replaceAll("{X}", "`" + resultado + "`")
        .replaceAll("{JOGADOR}", mencao);

    if (item.mencionarJogador && !texto.includes(mencao)) {
        texto += ` ${mencao}`;
    }

    return {
        texto,
        files: item.imagem ? [path.join(PASTA_ASSETS, item.imagem)] : [],
        mencionaJogador: Boolean(item.mencionarJogador || usaMencaoNoTexto)
    };
}

async function executarGiro({
    guildId,
    channelId,
    guild,
    user,
    member,
    responder,
    responderEphemeral,
    responderFollowUp,
    responderEmoji,
    adiarResposta,
    indicarDigitando
}) {
    const canalConfigurado = obterCanal(guildId);
    const semMeme = modoSemMemeAtivo(user.id);
    const usuarioEspecial = ehUsuarioEspecial(user.id);
    const frasesProprias = usuarioEspecial || ehDaniel(user.id);

    // O emoji vai em uma segunda mensagem, logo depois da frase.
    async function enviarEmojiSeparado(emoji, { efemero = false } = {}) {
        if (!emoji) return;
        try {
            if (typeof responderEmoji === "function") {
                await responderEmoji(emoji, { ephemeral: Boolean(efemero) });
            } else if (typeof responderFollowUp === "function") {
                const payload = { content: emoji, allowedMentions: { parse: [] } };
                if (efemero) payload.ephemeral = true;
                await responderFollowUp(payload);
            }
        } catch (erro) {
            console.error("Erro ao enviar emoji do giro:", erro);
        }
    }

    if (canalConfigurado && channelId !== canalConfigurado) {
        return responderEphemeral("O The 1000 só funciona no canal configurado. Use o canal configurado para girar.");
    }

    if (canalConfigurado) {
        const status = tentarGirar(user.id);
        if (!status.permitido) {
            const restanteMs = Number.isFinite(Number(status.tempoRestanteMs))
                ? Number(status.tempoRestanteMs)
                : Number(status.restante);
            const tempo = formatarTempo(restanteMs);
            const contextoBase = await obterContextoCooldown(guild, member, user);
            const previo = obterContextoPrevio(guildId, user.id);
            const contexto = {
                ...contextoBase,
                nomeJogador: contextoBase.mencaoJogador || contextoBase.nomeJogador,
                userId: user.id,
                prevValido: Boolean(previo),
                prevId: previo?.id || null,
                prevNome: previo?.mencao || "",
                prevMencao: previo?.mencao || "",
                tempoPrev: previo?.tempo || ""
            };

            const jareUsuario = ehJare(user.id);
            let escolha;
            if (status.punicao === "50h" || status.punicao === "100h" || status.punicao === "100h_repetida") {
                escolha = {
                    frase: jareUsuario
                        ? escolherFrasePunicaoJare(status.punicao, tempo, contexto)
                        : escolherFrasePunicao(status.punicao, tempo, contexto),
                    delayMs: 0
                };
            } else {
                escolha = jareUsuario
                    ? escolherFraseCooldownJare(tempo, contexto)
                    : escolherFraseCooldown(tempo, contexto);
            }

            // IA opcional: só para o cooldown comum. jare, Daniel, usuário especial,
            // punições e modo sem meme continuam com as frases fixas de sempre.
            const punicao = status.punicao === "50h" || status.punicao === "100h" || status.punicao === "100h_repetida";
            if (!jareUsuario && !frasesProprias && !semMeme && !punicao && ia.iaAtiva()) {
                // A chamada à IA pode passar dos 3s da interação do /girar: adia antes.
                if (typeof adiarResposta === "function") {
                    try {
                        await adiarResposta(true);
                    } catch (erro) {
                        console.error("Erro ao adiar resposta do giro:", erro);
                    }
                }
                if (typeof indicarDigitando === "function") {
                    try {
                        await indicarDigitando();
                    } catch {
                        // indicador de digitação é opcional
                    }
                }
                const fraseIa = await ia.gerarFrase({
                    tipo: "cooldown",
                    usuario: contextoBase.nomeJogador,
                    tempo,
                    historico: historico.obterHistorico(guildId)
                });
                if (fraseIa) escolha = { frase: fraseIa, delayMs: 0 };
            }

            let delayMs = escolha.delayMs > 0 ? escolha.delayMs : randomInt(400, 1600);
            if (jareUsuario) delayMs = Math.max(delayMs, atrasoJareMs());

            // No /girar, interações expiram em 3s: adia antes de esperar 5s.
            if ((escolha.delayMs >= 3000 || jareUsuario) && typeof adiarResposta === "function") {
                try {
                    if (jareUsuario) await adiarResposta(true);
                    else await adiarResposta();
                } catch (erro) {
                    console.error("Erro ao adiar resposta do giro:", erro);
                }
            }

            const frase = escolha.frase;
            const emoji = await escolherEmojiDaMensagem(frase, { guildId, guild, semMeme });

            if (typeof indicarDigitando === "function") {
                try {
                    await indicarDigitando();
                } catch {
                    // indicador de digitação é opcional
                }
            }

            if (delayMs > 0) await dormir(delayMs);

            const mencoes = semJare([...new Set(
                [user.id, contexto.donoId, contexto.autoridadeId, contexto.prevId]
                    .filter((id) => typeof id === "string" && id.length > 0)
            )]);

            await responderEphemeral(frase, mencoes.length > 0
                ? { allowedMentions: { users: mencoes } }
                : {});
            await enviarEmojiSeparado(emoji, { efemero: true });
            return;
        }
    }

    const base = randomInt(1, MAXIMO + 1);
    const bonus = canalConfigurado ? calcularBonus(guildId, member) : 0;
    const total = Math.min(MAXIMO, base + bonus);
    const nomeJogador = member?.displayName || user.globalName || user.username;
    const jareUsuario = ehJare(user.id);
    const mencaoJogador = rotuloUsuario(user.id, nomeJogador);
    const ultimoGirador = canalConfigurado ? obterUltimoGirador(guildId) : null;

    // Dado engolido: esconde o resultado e entrega o valor 6 horas depois.
    // Não acontece no modo /semmeme.
    if (!semMeme && deveEngolirDado(total)) {
        if (canalConfigurado) {
            registrarUltimoGirador(guildId, user.id, nomeJogador);
        }

        try {
            dadosEngolidos.agendar({
                guildId,
                channelId,
                userId: user.id,
                nome: nomeJogador,
                valor: total
            });
        } catch (erro) {
            console.error("Erro ao agendar entrega do dado engolido:", erro);
        }

        if (jareUsuario && typeof adiarResposta === "function") {
            try {
                await adiarResposta(false);
            } catch (erro) {
                console.error("Erro ao adiar resposta do giro:", erro);
            }
        }

        if (typeof indicarDigitando === "function") {
            try {
                await indicarDigitando();
            } catch {
                // indicador de digitação é opcional
            }
        }

        await dormir(jareUsuario ? atrasoJareMs() : randomInt(400, 1600));

        const emoji = await escolherEmojiDaMensagem(fraseDadoEngolido, { guildId, guild, semMeme });
        await responder(fraseDadoEngolido, { allowedMentions: { parse: [] } });
        await enviarEmojiSeparado(emoji, { efemero: false });
        return;
    }

    // Evento de colecionavel (substitui a frase normal desta rodada).
    // O usuário especial só usa as frases exclusivas dele, então não entra em eventos.
    let eventoColecionavel = null;
    if (canalConfigurado && !semMeme && !frasesProprias) {
        eventoColecionavel = rolarEventoColecionavel(total);
    }

    let escolhaEspecial = null;
    let frase;
    if (semMeme) {
        frase = `${mencaoJogador} girou e tirou **${total}**.`;
    } else if (frasesProprias) {
        escolhaEspecial = escolherFraseEspecial({ userId: user.id, resultado: total });
        frase = escolhaEspecial.texto;
    } else if (eventoColecionavel) {
        frase = fraseEventoColecionavel(eventoColecionavel, { nomeJogador: mencaoJogador, resultado: total });
    } else if (jareUsuario) {
        frase = escolherFraseJareGiro(total, {
            prev: ultimoGirador?.userId ? rotuloUsuario(ultimoGirador.userId) : undefined
        });
    } else {
        // IA opcional: tenta uma frase contextualizada; se falhar ou não estiver
        // configurada, cai nas frases fixas normais (fallback).
        let fraseIa = null;
        if (ia.iaAtiva()) {
            // A chamada à IA pode passar dos 3s da interação do /girar: adia antes.
            if (typeof adiarResposta === "function") {
                try {
                    await adiarResposta(false);
                } catch (erro) {
                    console.error("Erro ao adiar resposta do giro:", erro);
                }
            }
            if (typeof indicarDigitando === "function") {
                try {
                    await indicarDigitando();
                } catch {
                    // indicador de digitação é opcional
                }
            }
            fraseIa = await ia.gerarFrase({
                tipo: "giro",
                resultado: total,
                usuario: nomeJogador,
                historico: historico.obterHistorico(guildId)
            });
        }
        frase = fraseIa || escolherFrase({ resultado: total, nomeJogador: mencaoJogador, ultimoGirador, userId: user.id });
    }

    let texto = frase;
    if (bonus > 0 && !frasesProprias) {
        texto += `\n-# (base ${base} + bônus ${bonus} = ${total})`;
    }

    if (total === MAXIMO) {
        if (!frasesProprias) {
            texto = `@everyone ELE CONSEGUIU ELE *CONSEGUIUUUUUU ARROTO E MORRE*\n\n${texto}`;
        }
        if (canalConfigurado) {
            await registrarRecorde(guildId, user.id, nomeJogador);
        }
    }

    if (canalConfigurado) {
        registrarUltimoGirador(guildId, user.id, nomeJogador);
    }

    // Emoji contextual do servidor em ~60% das mensagens do The 100,
    // enviado em uma mensagem separada depois da frase.
    const emoji = await escolherEmojiDaMensagem(frase, { guildId, guild, semMeme });

    const usuariosPermitidos = semJare([user.id]);
    if (!frasesProprias && ultimoGirador?.userId && !usuariosPermitidos.includes(ultimoGirador.userId)) {
        usuariosPermitidos.push(ultimoGirador.userId);
    }

    const allowedMentions = { users: semJare(usuariosPermitidos) };
    if (total === MAXIMO && !frasesProprias) {
        allowedMentions.parse = ["everyone"];
    }

    const payload = { allowedMentions };
    if (escolhaEspecial?.files?.length > 0) {
        payload.files = escolhaEspecial.files;
    }

    if (jareUsuario) {
        if (typeof adiarResposta === "function") {
            try {
                await adiarResposta(false);
            } catch (erro) {
                console.error("Erro ao adiar resposta do giro:", erro);
            }
        }
        if (typeof indicarDigitando === "function") {
            try {
                await indicarDigitando();
            } catch {
                // indicador de digitação é opcional
            }
        }
        await dormir(atrasoJareMs());
    }

    await responder(texto, payload);
    await enviarEmojiSeparado(emoji, { efemero: false });

    // Desbloqueio de colecionavel (mensagem separada + imagem)
    if (eventoColecionavel && canalConfigurado) {
        const res = desbloquearItem(guildId, user.id, eventoColecionavel.id);
        if (res.ok && res.novo) {
            const aviso = `${mencaoJogador} desbloqueou a figure **${eventoColecionavel.nome}**! Acesse \`/ficha\` para ver sua galeria.`;
            const arquivo = caminhoImagemColecionavel(eventoColecionavel);
            const allowedMentions = { users: semJare([user.id]) };
            const payload = { content: aviso, files: [arquivo], allowedMentions };
            if (typeof responderFollowUp === "function") {
                await responderFollowUp(payload);
            } else {
                try {
                    await responder(aviso, { files: [arquivo], allowedMentions });
                } catch (_) {
                    // ignora falha do fallback
                }
            }
        }
    }
}

module.exports = {
    executarGiro,
    MAXIMO,
    _teste: {
        escolherFraseCooldown,
        escolherFrasePunicao,
        escolherFraseCooldownJare,
        escolherFrasePunicaoJare,
        escolherFraseJareGiro,
        escolherFraseEspecial,
        ehUsuarioEspecial,
        aplicarPlaceholders,
        obterContextoCooldown,
        obterContextoPrevio,
        POOL_COOLDOWN_GERAL,
        POOL_COOLDOWN_PREVIO,
        POOL_COOLDOWN_DEMORA,
        POOL_COOLDOWN_SEM_PREV,
        DELAY_FRASE_DEMORA,
        CHANCE_EMOJI,
        CHANCE_DADO_ENGOLIDO,
        VALOR_MAXIMO_DADO_ENGOLIDO,
        deveEngolirDado,
        definirSorteioEngolir: (fn) => {
            sortearEngolir = typeof fn === "function" ? fn : () => randomInt(0, 100);
        },
        ultimaFrasePorUsuario
    }
};
