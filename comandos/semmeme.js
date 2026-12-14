const { SlashCommandBuilder } = require("discord.js");
const { alternarModoSemMeme } = require("../utils/preferencias");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("semmeme")
        .setDescription("Ativa ou desativa suas frases engraçadas."),

    async execute(interaction) {
        const ativo = alternarModoSemMeme(interaction.user.id);

        await interaction.reply({
            content: ativo
                ? "🔇 Modo sem meme ativado. Agora só números, sem gracinha."
                : "🎭 Modo sem meme desativado. O Dadonho voltou a falar besteira!",
            ephemeral: true
        });
    }
};
