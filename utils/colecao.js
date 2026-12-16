const fs = require("node:fs");
const path = require("node:path");

const caminhoArquivo = path.join(__dirname, "..", "dados", "colecoes.json");

const COLECIONAVEIS = [
    {
        id: "dado1",
        nome: "Dadonho 1",
        arquivo: "dado-1.png",
        descricao: "Tirou 1 no The 1000. Azar lendário.",
        tipo: "numero",
        numero: 1
    },
    {
        id: "dado67",
        nome: "Dadonho 67",
        arquivo: "dado-67.png",
        descricao: "Tirou 67 no The 1000.",
        tipo: "numero",
        numero: 67
    },
    {
        id: "dado1000",
        nome: "Dadonho 1000",
        arquivo: "dado-1000.png",
        descricao: "Tirou 1000 no The 1000. Lenda absoluta.",
        tipo: "numero",
        numero: 1000
    },
    {
        id: "pato",
        nome: "Dadonho Pato Donald",
        arquivo: "pato-donald.png",
        descricao: "Evento raro: o velho virou pato.",
        tipo: "evento",
        chance: 0.005
    },
    {
        id: "elegante",
        nome: "Dadonho Elegante",
        arquivo: "elegante.png",
        descricao: "Evento raríssimo: o velho ficou fino.",
        tipo: "evento",
        chance: 0.001
    },
    {
        id: "pedro",
        nome: "Dadonho Pedro",
        arquivo: "pedro.png",
        descricao: "Evento raro: o Pedro apareceu.",
        tipo: "evento",
        chance: 0.01
    },
    {
        id: "dourado",
        nome: "Dadonho Dourado",
        arquivo: "dourado.png",
        descricao: "Evento raríssimo: Dadonho pintado de ouro.",
        tipo: "evento",
        chance: 0.001
    }
];

const POR_ID = new Map(COLECIONAVEIS.map((c) => [c.id, c]));

function garantirArquivo() {
    const dir = path.dirname(caminhoArquivo);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (!fs.existsSync(caminhoArquivo)) fs.writeFileSync(caminhoArquivo, "{}", "utf8");
}

function lerColecoes() {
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

function salvarColecoes(dados) {
    garantirArquivo();
    fs.writeFileSync(caminhoArquivo, JSON.stringify(dados, null, 4), "utf8");
}

function obterColecionavel(id) {
    return POR_ID.get(id) || null;
}

function listarColecionaveis() {
    return COLECIONAVEIS.slice();
}

function obterDesbloqueados(guildId, userId) {
    const dados = lerColecoes();
    const itens = dados?.[guildId]?.[userId]?.itens;
    if (!itens || typeof itens !== "object") return {};
    return itens;
}

function usuarioTemItem(guildId, userId, itemId) {
    const itens = obterDesbloqueados(guildId, userId);
    return Boolean(itens[itemId]);
}

function desbloquearItem(guildId, userId, itemId) {
    const item = obterColecionavel(itemId);
    if (!item) return { ok: false, motivo: "inexistente" };

    const dados = lerColecoes();
    if (!dados[guildId] || typeof dados[guildId] !== "object") dados[guildId] = {};
    if (!dados[guildId][userId] || typeof dados[guildId][userId] !== "object") {
        dados[guildId][userId] = { itens: {} };
    }
    if (!dados[guildId][userId].itens || typeof dados[guildId][userId].itens !== "object") {
        dados[guildId][userId].itens = {};
    }

    if (dados[guildId][userId].itens[itemId]) {
        return { ok: true, novo: false, item };
    }

    dados[guildId][userId].itens[itemId] = {
        desbloqueadoEm: Date.now()
    };
    salvarColecoes(dados);
    return { ok: true, novo: true, item };
}

function bloquearItem(guildId, userId, itemId) {
    const item = obterColecionavel(itemId);
    if (!item) return { ok: false, motivo: "inexistente" };

    const dados = lerColecoes();
    const itens = dados?.[guildId]?.[userId]?.itens;
    if (!itens || !itens[itemId]) {
        return { ok: true, removido: false, item };
    }

    delete itens[itemId];
    salvarColecoes(dados);
    return { ok: true, removido: true, item };
}

module.exports = {
    COLECIONAVEIS,
    obterColecionavel,
    listarColecionaveis,
    obterDesbloqueados,
    usuarioTemItem,
    desbloquearItem,
    bloquearItem
};
