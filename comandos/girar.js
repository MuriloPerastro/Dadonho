const { SlashCommandBuilder } = require("discord.js");
const { executarGiro } = require("../utils/giro");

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

        return executarGiro({
            guildId: interaction.guildId,
            channelId: interaction.channelId,
            user: interaction.user,
            member: interaction.member,
            responderEphemeral: (content) => interaction.reply({ content, ephemeral: true }),
            responder: (content, opts = {}) => interaction.reply({ content, ...opts })
        });
    }
};
