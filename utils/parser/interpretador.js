const { calcularExpressao } = require("./calculadora");

function formatarUma(uma) {
    let mensagem = "";

    for (const rolagem of uma.rolagens) {
        const dadosFormatados = rolagem.grupos.map((grupo, indice) => {
            const valor = grupo.length > 1 ? `(${grupo.join(" + ")})` : String(grupo[0]);
            return rolagem.mantidos[indice] ? valor : `~~${valor}~~`;
        });

        mensagem += `${rolagem.formula}: `;
        mensagem += `[${dadosFormatados.join(", ")}]`;
        mensagem += ` = ${rolagem.total}\n`;

        if (rolagem.explosoes > 0) {
            mensagem += `Explosões: ${rolagem.explosoes}\n`;
        }
    }

    const label = uma.label ? ` ${uma.label}` : "";

    if (uma.comparacao) {
        mensagem += `\nLimite: ${uma.comparacao.operador} ${uma.comparacao.limite}`;
        mensagem += `\n**Sucessos: ${uma.resultado}**${label}`;
    } else if (uma.comparacaoSimples) {
        const c = uma.comparacaoSimples;
        mensagem += `\n**${uma.resultado} ${c.operador} ${c.direita} => ${c.sucesso ? "Sucesso" : "Falha"}**${label}`;
    } else if (uma.rolagens.length > 0) {
        mensagem += `\nResultado: **${uma.resultado}**${label}`;
    } else {
        mensagem = `Resultado: **${uma.resultado}**${label}`;
    }

    return mensagem.trim();
}

function interpretarExpressao(expressao) {
    try {
        const calculo = calcularExpressao(expressao);

        if (calculo.repeticoes) {
            const linhas = calculo.repeticoes.map((r, i) => `**${i + 1}.** ${formatarUma(r)}`);
            return { sucesso: true, mensagem: linhas.join("\n\n"), dados: calculo };
        }

        return { sucesso: true, mensagem: formatarUma(calculo), dados: calculo };
    } catch (erro) {
        return { sucesso: false, mensagem: erro.message };
    }
}

module.exports = { interpretarExpressao };
