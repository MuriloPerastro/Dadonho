const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require("discord.js");

const { aplicarCooldown } = require("../utils/cooldowns");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("girofeito")
        .setDescription("Aplica 24 horas de espera ao giro de um jogador.")
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addUserOption(option =>
            option
                .setName("usuario")
                .setDescription("Jogador que deverá esperar 24 horas.")
                .setRequired(true)
        ),

    async execute(interaction) {
        const usuario = interaction.options.getUser("usuario", true);
        aplicarCooldown(usuario.id);

        await interaction.reply({
            content: `⏳ ${usuario} agora precisa esperar 24 horas para girar novamente.`,
            ephemeral: true
        });
    }
};
