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

const frasesCooldownAntigas = [
  "calma, {PLAYER}, seu ansioso do caralho. falta **{TEMPO}** pra tu girar de novo, porra. *o Dadonho vomita no canto* ...ignora isso.",
  "HIC! ô {PLAYER}, filho da puta apressado, segura a fome aí. ainda falta **{TEMPO}**. o dado tá dormindo, eu tô dormindo, vai te foder.",
  "tá com coceira no dedo, {PLAYER}? volta em **{TEMPO}**. *o velho abana a mão suja* xô, xô, viciado do caralho.",
  "opa opa opa, {PLAYER}, calma aí speedrunner de merda. cooldown de **{TEMPO}**. nem em speedrun de Minecraft tu rushava assim.",
  "o dado tá de ressaca junto comigo, {PLAYER}. volta em **{TEMPO}**, desgraça. *Dadonho soluça e abraça a garrafa*",
  "AÍ NÃO, PORRA, {PLAYER}. tu já girou. espera **{TEMPO}**. vai tomar uma água, tocar uma grama, ver um anime... sei lá, vive.",
  "*o velho te empurra com o pé* sai daqui, {PLAYER}, carente. **{TEMPO}** ainda. eu sou um dado, não tua mãe.",
  "nice try, {PLAYER}, filho da puta. mas não. faltam **{TEMPO}**. nem com Stand de JoJo tu pula esse cooldown.",

  // Mais 50, variando gritaria, demora, nome do jogador, dono/autoridade e "precoce".
  "# CALMA, PORRA! AINDA FALTAM **{TEMPO}**, {PLAYER}! TÁ ACHANDO QUE O DADO É MOTOR DE APOSTA, SEU PRECOCE DO CARALHO?",
  "**{PLAYER}**, SEU APRESSADINHO DE MERDA! **{TEMPO}**! O {DONO} TÁ VENDO ISSO E RINDO DA TUA CARA. SENTA!",
  "*o Dadonho demora, cochila no balcão, acorda com um susto* ...QUE? QUEM? AH, {PLAYER}. NÃO. **{TEMPO}** AINDA. VAI TOMAR UM SUCO, PRECOCE.",
  "Ô {DONO}, CHAMA O {AUTORIDADE} AQUI! O {PLAYER} TÁ COM FOME DE DADO E AINDA FALTAM **{TEMPO}**. QUE VERGONHA, PORRA.",
  "HIC! *grita do fundo do boteco* **{PLAYER} QUER GIRAR ANTES DA HORA, GENTE!** FALTAM **{TEMPO}**! OLHA A CARA DE PRECOCE DO DESGRAÇADO!",
  "**{TEMPO}**, {PLAYER}. **{TEMPO}**. EU FALEI DEVAGAR PRA TU ENTENDER, SEU PRECOCE SURDO DO CARALHO?",
  "*som de modem discado* ...prrrim... ...prrrim... **{PLAYER}**, teu giro ainda não carregou. Volta em **{TEMPO}**. Internet do bar é uma bosta.",
  "{PLAYER}, o {AUTORIDADE} mandou avisar: \"para de ser precoce, porra\". **{TEMPO}** e nem um segundo menos.",
  "# {PLAYER}, SEU PRECOCE! **{TEMPO}**! EU TÔ BÊBADO, MAS NÃO TÔ TÃO BÊBADO PRA ESQUECER QUE TU JÁ GIROU!",
  "calma aí, {PLAYER}. **{TEMPO}**. *o Dadonho te olha de cima a baixo* ansiedade desse tamanho e nem pra esperar o cooldown. patético.",
  "**{PLAYER}**, o {DONO} tá te chamando no privado pra falar que tu é um apressadinho do caralho. **{TEMPO}**.",
  "*o velho some por 10 minutos* ...voltei. esqueci que tu tava aqui, {PLAYER}. **{TEMPO}** ainda, seu precoce.",
  "Ó O PRECOCE DO {PLAYER} QUERENDO GIRAR DE NOVO! **{TEMPO}**! CHAMA O {AUTORIDADE} PRA VER ESSA VERGONHA!",
  "**{PLAYER}**, nem o {DONO} gira duas vezes por dia. **{TEMPO}**. Tu não é especial, seu bosta.",
  "*Dadonho demora uma eternidade, volta com a garrafa na mão* ...tu ainda aqui, {PLAYER}? **{TEMPO}**. VAI FAZER ALGO DA VIDA.",
  "HIC! **{PLAYER}**, SEU PRECOCE! AINDA FALTAM **{TEMPO}**! EU JÁ VI FILHOTE DE POMBO COM MAIS PACIÊNCIA!",
  "{PLAYER}, o {AUTORIDADE} falou que se tu tentar girar de novo antes de **{TEMPO}** ele te rebaixa de cargo. E olha que ele nem sabe o que tá fazendo.",
  "**{TEMPO}**, {PLAYER}! **{TEMPO}**! TÁ SURDO? EU NÃO VOU REPETIR. ...tá bom, repito: **{TEMPO}**.",
  "*o Dadonho te responde 3 horas depois* ...ah, era tu, {PLAYER}? **{TEMPO}** ainda. desculpa a demora, tava morto.",
  "CHAMA O {DONO} E O {AUTORIDADE} PRA VER O {PLAYER} SENDO PRECOCE! **{TEMPO}**! QUE FEIO, CARALHO!",
  "{PLAYER}, teu relógio tá quebrado? **{TEMPO}** ainda, seu precoce. Vai ver se eu tô na esquina.",
  "**{PLAYER}**, O DADO TÁ DORMINDO! **{TEMPO}**! NÃO ACORDA O DADO, SEU APPRESSADO DO CARALHO!",
  "*o velho demora, resmunga, derruba uma cadeira* ...**{TEMPO}**, {PLAYER}. E antes que pergunte: sim, eu tô te achando um precoce de merda.",
  "{PLAYER}, o {DONO} já sabe que tu é ansioso. O {AUTORIDADE} também. O servidor inteiro sabe. **{TEMPO}**, seu precoce.",
  "# **{PLAYER}**, SEU PRECOCE! **{TEMPO}**! NEM O DADO AGUENTA ESSA FOME DE GIRO!",
  "*Dadonho demora pra responder, olha o teto, conta moscas* ...**{TEMPO}**. É isso, {PLAYER}. Fim do comunicado.",
  "{PLAYER}, o {AUTORIDADE} mandou um recado: \"se esse precoce tentar girar de novo, chama o {DONO}\". **{TEMPO}**.",
  "HIC! **{PLAYER}**, TU É O PRECOCE MAIS PRECOCE QUE JÁ PASSOU POR AQUI! **{TEMPO}**! ORGULHO DE BOTECO!",
  "**{TEMPO}**, {PLAYER}. *o Dadonho te dá um tapa na testa* ACORDA, SEU APPRESSADINHO. O DADO NÃO É TUA MÃE.",
  "Ô {DONO}, o {PLAYER} tá achando que o giro é buffet livre! **{TEMPO}** ainda, e o {AUTORIDADE} tá rindo.",
  "*o Dadonho responde com voz de quem acabou de acordar* ...{PLAYER}... **{TEMPO}**... para de ser precoce... *volta a dormir*",
  "{PLAYER}, SEU PRECOCE DO CARALHO, **{TEMPO}**! EU JÁ TE EXPLIQUEI ISSO UMA VEZ. TU TEM MEMÓRIA DE PEIXE?",
  "**{PLAYER}** tentou girar antes da hora. O {DONO} viu. O {AUTORIDADE} viu. Até o cachorro do bar viu. **{TEMPO}**, seu bosta.",
  "# CALMA, {PLAYER}! **{TEMPO}**! TÁ PARECENDO JOGADOR DE LOL QUE DÁ FLASH PRA MORRER MAIS RÁPIDO!",
  "*o velho demora, abre o armário, fecha, esquece por que abriu* ...ah, {PLAYER}. **{TEMPO}**. Ainda. Precoce.",
  "{PLAYER}, o {AUTORIDADE} falou que teu apelido agora é \"Precoce\". **{TEMPO}** pra tu pensar no que fez.",
  "**{TEMPO}**, {PLAYER}, SEU PRECOCE! **{TEMPO}**! E NÃO ADIANTA CHORAR PRO {DONO}, ELE TÁ DO MEU LADO RINDO!",
  "HIC! {PLAYER}, tu já girou hoje? ENTÃO POR QUE TÁ AQUI, SEU APPRESSADO? **{TEMPO}**. SOME.",
  "*Dadonho te responde depois de 5 minutos de silêncio* ...desculpa, {PLAYER}, tava pensando na vida. **{TEMPO}** ainda. Precoce do caralho.",
  "{PLAYER}, o {DONO} pediu pra eu te dizer que ele tem vergonha de ti. O {AUTORIDADE} concordou. **{TEMPO}**.",
  "**{PLAYER}**, SEU PRECOCE! **{TEMPO}**! EU NÃO SOU MÁQUINA DE GIRO, PORRA! ...tá, eu sou, mas ainda não.",
  "CHAMA O {AUTORIDADE}! O {PLAYER} TÁ TENDO UM SURTO DE ANSIEDADE! **{TEMPO}**! ISSO NÃO É NORMAL, NEM PRA BÊBADO!",
  "{PLAYER}, **{TEMPO}**. *o Dadonho demora, se coça, olha pro nada* ...é isso. Precoce.",
  "# **{PLAYER}**, SEU APPRESSADINHO DE MERDA! **{TEMPO}**! O {DONO} TÁ VENDO E NÃO VAI TE DEFENDER!",
  "*o velho demora tanto que esquece a frase* ...{PLAYER}... **{TEMPO}**... precoce... *arrotão*",
  "{PLAYER}, o {AUTORIDADE} mandou um áudio de 4 minutos só rindo de tu. **{TEMPO}**, seu precoce.",
  "**{TEMPO}**, {PLAYER}! NEM O {DONO} TE AGUENTA MAIS! VAI TOMAR UM BANHO, APPRESSADO!",
  "*Dadonho demora, volta com um sanduíche* ...{PLAYER}, tu ainda tá aí? **{TEMPO}**. Come um lanche e relaxa, precoce.",
  "Ô {PLAYER}, SEU PRECOCE, **{TEMPO}**! EU JÁ VI CRIANÇA DE 5 ANOS COM MAIS AUTOCONTROLE!",
  "**{PLAYER}**, O {DONO} E O {AUTORIDADE} MANDARAM UM RECADO: \"**{TEMPO}** E PARA DE SER PRECOCE, CARALHO\"."
];

// ---------------------------------------------------------------------------
// +100 frases novas de cooldown (total: 158 com as anteriores)
// Placeholders extras:
//   {PREV}        = nome de quem girou antes
//   {PREV_MENCAO} = menção (<@id>) de quem girou antes
//   {TEMPO_PREV}  = tempo restante de quem girou antes
// ---------------------------------------------------------------------------

// 60 frases gerais novas
const frasesCooldownNovasGerais = [
  "CALMA AÍ, {PLAYER}, SEU APURADO DO CARALHO! AINDA FALTAM **{TEMPO}**! O DADO NÃO É LOTERIA, É UM VELHO BÊBADO COM DIGNIDADE DUVIDOSA.",
  "**{TEMPO}**, {PLAYER}! JÁ VI CRIANÇA ESPERANDO PRESENTE DE NATAL COM MENOS ANSIEDADE QUE TU, SEU PRECOCE.",
  "*Dadonho demora, coça a barba, olha pro teto* ...{PLAYER}, teu giro ainda não liberou. **{TEMPO}**. Vai assistir um anime, sei lá.",
  "Ó {DONO}, o {PLAYER} tá me apertando aqui de novo! **{TEMPO}** pra ele girar, e eu já tô com a paciência no fim!",
  "**{PLAYER}**, o {AUTORIDADE} mandou dizer que apressado come cru. **{TEMPO}** e para de encher o saco.",
  "HIC! *bate o copo na mesa* {PLAYER}, **{TEMPO}**! Eu tô bêbado, não surdo, e tu tá sendo um pé no saco do caralho!",
  "TÁ QUERENDO GIRAR DE NOVO, {PLAYER}? **{TEMPO}**! VAI TOMAR UM SUCO E RELAXA, SEU PRECOCE.",
  "*o velho acorda com um susto* QUE HORAS SÃO? ...{PLAYER}? **{TEMPO}** AINDA! Volta pro teu quarto, moleque.",
  "AÍ NÃO, {PLAYER}. **{TEMPO}**. O dado tá de folga, eu tô de ressaca e tu tá de graça me enchendo o saco.",
  "**{TEMPO}**, {PLAYER}! E NÃO ADIANTA FAZER CARA DE CACHORRO MORTO PRA CIMA DO {DONO}, ELE TAMBÉM TÁ RINDO DE TU.",
  "{PLAYER}, SEU APPRESSADINHO, **{TEMPO}**! EU JÁ DEMOREI PRA APRENDER A ANDAR E TU NÃO APRENDE A ESPERAR.",
  "*Dadonho abre a geladeira, pega uma cerveja, lembra que é um bot* ...{PLAYER}, **{TEMPO}**. Volta depois, porra.",
  "Ô {AUTORIDADE}, VEM VER O {PLAYER} QUERENDO GIRAR COM **{TEMPO}** DE COOLDOWN! ISSO É FALTA DE TERAPIA OU DE DADO?",
  "**{PLAYER}**, SEU PRECOCE DO CARALHO! **{TEMPO}**! O {DONO} TÁ OCUPADO E EU TÔ BÊBADO, VOLTA DEPOIS.",
  "CALMA, {PLAYER}. **{TEMPO}**. VAI LER UM LIVRO, JOGAR UM RPG, CONVERSAR COM ALGUÉM... QUALQUER COISA QUE NÃO SEJA ME IMPORTUNAR.",
  "*o Dadonho te olha com nojo* {PLAYER}, falta **{TEMPO}** e tu já tá aqui de novo? Nem pombo é tão insistente, porra.",
  "**{TEMPO}**, {PLAYER}. *o velho vira a garrafa de cachaça* VAI BEBER UMA ÁGUA, SEU APPRESSADO.",
  "HIC! O dado tá dormindo, {PLAYER}. **{TEMPO}**. E antes que pergunte: não, tu não pode acordar ele no chute.",
  "{PLAYER}, O {DONO} E O {AUTORIDADE} JÁ SABEM QUE TU É O PRECOCE DO SERVIDOR. **{TEMPO}**! PARA DE ME ENCHER.",
  "**{TEMPO}** PRA TU GIRAR, {PLAYER}. NÃO É SUGESTÃO, É LEI DO BOTECO. E QUEM MANDA NO BOTECO É O {DONO}.",
  "TÁ COM FOME DE DADO, {PLAYER}? AZAR. **{TEMPO}**. VAI ROER UM OSSO, SEU CARENTE.",
  "*barulho de copo quebrando* OPA, FOI MAL. {PLAYER}, **{TEMPO}** AINDA. E NÃO FOI EU QUE QUEBREI, FOI TUA ANSIEDADE.",
  "{PLAYER}, TU NÃO É O PROTAGONISTA, PORRA. **{TEMPO}**. ESPERA NA FILA COMO TODO MUNDO.",
  "**{TEMPO}**, SEU PRECOCE! *o Dadonho pega no sono* ...zzz... {PLAYER}, CADÊ O DADO? ...ah, **{TEMPO}**. Volta depois.",
  "Ô {PLAYER}, **{TEMPO}**! EU JÁ VI FILA DE BANHEIRO DE SHOW ANDAR MAIS RÁPIDO QUE ESSA TUA PACIÊNCIA.",
  "**{PLAYER}**, SE TU CONTINUAR ME CHAMANDO VOU CHAMAR O {AUTORIDADE} PRA TE DAR UM PUXÃO DE ORELHA. **{TEMPO}**!",
  "*Dadonho te serve um copo invisível* ...{PLAYER}, **{TEMPO}**. Bebe essa ilusão e espera.",
  "HIC! {PLAYER}, **{TEMPO}**! O DADO TÁ NA CADEIA E TU TÁ ME ENCHENDO O SACO. VAI VER SE EU TÔ NA ESQUINA.",
  "**{PLAYER}** tentou girar no cooldown. O {DONO} suspirou. O {AUTORIDADE} revirou os olhos. **{TEMPO}**.",
  "CALMA, {PLAYER}, **{TEMPO}**. NEM O {DONO} GIRA QUANDO QUER, IMAGINA TU.",
  "*o velho cospe no chão* {PLAYER}, **{TEMPO}**. E OLHA, ESSE DADO É TÃO CONFIÁVEL QUANTO PROMESSA DE POLÍTICO.",
  "**{TEMPO}**, {PLAYER}! TÁ PENSANDO QUE É BUFFET? AQUI É BOTECO, SEU APPRESSADO.",
  "SEU {PLAYER}, **{TEMPO}**. *Dadonho bebe a última gota da cerveja* ACABOU A CERVEJA E ACABOU A TUA VEZ POR HOJE.",
  "Ó O {PLAYER} DE NOVO! **{TEMPO}**, MANO! VAI VER UM EPISÓDIO DE NARUTO E PARA DE SER PRECOCE.",
  "**{TEMPO}**, {PLAYER}. *o velho suspira* EU SÓ QUERIA DORMIR NO BALCÃO, MAS TU NÃO DEIXA.",
  "{PLAYER}, O DADO TÁ DE RESSACA. **{TEMPO}**. VOLTA QUANDO ELE PARAR DE VOMITAR.",
  "**{PLAYER}**, SEU APPRESSADO DO CARALHO, **{TEMPO}**! O {AUTORIDADE} TÁ RINDO DE TU, SABIA?",
  "TÁ BÊBADO OU O QUÊ, {PLAYER}? **{TEMPO}**! EU SOU O BÊBADO AQUI, RESPEITA O MEU CARGO.",
  "**{TEMPO}**, {PLAYER}. NÃO, NÃO VOU FALAR MAIS NADA. ...TÁ, VOU: PARA DE SER PRECOCE.",
  "HIC! {PLAYER}, **{TEMPO}**! EU VOU COMEÇAR A COBRAR PEDÁGIO DE TANTA VEZ QUE TU APARECE.",
  "*Dadonho vira o teclado procurando o dado* ...{PLAYER}, **{TEMPO}**. O dado tá escondido de ti. E de mim também, porra.",
  "**{PLAYER}**, O {DONO} MANDOU UM RECADO: \"**{TEMPO}** E VAI PESCAR\". O {AUTORIDADE} CONCORDOU.",
  "{PLAYER}, **{TEMPO}**! VAI TOMAR UM SUCO, COMER UM PASTEL, VER O PÔR DO SOL... MAS PARA DE ME CHAMAR.",
  "**{TEMPO}**, {PLAYER}, SEU PRECOCE! *o velho te aponta o dedo sujo* EU JÁ VI TARTARUGA MAIS LIGEIRA QUE TU.",
  "CALMA, {PLAYER}, **{TEMPO}**. TÁ TUDO BEM SER ANSIOSO, MAS TAMBÉM TÁ TUDO BEM SER MENOS CHATO.",
  "**{PLAYER}**, **{TEMPO}**! O DADO FALOU QUE NÃO QUER TE VER TÃO CEDO ASSIM.",
  "Ô {PLAYER}, **{TEMPO}**! *Dadonho coça a barriga e boceja* VOLTA DEPOIS QUE EU ACORDAR... em 24h.",
  "**{PLAYER}**, SEU BOSTA, **{TEMPO}**! NEM O {DONO} TE AGUENTA MAIS, E OLHA QUE ELE TE CONVIDOU PRO SERVIDOR.",
  "HIC! *o velho levanta a garrafa* UM BRINDE AO {PLAYER}, QUE NÃO SABE ESPERAR **{TEMPO}**!",
  "**{TEMPO}**, {PLAYER}. O {AUTORIDADE} DISSE QUE QUEM TEM PRESSA COME CRU. EU DISSE QUE QUEM TEM PRESSA É CHATO. CONCORDO COM ELE.",
  "{PLAYER}, TEU GIRO AINDA TÁ NO FORNO. **{TEMPO}**. NÃO ABRE O FORNO, SEU APPRESSADO.",
  "**{PLAYER}**, EU TÔ BÊBADO, NÃO CEGO! **{TEMPO}**! PARA DE APERTAR O BOTÃO.",
  "**{TEMPO}**, SEU PRECOCE! *Dadonho vomita no mato* ...ai. Volta depois, {PLAYER}.",
  "Ô {DONO}, TIRA ESSE {PLAYER} DE PERTO DE MIM! **{TEMPO}** AINDA! O {AUTORIDADE} TÁ DE TESTEMUNHA!",
  "{PLAYER}, **{TEMPO}**. E NÃO ME VEM COM ESSA CARA DE QUEM NÃO FEZ NADA. TU TENTOU GIRAR, SEU PRECOCE.",
  "**{PLAYER}**, SEU CHATO DO CARALHO, **{TEMPO}**! VAI FAZER UMA TERAPIA, JOGAR UM XADREZ, SEI LÁ.",
  "HIC! *Dadonho cai da cadeira* ...{PLAYER}, **{TEMPO}**! NEM CAÍDO EU ESQUECI QUE TU TÁ DE CASTIGO.",
  "**{TEMPO}**, {PLAYER}. *o velho te olha sério* EU NÃO TÔ BRAVO, SÓ TÔ DECEPCIONADO. E BÊBADO. MAS PRINCIPALMENTE DECEPCIONADO.",
  "**{PLAYER}**, O {AUTORIDADE} FALOU QUE TEU NOME TÁ ANOTADO NO LIVRO DOS PRECOCES. **{TEMPO}**!",
  "CALMA, {PLAYER}. **{TEMPO}**! TÁ QUERENDO QUE EU CHAME O {DONO}? PORQUE ELE TÁ DO MEU LADO E TAMBÉM TÁ CANSADO."
];

// 25 frases novas envolvendo quem girou antes (só entram quando {PREV} ainda está em cooldown)
const frasesCooldownNovasPrevio = [
  "po {PLAYER}, tu e o {PREV_MENCAO} não para quieto né, toma no cu, se fode os dois, deixa eu em paz porra. falta **{TEMPO}** pro {PLAYER} e **{TEMPO_PREV}** pro {PREV}, e acabou o tempo da minha paciência.",
  "**{PLAYER}** e **{PREV_MENCAO}** de novo? PORRA, OS DOIS TÃO DE CASTIGO! **{TEMPO}** pro {PLAYER}, **{TEMPO_PREV}** pro {PREV}. VÃO SE FODER JUNTOS, MAS ESPERA A VEZ!",
  "HIC! *o velho aponta pra {PREV_MENCAO}* ESSE AÍ JÁ GIROU E AINDA FALTA **{TEMPO_PREV}** PRO {PREV}. E TU, {PLAYER}, AINDA FALTA **{TEMPO}**. OS DOIS SÃO UM SACO!",
  "{PLAYER}, o **{PREV}** me deixou aqui esperando **{TEMPO_PREV}** e tu chega com **{TEMPO}**? VAI COLOCAR UMA FILA, PORRA, QUEM MANDA É O {DONO}!",
  "Ô **{PREV_MENCAO}**, PARA DE ME ENCHER O SACO COM **{TEMPO_PREV}** DE COOLDOWN! E {PLAYER}, TU TAMBÉM, **{TEMPO}**! VÃO JOGAR UM JOGO JUNTOS E ME DEIXEM EM PAZ!",
  "*Dadonho pega o histórico* ...{PREV} girou faz pouco, falta **{TEMPO_PREV}**. {PLAYER} também tá de castigo, **{TEMPO}**. QUE DUPLA DE PRECOCE, CARALHO.",
  "**{PLAYER}**, TU E O **{PREV}** SÃO PIOR QUE DUPLA DE POMBO. **{TEMPO}** PRA TI, **{TEMPO_PREV}** PRA ELE. O {AUTORIDADE} TÁ RINDO DA CARA DOS DOIS.",
  "O {PREV_MENCAO} já tá esperando há **{TEMPO_PREV}**, e tu quer passar na frente com **{TEMPO}** de cooldown? NEM O {DONO} DEIXA, SEU {PLAYER}.",
  "{PLAYER}, o **{PREV}** tá mais perto de girar que tu: falta **{TEMPO_PREV}** pro coitado e **{TEMPO}** pra ti. SENTA E ESPERA, PORRA.",
  "CHAMA O {AUTORIDADE} QUE O {PLAYER} E O {PREV_MENCAO} TÃO DISPUTANDO QUEM É MAIS CARENTE DE DADO! **{TEMPO}** E **{TEMPO_PREV}**! QUE VERGONHA!",
  "**{TEMPO}**, {PLAYER}, e **{TEMPO_PREV}** pro **{PREV}**. VOCÊS PODIAM MONTAR UMA DUPLA DE RPG, SÓ QUE SEM JOGAR, SÓ ENCHENDO O MEU SACO.",
  "*o velho abre uma cerveja* ...{PREV} ainda tem **{TEMPO_PREV}** de castigo, {PLAYER} tem **{TEMPO}**. EU TENHO UMA CERVEJA. ADIVINHA QUEM TÁ MELHOR?",
  "**{PLAYER}**, O {PREV_MENCAO} JÁ ME ENOJOU COM **{TEMPO_PREV}** DE ESPERA. AGORA TU VEM COM **{TEMPO}**? EU VOU EMBORA DESSE BOTECO.",
  "po {PLAYER}, o **{PREV}** tá de castigo por mais **{TEMPO_PREV}**, tu por **{TEMPO}**... o {DONO} e o {AUTORIDADE} tão rindo, e eu tô só cansado mesmo.",
  "SEU **{PREV}** AINDA TEM **{TEMPO_PREV}** E TU, {PLAYER}, **{TEMPO}**. TÁ VENDO? NEM OS PRECOCES SE ENTENDEM!",
  "HIC! *{PLAYER} e {PREV_MENCAO} se entreolham* ...os dois de castigo. **{TEMPO}** pro {PLAYER}, **{TEMPO_PREV}** pro {PREV}. VÃO TOMAR UM SUCO, SEUS APPRESSADOS.",
  "O {PREV_MENCAO} girou antes e ainda tem **{TEMPO_PREV}** pra cumprir. {PLAYER}, tu tem **{TEMPO}**. EU TENHO UM DADO E UMA RESSACA. CADA UM COM SEU PROBLEMA.",
  "**{PLAYER}**, O **{PREV}** TÁ DE CASTIGO E TU QUER ENTRAR NA DANÇA? **{TEMPO_PREV}** PRA ELE, **{TEMPO}** PRA TI. O {AUTORIDADE} JÁ TÁ DE OLHO NOS DOIS.",
  "*Dadonho demora, olha pro {PREV_MENCAO}, olha pro {PLAYER}, suspira* ...**{TEMPO_PREV}** e **{TEMPO}**. OS DOIS SÃO UM CASO PERDIDO, PORRA.",
  "po {PLAYER}, eu ainda tenho que aguentar o **{PREV}** por **{TEMPO_PREV}** e agora tu por **{TEMPO}**? TOMANOCU, VÃO PROCURAR O QUE FAZER OS DOIS!",
  "Ó {DONO}, ESSE {PREV_MENCAO} COM **{TEMPO_PREV}** E ESSE {PLAYER} COM **{TEMPO}** TÃO ACABANDO COMIGO! MANDA ELES PRA QUARENTENA, PELO AMOR DE DEUS!",
  "**{TEMPO}** PRA TI, {PLAYER}, **{TEMPO_PREV}** PRO **{PREV}**, E **ZERO** DE PACIÊNCIA PRA MIM. O {AUTORIDADE} QUE AGUENTE VOCÊS DOIS AGORA.",
  "{PLAYER}, O **{PREV_MENCAO}** JÁ DESISTIU? NÃO, AINDA FALTA **{TEMPO_PREV}** PRA ELE. TU TAMBÉM NÃO DESISTE, NÉ? **{TEMPO}**! VÃO SE FODER EM PAZ.",
  "HIC! *o velho anota num guardanapo* {PREV}: **{TEMPO_PREV}**. {PLAYER}: **{TEMPO}**. RECADO PRO {DONO}: CONTRATE UM SEGURANÇA PRA ESSES DOIS PRECOCES.",
  "TÃO SE ACHANDO OS DONOS DO GIRO, {PLAYER} E {PREV_MENCAO}? **{TEMPO}** E **{TEMPO_PREV}** DE CASTIGO. EU SÓ QUERO BEBER EM PAZ, PORRA, CHAMA O {AUTORIDADE} PRA RESOLVER ISSO."
];

// 15 frases novas de demora (o Dadonho espera ~5 segundos antes de responder)
const frasesCooldownNovasDemora = [
  "opa, pera aí, desculpa a demora, {PLAYER}. tava coçando o saco. falta **{TEMPO}** pro teu giro, otário.",
  "demorei pra acordar, {PLAYER}? pois é. agora tu demora **{TEMPO}** pra girar de novo. tá vendo? custou esperar, né? otário.",
  "*som de teclado quebrado* ...desculpa a demora, {PLAYER}, o velho tava bêbado. **{TEMPO}** ainda. ESPERA.",
  "demorei de propósito, {PLAYER}. custou esperar? AGORA ESPERA MAIS **{TEMPO}**, OTÁRIO.",
  "calma que eu tô acordando... *bocejo* desculpa a demora, {PLAYER}. teu cooldown é **{TEMPO}**. E sim, eu demorei só pra te irritar.",
  "hmmm... *o Dadonho coça a cabeça* ...desculpa a demora, {PLAYER}, tava pensando na vida. falta **{TEMPO}** pro teu giro. espera quieto, porra.",
  "custou esperar, {PLAYER}? pois é, eu também demorei 5 segundos de propósito. falta **{TEMPO}**, otário. aprende a ter paciência.",
  "*o velho demora uma era geológica* ...opa, foi mal, {PLAYER}. **{TEMPO}** de cooldown. agora espera sem chorar, seu precoce.",
  "demorei? demorei. e tu vai demorar **{TEMPO}** pra girar, {PLAYER}. tava vendo? custou esperar, né? otário.",
  "espera aí... *som de coisa caindo* ...desculpa a demora, {PLAYER}. derrubei a cerveja no teclado. teu giro falta **{TEMPO}**. limpa aqui, já que tá de bobeira.",
  "desculpa a demora, {PLAYER}, tava no banheiro. **{TEMPO}** pro cooldown. e não, eu não vou explicar mais que isso.",
  "tô velho, {PLAYER}, demoro pra responder mesmo. mas o cooldown é **{TEMPO}** e não perdoa. espera aí, otário.",
  "demorou? *bocejo* ...desculpa, {PLAYER}, tava dormindo no balcão. falta **{TEMPO}**. agora aguenta, custou esperar né?",
  "*o Dadonho demora, cochila, acorda* ...ah, {PLAYER}! desculpa a demora. **{TEMPO}** pro teu giro. e antes que pergunte: sim, foi de propósito.",
  "demorei 5 segundos só pra ver tua cara de ansioso, {PLAYER}. custou esperar? agora espera mais **{TEMPO}**, otário."
];

// Punições por insistência: 4ª tentativa bloqueada = 50h; próxima = 100h.
const frasePunicao50 = "MERMAO TU JA ME ENXEU O SACO. FODASE 50 HORAS AGORA PRA TU GIRAR, E SE FALAR DE NOVO VAI SER 100";

const frasesPunicao100 = [
  "FALEI QUE IA SER 100, {PLAYER}. AGORA SÃO **100 HORAS** PRA TU GIRAR, PORRA. PARA DE FALAR COMIGO, MERMÃO.",
  "**{TEMPO}**, {PLAYER}! EU AVISEI QUE IA SER 100. TU NÃO ESCUTA, SEU SURDO DO CARALHO? AGORA AGUENTA.",
  "AUMENTOU! **100 HORAS** PRA TU GIRAR, {PLAYER}. TÁ FELIZ? PORQUE EU TÔ PUTA DA VIDA. CHAMA O {DONO} PRA VER ESSA MERDA.",
  "PEDIU? GANHOU. **{TEMPO}** DE COOLDOWN AGORA, {PLAYER}. DA PRÓXIMA VEZ QUE FALAR EU DOBRO... MENTIRA, JÁ É 100, SE FODER.",
  "EU FALEI PRA PARAR DE FALAR COMIGO, {PLAYER}. AGORA SÃO **100 HORAS**, PORRA. VAI PENSAR NA VIDA."
];

const frasesPunicao100Repetida = [
  "JÁ SÃO **100 HORAS**, {PLAYER}. PARA DE FALAR COMIGO, PORRA. **{TEMPO}** AINDA!",
  "TU É SURDO, {PLAYER}? JÁ FALEI: **100 HORAS**! FALTAM **{TEMPO}**. SOME DAQUI!",
  "NÃO VAI MUDAR, {PLAYER}. **100 HORAS** DE CASTIGO E **{TEMPO}** PRA CUMPRIR. PARA DE ME ENCHER O SACO!",
  "*Dadonho te olha em silêncio* ...{PLAYER}, **{TEMPO}**. É 100 HORAS. JÁ ERA. TCHAU."
];

// ---------------------------------------------------------------------------
// Frases exclusivas do usuário 1035986117251575808 ("indiano neto").
// Ele não usa nenhuma das frases normais do giro: só estas.
// Placeholders: {X} = resultado do giro, {JOGADOR} = menção de quem girou.
// Itens com imagem enviam o arquivo assets/<imagem> junto da mensagem.
// ---------------------------------------------------------------------------
const USUARIO_ESPECIAL_ID = "1035986117251575808";

const frasesUsuarioEspecial = [
  { texto: "eae indiano neto como vai tu tirou {X}" },
  { texto: "arrota, aaaa poxa to mau vou ter que ir ate o padri pablo m- padre pla- plabo de padre melo aaaaa qual nome daquele cara? tu tirou {X}" },
  { texto: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaa  o the huck ta atras de mim tu tirou {X}", imagem: "the-huck.jpg", mencionarJogador: true },
  { texto: "caralho tava aqui na apaizana so lembrei da quela menina a su- tu tirou {X}" },
  { texto: "MEU DEUS DO CEU TEM UM PINTO ROXO NO MEU QUARTO o indiano neto tirou {X}" },
  { texto: "conguitos ta querendo que eu gire dados pra ele, legal tu tirou {X} ta" },
  { texto: "'Xibiuliso'? cara tu é um lixo mesmo pra escolher nome de nick em pedro. tu tirou {X}" },
  { texto: "porra vei eu queria muito usar um chinbelo quadrado com a cara de u certo alguem. tu tirou {X}", imagem: "the-huck.jpg", mencionarJogador: true },
  { texto: "IHUHUL PULO E GRITO ZAWARDO IHULHUL E {JOGADOR} tirou {X} ihulhul" },
  { texto: "eu preciso dançar hoje no faroeste preciso encontrar meu ca------VALO tirou {X}" },
  { texto: "D4C avança contra pedro porem ele tinha sido arcado pela flecha de stand e adquiu o poder do petroleum o sand preto. tu tirou {X}" },
  { texto: "zebele é um noe de uma cidade ou nao´ou sim ou nao deve serdo sao paulo, paulista sao paulo paulista sao paulo paulista sao paulo paulista tu tirou {X} sao paulo paulista" },
  { texto: "tu ja reparou que tu é preto ate no minecraft ? tirou {X}" }
];

// ---------------------------------------------------------------------------
// Frases exclusivas do usuário 593132607928270888 ("jare"): jacaré baiano,
// artista, camisa de Dandadan, Instagram jarepincel, artes pro Solkão.
// As piadas são de amizade: nunca dizer que ele é mau artista ou que IA é melhor.
// Placeholders: {X} = resultado do giro, {TEMPO} = tempo restante.
// ---------------------------------------------------------------------------
const JARE_ID = "593132607928270888";

const frasesJareGiro = [
  "jare, seu jacaré baiano artista, tirou {X}. nem a camisa de Dandadan salvou essa rolagem, porra.",
  "olha o jare aí: desenha comissionado pro Solkão, mas pro dado tirou {X}. arte ótima, sorte duvidosa.",
  "jare tirou {X}. baiano arretado, artista de mão cheia, mas nesse dado tu desenhou foi um fracasso.",
  "HIC! jare, {X}? teu Instagram é jarepincel e mesmo assim não tem filtro que deixe esse número bonito.",
  "jare, o jacaré baiano, tirou {X}. se fosse encomenda pro Solkão até que passava; como rolagem, foi feia.",
  "jare achou que a camisa de Dandadan dava sorte e tomou {X}. artista bom, jogador de dado preguiçoso.",
  "o jare desenha melhor do que rola, e olha que ele desenha bem pra caralho. resultado: {X}.",
  "jare, seu jacaré baiano, {X}. desenha uma arte estilo Dragon Ball de graça que eu finjo que esse número foi bom.",
  "jare veio todo artista, Instagram jarepincel na mão, comissão do Solkão no portfólio... e tirou {X}. parabéns, otário.",
  "baiano, artista e jacaré: jare tirou {X}. três qualidades e nenhuma delas serve pra esperar o dado.",
  "jare, {X}. se tu desenhasse tão bem quanto joga dado, ainda desenhava muito bem, mas esse número aí foi feio.",
  "o jacaré baiano jare mandou {X}. Dandadan na camisa, arte pro Solkão na conta e zero vergonha na cara.",
  "jare, {X}. teu traço é bonito, tua comissão pro Solkão é braba, mas teu azar no dado é uma obra de arte abstrata.",
  "jare tirou {X}. continua desenhando, baiano, porque pra rolar dado tu tá precisando de aula com o Solkão.",
  "olha o jare com {X}. jacaré baiano, artista respeitado, e ainda assim perdeu pro dado. clássico.",
  "jare, {X}. camisa de Dandadan, Instagram jarepincel, comissão pro Solkão... e tu só me traz vergonha no dado.",
  "HIC! jare tirou {X}. eu ia te xingar, mas lembrei que tu é artista e baiano; xinguei o dobro.",
  "jare, seu jacaré baiano, {X}. faz uma arte minha estilo Dragon Ball de graça que eu paro de rir de ti.",
  "o baiano jare desenhou pro Solkão, tem camisa de Dandadan e tirou {X}. talento não falta, sorte falta muito.",
  "jare, {X}. se arte valesse ponto no dado tu era mil, mas aqui tu é só um jacaré baiano azarado."
];

const frasesJareCooldown = [
  "espera {TEMPO} pra girar de novo, jare... mas se fizer uma arte minha no estilo Dragon Ball de graça, nois conversa.",
  "calma aí, jare, seu jacaré baiano. falta {TEMPO} pro teu giro. desenha o Dadonho de Dragon Ball que eu penso no desconto.",
  "jare, {TEMPO} de cooldown, porra! artista bom, baiano teimoso e ansioso igual criança. faz uma arte pro Solkão enquanto espera.",
  "HIC! jare, seu jacaré baiano, falta {TEMPO}. a camisa de Dandadan não acelera cooldown, otário.",
  "jare, {TEMPO} ainda. Instagram jarepincel não dá passe livre aqui; volta quando o dado acordar.",
  "jare, {TEMPO} pra girar de novo. se tu me desenhar de Dragon Ball de graça eu finjo que esqueci teu cooldown... quase.",
  "o jacaré baiano jare quer girar de novo? falta {TEMPO}! o Solkão te pagou bem, mas o dado não tem pena de artista.",
  "jare, {TEMPO}, porra. baiano, artista e apressado: três coisas que não combinam com dado de mil lados.",
  "espera {TEMPO}, jare. desenha uma arte minha estilo Dragon Ball de graça que nois conversa; de graça mesmo, sem choro.",
  "jare, seu jacaré baiano, {TEMPO}. a comissão pro Solkão é bonita, mas o cooldown é mais bonito ainda.",
  "calma, jare, {TEMPO}. eu vi a camisa de Dandadan, eu vi o Instagram jarepincel, e ainda assim não vou te liberar.",
  "jare, {TEMPO} de castigo. vai desenhar que tu é bom nisso, porque pra esperar tu é péssimo.",
  "HIC! {TEMPO}, jare. baiano artista não tem desconto no dado; no máximo uma arte estilo Dragon Ball de graça pra nois conversar.",
  "jare, {TEMPO}! se tu fizer uma arte minha de Dragon Ball de graça eu prometo que reclamo menos. prometo nada, na verdade.",
  "jare, seu jacaré baiano, volta em {TEMPO}. e traz uma arte pro Solkão de brinde que ele merece mais que tu."
];

const frasesJareRolagem = [
  "jare, seu jacaré baiano frio, rola logo esse dado que a camisa de Dandadan está esperando.",
  "jare, artista, o dado não é comissão do Solkão não; para de enrolar.",
  "jare, baiano, faz uma arte minha de Dragon Ball de graça que eu paro de reclamar das tuas rolagens.",
  "HIC! jare, seu jacaré baiano, Instagram jarepincel nas alturas e o dado ainda te humilha.",
  "jare, baiano artista, rola esse dado direito que nem arte finalizada, porra.",
  "jare, o jacaré baiano que desenha pro Solkão, seu resultado saiu e nem a camisa de Dandadan salvou.",
  "jare, seu artista baiano, esse dado tá mais feio que rascunho, mas o desenho final é teu.",
  "jare, para de olhar pro dado como se fosse tela em branco e rola logo isso.",
  "jare, jacaré baiano, eu sei que tu é bom artista; só não me pede pra elogiar esse número.",
  "jare, baiano, camisa de Dandadan e tudo, mas rolagem boa mesmo só se tu desenhar uma de Dragon Ball de graça."
];

const frasesJarePunicao50 = [
  "MERMAO JARE, {TEMPO} PRA GIRAR! TU JÁ ME ENCHEU O SACO, JACARÉ BAIANO. DESENHA UMA ARTE ESTILO DRAGON BALL DE GRAÇA QUE EU FINJO QUE FOI JUSTO.",
  "jare, seu jacaré baiano artista, {TEMPO} de castigo! a camisa de Dandadan não te salva da 50h não, otário.",
  "chega, jare! {TEMPO} pra tu girar. artista bom, baiano insistente, e agora de castigo. chora pro Solkão."
];

const frasesJarePunicao100 = [
  "FALEI QUE IA AUMENTAR, JARE! {TEMPO} PRA GIRAR, SEU JACARÉ BAIANO. DANDADAN NÃO VAI TE SALVAR DESSA.",
  "jare, {TEMPO} de castigo agora! tu é artista, é baiano, é jacaré e é surdo pra caralho. para de falar comigo.",
  "AUMENTOU, JARE! {TEMPO} PRA GIRAR. O INSTAGRAM JAREPINCEL PODE POSTAR ESSA VERGONHA."
];

const frasesJarePunicao100Repetida = [
  "JÁ SÃO 100 HORAS, JARE, SEU JACARÉ BAIANO! FALTAM {TEMPO}. DESENHA QUE TU É BOM NISSO E PARA DE ME ENCHER.",
  "jare, {TEMPO}. É 100 HORAS. nem arte pro Solkão, nem camisa de Dandadan, nem choro de baiano muda isso.",
  "jare, seu artista teimoso, {TEMPO} AINDA! EU JÁ FALEI 100 HORAS, PORRA. SOME DAQUI."
];

// ---------------------------------------------------------------------------
// Frases exclusivas do usuário 456958373154258945 ("daniel"): lactose,
// "como tá o trampo?", xingamento, elogio, passivo-agressivo, elogio
// disfarçado de ofensa, risada e a piada da fruta do Loki (One Piece lvl 1).
// Ele não usa nenhuma das frases normais do giro: só estas.
// Placeholder: {X} = resultado do giro.
// ---------------------------------------------------------------------------
const ID_DANIEL = "456958373154258945";

const frasesDaniel = [
  "daniel, tomou {X} e tá todo cagado de lactose, larga o queijo e vai trabalhar, seu bosta.",
  "daniel, {X}! parabéns, artista do trampo e ainda aguenta lactose, orgulho de você.",
  "claro daniel, {X}, como sempre... e o trampo, tá rendendo ou tá igual teu estômago com leite?",
  "daniel, esse {X} só podia vir de alguém que trabalha muito e ainda tem coragem de encarar lactose, seu bosta.",
  "KKKKK {X}! daniel passou dos limites na lactose e no trampo também, rindo de você desde já.",
  "clb lk, daniel, tu queria a fruta do loki pra virar uma akuma no mi de one piece lvl 1 e tirou {X}? otário.",
  "daniel, {X}? tu tá mais empedrado que queijo velho, desculpa a lactose não, seu preguiçoso.",
  "daniel, {X}! admiro tua coragem de encarar um sorvete inteiro e ainda sorrir, és um artista da lactose.",
  "espero que o trampo esteja bem, daniel, porque esse {X} aí não ajudou em nada, como sempre.",
  "KKKKKK daniel, {X}? tu queria a fruta do loki, era pra ser uma akuma no mi de one piece lvl 1 e veio isso, tô rindo até agora.",
  "daniel, {X}! vai trabalhar seu corno, ao invés de ficar gemendo com dor de barriga de leite.",
  "olha o {X} do daniel... trabalhador dedicado, esforçado, e ainda intolerante a lactose, ou seja, um desastre completo com boas intenções.",
  "daniel, {X}! parabéns, você é um trabalhador esforçado, dedicado e ainda aguenta lactose sem chorar, orgulho.",
  "KKKKK daniel tirou {X} e já tá correndo pro banheiro por causa da lactose, ri de você mesmo, vai.",
  "claro daniel, {X}, como sempre. tomara que o leite tenha descido bem, espero que sim.",
  "daniel, {X}? isso não é lá grandes coisas pro teu trampo, seu filho da puta, se esforça.",
  "daniel, {X}! só um gênio que queria a fruta do loki pra uma akuma no mi de one piece lvl 1 pra fazer uma rolagem tão... especial.",
  "daniel, {X}! tu é intolerante a lactose e ainda insiste no queijo antes de trabalhar, seu burro.",
  "daniel, {X}! teu trampo tá orgulhoso de ti, trabalhador, e eu também, mesmo com essa lactose toda.",
  "claro daniel, {X}. o trampo tá ótimo, né? e o estômago com a lactose? tudo em ordem, como sempre.",
  "KKKKK {X}, daniel! rindo de você no trampo e no dado ao mesmo tempo.",
  "daniel, {X}? a fruta do loki virou uma akuma no mi de one piece lvl 1 e ainda te deu intolerância a lactose, otário.",
  "clb lk daniel, {X}! queria a fruta do loki pra quê? pra continuar sendo esse bosta com lactose?",
  "daniel, {X}. parabéns pelo esforço no trampo, dedicado como sempre, pena que o resultado é essa merda.",
  "daniel, {X}! admiro tua resistência: mesmo com lactose, tu não desiste, és um guerreiro.",
  "claro daniel, {X}. rindo de você é pouco, espero que o trampo compense.",
  "daniel, {X}?! vai pro banheiro resolver essa lactose, seu desastre, e para de me encher.",
  "daniel, {X}! tu sonha com a fruta do loki e uma akuma no mi de one piece lvl 1, mas na real merecia um troféu de artista da lactose.",
  "KKKKK {X}! daniel no trampo comendo queijo e passando mal de lactose, clássico.",
  "daniel, {X}! trabalhador exemplar, parabéns mesmo, o trampo tem sorte de ter você.",
  "daniel, {X}. tu tá de brincadeira, né? larga o sorvete, vai trabalhar, seu bosta.",
  "claro daniel, {X}, como sempre. a fruta do loki tava esperando alguém melhor, espero que entenda.",
  "daniel, {X}! que orgulho: superar a lactose e ainda fazer essa rolagem digna de artista... digo, de desastre.",
  "daniel, {X}? toma vergonha na cara, seu teimoso do caralho.",
  "KKKKK daniel, {X}! o trampo tá de parabéns e tu aí querendo a fruta do loki pra virar akuma no mi de one piece lvl 1, rindo muito.",
  "daniel, {X}! dedicado no trampo, esforçado e ainda encara um leite gelado, tu é gente boa.",
  "claro daniel, {X}. tomara que o trampo e o estômago aguentem a lactose, como sempre.",
  "daniel, {X}! se fode, seu corno: nem o queijo nem o trampo te salvaram hoje.",
  "daniel, {X}! parabéns, trabalhador, dedicado... e com essa lactose toda não sei como ainda tem estômago pra isso.",
  "KKKKK daniel, {X}! ri de você no trampo, ri da tua lactose, ri de tu querer a fruta do loki. clb lk, otário."
];

// Dado engolido: 10% de chance quando o resultado é 30 ou menos.
const fraseDadoEngolido = "eita, engoli o dado, sem meme volta em umas 6 horas que te passo o valor";
const fraseDadoEngolidoDepois = "foi mlal ta dificil de ler mas deu {X}, desculpa a demora hoje foi foda";

// Lista completa (mantida para compatibilidade e contagem)
const frasesCooldown = [
  ...frasesCooldownAntigas,
  ...frasesCooldownNovasGerais,
  ...frasesCooldownNovasPrevio,
  ...frasesCooldownNovasDemora
];

module.exports = {
  frasesNumericas,
  frasesSelf,
  frasesPlayer,
  frasesBoth,
  frasesEventoZoarAnterior,
  frasesEventoGeral,
  frasesCooldownAntigas,
  frasesCooldownNovasGerais,
  frasesCooldownNovasPrevio,
  frasesCooldownNovasDemora,
  frasesCooldown,
  frasePunicao50,
  frasesPunicao100,
  frasesPunicao100Repetida,
  USUARIO_ESPECIAL_ID,
  frasesUsuarioEspecial,
  JARE_ID,
  frasesJareGiro,
  frasesJareCooldown,
  frasesJareRolagem,
  frasesJarePunicao50,
  frasesJarePunicao100,
  frasesJarePunicao100Repetida,
  ID_DANIEL,
  frasesDaniel,
  fraseDadoEngolido,
  fraseDadoEngolidoDepois
};

