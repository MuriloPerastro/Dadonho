const { setTimeout: sleep } = require("node:timers/promises");

let dormirAtual = (ms) => sleep(ms);

// Espera usando o timer nativo em versão de Promise (sem dependência externa).
async function dormir(ms) {
    const valor = Number(ms);
    if (!Number.isFinite(valor) || valor <= 0) return;
    await dormirAtual(valor);
}

module.exports = {
    dormir,
    _teste: {
        definirDormir(fn) {
            dormirAtual = typeof fn === "function" ? fn : (ms) => sleep(ms);
        },
        restaurar() {
            dormirAtual = (ms) => sleep(ms);
        }
    }
};
