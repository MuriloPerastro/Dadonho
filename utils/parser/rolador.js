const { randomInt } = require("node:crypto");

// Rola uma quantidade de dados com N lados.
function rolarDados(quantidade, lados) {
    if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > 100) {
        throw new Error("A quantidade de dados deve estar entre 1 e 100.");
    }

    if (!Number.isInteger(lados) || lados < 1 || lados > 1000) {
        throw new Error("O dado deve ter entre 1 e 1000 lados.");
    }

    const resultados = [];
    for (let i = 0; i < quantidade; i++) {
        resultados.push(randomInt(1, lados + 1));
    }

    const total = resultados.reduce((soma, resultado) => soma + resultado, 0);

    return { quantidade, lados, resultados, total };
}

module.exports = { rolarDados };
