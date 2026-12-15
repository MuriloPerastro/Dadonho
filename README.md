# Dadonho

Bot de Discord para rolagens de dados no chat e para um giro diário de 1 a 1000, com ranking e bônus por cargo.

> **Destaque: Giro 1000**  
> No canal configurado, digite `girar`, `girar dado` ou `BORA JOGAR` para fazer seu giro diário (1 a 1000). Quem chega em **1000** entra para o ranking do servidor.

## Adicionar ao Discord

[![Adicionar o Dadonho ao Discord](https://img.shields.io/badge/ADICIONAR%20AO%20DISCORD-5865F2?style=for-the-badge&logo=discord&logoColor=white)](https://discord.com/oauth2/authorize?client_id=1563048508066365551&permissions=199680&integration_type=0&scope=bot+applications.commands)

Clique no botão acima para adicionar o Dadonho ao seu servidor.

![Exemplo do Dadonho no Discord](docs/screenshot.png)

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

## Hospedagem na nuvem

> Em andamento.
> 
> Estou procurando uma forma de deixar o Dadonho online na nuvem 24/7.

<!-- TODO: definir plataforma de hospedagem e passos -->

## Contato

- Autor: Murilo Perastro
- E-mail: muriloperastro@gmail.com

## Inspiração

Projeto inspirado no [Rollem](https://github.com/rollem-discord/rollem-discord).

## Licença

[MIT](LICENSE)
