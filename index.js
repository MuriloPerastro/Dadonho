
// Importa as ferramentas necessárias da biblioteca discord.js.
const {
    Client,
    GatewayIntentBits
} = require("discord.js");

// Carrega as variáveis que estão dentro do arquivo .env.
require("dotenv").config();

// Cria o cliente, que representa nosso bot no Discord.
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds
    ]
});

// Evento executado quando o bot consegue se conectar.
client.once("ready", () => {
    console.log("--------------------------------");
    console.log("Dadonho está acordado!");
    console.log(`Logado como: ${client.user.tag}`);
    console.log("--------------------------------");
});

// Verifica se existe um token configurado.
if (!process.env.DISCORD_TOKEN) {
    console.error("ERRO: DISCORD_TOKEN não foi encontrado no arquivo .env.");
    process.exit(1);
}

// Faz o login do bot no Discord.
client.login(process.env.DISCORD_TOKEN);
