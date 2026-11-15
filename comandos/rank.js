
const { SlashCommandBuilder } = require("discord.js");
const { obterRanking } = require("../utils/ranking");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("rank")
        .setDescription("Mostra o ranking dos jogadores que tiraram 100."),

    async execute(interaction) {
        const jogadores = obterRanking(interaction.guildId);

        if (jogadores.length === 0) {
            return interaction.reply({
                content: "Ainda ninguém conseguiu tirar 100. Que tristeza.",
                ephemeral: true
            });
        }

        const melhores = jogadores.slice(0, 10);

        const lista = melhores.map((jogador, indice) => {
            return `**${indice + 1}º** <@${jogador.usuarioId}> — **${jogador.total}x 100**`;
        });

        const mensagem =
            `🏆 **RANKING DO DADONHO**\n\n` +
            lista.join("\n");

        await interaction.reply({
            content: mensagem
        });
    }
};
