const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");
const { interpretarExpressao } = require("./parser/interpretador");
const { dormir } = require("./espera");
const { ehJare, ehDaniel, atrasoJareMs, escolherFraseJareRolagem } = require("./jare");

function limitarTexto(texto, max = 1900) {
    const s = String(texto ?? "");
    if (s.length <= max) return s;
    return s.slice(0, max - 20) + "\n...(cortado)";
}

function adicionarMencao(texto, userId) {
    const mencao = `<@${userId}>`;
    return `${limitarTexto(texto, 1900 - mencao.length - 1)} ${mencao}`;
}

function adicionarQuipJare(texto) {
    const quip = escolherFraseJareRolagem();
    return `${limitarTexto(texto, 1900 - quip.length - 2)}\n\n${quip}`;
}

async function responderTextoReroll(interaction, { texto, row, userId }) {
    if (ehDaniel(userId)) {
        return interaction.reply({
            content: limitarTexto(`${texto} daniel`, 1900),
            components: row ? [row] : [],
            allowedMentions: { parse: [] }
        });
    }

    if (!ehJare(userId)) {
        return interaction.reply({
            content: adicionarMencao(texto, userId),
            components: row ? [row] : [],
            allowedMentions: { parse: [], users: [userId] }
        });
    }

    // Interação expira em 3s: adia em público antes de esperar os 5s+ do jare.
    if (!interaction.deferred && !interaction.replied) {
        await interaction.deferReply();
    }
    await dormir(atrasoJareMs());

    return interaction.editReply({
        content: adicionarQuipJare(texto),
        components: row ? [row] : [],
        allowedMentions: { parse: [] }
    });
}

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

async function responderReroll(interaction, payload) {
    try {
        if (payload.t === "s") {
            const expr = String(payload.e || "").trim();
            if (!expr) return interaction.reply({ content: "Não consegui ler essa rolagem pra rolar de novo.", ephemeral: true });

            const resultado = interpretarExpressao(expr);
            if (!resultado.sucesso) {
                return interaction.reply({ content: `Não consegui rolar de novo: ${resultado.mensagem}`, ephemeral: true });
            }

            const row = criarBotaoRerollSingle(expr);
            return responderTextoReroll(interaction, {
                texto: resultado.mensagem,
                row,
                userId: interaction.user.id
            });
        }

        if (payload.t === "m") {
            const exprs = Array.isArray(payload.e) ? payload.e.map((e) => String(e).trim()).filter(Boolean).slice(0, 5) : [];
            if (exprs.length === 0) return interaction.reply({ content: "Não consegui ler essas rolagens pra rolar de novo.", ephemeral: true });

            const respostas = [];
            for (const expr of exprs) {
                const r = interpretarExpressao(expr);
                if (r.sucesso) respostas.push(r.mensagem);
            }
            if (respostas.length === 0) {
                return interaction.reply({ content: "Não consegui rolar essas expressões de novo.", ephemeral: true });
            }

            const row = criarBotaoRerollMulti(exprs);
            return responderTextoReroll(interaction, {
                texto: respostas.join("\n\n"),
                row,
                userId: interaction.user.id
            });
        }

        return interaction.reply({ content: "Não consegui rolar de novo.", ephemeral: true });
    } catch (erro) {
        console.error("Erro no reroll:", erro);
        const msg = { content: "Deu erro ao rolar de novo.", ephemeral: true };
        if (interaction.replied || interaction.deferred) return interaction.followUp(msg).catch(() => {});
        return interaction.reply(msg).catch(() => {});
    }
}

module.exports = {
    criarBotaoRerollSingle,
    criarBotaoRerollMulti,
    decodePayload,
    responderReroll
};
