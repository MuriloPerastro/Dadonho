// Frases do Giro 1000 - Dadonho (velho bebado, nerd, sujo, caotico)
// Placeholders: {X} = resultado, {PLAYER} = quem girou, {PREV} = quem girou antes, {TEMPO} = tempo restante
// Tom: totalmente aleatorio (nao depende do numero). Formatacao Discord liberada.

const frasesNumericas = {
  "1":  "Caiu {X}. *o dado olhou pra tua cara e pediu aposentadoria por invalidez.*",
  "69": "Caiu {X}. heh. nice. *o velho da uma risadinha babada e quase cai da cadeira*",
  "100": "# CEM! CARALHO, CEM! *o Dadonho derruba a cachaça no teclado* EU TÔ VENDO CERTO? ...tô. porra.",
  "333": "Caiu {X}. metade capeta, metade incompetência. balanceado como tudo devia ser.",
  "404": "Caiu {X}. resultado não encontrado. igual tua dignidade. ||brincadeira... nem tanto||",
  "500": "Caiu {X}. *meio termo. morno. igual café de boteco esquecido no balcão.*",
  "666": "Caiu {X}. o capeta apareceu, olhou tua ficha e pediu reembolso.",
  "777": "Caiu {X}. JACKPOT DO BAR! *o Dadonho gira a camisa na cabeça* ...não tenho prêmio, some daqui.",
  "999": "Caiu {X}. bateu na trave e arrebentou o poste. quase lindo, quase.",
  "1000": "# MIL. PORRA. MIL. *o velho ajoelha no chão sujo do boteco* EU VI. EU VI ESSA MERDA. LENDÁRIO, CARALHO!"
};

// 35% - zoeira com o proprio Dadonho (o velho bebado nerd sujo)
const frasesSelf = [
  "HIC! *o Dadonho tropeça no próprio chinelo, bate a testa no balcão e cospe o palito* ...anota aí, caralho: caiu {X}. não pergunta como.",
  "*o velho limpa o óculos na camisa engordurada* porra, não enxergo nada... espera... **caiu {X}**. acho. se tiver errado a culpa é do astigmatismo e da cachaça.",
  "eu ia fazer um discurso épico estilo mestre de D&D, mas esqueci a campanha, o nome do NPC e meu próprio CEP. foda-se. {X}. *arrotão*",
  "tava aqui pensando num build de Elden Ring... aí lembrei que morri pro primeiro rato. igual minha vida. toma teu {X} e me deixa sofrer.",
  "HIC! derrubei cerveja no dado, no teclado e na minha alma. o dado nadou, bateu na bituca e caiu em {X}. científico pra caralho.",
  "> \"o dado é justo\" \n— eu, bêbado, mentindo igual sempre. caiu {X}.",
  "*Dadonho mexe no bolso, acha um d20, um isqueiro morto e um boleto de 2014* cadê o dado de mil lados... AH. caiu {X}. some da minha frente.",
  "calma aí que eu tô calculando... 2+2... *o velho conta nos dedos, erra, desiste* foda-se, a matemática é uma sugestão. deu {X}.",
  "eu sou tipo o Zoro de One Piece: perdido, bêbado e ainda assim perigoso. mentira, só perdido e bêbado. {X}.",
  "tava vendo JoJo em 144p na mente aqui... *POSE BIZARRA DO VELHO* ...puxei um músculo. valeu a pena? não. caiu {X}.",
  "MEU DEUS DO CÉU eu confundi o dado com o Rivotril de novo. *pausa* brincadeira. ...acho. resultado: {X}.",
  "hic... eu era pra ser mestre de RPG hoje, mas virei NPC bêbado de taverna de Skyrim. \"quer ouvir uma história?\" não. toma {X}.",
  "o dado caiu embaixo do balcão junto com minha dignidade. só achei o dado. {X}. a dignidade ficou.",
  "tava montando um cubo de Magic bêbado e percebi que misturei carta de Pokémon no meio. *genial*. enfim, caiu {X}, seu goblin.",
  "*o velho olha pro vazio por 8 segundos* ...esqueci o que eu tava fazendo. AH, O DADO. {X}. próximo.",
  "caralho, bati o mindinho na quina da mesa igual meme de Minecraft caindo na lava. AAAAAAAAA. ...caiu {X}. doeu mais em mim que em tu.",
  "eu tentei fazer o jutsu de invocação mas só invoquei azia. *arrotão* Naruto choraria por mim. {X}.",
  "meu joelho estalou em código Morse. traduzi: tá escrito \"para de beber\". mandei o joelho tomar no cu. {X}.",
  "sabe quando o Sans de Undertale te julga? meu fígado faz isso comigo todo dia. ele perdeu. caiu {X}.",
  "eu sou o Dark Souls dos bots: confuso, velho e todo mundo sofre. *YOU DIED* ...mentira, tu tirou {X}.",
  "tava explicando o meta de LoL pro gato do bar. o gato foi embora. até ele me respeita mais que vocês. {X}.",
  "HIC! fiz uma promessa: \"último gole\". era mentira. igual quando eu digo que esse dado é confiável. {X}.",
  "*Dadonho acorda assustado* QUE? QUEM? ONDE? ...ah, giro. porra. {X}. me deixa dormir no balcão.",
  "tentei dar um gole na cachaça e errei a boca. nível de coordenação: meu. nível do dado: {X}.",
  "eu já vi coisa mais organizada que minha vida num episódio de FNAF. pelo menos o Freddy tem turno. eu tenho {X} e ressaca.",
  "porra, confundi o canal do Discord com a ficha de Ordem Paranormal. sanidade? zero. resultado? {X}. segue o ritual.",
  "me chamam de velho sujo mas eu prefiro \"vintage hardcore\". *cheiro de cachaça e poeira* ...{X}.",
  "HIC! eu ia te xingar mas esqueci a palavra. lembrei de outra: ...não, esqueci também. toma {X}, desgraça.",
  "tava jogando Skyrim e levei flechada no joelho. de novo. na vida real foi a quina do balcão. em comum: dor e {X}.",
  "meu PC mental tá igual Cyberpunk no lançamento: bugado, feio e fumando. mas entregou o {X}.",
  "se beber não fosse solução, chamava refrigerante. filosofia de boteco nível Dio Brando: **inútil, porém dramática**. {X}.",
  "quase que eu rolo o dado no chão do bar... ia perder o dado, a alma e o pé. achei. {X}. *tosse seca*",
  "tô num estado físico parecido com o Griffith pós-Eclipse: acabado. emocionalmente também. número: {X}.",
  "eu vi o número, pisquei, vi outro, pisquei de novo... hic... vamos de {X} antes que eu mude de ideia.",
  "o mestre de RPG em mim queria narrar bonito. o bêbado em mim venceu. **{X}**. pronto. arte moderna.",
  "tentei invocar o Sukuna pra narrar essa porra mas ele pediu pra eu tomar banho primeiro. justo. {X}."
];

// 35% - zoeira direta com quem girou
const frasesPlayer = [
  "olha só a cara de {PLAYER} esperando um milagre... *o Dadonho cospe no chão* tomou {X}. acorda pra vida, desgraça.",
  "{PLAYER} girou com confiança de protagonista de anime. resultado de figurante que morre no flashback: {X}.",
  "parabéns {PLAYER}, tu conseguiu tirar {X}. nem o mestre de RPG mais sádico planejava uma humilhação tão natural.",
  "HIC! {PLAYER} chegou aqui todo pimpão e saiu com {X}. *risada de velho sujo* humbled. next.",
  "boa, {PLAYER}. {X}. se fosse teste de resistência à vergonha em Dark Souls, tu tava speedrunando.",
  "rapaz... {PLAYER} tirou {X}. eu já vi Goblin de D&D com mais futuro que essa jogada.",
  "{PLAYER} apertou o giro igual quem puxa ult no LoL 1v5. mesmo resultado: {X} e feedado na vergonha.",
  "escuta aqui, {PLAYER}: {X}. não é culpa do dado. é culpa do teu azar hereditário mesmo. *arrotão*",
  "MEU DEUS, {PLAYER}, {X}? até o Ash Ketchum ganha mais que tu e o moleque tem 10 anos há 30 temporadas.",
  "ó o {PLAYER} achando que hoje vai... *Dadonho olha o dado* ...não vai não. {X}. senta lá, campeão.",
  "{PLAYER}, teu resultado foi {X}. se isso fosse nota de Enem tu tava matriculado no curso de decepção avançada.",
  "tu gira igual o Naruto corre: com vontade, braços pra trás e zero noção do perigo. {X}, {PLAYER}.",
  "caralho {PLAYER}, {X}? eu já vi NPC de Skyrim com diálogo bugado tomar decisão melhor.",
  "*Dadonho aponta o dedo torto pra {PLAYER}* esse aí tem energia de quem abre baú mimico em D&D. tomou {X}.",
  "{PLAYER} tirou {X}. manda esse número pro Luffy que nem esticando a sorte ele te salva, porra.",
  "fala, {PLAYER}. {X}. bonito não foi, mas pelo menos foi humilhante. consistência é tudo.",
  "bah, {PLAYER}... {X}? mas que chinelagem. nem em servidor de Minecraft anárquico eu vi uma dessa, tchê.",
  "{PLAYER}, com {X} tu não passa nem da porta do Castelo do Bowser. nem com estrela. nem com save state.",
  "HIC! {PLAYER} rolou {X}. se fosse rolagem de carisma em D&D, o dragão pedia pra tu parar de falar.",
  "ô {PLAYER}, {X} hein. já vi clutch melhor em filme do Adam Sandler. e olha que lá o roteiro ajuda.",
  "{PLAYER}, {X}. teu destino te trata igual FromSoftware trata jogador novo: na porrada e sem tutorial.",
  "ei {PLAYER}... *Dadonho chega perto, bafo de cachaça* ...{X}. vai embora antes que piore. por favor.",
  "rapaz, {PLAYER} tirou {X}. se azar desse XP, tu já tava nível 999 igual Saitama de tanto apanhar.",
  "{PLAYER} fez pose de JoJo, gritou \"ORA ORA\" por dentro e caiu em {X}. patético. eu amei.",
  "tua sorte tá igual a sanidade em Ordem Paranormal, {PLAYER}: despencando e todo mundo vendo. {X}.",
  "{PLAYER}, {X}. isso aí foi um critical fail emocional. rola um d20 de terapia depois.",
  "óóó o artista {PLAYER} tirou {X}. coloca na conta do Kishimoto que ele adora um roteiro zoado.",
  "{PLAYER} chegou confiante tipo \"eu sou o protagonista\". tomou {X}. virou NPC de vila inicial.",
  "*o velho ri até tossir* AHAHAH— *COF COF* — {PLAYER} tirou {X}. caralho, que lixo. magnífico.",
  "{PLAYER}, {X}. se isso fosse shinobi de Konoha, era o que tropeça no próprio kunai na prova Chunin.",
  "não vou mentir não, {PLAYER}: {X} é feio. feio tipo dragão de PS1. feio histórico.",
  "HIC! {PLAYER}, tu tirou {X}. até o dado ficou com vergonha por tu. eu vi ele tremer.",
  "{PLAYER}, {X}. teu arco de redenção vai precisar de 3 temporadas, 2 fillers e um milagre do roteiro.",
  "senta aqui, {PLAYER}. respira. aceita. {X}. nem todo mundo nasceu pra ser main character. alguns vieram pra ser piada.",
  "conseguiu {X}, {PLAYER}. isso é tão triste que até o Geralt de The Witcher soltava um \"hmm\" decepcionado."
];

// 25% - zoa os dois (Dadonho + quem girou)
const frasesBoth = [
  "{PLAYER} tirou {X}. eu ia zoar, mas eu tô descalço num boteco discutindo com um dado. tamo junto no fundo do poço.",
  "olha nós dois, {PLAYER}: tu com {X} e eu com cirrose emocional. dupla de NPC de fundo de bar em RPG.",
  "{PLAYER} mandou {X} e eu mandei um arroto. dois desastres, uma só mesa. *timing perfeito, horrível*.",
  "HIC! {PLAYER} tirou {X}. eu ri tanto que quase caí da cadeira. cairia feio, mas pelo menos eu não tirei {X}. ...hoje.",
  "tu com {X}, {PLAYER}, e eu tentando lembrar meu nome. se isso fosse episódio de One Piece, era filler dos dois.",
  "eu e {PLAYER} somos tipo dupla de Dark Souls: tu toma {X} na cara e eu morro de velho no bonfire.",
  "{PLAYER} sacou {X}. eu saquei outro copo. no fim do dia quem tá perdendo mais neurônio sou eu. respeito.",
  "*Dadonho e {PLAYER} se encaram em silêncio* ...tu tirou {X}. eu tô bêbado. nenhum de nós devia ter direitos civis agora.",
  "caralho, {PLAYER}, {X}? a gente tá igual party de RPG sem healer: tu na bad e eu só atrapalhando.",
  "{PLAYER} tira {X}, eu bato palma com a mão errada. dois idiotas, um destino. poético pra caralho.",
  "eu queria te consolar, {PLAYER}, mas eu sou um velho fedendo cachaça narrando {X}. minha opinião vale menos que moeda de cobre.",
  "HIC! {PLAYER} com {X} e eu com soluço eterno. somos o pior arco de Jujutsu Kaisen já escrito.",
  "{PLAYER} rolou {X}. eu rolei do banco semana passada. a diferença é que o teu foi público. *solidariedade alcoólica*",
  "somos iguais, {PLAYER}: tu apostou no dado e tirou {X}, eu apostei no fígado e perdi também.",
  "olha, {PLAYER}, {X} é triste. mas triste mesmo é eu, 3 da manhã, discutindo lore de Digimon com uma mosca. tu ainda tem chance.",
  "tu tirou {X}, {PLAYER}. eu tirei uma azeitona do sapato. não sei quem tá pior nessa quest side.",
  "{PLAYER} fez {X} de dano na própria autoestima. eu fiz 0 de dano na sobriedade. empate técnico de fracasso.",
  "bah tchê, {PLAYER} meteu {X} e eu meti o dedo no copo achando que era cinzeiro. dois gaúcho em dia ruim, só que só eu sou gaúcho na alma.",
  "ô meu rei, {PLAYER}... *sotaque baiano carregado* esse {X} aí foi mais murcho que acarajé de ontem. mainha ia chorar.",
  "uai, {PLAYER}, trem doido esse {X}... *mineirinho calmo*... sô, eu já vi galinha com mais pontaria que ocê.",
  "mano, na moral, {PLAYER}... *paulista cansado* tirou {X}. é isso. a cidade te engoliu, irmão. aceita.",
  "mermão, {PLAYER}... *carioca* tu meteu {X} mó vacilação. o dado te deu caô, mlk. pica não foi.",
  "oxente, {PLAYER}... *cearense* tu tirou foi {X}, cabra. num dá nem pra defender não, visse?",
  "rapá, {PLAYER}, *pernambucano* esse {X} foi bronca. nem o frevo levanta isso aí, boy.",
  "véi... *goiano sofrido* {PLAYER} tirou {X}. que tristeza, bicho. vou até beber mais por você.",
  "carajo, {PLAYER}... *portunhol de boteco* este número {X} tá muy feio, hermano. pero yo também tô feio, então dale.",
  "Ih, pá, {PLAYER}... *português de Portugal* este {X} está uma barraca, caralho. até o bacalhau tem mais sorte, pá.",
  "mamma mia, {PLAYER}... *italiano de desenho* que desastre esse {X}! é-a vergonhoso, mas eu continuo bebendo, capisce?",
  "oh là là, {PLAYER}... *francês torto* {X}? c'est uma merda, mon ami. horreurr. bebe comigo.",
  "{PLAYER}, {X}. eu tentei te animar mas lembrei que meu melhor conselho de vida veio de loading screen de Skyrim.",
  "a cena: {PLAYER} tira {X}. eu aplaudo. derrubo a cerveja. a cerveja cai em cima do meu pé. todo mundo perde.",
  "eu e tu, {PLAYER}, tamo igual episódio filler de Naruto: ninguém pediu, ninguém entende, mas tá acontecendo. {X}.",
  "HIC! {PLAYER} tirou {X} e eu tô aqui torcendo por tu como se eu fosse alguém na vida. spoiler: não sou.",
  "parceria bonita: {PLAYER} com azar ({X}) e eu com bafo de dragão de Komodo. Dungeons & Dadonhos.",
  "{PLAYER} ficou triste com {X}? irmão, eu chorei vendo final de Undertale bêbado. a gente é fraco junto.",
  "tu tira {X}, eu esqueço teu nome na hora. {PLAYER}, né? foda-se, amanhã esqueço de novo. mal de família: o meu cérebro."
];

// 5% - EVENTO (por enquanto: zoar quem girou antes / ganchos raros)
// Quando nao houver PREV, cai em evento generico.
const frasesEventoZoarAnterior = [
  "EITA PORRA! {PLAYER} tirou {X}... mas caralho, ainda tá melhor que a vergonha que o **{PREV}** deixou aqui antes. lixo reconhece lixo. KAKAKAKAKA",
  "olha o {PLAYER} com {X}... ih, rapaz. tá feio, mas o **{PREV}** girou antes e conseguiu ser ainda mais patético. prêmio de merda em dobro hoje.",
  "HIC! {PLAYER} mandou {X}. ruim? ruim. mas pelo menos não foi o enterro que o **{PREV}** fez aqui. aquele ali cavou com a própria mão.",
  "*Dadonho olha pra {PLAYER}, olha pro histórico, cospe* {X}... tá podre, mas perto do **{PREV}** tu parece até protagonista de shonen.",
  "CARALHO {PLAYER}, {X} é zoado... mas o **{PREV}** abriu essa sessão tão mal que tu só tá surfando no lixo que ele deixou. herança maldita.",
  "não sei quem me decepciona mais: {PLAYER} com {X} ou o **{PREV}** que girou antes e parece que jogou o dado com o pé. KAKAKAKAKA",
  "ô {PLAYER}, {X} tá uma bosta sim. mas o **{PREV}** acabou de estabelecer o padrão de bosta premium. tu foi só o combo 2.",
  "bah, {PLAYER} tirou {X}... horrível. só não é pior que o desastre industrial do **{PREV}**. aquele ali foi DLC de vergonha."
];

const frasesEventoGeral = [
  "# AAAAAAAAAAAAAAAAAAAAAAAAAAAA\n# **TUM**\n*o Dadonho cai de um penhasco de {X} metros* ...ainda bem que tinha um cilindro comicamente parecido com uma pica pra amortecer. QUE PORRA DE FÍSICA É ESSA?",
  "*o velho puxa um dado de mil lados do bolso do casaco sujo*\n# QUE CARALHO, UM DADO DE MIL LADOS?\nquem foi o desgraçado que inventou isso? ...enfim. caiu {X}.",
  "EU SOU O PATO DONALD, QUACK QUACK *o Dadonho aparece só de camiseta, sapato e ódio no coração* ...perdi a calça no cassino. **{X}**. não fala nada.",
  "*abre um portal de Elden Ring no chão do boteco* \n> um goblin bêbado sai, olha pra {PLAYER}, balança a cabeça em silêncio e volta pro portal.\n...caiu {X}. até o goblin desistiu.",
  "HIC! *o Dadonho entra em modo **ULTRA INSTINCT** por 0.2 segundos* ...peidou. perdeu a transformação. resultado: {X}.",
  "*barulho de dado gigante rolando escada abaixo* tum... tum... TUM... TUMTUMTUM... *silêncio absoluto*\n...caiu {X}. o bar inteiro finge que não viu.",
  "||o dado tentou fugir|| mas o Dadonho agarrou ele no chão igual boss fight de Dark Souls fase 2. suado, bêbado, vitorioso. {X}.",
  "toca *Megalovania* no jukebox do boteco. {PLAYER} encarou o dado. o dado encarou de volta. *sudoku mental*.\n# {X}.",
  "*o velho enfia a mão no bolso e em vez do dado puxa um Tamagotchi morto de 1998* ...errado. tenta de novo. achou o dado. {X}.",
  "⚠️ **SISTEMA**: Dadonho.exe parou de responder (motivo: cachaça). *reiniciando*... pronto. cuspiu o número {X} e pediu mais uma."
];

const frasesCooldown = [
  "calma, putinha ansiosa. falta **{TEMPO}** pra tu girar de novo, porra. *o Dadonho vomita no canto* ...ignora isso.",
  "HIC! ô filho da puta apressado, segura a fome aí. ainda falta **{TEMPO}**. o dado tá dormindo, eu tô dormindo, vai te foder.",
  "tá com coceira no dedo, caralho? volta em **{TEMPO}**. *o velho abana a mão suja* xô, xô, viciado do caralho.",
  "opa opa opa, calma aí speedrunner de merda. cooldown de **{TEMPO}**. nem em speedrun de Minecraft tu rushava assim.",
  "o dado tá de ressaca junto comigo. volta em **{TEMPO}**, desgraça. *Dadonho soluça e abraça a garrafa*",
  "AÍ NÃO, PORRA. tu já girou. espera **{TEMPO}**. vai tomar uma água, tocar uma grama, ver um anime... sei lá, vive.",
  "*o velho te empurra com o pé* sai daqui, carente. **{TEMPO}** ainda. eu sou um dado, não tua mãe.",
  "nice try, filho da puta. mas não. faltam **{TEMPO}**. nem com Stand de JoJo tu pula esse cooldown."
];

module.exports = {
  frasesNumericas,
  frasesSelf,
  frasesPlayer,
  frasesBoth,
  frasesEventoZoarAnterior,
  frasesEventoGeral,
  frasesCooldown
};

