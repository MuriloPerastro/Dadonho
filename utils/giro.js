const { randomInt } = require("node:crypto");

const { registrarRecorde } = require("./ranking");
const { modoSemMemeAtivo } = require("./preferencias");
const {
    frasesNumericas,
    frasesSelf,
    frasesPlayer,
    frasesBoth,
    frasesEventoZoarAnterior,
    frasesEventoGeral,
    frasesCooldown
} = require("./frases");
const { obterCanal } = require("./configuracoes");
const { tentarGirar } = require("./cooldowns");
const { calcularBonus } = require("./bonus");
const { obterUltimoGirador, registrarUltimoGirador } = require("./estado_giro");
const { rolarEventoColecionavel, fraseEventoColecionavel } = require("./eventos_colecao");
const { desbloquearItem } = require("./colecao");
const { caminhoImagemColecionavel } = require("./galeria");

const MAXIMO = 1000;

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

function aplicarPlaceholders(texto, { x, player, prev, tempo }) {
    return String(texto)
        .replaceAll("{X}", "`" + x + "`")
        .replaceAll("{PLAYER}", player || "alguém")
        .replaceAll("{PREV}", prev || "ninguém")
        .replaceAll("{TEMPO}", tempo || "");
}

function escolherFrase({ resultado, nomeJogador, ultimoGirador, userId }) {
    const fraseNumero = frasesNumericas[String(resultado)];
    // Numero tem chance pequena de aparecer como tempero (20%) se existir, mas o tom continua aleatorio.
    if (fraseNumero && randomInt(0, 100) < 20) {
        return aplicarPlaceholders(fraseNumero, { x: resultado, player: nomeJogador, prev: ultimoGirador?.nome });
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
        prev: ultimoGirador?.nome
    });
}

function escolherFraseCooldown(tempoFormatado) {
    const base = escolher(frasesCooldown);
    return aplicarPlaceholders(base, { x: 0, player: "", prev: "", tempo: tempoFormatado });
}

async function executarGiro({ guildId, channelId, user, member, responder, responderEphemeral, responderFollowUp }) {
    const canalConfigurado = obterCanal(guildId);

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
            return responderEphemeral(escolherFraseCooldown(tempo));
        }
    }

    const base = randomInt(1, MAXIMO + 1);
    const bonus = canalConfigurado ? calcularBonus(guildId, member) : 0;
    const total = Math.min(MAXIMO, base + bonus);
    const nomeJogador = member?.displayName || user.globalName || user.username;
    const ultimoGirador = canalConfigurado ? obterUltimoGirador(guildId) : null;

    const semMeme = modoSemMemeAtivo(guildId);

    // Evento de colecionavel (substitui a frase normal desta rodada)
    let eventoColecionavel = null;
    if (canalConfigurado && !semMeme) {
        eventoColecionavel = rolarEventoColecionavel(total);
    }

    let frase;
    if (semMeme) {
        frase = `**${nomeJogador}** girou e tirou **${total}**.`;
    } else if (eventoColecionavel) {
        frase = fraseEventoColecionavel(eventoColecionavel, { nomeJogador, resultado: total });
    } else {
        frase = escolherFrase({ resultado: total, nomeJogador, ultimoGirador, userId: user.id });
    }

    let texto = frase;
    if (bonus > 0) {
        texto += `\n-# (base ${base} + bônus ${bonus} = ${total})`;
    }

    if (total === MAXIMO) {
        texto = `@everyone ELE CONSEGUIU ELE *CONSEGUIUUUUUU ARROTO E MORRE*\n\n${texto}`;
        if (canalConfigurado) {
            await registrarRecorde(guildId, user.id, nomeJogador);
        }
    }

    if (canalConfigurado) {
        registrarUltimoGirador(guildId, user.id, nomeJogador);
    }

    await responder(texto, {
        allowedMentions: total === MAXIMO ? { parse: ["everyone"] } : { parse: [] }
    });

    // Desbloqueio de colecionavel (mensagem separada + imagem)
    if (eventoColecionavel && canalConfigurado) {
        const res = desbloquearItem(guildId, user.id, eventoColecionavel.id);
        if (res.ok && res.novo) {
            const aviso = `**${nomeJogador}** desbloqueou a figure **${eventoColecionavel.nome}**! Acesse \`/ficha\` para ver sua galeria.`;
            const arquivo = caminhoImagemColecionavel(eventoColecionavel);
            const payload = { content: aviso, files: [arquivo], allowedMentions: { parse: [] } };
            if (typeof responderFollowUp === "function") {
                await responderFollowUp(payload);
            } else {
                try {
                    await responder(aviso, { files: [arquivo], allowedMentions: { parse: [] } });
                } catch (_) {
                    // ignora falha do fallback
                }
            }
        }
    }
}

module.exports = { executarGiro, MAXIMO };

