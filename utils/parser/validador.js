
const { rolarDados } = require("./rolador");

// Verifica e interpreta uma expressão simples de dados.
function validarExpressao(expressao) {

    // Remove espaços e transforma letras em minúsculas.
    const texto = expressao.trim().toLowerCase();

    // Verifica se a expressão segue o formato NdN.
    const correspondencia = texto.match(/^(\d*)d(\d+)$/);

    if (!correspondencia) {
        return {
            valido: false,
            erro: "Expressão inválida. Exemplo: 2d20 ou d100."
        };
    }

    // Se a quantidade estiver vazia, considera apenas um dado.
    const quantidade = correspondencia[1] === ""
        ? 1
        : Number(correspondencia[1]);

    const lados = Number(correspondencia[2]);

    // Verifica os limites antes de realizar a rolagem.
    if (quantidade < 1 || quantidade > 100) {
        return {
            valido: false,
            erro: "Você pode rolar de 1 até 100 dados."
        };
    }

    if (lados < 1 || lados > 1000) {
        return {
            valido: false,
            erro: "Os dados precisam ter entre 1 e 1000 lados."
        };
    }

    return {
        valido: true,
        resultado: rolarDados(quantidade, lados)
    };
}

module.exports = {
    validarExpressao
};
