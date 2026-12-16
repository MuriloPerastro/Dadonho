const fs = require("node:fs");
const path = require("node:path");

const caminhoArquivo = path.join(__dirname, "..", "dados", "cooldowns.json");
const TEMPO_ESPERA = 24 * 60 * 60 * 1000;

function garantirArquivo() {
    const dir = path.dirname(caminhoArquivo);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (!fs.existsSync(caminhoArquivo)) fs.writeFileSync(caminhoArquivo, "{}", "utf8");
}

function lerCooldowns() {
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

function salvarCooldowns(cooldowns) {
    garantirArquivo();
    fs.writeFileSync(caminhoArquivo, JSON.stringify(cooldowns, null, 4), "utf8");
}

function tentarGirar(usuarioId) {
    const cooldowns = lerCooldowns();
    const agora = Date.now();
    const ultimoGiro = Number(cooldowns[usuarioId]);

    if (Number.isFinite(ultimoGiro)) {
        const tempoPassado = agora - ultimoGiro;
        const tempoRestante = TEMPO_ESPERA - tempoPassado;
        if (tempoRestante > 0) {
            return { permitido: false, restante: tempoRestante, tempoRestanteMs: tempoRestante };
        }
    }

    cooldowns[usuarioId] = agora;
    salvarCooldowns(cooldowns);

    return { permitido: true, restante: 0, tempoRestanteMs: 0 };
}

function resetarCooldown(usuarioId) {
    const cooldowns = lerCooldowns();
    delete cooldowns[usuarioId];
    salvarCooldowns(cooldowns);
}

function aplicarCooldown(usuarioId) {
    const cooldowns = lerCooldowns();
    cooldowns[usuarioId] = Date.now();
    salvarCooldowns(cooldowns);
}

module.exports = {
    tentarGirar,
    resetarCooldown,
    aplicarCooldown
};
