# Dadonho

Bot de Discord para rolagens de dados no chat e para um The 1000 (giro diário de 1 a 1000), com galeria de figures colecionáveis e bônus por cargo.

> **Destaque: The 1000**  
> No canal configurado, digite \girar\, \girar dado\ ou \BORA JOGAR\ para fazer seu giro diário (1 a 1000). Quem chega em **1000** entra para a história. Eventos raros podem desbloquear figures na sua galeria.

## Adicionar ao Discord

[![Adicionar o Dadonho ao Discord](https://img.shields.io/badge/ADICIONAR%20AO%20DISCORD-5865F2?style=for-the-badge&logo=discord&logoColor=white)](https://discord.com/oauth2/authorize?client_id=1563048508066365551&permissions=199680&integration_type=0&scope=bot+applications.commands)

Clique no botão acima para adicionar o Dadonho ao seu servidor.

![Exemplo do Dadonho no Discord](docs/screenshot.png)

## O que o Dadonho faz

### Rolagens no chat
O Dadonho lê as mensagens e responde quando encontra uma rolagem (as mensagens normais são ignoradas). As rolagens funcionam em **qualquer canal**.

| Tipo | Exemplo | O que faz |
|---|---|---|
| Rolagem básica | \d20\, \2d6\ | Rola dados |
| Modificadores | \1d20+5\, \2d6-1\ | Soma/subtrai ao resultado |
| Rótulo | \d20+5 to hit\ | Mantém um rótulo no resultado |
| Manter maiores | \4d6kh3\ | Rola 4d6 e mantém os 3 maiores |
| Manter menores | \4d6kl2\ | Mantém os 2 menores |
| Descartar | \2d20dl1\, \4d6d1\ | Descarta o(s) menor(es) |
| Explosão | \1d20!\, \1d6!5\ | Rola de novo ao atingir o limite |
| Repetição | \6#4d6kh3\ | Repete a rolagem várias vezes |
| Sucessos | \4d10>>8\ | Conta quantos dados passaram do limite |
| Comparação | \d20+5 >= 15\ | Retorna sucesso/falha |
| Fate/Fudge | \4dF\ | Rola dados Fate (-1, 0, +1) |
| Inline | \taque [d20+5] dano [2d6+3]\ | Várias rolagens na mesma mensagem |
| Cálculo | \204+434-23\ | Cálculo rápido (\+ - * /\ e parênteses) |

### Giro diário (1 a 1000)
- Sorteia um número de **1 a 1000**.
- Cooldown de **24 horas** por usuário.
- Pode receber **bônus por cargo** (configurável), somado ao resultado (limite de 1000).
- Quando o resultado final é **1000**, registra o feito.
- Eventos raros no giro podem desbloquear **figures colecionáveis**.
- Modo sem meme por usuário (\/semmeme\) para ocultar as frases.

### Galeria de figures
- Cada jogador tem uma galeria pessoal no servidor (comando \/ficha\).
- Algumas figures são desbloqueadas por número (ex.: cair 67) e outras por eventos raros do giro.

## Comandos

### Jogadores
| Comando | Descrição |
|---|---|
| \/girar\ | Realiza o giro diário (1-1000). Também pode digitar \girar\ no canal configurado. |
| \/ficha\ | Mostra sua galeria de figures colecionáveis. |
| \/ficha usuario:@Usuario\ | Mostra a galeria de outro jogador. |
| \/semmeme\ | Ativa/desativa as frases do giro (preferência pessoal). |
| \/help\ | Mostra a lista de comandos. |

### Configuração (Administrador)
| Comando | Descrição |
|---|---|
| \/configurar canal:#canal\ | Define o canal do The 1000 (giro). |
| \/bonus ativar\ | Ativa os bônus por cargo. |
| \/bonus desativar\ | Desativa os bônus por cargo. |
| \/bonus adicionar cargo:@Cargo valor:N\ | Define o bônus de um cargo (1-999). |
| \/bonus remover cargo:@Cargo\ | Remove o bônus de um cargo. |
| \/bonus listar\ | Lista os bônus configurados. |
| \/colecao desbloquear\ | Desbloqueia uma figure para um usuário (admin). |
| \/colecao bloquear\ | Bloqueia/remove uma figure de um usuário (admin). |
| \/colecao ver\ | Vê a coleção de um usuário (admin). |

### Administração (Administrador)
| Comando | Descrição |
|---|---|
| \/resetgiro usuario:@Usuario\ | Libera o giro diário de um jogador. |
| \/girofeito usuario:@Usuario\ | Aplica 24h de espera ao giro de um jogador. |

## Como usar

1. Um administrador configura o canal do jogo com \/configurar\.
2. No canal configurado, os membros podem digitar \girar\ (ou \girar dado\ / \BORA JOGAR\) para o giro diário (1–1000).
3. Em qualquer canal, os membros podem usar rolagens e contas como \1d3\, \2#1d20+4+2+23\, \434-34\, \d20+5\, \[2d6+3]\.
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

