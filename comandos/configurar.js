
const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("configurar")
        .setDescription("Configura o canal de rolagens do Dadonho.")
        .addChannelOption(option =>
            option
                .setName("canal")
                .setDescription("Canal onde o Dadonho realizará as rolagens.")
                .setRequired(true)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        const canal = interaction.options.getChannel("canal");

        await interaction.reply({
            content: `🎲 O canal de rolagens será configurado como ${canal}.`,
            ephemeral: true
        });
    }
};
