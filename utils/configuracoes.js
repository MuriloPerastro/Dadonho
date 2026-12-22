const fs = require("node:fs");
const path = require("node:path");

const caminhoArquivo = path.join(__dirname, "..", "dados", "configuracoes.json");

function garantirArquivo() {
    const dir = path.dirname(caminhoArquivo);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (!fs.existsSync(caminhoArquivo)) fs.writeFileSync(caminhoArquivo, "{}", "utf8");
}

function lerConfiguracoes() {
    garantirArquivo();
    try {
        const conteudo = fs.readFileSync(caminhoArquivo, "utf8").trim();
        if (!conteudo) return {};
        const dados = JSON.parse(conteudo);
        return dados && typeof dados === "object" ? dados : {};
    } catch {
        return {};
    }
}

function salvarConfiguracoes(configuracoes) {
    garantirArquivo();
    fs.writeFileSync(caminhoArquivo, JSON.stringify(configuracoes, null, 4), "utf8");
}

function obterConfiguracao(guildId) {
    const configuracoes = lerConfiguracoes();
    return configuracoes[guildId] || {};
}

function atualizarConfiguracao(guildId, novosDados) {
    const configuracoes = lerConfiguracoes();
    configuracoes[guildId] = {
        ...(configuracoes[guildId] || {}),
        ...novosDados,
        atualizadoEm: Date.now()
    };
    salvarConfiguracoes(configuracoes);

    // Mantém uma cópia no Discord para sobreviver a deploys que apagam a pasta dados/.
    try {
        require("./persistencia").agendarPersistencia(guildId);
    } catch (erro) {
        console.error("[persistencia] não foi possível agendar o backup:", erro.message);
    }
}

function salvarCanal(guildId, canalId) {
    atualizarConfiguracao(guildId, { canal: canalId });
}

function obterCanal(guildId) {
    return obterConfiguracao(guildId).canal || null;
}

module.exports = {
    lerConfiguracoes,
    salvarConfiguracoes,
    obterConfiguracao,
    atualizarConfiguracao,
    salvarCanal,
    obterCanal
};
