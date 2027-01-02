# Dadonho

Bot de Discord para rolagens de dados no chat e para um The 1000 (giro diário de 1 a 1000), com galeria de figures colecionáveis e bônus por cargo.

> **Destaque: The 1000**
> No canal configurado, digite `girar`, `girar dado` ou `BORA JOGAR` para fazer seu giro diário (1 a 1000). Quem chega em **1000** entra para a história. Eventos raros podem desbloquear figures na sua galeria.

## Adicionar ao Discord

[![Adicionar o Dadonho ao Discord](https://img.shields.io/badge/ADICIONAR%20AO%20DISCORD-5865F2?style=for-the-badge&logo=discord&logoColor=white)](https://discord.com/oauth2/authorize?client_id=1563048508066365551&permissions=199680&integration_type=0&scope=bot+applications.commands)

Clique no botão acima para adicionar o Dadonho ao seu servidor.

![Exemplo do Dadonho no Discord](docs/screenshot.png)

## O que o Dadonho faz

### Rolagens no chat

O Dadonho lê as mensagens e responde quando encontra uma rolagem (as mensagens normais são ignoradas). As rolagens funcionam em **qualquer canal**.

| Tipo | Exemplo | O que faz |
|---|---|---|
| Rolagem básica | `d20`, `2d6`, `d20+5`, `2d6-1` | Rola os dados e soma/subtrai modificadores |
| Rótulo | `d20+5 to hit` | Mantém um rótulo no resultado |
| Manter maiores | `4d6kh3`, `4d6k3` | Rola 4d6 e mantém os 3 maiores |
| Manter menores | `4d6kl2` | Mantém os 2 menores |
| Descartar menores | `2d20dl1`, `4d6d1` | Descarta o(s) menor(es) |
| Descartar maiores | `2d20dh1` | Descarta o(s) maior(es) |
| Explosão | `1d20!`, `1d6!5` | Rola de novo ao atingir o limite (o dado ou o valor informado) |
| Sem ordenação | `4d6ns` | Mostra os dados na ordem em que saíram |
| Crítico | `4d6c19` | Destaca em negrito os dados iguais ou maiores que 19 |
| Ajuste por dado | `4d6--2`, `4d6++2` | Subtrai/soma o valor em cada dado individualmente |
| Repetição | `6#4d6kh3` | Repete a rolagem de 1 a 100 vezes |
| Spoiler | `s#4d6` | Mostra o resultado dentro de um spoiler |
| Sucessos | `4d10>>8`, `10d6 << 3` | Conta quantos dados são maiores/iguais ou menores/iguais ao limite |
| Comparação | `d20+5 >= 15` | Retorna sucesso ou falha (aceita `<`, `<=`, `>`, `>=`, `=`) |
| Fate/Fudge | `4dF` | Rola dados Fate (-, 0, +) |
| Burning Wheel | `B6`, `G6`, `W6`, `B6!` | Conta sucessos em dados de 6 lados (B=4+, G=3+, W=2+) |
| Inline | `ataque [d20+5] dano [2d6+3]` | Várias rolagens na mesma mensagem |
| Cálculo | `r204+434-23`, `& 2+2` | Conta rápida com `+ - * /` e parênteses |

Limites: até 100 dados por mensagem, dados com no mínimo 2 lados (ou `dF`) e expressão de até 300 caracteres. O Dadonho responde no formato `` ` resultado ` ⟵ [dados] fórmula `` e inclui o botão **Rolar de novo**, que repete a mesma rolagem sem apagar a resposta original. Ao clicar no botão, a nova resposta marca com `@` quem clicou.

O usuário `593132607928270888` (`jare`) tem tratamento especial nas rolagens e no botão **Rolar de novo**: a resposta demora 5 segundos ou mais, ganha uma provocação própria no final e usa `jare` no texto em vez de `<@id>`, sem pingar. O usuário `456958373154258945` (`daniel`) também usa `daniel` no texto em vez de `<@id>` no botão **Rolar de novo**, sem pingar.

### Giro diário (1 a 1000)

- Sorteia um número de **1 a 1000**.
- Cooldown de **24 horas** por usuário.
- Pode receber **bônus por cargo** (configurável), somado ao resultado (limite de 1000).
- Quando o resultado final é **1000**, registra o feito.
- Eventos raros no giro podem desbloquear **figures colecionáveis**.
- Modo sem meme por usuário (`/semmeme`) para ocultar as frases.
- Todas as mensagens do The 1000 marcam o jogador com `@` (`<@id>`) em vez de usar o nome, então o nome exibido é sempre o atual mesmo se a pessoa trocar de nome. Exceção: os usuários `593132607928270888` (`jare`) e `456958373154258945` (`daniel`) são chamados de `jare`/`daniel`, sem ping.
- Quem tenta girar antes da hora recebe uma das **158 frases de cooldown**, com gritaria, xingamento, marcação do jogador, menções ao dono/autoridade do servidor, referências a quem girou antes (e ao tempo restante dele) e frases que falam de demora.
- Algumas frases de demora fazem o Dadonho esperar cerca de **5 segundos** antes de responder, como se estivesse acordando.
- Depois de **60% das mensagens do The 1000** (resultado e cooldown/punição), o Dadonho envia uma **mensagem separada só com um emoji customizado do servidor**, escolhido de acordo com o contexto da frase. O modo `/semmeme` não usa emojis.
- **Dado engolido:** quando o resultado é **30 ou menos**, há **10% de chance** de o Dadonho responder `eita, engoli o dado, sem meme volta em umas 6 horas que te passo o valor` sem mostrar o número. Exatamente **6 horas depois**, ele marca quem girou (para o `jare` e o `daniel`, chama `jare`/`daniel` sem ping) e entrega o valor: `foi mlal ta dificil de ler mas deu X, desculpa a demora hoje foi foda`. As entregas pendentes ficam salvas em `dados/dados_engolidos.json` e são retomadas se o bot reiniciar. Não acontece no modo `/semmeme`.
- Insistir no cooldown após a **2ª tentativa bloqueada** aplica **50 horas** de espera; tentar de novo durante essas 50h aumenta para **100 horas**. O castigo zera ao girar com sucesso, ao vencer o cooldown ou com `/resetgiro` / `/girofeito`.
- O usuário `1035986117251575808` ("indiano neto") tem **13 frases exclusivas** e só recebe essas frases quando gira (sem frases normais e sem eventos de colecionável). Duas delas enviam a imagem `assets/the-huck.jpg` marcando o jogador. No cooldown/punição e no modo `/semmeme` continuam valendo as regras normais.
- O usuário `593132607928270888` (`jare`, jacaré baiano artista) tem **frases próprias** no giro, cooldown, punição e rolagens/reroll (baiano, artista, camisa de Dandadan, Instagram `jarepincel`, artes pro Solkão, jacaré e Dragon Ball), é chamado de `jare` **sem ping** e o Dadonho espera **5 a 8 segundos** antes de responder a ele. As piadas nunca dizem que ele é mau artista nem que IA desenha melhor.
- O usuário `456958373154258945` (`daniel`) tem **40 frases exclusivas** no giro (lactose, "como tá o trampo?", xingamento, elogio, passivo-agressivo, elogio disfarçado de ofensa, risada e a piada da fruta do Loki com One Piece lvl 1) e só recebe essas frases quando gira (sem frases normais e sem eventos de colecionável). É chamado de `daniel` **sem ping** no bot. No cooldown/punição e no modo `/semmeme` continuam valendo as regras normais.

### Galeria de figures

- Cada jogador tem uma galeria pessoal no servidor (comando `/ficha`).
- Algumas figures são desbloqueadas por número (ex.: cair 67) e outras por eventos raros do giro.

## Comandos

### Jogadores

| Comando | Descrição |
|---|---|
| `/girar` | Realiza o giro diário (1-1000). Também pode digitar `girar` no canal configurado. |
| `/ficha` | Mostra sua galeria de figures colecionáveis. |
| `/ficha usuario:@Usuario` | Mostra a galeria de outro jogador. |
| `/semmeme` | Ativa/desativa as frases do giro (preferência pessoal). |
| `/help` | Mostra a lista de comandos. |

### Configuração (Administrador)

| Comando | Descrição |
|---|---|
| `/falar mensagem:texto` | Faz o Dadonho enviar a mensagem no canal sem mostrar o uso do comando (menções a usuários liberadas; sem `@everyone`/cargos). |
| `/configurar canal:#canal` | Define o canal do The 1000 (giro). |
| `/bonus ativar` | Ativa os bônus por cargo. |
| `/bonus desativar` | Desativa os bônus por cargo. |
| `/bonus adicionar cargo:@Cargo valor:N` | Define o bônus de um cargo (1-999). |
| `/bonus adicionar-varios lista:@Cargo1 5, @Cargo2 10` | Define o bônus de vários cargos de uma vez. |
| `/bonus remover cargo:@Cargo` | Remove o bônus de um cargo. |
| `/bonus listar` | Lista os bônus configurados. |
| `/colecao desbloquear` | Desbloqueia uma figure para um usuário (admin). |
| `/colecao bloquear` | Bloqueia/remove uma figure de um usuário (admin). |
| `/colecao ver` | Vê a coleção de um usuário (admin). |

No `/bonus adicionar-varios`, separe cada cargo por vírgula, ponto e vírgula ou quebra de linha. O cargo pode ser informado por menção (`@Cargo`), ID ou nome, e o valor vai de 1 a 999. Exemplos: `@Cargo1 5, @Cargo2 10`, `Cargo_1 1; Cargo_2 2` ou `Cargo VIP: 7`.

### Administração (Administrador)

| Comando | Descrição |
|---|---|
| `/resetgiro usuario:@Usuario` | Libera o giro diário de um jogador. |
| `/girofeito usuario:@Usuario` | Aplica 24h de espera ao giro de um jogador. |

## Persistência das configurações

O canal do The 1000, o status dos bônus e os cargos com bônus são salvos em `dados/configuracoes.json` **e também em uma mensagem de backup no Discord**. Se um deploy apagar a pasta `dados/`, o Dadonho restaura as configurações automaticamente ao iniciar.

- O backup é feito em um canal chamado `dadonho-config` (se existir), no canal definido em `DADONHO_CONFIG_CHANNEL_ID` ou no primeiro canal onde o bot pode enviar mensagens.
- Para um lugar fixo e fácil de achar, crie um canal privado `#dadonho-config` e dê ao bot permissão de ver, enviar e ler mensagens.
- Para o Dadonho descobrir a pessoa com o maior cargo do servidor (e não só o dono), ative **Server Members Intent** no Discord Developer Portal e defina `DADONHO_MEMBERS_INTENT=true` no `.env`.

## Frases com IA (opcional)

Com `DADONHO_IA=true` e uma chave em `IA_API_KEY`, o Dadonho tenta gerar as frases do giro comum e do cooldown usando o histórico recente do canal configurado (as últimas 60 mensagens de pessoas, guardadas em `dados/historico_canal.json`). Se a API falhar, estourar o limite ou a IA estiver desligada, ele usa as frases fixas normalmente.

- As frases exclusivas do jare, do Daniel e do usuário especial, os eventos de colecionável, as punições e o modo sem meme continuam fixos.
- O endpoint, o modelo e os limites ficam no `.env` (veja `.env.example`): `IA_API_URL`, `IA_MODEL`, `IA_TIMEOUT_MS`, `IA_MAX_POR_MINUTO` e `IA_MAX_POR_DIA`.
- As mensagens recentes do canal são enviadas ao provedor da IA a cada chamada e ficam salvas em `dados/historico_canal.json`.
- Nunca coloque a chave da API no GitHub; use as variáveis de ambiente da hospedagem.

## Como usar

1. Um administrador configura o canal do jogo com `/configurar`.
2. No canal configurado, os membros podem digitar `girar` (ou `gira`, `gira ai`, `roda`, `jira`, `girar dado` / `BORA JOGAR`) para o giro diário (1–1000).
3. Em qualquer canal, os membros podem usar rolagens e contas como `1d20`, `4d6kh3`, `6#4d6kh3`, `2#1d20+4+2+23`, `r434-34`, `d20+5 >= 15` e `ataque [d20+5] dano [2d6+3]`.
4. O The 1000 fica restrito ao canal configurado; as rolagens não.

## Hospedagem na nuvem

O Dadonho está hospedado no **Wispbyte**, ficando online 24/7.

## Contato

- Autor: Murilo Perastro
- E-mail: muriloperastro@gmail.com

## Inspiração

Projeto inspirado no [Rollem](https://github.com/rollem-discord/rollem-discord).

## Licença

[MIT](LICENSE)
