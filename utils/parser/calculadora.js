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

        // dado: XdY / dY / dF, com !, kh/kl/k/dh/dl/d, e ns opcional
        const dado = expressao.slice(posicao).match(
            /^(\d*)d(\d+|F)(?:!(\d+)?)?(?:(kh|kl|k|dh|dl|d)(\d+))?(ns)?/i
        );

        if (dado) {
            const ladosRaw = dado[2];
            const lados = String(ladosRaw).toUpperCase() === "F" ? "F" : Number(ladosRaw);
            const quantidade = dado[1] === "" ? 1 : Number(dado[1]);
            const temExplosao = dado[0].includes("!");
            const limiteExplosao = temExplosao
                ? (dado[3] ? Number(dado[3]) : (lados === "F" ? null : lados))
                : null;

            let tipoSelecao = dado[4] || null;
            if (tipoSelecao === "k") tipoSelecao = "kh";
            if (tipoSelecao === "d") tipoSelecao = "dl";
            const quantidadeSelecao = dado[5] ? Number(dado[5]) : 0;

            const resultado = rolarDadosModificados(
                quantidade,
                lados,
                limiteExplosao,
                tipoSelecao,
                quantidadeSelecao,
                100 - totalDados
            );

            totalDados += resultado.grupos.reduce((soma, grupo) => soma + grupo.length, 0);

            let formula = `${quantidade}d${String(ladosRaw).toLowerCase()}`;
            if (temExplosao) formula += dado[3] ? `!${dado[3]}` : "!";
            if (dado[4]) formula += `${dado[4].toLowerCase()}${dado[5]}`;

            rolagens.push({
                formula,
                lados,
                grupos: resultado.grupos,
                valoresPorDado: resultado.valoresPorDado,
                mantidos: resultado.mantidos,
                total: resultado.total,
                explosoes: resultado.explosoes
            });

            tokens.push({ tipo: "dado", valor: resultado.total });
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

        // Texto restante (label tipo "to hit")
        return { tokens, posicao, resto: expressao.slice(posicao) };
    }

    return { tokens, posicao, resto: "" };
}

function contarSucessos(rolagens, tokens, operador, limite) {
    if (tokens.length !== 1 || tokens[0].tipo !== "dado" || rolagens.length !== 1) {
        throw new Error("A contagem de sucessos precisa de uma única rolagem, como 4d10.");
    }

    const rolagem = rolagens[0];
    let sucessos = 0;

    for (let i = 0; i < rolagem.valoresPorDado.length; i++) {
        if (!rolagem.mantidos[i]) continue;
        const valor = rolagem.valoresPorDado[i];
        if (operador === ">>" && valor >= limite) sucessos++;
        if (operador === "<<" && valor <= limite) sucessos++;
    }

    return {
        resultado: sucessos,
        rolagens,
        comparacao: { operador, limite, sucessos }
    };
}

function avaliarTexto(expressao) {
    const rolagens = [];
    const t = tokenizar(expressao, rolagens);
    const tokens = t.tokens;
    let posicao = 0;

    function expressaoSoma() {
        let resultado = expressaoMultiplicacao();
        while (tokens[posicao] === "+" || tokens[posicao] === "-") {
            const operador = tokens[posicao++];
            const proximoValor = expressaoMultiplicacao();
            resultado = operador === "+" ? resultado + proximoValor : resultado - proximoValor;
        }
        return resultado;
    }

    function expressaoMultiplicacao() {
        let resultado = expressaoUnaria();
        while (tokens[posicao] === "*" || tokens[posicao] === "/") {
            const operador = tokens[posicao++];
            const proximoValor = expressaoUnaria();
            if (operador === "/" && proximoValor === 0) {
                throw new Error("Não é possível dividir por zero.");
            }
            resultado = operador === "*" ? resultado * proximoValor : resultado / proximoValor;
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
            if (tokens[posicao] !== ")") throw new Error("Está faltando fechar um parêntese.");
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

    if (tokens.length === 0) throw new Error("Digite uma expressão.");

    const resultado = expressaoSoma();

    if (posicao < tokens.length) {
        throw new Error("Há algo sobrando na expressão.");
    }

    const label = (t.resto || "").trim();
    if (label && /^[+\-*/()!<>#]/.test(label)) {
        throw new Error("Há algo sobrando na expressão.");
    }

    if (!Number.isFinite(resultado)) throw new Error("O resultado não é válido.");

    return { resultado, rolagens, label: label || undefined };
}

function calcularUmaExpressao(expressao) {
    const texto = expressao.trim();

    // Contagem de sucessos: 10d6 >> 4 / 10d6 << 3
    const sucesso = texto.match(/^(.+?)\s*(>>|<<)\s*(\d+)\s*$/);
    if (sucesso) {
        const rolagens = [];
        const t = tokenizar(sucesso[1].trim(), rolagens);
        if (t.resto.trim()) throw new Error("Expressão inválida.");
        return contarSucessos(rolagens, t.tokens, sucesso[2], Number(sucesso[3]));
    }

    // Comparação simples: d20+5 >= 15
    const cmp = texto.match(/^(.+?)\s*(>=|<=|==|!=|<>|=|>|<)\s*(.+)$/);
    if (cmp) {
        const esquerda = avaliarTexto(cmp[1].trim());
        const direita = avaliarTexto(cmp[3].trim());
        if (direita.rolagens.length > 0) {
            // permite, mas raro; só usamos o valor
        }
        const op = cmp[2];
        let ok = false;
        if (op === "<") ok = esquerda.resultado < direita.resultado;
        else if (op === ">") ok = esquerda.resultado > direita.resultado;
        else if (op === "<=") ok = esquerda.resultado <= direita.resultado;
        else if (op === ">=") ok = esquerda.resultado >= direita.resultado;
        else if (op === "==" || op === "=") ok = esquerda.resultado === direita.resultado;
        else if (op === "!=" || op === "<>") ok = esquerda.resultado !== direita.resultado;

        return {
            resultado: esquerda.resultado,
            rolagens: [...esquerda.rolagens, ...direita.rolagens],
            comparacaoSimples: { operador: op, direita: direita.resultado, sucesso: ok },
            expressao: texto
        };
    }

    const r = avaliarTexto(texto); r.expressao = texto; return r;
}

function calcularExpressao(expressao) {
    if (typeof expressao !== "string" || expressao.length > 300) {
        throw new Error("Expressão muito longa ou inválida.");
    }

    const texto = expressao.trim();

    // Repetição: N#expressao (ex: 6#4d6kh3)
    const repeticao = texto.match(/^(\d+)\s*#\s*(.+)$/s);
    if (repeticao) {
        const vezes = Number(repeticao[1]);
        if (!Number.isInteger(vezes) || vezes < 1 || vezes > 20) {
            throw new Error("A repetição deve ser entre 1 e 20 (ex: 6#4d6).");
        }
        const expr = repeticao[2].trim();
        const resultados = [];
        for (let i = 0; i < vezes; i++) {
            resultados.push(calcularUmaExpressao(expr));
        }
        return { repeticoes: resultados, vezes, expressao: expr };
    }

    return calcularUmaExpressao(texto);
}

module.exports = { calcularExpressao };


