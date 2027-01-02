# Como saber se é mesmo da família

## A unidade é o passo
O que liga você a um antepassado é cada passo de filho para pai ou mãe. A nota é do passo. Um antepassado pode ter dez papéis perfeitos e não ser seu, se um passo no caminho estiver errado.

Conserte primeiro o que está perto: avós e bisavós. Um erro ali derruba tudo o que vem acima.

O caminho até um antepassado vale o que vale o passo mais fraco dele. Para ver o da sua árvore, `python3 ferramentas/provas.py --ate "Simão Jatobá"`: em que papel está escrito cada passo, se ele foi lido na imagem ou só no índice, e qual passo segura tudo. Sem nome nenhum, ele lista o que já pode subir de nível, o que está como provado sem papel lido e onde dois papéis discordam.

## Os níveis

| Nível | Exemplo inventado |
|---|---|
| provado | No casamento, lido na imagem, o padre escreveu "Bento Jatobá, filho legítimo de Simão Jatobá e Rita Curió" |
| certo | A avó de quem pesquisa era filha da bisavó, com quem a família conviveu |
| provável | Bento batizou filhos na mesma vila e chamou um deles de Simão. Nada desmente, nenhum papel diz |
| família | A tia conta que o pai de Bento se chamava Simão |
| pista | Havia um Simão Jatobá na vila vizinha, trinta anos antes |

"Certo" e "família" são coisas diferentes. Marcar o pai da sua avó como "falta prova" incomoda quem conviveu com ele e esconde onde está a dúvida de verdade.

**Prova por dedução.** Um assento chama Ana de "filha" de João. Outro chama a mesma Ana de "irmã" de Tomé. João **pode** ser o pai de Tomé, mas os dois podem ser irmãos só por parte de mãe. Exemplo inventado: Ana Curió é filha de João Curió e Rita Sabiá. João morreu, Rita casou com Simão Jatobá e teve Tomé. Ana é irmã de Tomé, e João não é o pai dele. A mesma dúvida vale para a mãe. Anote como hipótese e procure um papel que diga quem são os pais de Tomé. Correção de [pjfpl-prog](https://github.com/pjfpl-prog), no [PR 647](https://github.com/jotage0410/genealogia-brasil/pull/647).

## Armadilhas que encontramos de verdade
1. **Padrinho confundido com pai.** O índice lista todo mundo do batismo. E o contrário: no óbito tardio, quem declara pode dar os padrinhos como pais. Leia a margem e o batismo ([caminho 180](01-caminhos.md)).
2. **Batismo do afilhado anexado ao filho.** Criança com o mesmo nome, e o casal da família como padrinhos.
3. **O índice junta dois assentos.** O pai de um batismo e a mãe do batismo de baixo viram casal.
4. **A transcrição automática inventa sobrenome.** Se é esquisito e aparece uma vez só, abra a imagem.
5. **O nome da mulher muda.** Solteira, casada, "Maria de Jesus", ou outra ordem.
6. **União de fichas por estranhos.** Pessoa de nome comum foi unida a outra de cidade distante e trouxe avós que não são da família. Leia o histórico.
7. **Conta impossível.** Pai nascido depois do filho, irmãos com quatro meses de diferença.
8. **Fonte de outro país**, anexada só por causa do nome.
9. **Homônimo com ano parecido.** Exija cônjuge, pai, mãe ou lugar batendo.
10. **Data "certa" sem fonte.** Já vimos diferença de treze anos entre a árvore e o batismo.
11. **Pai omitido.** Se vários registros do mesmo filho só citam a mãe, isso é informação. Não complete.
12. **"Filha legítima" impresso no formulário** vale pouco. Escrito à mão pelo padre vale mais.
13. **Resumo de buscador não é fonte.** Abra a página.
14. **Resultado igual por cópia.** Duas árvores que beberam da mesma fonte são uma prova só.
15. **Num casamento, a naturalidade dos pais é um campo fraco.** Quem declara onde o pai e a mãe nasceram é o próprio noivo, de memória, muitas vezes sobre um pai já morto e uma terra que ele nunca viu. "Natural deste Estado" num casamento não prova que a família é dali: prova que o noivo achava que era. Anote como **pista**, por mais limpa que esteja a letra, e procure o **casamento do próprio pai**, onde ele mesmo declarou, ou o **óbito dele**. Discordaram? O casamento dele pesa mais. Depois vem o óbito, se quem declarou convivia com ele. Exemplo inventado: Bento Jatobá casa em 1946 e diz que o pai era "natural deste Estado"; o óbito do pai, de cinco meses antes, diz Alagoas. O ramo é alagoano, e quem parasse no casamento varreria o estado errado por anos. *Engana* nos dois sentidos: se o filho morava com o pai e era adulto, o campo melhora; e um óbito declarado por vizinho ou por funcionário do hospital pode ser tão ruim quanto. Olhe sempre **quem foi o declarante**, que o assento diz. Testado em 29/12/2026, uma vez, nos dois papéis lidos na imagem, com cinco meses entre eles: o óbito estava certo. Dica de [araujogbs](https://github.com/araujogbs), no [PR 230](https://github.com/jotage0410/genealogia-brasil/pull/230).

16. **Site de genealogia repetindo o seu informante.** No [Parentesco](https://www.parentesco.com.br), ficha nova pode vir de "comunicação pessoal". Abra a ficha da pessoa e as ligadas e veja se o verbete cita volume e página de livro ou uma comunicação. Se veio de comunicação e você ouviu a mesma pessoa, é uma fonte só. Exemplo inventado: Bento Jatobá ouve de um primo que o avô era Caio; a ficha que diz o mesmo cita esse primo. Continua sendo uma fonte. *Engana* porque a ficha pode ter data tirada de um registro que o verbete não cita: procure o registro. Testado em 28/12/2026, em uma família cujas fichas citavam a comunicação de um pesquisador. Dica de [virgiliojr94](https://github.com/virgiliojr94), no [PR 629](https://github.com/jotage0410/genealogia-brasil/pull/629).

## A ficha já estava pronta: como medir o que ela vale

Você procura um antepassado e ele aparece inteiro na árvore coletiva, com pais, avós e cidade na Europa. Pode ser cópia do mesmo papel que você já tem (armadilha 14). Confira antes de copiar qualquer coisa. Leva uns cinco minutos.

1. **Leia o número ao lado de cada dado.** Na ficha, cada fato traz a sua contagem: "Nascimento • 2 fontes", "Morte • 0 fontes". Dado com zero não tem papel nenhum anexado ali. É comum a data de nascimento completa, com dia e mês, estar zerada enquanto o nome tem três fontes.
2. **Abra a aba Fontes.** Ela lista cada documento, quem anexou e quando. É a única forma de saber **quais** são.
3. **Compare com o que você já tem.** Documento que você já leu não é confirmação: é a mesma dedução, feita por outra pessoa. Documento diferente do seu, aí sim, vale abrir.
4. **Veja o rodapé, "Últimas alterações".** Ramo inteiro mexido no mesmo dia, pela mesma conta, pode ter sido montado de uma vez, por dedução. Olhe as fontes com mais cuidado.
5. **Leia o aviso de ajuda à pesquisa.** O próprio FamilySearch aponta coisas como filho nascido depois da morte do pai ou três anos ou mais sem filho entre dois irmãos. O primeiro caso pede conferir as datas. O segundo pode ser só um irmão que falta.

**Exemplo.** A certidão de casamento prova que Bento Jatobá é filho de Rita Curió. Procurando a Rita, você acha uma ficha pronta: pais, avós e a cidade na Itália. Antes de copiar, abre a aba Fontes: há uma só, o mesmo casamento do Bento que você leu ontem. O passo de Bento para Rita continua **provado**, pela certidão. Tudo acima da Rita é **pista**: uma lista de nomes para ir procurar.

**Quando engana.** Fonte anexada não quer dizer fonte lida: muita gente anexa pelo índice, sem abrir a imagem. Fonte diferente da sua pode ser outro índice do mesmo documento: confira o número do filme antes de contar como segunda prova. E o contrário também vale: ficha sem fonte nenhuma pode estar certa, vinda da memória de um parente. Só não serve para subir a nota do seu passo.

Testado em 28/12/2026, numa família de imigrantes: a única fonte da ficha era o mesmo óbito que já tinha sido lido. Dica de [araujogbs](https://github.com/araujogbs), no [PR 115](https://github.com/jotage0410/genealogia-brasil/pull/115).

## A aba Recordações: o papel de casa que não está nas fontes

Folha de Bíblia, caderno do avô, certidão guardada na gaveta: muita gente fotografa e põe na aba "Recordações" ("Memories", em inglês) da ficha, no FamilySearch. A foto não aparece na aba Fontes e pode estar sem título. Serve quando o livro da igreja não está na internet, e para conferir se os pais dados pela árvore são os certos.

1. **Abra a aba Recordações** da pessoa, dos pais que a árvore dá, dos irmãos, dos filhos, dos tios e de quem tem o mesmo sobrenome no lugar. Anote quem pôs a foto, o dia e o que o papel diz: livro, folha e número.
2. **Amplie com a roda do mouse e leia até o pé da página.** Embaixo de uma certidão pode haver outro texto, com a lista dos filhos.
3. **Compare com a ficha.** A data de nascimento é igual, mas o papel é de outro pai? A data pode ter vindo dali, e a ligação estar errada.
4. **Abra "Últimas alterações".** Procure "Parentesco excluído" e "Unificar". Os pais de antes ficam ali, com o dia e o motivo, quando alguém escreveu.
5. **Tente derrubar.** O óbito da outra mãe lista os filhos vivos? A pessoa, viva naquele ano, está lá?

**Leia também o motivo da ligação que está valendo, antes de subir muitas gerações por ela.** Nas alterações da ficha do filho, ache o dia em que os pais de hoje foram ligados e leia o que a pessoa escreveu. "Batismo, livro tal" aponta um papel: abra. "O sobrenome combina" ou "a esposa foi madrinha" é dedução: marque o passo como **pista** e procure o casamento do filho, que costuma dizer os pais. Exemplo: Bento Jatobá aparece como filho de Rufino, e o motivo diz só que a mulher de Rufino foi madrinha de um filho de Bento. Tudo acima de Rufino fica em dúvida. Engana assim: motivo vazio não quer dizer ligação falsa, porque a fonte pode estar presa na ficha. Testado em 29/12/2026, em uma ligação: o motivo era dedução, e as buscas por um papel deram zero. Dica de [pedrovulcanis](https://github.com/pedrovulcanis), no [PR 599](https://github.com/jotage0410/genealogia-brasil/pull/599).

**Exemplo.** A árvore diz que Rita Jatobá, de 3 de maio de 1850, é filha de Bento. Na aba Recordações há uma folha escrita por Caetano, irmão dele: "meus filhos: Rita, 3 de maio de 1850". O óbito da mulher de Bento, em 1902, conta três filhos vivos, sem Rita, que só morreu em 1920. Rita deve ser filha de Caetano: **provável**.

**Quando engana.** A foto costuma ser cópia e não dizer de onde veio. A folha dá o nome da criança, não com quem ela casou depois, e primas com o mesmo nome são comuns. A lista de filhos de um óbito pode esquecer alguém. Sem papel que ligue os dois lados, não passa de provável. História sem papel vale como "família", não como prova. E a foto é de outra pessoa: use para pesquisar, não publique. Se ela citar gente viva, esses dados não se usam.

Testado em 28/12/2026, em um caso, com a foto e o óbito lidos na imagem. Dica de [bruschu](https://github.com/bruschu), no [PR 177](https://github.com/jotage0410/genealogia-brasil/pull/177). No mesmo dia, [felipewilliam2](https://github.com/felipewilliam2) abriu as Recordações de 52 fichas, uma a uma: a foto de uma certidão deu os pais de um noivo cujo livro estava fechado, e em outra ficha seis fotos confirmaram três irmãos ([issue 166](https://github.com/jotage0410/genealogia-brasil/issues/166)).

### A recordação presa numa fonte
O contrário também acontece: o papel está nas Fontes, e a aba Recordações não mostra. Serve para achar passaporte, certidão ou foto que outro parente subiu.

1. Abra a aba Fontes da ficha e desça até as fontes sem data, no fim da lista.
2. Procure títulos escritos à mão, como "Passaporte" ou "Foto da família", sem nome de coleção.
3. Abra a fonte e clique em "Ver recordação". A imagem abre em outra página e pode ser baixada.

**Exemplo inventado:** a aba Recordações de Bento Jatobá tem uma foto só. Nas Fontes há um "Registro de Passaporte", com a idade e o pai dele.

**Quando engana:** quem subiu pode não ter anotado o arquivo nem o livro. Leia a imagem e procure a cota antes de citar. Testado em 31/12/2026, em uma ficha: a aba mostrava um item, e as Fontes tinham outras três imagens.

## Homônimos: a linha do tempo
Dois homens com o mesmo nome no mesmo lugar? Faça uma linha para cada registro com data, estado civil, profissão, cônjuge e moradia. Se um é "solteiro" num ano em que o outro já é "viúvo", são dois. Isso já derrubou um ramo inteiro que parecia pronto.

O contrário também: dois casamentos com os mesmos pais mostram que é um homem só, casado duas vezes.

O script faz a linha dos dois e diz o que bate, o que pesa contra e que papel resolve:

```bash
python3 ferramentas/mesma.py "Bento Jatobá; casou 1875 com Joana Sabiá; pai Simão Jatobá" "Bento Jathobá; casou 1892 com Clara Ipê; pai Simão Jatobá"
```

Um dos dois já está na sua árvore? Basta o nome dele. *Engana* quando o papel está errado: a conta usa só o que você escreveu.

### Um casal ou dois? Ponha os filhos em fila
Cada batismo dá um nome diferente ao pai. É um homem só, escrito de vários jeitos, ou são dois casais? A fila dos nascimentos ajuda a responder.

1. Junte os batismos dos dois "casais" numa tabela só, com o nascimento, o pai, a mãe, os padrinhos e o lugar, como está no papel.
2. Ponha em ordem de **nascimento**, não de batismo. O papel só diz a idade? Faça a conta: `python3 ferramentas/datas.py idade "20/05/1880:2 meses"` diz entre que dias a criança nasceu.
3. Olhe o espaço entre um filho e o seguinte. Menos de nove meses, e não são gêmeos? São duas mães, ou uma das datas está errada. Abra as duas imagens.
4. Encaixou tudo? Veja o que se repete: a mãe, os padrinhos, o sítio.
5. Fila que encaixa **e** padrinho ou sítio repetido: trate como um casal só, com nível **provável**, e guarde as outras formas do nome do pai.

Exemplo inventado:

| Nasceu | Pai | Mãe | Padrinhos |
|---|---|---|---|
| março de 1821 | Simão Jatobá | Olívia Maria | Gaspar Sabiá e Clara Sabiá |
| janeiro de 1823 | Simão Curió | Olívia da Luz | Gaspar Sabiá e Clara Sabiá |
| novembro de 1824 | Simão da Cruz | Olívia Maria | Tomé Ipê e Clara Sabiá |

São três nomes para o pai, mas os filhos cabem numa fila só, e a madrinha é a mesma. Deve ser um casal.

*Engana:* fila que encaixa não prova sozinha, porque dois casais com poucos filhos também cabem nela. E a conta apertada também não prova que são dois: a idade da criança no batismo pode estar errada, ainda mais num livro copiado depois. Testado em dezembro de 2026, na imagem: em seis batismos o pai tinha cinco nomes, e a esposa, os padrinhos e a fila indicaram um casal só. Em outro caso, com duas meninas a menos de seis meses uma da outra, a dúvida continua. Dica de [viniciusdsandrade](https://github.com/viniciusdsandrade), no [PR 362](https://github.com/jotage0410/genealogia-brasil/pull/362).

### Padrinho estranho no índice pode ser a assinatura do vigário
Serve para não criar um parente que nunca existiu. O índice automático às vezes lê a assinatura do padre, no fim do assento, como se fosse o nome de um padrinho.

1. Veio um padrinho, uma testemunha ou "outra pessoa" com nome sem sentido? Anote a data e a paróquia.
2. Abra um assento com imagem da mesma paróquia e dos mesmos anos, no mesmo livro ou em outro, e leia a assinatura do fim.
3. Compare o som e as letras com o nome estranho. Repita com outro assento.

**Exemplo inventado:** o índice dá "Bentha Jatubaia" como madrinha. Os assentos da paróquia nesse ano são assinados pelo cônego Bento Jatobá.

**Quando engana:** o padre também podia ser padrinho de verdade, e só a imagem decide. Testado em 31/12/2026, em índices de uma paróquia de capital, dos anos 1920 a 1940, comparados com a assinatura de um casamento lido na imagem. A imagem do assento original estava fechada: a troca é provável, não provada.

### O nome do pai ou da mãe parece engano? Confira num irmão
Um registro só dá o nome dos pais uma vez, e o escrivão erra: repete o nome da sogra na linha da mãe, troca o sobrenome, copia do assento de cima. Quando o nome parecer estranho, procure o mesmo casal de pais no registro de **outro filho**, de preferência mais antigo e feito por outra mão.

1. Busque no índice, no mesmo cartório, quem tem aquele pai e aquela mãe: óbitos e casamentos de pessoas com o sobrenome do pai. O irmão mais velho costuma ter casado antes.
2. Abra a imagem de cada um. O que vale é o nome dos pais escrito ali, não o do índice.
3. Compare também o lugar onde o irmão morava e a idade. Mesmo casal de pais, mesmo sítio e idades que cabem na mesma mãe: é irmão.
4. Dois registros de anos distantes, de filhos diferentes, com o mesmo nome para a mãe: o nome está certo. Só o registro do próprio antepassado, repetido em papéis tirados dele (o óbito que cita o casamento na margem, por exemplo), não conta como segunda fonte: o oficial pode ter copiado.

**Exemplo inventado:** no casamento de Rita Curió, de 1931, a mãe dela e a mãe do noivo têm o mesmo nome, e o escrivão refez o assento. Engano? O casamento de Bento Curió, de 1915, no mesmo cartório, dá os mesmos pais, com a mesma mãe. Bento morreu no sítio onde Rita morava. O nome está certo: eram duas mulheres com o mesmo nome.

**Quando engana:** nome de devoção, como "Maria das Dores", repete-se em muitas famílias; sem o lugar ou outro dado, dois casais iguais podem ser dois casais. E nenhum papel junta os irmãos: que são irmãos é conclusão sua, e fica dito assim. Testado em 29/12/2026, num caso, na Paraíba, com os quatro registros lidos na imagem. Dica de [dantba](https://github.com/dantba).

### O escrivão trocou os avós de lado? Leia o registro do irmão
Serve para não subir pela linha errada quando o termo põe os pais da mãe no lugar dos pais do pai. Aqui o erro está no próprio papel. Quando o erro é do índice, veja [os avós no lugar errado](03-familysearch-buscar.md#nascimento-com-a-imagem-fechada-os-avós-podem-estar-no-lugar-errado-do-índice).

1. O sobrenome dos avós paternos não combina com o do pai, e o dos maternos combina? Desconfie de troca.
2. Leia os termos seguintes do mesmo livro. Quem registrava um filho às vezes voltava na mesma semana para registrar os outros.
3. Compare os avós nos dois termos e confira com o casamento dos pais ou com uma dispensa de parentesco.

**Exemplo inventado:** Bento Jatobá registra um filho, e o termo dá o casal Curió como avós paternos. Três dias depois ele registra mais três, e os Curió passam a avós maternos.

**Quando engana:** o filho podia usar só o sobrenome da mãe. Sem o segundo papel, a troca é hipótese. Testado em 31/12/2026, em dois termos do mesmo pai, com três dias de diferença, lidos na imagem.

### "Sua mãe" em vez de "sua mulher": pode ser filho fora do casamento
Serve para não inventar um segundo casamento, nem um homônimo, quando o mesmo homem aparece com outra mulher. Em alguns livros antigos, o padre escreve "filho de Fulano e de sua mulher Beltrana" para pais casados, e "de Fulano e de sua mãe Beltrana" quando não eram.

1. Leia a frase na imagem, e não só o índice, que costuma pôr os dois como casal.
2. Veja como o mesmo padre escreve os outros assentos do livro.
3. Procure "natural" ou "ilegítima" nos irmãos.
4. Compare as testemunhas com a família já conhecida.

**Exemplo inventado:** o índice dá Bento Jatobá casado com Rita Curió e com Ana Sabiá. Na imagem, Rita é "sua mulher" e Ana é "sua mãe", isto é, mãe da noiva.

**Quando engana:** o costume muda de padre para padre, e "sua mãe" também pode ser só jeito de escrever. É sinal, não prova. Testado em 01/01/2027, em dois casamentos de Sorocaba, de 1749 e 1750, do mesmo vigário. Dica de [ParksLorna](https://github.com/ParksLorna).

### Nenhum papel diz quem é o pai? Compare duas listas de irmãos
Serve para antepassado antigo, dos séculos 16 e 17, que mudou de terra: aqui não sobrou o nome do pai dele, e lá a genealogia da família não conta que ele existiu.

1. **Ache a lista daqui.** Procure um papel em que ele, um filho ou um neto diga quem eram os irmãos ou os tios: petição para provar nobreza ou serviços, testamento, dispensa de casamento, processo de padre, habilitação. O papel do neto vale tanto quanto o dele.
2. **Ache a lista de lá.** Na terra de origem, procure casais com o mesmo sobrenome e anote os filhos: testamentos, morgados e capelas (veja o [Vinculum](../fontes/lista.md)), nobiliários, estudos que copiam documentos.
3. **Ponha as duas lado a lado**, com o cônjuge e a terra de cada irmão.
4. **Só nomes iguais não bastam.** Procure pelo menos um irmão com um dado raro nas duas, como o nome completo do marido.
5. **Escreva como "provável"** e diga por quê: "nenhum papel lido traz o nome do pai; as duas listas de irmãos combinam".

**Exemplo inventado:** em 1570, na Vila do Cedro, Bento Jatobá pede que reconheçam a nobreza dele. Diz que o pai, Simão, era irmão de Gaspar, de Tomé e de Clara, mulher de Afonso Pitanga da Serra. Não diz quem era o avô. Na ilha de onde vieram, um livro antigo dá a Inácio Jatobá os filhos Gaspar, Tomé e Clara, casada com Afonso Pitanga da Serra, e não fala em Simão. O marido de Clara é o dado raro: Inácio é o pai provável de Simão.

**Quando engana:** quem pedia nobreza tinha interesse em escolher a família, então a lista dele não vale sozinha. Gaspar, Tomé e Clara existem em toda casa: sem o dado raro, são só três nomes comuns. Um nobiliário pode ter copiado o outro, e aí é uma lista só. E o silêncio do livro de lá sobre o seu antepassado é uma dúvida que fica anotada.

*Testado* em 31/12/2026, em um caso do século 16, entre São Paulo e a Ilha da Madeira. As duas listas foram lidas em estudos que citam os documentos, e não nos originais.

### O casamento não abre? Cruze os padrinhos de duas famílias
Serve para achar o pai **provável** de alguém, quando o casamento e o batismo dele estão fechados e você já desconfia de uma família. O [caminho 13](01-caminhos.md) olha os padrinhos de um casal só. Aqui são duas listas, uma de cada casa.

1. Liste os filhos do casal e abra a ficha de cada batismo no [FamilySearch](https://www.familysearch.org/pt/search/record/results).
2. O mesmo batismo pode ter duas fichas. Abra a da coleção "Registros da Igreja Católica": ela mostra padrinhos e testemunhas em **Outras pessoas neste registro**. Em "Batizados da Espanha", o mesmo batismo vem sem eles.
3. Anote todos os nomes que aparecem ali.
4. Faça o mesmo com os filhos e os casamentos da família candidata, a do possível avô.
5. Cruze as duas listas. Conte só quem aparece dos dois lados, e procure com quem cada um casou.
6. Veja os nomes dos filhos do casal. O segundo ou o terceiro pode repetir o do avô.

**Exemplo inventado:** Bento Ipê batiza três filhos na Vila do Cedro, entre 1820 e 1826. Tomé Sabiá é padrinho de um e testemunha de outro. Nos batismos dos filhos de Raimundo Ipê, da mesma vila, Tomé aparece duas vezes, e o casamento dele mostra que a mulher é filha de Raimundo. Raimundo passa a candidato a pai de Bento.

**Quando engana:** testemunha que volta em muitos batismos da mesma igreja pode ser o sacristão. Procure o nome dela sozinho antes de contar. O candidato pode ser tio ou irmão mais velho, e não pai. Por isso o cruzamento dá **provável**, nunca provado. Testado em 01/01/2027, num caso de Granada do século 18, com seis batismos e dois casamentos, lidos nas fichas do índice.

### Cinco casais podem ser os pais? Risque pela lista de herdeiros
Serve quando você sabe o nome do antepassado e a região, o sobrenome é comum e não há batismo. Em vez de procurar o casal certo, você elimina os errados.

1. No índice de processos da comarca, liste todos os casais com aquele sobrenome, nos anos em que os pais dele podem ter morrido.
2. Abra o inventário ou arrolamento de cada um e leia o **título de herdeiros** inteiro.
3. Anote, para cada casal: o dia da morte, os filhos com idade, os genros e os filhos já mortos representados por netos.
4. O seu não está? Risque o casal, com o número do processo ao lado.
5. Está? Confira idade, lugar e cônjuge antes de comemorar.
6. Guarde a lista dos riscados no dossiê. Ela evita refazer a busca e mostra quem sobrou.

**Exemplo inventado:** Bento Jatobá, nascido por volta de 1875, pode ser filho de quatro casais. Três inventários listam todos os filhos, e nenhum é Bento. Sobra Simão e Clara, sem inventário achado. Simão vira **pista**, e não prova: pode haver um quinto casal.

*Engana* de quatro jeitos:

- **Filho pode faltar na lista:** o que morreu sem filhos, o que já tinha recebido a parte dele, o natural não reconhecido. Por isso "riscado" quer dizer improvável.
- **O mesmo homem casou duas vezes?** São duas listas. Leia as duas.
- **Homônimo aparece no caminho.** Um filho com o nome de outro antepassado seu não é ele só por isso. Anote idade e pais e deixe de lado.
- **Sobrar um só não prova.** O casal só entra na árvore quando um papel disser que ele é o pai.

Testado em 01/01/2027, numa comarca de Minas: cinco casais do mesmo sobrenome riscados pela leitura dos herdeiros, três deles conferidos na imagem. O pai certo ainda não apareceu.

## Para não trocar de pessoa
Todos com família inventada.

- **O óbito do mais velho.** Há dois Bento Jatobá na freguesia. Procure primeiro o óbito do mais velho. Morreu em 1830? O que vier depois é do outro. *Engana* quando o óbito não diz idade nem cônjuge: pode ser o do mais novo.
- **O padrinho e o procurador.** Simão Jatobá Curió batiza um filho em 1820. O padrinho é Gaspar Sabiá, representado por Tomé Ipê. Em 1821 aparece só "Simão Jatobá", com os mesmos dois. Deve ser um homem só, mas fica como **provável**. *Engana* quando o padrinho é padre ou gente importante, que batizava a cidade inteira.
- **Uma letra só.** "Jatobá" e "Jatubá" são duas famílias ou um erro? Abra a imagem dos papéis das duas e veja a letra. *Engana* porque o escrivão também variava. A letra sozinha não decide: olhe pais, cônjuge e lugar.
- **O nome do neto.** Um neto chamado Simão não prova um avô Simão. Abra o batismo dele: se o padrinho se chama Simão, o nome pode ter vindo dali. *Engana* quando o padrinho é o próprio avô. Procure a palavra "avô" ao lado do nome.
- **A idade da testemunha que vira.** O papel onde a pessoa só é testemunha não diz os pais, mas pode dar a idade. Pegue o mesmo nome em vários registros do mesmo ano e anote data, idade, ofício e assinatura. Gaspar Ipê tem 22 anos em 8 de janeiro e 23 em 2 de fevereiro: fez anos nesse meio-tempo. Se o nascimento que você tem é de 24 de janeiro, combina. Fica como **provável**. *Engana* porque muita idade era dita por alto: só vale com idades que seguem certas em vários papéis, e sem outro do mesmo nome nos nascimentos daquele lugar. Se falta livro ou ano, não dá para dizer que não havia outro. Testado em um livro francês de 1858 a 1873, em um caso. Dica de [henriquedpl](https://github.com/henriquedpl), no [PR 149](https://github.com/jotage0410/genealogia-brasil/pull/149).
- **O último papel antes de partir.** Quem emigrou some dos registros da aldeia. O último em que ele assina dá a data mais antiga da viagem; o primeiro no Brasil dá a mais nova. Procure a chegada entre as duas. *Engana* porque ele pode só ter deixado de ser chamado: quando muda o prefeito ou o escrivão, mudam as testemunhas de sempre. Dica de [henriquedpl](https://github.com/henriquedpl), no [PR 149](https://github.com/jotage0410/genealogia-brasil/pull/149).
- **O padrinho mostra a paróquia, e a idade dos filhos dá uma ideia do casamento.** Um homem que aparece como padrinho numa paróquia anos antes de ter filhos ali provavelmente nasceu ou morava nela: procure o batismo dele lá. A idade do filho mais velho na lista de passageiros ajuda a estimar o casamento dos pais, mas ele pode ter nascido antes. Dois irmãos de sobrenome raro são padrinhos dos primeiros filhos do casal? A mãe pode ser irmã deles. Fica como **provável** até um papel dizer os pais dela. Testado em 30 e 31/12/2026 em livros paroquiais europeus.
- **Meses entre o casamento e o primeiro filho, e coluna de condição.** Na árvore, o filho nasce 3 ou 4 meses depois do casamento dos pais? É alerta, não prova de erro: muita noiva casava grávida. Veja no registro se os pais são os mesmos. Em tabelas de casamento do século XIX, confira também a quem se refere cada abreviatura da coluna de condição ou moradia: muitas vezes ela descreve o dono da casa onde o noivo morava, e não o próprio noivo. Testado em 30/12/2026.

- **O batismo que serve, na aldeia vizinha.** O índice mostra uma Rita Curió nascida no ano certo, a poucos quilômetros. Antes de ligar os pais dela à sua árvore, procure com quem **aquela** Rita casou e quando morreu.
  1. Busque o nome com a aldeia do batismo, sem pôr o marido que você conhece.
  2. Se for na Alemanha, faça a mesma busca no [GEDBAS](https://gedbas.genealogy.net/). Abra a ficha e compare o dia do nascimento, os casamentos e a morte.
  3. Faça o mesmo com a aldeia onde o seu casal morava. O livro de famílias de lá pode dar o casamento certo.

  Exemplo inventado: a sua Rita Curió teve filhos com Bento Jatobá em 1820. A Rita batizada na aldeia vizinha casou com outro em 1808 e com um terceiro em 1819. São duas mulheres, e os pais da segunda saem da árvore. *Engana* porque o GEDBAS é árvore feita por outra pessoa: serve para levantar a dúvida, e o registro decide. Não achar outro casamento também não prova que é a mesma. Testado em 29/12/2026, em um caso do vale do Mosela: a ligação, que também estava na árvore coletiva do FamilySearch, caiu. Dica de [Anamolia](https://github.com/Anamolia), no [PR 249](https://github.com/jotage0410/genealogia-brasil/pull/249).

## A data não bate: ainda pode ser a pessoa
No Brasil, a data do papel muitas vezes não é a do nascimento.

- **Registro feito anos depois.** Um [decreto de 1931](https://legis.senado.leg.br/norma/437557/publicacao/15619002) mandou registrar, sem multa, quem nasceu desde 1889 e não tinha registro. O adulto ia ao cartório e dizia ele mesmo quando nasceu. Houve outras janelas, de 1914 a 1949: veja [em que anos procurar](07-certidoes.md#registrado-depois-de-grande-em-que-anos-procurar).
- **Idade no óbito e no casamento** é a que alguém falou na hora. Dois papéis, duas idades? `python3 ferramentas/datas.py idade 12/05/1870:45 1882:60` mostra se há um nascimento que sirva para os dois.
- **Dia do batismo, do registro e do nascimento** são três datas. A árvore às vezes guarda a errada.

Por isso:
1. **Veja de onde veio cada data.** Data da árvore sem documento não entra na conta. Ela pode errar 1 ano ou quase 20, e não descarta ninguém.
2. **Dois papéis discordam? Até uns 5 anos não descarta.** Acima disso é alerta, e ainda não é prova de que é outro. Rosa Curió foi batizada em 1840. O óbito, de 1901, diz 45 anos. São 16 anos de diferença, e pode ser ela.
3. **Data que bate também não confirma.** Dois Tomé Sabiá nasceram na Vila do Ipê com 2 anos de diferença, de mães diferentes. Quem separa é o pai, a mãe ou o cônjuge. Depois vêm lugar e padrinhos.
4. Vale mais a data do papel feito **mais perto do nascimento**: batismo de criança, depois registro na hora, depois casamento, depois óbito. Quem diz "27 anos" pode ter nascido em dois anos diferentes: a idade sozinha não escolhe entre dois candidatos. O noivo às vezes erra o próprio ano. Quem declara o óbito erra mais: vimos 12 anos de diferença, sobrenome da mãe trocado e cidade errada.
5. Antes de descartar, abra a imagem e leia a **margem**. Às vezes está ali com quem a pessoa casou.
6. Escreva as duas datas, com o papel de cada uma. Não escolha em silêncio.

De onde vem o "5": numa família da Bahia, em 18 de 19 casos com dois papéis da mesma pessoa a diferença foi de até 5 anos. É pouca gente, então use como guia, não como lei.

*Engana* ao contrário também: dois irmãos podem ter o mesmo nome, porque o primeiro morreu. A diferença pode ser de 2 anos ou de 10. Procure o óbito do mais velho.

## De-para: conferir a sua árvore contra a coletiva
A árvore coletiva serve para **corroborar e apontar onde olhar**. Compare pessoa por pessoa, numa tabela.

| Antepassado | Situação | Sua prova | O que difere | Código da ficha |
|---|---|---|---|---|
| Bento Jatobá | diverge | provado | ano de nascimento | (só na sua cópia) |

1. Uma linha por antepassado. Situações: **confere**, **diverge**, **só lá**, **só na minha**.
2. "Confere" não sobe o nível: o nível vem do seu documento.
3. Diverge: procure o papel. Grafia diferente, anote as duas.
4. Só lá: é pista. Abra as fontes da ficha antes de trazer.
5. Sugestão de registro com nome parecido não é prova. Abra e exija pai, mãe, cônjuge ou lugar.

A tabela tem dado de família: fica com você, fora do repositório.

Testado em 29/12/2026, com 55 antepassados: a maioria conferiu, alguns divergiram em grafia ou ano, e houve gente só de um lado.

Quando engana: se você mesmo lançou o dado na árvore coletiva, "confere" é a sua própria cópia. Dica de [virgiliojr94](https://github.com/virgiliojr94).

Dois erros frequentes copiados em árvores on-line merecem conferência direta na imagem do livro:
- **Data exata de casamento ocupada por outro casal:** se a data copiada de uma árvore der zero para o casal buscado, leia mesmo assim o assento daquele dia e número. Em geral ele pertence a outro casal de sobrenome parecido no mesmo livro (contaminação de catálogo ou cópia apressada). Exemplo inventado: uma árvore marca `Simão Jatobá` em 23/11/1852, mas o termo 11 dessa data casa `Simão Jacarandá` com outra noiva.
- **Dia e mês vazados do casamento para um falso óbito:** quando um óbito primário derrubar o ano de morte listado em árvores on-line, compare o dia e o mês falsos com a data do casamento da mesma pessoa décadas antes. É erro comum de preenchimento em árvores coletivas. Exemplo inventado: o óbito de `Bento Jatobá` aparece em árvores como `18/09/1850`, mas o sepultamento real é de `21/10/1834` e `18/09` veio do casamento dele em `18/09/1806`.

*Engana:* dois casais com nomes parecidos podem casar na mesma semana; confira pais, profissão, testemunhas e moradia antes de descartar. Testado em 29/12/2026, em dois assentos paroquiais europeus lidos na imagem. Dica de [joaoschlickmann](https://github.com/joaoschlickmann), no [PR 409](https://github.com/jotage0410/genealogia-brasil/pull/409).

## O batismo não diz o pai: siga as irmãs da mãe
O batismo de filho natural cala o pai, mas muitas vezes diz os avós maternos. Com esses dois nomes se acham as irmãs da mãe. Se uma delas casou com um irmão do suposto pai, as duas famílias já conviviam. Serve quando o nome do pai só aparece anos depois, no papel de um neto, e falta saber se aquele homem é mesmo da mesma gente.

1. Copie os nomes dos avós maternos como estão no batismo.
2. No FamilySearch, em texto completo, busque os dois nomes juntos, só nos filmes de batismo e de casamento daquela paróquia: `+Bento +Luzia`, com o número do filme no campo do grupo de imagens.
3. Anote com quem casaram as outras filhas do casal e quem são os sogros.
4. Compare os sogros com os pais do suposto pai. O óbito da mãe dele costuma listar os filhos vivos, com a idade: é ali que se vê se os dois homens são irmãos.
5. Abra a imagem do casamento e confira os quatro pais.

**Exemplo inventado.** Rita, batizada em 1882, é filha natural de Ana, neta de Bento Jatobá e Luzia Sabiá. Em 1900, o batismo de uma filha de Rita diz que o avô é Tomé Curió. A busca por Bento e Luzia traz o casamento de Clara, irmã de Ana, com José Curió, em 1879. O óbito da mãe de José lista os filhos: José e Tomé. O nome de 1900 ganhou apoio, e o batismo de 1882 também.

*Engana* porque mostra que as famílias eram ligadas, não que aquele homem é o pai: podia ser outro irmão. E os avós podem ter o mesmo nome de outro casal do lugar. O passo sobe de pista para **provável** e para ali, até um papel juntar os dois. Testado em 31/12/2026, em uma paróquia do Rio Grande do Sul, de 1877 a 1893: casamento e batismo lidos na imagem, óbito pela transcrição automática.

## A mãe some dos livros: procure o óbito dos bebês dela
O livro de óbitos da igreja registra também recém-nascidos, com o nome da mãe. Uma mulher pobre ou solteira deixa pouco papel próprio, mas os filhos que ela perdeu mostram onde vivia, em que ano e que nome usava. Serve quando ela aparece num batismo e depois some, ou quando o sobrenome dela muda de um papel para outro.

1. Abra um óbito daquela paróquia e anote o número do filme.
2. No FamilySearch, em texto completo, busque só o **primeiro nome da mãe**, com o número do filme no campo do grupo de imagens. O sobrenome muda e a máquina lê mal.
3. Abra todas as páginas que vierem, também aquelas em que o morto é outro: ela aparece como "filho natural de" ou "filho legítimo de".
4. Repita com o sobrenome das irmãs e da mãe dela. Uma irmã adulta pode vir com o nome dos pais.
5. Compare a data com os batismos dos filhos já conhecidos. Dois partos com poucos meses de diferença desmentem.

**Exemplo inventado.** Em 1893, Rita é batizada como filha natural de Inês Curió. No casamento de Rita, a mãe é Inês **Clara** Jatobá. São a mesma? O livro de óbitos da paróquia traz Tomé, recém-nascido, filho natural de Inês Clara Jatobá, morto em 1892, um ano antes do batismo. Havia ali uma Inês com o segundo nome, na época certa e também solteira.

*Engana* porque o óbito de bebê quase nunca diz os avós: pode ser outra mulher com o mesmo nome, e nome comum pede ainda mais cuidado. Dá apoio, não prova: o passo fica **provável**. E não achar nenhum bebê não diz nada. Testado em 01/01/2027, em uma paróquia do Rio Grande do Sul, óbitos de 1878 a 1882: a busca pelo óbito da mãe não o achou, mas trouxe um recém-nascido de mãe com o mesmo nome e uma irmã adulta com os dois pais, lidos na imagem.

## O casamento dela se perdeu: procure quando foi madrinha
Serve para provar o pai de uma mulher do século 18 quando o casamento dela não existe mais. Ao anotar uma madrinha moça, o padre costumava escrever "solteira, filha de fulano".

1. Veja de quando são os primeiros filhos dela. Os batismos que interessam são os dos 15 anos **antes**.
2. Procure o nome dela como **madrinha** de filhos dos vizinhos e dos parentes, na mesma freguesia.
3. Há livro de genealogia da região? Procure ali também: o autor às vezes copia a madrinha. Pegue a data e abra a imagem.
4. Confira que é a mesma mulher: a freguesia, o ano em que casou e os padrinhos dos filhos dela.

Exemplo inventado: o casamento de Clara Sabiá sumiu. No batismo de uma vizinha, três anos antes do primeiro filho dela, a madrinha é "Clara, solteira, filha de Tomé Sabiá".

*Engana* porque pode haver duas moças de mesmo nome na freguesia, e o assento costuma dar só o pai: a mãe fica por provar. Testado em 01/01/2027, em um caso do século 18, com o assento lido na imagem.

## Compadres cruzados: quem eram os irmãos da viúva
Serve para achar os pais de uma mulher quando o casamento dela só diz "viúva de Fulano" e não cita pai nem mãe. Dois casais que batizam o filho um do outro costumam ser parentes. Num deles pode estar a irmã ou o irmão dela, com os pais escritos.

1. Anote as testemunhas do casamento da viúva e os padrinhos dos primeiros filhos que ela teve com o segundo marido.
2. Algum casal se repete? Procure o casamento desse casal. Ali a mulher, ou o homem, costuma ter pai e mãe escritos.
3. Procure os batismos dos filhos desse casal e veja os padrinhos. São a viúva e o marido dela? Então os dois casais são compadres cruzados.
4. Veja se a mulher do casal veio da mesma freguesia da viúva. O casamento costuma dizer "natural da freguesia de".
5. Vá à freguesia de origem e procure o **primeiro** casamento da viúva, agora com o nome dos pais que você tem.

Exemplo inventado: Rita Curió, viúva, casa em 1870, e o papel não diz os pais. A testemunha é Bento Jatobá. Em 1871, Bento e a mulher, Ana Imbuia, são padrinhos da filha da Rita. Em 1872, Rita é madrinha da filha deles. O casamento de Ana diz que ela é filha de Simão Imbuia, da mesma vila da Rita. Lá está o primeiro casamento da Rita, filha de Simão Imbuia.

*Engana* porque compadre também é vizinho, patrão ou amigo: sozinho, é **pista**. Fica forte com a mesma freguesia de origem, o casamento de solteira e o pai dela como padrinho de um neto. Dá **provável**, e não provado. O segundo nome da mulher muda de um papel para outro, "de Jesus" num, "da Conceição" noutro. E o índice pode pôr o primeiro marido como se fosse o pai dela: confira na imagem. Testado em 01/01/2027, em um caso do século 19 no Nordeste: os papéis se encaixaram, e o primeiro casamento da viúva apareceu com o mesmo pai e a mesma mãe.

## O zero
"Não achei" só vale com a lista do que foi procurado: palavras, grafias, anos e livros. Teste a busca com um registro que você sabe que existe, **no mesmo livro ou filme**, incluindo as letras trocáveis (`B`/`P`, `C`/`K`, `F`/`V`). Número de filme digitado errado também dá zero, e a tela é igual. Conte quantos registros de um sobrenome comum há naquele ano: sem cobertura, a ausência não diz nada. **Amostra não é varredura:** folhear páginas soltas (uma a cada cinco, por exemplo) e não achar nada não prova ausência; anote sempre como amostra no diário.

## Quando a prova não vem
- Não ligue. Escreva a pista como alerta na ficha do último antepassado provado, com o motivo da dúvida e onde procurar.
- Pai não citado fica em branco, mesmo com palpite bom.
- Releia os descartados quando surgir dado novo, e também quando a **pergunta** mudar. Um batismo que você guardou por causa de um nome pode ter, na linha de cima, o sobrenome que hoje você procura.
