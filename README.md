# Dadonho

Bot de Discord para rolagens de dados no chat e para um giro diário de 1 a 1000, com ranking e bônus por cargo.

> **Destaque: Giro 1000**  
> No canal configurado, digite `girar`, `girar dado` ou `BORA JOGAR` para fazer seu giro diário (1 a 1000). Quem chega em **1000** entra para o ranking do servidor.

![Exemplo do Dadonho no Discord](docs/screenshot.png)

## Adicionar ao Discord

[![Adicionar ao Discord](https://img.shields.io/badge/Discord-Convidar%20o%20Dadonho-5865F2?logo=discord&logoColor=white)](https://discord.com/oauth2/authorize?client_id=1563048508066365551&permissions=199680&integration_type=0&scope=bot+applications.commands)

> Clique no botão acima para adicionar o Dadonho ao seu servidor.

## O que o Dadonho faz

### Rolagens no chat
No canal configurado, o Dadonho lê as mensagens e responde quando encontra uma rolagem (as mensagens normais são ignoradas).

| Tipo | Exemplo | O que faz |
|---|---|---|
| Rolagem básica | `d20`, `2d6` | Rola dados |
| Modificadores | `1d20+5`, `2d6-1` | Soma/subtrai ao resultado |
| Rótulo | `d20+5 to hit` | Mantém um rótulo no resultado |
| Manter maiores | `4d6kh3` | Rola 4d6 e mantém os 3 maiores |
| Manter menores | `4d6kl2` | Mantém os 2 menores |
| Descartar | `2d20dl1`, `4d6d1` | Descarta o(s) menor(es) |
| Explosão | `1d20!`, `1d6!5` | Rola de novo ao atingir o limite |
| Repetição | `6#4d6kh3` | Repete a rolagem várias vezes |
| Sucessos | `4d10>>8` | Conta quantos dados passaram do limite |
| Comparação | `d20+5 >= 15` | Retorna sucesso/falha |
| Fate/Fudge | `4dF` | Rola dados Fate (-1, 0, +1) |
| Inline | `ataque [d20+5] dano [2d6+3]` | Várias rolagens na mesma mensagem |
| Cálculo | `r204+434-23` | Cálculo rápido (`+ - * /` e parênteses) |

### Giro diário (1 a 1000)
- Sorteia um número de **1 a 1000**.
- Cooldown de **24 horas** por usuário.
- Pode receber **bônus por cargo** (configurável), somado ao resultado (limite de 1000).
- Registra no ranking quando o resultado final é **1000**.
- Modo sem meme por usuário (`/semmeme`) para ocultar as frases.

### Ranking
- Mostra os jogadores do servidor com mais resultados **1000**.

## Comandos

### Jogadores
| Comando | Descrição |
|---|---|
| `/girar` | Realiza o giro diário (1–1000). Também pode digitar `girar` no canal configurado. |
| `/rank` | Mostra o ranking de resultados 1000 do servidor. |
| `/semmeme` | Ativa/desativa as frases do giro (preferência pessoal). |
| `/help` | Mostra a lista de comandos. |

### Configuração (Administrador)
| Comando | Descrição |
|---|---|
| `/configurar canal:#canal` | Define o canal onde o bot responde rolagens e o giro. |
| `/bonus ativar` | Ativa os bônus por cargo. |
| `/bonus desativar` | Desativa os bônus por cargo. |
| `/bonus adicionar cargo:@Cargo valor:N` | Define o bônus de um cargo (1–999). |
| `/bonus remover cargo:@Cargo` | Remove o bônus de um cargo. |
| `/bonus listar` | Lista os bônus configurados. |

### Administração (Administrador)
| Comando | Descrição |
|---|---|
| `/resetgiro usuario:@Usuario` | Libera o giro diário de um jogador. |
| `/girofeito usuario:@Usuario` | Aplica 24h de espera ao giro de um jogador. |

## Como usar

1. Um administrador configura o canal com `/configurar`.
2. No canal configurado, os membros podem:
   - digitar `girar` (ou `girar dado` / `BORA JOGAR`) para o giro diário;
   - digitar rolagens como `d20+5`, `4d6kh3`, `6#4d6` etc.;
   - usar `r204+434-23` para contas rápidas.
3. Fora do canal configurado, o bot não responde rolagens/giro (os comandos de administração continuam funcionando).

## Configuração do bot (auto-hospedagem)

### Pré-requisitos
- [Node.js](https://nodejs.org/) 18+ (recomendado 20+)
- Uma aplicação/bot criada no [Discord Developer Portal](https://discord.com/developers/applications)

### Instalação
```bash
git clone https://github.com/MuriloPerastro/Dadonho.git
cd Dadonho
npm install
```

### Configuração
1. Copie o arquivo de exemplo e preencha os valores:
   ```bash
   copy .env.example .env
   ```
   (No Linux/macOS: `cp .env.example .env`)

2. Edite o `.env`:
   ```env
   DISCORD_TOKEN=seu_token_aqui
   CLIENT_ID=id_da_aplicacao_aqui
   ```

3. No Discord Developer Portal, em **Bot**, ative o **Message Content Intent** (necessário para ler rolagens e gatilhos no chat).

4. Convide o bot ao servidor com permissões de **Ver canais**, **Enviar mensagens**, **Ler histórico de mensagens** e **Usar comandos de aplicação**.

### Executando
Registrar os comandos (rode ao instalar e sempre que comandos mudarem):
```bash
npm run register
```

Iniciar o bot:
```bash
npm start
```

### Deixar rodando no PC (Windows/PM2)
```bash
npm install -g pm2 pm2-windows-startup
pm2-startup install
pm2 start index.js --name dadonho
pm2 save
```

## Estrutura do projeto

```text
.
├── comandos/                 # Comandos slash (um arquivo por comando)
├── dados/                    # Dados persistidos em JSON (runtime)
├── utils/                    # Regras de negócio e utilitários
│   └── parser/               # Parser/avaliador de rolagens e expressões
├── docs/                     # Imagens e documentação
├── index.js                  # Entrada do bot
├── registrar-comandos.js     # Registro dos comandos slash
└── package.json
```

## Observações

- Os dados são armazenados em arquivos JSON na pasta `dados/`. Faça backup se for importante.
- O cooldown do giro é global por usuário.
- O ranking e as configurações de canal/bônus são por servidor.

## Contato

- Autor: Murilo Perastro
- E-mail: muriloperastro@gmail.com

## Inspiração

Projeto inspirado no [Rollem](https://github.com/rollem-discord/rollem-discord).

## Licença

[MIT](LICENSE)


