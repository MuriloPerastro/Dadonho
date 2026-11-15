
const {
    obterConfiguracao,
    atualizarConfiguracao
} = require("./configuracoes");

// Ativa ou desativa os bônus de um servidor.
function definirBonusAtivo(guildId, ativo) {
    atualizarConfiguracao(guildId, {
        bonusAtivo: ativo
    });
}

// Adiciona ou altera o bônus de um cargo.
function definirBonusCargo(guildId, cargoId, valor) {
    const configuracao = obterConfiguracao(guildId);

    const cargosBonus = configuracao.cargosBonus || {};

    cargosBonus[cargoId] = valor;

    atualizarConfiguracao(guildId, {
        cargosBonus: cargosBonus
    });
}

// Remove um cargo da configuração de bônus.
function removerBonusCargo(guildId, cargoId) {
    const configuracao = obterConfiguracao(guildId);

    const cargosBonus = configuracao.cargosBonus || {};

    delete cargosBonus[cargoId];

    atualizarConfiguracao(guildId, {
        cargosBonus: cargosBonus
    });
}

// Calcula somente o maior bônus entre os cargos do membro.

function calcularBonus(guildId, membro) {
    const configuracao = obterConfiguracao(guildId);

    if (!configuracao.bonusAtivo) {
        return 0;
    }

    const cargosBonus = configuracao.cargosBonus || {};

    let maiorBonus = 0;

    // Obtém os IDs dos cargos do jogador.
    const cargos = membro.roles.cache
        ? membro.roles.cache.keys()
        : membro.roles;

    // Verifica o bônus de cada cargo.
    for (const cargoId of cargos) {
        const bonus = cargosBonus[cargoId] || 0;

        if (bonus > maiorBonus) {
            maiorBonus = bonus;
        }
    }

    return maiorBonus;
}


module.exports = {
    definirBonusAtivo,
    definirBonusCargo,
    removerBonusCargo,
    calcularBonus
};
