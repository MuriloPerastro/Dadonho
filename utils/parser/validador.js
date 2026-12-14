const { rolarDados } = require("./rolador");

// Valida e interpreta uma expressão simples de dados (NdN).
function validarExpressao(expressao) {
    const texto = String(expressao).trim().toLowerCase();
    const correspondencia = texto.match(/^(\d*)d(\d+)$/);

    if (!correspondencia) {
        return {
            valido: false,
            erro: "Expressão inválida. Exemplo: 2d20 ou d100."
        };
    }

    const quantidade = correspondencia[1] === "" ? 1 : Number(correspondencia[1]);
    const lados = Number(correspondencia[2]);

    if (quantidade < 1 || quantidade > 100) {
        return { valido: false, erro: "Você pode rolar de 1 até 100 dados." };
    }

    if (lados < 1 || lados > 1000) {
        return { valido: false, erro: "Os dados precisam ter entre 1 e 1000 lados." };
    }

    return { valido: true, resultado: rolarDados(quantidade, lados) };
}

module.exports = { validarExpressao };
