const { SlashCommandBuilder, AttachmentBuilder } = require("discord.js");
const { gerarImagemGaleria } = require("../utils/galeria");
const { obterDesbloqueados, listarColecionaveis } = require("../utils/colecao");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("ficha")
        .setDescription("Mostra sua galeria de figures do Dadonho.")
        .addUserOption((option) =>
            option
                .setName("usuario")
                .setDescription("Ver a ficha de outro usuário (opcional).")
                .setRequired(false)
        ),

    async execute(interaction) {
        if (!interaction.guildId) {
            return interaction.reply({
                content: "Esse comando só pode ser usado em servidores.",
                ephemeral: true
            });
        }

        const alvo = interaction.options.getUser("usuario") || interaction.user;
        const desbloqueados = obterDesbloqueados(interaction.guildId, alvo.id);
        const itens = listarColecionaveis();
        const qtd = itens.filter((i) => desbloqueados[i.id]).length;

        await interaction.deferReply();

        try {
            const png = await gerarImagemGaleria(interaction.guildId, alvo.id, desbloqueados);
            const arquivo = new AttachmentBuilder(png, { name: `ficha-${alvo.id}.png` });
            await interaction.editReply({
                content: `Galeria de **${alvo.globalName || alvo.username}** — ${qtd}/${itens.length} figures desbloqueadas.`,
                files: [arquivo]
            });
        } catch (erro) {
            console.error("Erro ao gerar ficha:", erro);
            const lista = itens.map((i) => `${desbloqueados[i.id] ? "✅" : "🔒"} ${i.nome}`).join("\n");
            await interaction.editReply({
                content: `Galeria de **${alvo.globalName || alvo.username}** — ${qtd}/${itens.length}\n\n${lista}`
            });
        }
    }
};
