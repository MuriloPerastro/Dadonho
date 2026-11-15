
const { rolarDados } = require("./rolador");

// Separa a expressão em números, operadores e rolagens.
function tokenizar(expressao, rolagens) {
    const tokens = [];
    let posicao = 0;
    let totalDados = 0;

    while (posicao < expressao.length) {
        const caractere = expressao[posicao];

        if (/\s/.test(caractere)) {
            posicao++;
            continue;
        }

        // Procura uma rolagem, como 3d6 ou d20.
        const dado = expressao.slice(posicao).match(/^(\d*)d(\d+)/i);

        if (dado) {
            const quantidade = dado[1] === "" ? 1 : Number(dado[1]);
            const lados = Number(dado[2]);

            totalDados += quantidade;

            if (totalDados > 100) {
                throw new Error("O limite é de 100 dados por expressão.");
            }

            const resultado = rolarDados(quantidade, lados);

            rolagens.push({
                formula: `${quantidade}d${lados}`,
                resultados: resultado.resultados,
                total: resultado.total
            });

            tokens.push({
                tipo: "dado",
                valor: resultado.total
            });

            posicao += dado[0].length;
            continue;
        }

        // Procura números comuns.
        const numero = expressao.slice(posicao).match(/^\d+(?:\.\d+)?/);

        if (numero) {
            tokens.push(Number(numero[0]));
            posicao += numero[0].length;
            continue;
        }

        // Procura operadores e parênteses.
        if ("+-*/()".includes(caractere)) {
            tokens.push(caractere);
            posicao++;
            continue;
        }

        throw new Error(`Caractere inválido: ${caractere}`);
    }

    return tokens;
}

function calcularExpressao(expressao) {
    if (typeof expressao !== "string" || expressao.length > 100) {
        throw new Error("Expressão muito longa ou inválida.");
    }

    const rolagens = [];
    const tokens = tokenizar(expressao, rolagens);
    let posicao = 0;

    function expressaoSoma() {
        let resultado = expressaoMultiplicacao();

        while (
            tokens[posicao] === "+" ||
            tokens[posicao] === "-"
        ) {
            const operador = tokens[posicao];
            posicao++;

            const proximoValor = expressaoMultiplicacao();

            resultado = operador === "+"
                ? resultado + proximoValor
                : resultado - proximoValor;
        }

        return resultado;
    }

    function expressaoMultiplicacao() {
        let resultado = expressaoUnaria();

        while (
            tokens[posicao] === "*" ||
            tokens[posicao] === "/"
        ) {
            const operador = tokens[posicao];
            posicao++;

            const proximoValor = expressaoUnaria();

            if (operador === "/" && proximoValor === 0) {
                throw new Error("Não é possível dividir por zero.");
            }

            resultado = operador === "*"
                ? resultado * proximoValor
                : resultado / proximoValor;
        }

        return resultado;
    }

    function expressaoUnaria() {
        if (tokens[posicao] === "+") {
            posicao++;
            return expressaoUnaria();
        }

        if (tokens[posicao] === "-") {
            posicao++;
            return -expressaoUnaria();
        }

        return expressaoPrincipal();
    }

    function expressaoPrincipal() {
        const token = tokens[posicao];

        if (token === "(") {
            posicao++;

            const resultado = expressaoSoma();

            if (tokens[posicao] !== ")") {
                throw new Error("Está faltando fechar um parêntese.");
            }

            posicao++;
            return resultado;
        }

        if (typeof token === "number") {
            posicao++;
            return token;
        }

        if (token && token.tipo === "dado") {
            posicao++;
            return token.valor;
        }

        throw new Error("Expressão matemática inválida.");
    }

    if (tokens.length === 0) {
        throw new Error("Digite uma expressão.");
    }

    const resultado = expressaoSoma();

    if (posicao < tokens.length) {
        throw new Error("Há algo sobrando na expressão.");
    }

    if (!Number.isFinite(resultado)) {
        throw new Error("O resultado não é válido.");
    }

    return {
        resultado,
        rolagens
    };
}

module.exports = {
    calcularExpressao
};
