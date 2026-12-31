const { SlashCommandBuilder } = require("discord.js");
const { executarGiro } = require("../utils/giro");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("girar")
        .setDescription("Gira o The 1000 e recebe um resultado de 1 a 1000 (apenas no canal configurado)."),

    async execute(interaction) {
        if (!interaction.guildId) {
            return interaction.reply({
                content: "Esse comando só pode ser usado em servidores.",
                ephemeral: true
            });
        }

        let adiado = false;

        return executarGiro({
            guildId: interaction.guildId,
            channelId: interaction.channelId,
            guild: interaction.guild,
            user: interaction.user,
            member: interaction.member,
            adiarResposta: async (ephemeral = true) => {
                if (adiado || interaction.deferred || interaction.replied) return;
                await interaction.deferReply({ ephemeral: Boolean(ephemeral) });
                adiado = true;
            },
            responderEphemeral: (content, opts = {}) => {
                if (adiado) return interaction.editReply({ content, ...opts });
                return interaction.reply({ content, ephemeral: true, ...opts });
            },
            responder: (content, opts = {}) => {
                if (adiado) return interaction.editReply({ content, ...opts });
                return interaction.reply({ content, ...opts });
            },
            responderFollowUp: (payload) => interaction.followUp(payload),
            responderEmoji: (content, opts = {}) => interaction.followUp({
                content,
                ephemeral: Boolean(opts.ephemeral),
                allowedMentions: { parse: [] }
            })
        });
    }
};

