
const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    ChannelType
} = require("discord.js");

// Importa a função responsável por salvar o canal.
const { salvarCanal } = require("../utils/configuracoes");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("configurar")
        .setDescription("Configura o canal de rolagens do Dadonho.")
        .addChannelOption(option =>
            option
                .setName("canal")
                .setDescription("Canal onde o Dadonho realizará as rolagens.")
                .addChannelTypes(ChannelType.GuildText)
                .setRequired(true)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {

        const canal = interaction.options.getChannel("canal");

        const servidorId = interaction.guildId;

        salvarCanal(servidorId, canal.id);

        await interaction.reply({
            content: `🎲 Canal de rolagens configurado: ${canal}.`,
            ephemeral: true
        });
    }
};
