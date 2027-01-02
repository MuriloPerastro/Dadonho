const fs = require("node:fs");
const path = require("node:path");

const caminhoArquivo = path.join(__dirname, "..", "dados", "historico_canal.json");
const MAX_MENSAGENS = 60;
const MAX_TEXTO = 300;
const MAX_AUTOR = 80;
const INTERVALO_LOG_ERRO_MS = 60 * 1000;

let cache = null;
let ultimoErroLog = 0;

function normalizarGuildId(guildId) {
    return guildId === undefined || guildId === null ? "" : String(guildId).trim();
}

function normalizarEntrada(valor) {
    if (!valor || typeof valor !== "object") return null;

    const texto = String(valor.texto ?? "").replace(/\s+/g, " ").trim();
    if (!texto) return null;

    const em = Number(valor.em);

    return {
        id: valor.id ? String(valor.id) : "",
        userId: valor.userId ? String(valor.userId) : "",
        autor: String(valor.autor ?? "").trim().slice(0, MAX_AUTOR) || "alguém",
        texto: texto.slice(0, MAX_TEXTO),
        em: Number.isFinite(em) ? em : 0
    };
}

function carregar() {
    if (cache) return cache;

    cache = {};
    try {
        const conteudo = fs.readFileSync(caminhoArquivo, "utf8").trim();
        if (!conteudo) return cache;

        const dados = JSON.parse(conteudo);
        if (!dados || typeof dados !== "object" || Array.isArray(dados)) return cache;

        for (const [guildId, lista] of Object.entries(dados)) {
            if (!Array.isArray(lista)) continue;
            const limpa = lista.map(normalizarEntrada).filter(Boolean).slice(-MAX_MENSAGENS);
            if (limpa.length > 0) cache[normalizarGuildId(guildId)] = limpa;
        }
    } catch {
        cache = {};
    }

    return cache;
}

function salvar() {
    try {
        const dir = path.dirname(caminhoArquivo);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(caminhoArquivo, JSON.stringify(cache, null, 2), "utf8");
    } catch (erro) {
        // Disco cheio não pode derrubar o bot nem encher o console de erro.
        const agora = Date.now();
        if (agora - ultimoErroLog > INTERVALO_LOG_ERRO_MS) {
            ultimoErroLog = agora;
            console.error("[historico] não foi possível salvar o histórico do canal:", erro.message || erro);
        }
    }
}

// Guarda as últimas mensagens do canal configurado para dar contexto à IA.
// Ignora repetição do mesmo messageId (evento duplicado) e mantém no máximo MAX_MENSAGENS.
function registrarMensagem({ guildId, messageId, userId, autor, texto, em = Date.now() } = {}) {
    const gid = normalizarGuildId(guildId);
    if (!gid) return false;

    const entrada = normalizarEntrada({ id: messageId, userId, autor, texto, em });
    if (!entrada) return false;

    const dados = carregar();
    const lista = Array.isArray(dados[gid]) ? dados[gid] : [];

    if (entrada.id && lista.some((item) => item.id === entrada.id)) return false;

    lista.push(entrada);
    dados[gid] = lista.slice(-MAX_MENSAGENS);
    salvar();
    return true;
}

function obterHistorico(guildId, limite = 30) {
    const gid = normalizarGuildId(guildId);
    if (!gid) return [];

    const dados = carregar();
    const lista = Array.isArray(dados[gid]) ? dados[gid] : [];

    const numero = Number(limite);
    const max = Number.isFinite(numero) ? Math.max(0, Math.trunc(numero)) : 30;
    if (max === 0) return [];

    return lista.slice(-max).map((item) => ({ ...item }));
}

function limpar(guildId) {
    const dados = carregar();
    if (guildId === undefined || guildId === null) {
        cache = {};
    } else {
        delete dados[normalizarGuildId(guildId)];
    }
    salvar();
}

function recarregar() {
    cache = null;
}

module.exports = {
    caminhoArquivo,
    MAX_MENSAGENS,
    MAX_TEXTO,
    registrarMensagem,
    obterHistorico,
    limpar,
    _teste: {
        recarregar,
        normalizarEntrada
    }
};
