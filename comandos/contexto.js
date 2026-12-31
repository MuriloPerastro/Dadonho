const path = require("node:path");
const { SlashCommandBuilder } = require("discord.js");

const IMAGEM_CO = path.join(__dirname, "..", "assets", "co.jpg");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("contexto")
        .setDescription("Manda a imagem co.jpg marcando a pessoa escolhida.")
        .addUserOption((option) =>
            option
                .setName("pessoa")
                .setDescription("Pessoa que o Dadonho vai marcar na resposta.")
                .setRequired(true)
        ),

    async execute(interaction) {
        const pessoa = interaction.options.getUser("pessoa", true);

        await interaction.reply({
            content: `<@${pessoa.id}>`,
            files: [IMAGEM_CO],
            allowedMentions: { users: [pessoa.id] }
        });
    }
};
