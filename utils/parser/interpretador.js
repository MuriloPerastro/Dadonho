
const { validarExpressao } = require("./validador");
const { formatarResultado } = require("./formatador");
const { calcularExpressao } = require("./calculadora");

function interpretarExpressao(expressao) {
    // Primeiro tenta identificar uma rolagem de dados.
    const validacao = validarExpressao(expressao);

    if (validacao.valido) {
        return {
            sucesso: true,
            mensagem: formatarResultado(validacao.resultado),
            dados: validacao.resultado
        };
    }

    // Se não for uma rolagem, tenta calcular uma expressão matemática.
    try {
        const resultado = calcularExpressao(expressao);

        return {
            sucesso: true,
            mensagem: `Resultado: ${resultado}`
        };
    } catch (erro) {
        return {
            sucesso: false,
            mensagem: erro.message
        };
    }
}

module.exports = {
    interpretarExpressao
};
