const {
    REST,
    Routes
} = require("discord.js");

const fs = require("node:fs");
const path = require("node:path");

require("dotenv").config();

// Coleta os comandos da pasta /comandos.
const comandos = [];
const pastaComandos = path.join(__dirname, "comandos");
const arquivos = fs.readdirSync(pastaComandos)
    .filter(arquivo => arquivo.endsWith(".js"));

for (const arquivo of arquivos) {
    const caminho = path.join(pastaComandos, arquivo);
    const comando = require(caminho);

    if (!comando?.data?.toJSON) {
        console.warn(`[aviso] Comando ignorado em ${arquivo}: formato inválido.`);
        continue;
    }

    comandos.push(comando.data.toJSON());
}

const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_TOKEN);

async function registrarComandos() {
    if (!process.env.DISCORD_TOKEN || !process.env.CLIENT_ID) {
        console.error("ERRO: defina DISCORD_TOKEN e CLIENT_ID no arquivo .env.");
        process.exit(1);
    }

    try {
        console.log(`Registrando ${comandos.length} comandos...`);

        await rest.put(
            Routes.applicationCommands(process.env.CLIENT_ID),
            { body: comandos }
        );

        console.log("Comandos registrados com sucesso!");
    } catch (erro) {
        console.error("Erro ao registrar comandos:", erro);
        process.exit(1);
    }
}

registrarComandos();
