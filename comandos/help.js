const { SlashCommandBuilder } = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("help")
        .setDescription("Mostra os comandos disponíveis do Dadonho."),

    async execute(interaction) {
        const mensagem = [
            "**MANUAL DO DADONHO**",
            "",
            "**Comandos de jogo**",
            "`/girar` - realiza seu giro diário (1 a 1000).",
            "`/rank` - mostra o ranking de resultados 1000.",
            "`/semmeme` - alterna o modo sem meme.",
            "",
            "**Configuração**",
            "`/configurar` - configura o canal de rolagens.",
            "`/bonus ativar` - ativa os bônus por cargo.",
            "`/bonus desativar` - desativa os bônus por cargo.",
            "`/bonus adicionar` - adiciona bônus a um cargo.",
            "`/bonus remover` - remove o bônus de um cargo.",
            "`/bonus listar` - lista os bônus.",
            "",
            "**Administração**",
            "`/resetgiro` - libera o giro de um jogador.",
            "`/girofeito` - aplica 24 horas de espera.",
            "",
            "Dica: você também pode rolar dados digitando expressões como `1d20`, `2d6+3` ou `4d6kh3`."
        ].join("\n");

        await interaction.reply({
            content: mensagem,
            ephemeral: true
        });
    }
};
