const { rolarDadosModificados } = require("./modificadores");

// Lê os modificadores colados logo depois do dado:
// !, !Z, kh/kl/dh/dl/k/d + N, cZ, ns e ajustes por dado (++N / --N).
function lerModificadores(resto) {
    let pos = 0;
    const mods = {
        explodir: false,
        explodeMin: null,
        formulaMods: "",
        tipoSelecao: null,
        quantidadeSelecao: 0,
        critRange: null,
        semOrdenacao: false,
        ajustes: []
    };

    let continuar = true;
    while (continuar) {
        continuar = false;
        const trecho = resto.slice(pos);
        let m;

        if ((m = trecho.match(/^!(\d+)?/))) {
            mods.explodir = true;
            mods.explodeMin = m[1] ? Number(m[1]) : null;
            mods.formulaMods += "!" + (m[1] || "");
            pos += m[0].length;
            continuar = true;
            continue;
        }

        if ((m = trecho.match(/^(kh|kl|dh|dl|k|d)(\d+)/i))) {
            let tipo = m[1].toLowerCase();
            if (tipo === "k") tipo = "kh";
            if (tipo === "d") tipo = "dl";
            mods.tipoSelecao = tipo;
            mods.quantidadeSelecao = Number(m[2]);
            mods.formulaMods += m[0].toLowerCase();
            pos += m[0].length;
            continuar = true;
            continue;
        }

        if ((m = trecho.match(/^c(\d+)/i))) {
            mods.critRange = Number(m[1]);
            mods.formulaMods += "c" + m[1];
            pos += m[0].length;
            continuar = true;
            continue;
        }

        if ((m = trecho.match(/^ns/i))) {
            mods.semOrdenacao = true;
            mods.formulaMods += "ns";
            pos += m[0].length;
            continuar = true;
            continue;
        }

        if ((m = trecho.match(/^(\+\+|--)\s*(\d+(?:\.\d+)?)/))) {
            const valor = Number(m[2]) * (m[1] === "++" ? 1 : -1);
            mods.ajustes.push(valor);
            mods.formulaMods += m[1] + m[2];
            pos += m[0].length;
            continuar = true;
            continue;
        }
    }

    return { mods, consumido: pos };
}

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

        // Dado: XdY / dY / dF, seguido dos modificadores (acima).
        const dado = expressao.slice(posicao).match(/^(\d*)d(\d+|F)/i);
        if (dado) {
            const ladosRaw = dado[2];
            const isFate = String(ladosRaw).toUpperCase() === "F";
            const lados = isFate ? "F" : Number(ladosRaw);
            const quantidade = dado[1] === "" ? 1 : Number(dado[1]);

            const { mods, consumido } = lerModificadores(
                expressao.slice(posicao + dado[0].length)
            );

            const ajustePorDado = mods.ajustes.reduce((soma, valor) => soma + valor, 0);
            const limiteExplosao = mods.explodir
                ? (mods.explodeMin !== null ? mods.explodeMin : (isFate ? null : lados))
                : null;

            const resultado = rolarDadosModificados(quantidade, lados, {
                limiteExplosao,
                tipoSelecao: mods.tipoSelecao,
                quantidadeSelecao: mods.quantidadeSelecao,
                critRange: mods.critRange,
                semOrdenacao: mods.semOrdenacao,
                ajustePorDado,
                limiteTotal: 100 - totalDados
            });

            totalDados += resultado.totalRolagens;

            const formula = `${dado[1] || ""}d${ladosRaw}${mods.formulaMods}`;

            rolagens.push({
                formula,
                lados,
                grupos: resultado.grupos,
                valoresPorDado: resultado.valoresPorDado,
                mantidos: resultado.mantidos,
                total: resultado.total,
                explosoes: resultado.explosoes,
                critRange: resultado.critRange,
                semOrdenacao: resultado.semOrdenacao
            });

            tokens.push({ tipo: "dado", valor: resultado.total });
            posicao += dado[0].length + consumido;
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

const LIMIAR_BURNING_WHEEL = { B: 4, G: 3, W: 2 };

// Burning Wheel: B6 / G6 / W6 (e B6! etc.) = Xd6 >> Y (B=4, G=3, W=2).
function calcularBurningWheel(texto) {
    const m = texto.match(/^([BGW])\s*(\d+)\s*(!)?\s*$/);
    if (!m) return null;

    const letra = m[1];
    const quantidade = Number(m[2]);
    const limite = LIMIAR_BURNING_WHEEL[letra];
    const explodir = Boolean(m[3]);

    const resultado = rolarDadosModificados(quantidade, 6, {
        limiteExplosao: explodir ? 6 : null,
        limiteTotal: 100
    });

    let sucessos = 0;
    for (let i = 0; i < resultado.valoresPorDado.length; i++) {
        if (resultado.mantidos[i] && resultado.valoresPorDado[i] >= limite) sucessos++;
    }

    const rolagem = {
        formula: `${letra}${quantidade}${explodir ? "!" : ""}`,
        lados: 6,
        grupos: resultado.grupos,
        valoresPorDado: resultado.valoresPorDado,
        mantidos: resultado.mantidos,
        total: resultado.total,
        explosoes: resultado.explosoes,
        critRange: null,
        semOrdenacao: false
    };

    return {
        resultado: sucessos,
        rolagens: [rolagem],
        comparacao: { operador: ">>", limite, sucessos },
        expressao: texto
    };
}

function calcularUmaExpressao(expressao) {
    const texto = expressao.trim();

    // Burning Wheel: 6B / 6G / 6W (e com ! para explosão)
    const burningWheel = calcularBurningWheel(texto);
    if (burningWheel) return burningWheel;

    // Contagem de sucessos: 10d6 >> 4 / 10d6 << 3
    const sucesso = texto.match(/^(.+?)\s*(>>|<<)\s*(\d+)\s*$/);
    if (sucesso) {
        const rolagens = [];
        const t = tokenizar(sucesso[1].trim(), rolagens);
        if (t.resto.trim()) throw new Error("Expressão inválida.");
        const r = contarSucessos(rolagens, t.tokens, sucesso[2], Number(sucesso[3]));
        r.expressao = texto;
        return r;
    }

    // Comparação: d20+5 >= 15
    const cmp = texto.match(/^(.+?)\s*(>=|<=|==|!=|<>|=|>|<)\s*(.+)$/);
    if (cmp) {
        const esquerda = avaliarTexto(cmp[1].trim());
        const direita = avaliarTexto(cmp[3].trim());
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

    const r = avaliarTexto(texto);
    r.expressao = texto;
    return r;
}

function calcularExpressao(expressao) {
    if (typeof expressao !== "string" || expressao.length > 300) {
        throw new Error("Expressão muito longa ou inválida.");
    }

    const texto = expressao.trim();

    // Spoiler: s#A
    const spoiler = texto.match(/^s#\s*(.+)$/is);
    if (spoiler) {
        const expr = spoiler[1].trim();
        return {
            repeticoes: [calcularUmaExpressao(expr)],
            vezes: 1,
            spoiler: true,
            expressao: expr
        };
    }

    // Repetição: N#expressao (ex: 6#4d6kh3)
    const repeticao = texto.match(/^(\d+)\s*#\s*(.+)$/s);
    if (repeticao) {
        const vezes = Number(repeticao[1]);
        if (!Number.isInteger(vezes) || vezes < 1 || vezes > 100) {
            throw new Error("A repetição deve ser entre 1 e 100 (ex: 6#4d6).");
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
