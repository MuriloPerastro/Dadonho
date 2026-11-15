
function formatarResultado(resultado) {
    const dados = resultado.resultados.join(", ");

    return [
        `Rolagem: ${resultado.quantidade}d${resultado.lados}`,
        `Dados: [${dados}]`,
        `Total: ${resultado.total}`
    ].join("\n");
}

module.exports = {
    formatarResultado
};
