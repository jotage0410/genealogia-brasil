# FamilySearch: buscar

Conta gratuita. É a maior coleção aberta de registros do Brasil.

## Antes: os termos do site
Lido em 26/12/2026 ([termos](https://www.familysearch.org/en/legal/terms), versão de 01/09/2023):
- uso pessoal e não comercial;
- sem autorização por escrito, não se pode usar programa para baixar em lote, raspar ou colher conteúdo;
- não republicar conteúdo do site em outro lugar sem permissão;
- eles não falam de assistente de IA.

O [robots.txt](https://www.familysearch.org/robots.txt) pede que robôs não abram páginas de registro nem fichas de pessoa.

Por isso o kit tem dois modos (a pessoa escolhe na primeira conversa). Nos dois: uma página por vez, sem baixar em massa, parar em qualquer aviso, não contornar bloqueio nem código. O risco é da conta de quem usa.

## Entrar na conta, pelo aplicativo do Claude
Serve para o modo navegador, no aplicativo de computador, aba Code. O navegador do aplicativo é separado do Chrome e do Safari: estar com a conta aberta neles não basta.

1. A pessoa pede, ou o Claude oferece: "abra o familysearch.org no navegador do aplicativo para eu entrar na minha conta".
2. A página abre ao lado da conversa. **Quem digita o usuário e a senha é a pessoa**, na página, nunca na conversa.
3. Ela escreve "já entrei". O Claude segue na mesma aba.
4. Já há um antepassado falecido na árvore? Ela passa o código da ficha, para ligar em vez de criar outra. O passo a passo está em [lançar](04-familysearch-lancar.md).

**A conta pode sair no meio do trabalho.** Depois de um tempo, o site troca a página pedida pela tela "Entrar no Sistema", em `ident.familysearch.org`. A pessoa entra de novo, e o Claude reabre a ficha para ver o que foi salvo antes de repetir a mudança.

Exemplo inventado: Rita Curió entra na conta, escreve "já entrei" e diz "o Bento Jatobá já está lá, com o código XXXX-XXX: ligue a minha família nele e me mostre antes de salvar".

Testado em 29/12/2026, no aplicativo para Mac. No Windows, não testei. *Engana:* a busca que cai na tela de entrada não é zero, e a mudança pedida naquela hora não foi feita. Dica de [crisovza](https://github.com/crisovza), no [PR 521](https://github.com/jotage0410/genealogia-brasil/pull/521).

## As quatro buscas

| Busca | Para quê | Endereço |
|---|---|---|
| Registros | O índice, por nome | `familysearch.org/pt/search/record/results?q.givenName=NOME&q.surname=SOBRENOME&q.anyPlace=LUGAR` |
| Texto completo | Acha padrinho, testemunha e quem o índice esqueceu | `familysearch.org/pt/search/full-text` |
| Imagens | Folhear o livro pelo lugar e pela data | `familysearch.org/pt/records/images/` |
| Árvore | Ver se alguém já fez a pessoa | `familysearch.org/pt/search/tree/results` |

Na busca de registros também existem `q.fatherGivenName`, `q.fatherSurname`, `q.motherGivenName`, `q.motherSurname`, `q.spouseGivenName`, `q.birthLikeDate.from` e `.to`, e `q.filmNumber` para ficar dentro de um livro.

**Para não montar na mão:** `python3 ferramentas/links.py` escreve os endereços deste guia já preenchidos, para o papel que falta de cada pessoa da árvore. Só tem um nome? `--nome "NOME" --nasceu ANO --lugar "CIDADE, ESTADO"`. Ele não abre nada: quem clica é você, uma busca por vez. Os campos estão também na [lista oficial, em inglês](https://developers.familysearch.org/main/docs/query-terms) (lida em 30/12/2026).

**Filtros do texto completo.** Ele também aceita filtro escrito no endereço, depois de `familysearch.org/pt/search/full-text/results?`. Junte com `&`:

| Filtro | Para quê |
|---|---|
| `q.text=` | as palavras, como em `"Belmiro Curió" "Vila do Cedro"` |
| `q.surname=` | o sobrenome. Sem ele, a página pode responder "Inclua o sobrenome" |
| `q.anyPlace=Cidade%2C%20Estado%2C%20Brasil` | ficar num lugar só. Com sobrenome comum, a lista cai de milhares para dezenas |
| `q.groupName=` | ficar num filme só, pelo número de nove algarismos, como `000000000`. **Quando usar `q.groupName=`, tire `q.anyPlace=`:** num filme de 18 livros (1780 a 1877), os itens mais antigos estavam catalogados só com o estado e sumiam com a cidade preenchida; sem o lugar, vieram os livros de 1780 a 1837 (28/12/2026). Como o mesmo filme pode juntar duas paróquias, confira a igreja no texto. Dica de [davimaciel1](https://github.com/davimaciel1), no [PR 187](https://github.com/jotage0410/genealogia-brasil/pull/187). O código de um livro só, com letras e hífen (`groupId=`), deu zero no teste de 28/12/2026. Dica de [Keenshin1](https://github.com/Keenshin1), no [PR 128](https://github.com/jotage0410/genealogia-brasil/pull/128) |
| `c.collectionId=on&f.collectionId=` | ficar numa coleção só, como `2177298` (Sergipe, igreja católica). O número está no endereço da página da coleção: `familysearch.org/pt/search/collection/2177298`. **Serve quando o filtro por filme dá zero falso:** em 26/12/2026, num município de Sergipe, `q.groupName=` deu zero, e o filtro pela coleção trouxe os batismos dali. A lista também encurta: duas ou três palavras, cada uma com `+`, deram 6, 20 e 29 páginas no estado inteiro, e dá para ler todas. Exemplo inventado: `+Bento +Rita` na coleção de Sergipe. *Engana:* a coleção junta todas as cidades do estado, então confira a paróquia em cada página. Livro que a máquina não leu continua de fora. Dica de [viniciusdsandrade](https://github.com/viniciusdsandrade), no [PR 304](https://github.com/jotage0410/genealogia-brasil/pull/304). |

Achou a folha? Ponha `?view=fullText` no fim do endereço da imagem: a transcrição abre ao lado, e dá para ler o processo folha por folha. Leia sempre a imagem junto, porque a transcrição é automática. Testado em 27/12/2026. Dica de [rodrigoleonessa](https://github.com/rodrigoleonessa), no [PR 64](https://github.com/jotage0410/genealogia-brasil/pull/64).

## O que mais rende
- **Um filme só.** Buscar pelo número do filme deixa a lista curta e vale mesmo quando o rótulo do livro está errado.
- **Nome exato no mais raro**, nunca no sobrenome comum. Veio uma lista enorme, quase toda de estados onde a família nunca morou? O nome não serve de chave. Troque pelo do cônjuge, de um filho ou de um padrinho, e anote no diário que esse nome foi descartado, e por quê. Testado em 31/12/2026: um nome só de palavras comuns trouxe 166 folhas, nenhuma do estado certo, e a busca pelo marido resolveu.
- **O nome do meio pode estar junto do primeiro nome.** Esse teste ajuda quando um registro conhecido desaparece ao marcar o sobrenome como exato.
  1. Na [busca de registros](https://www.familysearch.org/pt/search/record/results), mantenha o lugar e os anos de um registro conhecido.
  2. Passe a palavra do meio para **Nomes**, junto do primeiro nome. Marque esse campo como exato e deixe só o último sobrenome em **Sobrenomes**, sem marcar exato.
  3. Repita com as grafias que aparecem nos documentos. Para procurar os filhos, faça a mesma troca nos campos do pai.

  Exemplo inventado. Se “Bento” e “Jesuíno Jatobá” não trazem o registro, tente “Bento Jesuíno” e “Jatobá”. Depois tente “Bento Gesuíno”. Compare a família na imagem antes de reunir os resultados. Podem aparecer homônimos. Confira o cônjuge, a idade e o lugar. Se um registro conhecido ainda faltar, tire a exigência de nome exato. Em 30/12/2026, em registros do Pará, o sobrenome composto exato deu zero. Com a palavra do meio em **Nomes**, veio um resultado com G e três com J. A busca pelo pai trouxe sete registros de filhos.

- **Exato também no lugar e nos pais.** `.exact=on` serve também para o lugar e para o nome do pai e da mãe: `q.anyPlace.exact=on`, `q.fatherGivenName.exact=on`. Sem isso o site mistura outros lugares. Exemplo: filhos de Belmiro e `Ed*rge*` Curió, tudo exato, dá uma lista que cabe na tela. *Engana* porque o que foi indexado errado some: não veio? Tire um "exato" por vez.
- **Mãe de nome duplo: "exato" só com o segundo nome não acha.** Na busca de registros, "Aroeira" exato no nome da mãe não acha a mãe que se chama "Maria Aroeira". O zero, aí, é falso.
  1. Busque com o nome duplo inteiro no campo da mãe, com "exato".
  2. Repita só com o primeiro nome, e depois só com o segundo. As listas são diferentes.
  3. Junte o primeiro nome do pai, também exato, para a lista caber na tela.

  Exemplo inventado: a mãe de Bento Jatobá é Maria Aroeira. Com "Aroeira" exato vêm só mães chamadas Aroeira. Com "Maria Aroeira" exato vem Bento. *Engana:* a ficha com duas leituras do nome da mãe aparece em mais de uma lista, e o nome mal lido some das três. Testado em 31/12/2026, no Brasil todo, com o mesmo sobrenome e o mesmo pai: só o segundo nome da mãe deu 87 fichas, nenhuma com o nome duplo como primeira leitura. O nome duplo inteiro deu 12, e 11 delas não estavam nas 87.
- **Pai "Joaquim" exato pode não achar "Joaquim José".** Ao procurar os filhos de um casal, ponha asterisco no fim do primeiro nome dos pais e deixe o "exato" ligado: `q.fatherGivenName=Bento*&q.fatherGivenName.exact=on`. O sobrenome do **filho** vai sem "exato", porque o índice pode ter um composto. Exemplo inventado: Rita, filha de Bento José e Clara Maria, some com "Bento" e "Clara" exatos e aparece com `Bento*` e `Clara*`. Testado em 31/12/2026: o mesmo batismo só veio com o asterisco; e, com os mesmos pais, o sobrenome exato do filho trouxe 1 pessoa, e sem exato, 24. *Engana:* num dos casos o nome simples achou o composto, então a falha não é constante, e curinga com "exato" no campo vizinho [às vezes dá zero](#não-se-engane). Teste antes com um registro que você conhece.
- **Todos de um sobrenome numa cidade só.** Quando a busca comum devolve o estado inteiro, prenda o lugar **do evento**, com "exato", na busca de registros:
  1. Comece por `familysearch.org/pt/search/record/results?q.surname=SOBRENOME&q.surname.exact=on`.
  2. Para óbito, junte `&q.deathLikePlace=Cidade, Cidade, Estado, Brasil&q.deathLikePlace.exact=on`. O nome da cidade vai **duas vezes**: distrito e município.
  3. Para casamento, troque `deathLikePlace` por `marriageLikePlace`. Para nascimento, por `birthLikePlace`.

  Exemplo inventado: sobrenome Curió, com óbito em `Jatobá, Jatobá, São Paulo, Brasil`, traz só os Curió daquela cidade. *Engana* porque o registro com a cidade mal lida pelo índice fica de fora: zero aqui não prova ausência. Testado em 28/12/2026, em várias cidades de São Paulo: de milhares de resultados, a lista caiu para menos de dez. Dica de [rckmath](https://github.com/rckmath).
- **Ligue a "Visualização de fatos"**, o interruptor no alto dos resultados do texto completo. Desligado, cada resultado mostra três ou quatro pedaços de linha. Ligado, mostra as pessoas, os lugares e os anos que o programa leu na página. Ler vinte listas dessas gasta menos que abrir dois documentos. Ele desliga quando você recarrega. Exemplo inventado: um resultado que parecia mais um traz, com a lista ligada, Bento Jatobá, a esposa, dez filhos e os genros. *Engana* porque os nomes saem errados: serve para achar a página, e o nome se confere na imagem. Testado em 28/12/2026, com um inventário. Dica de [FellipeMAF](https://github.com/FellipeMAF), na issue [194](https://github.com/jotage0410/genealogia-brasil/issues/194).
- **O lugar do texto completo é o do filme**, e não sempre o do fato. Rode a busca três vezes: com a cidade do fato, com a sede da comarca ou do arquivo, e sem lugar. Compare os totais. Exemplo inventado: o inventário de uma vila só aparece com a cidade vizinha, onde os papéis foram fotografados. Testado em 28/12/2026: o documento procurado só veio com a sede do acervo. Dica de [FellipeMAF](https://github.com/FellipeMAF), na issue [194](https://github.com/jotage0410/genealogia-brasil/issues/194).
- **Filtros que quebram:** na busca de registros, `f.recordState=` deu "Algo deu errado", e `q.recordType=death` zerou o resultado. Para prender ao país, use `f.recordCountry=Brazil`. Visto em 28/12/2026. Dica de [FellipeMAF](https://github.com/FellipeMAF), na issue [193](https://github.com/jotage0410/genealogia-brasil/issues/193).
- **Curinga:** `?` vale uma letra, `*` várias. No texto completo não funciona como primeira letra.
- **Sobrenome com "ss" que o texto completo não acha: busque com "rr", ou com `??`.** Na letra de alguns padres, o "ss" parece "rr". A máquina erra sempre do mesmo jeito, e o sobrenome some do livro inteiro.
  1. Ache no livro uma página que você sabe que tem o sobrenome e abra a transcrição dela. Veja como a máquina escreveu.
  2. Busque a forma errada, junto de um nome comum e presa ao filme: `+Berra +Silva`, com o número do filme no campo de grupo de imagens. Bessa vira Berra, e Lessa vira Lerra.
  3. Para pegar outras leituras tortas de uma vez, troque as duas letras por curinga: `+Be??a +Silva`.
  4. Para outras letras que se parecem, `python3 ferramentas/grafias.py SOBRENOME --mal-lido` dá a lista pronta: em Curió, `ri` pode ter virado `n`, e sai "Cuno".
  5. Já sabe quem é o casal? Busque os dois primeiros nomes no mesmo filme, sem o sobrenome: `+Rita +Bento`. Acha a folha em que o sobrenome virou outra coisa.
  6. Abra a imagem de cada resultado e leia o nome nela.

  Exemplo inventado: `+Bessa +Silva` não mostra Bento Bessa. `+Berra +Silva` mostra uma folha em que ele é padrinho, em 1861. *Engana:* a forma com "rr" pode ser um sobrenome de verdade, e o curinga traz outros nomes e palavras. A troca muda com a letra de cada padre: num livro da mesma cidade, de outros padres, a forma com "rr" deu zero. Testado em 30/12/2026, num filme com batismos da Paraíba dos anos 1860. Pelo casal veio mais um filho, com o sobrenome lido como outro. A forma certa deu 7 páginas, a forma com "rr" deu 18, com quatro conferidas na imagem, e o curinga deu 55. Mais da metade das 55 era outra palavra, mas uma folha, conferida na imagem, não vinha nas outras duas buscas.
- **Texto completo:** uma frase entre aspas e **uma** palavra, as duas com `+`: `+"Bento da Silva" +Rita`. Sem o `+` na frase, ela não é obrigatória e vem de tudo: numa busca de 27/12/2026, um `+` só trouxe 1,5 milhão de resultados, e os dois trouxeram um punhado. Com três obrigatórias quase sempre dá erro.
- **Casamento no texto completo:** use o noivo entre aspas e, como palavra, o sobrenome de solteira da **mãe da noiva**: `+"Bento Jatobá" +Sabiá`. O assento costuma trazer os pais dos dois, e juntar os dois nomes deixa a lista curta. Serve também ao contrário: a noiva com o sobrenome da mãe do noivo. *Engana* quando o assento não traz os pais, quando a mãe aparece só com o primeiro nome ou com o sobrenome do marido, e quando a transcrição erra o sobrenome: teste outras grafias. Testado em 28/12/2026, uma vez: voltou o casamento procurado, e a imagem confirmou os pais dos dois. O caminho ao contrário não foi testado. Dica de [gfbengel](https://github.com/gfbengel), no [PR 145](https://github.com/jotage0410/genealogia-brasil/pull/145).
- **O casamento não veio nem pelo noivo nem pela noiva?** Busque só os **dois sobrenomes dos pais de um deles**, cada um entre aspas, sem os nomes dos noivos, sem lugar e sem ano: `+"Jatobá Curió" +"Sabiá Curió"`. A máquina pode ter errado justamente o nome do casal, e os pais aparecem mais adiante no mesmo assento. Exemplo inventado: a noiva Zuleica virou "Linda" na transcrição, e a busca `+Bento +Zuleica` só trazia homônimos. *Engana* quando os sobrenomes são comuns, porque vem muita gente, e quando o assento não traz os pais. Não ponha a cidade como palavra obrigatória: o assento pode trazer só "nesta freguesia", e dá zero falso. Testado em 31/12/2026: a busca pelos noivos trouxe 15 resultados, nenhum certo; pelos sobrenomes dos pais da noiva vieram 33, e o casamento, de 1935, estava em segundo. A imagem confirmou os pais dos dois. No mesmo dia, uma busca que deu zero com a cidade junto trouxe o papel certo sem ela. Dica de [cassianoliveira](https://github.com/cassianoliveira).
- **Batismo que não vem pelo sobrenome do pai: busque só o sobrenome da mãe, preso ao filme da paróquia.** O texto completo troca muito o sobrenome curto, e cada assento pode sair com uma leitura diferente.
  1. Ache no Catálogo o filme da paróquia e dos anos, e copie o número do grupo de imagens.
  2. Abra `https://www.familysearch.org/pt/search/full-text/results?q.text=%2BSOBRENOME&q.groupName=NÚMERO&count=100`, com o sobrenome de solteira da mãe.
  3. Role a lista até o fim antes de contar. Na tela vinham só três resultados, e os outros apareceram ao rolar.
  4. Procure nos trechos o primeiro nome do pai, abra cada imagem e leia os pais nela.
  5. Falta um filho? Busque também os dois primeiros nomes dos pais: `+Bento +Rita`.

  Exemplo inventado: Bento de Manga, casado com Rita Sabiá, aparece como "de Mario", "de Mauro" e "Mango". `+"Bento de Manga"` dá zero, e `+Sabiá` traz os três batismos. *Engana* porque o sobrenome da mãe também pode sair errado, e zero não prova ausência. Se a mãe tem parentes na cidade, vêm os filhos deles também. Testado em 31/12/2026, num filme de batismos do interior de São Paulo, de 1912 a 1926: o nome do pai entre aspas deu zero, e o sobrenome da mãe trouxe 11 páginas, três delas com filhos do casal. Um quarto filho só veio pelos primeiros nomes dos pais, porque ali o sobrenome da mãe também saiu errado. Os quatro foram conferidos na imagem. Dica de [renatoppinheiro](https://github.com/renatoppinheiro).
- **Só pelos pais**, sem o nome do filho, acha criança indexada sem sobrenome.
- **Mulher como titular não veio?** Inverta: o marido como titular, ela como cônjuge.
- **Óbito que não aparece? Procure pelo viúvo, pela viúva ou por um filho.** O índice pode ter errado o nome **e** o ano de quem morreu. Os outros nomes do papel podem estar certos.
  1. Ponha como titular quem deve estar citado no óbito, com o nome inteiro, e o estado como lugar.
  2. Na lista, não olhe só as linhas "Principal". Veja também "Child", "Spouse" e "Other": ali a pessoa aparece dentro do registro de outra.
  3. Leia os pais e irmãos dessas linhas sem confiar no parentesco. O índice troca os papéis: o marido pode sair como filho, e a mãe da falecida como irmã dele.
  4. Um nome raro da família está ali? Abra a imagem e leia nome, data e parentesco.

  Exemplo inventado: o óbito de Rita Curió, de 1986, está no índice como "Fita", de 1810. A busca pelo marido, Bento Jatobá, mostra o registro, com ele como filho dela. *Engana* porque nome comum traz muitos homônimos: sem um segundo nome que bata, é outra família. O papel também pode citar filhos vivos: não use os dados deles. Testado em um óbito do Rio Grande do Sul, em 29/12/2026: várias buscas pelo nome da falecida, lendo só a primeira página de cada, não o mostraram, e a busca pelo marido mostrou. Dica de [bruschu](https://github.com/bruschu), no [PR 232](https://github.com/jotage0410/genealogia-brasil/pull/232).
- **O óbito não aparece pelo nome? Ele pode estar no nome do pai ou da mãe.** O índice do [Registro Civil de São Paulo, 1925 a 2023](https://www.familysearch.org/search/collection/2765317), foi feito por computador. Na Declaração de Óbito, um formulário cheio de campos, ele pode pegar o nome da mãe como se fosse o do falecido.
  1. Em Pesquisa, Registros, ponha só o sobrenome da família e, nos campos dos pais, o primeiro nome do pai e o da mãe. Não use filtro de coleção nem o ano.
  2. Procure na lista alguém com o nome do pai ou da mãe. Não descarte pelo sexo, pela idade nem pelo ano.
  3. Compare o **dia e o mês** de nascimento com os da pessoa que você procura.
  4. Bateu? Abra a imagem. O formulário traz nome, nascimento, pais e cemitério.
  5. Confirme na busca de texto completo, com `+` antes de cada palavra: `+Bento +Jatobá +Cidade`. Ela mostra também livros cuja imagem só abre em um Centro FamilySearch, e aí você já sabe que livro pedir.

  Exemplo inventado: o óbito de Bento Jatobá, nascido em 5 de março de 1908, filho de Gaspar e Rita, não aparece. No índice há "Rita Jatobá", mulher, 31 anos, nascida em 5 de março de 1951, filha de Gaspar. A imagem é o óbito de Bento. *Engana* porque o índice inventa anos e idades: só a imagem decide. O próprio papel pode trocar o pai pela mãe. O formulário tem endereço e causa da morte: não copie isso para a árvore. Testado em 29/12/2026, em um óbito de imigrante dos anos 1990: pelo nome dele, a busca de registros não mostrou o óbito nos primeiros resultados; pelos pais, foi o primeiro da lista. Dica de [RicardoNakano](https://github.com/RicardoNakano), no [PR 561](https://github.com/jotage0410/genealogia-brasil/pull/561).
- **Óbito de imigrante com o sobrenome pela metade? Busque só o começo, com curinga.** O cartório escrevia o que ouvia, e às vezes parava no meio do sobrenome.
  1. Junte os jeitos em que o sobrenome já apareceu nos papéis. Pegue as primeiras letras de cada um e ponha `*` no fim. Faça uma busca para cada começo.
  2. No nome, use o pedaço que vale nas duas línguas: `franc*` pega Francesco e Francisco. Quando o nome muda todo, como Giuseppe e José, faça duas buscas.
  3. O endereço fica assim: `familysearch.org/pt/search/record/results?q.givenName=franc*&q.surname=petir*&q.surname.exact=on`. Junte o lugar se vier gente demais.
  4. Na lista, não descarte pelo ano nem porque os pais estão sem sobrenome certo. Compare o primeiro nome do pai e da mãe, já traduzido.
  5. Abra a imagem e compare a rua e o número com os do óbito dos filhos. Mesma casa é prova forte.

  Exemplo inventado: Francesco Pettirosso, filho de Pietro e Caterina, está no óbito como "Francisco Petiros", filho de "Pedro Petiros" e "Catarina Petiros". A casa é a mesma em que a filha dele morreu oito anos depois. *Engana:* o índice pode errar também o ano; no caso testado, errou por seis. Confira pelos anos do livro. Nome comum sem outro dado que bata não basta. Zero aqui não prova nada, porque curinga com "exato" às vezes falha: tire um dos dois e refaça. Testado em 29/12/2026, em um óbito da Baixada Fluminense: com o sobrenome certo não vinha nada, e com o começo ele veio na primeira linha. Dica de [rodrigoleonessa](https://github.com/rodrigoleonessa).
- **Avós no nascimento civil** ficam como "outra pessoa citada". Busque no filme do cartório só pelo primeiro nome do avô, com "exato". Os maternos podem sair com o parentesco trocado: veja [os avós no lugar errado do índice](#nascimento-com-a-imagem-fechada-os-avós-podem-estar-no-lugar-errado-do-índice).
- **Nome que termina em "-am" ou "-ão": busque as duas formas.** Na busca de registros, "Estevam" não trouxe o registro indexado como "Estevão". Vale testar o mesmo em Christovam e Cristóvão, João e Joam. Exemplo inventado: Clara Estevam, batizada em 1872, só volta com "Estevão". Cuidado também com o filho que usa o nome do pai como sobrenome: "Clara Estevão" pode ser só a filha de Estevão Jatobá, e os irmãos dela podem assinar Jatobá. *Engana:* só vi a falha em um registro; nos outros nomes da lista, não testei. Testado em 31/12/2026.
- **Partículas contam:** com "dos" e sem "dos" dão listas diferentes. Com sobrenome **exato**, escreva como está no índice: "Silva" exato deu zero, e "Da Silva" exato trouxe os registros (27/12/2026). Há registro indexado sem a partícula, então tente dos dois jeitos.
- **Lugar:** o registro pode estar indexado só como "Brasil". Deu zero? Tire o lugar.
- **Varrer um resultado grande de uma vez: `&count=100`.** O texto completo mostra 20 resultados por página. Acrescentando `&count=100` ao fim do endereço dos resultados, ele carrega até cem de uma vez. Um resultado de 76 itens, que vinha em quatro páginas, vira uma leitura só, e some o risco de pular uma página sem perceber. Para passar de cem, vá de `&offset=100`, `&offset=200`. *Engana:* acima de cem ele não passa, e a página fica pesada — espere o carregamento acabar antes de ler, senão você lê um zero falso. Testado em 29/12/2026, num resultado de 76 itens. Dica de [araujogbs](https://github.com/araujogbs), no [PR 200](https://github.com/jotage0410/genealogia-brasil/pull/200).

### Só a pessoa tem a conta aberta? Ela copia a lista e cola na conversa
Serve quando o Claude não abre o site e quem pesquisa ia mandar print. O print mostra poucos resultados por vez e corta os pais. O texto copiado traz a lista toda.

1. Dê a ela o endereço da busca pronto, com `&count=100` no fim.
2. Peça para esperar a lista carregar, apertar Ctrl+A e Ctrl+C na página, e colar na conversa. Para um registro do texto completo, é igual, com a aba **Transcrição** aberta.
3. Leia todos os resultados, um por um: nome, ano, lugar, pais e cônjuge.
4. Anote no diário quantos vieram e quantos foram lidos.

Exemplo inventado: a busca pelos filhos de Bento Jatobá e Rita Curió dá 41 resultados. Colados, dá para ler todos e ver que só um tem a mãe certa.

*Engana* porque passou de cem resultados e falta a página seguinte. A lista traz gente que pode estar viva: não guarde nem copie esses dados. E o que se lê assim é **só índice** ou **transcrição automática**, nunca a imagem. Testado em 30/12/2026, com listas de 41 e de 47 resultados e com folhas inteiras de transcrição: vieram com os pais e as datas.

### Criança sem nome no índice

Em alguns livros antigos de batismo o índice guarda a criança como `UNKNOWN`, às vezes com o ano errado, e o pai só pelo sobrenome. A busca pelo nome da criança não acha, e a ficha dela fica sem fonte.

1. No texto completo, busque o nome do pai entre aspas e abra a página do batismo.
2. Leia o assento e anote o dia e o mês em que a criança nasceu.
3. Volte à visão normal da imagem. No **Índice de imagens**, procure a linha com o mesmo dia e mês, mesmo que o ano não bata.
4. Clique em **Anexar** nessa linha e confira os pais antes de ligar à ficha.

Exemplo inventado: "Bento Jatobá" no texto completo leva a uma página de 1870. No índice há uma criança sem nome, nascida em "5 March 1706": é o filho Curió, nascido em 5 de março de 1870.

*Engana* quando duas crianças nasceram no mesmo dia e mês: confira os pais na imagem. Testado em 29/12/2026, com três batismos do mesmo livro. Dica de [uaijoaopaulo](https://github.com/uaijoaopaulo), no [PR 241](https://github.com/jotage0410/genealogia-brasil/pull/241).

### Nascimento com a imagem fechada: os avós podem estar no lugar errado do índice
O nascimento no cartório costuma dizer os quatro avós. Quando a imagem não abre, o índice pode ter guardado os nomes, mas com o parentesco trocado.

1. Abra o registro do nascimento de um filho do casal e leia a página até o fim.
2. Olhe **Pais e irmãos** do pai da criança. Os avós maternos podem aparecer ali, como se fossem pais dele. Um sinal: a mãe da criança sai como "irmã" do próprio marido.
3. Olhe **Outras pessoas neste registro**. Os avós paternos podem estar soltos ali, no meio das testemunhas e do escrivão.
4. Repita com outro filho do mesmo casal. Os mesmos dois nomes de novo são uma boa pista.
5. Procure o batismo ou o casamento do pai com esses dois nomes como pais.

**Exemplo inventado:** no nascimento de Rita, filha de Bento Jatobá e Ana Curió, o índice dá Gaspar Curió e Joana Ipê como pais de Bento. São os sogros dele. Em "Outras pessoas" estão Simão Jatobá e Maria Sabiá, e os dois voltam no nascimento de um irmão de Rita. A busca pelo batismo de Bento, com Simão e Maria como pais, acha o assento.

*Engana:* testemunha, declarante e escrivão também caem em "Outras pessoas", e o índice não diz quem é avô. Sem ver a imagem, fica como **provável**, no máximo. Peça a certidão ou veja a imagem num centro do FamilySearch.

*Testado em 29/12/2026*, na coleção "Brasil, São Paulo, Registro Civil, 1925-2023", em três nascimentos das primeiras décadas do século 20, só no índice, porque as imagens estavam fechadas. Nos três, o pai da criança saiu com os pais da mulher como se fossem dele. Em dois, de irmãos, o batismo da mãe, lido na imagem, confirmou que o casal era o dela; no terceiro, só o sobrenome indica isso. Nesses dois, o outro casal estava em "Outras pessoas" (num deles, só pelos sobrenomes) e levou a um batismo com os mesmos pais, também lido na imagem. Dica de [fabfagundes10](https://github.com/fabfagundes10), no [PR 326](https://github.com/jotage0410/genealogia-brasil/pull/326).

### O índice mostra dois anos para o mesmo casamento
Serve para escolher onde procurar primeiro, quando a página destaca um ano, guarda outra data no mesmo registro e a imagem não abre.

1. Leia a página até o fim e anote todas as datas, com o lugar onde cada uma está.
2. Pegue a idade dos noivos e tire de cada ano. Veja qual combina com o nascimento que você já conhece por outro papel.
3. Fique com o ano que combina, como **provável**. Não ponha a data na árvore coletiva antes de ver a imagem ou a certidão.
4. No pedido ao cartório, dê os dois anos e o número do registro.

Exemplo inventado: o índice destaca 1925 e guarda também 12/05/1921. Bento Jatobá casou com 24 anos, e o batismo dele é de 1897. O ano é 1921.

*Engana:* a idade era dita na hora e erra alguns anos. E se o nascimento que você tem foi calculado por esse mesmo registro, a conta anda em círculo. Testado em 30/12/2026, em um casamento de Minas, ainda sem a imagem. Dica de [guilhermevlima-gif](https://github.com/guilhermevlima-gif), na [issue 947](https://github.com/jotage0410/genealogia-brasil/issues/947).

### O mesmo casamento em dois registros: um tem a foto, o outro tem a idade dos pais
Serve para achar o ano de nascimento dos pais dos noivos, quando a imagem do casamento não diz.

1. Na coleção "Brasil, São Paulo, Registro Civil, 1925-2023", busque a **mãe** pelo nome, e não os noivos.
2. Veja se o mesmo casamento aparece em duas linhas: uma com a câmera, outra só com a folha.
3. Abra a folha da linha sem câmera. Ela pode trazer a idade do pai e da mãe no dia do casamento.
4. Faça a conta pela idade, e não pelo ano de nascimento que o site mostra.

Exemplo inventado: o casamento de uma filha de Rita Curió, em 1930, tem uma linha com foto, sem idades, e outra sem foto, que diz que a mãe tinha 50 anos. Rita nasceu por volta de 1880, embora o site mostre outro ano. *Engana* porque o índice pode trocar os noivos entre si e errar datas: confira o dia do casamento e o nome dos pais nas duas linhas. Testado em 30/12/2026, em um casamento dos anos 1940: a idade do pai bateu com o nascimento dele.

### A mulher que casou e sumiu do índice: procure pelo primeiro nome dela e pelo da mãe
Uma irmã que casou some dos índices: o sobrenome de solteira não aparece em papel nenhum de adulta, ninguém sabe o do marido, e a busca pelo nome de solteira dá zero.

**Só para quem a família já sabe que morreu, ou para quem nasceu há mais de 110 anos.** Gente viva não se pesquisa.

Monte o endereço com o **primeiro nome dela**, o **primeiro nome e um sobrenome da mãe**, e uma **janela de nascimento de três a quatro anos**. Sem o sobrenome dela:

```
https://www.familysearch.org/pt/search/record/results?count=100&q.givenName=PRENOME&q.motherGivenName=PRENOME_DA_MAE&q.motherSurname=UM_SOBRENOME&q.birthLikeDate.from=ANO-1&q.birthLikeDate.to=ANO+2&f.recordCountry=Brazil
```

1. Ainda vêm centenas de linhas. O site ordena por parecença, e quem serve costuma ficar na primeira página.
2. Leia a primeira página inteira procurando a **data de nascimento exata** que você já tem de outro papel. É ela que identifica, não o nome.
3. Achou? Abra a ficha e copie o estado, o livro, a folha e o termo, para pedir a certidão.

**A janela de nascimento é o que faz funcionar.** Sem ela, a mesma busca devolve milhares de linhas e a pessoa não sobe.

Exemplo inventado: o batismo diz que Zuleica, filha de Bento Jatobá e Rita Curió, nasceu em 03/05/1911. "Zuleica Jatobá" dá zero. Zuleica + mãe Rita Curió + nascida entre 1910 e 1913 traz "Zuleica Jatobá Peroba", nascida em 03/05/1911, mãe "Rita Curió Jatobá". A data bate ao dia, e "Peroba" deve ser o marido.

*Engana:* quem identifica é a **data exata**, não o nome, então com só o ano isto não serve. A mãe costuma aparecer com o sobrenome do marido: procure pelos dois. E, enquanto só o índice disser, fica **provável**, porque índice não é imagem. Testado em 01/01/2027, num caso: o nome de solteira tinha dado zero, a busca sem a janela deu 4.081 linhas sem a pessoa na parte que li, e com a janela deu 225, com ela na primeira página e a data igual ao dia. Dica de [rckmath](https://github.com/rckmath).

### Cartório com cadeado: busque o avô pelo número do filme, e não a criança
Serve para achar todos os netos de um casal num rolo de nascimentos que não abre de casa, e com eles os avós dos dois lados. **Gente viva não se pesquisa:** neto nascido há menos de 110 anos e sem óbito conhecido não se abre nem se copia.

1. No catálogo, veja se o rolo tem a **lupa** (quer dizer que tem índice) e anote o número.
2. Busque o **avô** como se fosse a pessoa principal:
   `https://www.familysearch.org/pt/search/record/results?count=100&q.givenName=NOME*&q.givenName.exact=on&q.surname=*SOBRENOME*&q.surname.exact=on&q.filmNumber=000000000`
3. Abra cada linha marcada como "Other".
4. Procure as palavras "neta" ou "neto" e a lista "Outras pessoas neste registro".
5. Tire da conta os nomes que se repetem em todos os papéis do rolo: são o escrivão e as testemunhas.
6. Sobram três homens e três mulheres: os pais e os quatro avós.

Exemplo inventado: a busca por Bento Jatobá num rolo trancado traz quatro crianças. Numa delas, o índice diz "neta de Bento Jatobá, esposa Rita Curió", e no mesmo papel estão os outros dois avós.

*Engana:* o índice quase nunca diz de que lado é cada avô. Compare com irmãos, tios e com o batismo. O ano do índice pode ser absurdo (1801, 2018). As sílabas vêm quebradas ("Fran- Cisca"): use asterisco. E o zero é só do índice, que leu parte do rolo. Testado em 31/12/2026, em quatro rolos do cartório de Itabaiana (SE): três nascimentos da mesma família deram os mesmos quatro avós, e bateram com o casamento da igreja, lido na imagem. Dica de [rckmath](https://github.com/rckmath).

### Todos do mesmo sobrenome, numa cidade só: acha irmão e tio
Serve quando o nome inteiro não aparece e você já sabe os pais de alguém.

1. Na [busca de registros](https://www.familysearch.org/pt/search/record/results), ponha só o **último sobrenome**, sem os do meio.
2. Em "Local", escolha a cidade na lista de sugestões. Em "Falecimento" ou "Casamento", ponha a faixa de anos.
3. Ligue "Mostrar pesquisa exata", marque o sobrenome e o local, e peça 100 resultados por página.
4. Compare os pais de cada um, na coluna "Parentescos", com os da sua família. Bateu? Abra a imagem.

Exemplo inventado: Rita Curió era filha de Bento Curió e Ana Jatobá. Em Vila Nova, óbitos de 1930 a 1940, aparece Simão Curió, com os mesmos pais. É provável que seja irmão.

*Engana* porque pais de nome comum podem ser de outra família, e o índice erra a idade. Zero não prova nada: nem todo livro tem índice. Testado em 29/12/2026, em cidades da Paraíba: veio o óbito de um provável irmão, conferido na imagem. Dica de [ummatias](https://github.com/ummatias), na issue [570](https://github.com/jotage0410/genealogia-brasil/issues/570).

**Batismos de um lugar, pelo endereço.** Use `q.birthLikePlace`, como no item "Todos de um sobrenome numa cidade só" de [O que mais rende](#o-que-mais-rende), e feche o período com `q.birthLikeDate.from` e `q.birthLikeDate.to`. Abra cada batismo com os pais certos: os padrinhos muitas vezes são avós e tios. *Engana:* o índice às vezes põe o nome do padre no lugar do nome da criança. Testado em 31/12/2026, numa freguesia de Pernambuco, com dez sobrenomes: saíram catorze batismos novos de quatro casais.

## Texto completo: a sintaxe que o site documenta

O próprio FamilySearch publica a sintaxe da busca de texto completo, no botão **"DICAS DE PESQUISA"**, no alto da página de resultados. Vale a leitura:

| Símbolo | O que faz | Exemplo |
|---|---|---|
| `"..."` | frase exata | `"Bento Jatobá"` |
| espaço | **OU**, não E | `Bento Rita Belmiro` traz quem tiver qualquer um dos três |
| `+palavra` | **E**: obriga a palavra a estar na página | `+Rita` |
| `-palavra` | exclui a palavra | `-Bento` |
| `?` | curinga de uma letra | `Jat?bá` |
| `*` | curinga de raiz | `Curi*` acha Curió, Curiós, Curioso |

**O espaço ser OU explica um fracasso comum:** procurar três irmãos de uma vez devolve a soma dos três, não a folha onde os três estão juntos. A lista vem enorme e parece que a busca não presta.

### Texto completo: três cuidados
1. O curinga (`*` e `?`) **não funciona dentro das aspas**. Faça uma busca para cada grafia.
2. Achou uma escritura? Abra também a **página anterior e a seguinte**: as assinaturas costumam estar no verso.
3. **O zero da frase inteira não vale sozinho.** Teste antes com alguém que você sabe que está lá.

Exemplo inventado: `"Belmiro Jat*"` faz o site avisar. Busque `"Belmiro Jatobá"` e depois `"Belmiro Jatubá"`.

*Engana:* a transcrição automática troca letras, e página sem transcrição não aparece na busca. Testado em 30/12/2026 e 01/01/2027: a frase inteira achou um óbito já conhecido, e a frase com o nome de um homem que aparece nos livros daquele estado deu zero. Dica de [rckmath](https://github.com/rckmath).

### Dois irmãos de nome raro levam aos pais

Quando não se sabe o nome do pai e da mãe, mas a família lembra de dois irmãos de **nome pouco comum**, procure os dois ao mesmo tempo, cada um com `+`. Dois nomes raros na mesma folha costumam ser da mesma casa, e o registro de um deles pode dizer quem são os pais.

Exemplo inventado: a família lembra dos irmãos Belmiro e Sabiá, mas ninguém sabe o nome dos pais. `Belmiro Sabiá`, com espaço, devolve milhares. `+Belmiro +Sabiá` devolve um punhado, e um deles é um batismo em que os dois aparecem, um batizado e o outro como padrinho, com o nome do pai e da mãe.

*Engana:* as duas palavras podem cair em pessoas diferentes da mesma folha, e a transcrição automática erra nomes raros justamente por serem raros. Confira sempre na imagem.

Testado em 28/12/2026, num estado do Nordeste: dois primeiros nomes incomuns de irmãos, buscados com espaço, deram 2.299 resultados; com `+` nos dois, deram 8. Dica de [feliperfranca](https://github.com/feliperfranca), no [PR 184](https://github.com/jotage0410/genealogia-brasil/pull/184).

### Paes ou Pais: troque uma letra do sobrenome
Serve quando o casamento "não existe" e você só tentou a grafia da certidão mais nova. O texto completo procura a frase como a máquina leu, e sobrenome antigo que muda uma letra dá outra lista.

1. Busque o casal com a grafia que você tem.
2. Troque uma letra do sobrenome da mulher e repita, com o mesmo lugar.
3. Troque também o primeiro nome: Ignacio, Inacio; Catharina, Catherina, Caterina.
4. Anote cada grafia no diário, com o resultado.

**Exemplo inventado:** Bento Jatobá com "Rita Paes" trouxe só homônimos. Com "Rita Pais", três resultados, e um era o casamento.

**Quando engana:** "pais" também é palavra comum e aparece em muito assento. Use a frase inteira, com o primeiro nome. Testado em 01/01/2027, num livro de casamentos de Sorocaba do século 18: com "Paes", nenhum acerto em 148 resultados; com "Pais", o casamento era o primeiro de três. Dica de [ParksLorna](https://github.com/ParksLorna).

### O batismo não aparece? Busque só os pais
Serve quando você conhece o nome de adulto, sabe quem devem ser os pais, e nenhum batismo com esse nome aparece. A pessoa pode ter sido batizada com outro primeiro nome.

1. No [texto completo](https://www.familysearch.org/pt/search/full-text), busque só os pais, sem o filho: `+"Nome Sobrenome do pai" +PrimeiroNomeDaMãe`, no estado ou na província.
2. Apareceu um filho com outro primeiro nome, da mesma época? Compare o nome da mulher, o lugar e a idade.
3. Procure a casa dos pais numa lista de habitantes. Veja qual dos dois nomes está lá, e se o outro falta.
4. Repita a busca pelo sogro. Irmãos que casaram na mesma casa podem ter outra dispensa, com a mesma árvore.
5. Procure um casal com o nome antigo depois do casamento. Existe? São dois irmãos.

**Exemplo inventado:** Bento Jatobá casou por volta de 1850, e não há batismo de Bento. Pelos pais, aparece a dispensa de Benício Jatobá, com o batismo copiado. Na lista de habitantes, a casa dos pais tem Bento, 16 anos, e nenhum Benício.

**Quando engana:** podem ser dois irmãos, e a lista não diz parentesco. Sem um papel que use os dois nomes, fica **provável**. Testado em 01/01/2027, com dispensas da antiga diocese de São Paulo: a busca pelos pais deu 6 resultados, e um era o processo, lido na imagem. Dica de [ParksLorna](https://github.com/ParksLorna).

### Nome que também é palavra de reza

Alguns primeiros nomes são, ao mesmo tempo, palavras do texto litúrgico: **Hosana, Glória, Conceição, Assunção, Natividade, Salve**. No texto completo eles aparecem em livros de batismo por causa do **rito**, não por causa de uma pessoa, e enchem a lista de falso positivo.

Exemplo inventado: procurar a tia-avó Hosana num estado devolve centenas de folhas em que "hosana" é a palavra cantada na missa, e nenhuma é gente.

O que fazer: nunca busque esse nome sozinho. Junte com `+` um sobrenome da família, ou um segundo nome raro, e conte com uma lista ainda suja. Se der, prefira buscar pelos irmãos de nome comum e achar a pessoa pelo assento deles.

Testado em 28/12/2026, com um desses nomes: sozinho, 290 resultados num estado; somado a um sobrenome, 20, e vários ainda eram a palavra da reza. Dica de [feliperfranca](https://github.com/feliperfranca), no [PR 184](https://github.com/jotage0410/genealogia-brasil/pull/184).

**A mesma armadilha vale fora da igreja.** Muito prenome brasileiro é palavra do dicionário: **Divino, Aparecida, Natal, Rosa, Amparo, Luz**. Aqui o remédio é outro: **busque o nome inteiro como uma frase só**, não o nome curto. `+"Divino Jatobá da Mata"`, nunca `+"Divino Jatobá"`. Se o nome inteiro der zero, aí sim volte ao curto, lendo os trechos, e não a contagem. Cuidado redobrado em acervo de língua espanhola, onde palavras como "días", "luz" e "rosa" estão em toda folha de cartório e o buscador não separa os idiomas. Testado em 29/12/2026: um prenome que é palavra comum, somado a um sobrenome frequente, devolveu **1.124 resultados**, e na primeira página **nenhum era gente**: a palavra aparecia solta no meio de outra frase, metade em espanhol. O nome inteiro deu **zero**. *Engana:* a contagem alta faz parecer que o nome é comum, mas comum é a palavra. Dica de [araujogbs](https://github.com/araujogbs), no [PR 256](https://github.com/jotage0410/genealogia-brasil/pull/256).

### Lugar que também é palavra comum

Irmão do caso de cima, e mais traiçoeiro, porque o resultado parece legítimo. Muito topônimo brasileiro é também palavra do dia a dia: **Coluna, Palmas, Lavras, Barra, Cruz, Capela, Sobral, Boa Vista**. Em livro de óbito, a **causa da morte** usa essas mesmas palavras, e a busca devolve página atrás de página de medicina.

O que fazer: busque pelo **nome por extenso e antigo** da localidade, nunca pela palavra curta. Não `+"Coluna"`, e sim `+"Santo Antonio da Coluna"`. Se precisar mesmo da forma curta, case com outra expressão que só apareça em registro de gente — um sobrenome composto, nunca um termo médico.

Exemplo inventado: `+"Barra"` num livro de óbitos traz "barra de ferro", "Barra Funda" e "barra do rio"; `+"Barra do Ipê"` traz a cidade.

Testado em 29/12/2026: a palavra curta somada a um sobrenome devolveu oito resultados, e **os oito** eram a coluna vertebral — "neoplasia coluna", "coluna cervical", "fratura de coluna". Com o nome por extenso, a mesma busca deu zero, que era a resposta verdadeira. Dica de [araujogbs](https://github.com/araujogbs), no [PR 200](https://github.com/jotage0410/genealogia-brasil/pull/200).

### O casal que não existe: o "marido" é o padre que assina

A busca `+"Gaspar Ipê" +Brígida` olha a página inteira, e não cada assento. Se o pároco tem o nome do pai que você procura, ele aparece "junto" de qualquer mulher da página com o nome da mãe. Parece um casal, e pode virar dias de pesquisa. Antes de anotar:

1. Abra a página. O trecho na lista de resultados não basta.
2. Veja se os dois nomes estão no **mesmo assento**, ligados por "filho de" ou "e de sua mulher".
3. Leia quem assina. O nome do pai está ali, com "o Vigário", "o Reitor" ou "o Abade"? É o padre.
4. Abra mais duas páginas do mesmo livro, de outros meses. O nome volta no pé dos assentos? É ele que assina.

Exemplo inventado: a busca traz três páginas de uma freguesia, todas com "Gaspar Ipê" e "Brígida Sabiá". Gaspar era o reitor, e Brígida era mulher de Bento Jatobá. *Engana:* o pai de verdade pode ter o mesmo nome do padre. Descarte o casal falso, e não o nome. Testado em 01/01/2027, pela transcrição automática, em três páginas de uma freguesia do norte de Portugal: nas três, o "marido" era o reitor que assinava. Dica de [ParksLorna](https://github.com/ParksLorna).

### Texto completo: uma cidade só pelo endereço, e o teste do Silva

O painel de filtros do texto completo deixa escolher o lugar e o século do livro. O filtro também funciona escrito no endereço. Assim, para repetir a busca com outro sobrenome ou em outra cidade, basta trocar uma palavra.

1. Comece por `https://www.familysearch.org/pt/search/full-text/results?count=100&q.surname=SOBRENOME`.
2. Para ficar no estado, junte: `&c.recordPlace1=on&f.recordPlace0=8&c.recordPlace2=on&f.recordPlace1=8%2CBrazil&c.recordPlace3=on&f.recordPlace2=8%2CBrazil%2CMinas%20Gerais`. O `8` é um código do site e fica como está; o nome do país vai em inglês.
3. Para ficar na cidade, junte também: `&f.recordPlace3=8%2CBrazil%2CMinas%20Gerais%2CCIDADE`. Espaço é `%20`, e os acentos ficam.
4. Para um século, junte: `&c.recordYear1=on&f.recordYear0=1800`.
5. **Deu zero? Troque o sobrenome por `Silva`.** Se Silva também der zero, aquela cidade não tem livro com texto, ou os livros estão no [nome antigo](#o-nome-antigo-do-distrito-onde-achá-lo-e-o-que-mais-ele-entrega), e o primeiro zero não diz nada. Se vierem dezenas, havia livro, e o zero já vale como indício.
6. Olhe os títulos dos resultados do Silva: eles mostram que livros e que anos a busca alcança ali.

Qual a diferença para `q.anyPlace`, da [tabela lá de cima](#as-quatro-buscas)? Este é o filtro do painel: só entra lugar que existe na lista do site, e dá para somar o século.

Exemplo inventado: Curió em Minas traz centenas de folhas. Com a cidade e o século, sobram três, e dá para ler uma por uma. Na cidade vizinha vem zero, e Silva traz 60, todos de óbitos de 1932 a 1936: falta procurar os outros anos no cartório.

*Engana:* a cidade é a do título do livro, e o título pode estar errado. Livro sem texto não entra na conta. Nas minhas tentativas, o filtro de década só deu erro. "Faça sua busca novamente" também é erro: repita a página ou tire o século. Testado em 31/12/2026, em oito cidades de Minas e de São Paulo: numa delas, um sobrenome deu zero e Silva deu 67. Dica de [LeAlencar](https://github.com/LeAlencar).

### O título do resultado diz outra cidade: abra mesmo assim
Serve para não descartar o papel certo por causa do rótulo. No texto completo, o título do resultado pode trazer o nome de outro lugar.

1. Abra o resultado, mesmo que o título diga outra cidade.
2. Leia o lugar dentro do próprio termo e o título que aparece no visualizador, que pode ser diferente do título da lista.
3. Anote o número do grupo de imagens e o item. Os itens vizinhos costumam ser do mesmo cartório.

Exemplo: nascimentos do cartório de Urucu, em Alagoas (filme 004090409), saem na busca como "Bebedouro, Maceió". No visualizador, o título é o nome de hoje da cidade, Joaquim Gomes.

*Engana:* o título do visualizador também pode errar. Vale o que está escrito no termo. Testado em 31/12/2026, nos livros de nascimento de 1907 a 1926 desse filme, itens 17 a 19. Outros itens do mesmo filme saíram com o título certo.

### O nome antigo do distrito: onde achá-lo, e o que mais ele entrega

A regra de cima manda buscar pelo nome antigo. Veja como descobrir esse nome e o que mais ele mostra.

Muita cidade brasileira nasceu como distrito de outro município. Enquanto era distrito, o nome podia ser outro, muitas vezes o santo padroeiro mais o nome do lugar. Os livros de cartório e os papéis do fórum trazem **o nome antigo**. Os desmembramentos estão explicados em [toponímia](19-toponimia-e-desmembramentos.md).

1. **Ache o nome.** A página da cidade no **IBGE Cidades**, em "Histórico", traz o ano da emancipação, o nome de distrito e o município-mãe. A Wikipédia costuma repetir os três.
2. **Busque o nome antigo sozinho**, como frase única, sem sobrenome nenhum: `+"Santo Antonio do Passarinho"`. Esse é o **teste de cobertura**: se vierem documentos, há papel daquele lugar na busca, e o zero com sobrenome passa a dizer alguma coisa.
3. **Olhe sob que cidade os documentos estão catalogados.** Podem estar no **município-mãe**, e não na cidade de hoje. A cidade nova pode dar zero no catálogo e em Imagens, e o próprio site responde "procure no município que cerca este lugar".
4. Só então acrescente o sobrenome: `+"Santo Antonio do Passarinho" +"Jatobá"`.

**De quebra, essa lista mostra para onde a família foi.** Parte do que volta não é papel da região: são **óbitos de outros estados**, de gente registrada como "natural de" lá. Quando um ramo some de uma cidade, essa é uma boa pista de para onde ele foi.

Testado em 29/12/2026, num município de Minas emancipado em 1971: o nome de hoje deu zero no catálogo e zero em Imagens; o nome antigo, entre aspas, no texto completo, trouxe **76 documentos** do município-mãe, de 1890 a 1921, e também óbitos em **três outros estados**, de 1958 a 2011, de gente nascida no distrito. *Engana:* o nome antigo tem grafias ("Santo Antonio", "Sto. Antonio", "S. Antonio"), dois lugares podem ter o mesmo santo, e o que há do município-mãe pode **parar nos anos 1920**. Dica de [araujogbs](https://github.com/araujogbs), no [PR 256](https://github.com/jotage0410/genealogia-brasil/pull/256).

## Imagens: os lugares ao redor
O livro da sua cidade pode estar guardado com o nome de um distrito ou da cidade ao lado. Conferido em 27/12/2026:

1. Em Imagens, escreva a cidade e **escolha na lista** que abre. O site separa município, distrito e povoado com o mesmo nome, e troca de um para outro muda tudo.
   - **A lista não abriu?** São dois motivos, e os dois são silenciosos. Primeiro: o menu só aparece quando uma tecla **apaga**. Digite o nome com uma letra sobrando e aperte **Backspace**. Segundo: o nome precisa do **acento e da cedilha**. "Peçanha" abre a lista; "Pecanha" não abre nada, e a busca fica em zero resultados sem dizer por quê. Testado em 29/12/2026: duas tentativas sem cedilha não abriram menu nenhum; com a cedilha, a sugestão veio na hora, com o período que o município cobre ao lado. Dica de [araujogbs](https://github.com/araujogbs), no [PR 200](https://github.com/jotage0410/genealogia-brasil/pull/200).
2. No painel "Refinar pesquisa", veja "Lugares ao redor". Cada lugar vem com o número de livros. Toque em um para ver só os dele.
3. Deu zero? Suba um nível, pelo caminho em cima do nome (estado, município, distrito).
4. Para ver no mapa: "Opções", depois "Mostrar mapa em Refinar pesquisa".
5. No mesmo painel dá para filtrar por data e por tipo, como casamento ou falecimento. O filtro **"Life Event"** ("Evento") já diz, **antes de você abrir qualquer coisa**, quantos grupos de imagens há de cada tipo: Legal, Property, Marriage, Divorce. Num acervo de centenas de grupos, descobrir que só meia dúzia é de casamento, e de que anos são, leva um clique. *Engana:* o rótulo vem do catálogo, então livro mal classificado fica no tipo errado, e um acervo todo judicial pode marcar "casamento" em papéis que são só habilitação e licença para casar, não o assento. Testado em 29/12/2026, num município de Minas Gerais. Dica de [araujogbs](https://github.com/araujogbs), no [PR 200](https://github.com/jotage0410/genealogia-brasil/pull/200).
6. Quer um dia ou um período exato? Escolha o lugar e acrescente ao fim do endereço `&startDate=AAAA-MM-DD&endDate=AAAA-MM-DD`. O endereço fica assim: `familysearch.org/pt/records/images/search-results?place=NÚMERO&startDate=1915-01-01&endDate=1918-12-31`. O número do lugar aparece no endereço depois que você o escolhe na lista. Serve para ver, por bairro ou distrito e por ano, que livros estão on-line, e para achar volumes organizados por dia, como declarações de óbito. Exemplo inventado: Rita Curió morreu em 03/05/2021; com o município e as datas de 03 a 05/05/2021 aparecem os volumes desses dias. Testado em 28/12/2026 em dois bairros de uma capital. *Engana:* livro com cadeado aparece na lista, e a falta de um tipo de livro no período pode ser só a falta de filme, não de registro.
7. Prefere o campo **Data** da página? Escreva o ano e **clique nele na lista que abre**. Só digitar dá "data inválida", e o filtro não vale. Depois clique em **Atualizar** e veja o tipo de cada livro. Serve para saber em um minuto se vale folhear. Exemplo inventado: procuro o batismo de Rita Curió, de 1934; o filtro mostra óbitos e nascimentos de cartório, e nenhum batismo. Paro ali e peço à paróquia. *Engana:* a etiqueta de data pode estar errada, com batismo de 1834 marcado como 1934. Testado em 29/12/2026, em [Salvador](../fontes/bahia.md#igreja). Dica de [nicolasbicalho](https://github.com/nicolasbicalho), na issue [785](https://github.com/jotage0410/genealogia-brasil/issues/785).

Número baixo não quer dizer que não há livro: ele pode estar indexado só como "Brasil" ou no nome antigo do lugar.

### Quem guarda o livro: o filtro por guardião
Cada livro em Imagens tem um **guardião**, o arquivo que tem o original: uma diocese, um cartório, um arquivo público. A busca de Imagens aceita esse nome como filtro. Assim você vê de uma vez o que aquele arquivo tem digitalizado num lugar, mesmo sem saber o nome da paróquia.

1. Faça a busca em Imagens pelo lugar, como no passo de cima.
2. Para ficar só com os livros de um arquivo, acrescente ao endereço da página `&custodian=` e o nome do guardião, com `%20` no lugar dos espaços. Exemplo: `&custodian=Arquivo%20Diocesano%20de%20Pouso%20Alegre`.
3. Tire o lugar do endereço (`place=`) para ver os livros desse arquivo em todos os lugares.

**Para que serve:** quando a paróquia mudou de nome, de padroeiro ou de diocese, a lista pelo nome da paróquia pode vir curta. Pelo guardião podem aparecer também os livros das capelas e dos distritos que ficaram no mesmo arquivo.

**Exemplo inventado:** Bento Jatobá foi batizado numa capela que virou paróquia em 1920. Os livros da capela estão no FamilySearch com outro nome, mas com o mesmo guardião, o arquivo da diocese. Filtrando pelo guardião, os dois aparecem juntos.

**Quando engana:** o nome do guardião precisa estar escrito igual ao do site, com acento e tudo. Copie de um endereço que o próprio site gerou, e não escreva de cabeça. Filtro com nome errado pode dar zero sem aviso. Testado em 28/12/2026 por uma pessoa logada, num município do sul de Minas, com o guardião "Arquivo Diocesano de Pouso Alegre": o site gerou o endereço com esse filtro. Não contei quantos livros voltaram, e não testei tirar o lugar. Dica de [felipera11](https://github.com/felipera11), no [PR 150](https://github.com/jotage0410/genealogia-brasil/pull/150).

## Não se engane

- Espere a página carregar: 6 a 10 segundos no registro, até 30 no texto completo. Ler cedo dá zero falso.
- **"Faça sua busca novamente" é erro do site, e é intermitente.** A mesma busca que falha volta a funcionar sozinha. Antes de anotar como não pesquisado, **recarregue a mesma URL**, sem mudar nada: em 28/12/2026, uma busca de texto completo que recusou com "Inclua o sobrenome" devolveu os resultados na segunda carga, com os mesmos termos. Só anote como não pesquisado se falhar duas ou três vezes seguidas.
- **Busca só com pai e mãe, sem o nome do filho, dá "Faça sua busca novamente" mesmo depois de recarregar?** Ponha o sobrenome do pai também no sobrenome da pessoa e busque de novo; depois, repita com o da mãe. Exemplo inventado: pai Bento Jatobá e mãe Ana Curió dão erro; com "Jatobá" no sobrenome da pessoa, aparecem os batismos de Rita e de João. *Engana* porque a criança batizada só com o primeiro nome pode ficar de fora. Testado em 29/12/2026: mais de cinco buscas só com os pais deram erro e voltaram com resultado depois do sobrenome. Dica de [patrickbatista42](https://github.com/patrickbatista42).
- As palavras com `+` podem ser de pessoas diferentes da mesma folha. **E isso corta para os dois lados.** Um resultado é mais fraco do que parece: antes de escrever "achei fulano em tal lugar", abra a transcrição e leia o **assento inteiro**, não o trecho destacado, para ver se as duas expressões caem no mesmo registro. Já um **zero** pesa mais: com o teste de cobertura feito, ele indica que as duas palavras não foram lidas juntas em folha nenhuma dali. Anote no diário. Ainda não é prova: a transcrição pode ter lido errado um dos nomes. Testado em 29/12/2026: uma busca de sobrenome composto mais nome de cidade trouxe uma folha com quatro assentos seguidos — o sobrenome estava no assento de uma pessoa, e o nome da cidade no assento de outra, três linhas abaixo, como naturalidade de uma senhora sem parentesco nenhum com a primeira. Dica de [araujogbs](https://github.com/araujogbs), no [PR 200](https://github.com/jotage0410/genealogia-brasil/pull/200).
- **Não sabe a cidade, e a busca pelos pais só mostra parte dos filhos? Busque pelo avô.** O índice do nascimento guarda os avós como "outra pessoa". Abra, trocando os nomes: `https://www.familysearch.org/pt/search/record/results?q.surname=SOBRENOME&q.otherGivenName=AVÔ&q.otherSurname=SOBRENOMEDOAVÔ`. Sem o sobrenome da criança a busca não roda.

  Exemplo inventado: a busca por Bento Jatobá e Rita Curió traz dois filhos, no Ceará. Com o avô Simão Curió como outra pessoa aparecem mais três, no Maranhão. *Engana:* criança registrada tarde pode estar duas vezes, em cidades diferentes e com o dia um pouco trocado. Testado em 27/12/2026: o avô trouxe quatro filhos em outro estado, com os mesmos quatro avós.
- **O nome da criança saiu errado, mas você sabe o dia em que ela nasceu? Busque pelo dia.** Serve quando você tem o filme da paróquia.
  1. Abra, trocando FILME e ANO: `https://www.familysearch.org/pt/search/record/results?count=100&q.filmNumber=FILME&q.fatherGivenName=Jos*&q.fatherGivenName.exact=on&q.surname=*&q.birthLikeDate.from=ANO&q.birthLikeDate.to=ANO`.
  2. Na lista, procure o dia, e não o nome.
  3. Repita com outros começos de nome de pai: `Franc*`, `Joa*`, `Man*`, `Ant*`, `Ped*`, `Ray*`, `Vic*`.

  Exemplo inventado: Rita Jatobá nasceu em 03/04/1884 e não aparece. Com o pai `Jos*` surge "Beta", nascida nesse dia. Na imagem é Rita. *Engana:* sem nome de pai o site pede o sobrenome, e isso é erro, não zero. O ano também pode estar errado no índice. Testado em 31/12/2026, em dois filmes do Ceará: uma dezena de nomes de pai cobriu 248 batismos de um ano.
- **Casamento civil antigo: o índice pode pôr uma testemunha no lugar da noiva.** No termo, as testemunhas às vezes vêm antes dos noivos. Quem copia o índice cria na árvore uma esposa que não existiu. Abra a imagem e leia depois de "receberam-se em matrimônio"; os pais da noiva podem estar na página seguinte. Exemplo inventado: o índice casa Bento Jatobá com Clara Pitanga. Na imagem, a noiva é Rita Curió, e Clara assina como testemunha. *Engana:* ninguém percebe, porque nome, data e lugar do noivo estão certos. Testado em 27/12/2026, num casamento de 1907 do Ceará.
- **Registro sugerido com sobrenome estranho? Abra mesmo assim.** Na ficha do pai ou da mãe, olhe o quadro "Ajuda de pesquisa". O "ur" escrito à mão vira "in" na leitura da máquina: Curió sai "Cinió". Depois repita a busca com a forma errada, que traz outros da família. *Engana:* a forma errada também traz gente de outras famílias; confira os pais. Testado em 29/12/2026: a sugestão numa ficha sem fonte era o óbito da filha, com a imagem aberta e os pais escritos.
- A coleção "Brasil, Registros de Cemitérios" pode trazer a mesma pessoa duas vezes, com cidades de estados diferentes. Vimos isso em dois casos, em dezembro de 2026. Não use o lugar dela sem conferir no óbito.
- **Um sepultamento achado não quer dizer que a cidade está coberta.** A coleção "Brasil, Registros de Cemitérios, 1799-2024" é do país todo, mas muito desigual: num estado, pode ser quase só o grande cemitério da capital, com um ou outro registro do interior. Antes de confiar num zero, meça:
  1. Na busca de registros, abra "Collection", escreva `Cemetery`, marque "Brazil, Cemetery Records, 1799-2024" e aplique. O endereço passa a ter `f.collectionId=2137269`, e daí é só trocar o nome nele.
  2. Procure um **sobrenome muito comum** com o nome do município no campo de lugar.
  3. Veja de onde vêm os resultados. Quase todos da capital? O seu município não está coberto, e o zero ali não quer dizer nada.

  Exemplo inventado: a busca por Jatobá num distrito traz um sepultamento de 2009, com pai e mãe, e parece que o lugar está no índice. Com um sobrenome muito comum e o mesmo distrito, tudo volta da capital. Era um registro solto.

  *Engana:* o campo de lugar só muda a ordem, e resultado de outra cidade continua vindo: leia a cidade de cada um. Refaça o teste em cada município. Testado em 29/12/2026, num estado do Sudeste: sete sobrenomes de uma família deram zero, e o teste mostrou que ali a coleção é quase só o cemitério da capital. Dica de [araujogbs](https://github.com/araujogbs), no [PR 365](https://github.com/jotage0410/genealogia-brasil/pull/365).
- **No índice de cemitério, ano e idade podem estar trocados.** Vimos um assento numa pasta rotulada "set.–dez." de um ano dos anos 1930 indexado com o ano de oito anos antes e com a idade errada em quase vinte anos. A imagem dizia o ano da pasta. Se o ano do índice não bate com o rótulo da pasta, releia a imagem. Número por extenso em letra corrida se confunde: "sessenta" e "quarenta" parecem iguais. Testado em 28/12/2026, num livro de cemitério da capital paulista.
- **No índice de cemitério, o sexo também pode estar errado.** Serve para não perder uma filha indexada como filho. Achou um nome estranho com pai da família? Abra a imagem e veja em que coluna a pessoa foi contada: há livros com colunas M e F para adultos e menores. Confira a profissão e o estado civil da mesma linha, e as aspas que repetem a linha de cima. Exemplo inventado: "Argeu Jatobá", homem no índice, está na coluna F, casada e doméstica: é mulher. *Engana:* há livro sem coluna de sexo, e aspas podem ter sido postas por engano. Testado em 29/12/2026, em um assento de um livro municipal de Belo Horizonte de 1951 a 1954. Dica de [marcosteixeira](https://github.com/marcosteixeira).
- **Data impossível no índice? Veja os vizinhos da mesma imagem.** Um casamento de "1900" de um noivo nascido em 1891 pode ser datado pelos outros registros da mesma imagem.
  1. Na ficha do índice, abra "Informações do documento" e anote o número do filme (DGS) e o "Image Number".
  2. Busque no mesmo filme: `https://www.familysearch.org/search/record/results?q.filmNumber=FILME&q.surname=SOBRENOME`, ou, para casamento, `&q.marriageLikePlace=CIDADE&q.marriageLikeDate.from=ANO&q.marriageLikeDate.to=ANO`. Só o filme não basta: o site pede algum termo a mais.
  3. Abra os resultados e procure o mesmo Image Number. A data deles é a data daquela folha.

  Exemplo inventado: "Bento Jatobá casou em 1900", com 34 anos e nascido em 1891. Outro casamento da mesma imagem 120 está indexado em 1925. O casamento é de 1925; "1900" era o primeiro ano do livro no catálogo. *Engana:* a imagem pode ter duas folhas, de datas diferentes, e o índice pode trocar gente entre assentos vizinhos. Testado em 28/12/2026, num livro de casamentos de um cartório do interior da Bahia, com imagem de cadeado: deu certo só com o índice. Dica de [helommr](https://github.com/helommr), no [PR 165](https://github.com/jotage0410/genealogia-brasil/pull/165).
- **Ano impossível, imagem fechada e vizinhos com o mesmo erro? O catálogo diz o ano do livro.** Serve para datar o registro e para saber que livro pedir ao cartório.
  1. Na ficha do índice, abra "Informações do documento" e copie o número do filme (DGS).
  2. Abra `https://www.familysearch.org/pt/search/catalog/results?q.filmNumber=DGS`, com o número no lugar de DGS, e entre no resultado.
  3. Em "Informações sobre microfilme/imagem digital", escreva o mesmo número no filtro. A coluna "Nota" mostra o tipo, o número do livro, a zona e os meses.

  Exemplo inventado: o índice diz que Bento Jatobá nasceu em "4 de março de 1810". A nota do filme diz "Nascimentos, 210 (1ª Zona), 1947 fev-mar". O livro é de 1947. Serve também quando o ano é possível, mas não combina com a família: se ele está fora do período do filme, desconfie da leitura (visto em 30/12/2026, num óbito da cidade de São Paulo; dica de [rckmath](https://github.com/rckmath)). *Engana:* a nota dá o período do livro, não o dia, e o registro pode ser tardio, de alguém nascido anos antes. Testado em 29/12/2026, em um filme de nascimentos de Porto Alegre, todo com cadeado. Dica de [henriquedpl](https://github.com/henriquedpl), no [PR 220](https://github.com/jotage0410/genealogia-brasil/pull/220).
- **Lugar de nome parecido cai em outro conjunto.** A busca por lugar no Catálogo pode devolver livros de paróquias de outra região, com nome parecido ou com o mesmo santo. Antes de folhear, leia os "Assuntos de localidade" de cada livro. Vimos isso em 28/12/2026 na Bahia: a busca por um município do sertão trouxe livros de três paróquias perto de Feira de Santana.
- **Duas paróquias com o mesmo santo: o índice pode pôr o registro na cidade errada.** Nos índices de paróquia, o campo de lugar às vezes leva o nome de outra cidade que tem uma igreja com o mesmo santo. Isso faz parecer que a família se mudou, ou manda você procurar o livro no lugar errado. Para saber a paróquia de verdade, sem abrir a imagem:
  1. Na ficha do índice, copie o número do filme do link "q.filmNumber=0078…": são os números antes do primeiro "_".
  2. Abra `https://www.familysearch.org/pt/search/catalog/results?q.filmNumber=DGS`, com o número no lugar de DGS. O **Autor** do resultado diz a paróquia e a cidade, como "Iglesia Católica. São Pedro (Vila do Ipê)".
  3. Faça o mesmo com cada registro da família que o índice põe em outro lugar. Se todos caem em filmes da mesma paróquia, a família não se mudou: o erro é do índice.

  Exemplo inventado: o índice diz que Bento Jatobá foi enterrado em "São Pedro Apóstolo, Porto do Sabiá" em 1870, e que dois filhos casaram lá. Os três registros estão em filmes cujo autor é "São Pedro (Vila do Ipê)", a cidade onde os outros filhos foram batizados. A família nunca saiu da Vila do Ipê, e o livro a pedir é o de lá. *Engana* quando o mesmo filme junta livros de várias paróquias: veja na lista de filmes do catálogo o item e a nota de cada livro. Testado em 29/12/2026, numa coleção de registros de paróquia do Chile: cinco registros de uma família indexados em outra cidade estavam todos em filmes da paróquia onde ela morava, e batismos indexados na capital da província estavam no livro da paróquia do porto vizinho. Dica de [sushidedratini](https://github.com/sushidedratini), no [PR 479](https://github.com/jotage0410/genealogia-brasil/pull/479).
- **O índice só diz a cidade, e ela tem muitas igrejas?** O mesmo caminho do item acima mostra se dois registros são da mesma paróquia. Mesma igreja reforça que é a mesma família. Igreja diferente pede cuidado, mas não descarta: muita gente casava na igreja da noiva.
  1. Compare o **Autor** do livro de cada registro.
  2. A ficha não mostra o número do filme (DGS)? Abra a ficha de outra pessoa do mesmo registro, como o pai ou a mãe. Às vezes ele está em uma e falta na outra.

  Exemplo inventado: Rita Ipê é batizada em 1719, e uma Rita Ipê casa em 1739. As duas fichas dizem só "Granada". A ficha da batizada não traz o número, mas a da mãe traz, e os dois livros são da mesma igreja. *Engana:* nome comum continua comum. Mesma igreja aproxima, mas não prova que é a mesma pessoa. Há registro em que nenhuma ficha traz o número. Testado em 31/12/2026, na coleção "Espanha, Registros da Igreja Católica, 1307-2005", com os filmes 008172426 (San Ildefonso) e 008172448 (Santos Justo y Pastor), os dois da cidade de Granada. Dica de [LeAlencar](https://github.com/LeAlencar).
- **Um livro só, espalhado por várias cidades no índice: busque pelo número do filme, sem cidade.** A busca pela cidade certa mostra só uma parte do livro, e parece que o resto não existe.
  1. Ache o número do filme em Imagens ou no catálogo.
  2. Abra `https://www.familysearch.org/pt/search/record/results?q.filmNumber=FILME&q.surname=SOBRENOME`. Não ponha cidade.
  3. Para ler só uma época, troque o sobrenome por `&q.marriageLikeDate.from=1890&q.marriageLikeDate.to=1918`.

  Exemplo inventado: Bento Curió casou em Araponga. No índice, o casamento está em "São Miguel, Jaíba", a centenas de quilômetros. *Engana:* o mesmo filme pode ter livros de várias paróquias, então confira na imagem de qual é. Testado em 30/12/2026, no filme 004000729, que tem os casamentos de São Miguel de Araponga (MG) de 1890 a 1918: só uma parte diz Araponga, e o resto diz São Miguel de Jaíba, Natércia, Mato Verde, Ataléia e outras. Dica de [marcosteixeira](https://github.com/marcosteixeira).
- **Zero com a cidade no filtro? Teste antes com um batismo que você já viu.** Serve para saber se o zero é da família ou do filtro.
  1. Escolha alguém cujo batismo você já leu na imagem, naquele lugar, e busque com a mesma cidade "exata" (`q.anyPlace` com `q.anyPlace.exact=on`).
  2. Não veio? O filtro está escondendo registros, e o zero da sua família não vale.
  3. Tire a cidade e refaça as duas buscas só com o filme e o sobrenome, como no item acima.

  Exemplo inventado: o batismo de Gaspar Jatobá, já visto na imagem, não vem com "Vila do Ipê" exata. Só com o filme e "Jatobá", ele vem, e com ele três primos que pareciam não existir. *Engana:* criança indexada sem sobrenome também não vem pelo filme com sobrenome; tente `*` no lugar dele. E o zero continua sendo do índice, não do livro. Testado em 31/12/2026, em batismos de um município do interior do Ceará: com a cidade, um batismo já lido na imagem não veio em três buscas; pelo filme, veio na primeira linha. Dica de [rckmath](https://github.com/rckmath).
- **O índice pode pôr o registro no estado errado.** O campo de lugar vem do lote de indexação, não do assento, então quando o lote é etiquetado errado o erro vale para o lote inteiro. **Dá para reconhecer sem folhear**, olhando três coisas: o **nome da coleção**, o campo **"Other People on This Record"** (que costuma trazer o nome da cidade de verdade, grudado no nome de alguém) e o **número do filme**. Se os três apontam para um estado e o campo de lugar aponta para outro, o campo de lugar é que está errado. Não descarte o registro: confira idade, nome dos pais e nome do cônjuge contra um documento que você já leu na imagem. Testado em 28/12/2026, num óbito de São Paulo que o índice imprimiu como da Paraíba: coleção, outras pessoas do registro e filme diziam São Paulo, e os pais batiam com um registro já lido. Dica de [araujogbs](https://github.com/araujogbs), no [PR 200](https://github.com/jotage0410/genealogia-brasil/pull/200). Com a imagem aberta há um atalho: leia a **trilha no alto da página**, que mostra a coleção, o município e o livro. Testado em 31/12/2026: dois batismos de Castro (PR) vinham na lista como "Castro, Ceará", e a trilha dizia Paraná. *Engana:* a trilha pode trazer o município de hoje, e não o da época. Quando nem isso resolve, folheie. Vimos um casamento de São Leopoldo, no Rio Grande do Sul, indexado como do Maranhão e com o ano anterior. A busca com cidade e ano deu zero, e a busca só pelos nomes também não mostrou o casamento na primeira página. O que resolveu foi folhear:
  1. Busque o casal sem lugar e sem ano. Os batismos dos filhos dão a época: comece um ou dois anos antes do mais velho.
  2. Abra o livro de casamentos da paróquia onde eles moravam e [folheie pela data](#folhear-um-livro).
  3. Achou? O título do livro, no alto da página, diz a paróquia de verdade. Anote o lugar e a data **da imagem**, e que o índice está errado.

  Exemplo inventado: Bento Jatobá e Rita Curió batizam a primeira filha em 1888. O casamento não aparece na busca. No livro da paróquia, em maio de 1887, está o termo, com os pais dos dois. *Engana:* o casal pode ter casado na paróquia da noiva, e pode haver outro casal de mesmo nome no outro estado. Testado em 28/12/2026, com um casamento só. Dica de [bruschu](https://github.com/bruschu), no [PR 104](https://github.com/jotage0410/genealogia-brasil/pull/104).
- O índice erra a letra: Q vira G, "Ferreira" vira "Ferrei- Ra", mês abreviado vira outro mês.
- **Os noivos têm a mesma idade no índice?** Abra a imagem e leia a idade de cada um por extenso. O índice pode ter copiado a do noivo para a noiva, ou o contrário, e você procuraria o nascimento na década errada. Exemplo inventado: o índice dá 27 anos para Bento Jatobá e para Rita Curió, e no papel ela tem 16. Testado em 29/12/2026, num casamento de 1921: a imagem dizia outra idade, e um papel de 1947 confirmou. Dica de [benjenheiro](https://github.com/benjenheiro), na issue [399](https://github.com/jotage0410/genealogia-brasil/issues/399).
- **O índice pode inventar um filho.** Na certidão de óbito, a máquina às vezes junta o nome de uma pessoa com o sobrenome de outra da mesma folha: o pai do morto, o médico do atestado, o escrivão, quem declarou. O resultado parece um filho que ninguém da família conhece.
  1. Separe o nome estranho em pedaços e procure de quem é cada um, na lista de pessoas do registro.
  2. Abra a imagem e leia a linha dos filhos. "Deixou filhos", sem nome, não confirma ninguém.
  3. Não há imagem aberta? Peça a certidão, e até lá o "filho" fica como pista. Não entra na árvore.

  Exemplo inventado: o óbito de Rita Curió, no índice, traz o filho "Gaspar Sabiá Horta", de 20 anos. Gaspar Sabiá é o pai dela, e Horta é o sobrenome do médico. A certidão só diz "deixou filhos". *Engana:* pode ser filho de verdade, com sobrenome mal lido. Por isso a imagem decide. Testado em dezembro de 2026, num óbito paulista: a certidão não traz esse filho, e o sobrenome dele é o do médico que assinou o atestado. O índice também tinha trocado o nome da mãe. Dica de [viniciusdsandrade](https://github.com/viniciusdsandrade), no [PR 332](https://github.com/jotage0410/genealogia-brasil/pull/332).
- Abra a ficha de cada pessoa do registro indexado. Profissão e idade só aparecem ali.
- **A idade do índice pode trocar dias por anos.** Ele guarda o número e perde a palavra do lado. O mesmo pode acontecer com meses. O bebê de vinte dias vira um homem de vinte anos, e a árvore ganha um adulto que não existiu.
  1. Antes de aceitar a idade num óbito, faça a conta: ela cabe no casamento dos pais e nos irmãos?
  2. Não cabe? Leia a idade na imagem, por extenso.
  3. Procura uma criança que a família diz que morreu pequena? Tire a idade e o ano de nascimento da busca. Deixe os pais, o lugar e o ano do óbito.

  Exemplo inventado: no índice, Simão Jatobá morre com "20 anos" em 1942. Os pais casaram em 1940. São vinte dias. *Engana:* pode ser também filho de um casamento anterior, com a mesma idade de verdade. Testado em dezembro de 2026, num óbito paulista: o índice dava anos, e a imagem dizia dias. Dica de [viniciusdsandrade](https://github.com/viniciusdsandrade), no [PR 333](https://github.com/jotage0410/genealogia-brasil/pull/333).
- **O mesmo registro pode ter dois índices, e só um abrir a imagem.** O índice abriu sem "Ver o documento original"? Antes de marcar "só índice", refaça a busca por outro caminho: pelo cônjuge, pelos pais, ou só com sobrenome, lugar e ano. Veio outra linha com a mesma data e o mesmo número de termo? Abra: ela pode ter a imagem.

  Exemplo inventado: o óbito de Bento Jatobá, de 1957, aparece em duas linhas. A que veio pela busca do nome dele não tem imagem; a que veio pela busca da esposa, Rita Curió, abre a certidão. *Engana:* nem todo registro tem a segunda linha, e data igual com termo diferente é outro registro. Testado em 28/12/2026, em um óbito de São Paulo. Dica de [almeidafb](https://github.com/almeidafb), no [PR 117](https://github.com/jotage0410/genealogia-brasil/pull/117).
- **Curinga com "exato" no campo vizinho pode dar zero.** Num teste, `Bent*` com `Jatobá` exato deu zero, e `Bento` com `Jatobá`, os dois exatos, trouxe dezesseis. Em outro teste, curinga e "exato" juntos funcionaram. O zero vem sem aviso: antes de acreditar, tire o "exato" ou o curinga e refaça.
- **A busca exige sobrenome.** Só com primeiro nome, mesmo com lugar exato e janela de dez anos, ela responde "Inclua o sobrenome para evitar esta mensagem" e não devolve nada. O mesmo no texto completo. Na aba Rede do navegador, essa recusa sai como 429, o mesmo código de pedidos demais: o código sozinho não diz qual dos dois foi. Veja primeiro se o sobrenome está vazio (visto em 01/01/2027). Quando você tem o primeiro nome e a cidade, mas o sobrenome pode sair de dez jeitos no índice, faça uma busca para cada grafia, ou filtre lugar e ano com um sobrenome comum e leia a lista inteira procurando o primeiro nome.
- **Dentro de um filme, `*` no lugar do sobrenome costuma passar.** Serve quando o sobrenome está errado no índice, ou quando o batismo só diz o primeiro nome. Pegue no catálogo o número do filme da paróquia e abra, trocando FILME e NOME: `https://www.familysearch.org/pt/search/record/results?q.filmNumber=FILME&q.fatherGivenName=NOME*&q.fatherGivenName.exact=on&q.surname=*&count=100`. Leia a lista toda, olhando o nome da mãe, e confira na imagem. Com a mãe é igual, com `q.motherGivenName`.

  Exemplo inventado: o livro diz "filho de Bento Jatobá e de Rita", e o índice juntou tudo em "Jatobae". Jatobá dá zero no filme, e o pai `Bent*` mostra a criança. *Engana:* às vezes o site pede o sobrenome mesmo assim, e aí é tentar de novo. Nome comum em filme grande traz lista comprida, e zero não prova nada. Testado em 30/12/2026: o sobrenome deu zero, e o primeiro nome do pai trouxe 54, um deles o certo. Dica de [stormofsteel](https://github.com/stormofsteel), na issue [669](https://github.com/jotage0410/genealogia-brasil/issues/669).
- **O sobrenome sumiu de um livro que não abre? Um mesmo casal, em dois livros, mostra a troca.** Com a imagem aberta, basta ler uma página para ver como a máquina escreve o sobrenome. Quando a imagem só abre em centro do FamilySearch, dá para descobrir a troca pelo índice:
  1. Na [busca de registros](https://www.familysearch.org/pt/search/record/results), ponha o primeiro nome do pai e o da mãe, o lugar e os anos, sem o sobrenome que sumiu. A família usa outro sobrenome junto? Ponha esse. Anote o casal que serve, mesmo com o sobrenome diferente.
  2. No mesmo registro, veja se outra pessoa tem esse sobrenome diferente. Num casamento, olhe os pais do outro noivo.
  3. Procure esse segundo casal em outro livro da mesma vila, na igreja ou no cartório, até quarenta anos para cada lado.
  4. Os dois nomes voltaram, agora com o seu sobrenome? Então o livro fechado deve trocar um pelo outro. Refaça nele as buscas, com o sobrenome trocado.
  5. Anote como pista e ponha o registro na lista do que ver no centro do FamilySearch.

  Exemplo inventado: no civil de 1922, Rita é filha de "Bento e Clara Jacaré". Os pais do noivo são "Davi Curió e Ema Jacaré". Na igreja, em 1896, no casamento de outra filha, eles são "Davi Curió e Ema Jatobá". Então, naquele civil, Jacaré deve ser Jatobá, e Rita pode ser filha de Bento Jatobá. *Engana* porque os dois sobrenomes podem existir na mesma vila, e um casal pode ter usado os dois: só a imagem decide. A idade no índice também pode estar errada, então não use para confirmar. Testado em 31/12/2026, em um cartório e uma igreja do litoral do Ceará: o mesmo casal saiu com um sobrenome em cada livro. As imagens dos dois não abriram de casa. Em um livro de casamentos do Rio Grande do Norte, com a imagem aberta, o índice trocou aquele mesmo sobrenome por dois outros, bem comuns, no mesmo assento.
- **O registro pode estar na coleção de outro estado.** Nascimentos de [Veranópolis (RS)](../fontes/rio-grande-do-sul.md#colônias-italianas-chegada-lote-e-os-quatro-avós) e de [São José dos Pinhais (PR)](../fontes/parana.md#cuidados-daqui) estão, por engano, na do Rio de Janeiro. Deu zero com o estado no filtro? Tire o lugar e a coleção e refaça. Dica de [rafaelperoco](https://github.com/rafaelperoco), na issue [667](https://github.com/jotage0410/genealogia-brasil/issues/667). O contrário também acontece: [óbitos de Joinville (SC)](../fontes/santa-catarina.md#joinville-óbitos-do-distrito-de-pedreira-guardados-como-maranhão-e-ceará) estão no Maranhão e no Ceará. **Para saber antes de folhear**, abra uma imagem, clique em **Informações** e leia o **Criador**: se for o arquivo de outro estado, desconfie do lugar. Depois leia uma folha do meio, e procure o hospital, a estrada e o cemitério. *Engana:* o criador pode ser certo e a cidade, errada. Testado em 31/12/2026: o site dizia Maranhão, e o criador era o Arquivo Público de Santa Catarina.
- **O livro pode estar sob outro município do mesmo estado, e com outro ato no título.** Um volume chamado "óbitos" de uma cidade pode trazer nascimentos de um distrito a 200 km dali. A navegação por lugar deu zero? Procure o nome no texto completo sem filtro de lugar, abra a imagem e leia no próprio termo o distrito e a comarca. Anote o lugar que o papel diz, e não o do catálogo, e guarde o endereço da imagem: pelo lugar você não acha esse livro de novo. Exemplo inventado: o nascimento de Rita Curió, do distrito do Ipê, está num volume que o site chama de "óbitos" de Serra Azul. Testado em 30/12/2026: dois termos de nascimento de um distrito estavam num volume catalogado como óbitos de outra cidade do mesmo estado, e o cabeçalho de cada termo dizia o distrito certo. *Engana:* o texto completo é leitura automática e erra nomes; confira sempre na imagem.
- **No texto completo, nome de cidade solto não filtra a cidade.** Somar `+Cidade` ao sobrenome parece restringir, mas o texto completo procura a palavra em qualquer lugar da folha, e muita cidade brasileira tem o nome repetido em avenida, praça, bairro e fazenda de outros municípios. Num teste de 28/12/2026, um sobrenome somado a um município do ABC devolveu 1.270 resultados, e a primeira página inteira era de um cartório a 400 km dali, que fica numa avenida com o nome daquele município. Para filtrar lugar, use o painel **Local**, à esquerda dos resultados. Dica de [araujogbs](https://github.com/araujogbs), no [PR 102](https://github.com/jotage0410/genealogia-brasil/pull/102).
- **O nome da cidade também sai errado na leitura automática.** No mesmo livro de casamentos, "Coreaú" virou Coscau, Coscan, Cosau, Coscano e Corais, às vezes de dois jeitos no mesmo termo. Isso engana duas vezes: a busca com `+Cidade` dá zero, e quem lê o termo acha que é de outra paróquia. Deixe a cidade fora da busca e use o painel **Local** ou só os nomes. Para saber de onde é, vale o título do livro, que diz a paróquia. Exemplo inventado: `+"Bento Jatobá" +Coreaú` dá zero, e `+"Bento Jatobá"` traz o casamento, na "freguesia de Coscan". *Engana:* o noivo pode ser mesmo de outra freguesia, e só a imagem decide. Testado em 30/12/2026, na transcrição de três termos de dois livros.
- **Frase de duas palavras entre aspas pode ser recusada.** `+"Bento Jatobá"` às vezes volta com "Inclua o sobrenome para evitar esta mensagem", enquanto `+"Bento" +"Jatobá"` e `+"Bento Jatobá Curió"`, de três palavras, passam. Se for recusada, separe em duas palavras, com aspas em cada uma. Aí elas podem ser de pessoas diferentes da mesma folha. Dica de [araujogbs](https://github.com/araujogbs), no [PR 102](https://github.com/jotage0410/genealogia-brasil/pull/102). Outra saída, que mantém a frase inteira: ponha uma **palavra solta** antes dela, como `+Cabreuva +"Bento Jatoba"`. Pode ser um lugar, um primeiro nome ou o tipo de registro. A mensagem fala em sobrenome, mas um nome de lugar também resolveu. Testado em 31/12/2026: a frase sozinha foi recusada, e com a palavra solta a busca rodou.
- **Sobrenome repetido no índice.** O escrivão escrevia o sobrenome na margem e de novo no texto, e a leitura automática pode juntar os dois: "Bento Jatobá Jatobá". Com o sobrenome marcado como exato, ele não aparece: desmarque. Em casamento escrito à mão, o índice também pode acertar os noivos e errar os pais. Exemplo inventado: na lista, Bento Jatobá é filho de gente desconhecida, e na imagem estão os pais certos. Testado em 29/12/2026, em casamentos e óbitos do Sul: não descarte um registro pelos pais da lista sem abrir a imagem. Dica de [joaoschlickmann](https://github.com/joaoschlickmann), no [PR 312](https://github.com/jotage0410/genealogia-brasil/pull/312).
- **Sant'Anna partido em "S, Anna".** O padre escrevia "S. Anna", e o índice pode guardar o sobrenome com vírgula. Com "exato" no sobrenome do pai, o registro some.
  1. Busque pelo filho com os dois pais, sem marcar "exato" em nada.
  2. No pai, use o outro sobrenome dele, sozinho ou junto: `Jatobá` ou `Jatobá de Sant'Anna`. Não use só `Sant'Anna`.
  3. Repita com o pai de sobrenome só `Anna`.
  4. Abra a imagem e leia o nome do pai nela.

  Exemplo inventado: Rita, filha de "Bento Jatobá S, Anna" e Maria Curió, aparece com o pai `Bento Jatobá` e some com `Bento Sant'Anna`. *Engana:* sem "exato" vêm milhares de resultados, então leia só a primeira página. A tabela embaixo da imagem pode vir sem o pai, mesmo quando a ficha traz. Testado em 29/12/2026, num casamento de igreja em Sergipe: veio em primeiro com o outro sobrenome, sozinho ou junto, e com `Anna` veio na primeira página. Com `Sant'Anna` sozinho, não estava entre os 100 primeiros. Com "exato", zero. Dica de [jadsonalmeidac2-netizen](https://github.com/jadsonalmeidac2-netizen), no [PR 491](https://github.com/jotage0410/genealogia-brasil/pull/491).
- **Casamento guardado no ano "1000".** Quando o índice erra o ano e corta o sobrenome, a busca por nome e década dá zero. Procure o noivo ou a noiva no [texto completo](#as-quatro-buscas): pode vir a linha do [índice no começo do livro](#o-índice-no-começo-do-livro), com o número da folha. Exemplo inventado: o casamento de Rita Curió, de 1952, está no ano "1000". O texto completo acha o nome dela no índice do livro, com "fl. 86". Testado em 29/12/2026, em um livro de cartório dos anos 1950. Dica de [joaoschlickmann](https://github.com/joaoschlickmann), no [PR 312](https://github.com/jotage0410/genealogia-brasil/pull/312).
- **Filme grande: anote a lista de itens antes de ler.** Um filme só pode juntar batismos, casamentos e óbitos de épocas diferentes, e parte deles sem índice. Abra o painel *Informações* e copie os itens, com os anos. O índice trocou o sobrenome estrangeiro por outra palavra? Procure só pelo primeiro nome da criança, com o mês e a paróquia, ou folheie o ano. Testado em 30 e 31/12/2026 em filmes paroquiais do Sul do Brasil.
- **Noivo viúvo: a esposa que morreu pode sair como mãe dele.** O índice às vezes põe a primeira mulher no lugar da mãe, ou a mãe no lugar do pai. Abra a imagem e leia a frase inteira: "viúvo de" é uma pessoa, "filho de" é outra. Exemplo inventado: no índice, a mãe de Bento Jatobá é Rita Curió; no livro está "Bento Jatobá, viúvo de Rita Curió". *Engana* porque o assento de viúvo muitas vezes não diz os pais: aí o campo fica em branco, e o caminho é [o casamento anterior](01-caminhos.md#k-acrescentados-depois). O mesmo acontece em [Portugal](11-imigrantes.md#portugal-chegar-na-foto-do-livro-da-igreja). Visto em dezembro de 2026, em dois casamentos de um homem só, em São Paulo: serve de alerta, não de regra. Dica de [rafaelss95](https://github.com/rafaelss95), no [PR 636](https://github.com/jotage0410/genealogia-brasil/pull/636).
- **Zero numa filmagem não é zero: o mesmo livro tem dois índices.** Muito livro foi filmado duas vezes, e cada filmagem foi indexada por gente diferente. A diferença não é só folha fechada: **o mesmo assento pode sair com pais diferentes nos dois índices**, e aí a busca por nome dá zero numa filmagem e acha na outra.
  1. No **Catálogo**, procure o lugar e veja se o mesmo livro aparece com dois números de filme, como em [Folha que falta](#folha-que-falta-procure-a-outra-cópia).
  2. Refaça a mesma busca presa a cada número, um de cada vez.
  3. Deu diferente? Abra a imagem: quem decide é o assento, não o índice.

  Exemplo inventado: numa filmagem, o pai de Rita Curió sai como "Pe. João", que é o nome do padre que assinou, e a mãe sai "Curiô". Na outra, estão "Bento Jatobá" e "Maria Curió". Quem procurou só na primeira concluiu, de boa-fé, que a família não estava no livro. *Engana:* se só existe uma filmagem, o zero continua valendo, mas escreva o limite ("lido só no filme tal"). E os dois índices podem errar igual, então zero nas duas ainda não é prova sem a imagem. Testado em 31/12/2026, num livro de batismos do interior de São Paulo: num índice o pai virou o nome do padre e o sobrenome da mãe mudou de letra inicial; no outro, os dois nomes estavam certos. Dica de [programad](https://github.com/programad).

## A busca não acha: folheie pela transcrição

Livro com texto completo mostra a transcrição ao lado da imagem, e ela muda junto quando você troca o número da imagem.

1. Abra uma página do livro pela busca, de preferência o batismo de um irmão.
2. Deixe o painel Transcript aberto e troque o número no campo Image até chegar perto do ano.
3. Passe uma por uma, procurando só um pedaço do nome.
4. Achou? Leia na imagem. Texto curto ou embaralhado também pede a imagem.
5. Anote as imagens que passou.

Serve quando o padre escreveu "ignoram-se os avós", ou quando a máquina leu mal um dos nomes. Cuidado com o nome do padre, que se repete em cada assinatura. Testado em 28/12/2026. Dica de [henriquedpl](https://github.com/henriquedpl), no [PR 87](https://github.com/jotage0410/genealogia-brasil/pull/87).

**Atalho: deixe o site grifar o nome.** No endereço da imagem aberta pelo texto completo (tem `view=fullText`), acrescente no fim `&keywords=` e as palavras separadas por vírgula, por exemplo `&keywords=Rosalva,Jatobá`, e recarregue. A partir daí, a cada número de imagem que você troca, o painel da transcrição grifa em amarelo essas palavras e também as grafias parecidas. Folha sem grifo, passe adiante. Folha com grifo, leia o assento inteiro e confira na imagem.
- *Exemplo inventado:* procurando "Rosalva" num livro de batismos, o painel grifou "Rosalina", outra criança, e "Rosal", o sobrenome do padre. Não era a pessoa, mas mostra que a grafia torta também aparece.
- *Testado* em 01/01/2027: 61 imagens seguidas de um livro de batismos de 1919, em uns 40 minutos. Antes, num livro de casamentos, conferi que o nome, quando está na folha, vem grifado.
- *Engana:* às vezes o painel da transcrição fecha sozinho ao trocar de imagem, e sem painel não há grifo. Parece zero, mas não é: confira que ele está aberto. Contracapa e folha em branco não têm texto. Se a máquina leu a letra como outra palavra, o grifo não vem; zero aqui quer dizer "a transcrição não leu", e não "o nome não está no livro".

### O filme inteiro em texto, com a lista dos livros
Serve quando a busca por nome dá zero, ou quando o livro não aparece na lista da cidade. Você folheia o texto do começo ao fim, e vê também que livros há no mesmo filme.

1. Abra qualquer folha do livro pela busca de texto completo.
2. No endereço, acrescente `&cat=true` depois de `view=fullText` e recarregue. A tela passa a mostrar o filme todo, com um campo para o número da imagem.
3. Abra **Ver grupo de imagens**. Ali está a lista dos livros do filme, com a faixa de imagens de cada um.
4. Vá de imagem em imagem e procure os sobrenomes no texto, também nas formas erradas que a máquina costuma criar. `python3 ferramentas/grafias.py SOBRENOME --mal-lido` dá a lista.
5. Anote as imagens que leu e um nome conhecido que a leitura achou de volta. Sem isso, o zero não vale.

**Exemplo inventado:** a busca por Bento Jatobá dá zero. Lido o livro inteiro, ele aparece como "Bento Jatabá", casado em 1912.

*Engana* porque folha sem texto passa em branco: confira na imagem as que vierem curtas. "Imagem com restrição" é para parar e anotar. E o casamento civil não está no livro da igreja. Testado em 01/01/2027, com conta grátis, em livros de casamento de São Luís, do começo do século 20: vieram três parentes que a busca por nome não trazia. Dica de [victorfontenelleadv](https://github.com/victorfontenelleadv), na issue [1395](https://github.com/jotage0410/genealogia-brasil/issues/1395).

### Folheie pelo índice de cada folha
Serve para achar um casamento que a busca por nome não traz (veja também o caminho 163 de [01-caminhos.md](01-caminhos.md)) e, de passagem, os irmãos e primos do mesmo livro. Em algumas coleções, como [Brasil, Casamentos](https://www.familysearch.org/pt/search/collection/1500709), o visor tem o painel "Índice de imagens", com noivos, pais e data dos assentos daquela folha.

1. Abra uma folha do livro certo, sem a transcrição.
2. Abra o painel "Índice de imagens".
3. Passe as folhas e leia só os nomes dos pais.
4. Folha sem índice? Leia a transcrição, ou a imagem.
5. Achou? Confira na imagem. Anote as folhas que passou e as que ficaram de fora.

**Exemplo inventado:** a busca por Curió com Jatobá deu zero. No índice das folhas de 1739, Bento Curió e Rita Jatobá estavam lá, com os pais dos dois.

**Quando engana:** nem toda folha tem índice, e painel vazio não quer dizer folha sem assento. O visor pode trocar de coleção no meio do livro e perder o painel. Passando rápido, o aviso de imagem restrita às vezes é falso: abra a folha de novo antes de anotar. O índice erra nomes: é pista, não prova. Testado em 01/01/2027, em mais de duzentas folhas de casamentos de Sorocaba: dois sobrenomes que deram zero na busca estavam no livro. Dica de [ParksLorna](https://github.com/ParksLorna).

## Deu zero? Ainda não acabou

O zero pode ser de coisas diferentes. Escolha o teste:

| A dúvida | O teste |
|---|---|
| A página carregou? O site está no ar? | os parágrafos abaixo, com o canário |
| O filtro da cidade esconde registros? | [um batismo que você já viu](#não-se-engane) e [a cidade vizinha](#teste-de-cobertura-a-cidade-vizinha-diz-mais-que-o-estado-inteiro) |
| Esse tipo de livro está no índice da cidade? | [a busca sem nome](#antes-de-anotar-o-zero-esse-tipo-de-registro-existe-no-índice-daquele-lugar) |
| O livro tem índice nesses anos? | [período por período](#ler-o-índice-inteiro-de-um-livro-período-por-período) |
| A máquina leu o texto? | [Maria](#o-teste-da-maria-a-máquina-leu-este-livro-e-até-que-ano), num livro, e [Silva](#texto-completo-uma-cidade-só-pelo-endereço-e-o-teste-do-silva), numa cidade |
| O nome pode ter sido mal lido, ou o livro não aparece na lista? | [o filme inteiro em texto](#o-filme-inteiro-em-texto-com-a-lista-dos-livros) |
| O livro daquele ano chegou a ser filmado? | [os livros da paróquia em ordem](#o-livro-daquele-ano-foi-filmado-ponha-os-livros-da-paróquia-em-ordem) |
| O batismo foi escrito no livro de outra igreja? | [a paróquia vizinha](#o-batismo-foi-aqui-mas-o-assento-está-no-livro-da-paróquia-vizinha) |
| O livro tem páginas com cadeado? | [compare os dois totais](#livro-que-parece-aberto) |
| Falta parte do filme, ou há outra filmagem? | [a parte fora da lista](#o-zero-é-falso-a-parte-do-filme-que-você-quer-não-está-na-lista) e [a outra cópia](#folha-que-falta-procure-a-outra-cópia) |

**A página terminou de carregar?** A busca de texto completo mostra (0) enquanto ainda procura, às vezes por mais de 20 segundos. Barras cinzas no lugar da lista querem dizer "espere". O zero de verdade traz uma frase dizendo que não há resultados, na língua da página ("No Results Found", em inglês). Visto em 28/12/2026. Dica de [henriquedpl](https://github.com/henriquedpl), no [PR 85](https://github.com/jotage0410/genealogia-brasil/pull/85).

Na busca de registros, olhe o **título da aba**: só leia a lista quando ele virar "Resultados da pesquisa - nome - Página 1 de N". Sem "Página" no título, a busca ainda roda ou está mesmo vazia. Exemplo inventado: a tela diz (0) por seis segundos, e depois o título mostra "Página 1 de 12". Testado em 28/12/2026: quatro buscas lidas cedo demais pareciam vazias, e uma delas tinha mais de um milhão de resultados. Dica de [FellipeMAF](https://github.com/FellipeMAF), na issue [193](https://github.com/jotage0410/genealogia-brasil/issues/193).

**Terminou e deu zero, ou "Inclua o sobrenome para evitar esta mensagem" com o sobrenome escrito?** Recarregue a mesma página 5 a 10 segundos depois, sem mudar nada. Na primeira carga isso acontece muitas vezes, e na segunda vêm os resultados. Continua? Troque `%20` por `+` entre as palavras do endereço: a mesma busca às vezes passa ([issue 193](https://github.com/jotage0410/genealogia-brasil/issues/193)). Um zero do texto completo só vale depois de recarregar. Exemplo inventado: `+"Bento Jatobá" +Curió` dá zero; a mesma página, recarregada, traz três folhas. Visto várias vezes em 28/12/2026.

**Continuou respondendo "Inclua o sobrenome" mesmo com o nome inteiro em `q.text`?** Repita só o sobrenome no parâmetro `q.surname` do endereço:

1. Escreva o nome e a palavra obrigatória em `q.text`, com `+`, como sempre.
2. Acrescente `&q.surname=SOBRENOME` no endereço: `familysearch.org/pt/search/full-text/results?q.text=%2B"Bento Jatobá" %2BCurió&q.surname=Jatobá&count=100`.

Exemplo inventado: `+"Bento Jatobá" +Curió` sozinho é recusado; com `q.surname=Jatobá`, vem a lista. *Engana:* o sobrenome mal lido pela máquina fica de fora (tente outra grafia), e combinar com filtro de filme junto pode devolver "Algo deu errado". Testado em 31/12/2026: buscas recusadas duas vezes passaram com o sobrenome repetido no endereço.

**Recarregou duas ou três vezes e continua zero? Teste o canário antes de anotar.** Às vezes não é a sua busca: é o site inteiro que está fora do ar, e o texto completo não avisa. Ele devolve `(0)`, com a frase de "nenhum resultado", igualzinho a uma busca que funcionou e não achou nada. Se você anotar esse zero no diário, fica com um "não existe" falso, e meses depois ninguém lembra de refazer.

O canário é uma busca que você **já fez e já trouxe resultado**, de preferência de um papel que você abriu e leu na imagem. Guarde a frase dela e quantos resultados deu.

1. Antes de anotar qualquer zero do dia, repita a busca do canário, sem mudar nada no endereço.
2. O canário trouxe os mesmos resultados? Então o seu zero é de verdade e pode ser anotado.
3. O canário deu zero? O serviço está com defeito. **Não anote zero nenhum daquele dia** e volte noutra hora.
4. Na dúvida, olhe também o catálogo: quando ele mostra "Algo deu errado" ("Something Went Wrong"), é o site, não você.

Exemplo inventado: de manhã, `"Bento Jatobá"` trouxe 7 folhas, e você guardou isso como canário. À tarde, três buscas de sobrenomes da família dão zero. Você repete o canário: 0 folhas. Como o canário caiu, os três zeros da tarde não valem, e nada vai para o diário.

Testado em 30/12/2026: a mesma frase entre aspas deu **7 folhas às 14h05 e 0 às 14h40**, sem mudar uma letra do endereço; na mesma hora, o catálogo e a busca de registros respondiam "Something Went Wrong". Recarregar não resolveu, ao contrário do defeito intermitente do parágrafo acima, que passa na segunda carga. *Engana:* a coleção pode ter sido mesmo reindexada e o canário ter mudado de forma — por isso escolha um canário de papel lido na imagem, e tenha mais de um se puder.

O zero pode ser da busca, e não do livro. Quando você tem motivo para achar que a pessoa está naquele livro, faça nesta ordem:

1. **Acerte o ano.** Depende de onde você está buscando:
   - **Dentro de um livro só** (pelo número do filme): tire o ano. Os dois filtros juntos escondem resultado. O motivo mais provável é o site datar o livro errado, ou não datar. Num filme nosso, um sobrenome deu 0 com o ano e 56 sem ele. Sete eram do livro e da época que interessavam.
   - **Na busca aberta**, sem filme: não tire. Sem o ano podem vir 40 mil resultados. Vá por períodos de 10 anos, um de cada vez, e anote quantos vieram em cada um. Ainda é muito? Períodos de 5 anos, ou junte o lugar ou o nome da mãe. Veja na tela se o site aceitou o período.
2. **Busque só o primeiro sobrenome**, dentro do filme, e leia a lista toda. O segundo é o que mais sai errado.
3. **Troque de pessoa.** A máquina pode ter destruído o nome do pai e lido bem o da mãe. No casamento, tente o outro noivo.
4. **Sobrenome raro?** Faça a lista de como ele pode sair errado, a partir do primeiro achado: letra trocada, letra a mais, palavra partida no fim da linha.
5. **Passe para o texto completo**, com o nome entre aspas e a cidade: `+"Nome Completo" +Cidade`. Um óbito que deu zero na busca por nome com a cidade veio em primeiro lugar assim, em 27/12/2026.
6. **Leia folha por folha** os anos que importam. Dois papéis fortes da nossa pesquisa só saíram assim.

**Sobrenome com til ou acento: desconfie do zero.** O texto completo procura no que a máquina leu da imagem, e em letra manuscrita o til e os acentos são o que ela mais erra. **Brandão** vira **Brando**, **Conceição** vira **Conceicao** ou **Conceiçao**. Antes de aceitar o zero, busque também a forma **sem acento e sem til**, a forma **truncada** do jeito que a máquina erraria, e um **nome próprio raro** da mesma pessoa no lugar do sobrenome. Exemplo inventado: o livro traz "Rita Curió Jatobá", a máquina leu "Rita Curio Jatoba", e a busca pela forma certa dá zero. A busca por "Curio" acha. *Engana* porque a forma sem acento traz muito mais ruído, inclusive espanhol e português de Portugal: some o lugar ou o ano para apertar. Testado em 29/12/2026: um assento que eu já tinha **aberto e lido na imagem**, com o sobrenome escrito com til, não aparecia na busca por esse sobrenome. Falta anotar qual das outras formas traz o registro. Dica de [araujogbs](https://github.com/araujogbs), no [PR 230](https://github.com/jotage0410/genealogia-brasil/pull/230).

**Na frase entre aspas, tire todos os acentos.** Vale para til, cedilha, agudo, circunflexo e crase, e também para a palavra solta ao lado. Exemplo inventado: `+Cabreuva +"Simão Andiroba"` dá zero, e `+Cabreuva +"Simao Andiroba"` traz vinte e duas folhas, quase todas com "Simão" escrito no assento. Ou seja: às vezes quem não aguenta o acento é a busca, e não a leitura da máquina. Testado em 31/12/2026, mudando só o til e deixando o resto igual: zero com til, vinte e dois sem. *Engana* porque sem acento vêm mais homônimos. O teste foi só no texto completo, e não nos campos de nome da busca de **Registros**.

**O nome comprido deu zero? Corte a frase para as duas primeiras palavras.** Serve para quem tem três ou quatro nomes.
1. Busque o nome inteiro entre aspas, com uma palavra solta ao lado.
2. Deu zero? Deixe na frase só as duas primeiras palavras. Na palavra solta, ponha o primeiro nome de um filho ou do cônjuge.
3. Vieram centenas? Você cortou demais: devolva uma palavra.

Exemplo inventado: `+casamento +"Teodoro Sapucaia Jatoba"` dá zero. `+Lucas +"Teodoro Sapucaia"` traz três folhas, e uma é o batismo de Lucas. Testado em 31/12/2026, em dois ramos, com nomes de quatro palavras: o nome inteiro deu zero nos dois, e as duas primeiras palavras acharam. *Engana* com sobrenome comum: um corte desses devolveu 501 folhas. Confira sempre os pais no assento, e não só o nome.

**No texto completo, dentro de um filme, teste também o contrário.** Ali já vimos o zero sumir quando se *põe* o ano:
1. Busque o sobrenome com o número do filme, sem ano.
2. Deu zero? Ponha um período que cubra o filme inteiro e refaça.
3. Ainda zero? Troque o campo: só o sobrenome, depois o nome completo.
4. Se usar o lugar, escreva só o município, sem província nem país.
5. Busque um sobrenome que você já viu naquele livro. Também deu zero? O problema é da busca. Vá ao índice do ano, que em livro de cartório costuma ficar no fim.

Exemplo inventado: "Jatobá" no filme dá zero. Com o período de 1866 a 1890, traz catorze. Testado em 28/12/2026, em filmes de registro civil do sul da Itália: um sobrenome deu 0 sem o ano e 14 com ele. *Engana* quando o site está falhando e devolve vazio para tudo: refaça mais tarde. Dica de [gabriellorencetti](https://github.com/gabriellorencetti), no [PR 164](https://github.com/jotage0410/genealogia-brasil/pull/164).

**Exemplo inventado:** você procura um filho de Simão Jatobá Curió por volta de 1850. Com o ano, zero. Sem o ano, só "Jatobá" no mesmo filme traz doze. Um deles é "Simão Jatobá Cario", casado com a mesma Rita. É ele.

**Quando engana:** sem o ano aparece gente de outra época, então confira a data na página. Por período, fica de fora o registro que o site não datou: para esse, só dentro do filme. Sobrenome comum só rende dentro de um filme. E zero que você teve com filtro de ano, no passado, precisa ser refeito.

### No catálogo, filme sem lupa costuma não ter índice, e o zero dele não vale
Na lista de filmes de cada ficha do catálogo, a **lupa** abre o índice de nomes e a **câmera** abre as imagens. Filme sem lupa costuma não ter índice: buscar nele por nome dá zero mesmo quando a pessoa está lá.

1. Abra a ficha do lugar e veja **quais filmes têm lupa**.
2. Busque o nome por número de filme só nesses.
3. Antes de acreditar no zero, **teste com alguém que você sabe que está lá**.

Isso também serve ao contrário: dá para usar de casa o índice de um filme cuja imagem só abre em centro.

Exemplo inventado: o casamento de Bento Jatobá deu zero no filme de 1904 a 1916, e o filme não tinha lupa.

*Engana:* o filme com lupa pode ter só uma parte indexada. Testado em 30/12/2026, em Lavras da Mangabeira (CE): o casamento de controle, de 1900, apareceu no filme com lupa. Dica de [rckmath](https://github.com/rckmath).

### O livro daquele ano foi filmado? Ponha os livros da paróquia em ordem
Serve para achar o buraco entre um livro e outro, antes de gastar horas procurando um ano que não está no site.

1. Abra uma folha de um livro da paróquia.
2. Tire `view=fullText` do endereço. No alto aparece a trilha da coleção: o estado, a cidade e a paróquia.
3. Clique no nome da paróquia. O site lista os livros dela naquela coleção, com o tipo e os anos.
4. Separe só os casamentos, ou só os batismos, e ponha em ordem de data. O intervalo sem livro é o buraco.
5. Anote o buraco. Ali, "não achei" quer dizer "não está nesta lista". O caminho passa a ser o inventário, o testamento ou o arquivo da diocese.

**Exemplo inventado:** Rita Curió casou por volta de 1850, e a lista da paróquia pula de 1801 para 1872. Não adianta continuar ali.

*Engana* porque a lista repete os títulos errados do catálogo, e livro com o nome de outra cidade não aparece nela. Confira também [pelo número do filme](../fontes/maranhao.md#são-luís-século-18-casamentos-da-catedral-guardados-como-rosário). Testado em 01/01/2027, com conta grátis, na Catedral de São Luís: a lista não tem casamentos entre fevereiro de 1801 e agosto de 1872. Dica de [victorfontenelleadv](https://github.com/victorfontenelleadv), na issue [1395](https://github.com/jotage0410/genealogia-brasil/issues/1395).

### O batismo foi aqui, mas o assento está no livro da paróquia vizinha
Serve quando a família morava perto de uma igreja, o livro dela cobre a data, e o batismo de um dos filhos não está lá. Duas coisas podem ter acontecido:
- os pais moravam no território de outra paróquia, e o padre mandou o assento para lá;
- o vigário da outra paróquia veio batizar na capela, e escreveu tudo no livro dele.

1. Leia os batismos dos **irmãos** e anote onde os pais moravam. Picada, rincão e costa de rio podiam ser de outra paróquia.
2. No livro daqui, leia também as linhas soltas **entre** os assentos e na margem. O padre podia deixar um recado curto, com o nome da criança e a paróquia para onde mandou o assento. O recado pode estar no batismo de um irmão, anos depois.
3. Não há recado? Veja no [método 19](19-toponimia-e-desmembramentos.md) quando a paróquia foi criada. Antes disso, o livro é o da paróquia de onde ela saiu. As vizinhas aparecem em [Lugares ao redor](#imagens-os-lugares-ao-redor).
4. Abra o livro de batismos da outra paróquia e [folheie pela data](#folhear-um-livro), do nascimento até uns seis meses depois. Olhe o alto da folha e a margem: o padre podia escrever ali o nome da capela e juntar os batismos da viagem.
5. Achou um batismo da sua capela? Leia as folhas de antes e de depois, uma a uma. Irmãos, primos e vizinhos costumam estar juntos.
6. Espere o sobrenome escrito de outro jeito: quem ouviu foi outro padre. Confira pelos pais, pelos padrinhos e pelo dia do nascimento.

**Exemplo inventado:** Bento Jatobá nasceu na Picada do Curió, e o livro da Vila do Ipê, a igreja mais perto, não tem o batismo dele. No mesmo livro, três anos depois, há uma linha entre dois assentos: "Rita, da Picada do Curió, mandou-se o assento para Porto do Sabiá". O batismo de Bento está no livro de Porto do Sabiá, com "na Capella do Ipê baptizei" e o sobrenome Jotobar.

*Engana* de três jeitos. O recado vale para aquela criança, e não prova que os irmãos foram para o mesmo livro. O índice do site mostra a cidade do livro, e não a da capela: parece que a família se mudou. E nome igual no livro vizinho pode ser outra criança. Testado em 01/01/2027, na imagem, em dois livros do interior do Rio Grande do Sul: um batismo da década de 1860, feito na capela, não estava no livro dela e estava no da paróquia vizinha, com o dia do nascimento que a família já tinha. O recado do padre, num livro posterior, foi o que apontou a paróquia certa.

### Antes de anotar o zero: esse tipo de registro existe no índice daquele lugar?
Serve antes de escrever "não achei o nascimento de fulano em tal cidade". O índice de uma cidade pode ter
milhares de óbitos e de casamentos e **nenhum** nascimento, porque aquele livro não foi indexado. Procurar
nascimento ali devolve zero sempre, para qualquer nome, e esse zero não quer dizer nada sobre a pessoa.
É um teste de 30 segundos, e diferente de [fazer a conta do índice de um livro](#o-índice-deste-livro-serve-faça-a-conta),
que mede a qualidade de um livro que você já achou: este diz se o livro chegou a entrar no site.

1. Repita a sua busca **sem nome nenhum**: só o lugar e os anos. No campo do sobrenome ponha um curinga
   largo, `*a*`, que o site exige algum sobrenome.
2. Na lista, olhe o **tipo** de cada resultado: "Certidão de nascimento", "Certidão de óbito", "Certidão de
   casamento", "Batismo".
3. Olhe três páginas longe uma da outra, com pausa, para não levar [429](#erro-429-não-é-não-achei). Não aparece
   nenhum do tipo que você procura? Esse livro não deve estar no índice: o zero é do site, não da família.
4. Anote isso no diário, com o número total de registros que o lugar tem no período, e vá para o cartório,
   para a paróquia ou para as imagens não indexadas.

**Exemplo inventado:** Rita Curió nasceu em 1937 na Vila do Cedro e a busca não acha. Refazendo só com
"Vila do Cedro" e 1936 a 1939, sobrenome `*a*`, vêm 4.800 registros em 49 páginas, e todos são óbito ou
casamento. O livro de nascimentos da vila não está no site: o zero não era dela.

**O que voltou no teste, em 31/12/2026:** numa cidade da Baixada Fluminense, 1936 a 1939, a busca só por
lugar e anos trouxe 4.800 registros e nenhum nascimento ou batismo. Num município do noroeste do mesmo
estado, a mesma busca trouxe certidões de nascimento de 1899, 1903, 1906, 1916, 1918 e 1923. Ali o zero
de um nome pesa. No segundo caso, o teste também mostrou que o distrito que eu procurava não tinha **nenhum**
registro, enquanto os distritos vizinhos tinham: o livro daquele distrito não foi indexado.

**Quando engana:** a lista vem por relevância, não por tipo, então olhe mais de uma página antes de
concluir. O índice muda: o que falta hoje pode entrar no ano que vem, e por isso vale anotar a data do
teste. E o tipo certo pode estar ali com o nome escrito de outro jeito, ou dentro de outra coleção.

### O catálogo deu zero? A busca de Imagens é outra base
O catálogo (`/search/catalog`, campo Lugar) e a busca de Imagens (`/records/images/search-results`, caixa Place) **não leem o mesmo acervo**. Cidade que o catálogo não conhece pode ter centenas de grupos de imagem, e livro que está no catálogo pode não ter imagem nenhuma on-line.

1. Busque a cidade no catálogo, pelo campo Lugar.
2. Deu zero? Busque a **mesma cidade** na busca de Imagens.
3. Faça o contrário também: livro que apareceu no catálogo nem sempre aparece em Imagens.
4. Nos dois, teste o estado inteiro antes de aceitar o zero. O estado respondeu? A busca funciona, mas o filtro da cidade ainda pode estar errado: faça o [teste da cidade vizinha](#teste-de-cobertura-a-cidade-vizinha-diz-mais-que-o-estado-inteiro).

**Exemplo inventado:** a cidade onde morava Bento Jatobá dá **zero** no catálogo, sem uma obra sequer, e **684 grupos de imagens** na busca de Imagens, quase todos processos de cartório judicial. Quem parou no catálogo perdeu o acervo inteiro.

**Testei** em 29/12/2026, numa pesquisa real, nas duas cidades vizinhas que me interessavam, com o estado inteiro como teste de cobertura: o estado devolveu 49 obras no catálogo, o que mostra que a busca funcionava e o zero era mesmo da cidade.

**Quando engana:** livro listado no catálogo pode estar sem imagem on-line, ou só abrir num centro do FamilySearch. E nenhum dos dois mostra o que a paróquia ou o cartório nunca deixou filmar. Dica de [araujogbs](https://github.com/araujogbs), no [PR 245](https://github.com/jotage0410/genealogia-brasil/pull/245).

### Quem produziu o papel: o filtro por criador
Serve para achar listas que não são de igreja nem de cartório: eleitores, alunos, imigração, polícia, processos. Muitas estão guardadas só com o nome do estado, e por isso a busca pela cidade dá zero. Criador é quem fez o papel. Para quem guarda o livro, veja [o filtro por guardião](#quem-guarda-o-livro-o-filtro-por-guardião).

1. Em [Imagens](https://www.familysearch.org/pt/records/images/search-results), com a conta grátis aberta, abra "Refinar busca".
2. Em **Criador**, escreva o nome do arquivo ou do tribunal do estado e clique em **Atualizar**. Pelo endereço: `https://www.familysearch.org/pt/records/images/search-results?creator=NOME-DO-ARQUIVO`, com `%20` no lugar dos espaços.
3. Deixe o lugar vazio na primeira vez. Percorra a lista e anote tipo, anos e número de cada volume que pode servir.
4. Repita com o lugar preenchido. A diferença entre as duas listas são os volumes que a busca pela cidade não mostra.
5. Abra o volume e procure a folha de rosto de cada caderno: é ela que diz o distrito e o município.

**Exemplo inventado:** "Vila do Cedro" em Imagens só traz igreja. Pelo criador "Arquivo Público", sem lugar, aparece "Eleitores, 1890". No meio do volume começa o caderno da Vila do Cedro, com Bento Jatobá, 41 anos, lavrador, filho de Simão.

**Quando engana:** o nome do criador tem de estar como no site, com acento. O mesmo arquivo pode aparecer com mais de um nome. O rótulo do volume mente: um "Viçosa, 1900" juntava listas de muitos municípios. E a primeira imagem pode ser uma capa com restrição, com o resto aberto: avance uma ou duas antes de desistir.

**O que testei, em 01/01/2027:** [Arquivo Público Mineiro](https://www.familysearch.org/pt/records/images/search-results?creator=Arquivo%20P%C3%BAblico%20Mineiro), 1.379 volumes, com eleitores, escolas, imigração e polícia; quase todos dizem só "Minas Gerais". Li listas de eleitores com idade e nome do pai em volumes que a busca pela cidade não trazia. Também testei o [Tribunal de Justiça de Minas](../fontes/minas-gerais.md). Não testei outros estados.

### Na lista de Imagens, o botão de abrir pode levar a outro livro
Na lista de resultados da busca de Imagens, o botão "Abrir imagens" de uma linha às vezes abre outro grupo da lista, em geral o primeiro. Quem não olha o título lê o livro errado achando que é o certo.

1. Na lista, anote o número do grupo de imagens (DGS) do livro que você quer.
2. Em vez de clicar no botão da linha, abra `https://www.familysearch.org/search/film/NÚMERO`.
3. Dê dois cliques na miniatura para ver a imagem grande.
4. Antes de ler, confira o título no alto da tela: tipo de registro e anos.
5. O grupo abre todo com cadeado pelo endereço? Clique na câmera de um registro do índice daquele livro, como em [Porta fechada](#porta-fechada). Ali também aparece "Imagem com restrição"? Está fechado: pare.

**Exemplo inventado:** a lista de uma cidade mostra "Registros de óbito, out. 1936 - mar. 1938". O botão dessa linha abre "Registros de casamento, mar. 1938 - jan. 1940", o primeiro da lista. Pelo endereço com o número do grupo dos óbitos, abre o livro certo.

**Quando engana:** não acontece sempre, e o mesmo botão pode funcionar numa outra hora. Testado em 31/12/2026, com conta grátis, em casa, em duas cidades diferentes: o erro apareceu três vezes, e nas três o endereço com o número abriu o livro certo.

### Teste de cobertura: a cidade vizinha diz mais que o estado inteiro
O passo 4 de [O catálogo deu zero?](#o-catálogo-deu-zero-a-busca-de-imagens-é-outra-base) manda testar o estado antes de aceitar um zero de cidade. O estado quase sempre responde, então esse teste passa também quando o problema é o **filtro** ou a **grafia do lugar**, e não o acervo. Repetir a mesma busca numa cidade **vizinha**, de porte parecido, testa o mesmo filtro na mesma altura e separa três coisas que, na tela, parecem iguais: busca quebrada, filtro que não serve para aquele município, e acervo que não existe.

1. Deu zero na cidade que você procura? Não pare no estado.
2. Refaça a **mesma** busca, com o **mesmo** filtro, trocando só o nome da cidade pelo de uma vizinha de porte parecido.
3. A vizinha também deu zero: é a busca ou o filtro. Tire o `.exact` do lugar, mude a grafia, refaça.
4. A vizinha respondeu e a sua não: o zero deve ser de acervo. Antes, teste a sua cidade com o nome antigo e com o município de que ela saiu. Confirme na outra base (catálogo e Imagens não leem o mesmo acervo).
5. Anote no diário as duas buscas, com o número que cada uma devolveu.

**Exemplo inventado:** casamentos Jatobá em Vila do Cedro dão zero. Com o sobrenome mais comum da região, também zero, e é fácil concluir que o filtro quebrou. O mesmo filtro em Vila das Pedras, ao lado, devolve 33 casamentos. O filtro está bom: o Cedro é que não tem casamento indexado.

**Testei** em 31/12/2026, em dois municípios vizinhos do interior do Rio de Janeiro. No primeiro: catálogo zero, Imagens zero, e nenhum casamento indexado, nem com o sobrenome mais comum. No segundo, com as mesmas buscas: uma obra no catálogo e 33 casamentos de um sobrenome só. Antes do teste da vizinha, eu tinha concluído que o filtro de lugar estava derrubando registros do município inteiro. Estava errado, e só o teste da vizinha mostrou isso.

**Quando engana:** a cidade vizinha pode ter sido de outro município, de outra comarca ou de outra diocese na época, e aí o acervo dela não diz nada sobre a sua. Porte parecido importa: comparar um distrito pequeno com a sede da comarca engana. E zero nas duas não prova que o livro não existe, só que não está no site. Dica de [amenoarnt](https://github.com/amenoarnt).

### O catálogo dá zero até para cidade grande? Pergunte direto
Às vezes a página do Catálogo mostra "Resultados da pesquisa (0)" para qualquer lugar, até para cidade que com certeza tem livro. É a página que falhou, e não o acervo. Dá para fazer a mesma pergunta pelo endereço que ela usa por trás.

1. Entre na sua conta do FamilySearch e abra uma nova aba no mesmo navegador.
2. Cole `https://www.familysearch.org/service/search/catalog/v3/search?count=50&q.keywords=CIDADE`, com o nome no lugar de CIDADE.
3. A resposta vem em texto corrido. Em cada item, `title` é o nome do conjunto, e `identifier` acaba no número dele, como `koha:123` ou `olib:123`.
4. Abra `https://www.familysearch.org/pt/search/catalog/NÚMERO`, com esse número, para ver a ficha e se há imagem.

Exemplo inventado: a página dá zero para Vila do Curió. O endereço direto traz um livro de famílias da região e os registros de uma paróquia.

*Engana* porque a busca é por palavra e mistura cidades de nome parecido, como Serro, em Minas, e Serro Ventoso, em Portugal: confira o estado no título. Zero aqui também não prova que o livro não existe. É um endereço interno do site, que pode mudar sem aviso, e fora da conta pode falhar. Faça uma pergunta por vez, na mão.

Testado em 30/12/2026, com a conta aberta: a página deu zero para várias cidades de Minas, e a busca por palavra respondeu sempre. A busca por lugar, no mesmo endereço, ora respondeu, ora deu zero para a mesma cidade. Dica de [isabellamirand21-arch](https://github.com/isabellamirand21-arch), na issue [709](https://github.com/jotage0410/genealogia-brasil/issues/709).

### Ficha sem fonte nenhuma? Leia o histórico dela
Toda ficha da árvore tem **"Mostrar todas as alterações"**. Quem mudou um nome ou uma data às vezes escreve, no campo do motivo, de onde tirou: o livro, a caixa, a data. Zero fontes quer dizer que ninguém anexou, e não que não há papel. Veja também [o motivo de cada dado](04-familysearch-lancar.md#antes-de-trocar-um-dado-leia-o-motivo-antigo).

1. Abra `https://www.familysearch.org/pt/tree/person/changelog/CÓDIGO`, com o código da ficha.
2. Procure a palavra **"Motivo"**.
3. Veja **quem criou a ficha e em que dia**, e o que a mesma pessoa anotou nos parentes naquele mesmo dia (aba Colaborar).
4. Repare nas datas escritas como **"antes de"** e **"depois de"**: costumam vir de um papel que diz "já falecido".

Exemplo inventado: a ficha de Bento Jatobá tem zero fontes, e o motivo do nome diz "livro de testamentos, caixa 12, 1870".

*Engana:* é a palavra de outra pessoa, que você não pode conferir. Serve como **pista de onde está o papel**, não como prova. Testado em 30/12/2026, em Itabaiana (SE): deu o número da caixa de um testamento. Dica de [rckmath](https://github.com/rckmath).

### O registro pode estar na ficha de um parente
O índice às vezes grava o ano ou um nome errado, e aí nenhuma busca por nome, lugar e década acha o registro. Mas alguém pode ter anexado esse registro a uma ficha da árvore coletiva.

1. Na Árvore Familiar, abra a ficha do pai, da mãe, do sogro ou de um irmão de quem você procura. Vale até ficha que parece errada.
2. Abra a aba **Fontes**. Clique no título de cada fonte para abrir: ela mostra as outras pessoas do registro, como filhos, genros e noras.
3. A lista é longa? Role até o fim. As últimas fontes só aparecem depois de rolar.
4. Achou o nome que interessa? Abra o link do registro e depois a imagem.
5. Compare o ano e os nomes da imagem com os do índice, e anote a diferença no diário de buscas.

**Exemplo inventado:** o casamento de Bento Jatobá não sai em busca nenhuma. Na ficha do pai dele há onze fontes. A quinta é um casamento em que Bento aparece como filho, com a data "1817". Na imagem, o ano é 1917, e a mãe, que o índice chama de Joana, é Josefa.

**Quando engana:** fonte anexada não prova que a ficha está certa. Veja [a ficha já estava pronta](02-prova.md#a-ficha-já-estava-pronta-como-medir-o-que-ela-vale). No teste, a ficha onde o registro estava trazia o nome do pai trocado. E o que vale é a imagem: sem ela, continua **só índice**.

Testado em 28/12/2026, uma vez: duas buscas por nome, lugar e década tinham dado zero para um casamento civil da década de 1920; ele estava entre as fontes da ficha do pai do noivo, com o século errado no índice. Dica de [dantba](https://github.com/dantba), no [PR 133](https://github.com/jotage0410/genealogia-brasil/pull/133).

**Olhe também a aba Colaborar da ficha.** Quem pesquisou antes pode ter deixado ali a transcrição de um registro com o link da imagem, sem anexar nada em Fontes. Exemplo inventado: a ficha de Rita Curió não tem fonte nenhuma, mas uma nota em Colaborar copia o batismo dela e dá o endereço da foto. *Engana* porque a transcrição é de outra pessoa: abra a imagem. Visto em 29/12/2026, em uma ficha. Dica de [Avila237](https://github.com/Avila237).

**E a aba Memórias.** Ali os parentes sobem fotos de páginas de livro, de inventário e de jornal, e histórias copiadas de livros da região, às vezes com a página citada. Abra cada foto em tamanho grande (as setas no alto passam para a seguinte) e clique na história para ler o texto inteiro. Faça o mesmo na ficha dos pais e dos filhos. Exemplo inventado: a ficha de Bento Jatobá tem 2 fontes e 9 memórias; quatro são fotos das páginas 30 a 33 de um livro sobre a vila, grifadas, e dizem onde os filhos nasceram e com quem a viúva casou de novo. *Engana* de três jeitos: foto de livro é fonte secundária e vale o que o autor apurou; memória sem título nem página não dá para citar; e memória anexada não prova que a ficha juntou a pessoa certa, então confira se o papel fala mesmo dela. Visto em 31/12/2026, em uma ficha com 12 fontes e 13 memórias: três páginas de um livro estavam só em Memórias.

### A fonte que outro parente anexou mostra a busca que ele fez
Serve para descobrir em que tipo de papel a sua cidade aparece, e procurar ali os outros ramos da família. Às vezes a ficha tem uma fonte que não é de igreja nem de cartório, como uma nomeação de polícia ou uma lista de escravizados libertos. Em geral o parente achou pela busca de texto completo, e o link da fonte guarda essa busca.

1. Na Árvore Familiar, abra a ficha e a aba **Fontes**. Ligue "Visualização detalhada".
2. Veja o campo "Página do site". Tem `view=fullText` e `keywords=` no link? A fonte veio do texto completo. O título diz o arquivo e a série.
3. Na [busca de texto completo](https://www.familysearch.org/pt/search/full-text), procure a cidade com cada sobrenome da família, com `+` na frente: `+Cedro +Curió`.
4. Em **Filtros**, abra **Ano** e marque "1800 d.C.". Sem isso, vêm muitos óbitos recentes de outras cidades.
5. Abra a imagem e leia a folha inteira. A máquina erra nomes, e o papel pode citar mais de uma pessoa da família.

**Exemplo inventado:** na ficha de Bento Jatobá há uma fonte de 1875, de um livro da polícia da província. Repetindo a busca com `+Cedro +Curió`, aparece o avô de Rita Curió num papel da mesma província.

*Engana* porque nem todo livro tem transcrição, e zero não prova nada. Há muito homônimo: nome igual só vale com lugar e época batendo. O filtro de ano usa datas lidas pela máquina, às vezes erradas. E fonte anexada não prova que a ficha está certa. Testado em 01/01/2027, com uma cidade do sertão da Bahia e conta grátis: com o filtro de 1800, cada sobrenome deu de 0 a 23 resultados, e deu para ler todos. Vieram papéis do Governo da Província, sobre polícia, escolas e escravizados. Dois foram conferidos na imagem, e numa das folhas havia um segundo nome da família que a busca não tinha mostrado. Dica de [felipefjo](https://github.com/felipefjo), na issue [1262](https://github.com/jotage0410/genealogia-brasil/issues/1262).

## O índice deste livro serve? Faça a conta
Antes de aceitar um zero, veja quanto do livro está no índice:

1. Abra o livro e leia algumas folhas. A primeira imagem tem cadeado? Digite um número do meio: às vezes só o começo está fechado.
2. Anote dez nomes, ou dez casais, com o ano.
3. Procure os dez na busca de registros, com lugar e ano. Procure dois ou três também no texto completo.
4. Vieram quase todos? O zero pesa. Vieram poucos? O zero não diz nada: folheie.

**Exemplo inventado:** Bento Jatobá e Rita Curió estão na folha 10, mas a busca por Bento Jatobá dá zero. O índice pulou o casal.

**O que voltou no teste, em 27/12/2026:** num livro de casamentos de Viçosa, em Alagoas (filme 005536559), só 4 de 10 casais lidos no papel vieram na busca. No texto completo, nenhum dos 2 testados.

**Quando engana:** a grafia pode ser outra no índice, então a conta pode ser um pouco melhor do que parece. E vale só para aquele livro: o vizinho pode estar bem indexado. Dica de [Slayther13](https://github.com/Slayther13), no [PR 50](https://github.com/jotage0410/genealogia-brasil/pull/50).

### O teste da Maria: a máquina leu este livro? E até que ano?
Antes de acreditar num zero, procure uma palavra que **tem** de existir ali. Em livro brasileiro de igreja ou de cartório, "Maria" serve quase sempre. São dois minutos, sem abrir imagem nenhuma.

**No texto completo, para um livro só.** Busque `Maria` dentro do filme, com `q.text=Maria&q.groupName=000000000`.

- **Espere [a página terminar de carregar](#deu-zero-ainda-não-acabou) antes de ler o número**, o que pode passar de 20 segundos. Em 31/12/2026, o mesmo livro mostrou 0 em 1 segundo e 400 em 3 segundos. Dica de [armand1m](https://github.com/armand1m).
- Vieram dezenas? A máquina leu o livro, e o zero do seu sobrenome passa a dizer alguma coisa.
- Veio zero, mesmo depois de recarregar? O livro está fora da busca, e nenhum zero dali vale. Abra uma folha: a [transcrição pode estar na página](#livro-fora-das-duas-buscas-mas-já-com-transcrição-na-página). Não está? Só folheando.

**No índice, para uma cidade.** Busque o primeiro nome `Maria` com a cidade e **um ano por vez**: `q.givenName=Maria&q.birthLikePlace=CIDADE&q.birthLikeDate.from=1925&q.birthLikeDate.to=1925`. Anote quantas vieram em cada ano. Onde a conta despenca, o índice acaba. O site pediu "Inclua o sobrenome"? Ponha um sobrenome comum, o mesmo em todos os anos.

**Exemplo inventado:** "Jatobá" dá zero num livro de nascimentos. "Maria" também. O problema é do livro, e não do Bento: ele entra na fila de folhear. No índice da cidade, "Maria" dá 380 em 1924, 90 em 1926 e nenhuma em 1929, o ano em que Rita nasceu. O zero dela não quer dizer nada.

**O que voltou no teste, de 25 a 27/12/2026:** em sete livros, "Maria" deu zero, e em nenhum deles o zero dos sobrenomes valia. Num volume de 1810 a 1818, deu 101 páginas, e ali o zero dos outros nomes pesou. No índice de um município de Sergipe, "Maria" deu 405 fichas de nascimento em 1925, 101 em 1926 e nenhuma em 1927, 1938 e 1951.

**Quando engana:** ano com conta baixa pode ser livro pela metade, e não o fim do índice: teste mais dois ou três anos. E o índice e o texto completo são bases separadas. Num livro de óbitos, o texto deu zero para todos os sobrenomes de uma família, e o índice do mesmo livro tinha dez registros dela. Faça o teste nos dois. Dica de [viniciusdsandrade](https://github.com/viniciusdsandrade), no [PR 303](https://github.com/jotage0410/genealogia-brasil/pull/303).

### Ler o índice inteiro de um livro, período por período
O sobrenome pode ter saído errado no índice. Em vez de adivinhar a forma, leia todos os noivos, bebês ou mortos de um período do livro. A conta de cada período ainda mostra se aquele livro tem índice mesmo, ou se o zero dele não quer dizer nada.

1. Entre na conta grátis e abra este endereço, trocando GRUPO pelo número do livro: `https://www.familysearch.org/pt/search/record/results?q.filmNumber=GRUPO&q.surname=*&q.marriageLikeDate.from=1916&q.marriageLikeDate.to=1917&q.marriageLikeDate.exact=on&count=100`. Para nascimento, troque `marriageLikeDate` por `birthLikeDate` nos três lugares. Para óbito, por `deathLikeDate`.
2. Não tire o `.exact=on`: sem ele, o site mistura outros anos.
3. Espere a lista aparecer, uns 15 segundos. Anote quantos vieram e leia todos os nomes. Passou de 100? Primeiro encurte o período. Se não der, junte `&offset=100` no fim, uma página por vez, com uns 10 segundos entre elas, e pare se vier [429](#erro-429-não-é-não-achei).
4. Faça o mesmo com os outros períodos, de dois em dois ou de cinco em cinco anos, e anote a conta de cada um.
5. Compare. Um período com 200 registros ao lado de um com 6 quer dizer que o segundo quase não tem índice. O zero dali não vale.
6. Procure o número do filme no catálogo e veja se existe livro daqueles anos. Existe, e o índice está vazio? É livro para folhear.

Apareceu "Faça sua busca novamente"? É recusa, não é zero. Junte o lugar, com `q.marriageLikePlace=`, e refaça.

**Exemplo inventado:** Bento Jatobá não aparece nos casamentos da vila. De 1870 a 1882 há 260 registros no índice; de 1884 a 1899, só 6. O catálogo mostra um livro de 1883 a 1918. Bento casou em 1891, e o livro dele nunca foi indexado.

**O que voltou no teste, em 31/12/2026:** num cartório do litoral do Ceará, vieram 204 registros de casamento de 1910 a 1915 e 244 de 1918 a 1922, lidos quase todos. Na igreja da mesma vila, vieram 266 de 1870 a 1882 e 6 de 1884 a 1899. O catálogo tinha o livro desses anos.

**Quando engana:** registro com a data errada no índice cai em outro ano, e o que está sem data não aparece. Por isso, faça também a busca pelo sobrenome [sem o ano](#deu-zero-ainda-não-acabou). A conta é de registros no índice, e não de páginas do livro.

### A imagem para num ano, o índice vai muito além
Para uma cidade, "o que o FamilySearch tem" são **duas coisas**, e elas não cobrem os mesmos anos:

- **As imagens** dos livros, que você acha em Imagens ou no Catálogo. Elas param num ano.
- **O índice** estadual, como "Brasil, São Paulo, Registro Civil, 1925-2023". Ele costuma ir **décadas além** das imagens.

Isso tem duas consequências. Dá para achar o registro no índice e **não ter imagem nenhuma** para conferir. E dá para concluir errado que "a cidade acaba em tal ano" olhando só as imagens.

1. Antes de dizer "não tem", olhe as duas: busca de **Imagens** pelo lugar **e** busca de **Registros** com filtro de lugar e ano.
2. Achou no índice e não tem imagem? O achado fica em **só índice**, nunca em provado.
3. **Teste o zero com um sobrenome comum** na mesma cidade e no mesmo período. "Silva" dá centenas e o seu nome dá zero? A cobertura existe, e o problema é o nome. "Silva" também dá zero? Aí é falta de cobertura.

**Exemplo inventado:** numa cidade do interior paulista, as imagens de óbito vão até 1975 e as de casamento até 1942. Mesmo assim, uma busca por óbitos daquela cidade em 1989 devolve centenas de resultados indexados, de livros que não estão disponíveis em imagem.

**O que voltou no teste, em 28/12/2026:** numa cidade onde as imagens de óbito param em julho de 1975, uma busca por óbitos de 1978 a 1992 com um sobrenome comum devolveu 253.

**Quando engana:** o índice é leitura de máquina e erra muito em data e grafia. Ele serve para achar, não para provar. E a conta vale para aquela cidade: a vizinha pode estar coberta de outro jeito. Dica de [araujogbs](https://github.com/araujogbs), no [PR 97](https://github.com/jotage0410/genealogia-brasil/pull/97).

### Censo: quem morava na mesma casa
Serve quando o índice de um censo ou de uma lista de moradores traz só pessoas soltas, sem dizer quem é pai, mãe ou filho.

1. Ache uma pessoa e anote o código do registro, que vem depois de `1:1:` no endereço.
2. Na mesma coleção, busque os outros sobrenomes que você espera naquela casa.
3. Compare os códigos. Só o fim muda (`BP4`, `BP7`, `BPC`)? Eles podem ter entrado no índice um atrás do outro, na ordem do papel.
4. Abra a imagem e ponha `?view=index` no fim do endereço. O painel lista os nomes daquela folha em ordem, e você vê onde a casa começa e acaba.
5. Leia a imagem. O código parecido é pista, e quem prova é a folha.

Exemplo inventado: Bento Jatobá e mais cinco pessoas têm códigos quase iguais. No painel, as seis estão em fila, e depois vem Gaspar Sabiá, chefe da casa seguinte.

*Engana:* a casa pode ficar dividida entre duas folhas, então veja também a seguinte. E estar em fila não é ser parente: criado e hóspede entram junto. Testado em 29/12/2026 em dois censos da mesma cidade: nos dois, a imagem confirmou a casa. Dica de [benjenheiro](https://github.com/benjenheiro), na issue [394](https://github.com/jotage0410/genealogia-brasil/issues/394).

### O livro que a busca nunca leu
Há livro aberto, com foto, que não tem transcrição. A busca de texto completo não passa por ele e não avisa. O zero dela não vale para esse livro.

1. Em **Imagens**, escolha o lugar e veja a lista de livros. Repita com o nome antigo do município: a lista pode ser outra.
2. Abra o livro e veja o painel **Transcrição** em três ou quatro páginas escritas, longe uma da outra.
3. Vazio em todas? Anote "sem transcrição" e leia na imagem. Em processo de casamento, comece pela capa, que costuma ter o nome dos noivos.
4. Antes disso, procure na lista um livro de **proclamas**, os avisos de casamento. Pode estar com o rótulo "Registro de casamento". Ele junta noivos, pais e lugar onde moravam.

**Exemplo inventado:** a busca por "Jatobá" dá zero numa cidade. O volume de casamentos de 1943 nunca foi transcrito. Na capa de um processo está Bento Jatobá, e dentro, os pais dele.

**Quando engana:** página em branco também mostra o painel vazio. E, se a foto não abrir, o problema é do site naquela hora: pare e volte depois. Testado em 27/12/2026, por amostra, nos livros de uma cidade: quase todos os de casamento estavam sem transcrição, e o de proclamas tinha. Dica de [maronpsi-coder](https://github.com/maronpsi-coder), no [PR 51](https://github.com/jotage0410/genealogia-brasil/pull/51).

### Sem transcrição e sem achar o nome: o que ainda dá para fazer no livro
Três coisas que ajudam quando você já listou os livros da cidade em **Imagens** e a busca por nome não trouxe nada:

1. **Veja a tabela de nomes embaixo da imagem.** O painel Transcrição está vazio? Abra a mesma imagem sem `view=fullText` no endereço. Em alguns livros o site mostra ali os nomes, as idades, os pais e a data daquela folha. Passe imagem por imagem e leia a tabela. Achou um nome parecido? Confira na foto.
2. **Leia também os livros dos anos seguintes.** O livro de nascimentos traz a data em que a pessoa foi **registrada**, que pode ser anos depois do parto. Criança que falta no ano certo pode estar mais adiante, às vezes junto com os irmãos, registrados no mesmo dia.
3. **Título estranho não descarta o livro.** O site pode dar ao livro o nome de um lugar que não tem nada a ver com ele, como o de uma escola. Leia um registro inteiro: ele diz a paróquia ou o distrito de verdade.

**Exemplo inventado:** Rita Curió nasceu em 1896, e o livro desse ano não a traz. No livro de 1904, o pai, Bento Jatobá, registra no mesmo dia Rita e dois irmãos.

**O que voltou no teste, em 28/12/2026:** nos livros de nascimentos de Taquara, no Rio Grande do Sul, de janeiro a abril de 1904 (filme 004090051, itens 3 e 4), há crianças nascidas desde 1894. Num livro de óbitos de Santo Antônio da Patrulha sem transcrição (filme 004090822, item 6), a tabela trouxe os nomes. Um livro com nome de escola municipal (filme 004090067, item 1) era do cartório de Santa Cristina do Pinhal.

**Quando engana:** a tabela é leitura de máquina, erra nome e data e pula registro. Não apareceu nela? Isso não prova que o registro não existe. E nem todo livro tem a tabela. Dica de [bruschu](https://github.com/bruschu), no [PR 131](https://github.com/jotage0410/genealogia-brasil/pull/131).

### A transcrição deste livro presta? Faça a amostra
A conta de cima mede o índice. Esta mede a **transcrição**, o texto que a busca de texto completo usa. Serve para saber quanto vale um "não apareceu".

1. Escolha umas dez imagens espalhadas pelo livro, não só do começo.
2. Leia cada uma **primeiro na foto** e anote os nomes completos. Só depois abra a transcrição. Na ordem contrária, você lê o que a máquina sugeriu.
3. Conte como perdido o nome que a busca pelo sobrenome não acharia: trocado demais ou ausente.
4. Anote as formas erradas que viu e refaça a busca com elas.
5. Perdeu muito, ou o livro é o mais provável para o seu caso? Leia folha por folha.

**O que voltou no teste:** em 27/12/2026, em nove livros de cartório do Agreste de Pernambuco, de 1889 a 1932, a transcrição perdeu 163 de 956 nomes (17%). O melhor livro perdeu 6% e o pior, 27%. Nome de sítio saiu errado cerca de metade das vezes nos quatro livros em que olhei isso. A assinatura de um mesmo funcionário saiu certa em 5 de 19 vezes; o nome dele escrito no texto, em 3 de 3.

**Exemplo inventado:** a busca por "Curió" dá zero. Na amostra, "Curió" virou "Cunó" e "Carió". Com as duas formas, aparece Rita.

**Quando engana:** dez imagens dão uma ideia, não uma medida exata, e uma folha apagada pesa muito na conta. Dica de [Lucasilva999](https://github.com/Lucasilva999), no [PR 84](https://github.com/jotage0410/genealogia-brasil/pull/84).

**Anote até onde você leu**, para não descartar ninguém por engano meses depois:

| Anote | Quando | Descarta alguém? |
|---|---|---|
| simples | só busca, índice do site ou transcrição | não |
| parcial | leu na foto uma parte: alguns anos, só a margem, só os noivos | só dentro do que leu |
| completa | leu na foto todas as folhas que abrem, com pais e testemunhas | quase: sobram as folhas fechadas |

### Casamento em livro de duas colunas: o índice troca o noivo pelo de cima
Em livros de casamento de catedrais e matrizes grandes diagramados em duas colunas estreitas, com três ou quatro casamentos por página, o leitor automático do FamilySearch às vezes salta da rubrica do assento de cima para o meio do assento de baixo e cola o nome do **noivo anterior** na noiva e nos quatro pais do casamento seguinte. A busca pelo nome do verdadeiro noivo — e até pelo nome do pai dele, cujo filho aparece indexado com outro nome — falha ou engana.

1. Na [busca de registros](https://www.familysearch.org/pt/search/record/results), deixe o nome do noivo e até o sobrenome da noiva totalmente em branco.
2. Em **Nomes**, escreva apenas o primeiro nome da noiva com curinga no fim (por exemplo, `Clar*`), para contornar letra trocada no sobrenome dela.
3. Em **Pai**, preencha `Nomes do pai` e `Sobrenomes do pai` com o nome do **pai da noiva**. Se vier muita coisa, junte o país ou o estado.
4. Na lista, não descarte um casamento só porque o marido listado é um desconhecido: abra a ficha, confira os quatro pais e clique na **imagem original** (abrindo também a página seguinte quando o termo virar de folha).

**Exemplo inventado:** na Matriz da Vila da Praia, você procura o casamento de Tibúrcio Sabiá com Clara Curió (filha de Gaspar Curió e Olívia Imbuia) por volta de 1930, e toda busca por `"Tibúrcio Sabiá"` dá zero. Buscando apenas `Clar*` com pai `Gaspar Curió`, aparece o casamento de `"Clara Maria Curió"` em 1929 dando como marido `"Tomé Ipê"` e como sogros `"Belmiro Sabiá"` e `"Lívia Jatobá"`. Abrindo a imagem original, Tomé Ipê era o noivo do casamento do alto da coluna, enquanto o terceiro assento traz com todas as letras o casamento de Tibúrcio Sabiá com Clara Curió, revelando os pais dos dois, as idades, a terra natal da noiva e as duas testemunhas.

**Quando engana:** se o pai da noiva já tinha morrido e o pároco omitiu a filiação (como acontece às vezes com viúvas que casam de novo), a busca pelo pai da noiva não acha o termo; repita tentando só pela mãe da noiva ou procure no [índice do começo](#o-índice-no-começo-do-livro) ou [do fim do livro](#o-índice-no-fim-do-livro).

Testado em 30/12/2026, num livro de casamentos em duas colunas de uma catedral brasileira (1927 a 1931): o índice automático havia substituído o nome inteiro do noivo pelo do noivo do assento superior e trocado letras dos nomes da noiva e da mãe dela; a busca pelo primeiro nome da noiva com curinga somado ao pai da noiva trouxe o registro em dois resultados, e a leitura das duas páginas manuscritas confirmou o noivo verdadeiro e destravou seus dois pais.

### Livro fora das duas buscas, mas já com transcrição na página
Em microfilmes paroquiais do fim do século 19 e das primeiras décadas do século 20, é comum **só o último livro do rolo** ter entrado na busca por nome, enquanto sete ou mais volumes anteriores do mesmo filme dão zero tanto em **Registros** quanto na busca global de **Texto completo**. Mesmo assim, vários desses livros já têm a transcrição pronta dentro de cada página.

1. Na [busca de registros](https://www.familysearch.org/pt/search/record/results), preencha só o número do filme em **Filme/Ficha/Número do grupo de imagens** (`q.filmNumber=000000000`) e um prenome comum com curinga em **Nomes** (como `Ant*`), **sem lugar e sem ano**.
2. Olhe as datas e as cidades do que voltar: isso mostra na hora quais livros do rolo entraram no índice e se o indexador automático gravou parte dos assentos numa cidade de outro estado (o que esconde até o livro indexado quando você filtra por cidade ou estado).
3. Antes de passar para o número de filme vizinho, abra a ficha da paróquia no **Catálogo** e confira quais itens de cada rolo são mesmo daquela matriz: duas freguesias do mesmo centro costumam dividir rolos seguidos ou misturados.
4. Abra o volume não indexado em **Imagens** (pule da Imagem 1 para a Imagem 2 se a placa inicial mostrar cadeado) e acrescente `?view=fullText&lang=pt` ao fim do endereço: mesmo quando o livro dá zero na busca global de texto completo, o painel lateral **Transcrição** muitas vezes já traz o texto inteiro das duas colunas da folha, mudando junto a cada número digitado na caixa **Imagem**.
5. Achou o nome no painel ou nos anos-alvo? Confira sempre os nomes na margem e no corpo da própria imagem.

**Exemplo inventado:** na Matriz da Vila da Praia, toda busca por nome ou texto completo para o casamento de Belmiro Sabiá e Lívia Jatobá (por volta de 1905) e para o batismo do primeiro filho (1906) dá zero. Testando o rolo só com `Ant*`, vê-se que apenas o livro de 1927 a 1931 entrou no índice (com metade dos casamentos gravada por engano numa cidade de outro estado), enquanto os sete livros de 1898 a 1926 ficaram de fora; e o Catálogo avisa que o rolo seguinte inteiro pertence à vizinha Freguesia do Cedro. Abrindo em **Imagens** o livro de casamentos de 1898 a 1907 e o rolo anterior de batismos de 1905 a 1909 com `?view=fullText&lang=pt`, todas as páginas já mostram a transcrição lateral pronta, levando direto ao casamento de 1905 e ao batismo de 1906.

**Quando engana:** alguns livros ainda não passaram pela leitura óptica e abrem mesmo com o painel **Transcrição** vazio; e páginas manchadas ou de borda comida ("Volume em Mal Estado") podem pular linhas inteiras no texto lateral. Nos meses mais prováveis, leia também os nomes escritos na margem da foto.

Testado em 30/12/2026, nos microfilmes de uma catedral de capital brasileira: sete livros seguidos de casamentos (1898 a 1927) e dezoito de batismos (1905 a 1925) davam zero em **Registros** e na busca global de **Texto completo**, metade do único livro indexado do rolo (1927 a 1931) saíra com cidade de outro estado, o rolo imediato pertencia a outra paróquia do Centro, e três volumes não indexados (1898 a 1908, 478 aberturas conferidas) já traziam transcrição lateral completa em `?view=fullText&lang=pt`, revelando um casamento de 1905 e dois batismos de 1906 e 1908 conferidos na imagem.

## Folhear um livro
1. Abra uma imagem do começo, uma do meio e uma do fim. Anote o ano de cada uma.
2. Calcule a posição pela data e pule direto.
3. Leia a margem: ela traz os nomes.
4. O assento começa ou acaba no corte da página? Abra a imagem vizinha.

### Óbito fora do índice: vá ao livro pelo lugar e pelo dia
Serve para achar, ou descartar, um óbito que a busca por nome não traz, quando você sabe mais ou menos o dia e a região.

1. Em [Imagens](https://www.familysearch.org/pt/records/images/), escolha o município e o ano. Veja a lista de livros, com as datas de cada um.
2. Abra o livro e escreva um número do meio no campo da imagem. Leia a data e vá dividindo ao meio até cair no dia.
3. Leia uma semana para cada lado. O óbito pode ter sido registrado dias depois da morte.
4. Não está? Repita no município vizinho. Quem morre em hospital costuma ser registrado onde fica o hospital, e não onde morava.
5. Anote cada livro com os dias lidos, mesmo sem achar.

Exemplo inventado: Bento Jatobá morreu em março de 1968, segundo a família. Lidos quatro livros de dois municípios vizinhos em volta do dia, ele não está em nenhum. Ou a data está errada, ou o registro é de outra cidade.

*Engana* porque a data no título do livro pode estar errada: um dizia só agosto e trazia maio. O livro de um distrito pode estar com o nome do município antigo. E há lugar em que a lista só mostra processo da Justiça, sem livro de cartório. Testado em 27/12/2026, em cinco livros dos anos 1970 da Baixada Fluminense: deu para descartar, não para achar. Dica de [rodrigoleonessa](https://github.com/rodrigoleonessa).

### Filme com vários livros: ache onde cada um começa

Um filme de cartório pode juntar dez ou mais livros, com milhares de imagens. Você tem o número do livro e da folha, tirados da margem de outro registro (caminho 115 de [caminhos](01-caminhos.md), do [PR 114](https://github.com/jotage0410/genealogia-brasil/pull/114)), e precisa chegar lá sem passar imagem por imagem.

1. Abra o filme pelo número: `https://www.familysearch.org/search/film/NÚMERO`. Ele abre em grade, com as miniaturas.
2. Para pular, ponha `&i=` no fim do endereço, com o número da imagem **menos um**: `&i=1499` abre a grade na imagem 1500.
3. Procure na grade um cartão preto escrito "FIM" e, logo depois, duas ou três miniaturas com cadeado. É a troca de livro. A primeira miniatura com página depois delas é o começo do livro seguinte. Anote o número.
4. Abra essa imagem com o botão "View single image" e leia o ano. Não é o livro que você quer? Pule para a troca seguinte.
5. No livro certo, conte: cada imagem mostra o verso de uma folha e a frente da seguinte. A folha 22 fica umas 22 a 24 imagens depois do começo. O número da folha está impresso no canto de cima da página da direita.
6. Leia a folha indicada e a página antes dela: "fls. 22" na margem pode ser o verso da 22.
7. Letra miúda? O botão de baixar, com a seta para baixo, dá a página inteira em tamanho grande. Lê-se melhor do que aproximando na tela.

**Exemplo inventado:** a margem do casamento de Rita Curió diz "faleceu, livro C-7, fls. 22". O filme de óbitos do cartório tem 3.000 imagens. Na grade, há um cartão "FIM" na imagem 1200 e outro na 1410. A imagem 1204 é de 1938, o ano da anotação: o livro é esse. A folha 22 está na imagem 1226, e o óbito da Rita, no verso.

**Quando engana:** o cadeado no cartão de abertura não quer dizer livro fechado: as páginas seguintes podem abrir. Miniatura cinza pode ser só a grade carregando; espere antes de contar como troca de livro. Entre um livro e outro pode haver páginas de índice do livro anterior: abra uma para saber onde está. E o número do livro no cartório não é a ordem dele no filme: confira pelo ano.

Testado em 28/12/2026, num filme de óbitos de registro civil da Paraíba, com 3.318 imagens e 16 livros: a folha anotada na margem de um casamento estava 14 imagens depois do começo do livro, e o óbito, que a busca por nome e o texto completo não achavam, estava no verso dela. Dica de [dantba](https://github.com/dantba), no [PR 133](https://github.com/jotage0410/genealogia-brasil/pull/133).

**Sem cartão "FIM" entre um livro e outro.** Em filme de igreja, dois livros podem vir colados, sem cartão nem cadeado, e com anos que se cruzam: um de 1871 a 1893, depois outro que volta a 1871. Quem olha só o fim do filme acha que ele para no último ano que viu. Para achar a divisa:

1. No catálogo, leia a coluna **Filme**: "Item 2", "Items 3-5". Os itens estão na ordem em que aparecem no filme, e a nota de cada um diz os anos.
2. Abra uma imagem solta com `&i=` e passe o mouse na aba do navegador. O título traz um código `wc=...%2C372022601`. O último número é o do livro: muda quando o livro muda. Compare imagens afastadas e vá cortando o trecho ao meio até achar onde o número troca.
3. Ou abra a imagem pelo link curto dela (`https://www.familysearch.org/ark:/61903/3:1:...`, sem o resto). Em cima aparece a trilha `Lugar › Paróquia › nome do livro`, e o contador passa a contar dentro do livro ("Imagem 147 de 217").
4. Dentro do livro, siga pela numeração dos assentos, que o padre recomeça a cada ano, e pelo ano escrito no meio da página. Não se guie pelas datas do **Índice de imagens**: ali aparecem anos como "0245".

**Exemplo inventado:** o batismo de Bento Jatobá é de 1891. A imagem 750 do filme é de 1887 e as últimas têm cadeado. O catálogo mostra que o item 2 vai de 1871 a 1893. A imagem 251 tem o número 372022601 e a 331 tem 372032601: o livro troca entre as duas, e 1891 está na 260.

**Quando engana:** o código só aparece no título da aba, e algumas imagens abrem com "Não é possível exibir a imagem". Abrir pelo link curto resolve. Itens do mesmo ano em livros diferentes, como batismos de livres e de filhos de escravizadas, podem ter numeração própria: leia o título da página.

Testado em 29/12/2026, num filme paroquial de 761 imagens com três livros de batismo: entre o item 1 e o 2 havia cadeados, entre o 2 e o 3 não havia nada, e o código mudou entre as imagens 290 e 331. Dica de [marproducoes](https://github.com/marproducoes).

**Na Hungria, o item pode estar com o ato trocado.** Faltam os óbitos de um ano, e o filme mostra dois livros de casamentos? Leia o título impresso nas folhas de cada um: *Halotti* é óbito, *Házasultak* é casamento. Testado em 30/12/2026: três anos de óbitos estavam num item descrito como casamentos. Dica de [rugged97](https://github.com/rugged97).

### A margem do óbito leva ao casamento, e a do casamento confirma
O óbito de quem morreu casado costuma dar só os pais do falecido. O casamento dá os pais dos dois. Quando a busca por nome não acha o casamento, a margem do óbito pode dizer em que livro ele está (é o caminho 115 de [caminhos](01-caminhos.md), no sentido contrário ao do exemplo de lá).

1. Abra a imagem do óbito e leia a margem. Além do talão, o oficial às vezes escreve "tem registro de casamento no livro N, fls. X". No texto, "casado neste cartório" já avisa que o casamento é dali.
2. Ache o livro N no filme de casamentos (veja a seção acima, do filme com vários livros).
3. **Não confie no número da folha da margem.** Ele é escrito depressa. Antes de folhear, veja se o livro tem [índice no começo](#o-índice-no-começo-do-livro) ou [no fim](#o-índice-no-fim-do-livro) e procure o primeiro nome do noivo: a folha do índice é a que vale.
4. Leia o casamento e, depois, as duas margens dele. O cartório anota ali a morte de cada um, com livro e folha. Se a do noivo aponta a folha do óbito de onde você saiu, é o mesmo homem, e não um homônimo.
5. O assento continua? A mesma página pode ter sido filmada duas ou três vezes seguidas, com exposições diferentes. Passe as repetidas: a continuação está na primeira imagem diferente.

**Exemplo inventado:** o óbito de Tibúrcio Jatobá, de 1953, traz na margem "tem registro de casamento no livro 9". No índice do começo do livro 9, letra T: "Tibúrcio Jatobá e Rita Curió, f. 80 a 81". Na folha 80, o casamento de 1926 dá os pais dos dois, e a margem diz "o contraente faleceu, livro C-15, fls. 12": a mesma folha do óbito.

**Quando engana:** a margem dizia "fls. 21" e o casamento estava na folha 214, como mostrou o índice do livro. O índice do livro pode ser incompleto: num deles a letra S tinha três casais. O índice por nome do site, quando tem o casamento, pode trazê-lo com a década e o sobrenome errados; um de 1908 estava como 1938, com outro sobrenome, e só a margem do óbito levou a ele. E a margem do casamento pode mandar para uma folha de óbito que não é a certa: confira pelo dia.

Testado em 29/12/2026, num cartório do sertão da Paraíba, em três casais: os três casamentos estavam fora da busca por nome ou com o ano errado nela, e nos três a margem do casamento devolveu a folha do óbito. Dica de [dantba](https://github.com/dantba).

### Livro "desordenado": mapeie os anos antes de ler
No catálogo, muitos livros aparecem como "desordenado : falta anos". Antes de ler página por página, descubra que anos o livro tem. Assim você não gasta horas num livro que nem tem o ano procurado.

1. Olhe o painel **Índice de imagens** de uma página. "Não há indexação" quer dizer que a busca por nome nunca vai achar esse livro: vai ser preciso ler a imagem.
2. Abra o filme na grade de miniaturas e aperte o "−" até ver umas cem de uma vez. Os grupos de duas ou três imagens com cadeado costumam marcar onde cada livro começa e termina.
3. Abra uma imagem a cada 20 ou 30 e leia só a primeira linha da página ("Aos ... de ... de mil oitocentos e ..."). Monte uma tabela: número da imagem e ano.
4. Onde dois vizinhos da tabela deixam um buraco de anos, abra as imagens do meio até achar o salto.
5. Leia linha por linha só o trecho que cobre o ano que você procura.

**Exemplo inventado:** o livro "Batismos 1875-1888" tem 100 imagens. A imagem 20 é de 1877, e a 22 já é de 1887. O livro não tem 1878 a 1886: o batismo de Bento Jatobá, de 1880, não está nele, e não adianta ler o resto.

**Quando engana:** livro desordenado pode ter uma folha solta de outro ano no meio. A amostra diz onde está a maior parte, não garante que o ano falta. Escreva "não achei nas amostras", não "não existe". Testado em 28/12/2026, em 4 livros de uma paróquia, com umas 50 imagens abertas: o buraco de anos apareceu sem ler os livros inteiros. Dica de [helommr](https://github.com/helommr), no [PR 165](https://github.com/jotage0410/genealogia-brasil/pull/165).

**Os meses também saem da ordem.** Mesmo dentro do ano certo, não pare de folhear só porque "já passou do mês". O escrivão pode ter lançado um termo atrasado numa folha de depois, ou a foto pode ter pegado folhas soltas fora do lugar.

1. Na tabela de amostras, anote também o **mês** de cada imagem aberta. Viu o mês voltar (setembro numa imagem, maio duas depois)? O livro está fora de ordem por dentro.
2. Nesse caso, leia o ano inteiro, até a última imagem dele, e não só o trecho do mês procurado.
3. Antes de folhear, procure o registro pelo índice e na aba Fontes das fichas da família ([o registro pode estar na ficha de um parente](#o-registro-pode-estar-na-ficha-de-um-parente)). O índice leva direto à imagem, mesmo fora do lugar.

**Exemplo inventado:** procurando o casamento de Bento Jatobá e Rita Curió, de 10 de maio, você vê abril na imagem 32 e setembro na 36, e para. O termo de maio estava na imagem 40.

**Quando engana:** livro bem conservado e numerado costuma seguir a ordem, e aí parar no mês seguinte economiza tempo. Testado em 30/12/2026, num livro de casamentos de cartório da Paraíba de 1890 a 1891, com 52 imagens: abril estava nas imagens 32 e 33, setembro nas 36 e 37 e um termo de 10 de maio na 40. Folheando até a 37, não apareceu; achei pelo índice, anexado à ficha da noiva com outro nome. Num livro de batismos do Ceará de 1904 a 1905, as folhas soltas também estavam misturadas.

### O índice no fim do livro
Livro de cartório pode ter, nas últimas imagens, um índice por letra, com o número do registro e a folha. Serve para saber em minutos se um nome está no livro, quando a transcrição automática erra muito.

1. Abra o livro e pule para as últimas 40 imagens.
2. Procure a letra do **primeiro nome**. As abas na borda da página ajudam.
3. Leia na imagem. A transcrição mistura as colunas de número, nome e folha.
4. Com o número, volte ao registro. A numeração é seguida: abra uma página qualquer e calcule quantas pular.
5. Teste com alguém que você já viu naquele livro. Está no índice? Então o índice merece mais confiança.

**Exemplo inventado:** Rita Curió pode estar no livro de óbitos de 1991 a 2007. Em vez de ler 600 imagens, você abre a página do R. Ela está lá: registro 2.345, folha 75.

**Quando engana:** nem todo livro tem índice. Quem fez pode ter pulado gente, e alguma página pode estar com cadeado. Nome igual não basta: abra o registro. Nome com duas grafias, como Luísa e Luzia, pede ler a letra inteira. Testado em 27/12/2026, em um livro de óbitos de 636 imagens. Dica de [maronpsi-coder](https://github.com/maronpsi-coder), no [PR 52](https://github.com/jotage0410/genealogia-brasil/pull/52).

### O índice no começo do livro
O índice por letra também pode estar nas primeiras imagens. Vale olhar quando a busca por nome dá zero e você tem o lugar e o ano.

1. Em **Imagens**, escolha o lugar e abra o livro do ano.
2. Olhe as primeiras 30 imagens em miniatura. Página com uma coluna de nomes e outra de números é índice.
3. Procure a letra do **primeiro nome**. As letras podem estar fora de ordem, e uma letra pode continuar mais adiante.
4. O número ao lado pode ser a **página**, e não a imagem nem o registro. Veja em que imagem está a página 1 e calcule: se cada imagem mostra duas páginas, a página 35 fica umas 17 imagens depois.
5. Abra o registro e confira data e pais.

**Exemplo inventado:** a busca por Rita Curió dá zero. No índice está "Rita Curió, 35". A página 1 está na imagem 28, e o registro dela, na 45.

**Quando engana:** nem todo livro tem índice, e as primeiras imagens podem ter cadeado: pule para a terceira ou quarta. Testado em 28/12/2026, em um livro de nascimentos de 1922 a 1926 de Salvador do Sul, no Rio Grande do Sul (filme 004208938, item 5), com índice nas imagens 3 a 27: a busca por nome não trouxe um registro que o índice mostrou. Dica de [henriquedpl](https://github.com/henriquedpl), no [PR 74](https://github.com/jotage0410/genealogia-brasil/pull/74).

**Índice de paróquia feito à parte, de várias décadas?** Pode ser um livro próprio, como "Índice de batismos" de cinquenta ou sessenta anos, com duas páginas por imagem. As páginas da mesma letra podem vir embaralhadas, misturadas com as de outros volumes, e algumas faltam. Leia as duas páginas de cada imagem e anote o livro e a folha que cada uma cobre: assim você sabe o que faltou e não conclui que o nome não está. Testado em 28/12/2026, num índice de batismos de uma paróquia do interior de São Paulo.

### Folha que falta: procure a outra cópia
O mesmo livro pode ter sido filmado duas vezes, com números diferentes. A folha pulada ou com cadeado em uma cópia pode estar aberta na outra.

1. Anote o que falta: número do registro, folha e data dos vizinhos.
2. No **Catálogo**, veja os outros filmes do mesmo lugar, tipo e ano. O número de imagens pode ser outro: uma cópia mostra uma página por foto, a outra mostra duas.
3. Compare um registro que você já leu. Mesma letra e mesma folha? É o mesmo livro.
4. Calcule a posição pela data e abra a folha que faltava.

**Exemplo inventado:** o casamento de Bento Jatobá é o registro 36, e a foto pula do 35 para o 37. Na outra cópia, a folha está lá.

**Quando engana:** a outra cópia também pode ter pulado a folha. Funcionou em dois livros de casamento do Agreste de Pernambuco, em 26 e 27/12/2026; num deles, o fim do livro, fechado numa cópia, abria na outra. Dica de [Lucasilva999](https://github.com/Lucasilva999), no [PR 84](https://github.com/jotage0410/genealogia-brasil/pull/84).

### Livro com período longo que só tem as duas pontas
Um item de microfilme pode trazer no título um intervalo de vinte anos (por exemplo, `"1814 a 1835"`) com poucas dezenas de imagens porque encadernou juntos dois cadernos curtos das datas extremas, sem nenhuma folha dos anos do meio — enquanto os cadernos intermediários estão em outros itens do mesmo rolo.

1. Quando o intervalo de anos parecer grande demais para o total de imagens do item (como vinte anos de batismos de uma matriz em menos de cem imagens), abra uma folha do começo, duas do meio e uma do fim antes de confiar na cobertura.
2. Repare se, no meio do volume, a data salta de um caderno recente direto para outro muito mais antigo (por exemplo, de `1838` na página esquerda para `1815` na página direita).
3. Se houver salto, liste todos os itens do mesmo microfilme em `familysearch.org/pt/records/images/search-results?page=1&imageGroupNumbers=000000000` (trocando pelos nove algarismos do filme): os cadernos dos anos do meio costumam aparecer logo acima ou abaixo, como itens separados do mesmo rolo.

**Exemplo inventado:** na Vila do Ipê, um item do filme mostra *"Batismos jun. de 1814 — jan. de 1835"* com 92 imagens, parecendo cobrir o nascimento de Bento Jatobá em `1824`. Ao abrir o meio do livro, a Imagem 62 salta direto de maio de `1838` para fevereiro de `1815` (zero folhas entre `1816` e `1834`); listando o filme inteiro por `imageGroupNumbers=`, aparece outro item do mesmo rolo (*"mar. de 1820 — ago. de 1824"*, 93 imagens), que é onde realmente está o caderno de `1820` a `1824`.

**Quando engana:** em capelas rurais pequenas ou freguesias recém-criadas, oitenta ou noventa imagens podem cobrir vinte anos seguidos sem salto; quem decide é sempre conferir as datas nas folhas do meio do livro. Testado em 29/12/2026 num item paroquial do século 19 catalogado como `"1814 a 1835"` (92 imagens), onde todas as folhas abertas eram apenas de `1835–1838` e `1814–1815`, enquanto os cadernos de `1816–1821` e `1820–1824` estavam nos itens vizinhos do mesmo filme. Dica de [davimaciel1](https://github.com/davimaciel1), no [PR 214](https://github.com/jotage0410/genealogia-brasil/pull/214).

### O zero é falso: a parte do filme que você quer não está na lista
Serve quando a busca presa ao filme deu zero e o catálogo diz que o livro está ali. O rolo pode ter várias partes, e o site mostrar só algumas. O livro que interessa pode ser justo a que falta.

1. No **Catálogo**, abra a ficha da paróquia. Anote o número do filme e em que **Item** dele está o livro, com os anos.
2. Liste as partes em `familysearch.org/pt/records/images/search-results?page=1&imageGroupNumbers=000000000` (trocando pelos nove algarismos do filme).
3. Cada linha diz "Item 1 de 5", "Item 2 de 5". Compare o total com as linhas que apareceram, e os anos com os do catálogo.
4. Falta a parte do seu livro? O zero não vale. Anote no diário "parte não mostrada", e não "não achei". Pergunte por ela em um centro do FamilySearch.

**Exemplo inventado:** Bento Jatobá casou por volta de 1872 na Vila do Cedro. A busca no filme dá zero. O catálogo põe os casamentos de 1868 a 1879 no item 5, e a lista mostra os itens 1 a 4, todos de batismos depois de 1900. O casamento nunca foi procurado de verdade.

**Quando engana:** a tela não diz por que a parte falta. Restrição de acesso é suposição. O número do item no catálogo vem do microfilme e pode não bater com o do site: decida pelos anos. Testado em 31/12/2026 no filme 004594896, de Lençóis Paulista (SP): "Maria" trouxe 494 páginas, a lista dizia 5 partes e mostrava 4, e faltavam os casamentos de 1868 a 1879. Dica de [yiokregulus2](https://github.com/yiokregulus2).

### Folhas lavadas por água ou ilegíveis: conferir o item vizinho que sobrepõe os mesmos meses
Quando um livro paroquial apresenta um bloco de páginas lavadas por umidade, rasgadas ou manchadas bem no ano procurado, os mesmos meses podem ter sobrado em tinta legível num item vizinho do mesmo rolo de microfilme (por exemplo, um caderno de desobrigas das capelas ou o livro imediatamente anterior, que só encerrou meses depois da abertura do livro novo).

1. Liste todos os itens do mesmo microfilme em `familysearch.org/pt/records/images/search-results?page=1&imageGroupNumbers=000000000` (trocando pelos nove algarismos do filme).
2. Compare a data final do item imediatamente anterior e a data inicial dos itens seguintes ou paralelos. O livro novo às vezes começa meses antes de o velho acabar.
3. Abra as páginas sobrepostas e **leia a imagem folha por folha, mesmo quando a aba de índice estiver vazia**: em páginas com tinta forte vazando do verso, a transcrição automática costuma deixar a folha com zero nomes indexados ou trocar letras do sobrenome, embora o manuscrito esteja legível a olho nu.

**Exemplo inventado:** na Vila do Ipê, o Livro 4 de Batismos (*"jun. de 1823 — fev. de 1837"*) tem todas as 28 páginas de dezembro de `1823` a março de `1825` lavadas por água, apagando `1824` inteiro. Listando o filme por `imageGroupNumbers=`, o item anterior (*"mar. de 1820 — ago. de 1824"*) sobrepõe quinze meses (`jun/1823` a `ago/1824`) em papel seco e tinta preta legível, e devolve oito dos doze meses que pareciam perdidos. Em algumas dessas páginas o índice automático está em branco.

**Quando engana:** a sobreposição pode cobrir só parte do trecho danificado (por exemplo, até agosto, deixando setembro a dezembro sem segunda via) ou reunir apenas cadernos de desobriga das capelas rurais sem repetir todos os batismos da sede. Se a pessoa não aparecer nos meses resgatados, anote no diário quais meses exatos continuam sem segunda via. Testado em 29/12/2026 num microfilme paroquial do século 19, resgatando oito meses seguidos de `1824` (19 aberturas legíveis, duas delas sem nenhum índice automático). Dica de [davimaciel1](https://github.com/davimaciel1), no [PR 225](https://github.com/jotage0410/genealogia-brasil/pull/225).

### O livro de casamentos que é de fianças de banhos
Serve quando o livro antigo de "Casamentos paroquiais" é fino, cobre muitas décadas e o casal não está nele. Pode não ser o livro de casamentos, e sim o **Livro de Termos de Fiança de Banhos** da Vigairaria da Vara. Banhos são os proclamas: o noivo que vinha de fora dava um fiador e prometia trazer os papéis da terra dele.

1. Leia o começo dos assentos. "Termo de Fiança", com prazo de dois ou três meses para apresentar os "Banhos Corridos", quer dizer livro de fianças.
2. **O casal não está ali? Isso não quer dizer que não casou.** Só entrava noivo de **outra freguesia**, ou viúvo que tinha de provar a viuvez. Quem era da terra ia direto para o livro de casamentos. Se ele se perdeu, procure na freguesia da noiva, no batismo do primeiro filho e nas dispensas da diocese.
3. **Leia todos os termos, até as assinaturas.** Fiador e testemunha assinavam de próprio punho. O termo diz também o sítio onde moravam e a freguesia de onde vinham os papéis.

**Exemplo inventado:** o catálogo mostra "Batismos, Casamentos paroquiais, 1780 a 1843", com 100 imagens. Da 2 à 17 há só termos de fiança, e o resto são batismos. Bento Jatobá e Rita Curió, os dois nascidos na vila, não estão ali. Mas o tio Inácio Jatobá assina na 16, como testemunha de um vizinho.

**Quando engana:** depois das fianças pode haver um pedaço do livro de casamentos de verdade, encadernado junto. Folheie até o fim. Testado em 29/12/2026, num volume de 100 imagens, de 1780 a 1843: tudo o que havia de antes de 1844, 31 páginas, era de fianças, com assinaturas de 1810 e 1822. Dica de [davimaciel1](https://github.com/davimaciel1), no [PR 511](https://github.com/jotage0410/genealogia-brasil/pull/511).

### Ano final com o século trocado no catálogo
Serve quando um livro começado no século 19 anuncia no título um ano final na década de 1950 (como `"Casamentos fev. de 1844 — nov. de 1952, 179 imagens"`), dando a impressão de cobrir mais de cem anos num volume só. Muitas vezes é só um algarismo trocado na catalogação (`1952` no lugar de `1852`), e os livros da segunda metade do século 19 estão guardados em outro microfilme da mesma paróquia.

1. Desconfie quando um livro oitocentista de matriz tem menos de 250 imagens e promete chegar aos anos 1950.
2. Abra a última folha escrita do volume e leia por extenso o ano do último assento ou do termo de encerramento.
3. Se o livro parar em `1852` ou `1855`, volte à busca de **Imagens** da cidade e tire qualquer filtro de ano.
4. Abra os outros microfilmes da mesma paróquia para localizar os volumes seguintes (`Livro 2`, `Livro 3`) que continuam de `1852` em diante.

**Exemplo inventado:** na Matriz de Serra Azul, o Livro 1 de Casamentos aparece como `"fev. de 1844 — nov. de 1952 (179 imagens)"`. Quem procura o casamento de Bento Jatobá e Rita Curió em `1858` acha que ele deveria estar ali e desiste quando vê a imagem 177 parar em novembro de `1852`. Voltando à lista completa da cidade sem filtro de ano, o Livro 3 (`"nov. de 1852 — jan. de 1864"`, 256 imagens) aparece em outro microfilme separado.

**Quando engana:** em capelas rurais muito pequenas ou livros mistos que receberam anotações tardias, um volume único pode mesmo chegar ao século 20; quem decide é sempre ler a data escrita na última folha. E o volume intermediário (`Livro 2`) pode ter se perdido na paróquia, fazendo a numeração pular do `Livro 1` para o `Livro 3`. Testado em 29/12/2026 numa matriz cearense com dois livros catalogados com o século trocado (`"1844–1952"`, que encerra em `04/11/1852`, e `"1848–1955"`, que encerra em `dez/1855`), localizando em outro microfilme da mesma paróquia os livros seguintes de `1852–1864` e `1895–1914`. Dica de [davimaciel1](https://github.com/davimaciel1), no [PR 661](https://github.com/jotage0410/genealogia-brasil/pull/661).

### Busca sem resultado: anote o que foi lido, e não só que não achou
Quando você lê um livro imagem por imagem e não acha o assento, "não achei" sozinho não diz até onde a busca vale. Meses depois, ou outra pessoa, acaba lendo o mesmo trecho de novo. Anote a busca sem resultado de um jeito que diga o que foi visto.

Para cada trecho lido, anote:
1. **O livro:** lugar, paróquia ou cartório, tipo de registro, e o número do grupo de imagens (DGS) com o item, se o filme tiver mais de um livro.
2. **O intervalo de imagens lido:** da imagem tal à imagem tal, e o total de imagens do livro. Diga se leu uma por uma ou só por amostra.
3. **O período coberto:** a data do primeiro e a do último assento lido. É o período que vale, e não o do título do catálogo.
4. **O que atrapalhou a leitura:** imagens com cadeado, ilegíveis, repetidas ou fora de ordem, e saltos de data dentro do livro.
5. **O que foi procurado:** o nome, com as grafias tentadas, e os pais ou o cônjuge, se ajudam a reconhecer.
6. **A data da busca.** O acervo do site muda, e uma imagem fechada hoje pode abrir depois.

Separe duas conclusões diferentes:
- **O livro cobre a data, e o assento não está nele.** Aí vale procurar em outro livro, outra paróquia ou outro tipo de registro.
- **O livro não cobre a data**, porque falta um trecho, porque a imagem não abriu ou porque o trecho está ilegível. Aí a busca não terminou, e o resultado é "não deu para ver", não "não está".

Guarde isso no [diário de buscas](15-nomes-e-arquivos.md#o-diário-de-buscas): `python3 ferramentas/buscas.py anotar`, com o intervalo em `--li`, o que ficou de fora em `--falta` e o resultado.

**Exemplo inventado:**

```
Busca sem resultado, 15/03/2026
Livro: Vila do Ipê, batismos, Livro 3, DGS 000000000, item 2, 180 imagens
Lido: imagens 40 a 52, uma por uma
Período coberto: janeiro de 1884 a dezembro de 1886
Atrapalhou: a imagem 43 é repetição da 42; da 47 para a 48 a data salta de março para setembro de 1885
Procurado: Rita Curió, filha de Bento Jatobá e de Maria Imbuia, nascida por volta de 1885
Conclusão: não deu para ver. Os meses de abril a agosto de 1885 faltam no livro.
Próximo passo: procurar esses meses no livro anterior, que pode ter continuado depois.
```

**Por que evita retrabalho:** com o intervalo e o período anotados, quem voltar sabe o que já foi lido e o que ficou de fora. Sem isso, "não achei na Vila do Ipê" parece dizer que o livro inteiro foi lido, e a pessoa pode desistir de um trecho que ninguém viu.

**Quando engana:** o período coberto sai das datas lidas, e uma folha solta de outro ano pode estar no meio. Livro desordenado pede [mapear os anos](#livro-desordenado-mapeie-os-anos-antes-de-ler) antes. E busca por nome que dá zero não é leitura do livro: o índice pode não ter lido aquele livro.

Usado em 29/12/2026, em livros paroquiais de Minas Gerais lidos imagem por imagem: a anotação mostrou que um trecho sem o assento procurado tinha um salto de meses, e que a busca ali não tinha terminado.
## Erro 429 não é "não achei"
Depois de muitas buscas automáticas no mesmo dia, o serviço pode responder **429**, com aviso de que o uso passou da licença do site. A busca não aconteceu: não anote como zero. Sessão vencida é outra coisa (401).

O que fazer: parar as consultas automáticas, anotar no diário como bloqueado e seguir em livros e arquivos que já estão com você. O que for urgente, a própria pessoa abre no navegador.

Exemplo inventado: você procura os filhos de Ana Jatobá e vem 429. Isso não diz nada sobre Ana.

Vimos uma vez, em 28/12/2026, depois de algumas dezenas de buscas. Dica de [virgiliojr94](https://github.com/virgiliojr94), no [PR 190](https://github.com/jotage0410/genealogia-brasil/pull/190).

**A tela pode não mostrar o número 429.** Às vezes só aparece a frase "We couldn't complete your search right now". Serve para não anotar zero nem insistir à toa.
1. Apareceu essa frase? Anote "bloqueado", com a hora, e não "não achei".
2. Pare as buscas nesse site e siga em outra fonte, com a espera da tabela abaixo.
3. Quer ter certeza? No navegador, abra as ferramentas do desenvolvedor, aba **Rede**, e veja o código da resposta da busca. A recusa por falta de sobrenome também sai como 429: veja antes se o campo está preenchido.

Exemplo inventado: a busca por Rita Curió mostra a frase. A mesma busca, horas depois, traz três resultados.

*Engana:* pode ser também uma falha passageira. Em 31/12/2026, numa busca de catálogo com essa frase, a aba Rede mostrou 429. Na busca de texto vimos a mesma frase, mas não conferimos o código.

**Quanto esperar.** O site não diz o limite nem o prazo. O que anotamos, de 24 a 31/12/2026:

| O que foi feito | O que veio |
|---|---|
| Dez buscas de texto completo seguidas, com 2 a 3 segundos entre elas | 429 na décima primeira |
| Volta 31 minutos depois, com 6 segundos entre as buscas | 429 de novo, na terceira |
| Outra noite, com 6 segundos entre as buscas | 429 em dez minutos. Esperar 4 minutos não bastou, nem 38 |
| 583 páginas numa noite, uma por vez, com uns 10 segundos entre elas | nenhum 429 |
| Lista longa pela busca interna que a página usa por trás, 100 resultados de cada vez, depois de umas 15 buscas comuns no dia | 429 já no pedido da **segunda** página |

O bloqueio não depende só de quantas buscas você fez: pedir várias páginas seguidas da mesma lista também conta. Para achar alguém numa lista grande, não leia página por página: refine na tela, com ano, cônjuge, pais ou lugar exato, até a lista caber numa página. Visto em 31/12/2026, uma vez.

**Deu 429? Faça assim:**

1. Não recarregue na hora. Num dos avisos o próprio site escreveu "Do not keep reloading right now".
2. Volte depois de 30 minutos, com **uma** tentativa. Falhou? Depois de 1 hora, e depois de 2. Falhou nas três, fica para o dia seguinte.
3. Enquanto espera, leia um livro que você já achou. Com a busca de texto parada, os livros continuaram abrindo em **Imagens**.
4. Ao voltar, uma página por vez, com uns 10 segundos entre elas.

Exemplo inventado: às 14h40 a busca por Bento Jatobá deu 429. Você anota "429" no diário e folheia o livro de batismos da Vila do Ipê. Às 15h20 refaz a busca, uma vez só.

*Engana:* a conta é de poucas noites e de uma família só, então serve de ritmo, não de regra. E folhear depressa dá **outro** bloqueio, com pedido de verificação: vimos um na imagem 116 de um livro. Esse, só a pessoa resolve. Dica de [viniciusdsandrade](https://github.com/viniciusdsandrade), no [PR 302](https://github.com/jotage0410/genealogia-brasil/pull/302).

**Vale para qualquer site, e não só para o FamilySearch.** O Antenati, da Itália, mostrou "Sorry, you have been blocked" depois de umas 40 consultas rápidas.
1. Espace: uma consulta a cada 3 a 5 segundos, sem abrir dezenas de livros seguidos por programa.
2. Veio 429, 403, "you have been blocked" ou pedido de verificação? Pare **aquele** site por pelo menos 30 minutos. Não recarregue nem procure outro caminho para ele.
3. Anote o site, a hora e o aviso, e siga em outra fonte.
4. Volte com uma consulta só. Bloqueou de novo, fica para o dia seguinte.

Exemplo inventado: na 40ª consulta atrás de Bento Jatobá, o Antenati bloqueia. Você anota "Antenati, 22h05", vai para os jornais e volta no outro dia, um livro por vez.

*Engana* porque o limite muda de site para site, e há bloqueio que dura horas. Visto em 29 e 30/12/2026. Dica de [oprprfbio](https://github.com/oprprfbio), na issue [652](https://github.com/jotage0410/genealogia-brasil/issues/652).

## Porta fechada
**Antes de desistir, pule da Imagem 1 para a Imagem 2.** Em muitos livros paroquiais abertos por **Imagens**, a Imagem 1 é só a placa preta de identificação do microfilme e mostra "Imagem com restrição" (e, com `?view=fullText`, não abre o painel **Transcrição** ali), enquanto da Imagem 2 até o fim todas as folhas manuscritas abrem grátis em casa, com transcrição (testado em dois volumes do século 19 em 28/12/2026). Se a Imagem 2 e uma folha do meio também mostrarem cadeado, aí o livro está mesmo fechado. Dica de [davimaciel1](https://github.com/davimaciel1), no [PR 187](https://github.com/jotage0410/genealogia-brasil/pull/187).

**Não aparece onde digitar o número da imagem? Entre pela busca por nome.** Serve quando você abre o livro pela lista da coleção e a tela só mostra "Imagem com restrição", sem o campo "Imagem N de 400".

1. Na [busca de registros](https://www.familysearch.org/pt/search/record/results), escolha a mesma coleção. Ponha um sobrenome muito comum, o lugar e um ano do meio do livro.
2. Clique na câmera ("Ver a imagem") de um resultado. O livro abre no meio. Confira o título.
3. Quer a tela da coleção, com a tabela de nomes embaixo? Apague o que vem depois do `?` no endereço e escreva `cc=` e o número da coleção. Exemplo: `?cc=2177298`, da igreja de Sergipe.
4. Digite outro número no campo "Imagem" e folheie a partir dali, até a imagem 2.

Exemplo inventado: o livro de enterros de 1912 a 1923 dá "Imagem com restrição". A busca por "Jesus", com morte em 1915, abre a imagem 96. Dali se chega ao enterro de Bento Jatobá, em 1913.

*Engana* porque só funciona em livro com índice por nome, e em outros livros o cadeado cobre páginas de verdade. A cidade pode vir trocada: um dos livros de Simão Dias aparece como "Estância". E a tabela falha: numa linha ela deixou os pais de fora e trocou dias por anos. Achou a linha, leia a página. Testado em 29/12/2026, em dois livros de óbitos de Simão Dias, em Sergipe, de 1912 a 1933: só a imagem 1 estava fechada, e abriram as de 2 a 400. Dica de [jadsonalmeidac2-netizen](https://github.com/jadsonalmeidac2-netizen), no [PR 513](https://github.com/jotage0410/genealogia-brasil/pull/513).

**Livro fechado ontem pode abrir hoje: volte e teste de novo.** Serve quando você anotou um livro como "Imagem com restrição" e parou ali.
1. No [texto completo](https://www.familysearch.org/pt/search/full-text), busque o sobrenome e a cidade com `+` na frente: `+Curió +"Vila do Cedro"`.
2. Abra um resultado. Se o livro foi liberado, aparecem a imagem e a transcrição.
3. Anote o número do filme, no alto da tela, e busque só dentro dele: acrescente `&q.groupName=NÚMERO` ao endereço.
4. Continua fechado? Anote o dia do teste e tente em outra semana.

Exemplo inventado: o livro de batismos de 1911 de Vila do Cedro estava fechado na segunda. Na quarta, `+Bento +Curió` dentro do filme trouxe 23 páginas.

*Engana* porque a transcrição erra nomes, e zero não prova que o livro continua fechado: abra uma imagem do meio. Distrito com paróquia própria não está no livro da cidade. Testado em Minas Gerais: um livro de batismos e um de casamentos, fechados em 29/12/2026, abriram em 31/12/2026. Não sei por que foram liberados nem se isso é comum. Dica de [uaijoaopaulo](https://github.com/uaijoaopaulo).

**O catálogo marca o livro como fechado? Veja se há uma folha dele nas fontes de uma ficha.** O aviso do catálogo nem sempre vale para o livro todo. Serve quando alguém já anexou uma folha desse livro a uma ficha da árvore coletiva. Use só o link que o FamilySearch mostra, com a sua conta, sem mudar nada no endereço. **Apareceu "Imagem com restrição"? O livro está fechado. Pare ali** e anote para o centro FamilySearch.

1. Abra a ficha de alguém que viveu naquela paróquia e naqueles anos, de preferência da sua família, e vá em **Fontes** (`familysearch.org/pt/tree/person/sources/CÓDIGO-DA-FICHA`). Olhe também as fichas dos pais, dos filhos e dos irmãos.
2. Procure a fonte cujo endereço começa com `https://www.familysearch.org/ark:/61903/3:1:`. É o link direto de uma imagem, posto por outro usuário.
3. Abra o link. Se a imagem abrir, confira na trilha de cima se é o livro que você quer. Daí em diante as setas e o campo "Imagem N de 210" levam a qualquer folha do mesmo livro.
4. Anote no diário o link que abriu o livro: é por ele que você volta.

Exemplo inventado: o catálogo diz que "Matrimônios 1854 a 1875" da Vila do Ipê é imagem com restrição. Nas fontes da ficha de Bento Jatobá há um link `3:1:` desse livro. Ele abre a imagem 207, e as setas levam ao casamento de um irmão de Bento, na imagem 209.

*Engana* de três jeitos. Não vale para todo livro: em registro civil do século 20 e em batismos de 1929 e 1930, o link deu "Imagem com restrição" ou "Esta imagem não está disponível on-line". A numeração pode mudar de um dia para outro (uma folha que era a "208 de 212" virou a "207 de 210"): ache a folha pelo texto, não só pelo número. E fonte anexada não prova que a ficha está certa: leia a folha. Testado em 30 e 31/12/2026, em três livros paroquiais do Ceará do século 19 (dois de casamentos e um de batismos), marcados como fechados no catálogo: os três abriram assim. Em dois livros civis do Ceará (óbitos de 1974 e 1982) e em dois de batismos de 1929 e 1930, não abriram.

**Livro fechado e sem índice? As fontes dos vizinhos dizem em que página começar no centro.** Serve para não folhear o livro inteiro no dia da visita. Mostra também se quem pôs os pais numa ficha sem fonte parece ter lido um registro ou só juntou nomes.

1. Na ficha, desça até **Últimas alterações** e toque em **Mostrar todos**. Anote a conta, o dia e tudo o que ela mudou naquele dia.
2. O dia certo do casamento, os pais dos dois noivos e a idade deles, postos na mesma hora, sugerem que a pessoa leu o casamento.
3. Abra as fichas dos cunhados e vizinhos em que a mesma conta mexeu. Em **Fontes**, procure um registro do mesmo lugar e de data próxima.
4. A fonte costuma trazer o endereço da imagem e o número do grupo de imagens (DGS). É o mesmo livro? Guarde os dois.
5. No centro, abra essa imagem e avance ou volte até a data que você quer.

Exemplo inventado: a ficha de Bento Jatobá diz "casado em 12/03/1890", sem fonte. A mesma conta pôs, na ficha da cunhada Rita Curió, a imagem do casamento dela, de fevereiro de 1890, no mesmo livro. O de Bento deve estar poucas folhas adiante.

*Engana* porque é dedução, não prova: a pessoa pode ter copiado de outra árvore ou ligado por nome igual. Veja se em outras fichas ela escreve "hipótese". Só olhe: não toque em **Restaurar** e não pesquise quem é a pessoa da conta. Testado em parte, em 31/12/2026: achamos assim a imagem de um casamento um ano antes do que procuramos. De casa ela deu "Imagem com restrição". Ainda não fomos ao centro ver a página certa.

Imagem realmente fechada ou com aviso de acesso limitado se vê num [centro FamilySearch](https://www.familysearch.org/pt/centers/locator), de graça. Anote filme, item e número da imagem, junte várias e ligue antes de ir. Não tente adivinhar o texto testando palavras na busca.

**Veja de casa se a imagem fechada deve abrir no centro.** Evita viagem perdida.
1. Ache a pessoa, ou um vizinho de página, na busca por nome, e abra a ficha do índice (o endereço tem `1:1:`).
2. No lugar da imagem aparece "Check Image Availability"? Clique. Se a janela disser "Access the site at a FamilySearch center", o caminho é o centro.
3. Aparece "Image Unavailable", sem botão? O site não promete que abre lá. Pergunte ao centro antes de ir.

Exemplo inventado: a ficha de Bento Jatobá traz o botão, e a de Rita Curió, de outro livro, diz "Image Unavailable". A visita vale para o Bento; para a Rita, peça a certidão.

Testado em 31/12/2026, com o site em inglês, em fichas de três cidades da Bahia (com botão) e duas do Espírito Santo (sem botão). *Engana:* a tela do livro mostra o mesmo cadeado nos dois casos. Não conferimos dentro de um centro. Dica de [armand1m](https://github.com/armand1m).

**Achar o centro mais perto.** A [lista de centros do Brasil](https://locations.familysearch.org/en/br) está em inglês. Abra o estado e depois a cidade: vem o endereço e, às vezes, o telefone. Use a lista, e não a busca por texto: em 28/12/2026 a busca deu zero numa cidade que tem cinco centros na lista. Antes de ir, ligue e pergunte o horário e se aquele filme abre ali, porque nem todo centro abre todo filme. Testamos a lista, não a visita. Dica de [rckmath](https://github.com/rckmath). O endereço veio deste [apanhado de Dan Munz](https://gist.github.com/danmunz/85b7725536aed8730d5b7f25018d78c2), que cita anihakutin/genealogy-research-skill.

O índice aberto da mesma página pode ser usado, marcado como "só índice".

### O livro existe, está filmado e está trancado: teste os filmes vizinhos
Serve quando a busca não acha o batismo, o nascimento ou o óbito de uma paróquia e você não sabe se o livro
nunca foi filmado ou se está ali, fechado. A diferença muda o próximo passo: livro não filmado é carta ao
cartório ou à paróquia; livro filmado e fechado se vê num [centro FamilySearch](#porta-fechada).

Uma paróquia ou um cartório costuma ter **vários filmes**, com números quase em sequência, e é comum que
**um esteja aberto e os outros não**. Quem olha só o filme que abriu conclui que o resto não foi filmado.

1. Abra uma imagem que você **já** conseguiu ver daquele lugar e clique em **Informações**. No alto do
   painel vem o número do grupo de imagens, depois do `#`. Esse é o número do filme.
2. Abra os vizinhos, um a um, trocando só o número:
   `https://www.familysearch.org/pt/search/film/NÚMERO`, com `NÚMERO` mais 1, menos 1, mais 2, e assim por
   diante, enquanto o **título da página** continuar dizendo o nome da mesma paróquia ou do mesmo cartório.
   O título muda junto com o número: é ele que diz de quem é o filme.
3. Em cada um, olhe a grade de miniaturas. Páginas à vista: está aberto, e dá para folhear. Só cadeados:
   o livro existe, está filmado e está fechado. Clique num cadeado para ler o aviso e anotar a frase.
4. Anote no diário, por filme: número, quantas imagens tem, de que lugar é e se abre. É essa lista que
   você leva ao centro FamilySearch.

**Exemplo inventado:** o casamento de Bento Jatobá e Rita Curió está no filme 000000002, da paróquia da
Vila do Cedro, livro de casamentos de 1938 a 1941, que abre normalmente. O batismo do filho não aparece em
busca nenhuma. Testando os vizinhos: o 000000001 é de outro município, mas o 000000003, o 000000004 e o
000000005 têm o nome da mesma paróquia no título, com 211, 252 e 226 imagens, **todas de cadeado**. Logo
os livros de batismo estão filmados, e é a eles que Bento vai pedir no centro.

**O que voltou no teste, em 31/12/2026:** numa paróquia da Baixada Fluminense, o filme de casamentos de
1938 a 1941 abriu em casa, com as 146 imagens, e os três filmes seguintes, da mesma paróquia, estavam
inteiramente fechados, com o aviso "Imagem com restrição. O acesso à imagem geralmente é determinado pelas
leis locais ou pelo responsável que possui o documento original".

**Quando engana:** número vizinho nem sempre é do mesmo lugar: leia o título antes de contar as imagens.
Filmes da mesma paróquia podem estar longe na numeração, então não achar vizinho não prova que não há
outro filme. E isto não abre o cadeado: só diz que vale a viagem ao centro. Para os livros dentro de um
mesmo filme, veja [Filme com vários livros](#filme-com-vários-livros-ache-onde-cada-um-começa).

### Livro de óbitos fechado: tente o cartório de notas
Serve quando o óbito está num livro com cadeado e você quer saber quando a pessoa morreu e quem eram os parentes. O herdeiro que tinha bens longe passava **procuração** no cartório da cidade, e ela costuma dizer o parentesco.

1. Na busca de texto completo, ponha o sobrenome raro e uma palavra de escritura, uma por vez: `+Jatobá +procuração`, `+Jatobá +escriptura`, `+Jatobá +herança`.
2. Não pule um resultado pelo título. O site chama de "Enslavement Records" livros de notas inteiros, com procurações e vendas de casa de gente livre.
3. Leia o trecho que aparece embaixo do título. Procure "successão de seu tio", "finado", "herdeiro".
4. Abra a imagem e leia a folha toda: data, parentesco e quem é o procurador.
5. Junte as datas: o último papel assinado pela pessoa e o primeiro que fala da herança dela. A morte está entre os dois, se for a mesma pessoa. Confira por outro dado, como o ofício, a rua ou a mulher.

Exemplo inventado: em 1871 Bento Jatobá aluga uma casa. Em 1874 o sobrinho nomeia procurador "para a successão de seu tio Bento Jatobá". O papel prova o parentesco. A rua é a mesma nos dois? Então Bento morreu entre 1871 e 1874.

Testado em 28/12/2026 num livro de notas de Camaquã, no Rio Grande do Sul, de 1875 a 1878: os livros de óbito da igreja estavam fechados e a procuração do herdeiro estava aberta.

Engana quando tio e sobrinho têm o mesmo nome: veja qual dos dois está presente no cartório. Dá só o intervalo da morte, não o dia. A busca às vezes responde "Try Your Search Again": isso é erro do site, não é zero. Dica de [henriquedpl](https://github.com/henriquedpl), no [PR 146](https://github.com/jotage0410/genealogia-brasil/pull/146).

### Folha fechada no meio: pule e continue
Em alguns livros, umas folhas soltas mostram "Image Restricted" e as outras abrem. Serve para não parar a leitura cedo, nem dar o livro como lido.

1. Volte para a última imagem que abriu. Na folha fechada, a seta e a caixa do número somem.
2. Na caixa, escreva o número da imagem **seguinte** à fechada e tecle Enter.
3. Compare o número do registro antes e depois: a diferença diz quantos ficaram escondidos. Anote no diário.

Exemplo inventado: Bento Jatobá procura um óbito de 1925. A imagem 50 está fechada, a 49 termina no registro 100 e a 51 começa no 102. Só falta ver o 101.

*Engana:* a seguinte também não abre? Pode ser o livro inteiro. Isto não abre a folha fechada: ela só se vê num centro do FamilySearch, se lá abrir. Testado em 29/12/2026, num livro de óbitos do Rio com 203 imagens: quatro estavam fechadas, e as outras abriram. Dica de [ju-bi0207](https://github.com/ju-bi0207), na issue [367](https://github.com/jotage0410/genealogia-brasil/issues/367).

### Cadeado falso: olhe a miniatura
Serve para não dar como fechado um trecho inteiro que na verdade abre.

1. Passou por uma folha fechada e o aviso "Imagem com restrição" continua aparecendo nas seguintes? Olhe a tira de miniaturas embaixo.
2. A folha fechada mostra um cadeado no lugar da miniatura. A seguinte mostra a foto? Ela abre: recarregue a página no endereço dela.
3. Lendo muitas folhas seguidas, confira a miniatura antes de virar e pule só a do cadeado.

Exemplo inventado: Bento Jatobá lê um livro de 400 folhas. A 157 está fechada e o aviso continua até a 280. Na tira, só a 157 tem cadeado. Recarregando na 158, o resto abre.

*Engana:* a miniatura demora a carregar; espere uns dois segundos. Isto não abre folha fechada: com cadeado, continua sendo caso de centro do FamilySearch ou de cartório. Testado em 31/12/2026: num filme de inventários de Pernambuco com 1.403 imagens, 124 folhas pareciam fechadas e só três estavam; num livro de casamentos, a tira inteira tinha cadeado, e ali era fechado mesmo.

### Livro que parece aberto
Um livro pode abrir só em parte, e a busca não avisa. O zero dele vale só para a parte aberta.
1. Procure o lugar no **Catálogo**, e não só em Imagens. O Catálogo mostra também livros fechados, mas nem sempre põe o cadeado.
2. Abra o livro e compare dois números: quantas imagens a lista oferece e quantas o visor diz que o filme tem.
3. São diferentes? Abra a última imagem livre e anote em que ano ela para.
4. Escreva na busca o que ficou de fora: "aberto só até 1950".

Exemplo: a lista oferece 90 imagens e o visor diz 360. A parte livre acaba em 1950. O casamento de Rita Curió, de 1955, pode estar no resto.

Engana porque um filme pode juntar vários livros: a diferença nem sempre é cadeado. Abra uma imagem de fora da lista para ver o aviso. O número do visor é do rolo inteiro: some os itens do rolo antes de comparar.

**Há cadeados? O zero vale só para as páginas abertas.** Serve para não descartar cedo um livro de nascimentos.
1. Toque em **Exibir grade** e veja quantas páginas têm cadeado.
2. Anote no diário "zero só das páginas abertas", e não "não achei".
3. Deixe o livro na fila: [centro FamilySearch](#porta-fechada) ou cartório.

Para adulto registrado tarde, nascido por volta de 1920 ou antes, a busca continua útil: no teste, essas páginas costumavam estar abertas.

Exemplo inventado: Bento Jatobá nasceu em 1956 e morreu em 1981. A busca no livro de 1956 dá zero. A lista mostra 15 imagens, mas o rolo tem 201, quase todas com cadeado. A página dele pode estar trancada: o caminho é pedir ao cartório. Testado em 31/12/2026, num rolo de nascimentos do norte do Espírito Santo com esses mesmos números: "Maria" só trouxe páginas abertas. *Engana:* que a busca só leia as páginas abertas é suposição, pelo que apareceu nesse rolo. Dica de [beniciot](https://github.com/beniciot), na issue [1253](https://github.com/jotage0410/genealogia-brasil/issues/1253).

**Nascimentos dos anos 1940 e 1950: o cadeado pode ser página por página.** Serve para achar os avós de quem nasceu antes de 1926 e só foi registrado adulto.
1. Abra o livro pelo Catálogo e escolha a visão em grade.
2. Role até o fim. Quase todas as miniaturas ficam fechadas. Abra as poucas que aparecem.
3. Nos dois lugares testados, eram adultos registrados tarde, com pais, avós dos dois lados e lugar de nascimento.

Exemplo inventado: Serafina Imbuia, nascida em 1909, aparece registrada em janeiro de 1950, com os quatro avós.

Testado em 31/12/2026, em Poções e Boa Nova, na Bahia: num livro de 1949 e 1950, abriram 18 de 193 páginas, todas de nascidos até 1925. Que a regra seja "mais de 100 anos" é dedução nossa, não aviso do site. *Engana:* o zero ali não diz nada de quem nasceu depois. Quem nasceu há menos de 110 anos e não tem óbito conta como vivo: esse não se pesquisa. Dica de [armand1m](https://github.com/armand1m).

**A lista diz que o livro tem uma imagem só?** Não descarte. Abra e veja o total ao lado de "Imagem", no visor. Confira se o número do grupo e as datas são os mesmos e guarde a referência: mesmo com cadeado, o livro pode abrir num [centro FamilySearch](#porta-fechada). Exemplo inventado: a lista mostra uma imagem no livro do casamento de Bento Jatobá e Rita Curió, e o visor mostra 400. Visto em 29/12/2026, num grupo de casamentos de Pernambuco: uma imagem na lista, "Imagem 1 de 602" no visor e cadeados na grade. O total não diz quantas estão liberadas. Dica de [mellki1](https://github.com/mellki1), na issue [222](https://github.com/jotage0410/genealogia-brasil/issues/222).
