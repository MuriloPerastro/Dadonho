const { registrar100 } = require("../utils/ranking");
const { SlashCommandBuilder } = require("discord.js");
const { randomInt } = require("node:crypto");

const {
    frasesNumericas,
    frasesAcoes
} = require("../utils/frases");

const { obterCanal } = require("../utils/configuracoes");
const { tentarGirar } = require("../utils/cooldowns");
const { calcularBonus } = require("../utils/bonus");

// Transforma milissegundos em horas, minutos e segundos.
function formatarTempo(milissegundos) {
    const segundosTotais = Math.ceil(milissegundos / 1000);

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
        const servidorId = interaction.guildId;
        const canalConfigurado = obterCanal(servidorId);

        // Verifica se o servidor configurou um canal.
        if (!canalConfigurado) {
            return interaction.reply({
                content: "Você precisa configurar meu canal primeiro usando /configurar.",
                ephemeral: true
            });
        }

        // Verifica se o comando está no canal correto.
        if (interaction.channelId !== canalConfigurado) {
            return interaction.reply({
                content: "Esse não é meu canal de rolagens, seu abestado!",
                ephemeral: true
            });
        }

        // Verifica se o usuário já utilizou seu giro diário.
        const cooldown = tentarGirar(interaction.user.id);

        if (!cooldown.permitido) {
            const tempo = formatarTempo(cooldown.restante);

            return interaction.reply({
                content: `Calma, seu apressado! Você precisa esperar **${tempo}** para girar novamente.`,
                ephemeral: true
            });
        }

        // Sorteia o resultado original.
        const resultadoOriginal = randomInt(1, 101);

        // Calcula o maior bônus entre os cargos do jogador.
        const bonus = calcularBonus(servidorId, interaction.member);

        // Soma o bônus e limita o resultado a 100.
        const resultadoFinal = Math.min(
            resultadoOriginal + bonus,
            100
        );
        // Registra o jogador caso o resultado final seja 100.
        if (resultadoFinal === 100) {
            const nome = interaction.member.nickname
                || interaction.user.globalName
                || interaction.user.username;

            registrar100(
                servidorId,
                interaction.user.id,
                nome
            );
        }

        // Decide qual categoria de frase será utilizada.
        // 0 = frase numérica.
        // 1 = frase de ação.
        const tipoFrase = randomInt(0, 2);

        let frase;

        // Escolhe a frase correspondente ao resultado.
        if (tipoFrase === 0) {
            frase = frasesNumericas[resultadoFinal - 1];
        } else {
            // Formata o resultado com dois dígitos.
            const resultadoFormatado = String(resultadoFinal).padStart(2, "0");

            // Escolhe uma das frases de ação.
            const indice = randomInt(0, frasesAcoes.length);

            frase = frasesAcoes[indice].replace(
                "{X}",
                resultadoFormatado
            );
        }

        // Monta a resposta.
        let mensagem = `🎲 **${resultadoFinal}**\n${frase}`;

        if (bonus > 0) {
            mensagem += `\n\nResultado original: ${resultadoOriginal}`;
            mensagem += `\nBônus aplicado: +${bonus}`;
        }

        await interaction.reply({
            content: mensagem
        });
    }
};
