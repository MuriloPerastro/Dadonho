
const fs = require("node:fs");
const path = require("node:path");

const caminhoArquivo = path.join(
    __dirname,
    "..",
    "dados",
    "ranking.json"
);

// Lê os rankings salvos.
function lerRanking() {
    const conteudo = fs.readFileSync(caminhoArquivo, "utf8");
    return JSON.parse(conteudo);
}

// Registra um resultado de 100.
function registrar100(guildId, usuarioId, nome) {
    const rankings = lerRanking();

    // Cria o ranking do servidor, caso ainda não exista.
    if (!rankings[guildId]) {
        rankings[guildId] = {};
    }

    // Cria o registro do jogador, caso seja a primeira vez.
    if (!rankings[guildId][usuarioId]) {
        rankings[guildId][usuarioId] = {
            nome: nome,
            total: 0,
            ultimo100: null
        };
    }

    const jogador = rankings[guildId][usuarioId];

    // Atualiza os dados do jogador.
    jogador.nome = nome;
    jogador.total += 1;
    jogador.ultimo100 = Date.now();

    // Salva o arquivo atualizado.
    fs.writeFileSync(
        caminhoArquivo,
        JSON.stringify(rankings, null, 4)
    );
}

// Retorna os jogadores de um servidor em ordem decrescente.
function obterRanking(guildId) {
    const rankings = lerRanking();

    const jogadores = Object.entries(rankings[guildId] || {});

    return jogadores
        .map(([usuarioId, dados]) => ({
            usuarioId,
            ...dados
        }))
        .sort((a, b) => b.total - a.total);
}

module.exports = {
    registrar100,
    obterRanking
};
