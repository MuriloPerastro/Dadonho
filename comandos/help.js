
const { SlashCommandBuilder } = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("help")
        .setDescription("Mostra os comandos disponíveis do Dadonho."),

    async execute(interaction) {
        const mensagem = [
            "🍺 **MANUAL DO DADONHO**",
            "",
            "**🎲 Comandos de jogo**",
            "`/girar` — realiza seu giro diário.",
            "`/rank` — mostra o ranking de resultados 100.",
            "`/semmeme` — alterna o modo sem meme.",
            "",
            "**⚙️ Configurações**",
            "`/configurar` — configura o canal de rolagens.",
            "`/bonus ativar` — ativa os bônus.",
            "`/bonus desativar` — desativa os bônus.",
            "`/bonus adicionar` — adiciona bônus a um cargo.",
            "`/bonus remover` — remove o bônus de um cargo.",
            "`/bonus listar` — lista os bônus.",
            "",
            "**🛠️ Administração**",
            "`/resetgiro` — libera o giro de um jogador.",
            "`/girofeito` — aplica 24 horas de espera.",
            "",
            "*Se não entendeu, problema seu. Eu também não entendo metade das coisas que faço.*"
        ].join("\n");

        await interaction.reply({
            content: mensagem,
            ephemeral: true
        });
    }
};
