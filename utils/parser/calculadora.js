
const { rolarDadosModificados } = require("./modificadores");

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

        // Reconhece dados, explosões e seleção.
        const dado = expressao.slice(posicao).match(
            /^(\d*)d(\d+)(?:!(\d+)?)?(?:(kh|kl|k|dh|dl|d)(\d+))?/i
        );

        // Reconhece contagem de sucessos e falhas.
        const comparacao = expressao.slice(posicao).match(/^(>>|<<)(\d+)/);

        if (comparacao) {
            tokens.push({
                tipo: "comparacao",
                operador: comparacao[1],
                limite: Number(comparacao[2])
            });

            posicao += comparacao[0].length;
            continue;
        }


        if (dado) {
            const quantidade = dado[1] === ""
                ? 1
                : Number(dado[1]);

            const lados = Number(dado[2]);
            const temExplosao = dado[0].includes("!");

            const limiteExplosao = temExplosao
                ? (dado[3] ? Number(dado[3]) : lados)
                : null;

            let tipoSelecao = dado[4] || null;

            if (tipoSelecao === "k") tipoSelecao = "kh";
            if (tipoSelecao === "d") tipoSelecao = "dl";

            const quantidadeSelecao = dado[5]
                ? Number(dado[5])
                : 0;

            const resultado = rolarDadosModificados(
                quantidade,
                lados,
                limiteExplosao,
                tipoSelecao,
                quantidadeSelecao,
                100 - totalDados
            );

            totalDados += resultado.grupos.reduce(
                (soma, grupo) => soma + grupo.length,
                0
            );

            let formula = `${quantidade}d${lados}`;

            if (temExplosao) {
                formula += dado[3] ? `!${dado[3]}` : "!";
            }

            if (dado[4]) {
                formula += `${dado[4]}${dado[5]}`;
            }

            rolagens.push({
                formula,
                grupos: resultado.grupos,
                valoresPorDado: resultado.valoresPorDado,
                mantidos: resultado.mantidos,
                total: resultado.total,
                explosoes: resultado.explosoes
            });

            tokens.push({
                tipo: "dado",
                valor: resultado.total
            });

            posicao += dado[0].length;
            continue;
        }

        const numero = expressao.slice(posicao).match(/^\d+(?:\.\d+)?/);

        if (numero) {
            tokens.push(Number(numero[0]));
            posicao += numero[0].length;
            continue;
        }

        if ("+-*/()".includes(caractere)) {
            tokens.push(caractere);
            posicao++;
            continue;
        }

        throw new Error(`Caractere inválido: ${caractere}`);
    }

    return tokens;
}

// Conta quantos dados atingiram o limite.
function contarSucessos(expressao, operador, limite) {
    const rolagens = [];
    const tokens = tokenizar(expressao, rolagens);

    // A contagem precisa receber uma única rolagem.
    if (
        tokens.length !== 1 ||
        tokens[0].tipo !== "dado" ||
        rolagens.length !== 1
    ) {
        throw new Error(
            "A contagem de sucessos precisa de uma única rolagem, como 4d10."
        );
    }

    const rolagem = rolagens[0];

    let sucessos = 0;

    for (let i = 0; i < rolagem.valoresPorDado.length; i++) {
        if (!rolagem.mantidos[i]) continue;

        const valor = rolagem.valoresPorDado[i];

        if (operador === ">>" && valor >= limite) {
            sucessos++;
        }

        if (operador === "<<" && valor <= limite) {
            sucessos++;
        }
    }

    return {
        resultado: sucessos,
        rolagens,
        comparacao: {
            operador,
            limite,
            sucessos
        }
    };
}

function calcularExpressao(expressao) {
    if (typeof expressao !== "string" || expressao.length > 100) {
        throw new Error("Expressão muito longa ou inválida.");
    }

    // Verifica se a expressão usa contagem de sucessos.
    const comparacao = expressao.match(
        /^(.+?)\s*(>>|<<)\s*(\d+)$/
    );

    if (comparacao) {
        return contarSucessos(
            comparacao[1].trim(),
            comparacao[2],
            Number(comparacao[3])
        );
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
            const operador = tokens[posicao++];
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
            const operador = tokens[posicao++];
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

        if (token && token.tipo === "comparacao") {
            posicao++;

            const dadoAnterior = tokens[posicao - 2];

            if (!dadoAnterior || dadoAnterior.tipo !== "dado") {
                throw new Error("A comparação precisa vir depois de uma rolagem.");
            }

            const rolagem = rolagens[rolagens.length - 1];

            const sucessos = rolagem.valoresPorDado.filter(valor => {
                return token.operador === ">>"
                    ? valor >= token.limite
                    : valor <= token.limite;
            }).length;

            return sucessos;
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
