const { randomInt } = require("node:crypto");
const { COLECIONAVEIS } = require("./colecao");

// Eventos de colecionaveis (por giro do The 1000).
// - dados 1, 67 e 1000: garantidos quando o resultado cair neles
// - outros: chance rara por giro
function rolarEventoColecionavel(resultado) {
    const n = Number(resultado);
    if (n === 1 || n === 67 || n === 1000) {
        const porNumero = COLECIONAVEIS.find((c) => c.tipo === "numero" && c.numero === n);
        if (porNumero) return porNumero;
    }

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
    const x = "" + resultado + "";
    const p = nomeJogador || "você";

    switch (item.id) {
        case "dado1":
            return "*o Dadonho olha pro dado, olha pra " + p + ", olha pro dado de novo...*\n..." + x + ". **UM. PORRA.**\n*ele cospe no chão* parabéns, " + p + ". tu conseguiu o impossível: ser pior que eu sóbrio.";
        case "dado67":
            return "*o Dadonho olha pro dado, esfrega o olho sujo de cachaça*\n..." + x + ". **SESSENTA E SETE, PORRA.**\n*ele bate no balcão e ri igual coroa doente* isso aí é relíquia, " + p + ". guarda essa merda.";
        case "dado1000":
            return "# MIL. CARALHO. MIL!\n*o Dadonho derruba a cadeira, levanta os braços e chora cachaça*\n" + p + " tirou " + x + " NO THE 1000! LARGA O BOT E VAI JOGAR NA LOTERIA, DESGRAÇA!";
        case "pato":
            return "*QUACK QUACK QUACK* \nEU SOU O PATO DONALD, PORRA. *o Dadonho aparece só de camiseta, sapato e dignidade zero*\n...ah é, o giro. " + p + " tirou " + x + ". quack.";
        case "elegante":
            return "*o Dadonho ajeita uma gravata suja de cachaça*\n\nCavalheiro " + p + ", vossa senhoria tirou " + x + ".\nMeus parabéns... infelizmente não foi hoje que tirou 1000. Eu espero que tire na próxima, seu merda elegante.";
        case "pedro":
            return "*o Dadonho pisca e some a voz de bêbado por 2 segundos*\noxi... A NÃO, QUE MURILO ME COLOCOU AQUI. nossa, que filha da puta. ainda me fez parecer esse gordo desgraçado. tão zoando o cu dele, bicho? só pq sou indiano?\n\n...enfim. " + p + " tirou " + x + ".";
        case "dourado":
            return "*LUZ DOURADA ESTOURA NO BOTECO* \n# TÁ TUDO DOURADO, CARALHO\n*o Dadonho foi pintado de ouro igual troféu de boteco*\n" + p + " tirou " + x + " e desbloqueou ostentação pura.";
        default:
            return "*evento estranho* ... " + p + " tirou " + x + ".";
    }
}

module.exports = { rolarEventoColecionavel, fraseEventoColecionavel };
