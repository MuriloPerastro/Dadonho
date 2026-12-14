const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require("discord.js");

const {
    definirBonusAtivo,
    definirBonusCargo,
    removerBonusCargo
} = require("../utils/bonus");
const { obterConfiguracao } = require("../utils/configuracoes");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("bonus")
        .setDescription("Configura os bônus por cargo do Dadonho.")
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addSubcommand(subcommand =>
            subcommand
                .setName("ativar")
                .setDescription("Ativa os bônus por cargo.")
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName("desativar")
                .setDescription("Desativa os bônus por cargo.")
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName("adicionar")
                .setDescription("Define o bônus de um cargo.")
                .addRoleOption(option =>
                    option
                        .setName("cargo")
                        .setDescription("Cargo que receberá o bônus.")
                        .setRequired(true)
                )
                .addIntegerOption(option =>
                    option
                        .setName("valor")
                        .setDescription("Valor do bônus.")
                        .setMinValue(1)
                        .setMaxValue(99)
                        .setRequired(true)
                )
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName("remover")
                .setDescription("Remove o bônus de um cargo.")
                .addRoleOption(option =>
                    option
                        .setName("cargo")
                        .setDescription("Cargo que perderá o bônus.")
                        .setRequired(true)
                )
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName("listar")
                .setDescription("Mostra os bônus configurados.")
        ),

    async execute(interaction) {
        if (!interaction.guildId) {
            return interaction.reply({
                content: "Esse comando só pode ser usado em servidores.",
                ephemeral: true
            });
        }

        const servidorId = interaction.guildId;
        const acao = interaction.options.getSubcommand();

        if (acao === "ativar") {
            definirBonusAtivo(servidorId, true);
            return interaction.reply({
                content: "✅ Os bônus por cargo foram ativados.",
                ephemeral: true
            });
        }

        if (acao === "desativar") {
            definirBonusAtivo(servidorId, false);
            return interaction.reply({
                content: "⛔ Os bônus por cargo foram desativados.",
                ephemeral: true
            });
        }

        if (acao === "adicionar") {
            const cargo = interaction.options.getRole("cargo", true);
            const valor = interaction.options.getInteger("valor", true);

            definirBonusCargo(servidorId, cargo.id, valor);

            return interaction.reply({
                content: `✅ O cargo ${cargo} agora concede **+${valor}** de bônus.`,
                ephemeral: true
            });
        }

        if (acao === "remover") {
            const cargo = interaction.options.getRole("cargo", true);
            removerBonusCargo(servidorId, cargo.id);

            return interaction.reply({
                content: `🗑️ O bônus do cargo ${cargo} foi removido.`,
                ephemeral: true
            });
        }

        if (acao === "listar") {
            const configuracao = obterConfiguracao(servidorId);
            const cargosBonus = configuracao.cargosBonus || {};
            const lista = Object.entries(cargosBonus);

            if (lista.length === 0) {
                return interaction.reply({
                    content: "Nenhum cargo possui bônus configurado.",
                    ephemeral: true
                });
            }

            const texto = lista.map(([cargoId, valor]) => {
                const cargo = interaction.guild.roles.cache.get(cargoId);
                return `${cargo || `Cargo removido (${cargoId})`}: **+${valor}**`;
            }).join("\n");

            return interaction.reply({
                content:
                    `**Bônus configurados**\n\n` +
                    `Status: ${configuracao.bonusAtivo ? "Ativados" : "Desativados"}\n\n` +
                    texto,
                ephemeral: true
            });
        }

        return interaction.reply({
            content: "Ação desconhecida.",
            ephemeral: true
        });
    }
};
