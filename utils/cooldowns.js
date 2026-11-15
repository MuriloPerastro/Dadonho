const fs = require("node:fs");
const path = require("node:path");

const caminhoArquivo = path.join(
    __dirname,
    "..",
    "dados",
    "cooldowns.json"
);

const TEMPO_ESPERA = 24 * 60 * 60 * 1000;

// Lê os cooldowns salvos no arquivo.
function lerCooldowns() {
    const conteudo = fs.readFileSync(caminhoArquivo, "utf8");
    return JSON.parse(conteudo);
}

// Verifica se o usuário pode girar e registra o novo horário.
function tentarGirar(usuarioId) {
    const cooldowns = lerCooldowns();
    const agora = Date.now();

    const ultimoGiro = cooldowns[usuarioId];

    // Se já existe um registro, verifica quanto tempo passou.
    if (ultimoGiro) {
        const tempoPassado = agora - ultimoGiro;
        const tempoRestante = TEMPO_ESPERA - tempoPassado;

        // Ainda não completou 24 horas.
        if (tempoRestante > 0) {
            return {
                permitido: false,
                restante: tempoRestante
            };
        }
    }

    // Registra o horário atual para esse usuário.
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

module.exports = {
    tentarGirar
};