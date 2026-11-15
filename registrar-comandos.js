
const {
    REST,
    Routes
} = require("discord.js");

const fs = require("node:fs");
const path = require("node:path");

require("dotenv").config();

// Guarda os comandos que serão registrados.
const comandos = [];

// Caminho da pasta onde estão os comandos.
const pastaComandos = path.join(__dirname, "comandos");

// Lê todos os arquivos da pasta.
const arquivos = fs.readdirSync(pastaComandos)
    .filter(arquivo => arquivo.endsWith(".js"));

// Transforma cada comando em um formato aceito pelo Discord.
for (const arquivo of arquivos) {
    const caminho = path.join(pastaComandos, arquivo);
    const comando = require(caminho);

    comandos.push(comando.data.toJSON());
}

// Prepara a conexão com a API do Discord.
const rest = new REST({ version: "10" })
    .setToken(process.env.DISCORD_TOKEN);

// Envia os comandos para o Discord.
async function registrarComandos() {
    try {
        console.log("Registrando comandos...");

        await rest.put(
            Routes.applicationCommands(process.env.CLIENT_ID),
            { body: comandos }
        );

        console.log("Comandos registrados com sucesso!");
    } catch (erro) {
        console.error("Erro ao registrar comandos:", erro);
    }
}

registrarComandos();
