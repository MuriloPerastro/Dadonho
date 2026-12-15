const fs = require("node:fs");
const path = require("node:path");

const caminhoArquivo = path.join(__dirname, "..", "dados", "estado_giro.json");

function garantirArquivo() {
    const dir = path.dirname(caminhoArquivo);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (!fs.existsSync(caminhoArquivo)) fs.writeFileSync(caminhoArquivo, "{}", "utf8");
}

function lerEstado() {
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

function salvarEstado(estado) {
    garantirArquivo();
    fs.writeFileSync(caminhoArquivo, JSON.stringify(estado, null, 4), "utf8");
}

function obterUltimoGirador(guildId) {
    const estado = lerEstado();
    const dado = estado[guildId];
    if (!dado || typeof dado !== "object") return null;
    if (!dado.userId) return null;
    return { userId: dado.userId, nome: dado.nome || "alguém" };
}

function registrarUltimoGirador(guildId, userId, nome) {
    const estado = lerEstado();
    estado[guildId] = { userId, nome, em: Date.now() };
    salvarEstado(estado);
}

module.exports = { obterUltimoGirador, registrarUltimoGirador };
