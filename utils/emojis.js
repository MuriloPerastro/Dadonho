const { randomInt } = require("node:crypto");

// Emojis customizados do servidor do Dadonho.
// O bot pega os IDs em tempo de execução (guild.emojis) e monta <:nome:id> / <a:nome:id>.
const EMOJI_GUILD_ID = String(process.env.DADONHO_EMOJI_GUILD_ID || "1451955324750925877");
const CHANCE_PADRAO = 60;

const NOMES = [
    "cade",
    "poxacara",
    "amaterasu",
    "tebayo",
    "ainpara",
    "pff",
    "merendarne",
    "saude",
    "seriomesmo",
    "cagaram",
    "sukinho",
    "picante",
    "mucei",
    "mafia"
];

// Candidatos por contexto: [nome, peso]. Peso maior = aparece mais.
const CONTEXTOS = [
    {
        nome: "bebida",
        regex: /\b(cerveja|cachaca|garrafa|ressaca|bebad[oa]|bebendo|bebida|boteco|bar|copo|gole|alcool|birita|caninha|whisky|vodka|pinga|vomita\w*|litro)\b/,
        candidatos: [["saude", 6], ["sukinho", 2], ["merendarne", 1]]
    },
    {
        nome: "suco",
        regex: /\b(suco|agua|refrigerante|sede|hidrat\w*|tomar um)\b/,
        candidatos: [["sukinho", 6], ["saude", 1]]
    },
    {
        nome: "picante",
        regex: /\b(picante|apiment\w*|ardid[oa]|pimenta|ardendo|queimando)\b/,
        candidatos: [["picante", 5], ["seriomesmo", 1]]
    },
    {
        nome: "nojo",
        regex: /\b(nojento|nojo|podre|fedorent\w*|fedendo|estranh\w*|esquisit\w*|bizarro|sujeira)\b/,
        candidatos: [["cagaram", 5], ["merendarne", 1]]
    },
    {
        nome: "procura",
        regex: /\b(cade|procur\w*|sumiu|perdeu|esqueci|achou|achei)\b|onde (ta|esta|foi)/,
        candidatos: [["cade", 5], ["merendarne", 1]]
    },
    {
        nome: "gordo",
        regex: /\b(gordo|gorda|gordos|pesad[oa]|lent[oa]|preguic\w*|demorou|demorando|demora|demorei|panca|barriga)\b/,
        candidatos: [["mucei", 4], ["seriomesmo", 2], ["sukinho", 1]]
    },
    {
        nome: "triste",
        regex: /\b(triste|coitad[oa]|chor\w*|pena|vergonha|fracass\w*|decep\w*|sofri\w*|derrota|bad|morreu|patetic\w*)\b/,
        candidatos: [["poxacara", 4], ["seriomesmo", 3]]
    },
    {
        nome: "deboche",
        regex: /\b(risad\w*|rindo|riu|riso|deboche|zoad\w*|zoeira|kkk\w*|kakaka\w*|haha\w*|otari[oa]|otario|precoce|apressad\w*|babaca|idiota|burr[oa]|piada|humilh\w*|cala a boca)\b/,
        candidatos: [["pff", 3], ["amaterasu", 2], ["tebayo", 2], ["ainpara", 2], ["mafia", 4]]
    }
];

// Sem contexto forte: mistura geral puxada para :saude:, :sukinho: e :mafia:.
const FALLBACK = [
    ["saude", 4],
    ["sukinho", 3],
    ["mafia", 4],
    ["amaterasu", 2],
    ["tebayo", 2],
    ["ainpara", 2],
    ["merendarne", 3],
    ["pff", 2],
    ["poxacara", 1],
    ["seriomesmo", 1],
    ["cade", 1],
    ["mucei", 1],
    ["picante", 1],
    ["cagaram", 1]
];

const mapa = new Map();
let carregado = false;
let ultimaTentativa = 0;

function normalizar(texto) {
    return String(texto || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "");
}

function montarTag(emoji) {
    const prefixo = emoji.animated ? "a" : "";
    return `<${prefixo}:${emoji.name}:${emoji.id}>`;
}

function carregarDeColecao(colecao) {
    if (!colecao || typeof colecao.values !== "function") return false;

    const nova = new Map();
    for (const emoji of colecao.values()) {
        if (!emoji || !emoji.id || !emoji.name) continue;
        const nome = String(emoji.name).toLowerCase();
        if (!NOMES.includes(nome)) continue;

        nova.set(nome, {
            name: emoji.name,
            id: String(emoji.id),
            animated: Boolean(emoji.animated),
            tag: montarTag(emoji)
        });
    }

    if (nova.size > 0 || mapa.size === 0) {
        mapa.clear();
        for (const [nome, emoji] of nova) mapa.set(nome, emoji);
        carregado = true;
    }

    return nova.size > 0;
}

async function carregarDoGuild(guild) {
    if (!guild) return false;
    if (String(guild.id) !== EMOJI_GUILD_ID) return false;

    if (guild.emojis && typeof guild.emojis.fetch === "function") {
        try {
            await guild.emojis.fetch();
        } catch {
            // usa o cache mesmo se não der para buscar
        }
    }

    return carregarDeColecao(guild.emojis?.cache);
}

async function iniciar(client) {
    try {
        let guild = client?.guilds?.cache?.get?.(EMOJI_GUILD_ID);

        if (!guild && typeof client?.guilds?.fetch === "function") {
            try {
                guild = await client.guilds.fetch(EMOJI_GUILD_ID);
            } catch {
                guild = null;
            }
        }

        if (!guild) {
            console.warn(`[emojis] servidor ${EMOJI_GUILD_ID} não encontrado; as mensagens ficarão sem emojis do servidor.`);
            return 0;
        }

        await carregarDoGuild(guild);

        if (mapa.size === 0) {
            console.warn(`[emojis] nenhum emoji conhecido foi carregado de ${EMOJI_GUILD_ID}.`);
            return 0;
        }

        const faltando = NOMES.filter((nome) => !mapa.has(nome));
        if (faltando.length > 0) {
            console.warn(`[emojis] emojis não encontrados no servidor: ${faltando.join(", ")}`);
        }

        console.log(`[emojis] ${mapa.size} emojis do servidor carregados.`);
        return mapa.size;
    } catch (erro) {
        console.warn("[emojis] erro ao carregar emojis do servidor:", erro.message);
        return 0;
    }
}

async function garantirCarregado(guild) {
    if (mapa.size > 0) return;
    if (!guild || String(guild.id) !== EMOJI_GUILD_ID) return;

    const agora = Date.now();
    if (agora - ultimaTentativa < 60 * 1000) return;
    ultimaTentativa = agora;

    await carregarDoGuild(guild);
}

function escolherNomePorContexto(texto) {
    const normalizado = normalizar(texto);
    const contexto = CONTEXTOS.find((item) => item.regex.test(normalizado));
    const candidatos = (contexto ? contexto.candidatos : FALLBACK).filter(([nome]) => mapa.has(nome));

    if (candidatos.length === 0) return null;

    let total = 0;
    for (const [, peso] of candidatos) total += peso;

    let alvo = randomInt(0, total);
    for (const [nome, peso] of candidatos) {
        if (alvo < peso) return nome;
        alvo -= peso;
    }

    return candidatos[candidatos.length - 1][0];
}

// Sorteia se a mensagem recebe um emoji e qual é, de acordo com o contexto.
// Retorna a tag pronta (<:nome:id> ou <a:nome:id>) ou null.
async function escolherEmoji(texto, opcoes = {}) {
    const original = String(texto ?? "");
    const { guildId, guild, chance = CHANCE_PADRAO } = opcoes;

    if (guildId !== undefined && guildId !== null && String(guildId) !== EMOJI_GUILD_ID) {
        return null;
    }

    if ((guildId === undefined || guildId === null) && String(guild?.id || "") !== EMOJI_GUILD_ID) {
        return null;
    }

    if (mapa.size === 0) await garantirCarregado(guild);
    if (mapa.size === 0) return null;
    if (randomInt(0, 100) >= chance) return null;

    const nome = escolherNomePorContexto(original);
    if (!nome) return null;

    return mapa.get(nome)?.tag || null;
}

// Mantido para usos que ainda querem o emoji grudado no texto.
async function aplicarEmoji(texto, opcoes = {}) {
    const original = String(texto ?? "");
    const tag = await escolherEmoji(original, opcoes);
    if (!tag) return original;

    const resultado = `${original.trimEnd()} ${tag}`;
    if (resultado.length > 2000) return original;

    return resultado;
}

function definirEmojisParaTeste(emojis = []) {
    mapa.clear();
    for (const emoji of emojis) {
        if (!emoji || !emoji.id || !emoji.name) continue;
        const nome = String(emoji.name).toLowerCase();
        if (!NOMES.includes(nome)) continue;

        mapa.set(nome, {
            name: emoji.name,
            id: String(emoji.id),
            animated: Boolean(emoji.animated),
            tag: montarTag(emoji)
        });
    }
    carregado = true;
    return mapa.size;
}

function limparParaTeste() {
    mapa.clear();
    carregado = false;
    ultimaTentativa = 0;
}

module.exports = {
    EMOJI_GUILD_ID,
    CHANCE_PADRAO,
    NOMES,
    iniciar,
    escolherEmoji,
    aplicarEmoji,
    _teste: {
        normalizar,
        escolherNomePorContexto,
        definirEmojisParaTeste,
        limparParaTeste,
        mapa,
        CONTEXTOS,
        FALLBACK
    }
};
