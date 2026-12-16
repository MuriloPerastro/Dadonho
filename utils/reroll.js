const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");

function encodePayload(payload) {
    // payload: { t: 's', e: '1d20+5' } or { t: 'm', e: ['d20','2d6'] }
    const json = JSON.stringify(payload);
    const b64 = Buffer.from(json, "utf8").toString("base64url");
    const id = "rr:" + b64;
    if (id.length > 100) return null;
    return id;
}

function decodePayload(customId) {
    if (!customId || !customId.startsWith("rr:")) return null;
    try {
        const b64 = customId.slice(3);
        const json = Buffer.from(b64, "base64url").toString("utf8");
        const payload = JSON.parse(json);
        if (!payload || (payload.t !== "s" && payload.t !== "m")) return null;
        return payload;
    } catch {
        return null;
    }
}

function criarBotaoRerollSingle(expressao) {
    const id = encodePayload({ t: "s", e: String(expressao) });
    if (!id) return null;
    const btn = new ButtonBuilder()
        .setCustomId(id)
        .setLabel("🎲 Rolar de novo")
        .setStyle(ButtonStyle.Secondary);
    return new ActionRowBuilder().addComponents(btn);
}

function criarBotaoRerollMulti(expressoes) {
    const id = encodePayload({ t: "m", e: expressoes.map(String) });
    if (!id) return null;
    const btn = new ButtonBuilder()
        .setCustomId(id)
        .setLabel("🎲 Rolar de novo")
        .setStyle(ButtonStyle.Secondary);
    return new ActionRowBuilder().addComponents(btn);
}

module.exports = { criarBotaoRerollSingle, criarBotaoRerollMulti, decodePayload };
