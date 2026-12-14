const fs = require("node:fs");
const path = require("node:path");

const caminhoArquivo = path.join(__dirname, "..", "dados", "ranking.json");

function garantirArquivo() {
    const dir = path.dirname(caminhoArquivo);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (!fs.existsSync(caminhoArquivo)) fs.writeFileSync(caminhoArquivo, "{}", "utf8");
}

function lerRanking() {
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

function salvarRanking(rankings) {
    garantirArquivo();
    fs.writeFileSync(caminhoArquivo, JSON.stringify(rankings, null, 4), "utf8");
}

function registrarRecorde(guildId, usuarioId, nome) {
    const rankings = lerRanking();

    if (!rankings[guildId] || typeof rankings[guildId] !== "object") {
        rankings[guildId] = {};
    }

    if (!rankings[guildId][usuarioId]) {
        rankings[guildId][usuarioId] = {
            nome,
            total: 0,
            ultimoRecorde: null
        };
    }

    const jogador = rankings[guildId][usuarioId];
    jogador.nome = nome;
    jogador.total = (Number(jogador.total) || 0) + 1;
    jogador.ultimoRecorde = Date.now();

    salvarRanking(rankings);
}

function obterRanking(guildId) {
    const rankings = lerRanking();
    const jogadores = Object.entries(rankings[guildId] || {});

    return jogadores
        .map(([usuarioId, dados]) => ({
            usuarioId,
            nome: dados?.nome || "Jogador",
            total: Number(dados?.total) || 0,
            ultimoRecorde: dados?.ultimoRecorde || dados?.ultimo100 || null
        }))
        .sort((a, b) => {
            if (b.total !== a.total) return b.total - a.total;
            return (b.ultimoRecorde || 0) - (a.ultimoRecorde || 0);
        });
}

module.exports = {
    registrarRecorde,
    registrar100: registrarRecorde,
    obterRanking
};
