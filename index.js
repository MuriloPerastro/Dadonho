const { interpretarExpressao } = require("./utils/parser/interpretador");
const { Client, GatewayIntentBits } = require("discord.js");
const fs = require("node:fs");
const path = require("node:path");

require("dotenv").config();

const { obterCanal } = require("./utils/configuracoes");
const { executarGiro } = require("./utils/giro");
const persistencia = require("./utils/persistencia");
const emojis = require("./utils/emojis");
const dadosEngolidos = require("./utils/dados_engolidos");
const { criarBotaoRerollSingle, criarBotaoRerollMulti, decodePayload } = require("./utils/reroll");

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        // Opcional: necessário para descobrir a pessoa com maior cargo.
        // Ative "Server Members Intent" no Developer Portal e defina
        // DADONHO_MEMBERS_INTENT=true no .env.
        ...(process.env.DADONHO_MEMBERS_INTENT === "true"
            ? [GatewayIntentBits.GuildMembers]
            : [])
    ]
});

// Carrega os comandos da pasta /comandos.
const comandos = new Map();
const pastaComandos = path.join(__dirname, "comandos");
const arquivos = fs.readdirSync(pastaComandos).filter(arquivo => arquivo.endsWith(".js"));

for (const arquivo of arquivos) {
    const caminho = path.join(pastaComandos, arquivo);
    const comando = require(caminho);

    if (!comando?.data?.name || typeof comando.execute !== "function") {
        console.warn(`[aviso] Comando ignorado em ${arquivo}: formato inválido.`);
        continue;
    }

    comandos.set(comando.data.name, comando);
}

client.once("ready", async () => {
    console.log("--------------------------------");
    console.log("Dadonho está acordado!");
    console.log(`Logado como: ${client.user.tag}`);
    console.log(`Comandos carregados: ${comandos.size}`);

    // Restaura canal/bônus/cargos de um backup no Discord antes de atender mensagens.
    await persistencia.iniciar(client);
    console.log("Configurações carregadas/verificadas.");

    // Carrega os emojis customizados do servidor do Dadonho.
    await emojis.iniciar(client);

    // Reagenda os dados engolidos que ainda vão ser entregues (e entrega os atrasados).
    try {
        const pendentes = await dadosEngolidos.iniciar(client);
        if (pendentes > 0) console.log(`Dados engolidos aguardando entrega: ${pendentes}`);
    } catch (erro) {
        console.error("Erro ao iniciar dados engolidos:", erro);
    }
    console.log("--------------------------------");
});

function limitarTexto(texto, max = 1900) {
    const s = String(texto ?? "");
    if (s.length <= max) return s;
    return s.slice(0, max - 20) + "\n...(cortado)";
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
            const content = limitarTexto(resultado.mensagem);
            return interaction.reply({
                content,
                components: row ? [row] : [],
                allowedMentions: { parse: [] }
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
            return interaction.reply({
                content: limitarTexto(respostas.join("\n\n")),
                components: row ? [row] : [],
                allowedMentions: { parse: [] }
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

// Trata interações (slash commands + botões).
client.on("interactionCreate", async interaction => {
    if (interaction.isButton()) {
        const payload = decodePayload(interaction.customId);
        if (!payload) return; // não é nosso botão
        return responderReroll(interaction, payload);
    }

    if (!interaction.isChatInputCommand()) return;

    // Garante que as configurações foram restauradas antes de /girar, /bonus etc.
    await persistencia.aguardar();

    const comando = comandos.get(interaction.commandName);
    if (!comando) return;

    try {
        await comando.execute(interaction);
    } catch (erro) {
        console.error(`Erro ao executar /${interaction.commandName}:`, erro);

        const resposta = {
            content: "Ocorreu um erro ao executar esse comando.",
            ephemeral: true
        };

        if (interaction.replied || interaction.deferred) {
            await interaction.followUp(resposta).catch(() => {});
        } else {
            await interaction.reply(resposta).catch(() => {});
        }
    }
});

function extrairExpressoesInline(texto) {
    const encontrados = [];
    const regex = /\[([^\]\n]+)\]/g;
    let m;
    while ((m = regex.exec(texto)) !== null) {
        encontrados.push(m[1].trim());
    }
    return encontrados;
}

function normalizarConteudo(message) {
    let texto = message.content || "";
    if (message.client?.user) {
        const id = message.client.user.id;
        texto = texto.replace(new RegExp(`<@!?${id}>`, "g"), " ").trim();
    }
    return texto.trim();
}

function deveResponderNoCanal(message) {
    const canalConfigurado = obterCanal(message.guild.id);
    if (!canalConfigurado) return false;
    return message.channelId === canalConfigurado;
}

function ehGatilhoGirar(texto) {
    const t = texto
        .toLowerCase()
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "")
        .replace(/ɡ/g, "g") // normaliza "g" latino alternativo
        .replace(/[!?.,"'`~]/g, "")
        .replace(/\s+/g, " ")
        .trim();

    return (
        t === "girar" ||
        t === "gira" ||
        t === "gira ai" ||
        t === "roda" ||
        t === "jira" || // variação pedida
        t === "girar dado" ||
        t === "bora jogar" ||
        t === "bora girar" ||
        t === "girar dadonho" ||
        t === "rola dadonho" ||
        t === "roda dadonho"
    );
}

client.on("messageCreate", async message => {
    if (message.author.bot) return;
    if (!message.guild) return;

    // Em um deploy novo o arquivo local pode estar vazio; espera o backup do Discord.
    await persistencia.aguardar();

    const texto = normalizarConteudo(message);
    if (!texto) return;

    const canalConfigurado = obterCanal(message.guild.id);
    const noCanalDoJogo = canalConfigurado && message.channelId === canalConfigurado;

    // The 1000 (girar): somente no canal configurado.
    if (ehGatilhoGirar(texto)) {
        if (!noCanalDoJogo) return;
        try {
            await executarGiro({
                guildId: message.guild.id,
                channelId: message.channelId,
                guild: message.guild,
                user: message.author,
                member: message.member,
                responderEphemeral: (content, opts = {}) => message.reply({ content, allowedMentions: { parse: [] }, ...opts }),
                responder: (content, opts = {}) => message.reply({ content, ...opts }),
                responderFollowUp: (payload) => message.channel.send(payload),
                responderEmoji: (content) => message.channel.send({ content, allowedMentions: { parse: [] } }),
                indicarDigitando: () => message.channel.sendTyping().catch(() => {})
            });
        } catch (erro) {
            console.error("Erro ao executar giro por mensagem:", erro);
        }
        return;
    }

    // Rolagens/dados/matemática: em qualquer canal.
    // Inline rolls: "texto [2d6+1] mais texto [d20]"
    const inline = extrairExpressoesInline(texto);
    if (inline.length > 0) {
        const respostas = [];
        const exprsValidas = [];
        for (const expr of inline.slice(0, 5)) {
            const r = interpretarExpressao(expr);
            if (r.sucesso) {
                respostas.push(r.mensagem);
                exprsValidas.push(expr);
            }
        }
        if (respostas.length > 0) {
            try {
                const row = criarBotaoRerollMulti(exprsValidas);
                await message.reply({
                    content: limitarTexto(respostas.join("\n\n")),
                    components: row ? [row] : [],
                    allowedMentions: { parse: [] }
                });
            } catch (erro) {
                console.error("Erro ao responder rolagem inline:", erro);
            }
        }
        return;
    }

    // Rolagem direta: "d20", "4d6kh3", "6#4d6kh3", "1d20+5 to hit", "2#1d20+4+2+23", "B6", "s#4d6"
    // Prefixo "r" ou "&" libera matemática/rolagem (ex: r434-34, & 2+2, r 1d20+5)
    const mathPrefix = /^[r&]\s*[-+(\d]/i.test(texto);
    const pareceRolagem =
        mathPrefix ||
        /^(?:s#\s*\S|\d+\s*#\s*\S|\d*d(?:\d+|f))/i.test(texto) ||
        /^[BGW]\s*\d+\s*!?(?=\s|$|[+\-*/()])/.test(texto);
    if (!pareceRolagem) return;

    const expr = mathPrefix ? texto.replace(/^[r&]\s*/i, "").trim() : texto;
    const resultado = interpretarExpressao(expr);
    if (!resultado.sucesso) return;

    try {
        const row = criarBotaoRerollSingle(expr);
        await message.reply({
            content: limitarTexto(resultado.mensagem),
            components: row ? [row] : [],
            allowedMentions: { parse: [] }
        });
    } catch (erro) {
        console.error("Erro ao responder rolagem:", erro);
    }
});

// Valida configuração mínima.
if (!process.env.DISCORD_TOKEN || !process.env.CLIENT_ID) {
    console.error("ERRO: defina DISCORD_TOKEN e CLIENT_ID no arquivo .env.");
    process.exit(1);
}

client.login(process.env.DISCORD_TOKEN);
