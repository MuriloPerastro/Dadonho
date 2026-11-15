
const fs = require("node:fs");
const path = require("node:path");

const caminhoArquivo = path.join(
    __dirname,
    "..",
    "dados",
    "configuracoes.json"
);

// Lê todas as configurações.
function lerConfiguracoes() {
    const conteudo = fs.readFileSync(caminhoArquivo, "utf8");
    return JSON.parse(conteudo);
}

// Obtém as configurações de um servidor.
function obterConfiguracao(guildId) {
    const configuracoes = lerConfiguracoes();

    return configuracoes[guildId] || {};
}

// Atualiza as configurações sem apagar as anteriores.
function atualizarConfiguracao(guildId, novosDados) {
    const configuracoes = lerConfiguracoes();

    configuracoes[guildId] = {
        ...configuracoes[guildId],
        ...novosDados
    };

    fs.writeFileSync(
        caminhoArquivo,
        JSON.stringify(configuracoes, null, 4)
    );
}

// Salva o canal de rolagens.
function salvarCanal(guildId, canalId) {
    atualizarConfiguracao(guildId, {
        canal: canalId
    });
}

// Obtém o canal de rolagens.
function obterCanal(guildId) {
    return obterConfiguracao(guildId).canal || null;
}

module.exports = {
    obterConfiguracao,
    atualizarConfiguracao,
    salvarCanal,
    obterCanal
};
