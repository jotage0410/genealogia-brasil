# Plano apertado: rodadas curtas e fila guardada

**Opcional.** O normal deste repositório é trabalhar sem teto, até a fila acabar. Este guia é para quem tem plano menor ou quer gastar pouco. Dica de [mikaeldmts](https://github.com/mikaeldmts), no [PR 206](https://github.com/jotage0410/genealogia-brasil/pull/206).

Quem assina o plano maior pode deixar o Claude trabalhando até a fila acabar. Quem está no plano menor, ou no gratuito, bate no limite no meio da busca e perde o fio. A pesquisa não precisa parar por isso. Ela só precisa andar em rodadas.

A ideia é simples: em vez de uma sessão longa que tenta resolver a árvore inteira, a busca vira uma fila guardada em arquivo. Cada rodada pega poucos itens da fila, faz o que der, anota o resultado e para. No dia seguinte, ou quando o limite voltar, a próxima rodada continua de onde a anterior parou. Nada se perde entre uma conversa e outra porque o estado mora nos arquivos, não na conversa.

## Quando oferecer

A pessoa disse que o plano é apertado, pediu para gastar pouco ou o limite cortou a conversa? Ofereça as três formas:

- **Sem teto.** O normal. Segue até a fila acabar.
- **Rodadas curtas.** Poucas buscas por vez, com teto combinado. Bom para plano menor.
- **Só o mapa.** Primeiro levanta onde procurar (cartórios, paróquias, coleções) e deixa a busca por nome para depois, quando houver documento ou data que mire melhor.

A escolha é dela. Quem não disser nada segue sem teto.

## A fila

Guarde a fila em `minha-familia/fila.md`, um item por linha, com o que procurar, onde, e o que já foi tentado:

```markdown
- [ ] certidão de óbito da avó materna, cartório da cidade onde ela morreu, ano aproximado 2006
- [ ] batismo do avô paterno, paróquia da cidade dele, década de 1940
- [x] cartórios da cidade da mãe: mapeados, lista no dossiê
- [x] nome da avó paterna na internet: nada, não repetir
```

Item feito ganha o resultado na mesma linha, inclusive quando o resultado é nada. Busca vazia anotada é o que impede a rodada seguinte de gastar de novo no mesmo lugar.

## A rodada

1. Abra a fila e pegue os primeiros itens pendentes, até o teto combinado. Cinco buscas por rodada é um começo razoável para plano apertado. Quem tem folga pode pôr dez.
2. Faça só aquilo. Achou um caminho novo no meio? Anote na fila e siga. Não abra outra frente porque apareceu uma pista boa, a pista fica guardada.
3. Antes de parar, atualize a fila e o dossiê: o que foi tentado, o que voltou, o que mudou de grau de prova.
4. Conte para a pessoa só o que importa: achado novo, beco sem saída que muda o plano, ou a próxima decisão que é dela. Rodada sem novidade não precisa de relatório longo. Um "rodei as cinco, nada novo, a fila segue" basta.

## Que item vai primeiro

Com teto, a ordem da fila decide o que a rodada rende. Em 25 e 26/12/2026 contamos 141 tentativas de uma pesquisa. Cada tentativa era uma pergunta por um caminho. Os caminhos principais:

| Caminho | Tentativas | Acharam algo novo que ficou de pé |
|---|---|---|
| Reler papel que a família já tinha | 6 | 6 |
| Perguntar a um parente | 4 | 4 |
| Abrir a imagem a partir da ficha do índice | 9 | 7 |
| Diário Oficial e Diário da Justiça | 7 | 3 |
| Fichas do FamilySearch, pelos pais ou pelo cônjuge | 14 | 3 |
| Fichas do FamilySearch, pelo nome da própria pessoa | 10 | 1 |
| Texto das páginas, dentro de um livro só | 14 | 1 |
| Texto das páginas, no estado ou no site inteiro | 26 | 1 |
| Buscador comum, jornal e revista da região | 7 | 0 |

Monte a fila nesta ordem:
1. Papel de casa que ninguém releu, e pergunta a parente.
2. Ficha do índice que já apareceu e cuja imagem ninguém abriu.
3. Busca pelos pais, com o nome do filho em branco.
4. Busca dentro do livro certo.
5. Busca solta no site inteiro, por último.

Exemplo inventado: a fila de Bento Jatobá tem "procurar Rita Curió no Brasil inteiro" e "abrir a imagem do casamento de Simão, que só vi no índice". A segunda vai primeiro: custa uma página e pode trazer os pais dos noivos.

*Engana:* é uma pesquisa só, com poucas tentativas, e quem classificou fomos nós. Onde o jornal está bem digitalizado, a ordem muda. E a busca dentro de um livro rendeu bem mais num dia que ficou fora desta conta. Anote o resultado de cada item: depois de umas rodadas, a sua própria fila mostra o que rende. Dica de [viniciusdsandrade](https://github.com/viniciusdsandrade), no [PR 329](https://github.com/jotage0410/genealogia-brasil/pull/329).

## O que economiza de verdade

O gasto maior não está na busca, está em reler. Três hábitos cortam a conta sem cortar a pesquisa:

**Não reabra o que já foi lido.** Se um livro ou uma lista já passou pela conferência de nomes, o resultado está anotado. Voltar nele só com motivo novo, por exemplo um sobrenome que entrou na lista depois.

**Mire antes de varrer.** Nome comum sem data nem cidade é o jeito mais caro de procurar. Uma certidão em casa, um ano aproximado ou a cidade certa transformam uma varredura de centenas de páginas em uma busca de minutos. Quando faltar mira, a rodada certa é a de mapear onde procurar e preparar as perguntas para o parente mais velho, não a de sair buscando nome.

**Guarde o zero.** "Não achei" com o caminho anotado vale tanto quanto um achado, porque ninguém paga para descobrir o mesmo vazio duas vezes. Isso vale para busca na internet, livro folheado e cartório que respondeu que não tem.

## Exemplo inventado

Bento Jatobá sabe o nome dos quatro avós e a cidade de cada um, mas não tem data nenhuma. No modo sem teto, a primeira sessão tentaria os quatro ramos de uma vez e morreria no limite com tudo pela metade.

Em rodadas: a primeira só mapeia cartórios e paróquias das quatro cidades e deixa as perguntas prontas para a tia mais velha. Bento volta com dois anos de falecimento que a tia lembrava. A segunda rodada mira as certidões de óbito desses dois avós, que costumam trazer a filiação. A terceira segue o ramo que abriu. Em três rodadas curtas, a árvore subiu um degrau com prova, e nenhuma sessão bateu no teto.

## Quando não usar

Se a pessoa tem plano com folga e quer resolver numa sentada, rodada curta só atrasa. E se a busca depende de um livro que só abre com a conta dela no navegador, a rodada precisa dela por perto de qualquer jeito. Nesse caso, combine a rodada para quando ela puder deixar a conta aberta, e use as outras para o que não depende disso.
