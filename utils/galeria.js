const path = require("node:path");
const { listarColecionaveis } = require("./colecao");

const ASSETS_DIR = path.join(__dirname, "..", "assets", "colecionaveis");
const TEMPLATE = path.join(ASSETS_DIR, "template.webp");

// Slots (2 colunas x 3 linhas) sobre o template 864x1152.
const SLOTS = [
    { x: 72, y: 235, w: 320, h: 270 },
    { x: 472, y: 235, w: 320, h: 270 },
    { x: 72, y: 535, w: 320, h: 270 },
    { x: 472, y: 535, w: 320, h: 270 },
    { x: 72, y: 835, w: 320, h: 270 },
    { x: 472, y: 835, w: 320, h: 270 }
];

let _sharp;
function getSharp() {
    if (_sharp !== undefined) return _sharp;
    try {
        // sharp é opcional: requer Node >= 20.9.0. Em hosts com Node antigo, cai no fallback de texto.
        _sharp = require("sharp");
    } catch (e) {
        console.warn("[galeria] sharp indisponível (galeria em imagem desativada):", e.message);
        _sharp = null;
    }
    return _sharp;
}

function escapeXml(texto) {
    return String(texto)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
}

function svgLabel(texto, w, h) {
    const safe = escapeXml(texto);
    return Buffer.from(
        `<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
            <rect x="0" y="0" width="${w}" height="${h}" rx="10" ry="10" fill="rgba(0,0,0,0.55)"/>
            <text x="${w / 2}" y="${h / 2 + 6}" font-size="20" font-family="Arial, sans-serif" fill="#ffffff" text-anchor="middle">${safe}</text>
        </svg>`
    );
}

function svgLocked(w, h) {
    // Totalmente oculto: sem silhueta, só um quadrado com "?".
    return Buffer.from(
        `<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#2b2b2b"/>
                    <stop offset="100%" stop-color="#141414"/>
                </linearGradient>
            </defs>
            <rect x="0" y="0" width="${w}" height="${h}" rx="14" ry="14" fill="url(#g)"/>
            <rect x="10" y="10" width="${w - 20}" height="${h - 20}" rx="10" ry="10" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="3"/>
            <text x="${w / 2}" y="${h / 2 + 18}" font-size="96" font-family="Arial, sans-serif" fill="rgba(255,255,255,0.92)" text-anchor="middle">?</text>
        </svg>`
    );
}

async function renderSlot(sharp, item, desbloqueado, slot) {
    const layers = [];

    if (desbloqueado) {
        const arquivo = path.join(ASSETS_DIR, item.arquivo);
        const base = await sharp(arquivo)
            .resize(slot.w, slot.h, { fit: "cover", position: "centre" })
            .png()
            .toBuffer();
        layers.push({ input: base, left: 0, top: 0 });

        const borda = Buffer.from(
            `<svg width="${slot.w}" height="${slot.h}" xmlns="http://www.w3.org/2000/svg">
                <rect x="1" y="1" width="${slot.w - 2}" height="${slot.h - 2}" rx="14" ry="14" fill="none" stroke="rgba(255,215,0,0.9)" stroke-width="4"/>
            </svg>`
        );
        layers.push({ input: borda, left: 0, top: 0 });

        const labelH = 38;
        layers.push({
            input: svgLabel(item.nome, slot.w - 20, labelH),
            left: 10,
            top: slot.h - labelH - 10
        });
    } else {
        // Oculto: sem silhueta, sem mostrar a imagem.
        layers.push({ input: svgLocked(slot.w, slot.h), left: 0, top: 0 });
    }

    return sharp({
        create: { width: slot.w, height: slot.h, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } }
    })
        .composite(layers)
        .png()
        .toBuffer();
}

async function gerarImagemGaleria(_guildId, _userId, desbloqueadosMap) {
    const sharp = getSharp();
    if (!sharp) {
        throw new Error("sharp_unavailable");
    }

    const itens = listarColecionaveis();
    const template = sharp(TEMPLATE).resize(864, 1152, { fit: "cover" });
    const composites = [];

    for (let i = 0; i < itens.length && i < SLOTS.length; i++) {
        const item = itens[i];
        const slot = SLOTS[i];
        const desbloqueado = Boolean(desbloqueadosMap[item.id]);
        const buf = await renderSlot(sharp, item, desbloqueado, slot);
        composites.push({ input: buf, left: slot.x, top: slot.y });
    }

    const total = itens.length;
    const qtd = itens.filter((it) => desbloqueadosMap[it.id]).length;
    const rodape = Buffer.from(
        `<svg width="864" height="60" xmlns="http://www.w3.org/2000/svg">
            <rect x="0" y="0" width="864" height="60" fill="rgba(0,0,0,0.45)"/>
            <text x="432" y="38" font-size="30" font-family="Arial, sans-serif" fill="#ffffff" text-anchor="middle">Colecionados: ${qtd}/${total}</text>
        </svg>`
    );
    composites.push({ input: rodape, left: 0, top: 1092 });

    return template.composite(composites).png().toBuffer();
}

function caminhoImagemColecionavel(item) {
    return path.join(ASSETS_DIR, item.arquivo);
}

module.exports = { gerarImagemGaleria, caminhoImagemColecionavel, getSharp };
