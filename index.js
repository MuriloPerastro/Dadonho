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

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

// Guarda todos os comandos carregados.
const comandos = new Map();

// Encontra a pasta de comandos.
const pastaComandos = path.join(__dirname, "comandos");

// Lê os arquivos da pasta.
const arquivos = fs.readdirSync(pastaComandos)
    .filter(arquivo => arquivo.endsWith(".js"));

// Carrega cada comando.
for (const arquivo of arquivos) {
    const caminho = path.join(pastaComandos, arquivo);
    const comando = require(caminho);

    comandos.set(comando.data.name, comando);
}

// Quando o bot conectar.
client.once("ready", () => {
    console.log("--------------------------------");
    console.log("Dadonho está acordado!");
    console.log(`Logado como: ${client.user.tag}`);
    console.log("--------------------------------");
});

// Quando alguém utilizar um comando.
client.on("interactionCreate", async interaction => {

    if (!interaction.isChatInputCommand()) return;

    // Procura o comando utilizado.
    const comando = comandos.get(interaction.commandName);

    // Se não encontrar, encerra a execução.
    if (!comando) return;

    try {
        await comando.execute(interaction);
    } catch (erro) {
        console.error("Erro ao executar comando:", erro);

        if (interaction.replied || interaction.deferred) {
            await interaction.followUp({
                content: "Ocorreu um erro ao executar esse comando.",
                ephemeral: true
            });
        } else {
            await interaction.reply({
                content: "Ocorreu um erro ao executar esse comando.",
                ephemeral: true
            });
        }
    }
});

// Verifica as configurações.
if (!process.env.DISCORD_TOKEN || !process.env.CLIENT_ID) {
    console.error("ERRO: Confira o arquivo .env.");
    process.exit(1);
}
// Detecta expressões de dados enviadas nos servidores.
client.on("messageCreate", async message => {

    // Ignora mensagens enviadas por outros bots.
    if (message.author.bot) return;

    // Obtém o texto enviado.
    const expressao = message.content.trim();

    // Interpreta a expressão.
    const resultado = interpretarExpressao(expressao);

    // Ignora mensagens que não são expressões válidas.
    if (!resultado.sucesso) return;

    // Responde com o resultado.
    await message.reply(resultado.mensagem);
});
// Conecta o bot.
client.login(process.env.DISCORD_TOKEN);
