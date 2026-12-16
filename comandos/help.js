const { SlashCommandBuilder } = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("help")
        .setDescription("Mostra os comandos disponíveis do Dadonho."),

    async execute(interaction) {
        const mensagem = [
            "**MANUAL DO DADONHO**",
            "",
            "**The 1000 (somente no canal configurado)**",
            "Digite `girar`, `gira`, `gira ai`, `roda`, `jira`, `girar dado` ou `BORA JOGAR` para fazer o giro (1 a 1000).",
            "Você também pode usar `/girar`.",
            "`/ficha` - mostra sua galeria de figures colecionáveis.",
            "`/semmeme` - alterna o modo sem meme.",
            "",
            "**Rolagens (em qualquer canal)**",
            "`d20` / `1d20+5` / `2d6-1` / `d20+5 to hit`",
            "`4d6kh3` (keep highest), `2d20dl1` (drop lowest), `4d6d1` (drop lowest)",
            "`1d20!` (explosão) / `1d6!5` (explode a partir de 5)",
            "`6#4d6kh3` (repetir rolagem)",
            "`4d10>>8` (sucessos) / `d20+5 >= 15` (comparação)",
            "`4dF` (dado Fate)",
            "Inline: `ataque [d20+5] dano [2d6+3]`",
            "Contas: `r204+434-23`",
            "Use o botão **Rolar de novo** nas respostas para repetir a rolagem.",
            "",
            "**Configuração (admin)**",
            "`/configurar` - configura o canal do The 1000.",
            "`/bonus ativar|desativar|adicionar|remover|listar`",
            "`/colecao desbloquear/bloquear/ver` - gerencia figures (admin).",
            "",
            "**Administração**",
            "`/resetgiro` - libera o giro de um jogador.",
            "`/girofeito` - aplica 24 horas de espera."
        ].join("\n");

        await interaction.reply({
            content: mensagem,
            ephemeral: true
        });
    }
};
