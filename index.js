const { interpretarExpressao } = require("./utils/parser/interpretador");
const { Client, GatewayIntentBits } = require("discord.js");
const fs = require("node:fs");
const path = require("node:path");

require("dotenv").config();

const { obterCanal } = require("./utils/configuracoes");
const { executarGiro } = require("./utils/giro");

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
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

client.once("ready", () => {
    console.log("--------------------------------");
    console.log("Dadonho está acordado!");
    console.log(`Logado como: ${client.user.tag}`);
    console.log(`Comandos carregados: ${comandos.size}`);
    console.log("--------------------------------");
});

// Trata slash commands.
client.on("interactionCreate", async interaction => {
    if (!interaction.isChatInputCommand()) return;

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
        .replace(/[!?.,"'`~]/g, "")
        .replace(/\s+/g, " ")
        .trim();

    return (
        t === "girar" ||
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

    const texto = normalizarConteudo(message);
    if (!texto) return;

    const canalConfigurado = obterCanal(message.guild.id);
    const noCanalDoJogo = canalConfigurado && message.channelId === canalConfigurado;

    // Jogo 1000 (girar): somente no canal configurado.
    if (ehGatilhoGirar(texto)) {
        if (!noCanalDoJogo) return;
        try {
            await executarGiro({
                guildId: message.guild.id,
                channelId: message.channelId,
                user: message.author,
                member: message.member,
                responderEphemeral: (content) => message.reply({ content, allowedMentions: { parse: [] } }),
                responder: (content, opts = {}) => message.reply({ content, ...opts }),
                responderFollowUp: (payload) => message.channel.send(payload)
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
        for (const expr of inline.slice(0, 5)) {
            const r = interpretarExpressao(expr);
            if (r.sucesso) respostas.push(r.mensagem);
        }
        if (respostas.length > 0) {
            try {
                await message.reply(respostas.join("\n\n"));
            } catch (erro) {
                console.error("Erro ao responder rolagem inline:", erro);
            }
        }
        return;
    }

    // Rolagem direta: "d20", "1d20+5 to hit", "2#1d20+4+2+23"
    // Também aceita prefixo "r" para matemática/rolagem (ex: r434-34, r 1d20+5)
    const pareceMathR = /^r\s*[-+(\d]/i.test(texto);
    const pareceRolagem = /^(\d+\s*#\s*)?(\d*)d(\d+|f)\b/i.test(texto) || pareceMathR;
    if (!pareceRolagem) return;

    const expr = pareceMathR ? texto.replace(/^r\s*/i, "").trim() : texto;
    const resultado = interpretarExpressao(expr);
    if (!resultado.sucesso) return;

    try {
        await message.reply(resultado.mensagem);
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



