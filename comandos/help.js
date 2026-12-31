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
            "Tentar girar no cooldown rende frases variadas; às vezes o Dadonho demora 5s de propósito.",
            "Insistir no cooldown aumenta o castigo: 2 tentativas bloqueadas já viram 50h; depois 100h.",
            "Depois de algumas mensagens do The 1000, o Dadonho manda um emoji customizado do servidor em uma mensagem separada.",
            "No The 1000 o Dadonho marca o jogador com @ em vez de usar o nome.",
            "O usuário `jare` é tratado de forma especial: é chamado de `jare` (sem ping), recebe frases próprias e o Dadonho demora 5s ou mais para responder.",
            "O usuário `daniel` é tratado de forma especial: é chamado de `daniel` (sem ping) e recebe 40 frases próprias no giro (lactose, como tá o trampo, fruta do Loki e mais).",
            "Às vezes, com resultado até 30, o Dadonho engole o dado e só entrega o valor 6 horas depois.",
            "`/ficha` - mostra sua galeria de figures colecionáveis.",
            "`/semmeme` - alterna o modo sem meme.",
            "",
            "**Rolagens (em qualquer canal)**",
            "`d20` / `1d20+5` / `2d6-1` / `d20+5 to hit`",
            "`4d6kh3` (manter maiores), `2d20dl1` (descartar menores), `4d6d1` (descartar menor), `4d6kl2` (manter menores)",
            "`1d20!` (explosão) / `1d6!5` (explode a partir de 5) / `4d6ns` (sem ordenar)",
            "`4d6c19` (marca crítico com negrito) / `4d6--2` (tira 2 de cada dado) / `4d6++2`",
            "`6#4d6kh3` (repetir rolagem) / `s#4d6` (resultado em spoiler)",
            "`4d10>>8` (sucessos) / `10d6 << 3` / `d20+5 >= 15` (comparação)",
            "`4dF` (dado Fate) / `B6`, `G6`, `W6` (Burning Wheel)",
            "Inline: `ataque [d20+5] dano [2d6+3]`",
            "Contas: `r204+434-23` ou `& 2+2`",
            "Use o botão **Rolar de novo** nas respostas para repetir a rolagem; quem clicar aparece marcado com @ na nova resposta.",
            "",
            "**Configuração (admin)**",
            "`/falar mensagem:texto` - faz o Dadonho falar no canal sem mostrar o comando.",
            "`/configurar` - configura o canal do The 1000.",
            "`/bonus ativar|desativar|adicionar|adicionar-varios|remover|listar`",
            "`/bonus adicionar-varios lista:@Cargo1 5, @Cargo2 10` - define vários bônus de uma vez.",
            "`/colecao desbloquear/bloquear/ver` - gerencia figures (admin).",
            "As configurações são salvas automaticamente no Discord e restauradas após deploy.",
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
