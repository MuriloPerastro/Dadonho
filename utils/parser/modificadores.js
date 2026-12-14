const { rolarDados } = require("./rolador");

function rolarFate() {
    const mapa = [-1, -1, 0, 0, 1, 1];
    const idx = Math.floor(Math.random() * mapa.length);
    return mapa[idx];
}

function rolarDadosModificados(
    quantidade,
    lados,
    limiteExplosao = null,
    tipoSelecao = null,
    quantidadeSelecao = 0,
    limiteTotal = 100
) {
    if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > 100) {
        throw new Error("A quantidade de dados deve estar entre 1 e 100.");
    }

    const isFate = lados === "F" || lados === "f";
    if (!isFate && (!Number.isInteger(lados) || lados < 1 || lados > 1000)) {
        throw new Error("O dado precisa ter entre 1 e 1000 lados.");
    }

    if (tipoSelecao && !["kh", "kl", "dh", "dl"].includes(tipoSelecao)) {
        throw new Error("Modificador de seleção inválido.");
    }

    if (tipoSelecao && (
        !Number.isInteger(quantidadeSelecao) ||
        quantidadeSelecao < 1 ||
        quantidadeSelecao >= quantidade
    )) {
        throw new Error("A quantidade selecionada deve ser menor que a quantidade de dados.");
    }

    const grupos = [];
    let explosoes = 0;
    let totalRolagens = 0;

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
            explosoes++;
        }

        grupos.push(grupo);
    }

    const valoresPorDado = grupos.map(grupo => grupo.reduce((soma, valor) => soma + valor, 0));
    const mantidos = valoresPorDado.map(() => true);

    if (tipoSelecao) {
        const indicesOrdenados = valoresPorDado
            .map((valor, indice) => ({ valor, indice }))
            .sort((a, b) => (tipoSelecao.endsWith("h") ? b.valor - a.valor : a.valor - b.valor));

        if (tipoSelecao.startsWith("k")) {
            const selecionados = new Set(
                indicesOrdenados.slice(0, quantidadeSelecao).map(item => item.indice)
            );
            for (let i = 0; i < mantidos.length; i++) {
                mantidos[i] = selecionados.has(i);
            }
        } else {
            const descartados = new Set(
                indicesOrdenados.slice(0, quantidadeSelecao).map(item => item.indice)
            );
            for (let i = 0; i < mantidos.length; i++) {
                mantidos[i] = !descartados.has(i);
            }
        }
    }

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
        explosoes
    };
}

module.exports = { rolarDadosModificados };
