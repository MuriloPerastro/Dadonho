const { SlashCommandBuilder } = require("discord.js");
const { randomInt } = require("node:crypto");

const { registrarRecorde } = require("../utils/ranking");
const { modoSemMemeAtivo } = require("../utils/preferencias");
const { frasesNumericas, frasesAcoes } = require("../utils/frases");
const { obterCanal } = require("../utils/configuracoes");
const { tentarGirar } = require("../utils/cooldowns");
const { calcularBonus } = require("../utils/bonus");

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
    return frasesAcoes[indice].replaceAll("{X}", String(resultado));
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName("girar")
        .setDescription("Gira o Dadonho e recebe um resultado de 1 a 1000."),

    async execute(interaction) {
        if (!interaction.guildId) {
            return interaction.reply({
                content: "Esse comando só pode ser usado em servidores.",
                ephemeral: true
            });
        }

        const servidorId = interaction.guildId;
        const canalConfigurado = obterCanal(servidorId);

        if (!canalConfigurado) {
            return interaction.reply({
                content: "Você precisa configurar meu canal primeiro usando /configurar.",
                ephemeral: true
            });
        }

        if (interaction.channelId !== canalConfigurado) {
            return interaction.reply({
                content: "Esse não é meu canal de rolagens. Use o canal configurado.",
                ephemeral: true
            });
        }

        const cooldown = tentarGirar(interaction.user.id);
        if (!cooldown.permitido) {
            const tempo = formatarTempo(cooldown.restante);
            return interaction.reply({
                content: `Calma lá. Você precisa esperar **${tempo}** para girar novamente.`,
                ephemeral: true
            });
        }

        const resultadoOriginal = randomInt(1, MAXIMO + 1);
        const bonus = calcularBonus(servidorId, interaction.member);
        const resultadoFinal = Math.min(resultadoOriginal + bonus, MAXIMO);

        if (resultadoFinal === MAXIMO) {
            const nome = interaction.member?.nickname
                || interaction.user.globalName
                || interaction.user.username;

            registrarRecorde(servidorId, interaction.user.id, nome);
        }

        const semMeme = modoSemMemeAtivo(interaction.user.id);

        let mensagem;
        if (resultadoFinal === MAXIMO) {
            mensagem = "@everyone ELE CONSEGUIU ELE *CONSEGUIUUUUUU ARROTO E MORRE*";
            if (bonus > 0) {
                mensagem += `\n\nResultado: **${resultadoFinal}** (original: ${resultadoOriginal}, bônus: +${bonus})`;
            } else {
                mensagem += `\n\nResultado: **${resultadoFinal}**`;
            }
        } else {
            mensagem = `**${resultadoFinal}**`;

            if (!semMeme) {
                mensagem += `\n${escolherFrase(resultadoFinal)}`;
            }

            if (bonus > 0) {
                mensagem += `\n\nResultado original: ${resultadoOriginal}`;
                mensagem += `\nBônus aplicado: +${bonus}`;
            }
        }

        await interaction.reply({
            content: mensagem,
            allowedMentions: { parse: ["everyone"] }
        });
    }
};
