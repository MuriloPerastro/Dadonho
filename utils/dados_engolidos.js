const fs = require("node:fs");
const path = require("node:path");
const { randomUUID } = require("node:crypto");

const emojis = require("./emojis");
const { fraseDadoEngolidoDepois } = require("./frases");
const { ehJare, ehDaniel, rotuloUsuario } = require("./jare");

const caminhoArquivo = path.join(__dirname, "..", "dados", "dados_engolidos.json");
const ATRASO_MS = 6 * 60 * 60 * 1000;
const RETENTATIVA_MS = 5 * 60 * 1000;
const CHANCE_EMOJI = 60;

const timers = new Map();
const processando = new Set();
let clienteAtual = null;

function garantirArquivo() {
    const dir = path.dirname(caminhoArquivo);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (!fs.existsSync(caminhoArquivo)) fs.writeFileSync(caminhoArquivo, "[]", "utf8");
}

function normalizarRegistro(valor) {
    if (!valor || typeof valor !== "object") return null;

    const entregarEm = Number(valor.entregarEm);
    const criadoEm = Number(valor.criadoEm);
    const numero = Number(valor.valor);

    if (!valor.id || !valor.guildId || !valor.channelId || !valor.userId) return null;
    if (!Number.isFinite(entregarEm) || !Number.isFinite(numero)) return null;

    return {
        id: String(valor.id),
        guildId: String(valor.guildId),
        channelId: String(valor.channelId),
        userId: String(valor.userId),
        nome: String(valor.nome || ""),
        valor: Math.trunc(numero),
        criadoEm: Number.isFinite(criadoEm) ? criadoEm : entregarEm - ATRASO_MS,
        entregarEm
    };
}

function lerPendentes() {
    garantirArquivo();
    try {
        const conteudo = fs.readFileSync(caminhoArquivo, "utf8").trim();
        if (!conteudo) return [];

        const dados = JSON.parse(conteudo);
        if (!Array.isArray(dados)) return [];

        return dados.map(normalizarRegistro).filter(Boolean);
    } catch {
        return [];
    }
}

function salvarPendentes(lista) {
    garantirArquivo();
    const limpos = (Array.isArray(lista) ? lista : []).map(normalizarRegistro).filter(Boolean);
    fs.writeFileSync(caminhoArquivo, JSON.stringify(limpos, null, 4), "utf8");
}

function montarMensagemEntrega(registro) {
    const texto = String(fraseDadoEngolidoDepois).replace("{X}", "`" + registro.valor + "`");
    return `${rotuloUsuario(registro.userId)} ${texto}`;
}

function programar(registro) {
    if (!clienteAtual) return;
    if (timers.has(registro.id)) clearTimeout(timers.get(registro.id));

    const restante = Math.max(0, registro.entregarEm - Date.now());
    const timer = setTimeout(() => {
        timers.delete(registro.id);
        entregar(registro.id).catch((erro) => {
            console.error("[dados_engolidos] erro ao entregar:", erro.message || erro);
        });
    }, restante);

    timer.unref?.();
    timers.set(registro.id, timer);
}

async function entregar(id) {
    if (processando.has(id)) return false;
    processando.add(id);

    try {
        const pendentes = lerPendentes();
        const registro = pendentes.find((item) => item.id === id);
        if (!registro) return false;

        const restante = registro.entregarEm - Date.now();
        if (restante > 0) {
            programar(registro);
            return false;
        }

        if (!clienteAtual) return false;
        const client = clienteAtual;

        let canal = null;
        try {
            canal = client.channels?.cache?.get?.(registro.channelId) || null;
            if (!canal && typeof client.channels?.fetch === "function") {
                canal = await client.channels.fetch(registro.channelId);
            }
        } catch {
            canal = null;
        }

        if (!canal || typeof canal.send !== "function") {
            throw new Error(`canal ${registro.channelId} indisponível`);
        }

        const conteudo = montarMensagemEntrega(registro);
        await canal.send({
            content: conteudo,
            allowedMentions: (ehJare(registro.userId) || ehDaniel(registro.userId))
                ? { parse: [] }
                : { users: [registro.userId] }
        });

        // Emoji contextual em ~60% das mensagens, em uma mensagem separada.
        try {
            const guildId = canal.guild?.id || registro.guildId;
            const tag = await emojis.escolherEmoji(conteudo, {
                guildId,
                guild: canal.guild,
                chance: CHANCE_EMOJI
            });
            if (tag) {
                await canal.send({ content: tag, allowedMentions: { parse: [] } });
            }
        } catch (erro) {
            console.error("[dados_engolidos] erro ao enviar emoji:", erro.message || erro);
        }

        salvarPendentes(lerPendentes().filter((item) => item.id !== id));
        return true;
    } catch (erro) {
        console.error(`[dados_engolidos] falha ao entregar ${id}:`, erro.message || erro);

        const aindaPendente = lerPendentes().some((item) => item.id === id);
        if (aindaPendente && clienteAtual) {
            if (timers.has(id)) clearTimeout(timers.get(id));
            const timer = setTimeout(() => {
                timers.delete(id);
                entregar(id).catch((e) => {
                    console.error("[dados_engolidos] erro na reentrega:", e.message || e);
                });
            }, RETENTATIVA_MS);
            timer.unref?.();
            timers.set(id, timer);
        }

        return false;
    } finally {
        processando.delete(id);
    }
}

function agendar({ guildId, channelId, userId, nome = "", valor, agora = Date.now() } = {}) {
    if (!guildId || !channelId || !userId) {
        throw new Error("guildId, channelId e userId são obrigatórios");
    }

    const numero = Number(valor);
    if (!Number.isFinite(numero)) {
        throw new Error("valor inválido");
    }

    const registro = normalizarRegistro({
        id: randomUUID(),
        guildId,
        channelId,
        userId,
        nome,
        valor: numero,
        criadoEm: agora,
        entregarEm: agora + ATRASO_MS
    });

    if (!registro) throw new Error("não foi possível criar o registro");

    const pendentes = lerPendentes();
    pendentes.push(registro);
    salvarPendentes(pendentes);

    if (clienteAtual) programar(registro);
    return registro;
}

async function iniciar(client) {
    clienteAtual = client || null;

    for (const timer of timers.values()) clearTimeout(timer);
    timers.clear();

    if (!clienteAtual) return 0;

    const pendentes = lerPendentes();
    for (const registro of pendentes) {
        if (registro.entregarEm <= Date.now()) {
            await entregar(registro.id);
        } else {
            programar(registro);
        }
    }

    return pendentes.length;
}

function parar() {
    for (const timer of timers.values()) clearTimeout(timer);
    timers.clear();
    processando.clear();
    clienteAtual = null;
}

module.exports = {
    caminhoArquivo,
    ATRASO_MS,
    agendar,
    iniciar,
    parar,
    lerPendentes,
    montarMensagemEntrega,
    _teste: {
        RETENTATIVA_MS,
        CHANCE_EMOJI,
        timers,
        entregar,
        programar
    }
};
