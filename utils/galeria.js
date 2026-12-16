const path = require("node:path");
const { listarColecionaveis } = require("./colecao");

const ASSETS_DIR = path.join(__dirname, "..", "assets", "colecionaveis");
const TEMPLATE = path.join(ASSETS_DIR, "template.webp");

// Canvas maior para ficar bem legível no Discord.
const CANVAS_W = 1296;
const CANVAS_H = 1728;

// Áreas seguras para não invadir o header/rodapé do template.
const MARGIN_TOP = 90;     // topo enxuto (sem cabeçalho desenhado no template)
const MARGIN_BOTTOM = 110; // espaço para a faixa "Colecionados: X/X"
const MARGIN_X = 76;
const GAP_X = 30;
const GAP_Y = 24;
const COLS = 3;

function calcularGrid(total) {
    const cols = COLS;
    const rows = Math.max(1, Math.ceil(total / cols));
    const availW = CANVAS_W - MARGIN_X * 2;
    const availH = CANVAS_H - MARGIN_TOP - MARGIN_BOTTOM;
    const slotW = Math.floor((availW - GAP_X * (cols - 1)) / cols);

    // Altura máxima pelo espaço disponível (garante que não invade footer/header)
    const slotHBySpace = Math.floor((availH - GAP_Y * (rows - 1)) / rows);
    // Proporção vertical alvo ~4:5 (altura maior que largura), mas sem estourar o espaço
    const slotHTarget = Math.floor(slotW * 1.25);
    const slotH = Math.min(slotHBySpace, slotHTarget);

    // Centraliza verticalmente dentro da área disponível
    const gridH = rows * slotH + (rows - 1) * GAP_Y;
    const offsetY = MARGIN_TOP + Math.floor((availH - gridH) / 2);

    const slots = [];
    for (let i = 0; i < total; i++) {
        const r = Math.floor(i / cols);
        const c = i % cols;
        const itemsInRow = Math.min(cols, total - r * cols);
        const rowWidth = itemsInRow * slotW + (itemsInRow - 1) * GAP_X;
        const offsetX = MARGIN_X + Math.floor((availW - rowWidth) / 2);
        slots.push({
            x: offsetX + c * (slotW + GAP_X),
            y: offsetY + r * (slotH + GAP_Y),
            w: slotW,
            h: slotH
        });
    }
    return { slots, slotW, slotH, rows, cols };
}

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
        .replace(/\"/g, "&quot;")
        .replace(/'/g, "&apos;");
}

function svgSlotFrame(w, h, desbloqueado) {
    const stroke = desbloqueado ? "rgba(255,215,0,0.95)" : "rgba(90,60,35,0.75)";
    const fill = desbloqueado ? "rgba(255,255,255,0.03)" : "rgba(55,35,20,0.22)";
    return Buffer.from(
        '<svg width="' + w + '" height="' + h + '" xmlns="http://www.w3.org/2000/svg">' +
            '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="16" ry="16" fill="' + fill + '" stroke="' + stroke + '" stroke-width="5"/>' +
            '<rect x="12" y="12" width="' + (w - 24) + '" height="' + (h - 24) + '" rx="10" ry="10" fill="none" stroke="rgba(255,255,255,0.10)" stroke-width="2"/>' +
        '</svg>'
    );
}

function svgNameBar(w, h, texto) {
    const safe = escapeXml(texto);
    // Ajusta tamanho da fonte para caber nomes maiores.
    let fontSize = Math.floor(h * 0.38);
    if (safe.length > 18) fontSize = Math.floor(h * 0.32);
    if (safe.length > 24) fontSize = Math.floor(h * 0.28);
    fontSize = Math.max(16, fontSize);
    return Buffer.from(
        '<svg width="' + w + '" height="' + h + '" xmlns="http://www.w3.org/2000/svg">' +
            '<rect x="0" y="0" width="' + w + '" height="' + h + '" rx="10" ry="10" fill="rgba(0,0,0,0.62)"/>' +
            '<text x="' + (w / 2) + '" y="' + (h / 2 + Math.floor(fontSize * 0.35)) + '" font-size="' + fontSize + '" font-family="Arial, sans-serif" fill="#ffffff" text-anchor="middle">' + safe + '</text>' +
        '</svg>'
    );
}

function svgLockedArtArea(w, h) {
    const fontSize = Math.max(72, Math.floor(Math.min(w, h) * 0.36));
    return Buffer.from(
        '<svg width="' + w + '" height="' + h + '" xmlns="http://www.w3.org/2000/svg">' +
            '<rect x="0" y="0" width="' + w + '" height="' + h + '" rx="12" ry="12" fill="rgba(35,22,12,0.10)"/>' +
            '<text x="' + (w / 2) + '" y="' + (h / 2 + Math.floor(fontSize * 0.35)) + '" font-size="' + fontSize + '" font-family="Arial, sans-serif" fill="rgba(255,245,230,0.90)" text-anchor="middle">?</text>' +
        '</svg>'
    );
}

function svgLockedNameBar(w, h) {
    const fontSize = Math.max(16, Math.floor(h * 0.34));
    return Buffer.from(
        '<svg width="' + w + '" height="' + h + '" xmlns="http://www.w3.org/2000/svg">' +
            '<rect x="0" y="0" width="' + w + '" height="' + h + '" rx="10" ry="10" fill="rgba(0,0,0,0.45)"/>' +
            '<text x="' + (w / 2) + '" y="' + (h / 2 + Math.floor(fontSize * 0.35)) + '" font-size="' + fontSize + '" font-family="Arial, sans-serif" fill="rgba(255,255,255,0.55)" text-anchor="middle">???</text>' +
        '</svg>'
    );
}

async function renderSlot(sharp, item, desbloqueado, slot) {
    const layers = [];

    // Card dividido: topo = arte (~80%), base = nome (~20%). Nada de texto sobre a arte.
    const innerPad = 14; // padding interno em relação à borda do card
    const contentW = slot.w - innerPad * 2;
    const contentH = slot.h - innerPad * 2;
    const nameBarH = Math.max(44, Math.floor(contentH * 0.20));
    const artAreaH = contentH - nameBarH - 8; // 8px de espaço entre arte e nome
    const artAreaW = contentW;
    const artPad = 8; // margem interna mínima dentro da área superior do card

    if (desbloqueado) {
        const arquivo = path.join(ASSETS_DIR, item.arquivo);
        // trim() remove bordas transparentes inúteis para o personagem preencher a área.
        // contain = mostra a imagem inteira (sem cortar), boa qualidade.
        const art = await sharp(arquivo)
            .trim()
            .resize(artAreaW - artPad * 2, artAreaH - artPad * 2, {
                fit: "contain",
                background: { r: 0, g: 0, b: 0, alpha: 0 }
            })
            .png()
            .toBuffer();
        // Centraliza a arte dentro da área superior
        const meta = await sharp(art).metadata();
        const artW = meta.width || (artAreaW - artPad * 2);
        const artH = meta.height || (artAreaH - artPad * 2);
        const artLeft = innerPad + Math.floor((artAreaW - artW) / 2);
        const artTop = innerPad + Math.floor((artAreaH - artH) / 2);
        layers.push({ input: art, left: artLeft, top: artTop });
    } else {
        layers.push({ input: svgLockedArtArea(artAreaW, artAreaH), left: innerPad, top: innerPad });
    }

    // Moldura do card
    layers.push({ input: svgSlotFrame(slot.w, slot.h, desbloqueado), left: 0, top: 0 });

    // Faixa de nome dedicada na base do card (não sobrepõe a arte)
    const nameY = innerPad + artAreaH + 8;
    if (desbloqueado) {
        layers.push({ input: svgNameBar(artAreaW, nameBarH, item.nome), left: innerPad, top: nameY });
    } else {
        layers.push({ input: svgLockedNameBar(artAreaW, nameBarH), left: innerPad, top: nameY });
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
    const { slots } = calcularGrid(itens.length);
    const template = sharp(TEMPLATE).resize(CANVAS_W, CANVAS_H, { fit: "cover" });
    const composites = [];

    // Sem borda externa grande: mais área útil para os cards.

    for (let i = 0; i < itens.length && i < slots.length; i++) {
        const item = itens[i];
        const slot = slots[i];
        const desbloqueado = Boolean(desbloqueadosMap[item.id]);
        const buf = await renderSlot(sharp, item, desbloqueado, slot);
        composites.push({ input: buf, left: slot.x, top: slot.y });
    }

    const total = itens.length;
    const qtd = itens.filter((it) => desbloqueadosMap[it.id]).length;
    const rodapeH = 110;
    const rodape = Buffer.from(
        '<svg width="' + CANVAS_W + '" height="' + rodapeH + '" xmlns="http://www.w3.org/2000/svg">' +
            '<rect x="0" y="0" width="' + CANVAS_W + '" height="' + rodapeH + '" fill="rgba(0,0,0,0.50)"/>' +
            '<text x="' + (CANVAS_W / 2) + '" y="' + Math.round(rodapeH * 0.62) + '" font-size="48" font-family="Arial, sans-serif" fill="#ffffff" text-anchor="middle">Colecionados: ' + qtd + '/' + total + '</text>' +
        '</svg>'
    );
    composites.push({ input: rodape, left: 0, top: CANVAS_H - rodapeH });

    return template.composite(composites).png({ compressionLevel: 7 }).toBuffer();
}

function caminhoImagemColecionavel(item) {
    return path.join(ASSETS_DIR, item.arquivo);
}

module.exports = { gerarImagemGaleria, caminhoImagemColecionavel, getSharp };
