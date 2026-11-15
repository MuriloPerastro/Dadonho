
const { calcularExpressao } = require("./calculadora");

function interpretarExpressao(expressao) {
    try {
        const calculo = calcularExpressao(expressao);

        let mensagem = "";

        for (const rolagem of calculo.rolagens) {
            const dadosFormatados = rolagem.grupos.map(
                (grupo, indice) => {
                    const valor = grupo.length > 1
                        ? `(${grupo.join(" + ")})`
                        : String(grupo[0]);

                    return rolagem.mantidos[indice]
                        ? valor
                        : `~~${valor}~~`;
                }
            );

            mensagem += `${rolagem.formula}: `;
            mensagem += `[${dadosFormatados.join(", ")}]`;
            mensagem += ` = ${rolagem.total}\n`;

            if (rolagem.explosoes > 0) {
                mensagem += `Explosões: ${rolagem.explosoes}\n`;
            }
        }

        if (calculo.comparacao) {
            mensagem += `\nLimite: ${calculo.comparacao.operador} ${calculo.comparacao.limite}`;
            mensagem += `\n**Sucessos: ${calculo.resultado}**`;
        } else if (calculo.rolagens.length > 0) {
            mensagem += `\nResultado final: **${calculo.resultado}**`;
        } else {
            mensagem = `Resultado: **${calculo.resultado}**`;
        }

        return {
            sucesso: true,
            mensagem,
            dados: calculo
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
