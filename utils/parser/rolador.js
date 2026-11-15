
const { randomInt } = require("node:crypto");

// Realiza uma rolagem de dados.
function rolarDados(quantidade, lados) {

    // Verifica se a quantidade é válida.
    if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > 100) {
        throw new Error("A quantidade de dados deve estar entre 1 e 100.");
    }

    // Verifica se o número de lados é válido.
    if (!Number.isInteger(lados) || lados < 1 || lados > 1000) {
        throw new Error("O dado deve ter entre 1 e 1000 lados.");
    }

    const resultados = [];

    // Sorteia cada dado individualmente.
    for (let i = 0; i < quantidade; i++) {
        const resultado = randomInt(1, lados + 1);

        resultados.push(resultado);
    }

    // Soma todos os resultados.
    const total = resultados.reduce(
        (soma, resultado) => soma + resultado,
        0
    );

    return {
        quantidade,
        lados,
        resultados,
        total
    };
}

module.exports = {
    rolarDados
};
