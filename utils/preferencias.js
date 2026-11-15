
const fs = require("node:fs");
const path = require("node:path");

const caminhoArquivo = path.join(
    __dirname,
    "..",
    "dados",
    "preferencias.json"
);

// Lê as preferências dos jogadores.
function lerPreferencias() {
    const conteudo = fs.readFileSync(caminhoArquivo, "utf8");
    return JSON.parse(conteudo);
}

// Verifica se o jogador ativou o modo sem meme.
function modoSemMemeAtivo(usuarioId) {
    const preferencias = lerPreferencias();

    return preferencias[usuarioId]?.semMeme === true;
}

// Ativa ou desativa o modo sem meme.
function alternarModoSemMeme(usuarioId) {
    const preferencias = lerPreferencias();

    if (!preferencias[usuarioId]) {
        preferencias[usuarioId] = {};
    }

    preferencias[usuarioId].semMeme =
        !preferencias[usuarioId].semMeme;

    fs.writeFileSync(
        caminhoArquivo,
        JSON.stringify(preferencias, null, 4)
    );

    return preferencias[usuarioId].semMeme;
}

module.exports = {
    modoSemMemeAtivo,
    alternarModoSemMeme
};
