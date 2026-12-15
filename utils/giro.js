const { randomInt } = require("node:crypto");

const { registrarRecorde } = require("./ranking");
const { modoSemMemeAtivo } = require("./preferencias");
const { frasesNumericas, frasesAcoes } = require("./frases");
const { obterCanal } = require("./configuracoes");
const { tentarGirar } = require("./cooldowns");
const { calcularBonus } = require("./bonus");

const MAXIMO = 1000;

function formatarTempo(milissegundos) {
    const segundosTotais = Math.max(0, Math.ceil(milissegundos / 1000));
    const horas = Math.floor(segundosTotais / 3600);
    const minutos = Math.floor((segundosTotais % 3600) / 60);
    const segundos = segundosTotais % 60;
    return `${horas}h ${minutos}min ${segundos}s`;
}

function escolherFrase(resultado) {
    const fraseNumero = frasesNumericas[String(resultado)];
    const temNumero = typeof fraseNumero === "string" && fraseNumero.length > 0;

    // Se existir frase específica do número, 50% de chance de usar ela.
    if (temNumero && randomInt(0, 2) === 0) {
        return fraseNumero;
    }

    const indice = randomInt(0, frasesAcoes.length);
    return frasesAcoes[indice].replaceAll("{X}", `\`${resultado}\``);
}

async function executarGiro({ guildId, channelId, user, member, responder, responderEphemeral }) {
    const canalConfigurado = obterCanal(guildId);

    if (!canalConfigurado) {
        return responderEphemeral("Você precisa configurar meu canal primeiro usando /configurar.");
    }

    if (channelId !== canalConfigurado) {
        return responderEphemeral("O jogo 1000 só funciona no canal configurado. Use o canal configurado para girar.");
    }

    const cooldown = tentarGirar(user.id);
    if (!cooldown.permitido) {
        const tempo = formatarTempo(cooldown.restante);
        return responderEphemeral(`Calma lá. Você precisa esperar **${tempo}** para girar novamente.`);
    }

    const resultadoOriginal = randomInt(1, MAXIMO + 1);
    const bonus = calcularBonus(guildId, member);
    const resultadoFinal = Math.min(resultadoOriginal + bonus, MAXIMO);

    if (resultadoFinal === MAXIMO) {
        const nome = member?.nickname || user.globalName || user.username;
        registrarRecorde(guildId, user.id, nome);
    }

    const semMeme = modoSemMemeAtivo(user.id);

    let mensagem;
    if (resultadoFinal === MAXIMO) {
        mensagem = "@everyone ELE CONSEGUIU ELE *CONSEGUIUUUUUU ARROTO E MORRE*";
        if (bonus > 0) {
            mensagem += `\n\nResultado: \`${resultadoFinal}\` (original: ${resultadoOriginal}, bônus: +${bonus})`;
        } else {
            mensagem += `\n\nResultado: \`${resultadoFinal}\``;
        }
    } else {
        if (!semMeme) {
            mensagem = escolherFrase(resultadoFinal);
        } else {
            mensagem = `\`${resultadoFinal}\``;
        }

        if (bonus > 0) {
            mensagem += `\n-# Original: ${resultadoOriginal} | Bônus: +${bonus} | Total: ${resultadoFinal}`;
        }
    }

    return responder(mensagem, { allowedMentions: { parse: ["everyone"] } });
}

module.exports = { executarGiro, MAXIMO };


