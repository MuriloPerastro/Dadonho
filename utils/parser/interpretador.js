const { calcularExpressao } = require("./calculadora");

function formatarValor(valor, lados, mantido, critRange = null) {
    const isFate = lados === "F" || lados === "f";
    let texto = isFate
        ? (valor === -1 ? "-" : valor === 0 ? "0" : valor === 1 ? "+" : String(valor))
        : String(valor);

    const numerico = typeof lados === "number" && Number.isFinite(lados);

    if (!isFate && numerico && lados > 1) {
        if (critRange !== null && critRange !== undefined) {
            if (valor >= critRange) texto = `**${texto}**`;
        } else if (valor === lados || valor === 1) {
            texto = `**${texto}**`;
        }
    }

    return mantido ? texto : `~~${texto}~~`;
}

function formatarGrupo(grupo, lados, mantido, critRange = null) {
    if (grupo.length > 1) {
        const partes = grupo.map(v => formatarValor(v, lados, true, critRange));
        const texto = `(${partes.join(" + ")})`;
        return mantido ? texto : `~~${texto}~~`;
    }
    return formatarValor(grupo[0], lados, mantido, critRange);
}

function formatarDadosDaRolagem(rolagem) {
    return rolagem.grupos
        .map((grupo, indice) => formatarGrupo(
            grupo,
            rolagem.lados,
            rolagem.mantidos[indice],
            rolagem.critRange
        ))
        .join(", ");
}

function formatarUma(uma) {
    const label = uma.label ? ` ${uma.label}` : "";

    // Comparação simples (>= etc)
    if (uma.comparacaoSimples) {
        const c = uma.comparacaoSimples;
        const partes = [];
        for (const rolagem of uma.rolagens || []) {
            const dados = formatarDadosDaRolagem(rolagem);
            partes.push(`[${dados}] ${rolagem.formula}`);
        }
        const base = partes.length > 0 ? partes.join(" | ") : "";
        const ok = c.sucesso ? "Sucesso" : "Falha";
        if (base) return `${base}\n\` ${uma.resultado} \` ${c.operador} \` ${c.direita} \` => ${ok}${label}`.trim();
        return `\` ${uma.resultado} \` ${c.operador} \` ${c.direita} \` => ${ok}${label}`.trim();
    }

    // Contagem de sucessos (>> / << / Burning Wheel)
    if (uma.comparacao) {
        const partes = [];
        for (const rolagem of uma.rolagens) {
            const dados = formatarDadosDaRolagem(rolagem);
            partes.push(`\` ${uma.resultado} \` ⟵ [${dados}] ${rolagem.formula} (${uma.comparacao.operador} ${uma.comparacao.limite})${label}`);
        }
        return partes.join("\n");
    }

    // Sem rolagens (conta pura)
    if (!uma.rolagens || uma.rolagens.length === 0) {
        const expr = uma.expressao ? String(uma.expressao) : String(uma.resultado);
        return `\` ${uma.resultado} \` ⟵ ${expr}${label}`;
    }

    // Rolagem normal (um grupo de dados)
    if (uma.rolagens.length === 1) {
        const rolagem = uma.rolagens[0];
        const dados = formatarDadosDaRolagem(rolagem);
        return `\` ${uma.resultado} \` ⟵ [${dados}] ${rolagem.formula}${label}`;
    }

    // Múltiplos grupos de dados na mesma expressão (ex: 1d20 + 1d6)
    const linhas = [];
    for (const rolagem of uma.rolagens) {
        const dados = formatarDadosDaRolagem(rolagem);
        linhas.push(`[${dados}] ${rolagem.formula}`);
    }
    linhas.push(`\` ${uma.resultado} \` ⟵ total${label}`);
    return linhas.join("\n");
}

function interpretarExpressao(expressao) {
    try {
        const calculo = calcularExpressao(expressao);

        if (calculo.repeticoes) {
            const linhas = calculo.repeticoes.map((r) => formatarUma(r));
            const mensagem = linhas.join("\n");
            return {
                sucesso: true,
                mensagem: calculo.spoiler ? `||${mensagem}||` : mensagem,
                dados: calculo
            };
        }

        return { sucesso: true, mensagem: formatarUma(calculo), dados: calculo };
    } catch (erro) {
        return { sucesso: false, mensagem: erro.message };
    }
}

module.exports = { interpretarExpressao };
