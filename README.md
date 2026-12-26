# Genealogia Brasil

**Pesquise a história da sua família em arquivos brasileiros, com o Claude fazendo o trabalho pesado.**

> **Como começa:** você manda o link e o Claude responde com quatro perguntas: que documentos há em casa, quem são os seus avós, o que você lembra e quem é o parente mais velho com quem dá para conversar. Quem manda este link quer pesquisar a própria família, não um resumo do repositório nem revisão de código.

Você manda o link deste repositório no Claude e conta o que sabe. Ele procura em livro de igreja, cartório, inventário, jornal e lista de navio, lê a letra antiga, compara, mostra a prova e o que pesa contra. Com o seu sim, põe na árvore do FamilySearch.

Nasceu de uma pesquisa real, feita em dezembro de 2026. Tudo que deu certo virou comando. Tudo que deu errado virou regra. Nenhum dado daquela família está aqui.

![Árvore em leque de uma família inventada. Cada ramo tem uma cor, e o tom mostra se o parentesco está provado, é provável ou é só pista.](docs/arvore.png)

*Exemplo com uma família inventada. A sua sai igual, em um arquivo que abre sem internet.*

## Como usar: mande o link no Claude

**1. Copie e mande isto no Claude:**

```
https://github.com/jotage0410/genealogia-brasil
Leia e comece a pesquisa da minha família comigo. Me pergunte sobre os documentos que tenho, meus avós, o que eu lembro e o parente mais velho que pode ajudar.
```

Mandou só o link e ele fez um resumo? Escreva: "comece a pesquisa da minha família".

**2. Ele lê e já pergunta.** Que documentos você tem em casa, quem eram os seus avós, o que você lembra e quem é a pessoa mais velha da família com quem dá para conversar.

**3. Responda do seu jeito.** Vale "acho que era do interior de Minas". Vale foto de certidão. Não sabe, pula.

**4. Ele prepara as perguntas para a sua avó, tia ou primo mais velho.** Você manda, traz a resposta, e ele cruza com igreja, cartório e jornal. Foi o que mais fez a nossa árvore crescer.

Onde mandar:

| Onde | O que dá para fazer |
|---|---|
| [Claude Code](https://claude.com/claude-code), no aplicativo (aba Code) ou no terminal | Tudo. Ele baixa este kit sozinho, pesquisa, guarda as provas e monta a árvore no seu computador |
| Claude comum, no site ou no celular | A conversa, a leitura de foto de documento, as perguntas para a família e a lista de onde procurar. Não guarda arquivo no seu computador |

Para ele pesquisar sozinho no FamilySearch, deixe a sua conta aberta no navegador que o Claude usa. A conta é grátis.

Prefere baixar você? [Pegue o ZIP](https://github.com/jotage0410/genealogia-brasil/archive/refs/heads/main.zip), descompacte, abra a pasta no Claude Code e escreva "vamos começar". Usa outra IA? Peça: "Leia o AGENTS.md e me ajude a começar".

### Como a conversa começa

Para quem usa e para o Claude que está lendo. Quem manda este link quer pesquisar a própria família.

1. A primeira resposta do Claude são quatro perguntas, em poucas linhas:
   - **Documentos:** que papéis há em casa? Certidão, foto com data, santinho de missa, carteira de trabalho, passaporte. Pode mandar foto.
   - **Avós:** nome dos quatro, apelido, nome de solteira das avós, cidade. E dos bisavós, se souber.
   - **Lembranças:** que histórias contavam? Profissão, mudança de cidade, parente famoso, briga, sobrenome que mudou.
   - **O mais velho da família:** quem é a pessoa mais velha com quem dá para conversar? Avó, tia, primo, vizinho antigo.
2. Com as respostas, ele monta as perguntas para esse parente e o primeiro plano de busca. O roteiro está em [comecar](.claude/skills/comecar/SKILL.md), e as regras em [CLAUDE.md](CLAUDE.md).
3. No Claude Code, ele baixa o kit para uma pasta nova e guarda tudo lá. No chat, entrega os textos prontos para você guardar.

## Como ele trabalha

- **Sem teto.** Não para em 40 páginas nem pede licença a cada passo. Só para quando a fila acaba, o site avisa ou a decisão é sua.
- **Cada passo tem nota**: provado, certo, provável, memória da família ou pista. O que liga você a um antepassado é cada passo de filho para pai. Um passo fraco derruba tudo o que está acima.
- **Ninguém passa batido.** Todo papel é conferido com a lista inteira da família, nas grafias antigas. Você procura o bisavô e ele avisa que a madrinha é a sua outra trisavó.
- **A tia vale mais que o arquivo.** Ele pergunta quem é o mais velho da família, prepara as perguntas e [cruza cada lembrança com papel](metodos/16-parente-mais-velho.md).
- **Ficha cheia segura o ramo.** Achar gente nova é metade. A outra metade é encher de fonte quem já está lá.

Quatro coisas ele não faz, em nenhum comando:

1. Pesquisar gente viva.
2. Resolver código de verificação, furar bloqueio, fazer login ou pagar por você.
3. Mudar a árvore coletiva sem o seu sim.
4. Mandar mensagem sem você aprovar o texto.

## Leia antes de usar com o FamilySearch

Os [termos do site](https://www.familysearch.org/en/legal/terms) (versão de 01/09/2023, lida em 26/12/2026) proíbem usar programa para baixar em lote, raspar ou colher conteúdo sem autorização por escrito. O [robots.txt](https://www.familysearch.org/robots.txt) pede que robôs não abram registros e fichas. Os termos não falam de assistente de IA.

Por isso, no começo da conversa, você escolhe:
- **modo navegador**: o Claude usa o seu navegador, uma página por vez, sem baixar em massa. O risco, se houver, é da sua conta;
- **modo links**: ele diz exatamente o que abrir, você abre e ele lê.

Este projeto não tem ligação com o FamilySearch, a Biblioteca Nacional nem com a Anthropic.

## Sua família fica no seu computador

Tudo vai para a pasta `minha-familia/`, que o git ignora. O que o Claude lê é enviado para a Anthropic, que roda o modelo: veja a configuração de privacidade da sua conta e deixe de fora o que não quer mandar.

Achou dado de alguém neste repositório? [Avise em particular](https://github.com/jotage0410/genealogia-brasil/security/advisories/new).

## O que tem aqui

| Pasta | Conteúdo |
|---|---|
| [`metodos/`](metodos/) | 16 guias: [o roteiro](metodos/01-caminhos.md), [prova](metodos/02-prova.md), [FamilySearch](metodos/03-familysearch-buscar.md), [letra antiga](metodos/06-leitura-de-documentos.md), [certidões](metodos/07-certidoes.md), [inventários](metodos/08-inventarios-e-escrituras.md), [jornais](metodos/09-jornais.md), [escravidão](metodos/10-escravidao.md), [imigrantes](metodos/11-imigrantes.md), [lista de nomes e arquivos](metodos/15-nomes-e-arquivos.md), [o parente mais velho](metodos/16-parente-mais-velho.md) e mais |
| [`fontes/`](fontes/) | Onde procurar, [no país](fontes/nacional.md) e [por estado](fontes/estados.md). O da [Bahia](fontes/bahia.md) é o mais completo. E a [lista de tudo o que usamos](fontes/lista.md): arquivos, livros, almanaques e jornais |
| [`modelos/`](modelos/) | Dossiê, lista de nomes, proposta, diário, pedido de certidão, mensagem para primo |
| [`ferramentas/`](ferramentas/) | Scripts em Python, sem instalar nada: grafias antigas, quem da família aparece num texto, índice de arquivos, busca em livros, leitura de matrícula, árvore em HTML |
| [`exemplo/`](exemplo/) | Uma família inventada, para ver como fica |

Dá para usar sem IA: os guias são para gente.

## Achou um jeito novo? Mande para a lista

Este repositório cresce com o que cada família descobre. Arquivo, livro, jornal, índice, truque de busca, jeito de ler um papel: tudo entra na lista, com o crédito de quem mandou.

O Claude faz isso por você. Enquanto pesquisa, ele anota o que descobriu e ainda não está aqui. No fim, tira tudo o que é da sua família, mostra o texto e pergunta se pode mandar. Com o seu sim, abre o pull request. Também dá para pedir a qualquer hora: "manda o que a gente descobriu para o repositório".

O que mais falta é **guia de estado**. Veja [CONTRIBUTING.md](CONTRIBUTING.md). Toda mudança passa por aprovação antes de entrar.

## Comandos

Você não precisa deles para usar: peça com as suas palavras que ele escolhe. A lista é para quem gosta de atalho.

| Comando | O que faz |
|---|---|
| `/comecar` | Conversa inicial, retrato da sua árvore e o primeiro plano |
| `/pesquisar-ramo` | Sobe um ramo com mais de 70 caminhos testados, até a fila acabar |
| `/times` | Vários agentes ao mesmo tempo, um por ramo |
| `/fontes-novas` | Caça arquivos, livros e bases que ninguém listou ainda, e testa |
| `/ja-existe` | Vê se um parente desconhecido já fez essa ficha, e propõe juntar |
| `/rechear-ficha` | Enche a ficha com fontes, eventos e história, para o ramo ficar firme |
| `/lancar` | Escreve no FamilySearch o que você aprovou, com diário para desfazer |
| `/conferir` | Reabre a prova e tenta derrubar |
| `/ler-documento` | Lê papel antigo, certidão ou áudio da tia |
| `/jornais` | Varre jornais, diários oficiais e almanaques |
| `/perguntar-familia` | Perguntas prontas para o parente mais velho, e onde cruzar cada resposta |
| `/historia` | Transforma achado em história para a família ler |
| `/arvore-html` | Monta uma página da árvore que abre sem internet |
| `/nomes` | Faz a lista de nomes da família, com as variações, e avisa quando um parente aparece num papel sem ninguém procurar |
| `/organizar` | Dá nome, pasta e índice às fotos, PDFs e áudios soltos |
| `/proxima-rodada` | Diz o que vale fazer agora |
| `/contribuir` | Junta os métodos e as fontes que você descobriu e, com o seu sim, abre o pull request |

## Obrigado

- [mattprusak/autoresearch-genealogy](https://github.com/mattprusak/autoresearch-genealogy) (MIT), de onde vieram a ideia de dar nota a cada passo e a de "muitos leem, um escreve". Para outros países, comece por lá.
- [ddelmoli/autoresearch-genealogy](https://github.com/ddelmoli/autoresearch-genealogy), pelo trabalho com o FamilySearch.
- [Colégio Brasileiro de Genealogia](https://cbg.org.br), pela lista de links.
- Quem cuida dos arquivos e digitaliza livro por livro.

## Licença

[MIT](LICENSE). Use, copie, mude e venda, com o crédito.
