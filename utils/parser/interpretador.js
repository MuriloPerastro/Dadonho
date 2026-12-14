const { calcularExpressao } = require("./calculadora");

function formatarValor(valor, lados, mantido) {
    let texto = String(valor);
    const numerico = typeof lados === "number" && Number.isFinite(lados);

    if (numerico && lados > 1) {
        if (valor === lados || valor === 1) {
            texto = `**${texto}**`;
        }
    }

    return mantido ? texto : `~~${texto}~~`;
}

function formatarGrupo(grupo, lados, mantido) {
    if (grupo.length > 1) {
        const partes = grupo.map(v => formatarValor(v, lados, true));
        const texto = `(${partes.join(" + ")})`;
        return mantido ? texto : `~~${texto}~~`;
    }
    return formatarValor(grupo[0], lados, mantido);
}

function formatarUma(uma) {
    const label = uma.label ? ` ${uma.label}` : "";

    // Sem rolagens (conta pura)
    if (!uma.rolagens || uma.rolagens.length === 0) {
        const expr = uma.expressao ? String(uma.expressao) : String(uma.resultado);
        return `\` ${uma.resultado} \` ⟵ ${expr}${label}`;
    }

    // Contagem de sucessos
    if (uma.comparacao) {
        const partes = [];
        for (const rolagem of uma.rolagens) {
            const dados = rolagem.grupos
                .map((grupo, indice) => formatarGrupo(grupo, rolagem.lados, rolagem.mantidos[indice]))
                .join(", ");
            partes.push(`\` ${uma.resultado} \` ⟵ [${dados}] ${rolagem.formula} (${uma.comparacao.operador} ${uma.comparacao.limite})${label}`);
        }
        return partes.join("\n");
    }

    // Comparação simples (>= etc)
    if (uma.comparacaoSimples) {
        const c = uma.comparacaoSimples;
        const partes = [];
        for (const rolagem of uma.rolagens) {
            const dados = rolagem.grupos
                .map((grupo, indice) => formatarGrupo(grupo, rolagem.lados, rolagem.mantidos[indice]))
                .join(", ");
            partes.push(`[${dados}] ${rolagem.formula}`);
        }
        const base = partes.length > 0 ? partsJoin(partes) : "";
        const ok = c.sucesso ? "Sucesso" : "Falha";
        if (base) return `${base}\n\` ${uma.resultado} \` ${c.operador} \` ${c.direita} \` => ${ok}${label}`.trim();
        return `\` ${uma.resultado} \` ${c.operador} \` ${c.direita} \` => ${ok}${label}`.trim();
    }

    // Rolagens normais
    if (uma.rolagens.length === 1) {
        const rolagem = uma.rolagens[0];
        const dados = rolagem.grupos
            .map((grupo, indice) => formatarGrupo(grupo, rolagem.lados, rolagem.mantidos[indice]))
            .join(", ");
        return `\` ${uma.resultado} \` ⟵ [${dados}] ${rolagem.formula}${label}`;
    }

    // Múltiplos grupos de dados na mesma expressão (ex: 1d20 + 1d6)
    const linhas = [];
    for (const rolagem of uma.rolagens) {
        const dados = rolagem.grupos
            .map((grupo, indice) => formatarGrupo(grupo, rolagem.lados, rolagem.mantidos[indice]))
            .join(", ");
        linhas.push(`[${dados}] ${rolagem.formula}`);
    }
    linhas.push(`\` ${uma.resultado} \` ⟵ total${label}`);
    return linhas.join("\n");
}

function partsJoin(partes) {
    return partes.join(" | ");
}

function interpretarExpressao(expressao) {
    try {
        const calculo = calcularExpressao(expressao);

        if (calculo.repeticoes) {
            const linhas = calculo.repeticoes.map((r) => formatarUma(r));
            return { sucesso: true, mensagem: linhas.join("\n"), dados: calculo };
        }

        return { sucesso: true, mensagem: formatarUma(calculo), dados: calculo };
    } catch (erro) {
        return { sucesso: false, mensagem: erro.message };
    }
}

module.exports = { interpretarExpressao };

