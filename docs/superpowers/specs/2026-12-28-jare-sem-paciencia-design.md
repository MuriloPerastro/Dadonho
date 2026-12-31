# Jare sem paciência — design

## Intent

Deixar o Dadonho menos paciente no The 1000 (2 tentativas bloqueadas já viram punição de 50h) e tratar o usuário `593132607928270888`, o **jare**, de forma especial: respostas mais brutas e engraçadas, com 5 segundos ou mais de espera antes de responder, usando os detalhes dele sem ofender de verdade a arte dele.

## Goals

- Para o ID `593132607928270888`:
  - ser chamado de `jare` no texto, sem `<@593132607928270888>` e sem pingar;
  - ganhar frases próprias no giro, cooldown, punição e rolagens/reroll;
  - usar traços dele: baiano, artista, camisa de Dandadan, Instagram `https://www.instagram.com/jarepincel/`, artes comissionadas pro Solkão, logo de jacaré;
  - esperar 5s a 8s antes de responder (usando `node:timers/promises`);
  - ter piadas de cooldown como “espera {TEMPO} pra girar de novo, jare... mas se fizer uma arte minha no estilo Dragon Ball de graça, nois conversa”.
- Reduzir a paciência global do The 1000: `TENTATIVAS_PARA_PUNICAO` passa de 4 para 2.
- Usar o sleep nativo também nas frases de cooldown que dizem “demora”/“demorei”.
- Manter o usuário especial `1035986117251575808` e todas as regras anteriores intactas.

## Non-goals

- Não instalar pacote externo `times`; usar `node:timers/promises`, que já existe no Node.
- Não mudar regras de cooldown (24h), punição (50h → 100h → mantém 100h), dado engolido (10% até 30, 6h) nem `/semmeme`.
- Não ofender a arte do jare nem dizer que IA desenha melhor; as piadas são de amizade/boteco.

## Anti-goals

- Frases que digam que o jare é péssimo artista ou que IA é melhor.
- Marcar/pingar o jare com `<@593132607928270888>`.
- Deixar o Bot lento para outros usuários além das frases de “demora” já existentes.

## Constraints

- Node v19.9+ (Wispbyte) e v26 local; `node:timers/promises` é suportado.
- `allowedMentions` nunca deve liberar o ID do jare quando o texto usar `jare`.
- Em interações (`/girar`, botão Rolar de novo), adiar a resposta antes de dormir para não expirar em 3s.
- Testes com mocks não podem depender de espera real; o sleep terá ponto de injeção para testes.
- Não baixar/instalar nada sem autorização.

## Approaches

1. **Módulos dedicados `utils/espera.js` + `utils/jare.js` e pools em `utils/frases.js` (escolhido).** Centraliza sono e identidade, deixa giro/index/reroll simples e testável.
2. Condicionais espalhadas em cada arquivo. Rejeitado: repetição e risco de esquecer um caminho (ex.: reroll ou dado engolido).
3. Pacote npm externo de sleep. Rejeitado: `node:timers/promises` já resolve sem download.

## Design

### Identidade e textos

- `utils/frases.js` ganha `JARE_ID`, `frasesJareGiro`, `frasesJareCooldown`, `frasesJareRolagem`, `frasesJarePunicao50`, `frasesJarePunicao100`, `frasesJarePunicao100Repetida`.
- `utils/jare.js`: `ehJare(id)`, `rotuloUsuario(id, fallback)` (devolve `jare` para o ID, `<@id>` para os demais), `atrasoJareMs()` (sorteia 5000–8000 ms, injetável em teste), `escolherFraseJareRolagem()` e `semJare(ids)` para filtrar menções.
- Todos os pontos que hoje montam `<@id>` passam a usar `rotuloUsuario`: giro (jogador, `{PREV}`, eventos, `/semmeme`), cooldown/punição, reroll, entrega do dado engolido. `allowedMentions.users` exclui o jare.
- Nos rolls diretos/inline/reroll do jare, o resultado ganha uma frase curta do pool `frasesJareRolagem` (com `jare` no texto), sem ping.

### Espera

- `utils/espera.js` exporta `dormir(ms)` usando `require("node:timers/promises").setTimeout`, com `_teste.definirDormir(fn)` para testes.
- `utils/giro.js` troca seu `esperar` por `dormir`.
- Toda resposta do jare no giro/cooldown/punição/rolagens/reroll espera `atrasoJareMs()` (mínimo 5s).
- Frases de cooldown que contenham “demor” ganham `delayMs` de 5s e usam `dormir`.
- Em `/girar` do jare, `adiarResposta(false)` (público) antes de dormir no giro/engolido; no cooldown `adiarResposta(true)` (efêmero), como já ocorre.
- No botão Rolar de novo do jare, `deferReply()` público antes de dormir e `editReply` depois.

### Menos paciência

- `utils/cooldowns.js`: `TENTATIVAS_PARA_PUNICAO = 2`.
- Help/README atualizados para refletir “2 tentativas bloqueadas → 50h → 100h” e documentar o tratamento do jare.

## What is left to builder

- Redigir os pools de frases do jare (15+ giro, 12+ cooldown, 8+ rolagem, punições) com os traços pedidos e sem as frases proibidas.
- Implementar e testar os seis pontos acima, rodando também as regressões existentes.
