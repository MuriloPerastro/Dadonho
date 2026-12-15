const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    ChannelType
} = require("discord.js");

const { salvarCanal } = require("../utils/configuracoes");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("configurar")
        .setDescription("Configura o canal do jogo 1000 do Dadonho.")
        .addChannelOption(option =>
            option
                .setName("canal")
                .setDescription("Canal onde o jogo 1000 (girar) funcionará.")
                .addChannelTypes(ChannelType.GuildText)
                .setRequired(true)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        if (!interaction.guildId) {
            return interaction.reply({
                content: "Esse comando só pode ser usado em servidores.",
                ephemeral: true
            });
        }

        const canal = interaction.options.getChannel("canal", true);
        salvarCanal(interaction.guildId, canal.id);

        await interaction.reply({
            content: `Canal do jogo 1000 configurado: ${canal}.`,
            ephemeral: true
        });
    }
};

