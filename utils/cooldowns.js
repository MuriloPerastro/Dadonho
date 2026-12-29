const fs = require("node:fs");
const path = require("node:path");

const caminhoArquivo = path.join(__dirname, "..", "dados", "cooldowns.json");
const TEMPO_ESPERA = 24 * 60 * 60 * 1000;
const TEMPO_PUNICAO_50 = 50 * 60 * 60 * 1000;
const TEMPO_PUNICAO_100 = 100 * 60 * 60 * 1000;
const TENTATIVAS_PARA_PUNICAO = 2;

function garantirArquivo() {
    const dir = path.dirname(caminhoArquivo);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (!fs.existsSync(caminhoArquivo)) fs.writeFileSync(caminhoArquivo, "{}", "utf8");
}

// Formato antigo: { "userId": 123456789 }
// Formato novo:   { "userId": { ultimoGiro, expiraEm, tentativasBloqueadas, penalidade } }
function normalizarRegistro(valor) {
    if (valor === null || valor === undefined) return null;

    if (typeof valor === "number" || typeof valor === "string") {
        const ts = Number(valor);
        if (!Number.isFinite(ts) || ts <= 0) return null;
        return {
            ultimoGiro: ts,
            expiraEm: ts + TEMPO_ESPERA,
            tentativasBloqueadas: 0,
            penalidade: 0
        };
    }

    if (typeof valor !== "object") return null;

    const ultimoGiro = Number(valor.ultimoGiro ?? valor.ts);
    const expiraEm = Number(
        valor.expiraEm ?? (Number.isFinite(ultimoGiro) ? ultimoGiro + TEMPO_ESPERA : NaN)
    );

    if (!Number.isFinite(expiraEm) || expiraEm <= 0) return null;

    const tentativas = Number(valor.tentativasBloqueadas);
    const penalidade = Number(valor.penalidade);

    return {
        ultimoGiro: Number.isFinite(ultimoGiro) ? ultimoGiro : expiraEm - TEMPO_ESPERA,
        expiraEm,
        tentativasBloqueadas: Number.isFinite(tentativas) && tentativas > 0 ? Math.floor(tentativas) : 0,
        penalidade: penalidade === 1 || penalidade === 2 ? penalidade : 0
    };
}

function lerCooldowns() {
    garantirArquivo();
    try {
        const conteudo = fs.readFileSync(caminhoArquivo, "utf8").trim();
        if (!conteudo) return {};

        const dados = JSON.parse(conteudo);
        if (!dados || typeof dados !== "object" || Array.isArray(dados)) return {};

        const normalizados = {};
        for (const [id, valor] of Object.entries(dados)) {
            const registro = normalizarRegistro(valor);
            if (registro) normalizados[id] = registro;
        }
        return normalizados;
    } catch {
        return {};
    }
}

function salvarCooldowns(cooldowns) {
    garantirArquivo();
    fs.writeFileSync(caminhoArquivo, JSON.stringify(cooldowns, null, 4), "utf8");
}

function tentarGirar(usuarioId) {
    const cooldowns = lerCooldowns();
    const agora = Date.now();
    const registro = cooldowns[usuarioId];

    if (registro && registro.expiraEm > agora) {
        const tempoRestante = registro.expiraEm - agora;

        // Já tomou a punição de 100h: mantém e responde com frase curta.
        if (registro.penalidade === 2) {
            return {
                permitido: false,
                restante: tempoRestante,
                tempoRestanteMs: tempoRestante,
                punicao: "100h_repetida",
                penalidade: 2,
                tentativasBloqueadas: registro.tentativasBloqueadas
            };
        }

        registro.tentativasBloqueadas += 1;

        // Estava nas 50h e tentou de novo: vira 100h a partir de agora.
        if (registro.penalidade === 1) {
            registro.expiraEm = agora + TEMPO_PUNICAO_100;
            registro.penalidade = 2;
            cooldowns[usuarioId] = registro;
            salvarCooldowns(cooldowns);

            return {
                permitido: false,
                restante: TEMPO_PUNICAO_100,
                tempoRestanteMs: TEMPO_PUNICAO_100,
                punicao: "100h",
                penalidade: 2,
                tentativasBloqueadas: registro.tentativasBloqueadas
            };
        }

        // 4ª tentativa bloqueada no mesmo cooldown: 50h a partir de agora.
        if (registro.tentativasBloqueadas >= TENTATIVAS_PARA_PUNICAO) {
            registro.expiraEm = agora + TEMPO_PUNICAO_50;
            registro.penalidade = 1;
            cooldowns[usuarioId] = registro;
            salvarCooldowns(cooldowns);

            return {
                permitido: false,
                restante: TEMPO_PUNICAO_50,
                tempoRestanteMs: TEMPO_PUNICAO_50,
                punicao: "50h",
                penalidade: 1,
                tentativasBloqueadas: registro.tentativasBloqueadas
            };
        }

        cooldowns[usuarioId] = registro;
        salvarCooldowns(cooldowns);

        return {
            permitido: false,
            restante: tempoRestante,
            tempoRestanteMs: tempoRestante,
            punicao: null,
            penalidade: 0,
            tentativasBloqueadas: registro.tentativasBloqueadas
        };
    }

    // Cooldown expirado ou inexistente: libera e começa um novo ciclo de 24h.
    cooldowns[usuarioId] = {
        ultimoGiro: agora,
        expiraEm: agora + TEMPO_ESPERA,
        tentativasBloqueadas: 0,
        penalidade: 0
    };
    salvarCooldowns(cooldowns);

    return {
        permitido: true,
        restante: 0,
        tempoRestanteMs: 0,
        punicao: null,
        penalidade: 0,
        tentativasBloqueadas: 0
    };
}

function tempoRestante(usuarioId, agora = Date.now()) {
    const cooldowns = lerCooldowns();
    const registro = cooldowns[usuarioId];
    if (!registro) return 0;
    return Math.max(0, registro.expiraEm - agora);
}

function resetarCooldown(usuarioId) {
    const cooldowns = lerCooldowns();
    delete cooldowns[usuarioId];
    salvarCooldowns(cooldowns);
}

function aplicarCooldown(usuarioId) {
    const cooldowns = lerCooldowns();
    const agora = Date.now();
    cooldowns[usuarioId] = {
        ultimoGiro: agora,
        expiraEm: agora + TEMPO_ESPERA,
        tentativasBloqueadas: 0,
        penalidade: 0
    };
    salvarCooldowns(cooldowns);
}

module.exports = {
    tentarGirar,
    tempoRestante,
    resetarCooldown,
    aplicarCooldown,
    _teste: {
        TEMPO_ESPERA,
        TEMPO_PUNICAO_50,
        TEMPO_PUNICAO_100,
        TENTATIVAS_PARA_PUNICAO,
        normalizarRegistro,
        caminhoArquivo
    }
};
