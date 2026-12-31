const fs = require("node:fs");
const path = require("node:path");

// Evita responder duas vezes à mesma mensagem quando o evento chega duplicado
// ou quando há mais de uma instância do bot usando a mesma pasta dados/.
const pasta = path.join(__dirname, "..", "dados", "mensagens_processadas");
const TTL_MS = 60 * 60 * 1000; // guarda o registro por 1 hora
const cache = new Map();

function limparExpiradas(agora = Date.now()) {
    for (const [id, ts] of cache) {
        if (agora - ts > TTL_MS) cache.delete(id);
    }

    try {
        for (const nome of fs.readdirSync(pasta)) {
            const arquivo = path.join(pasta, nome);
            try {
                const info = fs.statSync(arquivo);
                if (agora - info.mtimeMs > TTL_MS) fs.unlinkSync(arquivo);
            } catch {
                // arquivo já removido ou sem acesso
            }
        }
    } catch {
        // pasta ainda não existe
    }
}

// Retorna true somente para a primeira tentativa de processar essa mensagem.
function reivindicarMensagem(messageId) {
    if (!messageId) return true;

    const id = String(messageId);
    const agora = Date.now();

    if (cache.has(id)) return false;
    if (cache.size >= 2000) {
        limparExpiradas(agora);
        // Mesmo que ainda esteja dentro do TTL, o lock em arquivo continua protegendo;
        // limita a memória para o cache não crescer sem parar.
        while (cache.size >= 1500) {
            const maisAntigo = cache.keys().next().value;
            if (maisAntigo === undefined) break;
            cache.delete(maisAntigo);
        }
    }
    cache.set(id, agora);

    try {
        fs.mkdirSync(pasta, { recursive: true });
        const arquivo = path.join(pasta, id);
        const fd = fs.openSync(arquivo, "wx");
        try {
            fs.writeSync(fd, String(agora));
        } finally {
            fs.closeSync(fd);
        }
        return true;
    } catch (erro) {
        if (erro && erro.code === "EEXIST") return false;
        // Se não der para usar a pasta (permissão etc.), fica só a proteção em memória.
        return true;
    }
}

limparExpiradas();

// Faxina periódica para não deixar arquivos de lock antigos na pasta dados/.
const faxina = setInterval(() => limparExpiradas(), 10 * 60 * 1000);
if (typeof faxina.unref === "function") faxina.unref();

module.exports = {
    reivindicarMensagem,
    limparExpiradas,
    _teste: {
        TTL_MS,
        pasta,
        limparCache: () => cache.clear()
    }
};
