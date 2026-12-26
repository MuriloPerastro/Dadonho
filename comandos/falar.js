const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("falar")
        .setDescription("Faz o Dadonho falar uma mensagem no canal (o comando fica oculto).")
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addStringOption((option) =>
            option
                .setName("mensagem")
                .setDescription("Mensagem que o Dadonho vai enviar.")
                .setRequired(true)
                .setMaxLength(2000)
        ),

    async execute(interaction) {
        const mensagem = String(interaction.options.getString("mensagem", true) ?? "").trim();
        if (!mensagem) {
            return interaction.reply({
                content: "Escreva a mensagem que o Dadonho deve falar.",
                ephemeral: true
            });
        }

        const canal = interaction.channel;
        if (!canal || typeof canal.send !== "function") {
            return interaction.reply({
                content: "Não consegui enviar a mensagem neste canal.",
                ephemeral: true
            });
        }

        let adiado = false;

        try {
            if (!interaction.deferred && !interaction.replied) {
                await interaction.deferReply({ ephemeral: true });
                adiado = true;
            }

            await canal.send({
                content: mensagem.slice(0, 2000),
                allowedMentions: { parse: ["users"] }
            });

            // Apaga o "pensando..." efêmero; se não der, deixa uma confirmação só para quem usou.
            try {
                if (typeof interaction.deleteReply === "function") {
                    await interaction.deleteReply();
                } else {
                    await interaction.editReply({ content: "Mensagem enviada." });
                }
            } catch {
                try {
                    await interaction.editReply({ content: "Mensagem enviada." });
                } catch {
                    // sem confirmação: a mensagem já foi enviada no canal
                }
            }
        } catch (erro) {
            console.error("Erro ao executar /falar:", erro);
            const resposta = { content: "Não consegui enviar a mensagem.", ephemeral: true };
            if (adiado || interaction.deferred || interaction.replied) {
                await interaction.editReply(resposta).catch(() => {});
            } else {
                await interaction.reply(resposta).catch(() => {});
            }
        }
    }
};
