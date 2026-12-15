const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
const { listarColecionaveis, desbloquearItem, bloquearItem, obterDesbloqueados } = require("../utils/colecao");

function podeGerenciar(interaction) {
    return interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild)
        || interaction.memberPermissions?.has(PermissionFlagsBits.Administrator);
}

const choices = listarColecionaveis().map((c) => ({ name: c.nome, value: c.id }));

module.exports = {
    data: new SlashCommandBuilder()
        .setName("colecao")
        .setDescription("Gerencia as figures da galeria (admin).")
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .addSubcommand((sub) =>
            sub
                .setName("desbloquear")
                .setDescription("Desbloqueia uma figure para um usuário.")
                .addUserOption((opt) => opt.setName("usuario").setDescription("Usuário").setRequired(true))
                .addStringOption((opt) => {
                    opt.setName("item").setDescription("Figure").setRequired(true);
                    for (const c of choices) opt.addChoices(c);
                    return opt;
                })
        )
        .addSubcommand((sub) =>
            sub
                .setName("bloquear")
                .setDescription("Bloqueia (remove) uma figure de um usuário.")
                .addUserOption((opt) => opt.setName("usuario").setDescription("Usuário").setRequired(true))
                .addStringOption((opt) => {
                    opt.setName("item").setDescription("Figure").setRequired(true);
                    for (const c of choices) opt.addChoices(c);
                    return opt;
                })
        )
        .addSubcommand((sub) =>
            sub
                .setName("ver")
                .setDescription("Mostra quais figures um usuário tem.")
                .addUserOption((opt) => opt.setName("usuario").setDescription("Usuário").setRequired(true))
        ),

    async execute(interaction) {
        if (!interaction.guildId) {
            return interaction.reply({ content: "Esse comando só pode ser usado em servidores.", ephemeral: true });
        }
        if (!podeGerenciar(interaction)) {
            return interaction.reply({ content: "Você não tem permissão pra mexer nisso. (precisa de Gerenciar Servidor)", ephemeral: true });
        }

        const sub = interaction.options.getSubcommand();
        const usuario = interaction.options.getUser("usuario");

        if (sub === "ver") {
            const itens = listarColecionaveis();
            const desbloqueados = obterDesbloqueados(interaction.guildId, usuario.id);
            const linhas = itens.map((i) => `${desbloqueados[i.id] ? "✅" : "🔒"} ${i.nome} (\`${i.id}\`)`).join("\n");
            return interaction.reply({ content: `Coleção de **${usuario.globalName || usuario.username}**:\n\n${linhas}`, ephemeral: true });
        }

        const itemId = interaction.options.getString("item");

        if (sub === "desbloquear") {
            const res = desbloquearItem(interaction.guildId, usuario.id, itemId);
            if (!res.ok) return interaction.reply({ content: "Figure não encontrada.", ephemeral: true });
            const msg = res.novo
                ? `Figure **${res.item.nome}** desbloqueada para ${usuario}.`
                : `Esse usuário já tinha a figure **${res.item.nome}**.`;
            return interaction.reply({ content: msg, ephemeral: true });
        }

        if (sub === "bloquear") {
            const res = bloquearItem(interaction.guildId, usuario.id, itemId);
            if (!res.ok) return interaction.reply({ content: "Figure não encontrada.", ephemeral: true });
            const msg = res.removido
                ? `Figure **${res.item.nome}** removida de ${usuario}.`
                : `Esse usuário já não tinha a figure **${res.item.nome}**.`;
            return interaction.reply({ content: msg, ephemeral: true });
        }
    }
};
