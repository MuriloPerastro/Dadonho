const { SlashCommandBuilder } = require("discord.js");
const { randomInt } = require("node:crypto");

const { registrar100 } = require("../utils/ranking");
const { modoSemMemeAtivo } = require("../utils/preferencias");
const { frasesNumericas, frasesAcoes } = require("../utils/frases");
const { obterCanal } = require("../utils/configuracoes");
const { tentarGirar } = require("../utils/cooldowns");
const { calcularBonus } = require("../utils/bonus");

// Formata milissegundos em horas, minutos e segundos.
function formatarTempo(milissegundos) {
    const segundosTotais = Math.max(0, Math.ceil(milissegundos / 1000));
    const horas = Math.floor(segundosTotais / 3600);
    const minutos = Math.floor((segundosTotais % 3600) / 60);
    const segundos = segundosTotais % 60;
    return `${horas}h ${minutos}min ${segundos}s`;
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName("girar")
        .setDescription("Gira o Dadonho e recebe um resultado de 1 a 100."),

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
                content: "Você precisa configurar meu canal primeiro usando `/configurar`.",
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
                content: `Calma lá! Você precisa esperar **${tempo}** para girar novamente.`,
                ephemeral: true
            });
        }

        const resultadoOriginal = randomInt(1, 101);
        const bonus = calcularBonus(servidorId, interaction.member);
        const resultadoFinal = Math.min(resultadoOriginal + bonus, 100);

        if (resultadoFinal === 100) {
            const nome = interaction.member?.nickname
                || interaction.user.globalName
                || interaction.user.username;

            registrar100(servidorId, interaction.user.id, nome);
        }

        const semMeme = modoSemMemeAtivo(interaction.user.id);
        let mensagem = `🎲 **${resultadoFinal}**`;

        if (!semMeme) {
            const tipoFrase = randomInt(0, 2);
            let frase;

            if (tipoFrase === 0) {
                frase = frasesNumericas[resultadoFinal - 1] || "Resultado registrado.";
            } else {
                const resultadoFormatado = String(resultadoFinal).padStart(2, "0");
                const indice = randomInt(0, frasesAcoes.length);
                frase = (frasesAcoes[indice] || "Hoje saiu {X}.").replace("{X}", resultadoFormatado);
            }

            mensagem += `\n${frase}`;
        }

        if (bonus > 0) {
            mensagem += `\n\nResultado original: ${resultadoOriginal}`;
            mensagem += `\nBônus aplicado: +${bonus}`;
        }

        await interaction.reply({ content: mensagem });
    }
};
