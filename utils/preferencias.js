const fs = require("node:fs");
const path = require("node:path");

const caminhoArquivo = path.join(__dirname, "..", "dados", "preferencias.json");

function garantirArquivo() {
    const dir = path.dirname(caminhoArquivo);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (!fs.existsSync(caminhoArquivo)) fs.writeFileSync(caminhoArquivo, "{}", "utf8");
}

function lerPreferencias() {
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

function salvarPreferencias(preferencias) {
    garantirArquivo();
    fs.writeFileSync(caminhoArquivo, JSON.stringify(preferencias, null, 4), "utf8");
}

function modoSemMemeAtivo(usuarioId) {
    const preferencias = lerPreferencias();
    return preferencias[usuarioId]?.semMeme === true;
}

function alternarModoSemMeme(usuarioId) {
    const preferencias = lerPreferencias();
    if (!preferencias[usuarioId]) preferencias[usuarioId] = {};
    preferencias[usuarioId].semMeme = !preferencias[usuarioId].semMeme;
    salvarPreferencias(preferencias);
    return preferencias[usuarioId].semMeme;
}

module.exports = {
    modoSemMemeAtivo,
    alternarModoSemMeme
};
