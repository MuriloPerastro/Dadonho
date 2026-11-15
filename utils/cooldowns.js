
const fs = require("node:fs");
const path = require("node:path");

const caminhoArquivo = path.join(
    __dirname,
    "..",
    "dados",
    "cooldowns.json"
);

const TEMPO_ESPERA = 24 * 60 * 60 * 1000;

// Lê os cooldowns salvos.
function lerCooldowns() {
    const conteudo = fs.readFileSync(caminhoArquivo, "utf8");
    return JSON.parse(conteudo);
}

// Tenta realizar um giro.
function tentarGirar(usuarioId) {
    const cooldowns = lerCooldowns();
    const agora = Date.now();

    const ultimoGiro = cooldowns[usuarioId];

    if (ultimoGiro) {
        const tempoPassado = agora - ultimoGiro;
        const tempoRestante = TEMPO_ESPERA - tempoPassado;

        if (tempoRestante > 0) {
            return {
                permitido: false,
                restante: tempoRestante
            };
        }
    }

    cooldowns[usuarioId] = agora;

    fs.writeFileSync(
        caminhoArquivo,
        JSON.stringify(cooldowns, null, 4)
    );

    return {
        permitido: true,
        restante: 0
    };
}

// Remove o cooldown de um jogador.
function resetarCooldown(usuarioId) {
    const cooldowns = lerCooldowns();

    delete cooldowns[usuarioId];

    fs.writeFileSync(
        caminhoArquivo,
        JSON.stringify(cooldowns, null, 4)
    );
}

// Aplica um novo cooldown de 24 horas.
function aplicarCooldown(usuarioId) {
    const cooldowns = lerCooldowns();

    cooldowns[usuarioId] = Date.now();

    fs.writeFileSync(
        caminhoArquivo,
        JSON.stringify(cooldowns, null, 4)
    );
}

module.exports = {
    tentarGirar,
    resetarCooldown,
    aplicarCooldown
};
