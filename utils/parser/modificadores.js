const { rolarDados } = require("./rolador");

function rolarFate() {
    const mapa = [-1, -1, 0, 0, 1, 1];
    return mapa[Math.floor(Math.random() * mapa.length)];
}

// Rola dados com os modificadores do Rollem:
// explosão (! / !Z), manter/descartar (kh/kl/dh/dl/k/d), crit-range (cZ),
// sem ordenação (ns) e ajuste por dado (++ / --).
function rolarDadosModificados(quantidade, lados, opcoes = {}) {
    const {
        limiteExplosao = null,
        tipoSelecao = null,
        quantidadeSelecao = 0,
        critRange = null,
        semOrdenacao = false,
        ajustePorDado = 0,
        limiteTotal = 100
    } = opcoes;

    if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > 100) {
        throw new Error("A quantidade de dados deve estar entre 1 e 100.");
    }

    const isFate = lados === "F" || lados === "f";
    if (!isFate && (!Number.isInteger(lados) || lados < 2 || lados > 1000)) {
        throw new Error("O dado precisa ter entre 2 e 1000 lados.");
    }

    if (quantidade > limiteTotal) {
        throw new Error("A rolagem ultrapassou o limite de 100 dados.");
    }

    if (tipoSelecao && !["kh", "kl", "dh", "dl"].includes(tipoSelecao)) {
        throw new Error("Modificador de seleção inválido.");
    }

    if (tipoSelecao && critRange !== null) {
        throw new Error("Não é possível usar crit-range junto com manter/descartar dados.");
    }

    if (tipoSelecao && (
        !Number.isInteger(quantidadeSelecao) ||
        quantidadeSelecao < 1 ||
        quantidadeSelecao >= quantidade
    )) {
        throw new Error("A quantidade selecionada deve ser menor que a quantidade de dados.");
    }

    let totalRolagens = 0;
    const entradas = [];

    for (let i = 0; i < quantidade; i++) {
        const grupo = [];
        let resultado = isFate ? rolarFate() : rolarDados(1, lados).resultados[0];
        grupo.push(resultado);
        totalRolagens++;

        while (!isFate && limiteExplosao !== null && resultado >= limiteExplosao) {
            if (totalRolagens >= limiteTotal) {
                throw new Error("A rolagem ultrapassou o limite de 100 dados.");
            }

            resultado = rolarDados(1, lados).resultados[0];
            grupo.push(resultado);
            totalRolagens++;
        }

        // Ajuste por dado (++/--): modifica cada dado rolado individualmente.
        const grupoAjustado = ajustePorDado !== 0
            ? grupo.map((valor) => valor + ajustePorDado)
            : grupo;
        const valor = grupoAjustado.reduce((soma, v) => soma + v, 0);

        entradas.push({
            grupo: grupoAjustado,
            valor,
            indice: i,
            mantido: true
        });
    }

    if (tipoSelecao) {
        const ordenados = entradas.slice().sort((a, b) => {
            const diff = tipoSelecao.endsWith("h") ? b.valor - a.valor : a.valor - b.valor;
            return diff !== 0 ? diff : a.indice - b.indice;
        });
        const selecionados = new Set(
            ordenados.slice(0, quantidadeSelecao).map((item) => item.indice)
        );
        for (const item of entradas) {
            item.mantido = tipoSelecao.startsWith("k")
                ? selecionados.has(item.indice)
                : !selecionados.has(item.indice);
        }
    }

    // Por padrão o Rollem ordena os dados do maior pro menor; "ns" desliga.
    if (!semOrdenacao) {
        entradas.sort((a, b) => {
            const diff = b.valor - a.valor;
            return diff !== 0 ? diff : a.indice - b.indice;
        });
    }

    const grupos = entradas.map((item) => item.grupo);
    const valoresPorDado = entradas.map((item) => item.valor);
    const mantidos = entradas.map((item) => item.mantido);
    const total = valoresPorDado.reduce(
        (soma, valor, indice) => (mantidos[indice] ? soma + valor : soma),
        0
    );

    return {
        quantidade,
        lados,
        grupos,
        valoresPorDado,
        mantidos,
        total,
        explosoes: totalRolagens - quantidade,
        totalRolagens,
        critRange,
        semOrdenacao,
        ajustePorDado
    };
}

module.exports = { rolarDadosModificados, rolarFate };
