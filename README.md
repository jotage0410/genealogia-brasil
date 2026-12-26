# Genealogia Brasil

**Pesquise a história da sua família em arquivos brasileiros, com o Claude fazendo o trabalho pesado.**

Você abre esta pasta no Claude, digita `/comecar` e conta o que sabe. Ele procura em livro de igreja, cartório, inventário, jornal e lista de navio, lê a letra antiga, compara, mostra a prova e o que pesa contra. Com o seu sim, põe na árvore do FamilySearch.

Nasceu de uma pesquisa real, feita em dezembro de 2026. Tudo que deu certo virou comando. Tudo que deu errado virou regra. Nenhum dado daquela família está aqui.

![Árvore em leque de uma família inventada. Cada ramo tem uma cor, e o tom mostra se o parentesco está provado, é provável ou é só pista.](docs/arvore.png)

*Exemplo com uma família inventada. A sua sai igual, em um arquivo que abre sem internet.*

## Comece em 5 minutos

1. [Baixe o ZIP](https://github.com/jotage0410/genealogia-brasil/archive/refs/heads/main.zip) e descompacte. Quem usa git: `git clone https://github.com/jotage0410/genealogia-brasil.git`
2. Abra a pasta no [Claude Code](https://claude.com/claude-code), pelo aplicativo (aba Code) ou pelo terminal.
3. Digite:

```
/comecar meus avós se chamavam ... e eram de ...
```

Para ele pesquisar sozinho no FamilySearch, deixe a sua conta aberta no navegador que o Claude usa. A conta é grátis.

Usa outra IA? Peça: "Leia o AGENTS.md e me ajude a começar".

## Comandos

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
| `/perguntar-familia` | Perguntas prontas para mandar às tias |
| `/historia` | Transforma achado em história para a família ler |
| `/arvore-html` | Monta uma página da árvore que abre sem internet |
| `/nomes` | Faz a lista de nomes da família, com as variações, e avisa quando um parente aparece num papel sem ninguém procurar |
| `/organizar` | Dá nome, pasta e índice às fotos, PDFs e áudios soltos |
| `/proxima-rodada` | Diz o que vale fazer agora |

Não precisa decorar. "Quem eram os pais da minha bisavó?" também funciona.

## Como ele trabalha

- **Sem teto.** Não para em 40 páginas nem pede licença a cada passo. Só para quando a fila acaba, o site avisa ou a decisão é sua.
- **Cada passo tem nota**: provado, certo, provável, memória da família ou pista. O que liga você a um antepassado é cada passo de filho para pai. Um passo fraco derruba tudo o que está acima.
- **Ninguém passa batido.** Todo papel é conferido com a lista inteira da família, nas grafias antigas. Você procura o bisavô e ele avisa que a madrinha é a sua outra trisavó.
- **A tia vale mais que o arquivo.** O passo que mais fez a nossa árvore crescer foi perguntar.
- **Ficha cheia segura o ramo.** Achar gente nova é metade. A outra metade é encher de fonte quem já está lá.

Quatro coisas ele não faz, em nenhum comando:

1. Pesquisar gente viva.
2. Resolver código de verificação, furar bloqueio, fazer login ou pagar por você.
3. Mudar a árvore coletiva sem o seu sim.
4. Mandar mensagem sem você aprovar o texto.

## Leia antes de usar com o FamilySearch

Os [termos do site](https://www.familysearch.org/en/legal/terms) (versão de 01/09/2023, lida em 26/12/2026) proíbem usar programa para baixar em lote, raspar ou colher conteúdo sem autorização por escrito. O [robots.txt](https://www.familysearch.org/robots.txt) pede que robôs não abram registros e fichas. Os termos não falam de assistente de IA.

Por isso o `/comecar` deixa você escolher:
- **modo navegador**: o Claude usa o seu navegador, uma página por vez, sem baixar em massa. O risco, se houver, é da sua conta;
- **modo links**: ele diz exatamente o que abrir, você abre e ele lê.

Este projeto não tem ligação com o FamilySearch, a Biblioteca Nacional nem com a Anthropic.

## Sua família fica no seu computador

Tudo vai para a pasta `minha-familia/`, que o git ignora. O que o Claude lê é enviado para a Anthropic, que roda o modelo: veja a configuração de privacidade da sua conta e deixe de fora o que não quer mandar.

Achou dado de alguém neste repositório? [Avise em particular](https://github.com/jotage0410/genealogia-brasil/security/advisories/new).

## O que tem aqui

| Pasta | Conteúdo |
|---|---|
| [`metodos/`](metodos/) | 15 guias: [o roteiro](metodos/01-caminhos.md), [prova](metodos/02-prova.md), [FamilySearch](metodos/03-familysearch-buscar.md), [letra antiga](metodos/06-leitura-de-documentos.md), [certidões](metodos/07-certidoes.md), [inventários](metodos/08-inventarios-e-escrituras.md), [jornais](metodos/09-jornais.md), [escravidão](metodos/10-escravidao.md), [imigrantes](metodos/11-imigrantes.md), [lista de nomes e arquivos](metodos/15-nomes-e-arquivos.md) e mais |
| [`fontes/`](fontes/) | Onde procurar, [no país](fontes/nacional.md) e [por estado](fontes/estados.md). O da [Bahia](fontes/bahia.md) é o mais completo |
| [`modelos/`](modelos/) | Dossiê, lista de nomes, proposta, diário, pedido de certidão, mensagem para primo |
| [`ferramentas/`](ferramentas/) | Scripts em Python, sem instalar nada: grafias antigas, quem da família aparece num texto, índice de arquivos, busca em livros, leitura de matrícula, árvore em HTML |
| [`exemplo/`](exemplo/) | Uma família inventada, para ver como fica |

Dá para usar sem IA: os guias são para gente.

## Ajude

O que mais falta é **guia de estado**. Você conhece os arquivos do seu? Rode `/fontes-novas` e mande. Veja [CONTRIBUTING.md](CONTRIBUTING.md). Toda mudança entra por pull request e passa por aprovação.

## Obrigado

- [mattprusak/autoresearch-genealogy](https://github.com/mattprusak/autoresearch-genealogy) (MIT), de onde vieram a ideia de dar nota a cada passo e a de "muitos leem, um escreve". Para outros países, comece por lá.
- [ddelmoli/autoresearch-genealogy](https://github.com/ddelmoli/autoresearch-genealogy), pelo trabalho com o FamilySearch.
- [Colégio Brasileiro de Genealogia](https://cbg.org.br), pela lista de links.
- Quem cuida dos arquivos e digitaliza livro por livro.

## Licença

[MIT](LICENSE). Use, copie, mude e venda, com o crédito.
