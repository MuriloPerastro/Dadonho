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
    removerBonusCargo,
    calcularBonus
};
