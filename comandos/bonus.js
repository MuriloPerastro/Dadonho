const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require("discord.js");

const {
    definirBonusAtivo,
    definirBonusCargo,
    definirBonusVarios,
    removerBonusCargo,
    interpretarListaBonus
} = require("../utils/bonus");
const { obterConfiguracao } = require("../utils/configuracoes");

function normalizarNome(texto) {
    return String(texto || "")
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "")
        .toLowerCase()
        .trim();
}

function resolverCargo(guild, ref) {
    const cache = guild.roles.cache;
    const bruto = String(ref || "").trim();

    const mencao = bruto.match(/^<@&(\d+)>$/);
    if (mencao) return cache.get(mencao[1]) || null;

    if (/^\d{15,25}$/.test(bruto)) {
        const porId = cache.get(bruto);
        if (porId) return porId;
    }

    const alvo = normalizarNome(bruto.replace(/^@/, ""));
    if (!alvo) return null;

    return cache.find((cargo) => normalizarNome(cargo.name) === alvo) || null;
}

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
                        .setMaxValue(999)
                        .setRequired(true)
                )
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName("adicionar-varios")
                .setDescription("Define o bônus de vários cargos de uma vez.")
                .addStringOption(option =>
                    option
                        .setName("lista")
                        .setDescription("Ex: @Cargo1 5, @Cargo2 10 (vírgula, ; ou linha; também nome do cargo)")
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
                content: "Os bônus por cargo foram ativados.",
                ephemeral: true
            });
        }

        if (acao === "desativar") {
            definirBonusAtivo(servidorId, false);
            return interaction.reply({
                content: "Os bônus por cargo foram desativados.",
                ephemeral: true
            });
        }

        if (acao === "adicionar") {
            const cargo = interaction.options.getRole("cargo", true);
            const valor = interaction.options.getInteger("valor", true);

            definirBonusCargo(servidorId, cargo.id, valor);

            return interaction.reply({
                content: `O cargo ${cargo} agora concede **+${valor}** de bônus.`,
                ephemeral: true
            });
        }

        if (acao === "adicionar-varios") {
            const lista = interaction.options.getString("lista", true);
            const { itens, erros } = interpretarListaBonus(lista);
            const validos = [];

            for (const item of itens) {
                const cargo = resolverCargo(interaction.guild, item.ref);
                if (!cargo) {
                    erros.push(`Cargo não encontrado: \`${item.ref}\``);
                    continue;
                }
                validos.push({ cargoId: cargo.id, valor: item.valor, nome: `${cargo}` });
            }

            if (validos.length === 0) {
                return interaction.reply({
                    content: `Não consegui aplicar nenhum bônus.\n${erros.join("\n")}`,
                    ephemeral: true
                });
            }

            const resultados = definirBonusVarios(
                servidorId,
                validos.map(({ cargoId, valor }) => ({ cargoId, valor }))
            );

            const linhas = resultados.map((r, i) => `${validos[i].nome} agora concede **+${r.valor}**`);
            const configuracao = obterConfiguracao(servidorId);

            let resposta = `**Bônus atualizados**\n${linhas.join("\n")}`;
            if (!configuracao.bonusAtivo) {
                resposta += "\n-# Os bônus por cargo estão desativados. Use `/bonus ativar` para ativar.";
            }
            if (erros.length > 0) {
                resposta += `\n\n**Ignorados:**\n${erros.join("\n")}`;
            }

            return interaction.reply({
                content: resposta,
                ephemeral: true
            });
        }

        if (acao === "remover") {
            const cargo = interaction.options.getRole("cargo", true);
            removerBonusCargo(servidorId, cargo.id);

            return interaction.reply({
                content: `O bônus do cargo ${cargo} foi removido.`,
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
