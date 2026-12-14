const {
    interpretarExpressao
} = require("./utils/parser/interpretador");
const {
    Client,
    GatewayIntentBits
} = require("discord.js");

const fs = require("node:fs");
const path = require("node:path");

require("dotenv").config();

const { obterCanal } = require("./utils/configuracoes");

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
const arquivos = fs.readdirSync(pastaComandos)
    .filter(arquivo => arquivo.endsWith(".js"));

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

// Interpreta expressões de dados enviadas como mensagem.
client.on("messageCreate", async message => {
    if (message.author.bot) return;
    if (!message.guild) return;

    // Responde rolagens apenas no canal configurado do servidor.
    const canalConfigurado = obterCanal(message.guild.id);
    if (canalConfigurado && message.channelId !== canalConfigurado) return;
    if (!canalConfigurado) return;

    const expressao = message.content.trim();
    if (!expressao) return;

    const resultado = interpretarExpressao(expressao);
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
