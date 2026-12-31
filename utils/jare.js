const { randomInt } = require("node:crypto");
const { JARE_ID, ID_DANIEL, frasesJareRolagem } = require("./frases");

const ATRASO_MIN_MS = 5000;
const ATRASO_MAX_MS = 8000;

function ehJare(userId) {
    return userId !== undefined && userId !== null && String(userId) === JARE_ID;
}

function ehDaniel(userId) {
    return userId !== undefined && userId !== null && String(userId) === ID_DANIEL;
}

// O jare e o daniel são chamados pelo apelido (sem ping); os demais continuam com <@id>.
function rotuloUsuario(userId, fallback = "alguém") {
    if (ehJare(userId)) return "jare";
    if (ehDaniel(userId)) return "daniel";
    if (userId !== undefined && userId !== null && String(userId).trim()) {
        return `<@${userId}>`;
    }
    return fallback || "alguém";
}

function semJare(ids) {
    if (!Array.isArray(ids)) return [];
    return ids.filter((id) => id !== undefined && id !== null && !ehJare(id) && !ehDaniel(id));
}

let sortearAtraso = () => randomInt(ATRASO_MIN_MS, ATRASO_MAX_MS + 1);

function atrasoJareMs() {
    const valor = Number(sortearAtraso());
    if (!Number.isFinite(valor)) return ATRASO_MIN_MS;
    return Math.min(ATRASO_MAX_MS, Math.max(ATRASO_MIN_MS, Math.trunc(valor)));
}

let sortearFrase = () => randomInt(0, frasesJareRolagem.length);

function escolherFraseJareRolagem() {
    if (!frasesJareRolagem.length) return "jare, para de enrolar e rola esse dado.";
    const indice = Math.abs(Math.trunc(Number(sortearFrase()) || 0)) % frasesJareRolagem.length;
    return frasesJareRolagem[indice];
}

module.exports = {
    JARE_ID,
    ID_DANIEL,
    ehJare,
    ehDaniel,
    rotuloUsuario,
    semJare,
    atrasoJareMs,
    escolherFraseJareRolagem,
    _teste: {
        ATRASO_MIN_MS,
        ATRASO_MAX_MS,
        definirSorteioAtraso(fn) {
            sortearAtraso = typeof fn === "function"
                ? fn
                : () => randomInt(ATRASO_MIN_MS, ATRASO_MAX_MS + 1);
        },
        definirSorteioFrase(fn) {
            sortearFrase = typeof fn === "function"
                ? fn
                : () => randomInt(0, frasesJareRolagem.length);
        }
    }
};
