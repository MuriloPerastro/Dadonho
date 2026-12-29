# Jare sem paciência Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dar ao usuário `593132607928270888` (jare) respostas próprias, mais brutas e com 5s+ de espera, além de reduzir a paciência global do The 1000 para 2 tentativas bloqueadas.

**Architecture:** Criar `utils/espera.js` (sleep nativo de `node:timers/promises`, injetável) e `utils/jare.js` (ID, rótulo `jare`, atraso, filtro de menções e sorteio de frase de rolagem). Adicionar pools de frases do jare em `utils/frases.js` e aplicá-los em `giro.js`, `index.js`, `reroll.js` e `dados_engolidos.js`.

**Tech Stack:** Node.js CommonJS, `node:timers/promises`, `node:crypto`, discord.js, testes com mocks em Node sem conexão real.

**Spec:** `docs/superpowers/specs/2026-12-28-jare-sem-paciencia-design.md`

## Global Constraints

- `JARE_ID = "593132607928270888"`.
- Nunca usar `<@593132607928270888>` em texto para o jare; usar `jare` e não liberar o ID em `allowedMentions`.
- Atraso do jare: mínimo 5000 ms (sorteio 5000–8000 ms).
- Usar `require("node:timers/promises").setTimeout`; não instalar pacotes.
- Frases do jare: engraçadas, com baiano/artista/Dandadan/`jarepincel`/Solkão/jacaré; proibido “péssimo artista”, “IA é melhor” ou equivalente.
- `TENTATIVAS_PARA_PUNICAO = 2` (2 tentativas bloqueadas → 50h).
- Testes nunca podem esperar 5s de verdade: usar `_teste.definirDormir`.
- `dados/` deve ser salvo antes e restaurado depois dos testes.

## Review Focus

- Botão Rolar de novo clicado pelo jare: precisa adiar em até 3s antes de dormir e continuar público.
- `/girar` do jare com sucesso: `deferReply` não pode ser efêmero, senão o resultado público vira efêmero.
- Jare como `{PREV}`/último girador: `{PREV_MENCAO}` vira `jare` e não pinga.
- Dado engolido do jare: entrega em 6h chama `jare` sem ping e preserva a frase exata.
- `TENTATIVAS_PARA_PUNICAO = 2` não pode mudar 50h → 100h → 100h repetida.
- Outros usuários e o usuário especial `1035986117251575808` não podem ganhar atraso nem frases do jare.

---

### Task 1: Núcleo de espera, identidade e frases do jare

**Files:**
- Create: `utils/espera.js`
- Create: `utils/jare.js`
- Modify: `utils/frases.js`
- Test: `C:\Users\Murilo\AppData\Local\Temp\opencode\teste_jare.js`

**Interfaces:**
- Produces:
  - `utils/espera.js`: `dormir(ms: number): Promise<void>`, `_teste.definirDormir(fn)`, `_teste.restaurar()`.
  - `utils/jare.js`: `JARE_ID`, `ehJare(id): boolean`, `rotuloUsuario(id, fallback?): string`, `atrasoJareMs(): number`, `semJare(ids: Array<string>): Array<string>`, `escolherFraseJareRolagem(): string`, `_teste.definirSorteioAtraso(fn)`, `_teste.definirSorteioFrase(fn)`.
  - `utils/frases.js`: exports `JARE_ID`, `frasesJareGiro`, `frasesJareCooldown`, `frasesJareRolagem`, `frasesJarePunicao50`, `frasesJarePunicao100`, `frasesJarePunicao100Repetida`.
- Consumes: nothing.

- [ ] **Step 1: Write failing tests** in `teste_jare.js` checking:
  - `ehJare(JARE_ID) === true`, `ehJare("1") === false`;
  - `rotuloUsuario(JARE_ID) === "jare"`, `rotuloUsuario("400000000000000001") === "<@400000000000000001>"`;
  - `atrasoJareMs()` with injected `() => 5000` equals `5000`; with real RNG is between `5000` and `8000`;
  - `semJare([JARE_ID, "1", JARE_ID])` returns `["1"]`;
  - each Jare pool has at least the minimum size (giro 15, cooldown 12, rolagem 8, punições 2 cada);
  - every Jare phrase in giro/cooldown/punição mentions `jare` and none contains `<@${JARE_ID}>`; the combined giro pool contains (case-insensitive) `baiano`, `artista`, `dandadan`, `jarepincel`, `solkao`/`solkão`, `jacaré`/`jacare`, `dragon ball`; the combined text never contains `péssimo artista`, `pessimo artista`, `ia é melhor`, `ia e melhor`;
  - at least one cooldown phrase contains `arte` and `dragon ball` and `{TEMPO}`;
  - `dormir(123)` with injected stub records `123` and resolves without real wait.

- [ ] **Step 2: Run test to verify failures** (`node teste_jare.js`): modules/exports missing.

- [ ] **Step 3: Implement**
  - `utils/espera.js` with `const { setTimeout: sleep } = require("node:timers/promises");`, `dormir(ms)` skipping nonpositive values, stub functions in `_teste`.
  - `utils/jare.js` requiring `JARE_ID` and `frasesJareRolagem` from `./frases`; `rotuloUsuario` returns `"jare"` for Jare, `<@id>` for any nonempty other id, `fallback || "alguém"` otherwise; `atrasoJareMs` uses `randomInt(5000, 8001)` via injectable sorter; `escolherFraseJareRolagem` random from pool via injectable sorter.
  - `utils/frases.js`: add `const JARE_ID = "593132607928270888";` and pools written in Portuguese with the required traits; export all.

- [ ] **Step 4: Run test to verify PASS** and `node --check` on new files.

- [ ] **Step 5: Commit** only these files if committing (do not stage dados/).

---

### Task 2: Paciência global de 2 tentativas

**Files:**
- Modify: `utils/cooldowns.js` (`TENTATIVAS_PARA_PUNICAO = 2`)
- Test: `teste_jare.js`

**Interfaces:**
- Consumes: `utils/cooldowns.js` existing API.
- Produces: `_teste.TENTATIVAS_PARA_PUNICAO === 2`.

- [ ] **Step 1: Add failing test** (backup `dados/cooldowns.json` first): reset temp user, first `tentarGirar` allowed; second blocked has `punicao === null`; third blocked returns `punicao === "50h"`; next blocked returns `"100h"`; next returns `"100h_repetida"`.
- [ ] **Step 2: Run test** expecting failure because threshold is 4.
- [ ] **Step 3: Change constant** in `utils/cooldowns.js` to `2`.
- [ ] **Step 4: Run test** and confirm PASS; restore `dados/cooldowns.json`.
- [ ] **Step 5: Commit** `utils/cooldowns.js` if committing.

---

### Task 3: Giro, cooldown, punição e `/girar` do jare

**Files:**
- Modify: `utils/giro.js`
- Modify: `comandos/girar.js`
- Test: `teste_jare.js`

**Interfaces:**
- Consumes: `dormir`, `ehJare`, `rotuloUsuario`, `atrasoJareMs`, `semJare`, Jare phrase pools.
- Produces:
  - `utils/giro.js` `_teste` adds `escolherFraseCooldownJare`, `escolherFrasePunicaoJare`, `escolherFraseJareGiro`, `DELAY_FRASE_DEMORA`.
  - `executarGiro` keeps existing options, and `adiarResposta(ephemeral = true)` may receive boolean.

- [ ] **Step 1: Add failing tests**:
  - `escolherFraseCooldown` with a phrase containing “demor” returns `delayMs === 5000`; non-demora phrase keeps `0`.
  - `executarGiro` as Jare with configured guild/channel and injected `dormir` stub: response content contains `jare`, no `<@JARE_ID>`, delay recorded >= 5000, `allowedMentions.users` excludes Jare, and `adiarResposta(false)` was called when provided.
  - Jare with `/semmeme`: content starts `jare girou e tirou **X**.` and no ping.
  - Jare in cooldown: Jare-specific cooldown phrase, delay >= 5000, no ping, `adiarResposta(true)` (or no-arg) called when provided.
  - Jare `{PREV}`: when another user is in cooldown and Jare was last spinner, `{PREV_MENCAO}` text is `jare`, not `<@JARE_ID>`, and allowed mentions exclude Jare.
  - Non-Jare normal giro has no forced 5000ms delay.
  - `comandos/girar.js` with mocked interaction for Jare: success path calls `deferReply` with `ephemeral: false` before sleep and `editReply` after.
- [ ] **Step 2: Run tests** to see failures.
- [ ] **Step 3: Implement**:
  - Replace `esperar` in `giro.js` with `dormir`.
  - In `obterContextoCooldown`, use `rotuloUsuario(user?.id, nomeJogador)`; in `obterContextoPrevio`, use `rotuloUsuario(ultimo.userId)` for `mencao`.
  - Filter `allowedMentions.users` with `semJare([...])` in cooldown and success paths.
  - In `escolherFraseCooldown`, if chosen phrase matches `/demor/i` and delayMs is 0, return delay 5000.
  - Add Jare selection helpers using `escolherEvitandoRepeticao` keys `jare:giro`, `jare:cooldown`.
  - In cooldown block: choose Jare pools when `ehJare(user.id)`; `delayMs = Math.max(delayMs, atrasoJareMs())`; call `adiarResposta()` when `delayMs >= 3000 || ehJare(user.id)`.
  - In success block: choose phrase order `semMeme` → `usuarioEspecial` → `eventoColecionavel` → `ehJare(user.id)` → normal; `mencaoJogador = rotuloUsuario(user.id, nomeJogador)`.
  - Before success reply when Jare: call `adiarResposta(false)` if function, `indicarDigitando`, `await dormir(atrasoJareMs())`.
  - In dado engolido path when Jare: `adiarResposta(false)`, delay `atrasoJareMs()`, `dormir`.
  - In `comandos/girar.js`: `adiarResposta` accepts `ephemeral = true`, stores state, `deferReply({ ephemeral })`; both responders use `editReply` if deferred.
- [ ] **Step 4: Run tests** and verify PASS, including existing regression for special user.
- [ ] **Step 5: Commit** `utils/giro.js`, `comandos/girar.js` if committing.

---

### Task 4: Rolagens diretas e inline do jare no `index.js`

**Files:**
- Modify: `index.js`
- Test: `C:\Users\Murilo\AppData\Local\Temp\opencode\teste_jare_integracao.js`

**Interfaces:**
- Consumes: `dormir`, `ehJare`, `atrasoJareMs`, `escolherFraseJareRolagem`.
- Produces: helper local `responderRolagemJare` or equivalent; direct/inline replies for Jare delayed and with quip.

- [ ] **Step 1: Write failing integration test** mocking `discord.js` `Client` as in `teste_dedupe_integracao.js`, stubbing `espera._teste.definirDormir` and `jare._teste` sorter:
  - Jare sends `1d100`: `dormir` receives >= 5000, reply content contains dice notation, contains a Jare quip with `jare`, no `<@JARE_ID>`, `allowedMentions` does not include Jare; botão Rolar de novo presente.
  - Jare sends inline `ataque [1d20+3]`: same delay/quip rules.
  - Non-Jare sends `1d100`: no forced 5000ms sleep, reply unchanged.
- [ ] **Step 2: Run test** to see failures.
- [ ] **Step 3: Implement** in `index.js`: before `message.reply` in inline and direct blocks, if `ehJare(message.author.id)`: send typing (catch), `await dormir(atrasoJareMs())`, append `\n\n${escolherFraseJareRolagem()}` to content (respecting `limitarTexto`), `allowedMentions: { parse: [] }`. Claim message before sleeping as today.
- [ ] **Step 4: Run test** and verify PASS.
- [ ] **Step 5: Commit** `index.js` if committing.

---

### Task 5: Reroll do jare

**Files:**
- Modify: `utils/reroll.js`
- Test: `teste_jare.js`

**Interfaces:**
- Consumes: `dormir`, `ehJare`, `atrasoJareMs`, `escolherFraseJareRolagem`.
- Produces: reroll response for Jare uses `deferReply` + `dormir` + `editReply`, quip with `jare`, `allowedMentions: { parse: [] }`; non-Jare unchanged.

- [ ] **Step 1: Add failing tests**:
  - Jare single reroll: mock interaction logs `deferReply` then sleep then `editReply`; content contains roll notation and quip with `jare`, no `<@JARE_ID>`; `components` has button; `allowedMentions.parse` empty and no `users`.
  - Jare multi reroll: same; all rolls preserved.
  - Non-Jare single reroll still ends with `<@id>` and no defer.
- [ ] **Step 2: Run tests** to see failures.
- [ ] **Step 3: Implement** helper `responderRerollTexto(interaction, texto, row, userId)`: if Jare, `deferReply()` public, `await dormir(atrasoJareMs())`, `editReply` with quip appended; else existing `reply` with `adicionarMencao`. Update catch handler to use `followUp` when deferred. Also `adicionarMencao` can remain for non-Jare; texts for Jare never call it.
- [ ] **Step 4: Run tests** and verify PASS.
- [ ] **Step 5: Commit** `utils/reroll.js` if committing.

---

### Task 6: Entrega do dado engolido, documentação e regressões

**Files:**
- Modify: `utils/dados_engolidos.js`
- Modify: `README.md`
- Modify: `comandos/help.js`
- Test: `teste_jare.js` + existing regression tests.

**Interfaces:**
- Consumes: `ehJare`, `rotuloUsuario`.
- Produces: delivery prefix `jare` (no ping) for Jare; docs updated.

- [ ] **Step 1: Add failing tests**:
  - `montarMensagemEntrega` for Jare starts `jare foi mlal...` and has no `<@JARE_ID>`; for other ID keeps `<@id> foi mlal...`.
  - fake client delivery for Jare uses `allowedMentions: { parse: [] }` (no users); other user uses `users: [id]`.
- [ ] **Step 2: Run tests** to see failures.
- [ ] **Step 3: Implement** in `dados_engolidos.js`: prefix via `rotuloUsuario(registro.userId)`; allowedMentions via `ehJare` check. Update `help.js` line about punishment to mention 2 tentativas bloqueadas; update `README.md` with Jare behavior and new threshold.
- [ ] **Step 4: Run tests and regressions**:
  - `node teste_jare.js`
  - `node teste_jare_integracao.js`
  - existing `teste_falar_reroll_mencao.js`, `teste_engolir.js`, `teste_dedupe.js`, `teste_dedupe_integracao.js`
  - `node --check` on all changed JS files.
  - Confirm `dados/` restored to pre-test snapshot.
- [ ] **Step 5: Commit** if committing.
