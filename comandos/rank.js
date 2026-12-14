const { SlashCommandBuilder } = require("discord.js");
const { obterRanking } = require("../utils/ranking");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("rank")
        .setDescription("Mostra o ranking dos jogadores que chegaram em 1000."),

    async execute(interaction) {
        if (!interaction.guildId) {
            return interaction.reply({
                content: "Esse comando só pode ser usado em servidores.",
                ephemeral: true
            });
        }

        const jogadores = obterRanking(interaction.guildId);

        if (jogadores.length === 0) {
            return interaction.reply({
                content: "Ainda ninguém conseguiu chegar em 1000. Que tristeza.",
                ephemeral: true
            });
        }

        const melhores = jogadores.slice(0, 10);
        const lista = melhores.map((jogador, indice) =>
            `**${indice + 1}.** <@${jogador.usuarioId}> - **${jogador.total}x 1000**`
        );

        const mensagem = `**RANKING DO DADONHO**\n\n${lista.join("\n")}`;
        await interaction.reply({ content: mensagem });
    }
};
