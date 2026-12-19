const {
    obterConfiguracao,
    atualizarConfiguracao
} = require("./configuracoes");

function definirBonusAtivo(guildId, ativo) {
    atualizarConfiguracao(guildId, { bonusAtivo: Boolean(ativo) });
}

function definirBonusCargo(guildId, cargoId, valor) {
    const configuracao = obterConfiguracao(guildId);
    const cargosBonus = { ...(configuracao.cargosBonus || {}) };
    cargosBonus[cargoId] = valor;
    atualizarConfiguracao(guildId, { cargosBonus });
}

function removerBonusCargo(guildId, cargoId) {
    const configuracao = obterConfiguracao(guildId);
    const cargosBonus = { ...(configuracao.cargosBonus || {}) };
    delete cargosBonus[cargoId];
    atualizarConfiguracao(guildId, { cargosBonus });
}

// Interpreta uma lista tipo "Cargo1 5, Cargo2 10" (também aceita ; ou linha,
// formato "Cargo: 5", "Cargo = 5", "Cargo valor 5" e menção <@&id>).
function interpretarListaBonus(texto) {
    const pedacos = String(texto || "")
        .split(/[\n;,]+/)
        .map((p) => p.trim())
        .filter(Boolean);

    const itens = [];
    const erros = [];

    if (pedacos.length === 0) {
        erros.push("Nenhum cargo informado.");
        return { itens, erros };
    }

    for (const pedaco of pedacos) {
        const m = pedaco.match(/^(.*?)[\s:=]+(?:valor\s*[:=]?\s*)?([+-]?\d+)\s*$/i);
        if (!m || !m[1].trim()) {
            erros.push(`Não entendi: \`${pedaco}\``);
            continue;
        }

        const valor = Number(m[2]);
        if (!Number.isInteger(valor) || valor < 1 || valor > 999) {
            erros.push(`Valor inválido em \`${pedaco}\` (use de 1 a 999).`);
            continue;
        }

        itens.push({ ref: m[1].trim(), valor });
    }

    return { itens, erros };
}

function definirBonusVarios(guildId, itens) {
    const configuracao = obterConfiguracao(guildId);
    const cargosBonus = { ...(configuracao.cargosBonus || {}) };
    const resultados = [];

    for (const { cargoId, valor } of itens) {
        const novo = !(cargoId in cargosBonus);
        cargosBonus[cargoId] = valor;
        resultados.push({ cargoId, valor, novo });
    }

    atualizarConfiguracao(guildId, { cargosBonus });
    return resultados;
}

// Retorna o maior bônus entre os cargos do membro.
function calcularBonus(guildId, membro) {
    const configuracao = obterConfiguracao(guildId);
    if (!configuracao.bonusAtivo) return 0;

    const cargosBonus = configuracao.cargosBonus || {};
    let maiorBonus = 0;

    const cargos = membro?.roles?.cache
        ? [...membro.roles.cache.keys()]
        : Array.isArray(membro?.roles)
            ? membro.roles
            : [];

    for (const cargoId of cargos) {
        const bonus = Number(cargosBonus[cargoId]) || 0;
        if (bonus > maiorBonus) maiorBonus = bonus;
    }

    return maiorBonus;
}

module.exports = {
    definirBonusAtivo,
    definirBonusCargo,
    definirBonusVarios,
    removerBonusCargo,
    interpretarListaBonus,
    calcularBonus
};
