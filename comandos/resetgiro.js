const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require("discord.js");

const { resetarCooldown } = require("../utils/cooldowns");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("resetgiro")
        .setDescription("Libera o giro diário de um jogador.")
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addUserOption(option =>
            option
                .setName("usuario")
                .setDescription("Jogador que terá o giro liberado.")
                .setRequired(true)
        ),

    async execute(interaction) {
        const usuario = interaction.options.getUser("usuario", true);
        resetarCooldown(usuario.id);

        await interaction.reply({
            content: `✅ O cooldown de ${usuario} foi removido. Ele já pode girar novamente.`,
            ephemeral: true
        });
    }
};
