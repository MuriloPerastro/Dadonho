const { randomInt } = require("node:crypto");
const { COLECIONAVEIS } = require("./colecao");

// Eventos de colecionaveis (por giro).
// - dado67: garantido quando resultado == 67
// - outros: chance rara por giro (independente do resultado)
function rolarEventoColecionavel(resultado) {
    if (Number(resultado) === 67) {
        const item = COLECIONAVEIS.find((c) => c.id === "dado67");
        return item || null;
    }

    // ordem importa pouco; avaliamos por chance individual
    for (const item of COLECIONAVEIS) {
        if (item.tipo !== "evento") continue;
        const chance = Number(item.chance) || 0;
        if (chance <= 0) continue;
        // rolagem em milhoes para suportar 0.1%
        const roll = randomInt(0, 1000000) / 1000000;
        if (roll < chance) return item;
    }

    return null;
}

function fraseEventoColecionavel(item, { nomeJogador, resultado }) {
    const x = "`" + resultado + "`";
    const p = nomeJogador || "voce";

    switch (item.id) {
        case "dado67":
            return "*o Dadonho olha pro dado, esfrega o olho sujo de cachaça*\n..." + x + ". **SESSENTA E SETE, PORRA.**\n*ele bate no balcão e ri igual coroa doente* isso aí é relíquia, " + p + ". guarda essa merda.";
        case "pato":
            return "*QUACK QUACK QUACK* \nEU SOU O PATO DONALD, PORRA. *o Dadonho aparece só de camiseta, sapato e dignidade zero*\n...ah é, o giro. " + p + " tirou " + x + ". quack.";
        case "elegante":
            return "*o Dadonho ajeita uma gravata suja de cachaça*\n\nCavalheiro " + p + ", vossa senhoria tirou " + x + ".\nMeus parabéns... infelizmente não foi hoje que tirou 1000. Eu espero que tire na próxima, seu merda elegante.";
        case "pedro":
            return "*o Dadonho pisca e some a voz de bêbado por 2 segundos*\noxi... A NÃO, QUE MURILO ME COLOCOU AQUI. nossa, que filha da puta. ainda me fez parecer esse gordo desgraçado. tão zoando o cu dele, bicho? só pq sou indiano?\n\n...enfim. " + p + " tirou " + x + ".";
        case "artec":
            return "*o velho limpa uma lágrima de cachaça*\ncê sabia que eu tenho um filho? nome dele é **Artec**. meu garotão... orgulho do velho bêbado aqui.\n\nenfim, " + p + " tirou " + x + ". bonito isso.";
        case "dourado":
            return "*LUZ DOURADA ESTOURA NO BOTECO* \n# TÁ TUDO DOURADO, CARALHO\n*o Dadonho foi pintado de ouro igual troféu de boteco*\n" + p + " tirou " + x + " e desbloqueou ostentação pura.";
        default:
            return "*evento estranho* ... " + p + " tirou " + x + ".";
    }
}

module.exports = { rolarEventoColecionavel, fraseEventoColecionavel };
