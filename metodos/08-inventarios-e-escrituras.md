# Inventários, testamentos e escrituras

## Inventário
É o papel que prova uma família inteira: viúva, filhos com idade, genros, terras, dívidas e pessoas escravizadas.

- **Índice não é processo.** O índice diz que existe e onde está. Escreva "só índice" até alguém ler as folhas.
- Procure nas **duas colunas de nomes**. O antepassado pode ser o inventariante, o genro ou o credor.
- Busque dois sobrenomes juntos: aparecem filhos e irmãos que não estão na árvore.
- Leia inteira a lista do lugar pequeno. Mostra grafias que a busca não previu.
- Conte o índice por lugar e década. Sem processos dali naqueles anos, não achar não diz nada.
- Anote o endereço completo: número, estante, caixa, maço, documento, folhas, e a versão do índice. O arquivo pode renumerar.
- Morte recente no interior costuma estar no fórum da comarca, não no arquivo do estado.
- Antes de mandar alguém ao arquivo, busque os nomes no texto completo do FamilySearch.

Índice em PDF quebra um processo em várias linhas. Achou o nome? Leia as três linhas seguintes antes de dizer quem é: "Bento Jatobá" numa linha pode continuar com "Curió, inventariante" na outra. `ferramentas/indice_apeb.py` mostra como juntar tudo em uma linha e buscar (feito para o índice da Bahia, serve de base para outros).

**Era rico?** Compare com os outros inventários do mesmo livro. A parte de cada filho, vezes o número de filhos, vezes dois, dá perto do total do casal. Para o caminho contrário, `python3 ferramentas/partilha.py --monte '4:800$000' --parte '300$000'` diz quantos filhos eram, e se falta um na sua lista.

### Em que folha está cada coisa
Processo grande cansa, e a folha que prova a família pode estar no começo ou lá no fim. Comece por estas:

| Onde olhar | O que traz |
|---|---|
| **Primeira folha**, o "rosto" | o morto e a lista dos filhos, com idade e estado civil |
| **Declaração do inventariante**, logo depois | o dia da morte, a viúva, se houve testamento |
| **Papéis juntados** | dote, dívida e procuração, com lugar e assinatura |
| **Partilha** | quanto coube a cada filho, e em que terra |
| **Tutela**, no fim | a idade dos menores, o tutor e o fiador, que pode ser o irmão mais velho |
| **Contas do tutor**, às vezes anos depois | onde e com quem o menor vivia, a escola, a roupa |

1. Não achou a lista dos filhos? Veja se as fotos começam no **verso** da folha 1. Se começam, falta justamente o rosto. Peça essa foto a quem fotografou.
2. Junte a idade do menor com a data da folha: dá o ano em que ele nasceu, com um ano de folga.
3. O genro entra no lugar da filha, e o neto no lugar do filho que já morreu. Os dois provam a filha e o filho que faltam na lista.
4. Use também para **descartar** um pai. Achou o inventário do homem que seria o pai, e o seu antepassado não está na lista, nem os filhos dele? Procure outro pai. Antes, confira se a lista está inteira. Filho que morreu sem deixar filho também não aparece.

Exemplo inventado: as fotos do processo de Simão Jatobá começam no verso da folha 1, e não há lista de filhos. Na folha 74, de 1866, o termo de tutela diz "Bento, de nove annos", e o fiador é "seu cunhado Gaspar Sabiá". São pelo menos dois filhos: Bento, nascido por volta de 1857, e uma irmã, casada com Gaspar.

*Engana:* o inventário mostra a família para baixo. No que vi inteiro, os pais do morto e da viúva não aparecem em folha nenhuma. E no meio do processo pode vir a partilha de **outra** família, copiada por causa de uma dívida: veja de quem é o papel antes de anotar os nomes. Testado em dezembro de 2026, na imagem: um processo do século 19 com mais de cem fotos, visto inteiro, e outros cinco, vistos em parte. Dica de [viniciusdsandrade](https://github.com/viniciusdsandrade), no [PR 351](https://github.com/jotage0410/genealogia-brasil/pull/351).

**O que a lei mandava escrever.** Ajuda a saber se vale insistir.
- **No Império e antes:** as [Ordenações, livro 1, título 88, parágrafo 3](https://web.archive.org/web/2019/http://www1.ci.uc.pt/ihti/proj/filipinas/l1p207.htm), mandavam o juiz de órfãos ter um **livro** com o nome de cada órfão, de quem era filho, a idade, onde e com quem vivia e quem era o tutor. O inventário sumiu? Procure esse livro, que pode estar como "tutelas" ou "órfãos".
- **De 1940 em diante:** o inventariante declarava o dia e o lugar da morte, e o nome, a idade, o estado civil e a residência de cada herdeiro ([Código de Processo Civil de 1939, art. 471](https://www.planalto.gov.br/ccivil_03/decreto-lei/1937-1946/del1608.htm)).
- **Hoje:** tudo isso e o grau de parentesco ([art. 620](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13105.htm)). O código de 1973 já pedia.

### Listar os processos de uma comarca, ano a ano
Serve quando a busca geral dá zero, ou milhares de folhas, e você só sabe a cidade e a época. Dá para passar os inventários, testamentos e partilhas um por um, e depois buscar o sobrenome dentro de um filme só.

1. Em [Imagens](https://www.familysearch.org/pt/records/images/), com a conta grátis, escolha a cidade que era **sede da comarca** e os anos.
2. Cada linha é um processo, com a data, o tipo e quantas imagens tem. O número azul é o do filme.
3. Abra e leia a capa. Ela costuma trazer o morto, o inventariante e a data.
4. Para buscar dentro do filme, abra o [texto completo](https://www.familysearch.org/pt/search/full-text), preencha **Número do grupo de imagens (DGS)** e escreva o começo do sobrenome com asterisco: `+Jatob*`.
5. Deu zero? Antes de aceitar, busque no mesmo filme uma palavra que com certeza está lá, como o nome da cidade.

Exemplo inventado: a busca por Bento Jatobá em Minas traz milhares de folhas. Com o número do filme, `+Jatob*` traz três. Uma é o inventário do sogro dele, com a lista dos genros.

*Engana:*
- A primeira folha pode vir com "Imagem com restrição" e o resto abrir. Tente as miniaturas de baixo antes de desistir.
- A lista mostra no máximo 2.000 processos. Passou disso? Divida por anos.
- O asterisco não pode ser a primeira letra. Várias grafias juntas, sem o `+`, dão uma tela que parece zero.
- A data do catálogo pode estar errada, e a transcrição erra sobrenome.

Testado em 30/12/2026, em Ubá, Minas Gerais: 318 processos de 1855 a 1867, em 55 filmes. As capas foram lidas pela transcrição automática. Num volume de 1.174 imagens, o começo do sobrenome com asterisco trouxe 10 folhas. Dica de [nicolasbicalho](https://github.com/nicolasbicalho), na issue [834](https://github.com/jotage0410/genealogia-brasil/issues/834).

### Todos os sobrenomes de uma vez, na planilha da comarca
Buscar um nome por vez faz esquecer o genro, a cunhada e a grafia antiga. Com a lista da comarca no computador, você passa a família inteira numa rodada e sai com a fila de processos pronta.

1. Baixe a planilha da comarca. Em Minas, estão na [pasta do Tribunal](https://drive.google.com/drive/folders/152nBoY8EfYG8kaeRMg12PQ7Ghpp-AH11). Salve em `minha-familia/`.
2. Faça a lista dos sobrenomes: os da linha direta, os de solteira, os dos cônjuges dos irmãos e as grafias de cada um (`python3 ferramentas/grafias.py SOBRENOME`).
3. Peça ao Claude: "filtre esta planilha linha por linha, com todos estes sobrenomes". À mão, use o filtro da planilha na coluna das partes, um sobrenome por vez. A sua lista de nomes já está pronta? Salve a planilha em CSV e rode `python3 ferramentas/nomes.py texto PLANILHA.csv`: ele lê linha por linha. O `buscar_texto.py` lê o CSV como uma página só: aqui não serve.
4. Corte pelos anos que servem e anote número, data, caixa e partes de cada um.
5. Ponha primeiro na fila: inventário, arrolamento, partilha e tutela. Depois, divisão de terra, que cita muitos vizinhos.
6. Repita nas comarcas em volta. Guarde a lista com a data: é dela que você risca o que já leu.

**Exemplo inventado:** a família é Jatobá, Curió e Sabiá. Na planilha saem 14 processos de 1870 a 1930. Um é o arrolamento de Tomé Sabiá, em que Rita Curió aparece como nora. Quem buscasse só Jatobá e Curió passaria por ele.

*Engana:* a planilha costuma trazer só parte das pessoas do processo, então zero não quer dizer que a família não está lá dentro. Sobrenome comum traz dezenas de homônimos: o lugar e a idade é que decidem. Testado em 01/01/2027, em Ubá, Muriaé e Piranga: com o índice dessas comarcas já no computador e um filtro linha por linha, saíram 744 processos de 1870 a 1930 com os sobrenomes procurados. Ainda não lemos quase nenhum.

### Quanto valeria hoje: três contas para um valor em réis
Serve para contar à família o tamanho de uma herança ou de uma venda. Não há um valor certo: cada conta responde a uma pergunta. Mostre as três juntas.

1. **Leia o valor.** 2:500$000 são dois contos e quinhentos mil-réis, ou 2.500 mil-réis.
2. **Pelo trabalho.** Divida pelo que um trabalhador ganhava por dia na região, na época. Dá os dias de trabalho. Divida por 300 e tem os anos. Para o valor de hoje, multiplique os anos por 12 salários mínimos.
3. **Pelo ouro, só até 1889.** Uma lei de 1846 fixou a oitava de ouro (3,586 gramas, de 22 quilates) em 4$000. Cada mil-réis dava cerca de 0,82 grama de ouro puro. Multiplique pelo preço do grama hoje.
4. **Pela terra.** O papel diz a área? Multiplique pelo preço do hectare no município. A Emater ou a secretaria de agricultura do estado podem ter a tabela.
5. Escreva a data e a fonte de cada preço, e diga que é ordem de grandeza.

Exemplo inventado: a herança de Rita Curió, em 1860, foi de 1:000$000. Com diária de 1$000, são 1.000 dias, pouco mais de três anos de trabalho. Pelo ouro, cerca de 820 gramas.

*Engana:* depois de 1889 o mil-réis perdeu muito valor, e a conta do ouro deixa de servir. O alqueire muda: 4,84 hectares em Minas e 2,42 em São Paulo. Não sabe qual é? Faça as duas. Testado em 30/12/2026, num inventário de Minas da década de 1860: a conta da terra deu cerca de 90 vezes a do trabalho. Dica de [guilhermevlima-gif](https://github.com/guilhermevlima-gif), na [issue 946](https://github.com/jotage0410/genealogia-brasil/issues/946).

### O casamento copiado dentro do inventário do sogro
Serve para achar os pais de um genro, de uma nora ou de um neto quando o livro de casamento não abre. O marido que pedia a herança da mulher juntava a certidão do casamento.

1. No [texto completo](https://www.familysearch.org/pt/search/full-text), busque o nome do **sogro** ou do **avô** entre aspas, com `+` na frente, e ponha o sobrenome no campo próprio.
2. No inventário, ache a petição do marido de uma herdeira. Ela costuma falar em "certidão junta".
3. Vire até umas dez páginas: a certidão copiada traz idade, terra e pais dos noivos.
4. Leia o "título de herdeiros", com filhos e netos. Veja também cobrança contra os herdeiros, que repete a lista.

Exemplo inventado: Bento Jatobá casou com Rita Curió, órfã de mãe, e pede a parte dela na herança do avô. Poucas páginas depois está o casamento, com os pais dos dois.

*Engana* porque a transcrição troca letras e datas, e o título traz um ano só. "Inclua o sobrenome" não é zero: tente com menos palavras. Testado em 29/12/2026, em Minas: a certidão estava em dois inventários, e um casamento que o índice dizia de 1900 era de 1907. Dica de [gustoleao](https://github.com/gustoleao), na issue [627](https://github.com/jotage0410/genealogia-brasil/issues/627).

### A margem da lista de filhos: quem morreu ou casou depois
Um filho está no inventário do pai e some no da mãe, anos depois? A resposta pode estar na margem da primeira lista. O escrivão voltava ao papel e anotava ali o que tinha mudado.

1. Abra a lista de herdeiros, logo no começo do inventário, e amplie a margem ao lado de cada nome.
2. Procure letra ou tinta diferente. "Falid." ou "fal." quer dizer falecido, e "caz." quer dizer casado.
3. Compare com a lista do inventário do outro cônjuge.
4. Anote um intervalo, e não uma data: ele morreu depois da primeira lista e antes da segunda.

Exemplo inventado: em 1812, a lista de Simão Jatobá traz nove filhos. Em 1829, a da viúva traz oito. Na margem da primeira, ao lado de Bento, está escrito "falid.". Ele morreu entre 1812 e 1829.

*Engana* porque a nota não tem data e pode ter sido escrita bem depois. Margem vazia não prova que o filho estava vivo. E quem some sem nota pode só ter recebido a parte dele antes. Testado em 31/12/2026, em dois inventários de um mesmo casal, do século 18, na Bahia: as notas explicaram os nomes que faltavam no segundo.

### O tio que morreu solteiro
Sem filhos e sem pais vivos, os herdeiros costumam ser os irmãos e os **sobrinhos**. O inventário lista cada um, diz de quem é filho e às vezes dá a idade, o lugar onde mora e com quem casou. Serve quando o registro do seu antepassado não diz os pais.

1. Procure no [texto completo](03-familysearch-buscar.md#as-quatro-buscas) o nome dos irmãos do pai ou da mãe, e não só o do antepassado.
2. Achou o inventário? Vá à lista de herdeiros.
3. Leia as certidões do oficial de justiça: elas dizem para onde foi quem já não morava na cidade.
4. Siga até a última folha. Partilha, leilão e briga entre herdeiros vêm depois da lista.

Exemplo inventado: Quirino Jatobá morreu solteiro. O inventário lista cinco sobrinhos, e uma delas é Rita, "filha do finado Simão Jatobá". Nenhum registro civil dela trazia o pai.

*Engana* porque o título e o ano no catálogo podem estar errados: uma divisão de terras de 1900 estava guardada como habilitação de casamento de 1881 a 1899. Testado em 27/12/2026, num inventário de 1913 do interior de Minas. Dica de [rodrigoleonessa](https://github.com/rodrigoleonessa), no [PR 64](https://github.com/jotage0410/genealogia-brasil/pull/64).

### Edital de herdeiros ausentes: a herança que reaparece décadas depois
Quando um herdeiro morava longe ou ninguém sabia dele, o juiz mandava chamar pelo jornal oficial. O edital diz de quem é o inventário e dá o nome dos herdeiros que faltavam, muitas vezes com marido, mulher e o lugar onde moravam. Serve quando o óbito e os autos não aparecem, e para saber para onde foi um ramo que sumiu.

1. Procure no diário oficial ou no diário da justiça do estado o nome do **morto**, e também o dos filhos e netos.
2. **Não pare nos anos perto da morte.** O inventário podia abrir ou continuar muito depois. Procure até uns cinquenta anos adiante, e mais se havia terra.
3. Procure também "sobrepartilha", que é a divisão do que ficou de fora da primeira vez.
4. Compare os herdeiros chamados com os filhos que você já conhece. Vários nomes iguais, no mesmo lugar, mostram que o morto é mesmo o seu.
5. Anote a comarca, a data e o cartório. É com isso que se pede a cópia dos autos, onde está a lista completa com o parentesco.

Exemplo inventado: Bento Jatobá morreu em 1930 na Vila do Ipê. Um edital de 1972 chama, no inventário dele, "Rita Jatobá Curió e seu marido". Rita era filha de Simão Jatobá, já morto. É apoio para dizer que Simão era filho de Bento, e os autos podem confirmar.

*Engana* porque o edital quase nunca diz se o herdeiro é filho, neto ou sobrinho, e só chama quem estava ausente: a lista não é a família toda. A data do edital não é a da morte: prova só que a pessoa já tinha morrido. Herdeiro de edital recente pode estar vivo, e o nome dele não vai para página pública. Testado em 01/01/2027, no texto automático de 740 volumes do diário oficial da Bahia, com a imagem aberta nos achados: um inventário ainda corria 44 anos depois da morte, e uma sobrepartilha, 79 anos depois. Num terceiro, os seis herdeiros chamados tinham os nomes de seis filhos já conhecidos. Pedido dos autos, não testei.

### O óbito não diz a mãe? Ela pode estar entre os herdeiros
Serve para subir uma geração quando o óbito diz "filiação ignorada", o que acontece muito quando quem avisou foi um vizinho. Quem fazia testamento podia deixar uma parte dos bens a quem quisesse, mesmo tendo filhos, e às vezes deixava para a mãe ou o pai. Essa parte era a **terça**, um terço. O [Decreto 1.839](https://www2.camara.leg.br/legin/fed/decret/1900-1909/decreto-1839-31-dezembro-1907-580742-publicacaooriginal-103597-pl.html), de 31/12/1907, art. 2º, passou para a metade.

1. No [texto completo](https://www.familysearch.org/pt/search/full-text), procure o inventário pelo nome do **viúvo** ou da **viúva**, que costuma ser quem abre o processo.
2. Leia a declaração dele, nas primeiras folhas. Ela diz se houve testamento e quem são os herdeiros.
3. Procure "terça", "sua mãe", "sua sogra" e "seu sogro".
4. Vá à partilha, no fim. O mesmo nome tem de voltar ali.
5. Procure o testamento dentro do processo: ele pode dizer a terra da família.

Exemplo inventado: o óbito de Rita Curió, de 1890, diz "filiação ignorada". No inventário, o viúvo Bento declara que ela deixou a filha Clara e "a terça a sua mãe Eulália Jatobá". Na partilha, Eulália aparece como "sogra do inventariante".

*Engana* porque "sua mãe" e "sua sogra" dependem de quem está falando: leia desde o começo da frase. O nome do pai pode não aparecer. E sem testamento, com filhos vivos, a mãe não costuma entrar na lista. Testado em 31/12/2026, num inventário só, do Rio, de 1893: o nome da mãe estava na declaração do viúvo e de novo na partilha, e o óbito, copiado no mesmo processo, dizia filiação ignorada. O testamento ainda não foi achado. Dica de [rodrigoleonessa](https://github.com/rodrigoleonessa).

### Sem inventário na família? Leia o de quem emprestava dinheiro
Padre e comerciante costumavam emprestar na vila. O inventário deles lista quem devia, e mostra quem vivia ali e quando.

1. Procure os inventários da vila e escolha o de quem tinha loja ou emprestava.
2. Vá direto às "dívidas ativas", que é o que deviam ao morto.
3. Leia depois os recibos e as letras, que são promessas de pagamento. Passe todos os nomes pela sua lista.

Exemplo inventado: Bento Jatobá aparece devendo 50$000 em 1867. Estava vivo e tinha negócio na vila. *Engana* porque a lista não diz os pais, e nome parecido pode ser outra pessoa. Testado em 31/12/2026: as 184 fotos de um inventário de 1868 traziam dezenas de moradores. Dica de [felipefjo](https://github.com/felipefjo), na issue [1128](https://github.com/jotage0410/genealogia-brasil/issues/1128).

## Portugal e Angola, o que veio junto com a herança

Se a família tinha vínculos com Portugal, vale procurar um **processo de imposto sucessório** em Lisboa, mesmo que a morte tenha ocorrido em Angola. Para provar quem herdava, a família podia juntar traslados, cópias de assentos feitas a partir dos livros.

1. No [catálogo das Finanças](https://badigital.sgmf.pt/tree.jsp), procure o nome de quem morreu. Na árvore do arquivo, procure também a Direcção-Geral dos Impostos, o serviço de finanças de Lisboa e a série **Imposto Sucessório**. Anote o código de referência completo.
2. Confira no resumo onde a pessoa morreu. A repartição de Lisboa identifica quem cuidou do imposto. A data do processo pode ser posterior ao óbito.
3. Leia os anexos até o fim. Em cada traslado, separe a data do ato da data da cópia. Procure a freguesia, os pais, os avós e as notas à margem. Guarde a referência do livro citado.

Exemplo inventado. Bento Jatobá morreu em Angola. No processo de Lisboa, a cópia do batismo da filha Rita indica a freguesia da mãe. É por essa freguesia que começa a busca do casamento dos pais.

Em pesquisa do século XX, encontramos traslados de Angola num processo de Lisboa 3. A [notícia do arquivo de 2015](https://publicacoes.sgmf.gov.pt/Arquivo/Newsletters/Newsletter_37_Jul-Set_15.htm) registra a digitalização de Lisboa 9A e Lisboa 13. A cobertura varia por serviço. Em 27/12/2026 o catálogo não respondeu ao novo teste. Se só achar a descrição, confira os [serviços e preços do arquivo](https://www.sgmf.gov.pt/conhecer-o-arquivo/) antes de pedir cópias. Dica de [carloshbcabral](https://github.com/carloshbcabral), no [PR 39](https://github.com/jotage0410/genealogia-brasil/pull/39).

## Portugal: papéis de antes dos livros de igreja, no Minho
Servem quando o livro de batismos ainda não existia, sumiu ou não está na internet. Os quatro abrem sem login e mostram a imagem. Em todos, abra uma página por vez, com pausa: os sites recusam pedidos seguidos.

### Livro de notas do tabelião, séculos 17 e 18
É onde o tabelião copiava as escrituras: venda, empréstimo, doação, procuração, testamento e patrimônio de padre. A escritura costuma dizer de quem a pessoa é filha, se os pais estão vivos, onde mora e que terra tem.

1. No [Digitarq](https://digitarq.arquivos.pt), busque `Cartório Notarial` e o concelho. Cada ofício de tabelião é um fundo, com um código, como `PT/ADVCT/CNAVV06`.
2. Busque esse código com limite de anos no endereço, do jeito explicado em [imigrantes](11-imigrantes.md#portugal-a-dispensa-de-primos-em-braga-e-o-inventário-em-viana). A ficha mostra se o livro tem imagem.
3. Escolha o ano por um fato que você já conhece: ordenação do filho padre, morte, casamento.
4. Leia só os títulos. No livro que abri, cada escritura começa com um: o tipo, o nome e a freguesia.
5. Tem padre na família? Procure "patrimônio", os bens que davam ao rapaz para ele poder se ordenar.
6. Leia também as testemunhas, no fim. Às vezes vêm com o pai e o lugar.

Exemplo inventado: na "Escritura de patrimônio de Bento Jatobá, da freguesia do Ipê", um tio dá um campo ao sobrinho, "filho legítimo de Simão Jatobá, já defunto, e de sua mulher Rita Curió".

*Engana* porque o catálogo não traz o nome das partes: buscar por nome dá zero. O livro que abri não tinha índice, e o alto rasgado de algumas páginas leva o título junto. A família também podia ir ao tabelião de outro concelho. Testado em 31/12/2026: em Arcos de Valdevez, o catálogo mostrou 54 livros de 1673 a 1769, 52 com imagem. Folheei cerca de 50 páginas de um deles.

### Matrículas de ordens de Braga, 1505 a 1648
São as listas de quem recebia ordens da Igreja, com pai, mãe e freguesia. Irmãos às vezes aparecem no mesmo dia.

1. No [Arquivo Distrital de Braga](https://pesquisa.adb.uminho.pt), abra a ficha pelo número: `https://pesquisa.adb.uminho.pt/viewer?id=1741240`. É o livro de 1541 a 1549, bom para começar, porque a letra é melhor em boa parte dele.
2. Os outros: 1741234 (1505 a 1513), 1741236 (1514 a 1522), 1741237 (1523 a 1528), 1741238 (1529 a 1533) e 1741239 (1534 a 1541).
3. Leia a abertura do caderno, com a data e a cidade. Há cerimônia feita longe, só com gente de lá.
4. Em cada item, olhe três coisas: o pai, a mãe e a freguesia.
5. Achou um? Leia o resto do caderno e os anos seguintes, atrás dos irmãos. A mesma pessoa pode voltar meses depois, num grau acima.

Exemplo inventado: "Bento, filho de Simão Jatobá e de Rita Curió sua mulher, da freguesia de Santa Maria do Ipê".

*Engana* de vários jeitos. Só entram homens que receberam ordens. O ordenado costuma vir só com o primeiro nome, e a idade em geral não aparece. "dº" costuma ser Diogo: compare com um nome por extenso do mesmo escrivão. "De conjugato genitus et conjugata" quer dizer filho de homem casado e mulher casada, fora do casamento, e aí os pais podem ficar sem nome. No livro de 1514 a 1522, parte do Alto Minho ia numa lista à parte, e só achei uma. Testado em 31/12/2026: li os livros de 1523 a 1533 numa passada só, quase todo o de 1541 a 1549 e boa parte do de 1534 a 1541. Achei irmãos ordenados no mesmo dia.

### Tombo de igreja, por volta de 1510 a 1560
É a lista das terras de uma igreja ou de um mosteiro, com os vizinhos de cada lado. Mostra quem tinha casa e terra ali, e se um sobrenome já existia na freguesia.

1. No [Arquivo Distrital de Braga](https://pesquisa.adb.uminho.pt), busque `tombo` com o nome da freguesia, e depois com o do concelho. Há freguesias que hoje são do distrito de Viana.
2. Leia os vizinhos: "do norte com herdade de Fulano".
3. Há dois tombos da mesma igreja? Ache a mesma terra nos dois. O segundo diz "herdeiros de Fulano" quando ele já morreu.
4. Veja também o das freguesias vizinhas e o dos mosteiros, que podiam ter terra na sua.

Exemplo inventado: o tombo de 1520 traz o "casal de João Jatobá", e o de 1545 diz que a mesma terra é "dos herdeiros de João Jatobá". Ele morreu entre os dois.

*Engana* porque muita gente levava o nome de onde morava: "Bento da Ribeira" pode não ser sobrenome. Terra com o mesmo nome não prova parentesco. Testado em 31/12/2026, em quatro cadernos, com a imagem inteira.

### Escritura guardada no arquivo do nobre ou do mosteiro
A escritura podia ficar com quem recebeu a terra ou o direito, e não num fundo com o nome da freguesia. Um tipo comum é a cedência do **padroado**, o direito de escolher o padre de uma igreja.

1. Descubra quem mandava na região: visconde, conde, mosteiro ou comenda. A Corografia Portugueza, de 1706, costuma dizer.
2. No [Digitarq](https://digitarq.arquivos.pt), procure o arquivo dessa família ou desse mosteiro, e não o seu sobrenome.
3. Olhe as margens: no livro que abri, alguém anotou o nome da igreja ao lado de várias escrituras.
4. Leia o começo de cada uma, onde estão os nomes, a morada e o parentesco.

Para o Alto Minho, um começo é o "Livro das confirmações dos padroados do Visconde", dos viscondes de Vila Nova de Cerveira, código `PT/TT/VNC/C/1501`, na Torre do Tombo.

Exemplo inventado: "Simão Jatobá, sapateiro, e Rita Curió, sua mulher, moradores na aldeia do Ipê", cedem ao mosteiro o que tinham numa igreja, em 1538.

*Engana* porque a descrição do catálogo não traz quem assinou: busca vazia não prova nada. Há escritura que para no meio, e letra de 1500 pede leitura ampliada. Testado em 31/12/2026: as escrituras que li nesse livro são das décadas de 1520 e 1530. Não li o livro inteiro. Dica de [fornalhacriativa](https://github.com/fornalhacriativa).

## Testamento
O índice costuma dar livro e folha. A data final é, muitas vezes, a da morte: separa homônimos. Leia quem é testamenteiro e quem ganha lembrança. Afilhado e sobrinho aparecem ali.

## Escritura
- **Leia o título primeiro.** Ele diz as partes, o assunto e às vezes o pai de quem vende.
- Venda de terra diz como o vendedor a ganhou. "Em herança de seu pai, o falecido fulano" prova a filiação, mesmo quando o batismo cala.
- Procure o nome da mulher. Ela tinha de assinar, e quem assina a rogo dela costuma ser da casa.
- Doação: o doado pode ser afilhado ou filho não assumido. Procure o batismo.
- "Baixa" por ordem do juiz ao lado do título indica que houve processo.
- **O índice erra.** Já vimos trocar o sobrenome dos dois lados. Só vale o que está no papel.
- O livro pode ter três números: no índice, na capa e no catálogo. Confirme pela folha e pelo tabelião.
- A folha pode ter dois números, a tinta e a lápis. Não achou? Olhe as vizinhas.
- Cada imagem é um lado da folha. Abra uma no meio, leia o número e calcule.
- **O livro de notas pode ter ata de eleição**, às vezes do município vizinho. O tabelião copiava ali os mesários, os votados e, em algumas, a lista de quem votou. Não achou a pessoa no livro da cidade dela? Folheie também o da cidade ao lado. Exemplo inventado: Bento Jatobá, de uma vila, aparece como mesário num livro da vila vizinha. *Engana:* a ata não diz idade nem pais. Visto em 01/01/2027, em dois livros de [Araci, na Bahia](../fontes/bahia.md#fora-de-salvador). Dica de [felipefjo](https://github.com/felipefjo), na issue [1232](https://github.com/jotage0410/genealogia-brasil/issues/1232).

### Escritura de lugar sem livro: procure dentro dos processos da comarca
Serve quando o distrito não tem nenhum livro de igreja nem de cartório no FamilySearch, no começo do século 20. Quem vendeu terra, recebeu doação ou passou procuração aparece copiado dentro de um processo do fórum da comarca, mesmo sem ser herdeiro. O traslado traz os nomes inteiros, quem é marido de quem, quem é pai de quem e onde cada um mora.

1. Descubra a que comarca o distrito pertencia na época. O próprio papel costuma dizer: "neste districto de ..., comarca de ...".
2. No [texto completo](https://www.familysearch.org/search/full-text) (pede login), com o filtro do estado, ponha o nome antigo do distrito entre aspas e um sobrenome composto da família: `+"Nome do Distrito" +"Sobrenome Composto"`.
3. Teste a grafia antiga do lugar ("Braz" e "Brás") e o nome de santo do distrito, que muda.
4. Abra o processo e leia as páginas vizinhas: o começo da escritura (quem vende e quem compra), o meio (de onde veio a terra) e o fim (testemunhas e quem assinou "a rogo").
5. O painel de transcrição às vezes não muda quando você clica na miniatura. Digite o número da imagem na caixa e aperte Enter.

**Exemplo inventado:** o povoado do Ipê não tem livro no site. A busca `+"Ipê" +"Jatobá Curió"` traz um inventário de outra cidade, catalogado como de 1919. Dentro dele há uma escritura de 1924, lavrada no Ipê, em que Bento Jatobá e a mulher Rosa Curió vendem uma terra "havida por doação de seus pais e sogros Simão Jatobá e Ana Curió". Os quatro agora têm papel, com lugar e ano.

*Testado em 29/12/2026* num distrito da Zona da Mata mineira sem nenhum livro no catálogo: a busca do nome do distrito com um sobrenome composto trouxe três processos. Num deles havia uma escritura de 1924 com o casal, os pais e sogros e os compradores. Outra busca achou uma procuração de 1914 de um distrito vizinho, guardada na mesma comarca.

*Engana:* o processo vem catalogado com o nome e o ano do inventário, não da escritura (a de 1924 estava num inventário "de 1919"). Sobrenomes compostos comuns se repetem em famílias diferentes da mesma comarca. "Pais e sogros" não diz qual dos dois é o filho. A transcrição troca letras de nomes raros: o mesmo nome saiu de três jeitos na mesma escritura. Confira na imagem. Dica de [rafael1717y](https://github.com/rafael1717y), no [PR 255](https://github.com/jotage0410/genealogia-brasil/pull/255).

## Carta de liberdade
É papel de família dos dois lados. Quem assina costuma dizer que é irmã, filho ou viúva do dono e cita o testamento. Guarde com respeito o nome de quem foi libertado: alguém pode estar procurando por essa pessoa.

## Registro de imóveis
Serve quando a família teve casa, sítio ou terreno e o inventário não aparece. A história de quem foi dono pode levar ao herdeiro, ao pai que deixou o bem e ao número do registro anterior. **É opcional:** a certidão é paga. Pergunte o preço antes.

A [Lei 6.015, de 1973](https://www.planalto.gov.br/ccivil_03/leis/l6015compilada.htm), lida em 28/12/2026, diz que:
- ela vale desde 1º de janeiro de 1976 (art. 298). Daí em diante cada imóvel passa a ter uma ficha própria, a **matrícula**, aberta no primeiro registro (arts. 176 e 228);
- o que é de antes está nos livros antigos, como os de **Transcrição**, e continua valendo (art. 295);
- a matrícula traz o nome, o domicílio e a nacionalidade do dono e o número do registro anterior (art. 176);
- **qualquer pessoa pode pedir certidão**, sem dizer o motivo (art. 17).

Passo a passo:
1. Descubra em que cartório de registro de imóveis o lugar era registrado na época. A cidade pode ter mudado (veja [toponímia](19-toponimia-e-desmembramentos.md)).
2. Pergunte o preço e o que precisam para buscar: nome do dono, nome do sítio, rua, ano.
3. Peça a certidão. Achou o registro anterior? Peça esse também, e vá subindo.
4. Leia como o dono ganhou o bem. Herança costuma apontar para um inventário: procure por ele.

**Não sabe o número do registro? Peça a busca pelo nome.** Todo cartório de imóveis tem um livro em ordem alfabética, o **Indicador Pessoal**, com o nome de quem comprou, vendeu ou herdou (Lei 6.015, art. 180). Ele aponta o número da transcrição.

1. Ligue ou escreva ao cartório. Peça "busca no **indicador pessoal**, nos livros de **transcrições**", com o nome, as grafias e os anos. Exemplo inventado: Bento Curió, também Bento Corió, de 1921 a 1950.
2. Diga quem você é e para que quer: pesquisa da história da família. Na busca pelo nome o cartório tem de perguntar as duas coisas ([Provimento 149 do CNJ](https://atos.cnj.jus.br/atos/detalhar/5243), art. 126). Quando você já sabe o número do registro, basta se identificar (art. 123).
3. Pergunte o preço antes, e se é por nome.

*Engana* o site: a busca on-line do [RI Digital](https://ridigital.org.br/CE/DefaultCE.aspx) é só por CPF e só mostra registro de 1976 em diante. A própria página avisa que as transcrições "não serão objeto de busca". Zero ali não diz nada sobre os bisavós.

Preço em São Paulo, em 2026: R$ 7,53 pela informação sem certidão e R$ 75,60 pela certidão, mais o imposto da cidade ([tabela por estado](https://ridigital.org.br/ConsultaTaxas/EmolumentosEstado.aspx), vista em 27/12/2026). Peça primeiro só a informação, com o número e a data. A certidão vem depois, se valer.

Testado em parte: em dezembro de 2026 pedimos essa busca por e-mail a três cartórios paulistas. Até 29/12 um tinha respondido, e o pedido dele se faz pelo RI Digital ou no balcão. Ainda não há achado para contar. Dica de [viniciusdsandrade](https://github.com/viniciusdsandrade), no [PR 318](https://github.com/jotage0410/genealogia-brasil/pull/318).

Exemplo inventado: a certidão da casa de Rita Curió aponta um registro anterior, de 1949, em nome de Bento Curió, e diz que ela o recebeu por herança. O próximo passo é o inventário de Bento.

*Engana* porque terra sem papel, posse e venda "de boca" não aparecem. O dono de hoje pode estar vivo: esse dado não se guarda nem se pesquisa.

**Não testei** um pedido em cartório. Só li a lei. Quem pedir, conte quanto custou, quanto demorou e o que veio. Dica de [virgiliojr94](https://github.com/virgiliojr94), no [PR 111](https://github.com/jotage0410/genealogia-brasil/pull/111).

## Terras
- **Registro paroquial de terras** (a partir de 1854, [Decreto 1.318](https://www.planalto.gov.br/ccivil_03/decreto/historicos/dim/dim1318.htm)): o dono declarava ao vigário o nome da terra e os vizinhos. Costuma estar no arquivo público ou no instituto de terras do estado.
- **Sesmaria**: arquivo do estado, Arquivo Nacional e Projeto Resgate.
- **Recenseamento de 1920**: lista de donos de estabelecimentos rurais por município, com o nome do sítio.

### Divisão de fazenda: de quem cada dono é filho
Quando a fazenda tinha muitos donos, um deles podia pedir ao juiz a divisão. O processo chama todos, casa por casa, e muitas vezes escreve "fulano e sua mulher, e os filhos destes". Serve quando faltam o batismo e o inventário.

1. No [texto completo](https://www.familysearch.org/pt/search/full-text), escreva o nome do parente entre aspas e, no lugar, a cidade que era sede da comarca.
2. Abra os grupos com "partilha e petição" ou "Property Partition Records" no título.
3. Volte ao começo do processo. Leia a **petição inicial**, o **mandado** e as **procurações**: é ali que estão os donos, com mulher e filhos.
4. Compare a petição com o mandado. Um repete o outro, e completa o que está rasgado.
5. Leia as escrituras juntadas. Elas dizem de quem veio cada pedaço, como "herança de nossa mãe e sogra", e citam gente que já tinha morrido.

Exemplo inventado: não há batismo de Bento Jatobá. Na divisão da Fazenda Boa Vista, a petição diz "Pedro Jatobá e sua mulher, seus filhos Bento e Joaquim". Uma escritura do mesmo processo conta que uma filha vendeu ao pai "a herança de nossa mãe", e dá o nome dela.

*Engana* a mulher citada, que pode ser a segunda, e não a mãe dos filhos. Só aparece quem tinha parte na terra: filho que falta ali pode ser filho assim mesmo. A transcrição erra sobrenome, então confira na imagem.

Testado em 30/12/2026 em um processo só, do século 19, da Zona da Mata de Minas: a petição e o mandado, lidos na imagem, deram o pai de vários irmãos. As escrituras, lidas na transcrição, deram o nome da primeira mulher. Dica de [nicolasbicalho](https://github.com/nicolasbicalho), na issue [783](https://github.com/jotage0410/genealogia-brasil/issues/783).

**O edital também saía no jornal.** Ele chamava os donos ausentes e pode dar os pais de uma mulher casada. Quem inscrevia a terra no Registro Torrens, de 1890 em diante, dava os nomes dos vizinhos e dos moradores. [Como achar no jornal de Minas](../fontes/minas-gerais.md#jornal-minas-gerais-os-editais-de-terra-com-herdeiros-vizinhos-e-moradores). Em outros estados, não testamos: tente o diário oficial de lá.

### Como o dono adquiriu a terra
Registro de terras não é só nome de sítio. A frase "havida por..." muitas vezes diz o parentesco: "herança de seu falecido pai", "meação por morte do marido", "por cabeça de sua mulher, no inventário do sogro".

1. Ache o sítio ou o sobrenome.
2. Leia **todas** as declarações do mesmo sítio, não só a do seu parente. Os herdeiros podem declarar em folhas e dias diferentes.
3. Monte a família: quem herdou de quem, quem é a viúva, quem é genro.
4. Há inventário citado? Vá atrás dele.

Exemplo inventado: no sítio Lagoa, Rita Curió declara "herança de meu falecido pai Bento Jatobá". Caio Sabiá declara "por cabeça de minha mulher Ana, no inventário de Bento Jatobá". Rita e Ana são filhas de Bento, ele já tinha morrido e existe um inventário.

Testado em 28/12/2026 no Piauí: no registro estadual de terras de um município (1898 e 1899), lido na imagem, as declarações de um mesmo sítio mostraram os filhos de um mesmo pai, a viúva e o inventário. No registro paroquial de 1854 a 1858, duas declarações diziam quem eram os avós.

Engana: "compra" não diz parentesco, mesmo quando é entre parentes. Índice e relatório digitado podem trocar compra por herança: confira na imagem. Quem não registrou a terra não aparece. Dica de [virgiliojr94](https://github.com/virgiliojr94), no [PR 189](https://github.com/jotage0410/genealogia-brasil/pull/189).

**Meação de viúvo dá o nome de quem morreu.** Nos livros do Piauí, o viúvo pode declarar a meação "no inventário por falecimento de sua mulher", com o nome dela. Depois procure, no mesmo livro e no mesmo ano, quem declara "legítima materna" nas terras de mesmo nome: são candidatos a filhos. Netos aparecem como "herança da avó materna". Exemplo inventado: Bento Jatobá declara meação pela morte de Rita; três pessoas declaram legítima materna do mesmo ano na lagoa Curió. Testado em 29/12/2026, em um município: a meação deu o nome da falecida e apareceram vários herdeiros. *Engana* porque mesma terra e mesmo ano não provam o mesmo inventário, e já vi relatório digitado pôr "meação" onde o livro diz "compra". Dica de [virgiliojr94](https://github.com/virgiliojr94), no [PR 628](https://github.com/jotage0410/genealogia-brasil/pull/628).

## Morte por acidente ou violência: os papéis além do óbito
Serve quando a família conta que alguém morreu afogado, soterrado, numa briga ou de repente. O óbito costuma dar só a causa médica. O lugar, o que a pessoa fazia e quem estava junto ficam em outros papéis.

1. **Leia o óbito na imagem.** Veja a causa, o lugar, quem declarou e quem atestou. A causa pode ser a consequência: uma infecção dias depois, e não o acidente. Atestado de polícia ou de legista, no lugar do médico da família, sugere que houve apuração.
2. **Procure no jornal.** O da cidade e o da capital, nos dez dias seguintes **ao acidente**, que pode ser antes da morte. Busque o nome inteiro, o abreviado, o lugar e a palavra do caso: "desastre", "afogado", "sinistro". Veja [buscar em jornal](09-jornais.md#buscar-em-jornal).
3. **Pergunte pelo processo.** Com nome, data e cidade, peça inquérito, exame de corpo de delito ou processo-crime daquele ano. O nome no índice pode ser o do **acusado**, e não o de quem morreu.

**Onde perguntar.** Muda por estado, e às vezes o processo saiu do fórum há décadas:

| Lugar | O que se sabe |
|---|---|
| Fórum da comarca | é o primeiro lugar. A comarca da época pode ser outra cidade: veja [desmembramentos](19-toponimia-e-desmembramentos.md) |
| Rio Grande do Sul | O [guia do Arquivo Público](https://admin.apers.rs.gov.br/upload/arquivos/202003/17111649-guia-de-solicitacao-de-documentos.pdf) ensina a pedir. O processo criminal fica nas varas "cível e crime", e não nas de família |
| São Paulo | O [Arquivo Histórico do Tribunal](https://www.tjsp.jus.br/PrimeiraInstancia/GestaoDocumental/ProcessosHistoricos2) tem mais de 40 mil processos. Para pesquisa de família, a página manda pedir na unidade onde o processo correu |
| Outros estados | O arquivo público e o arquivo do tribunal, nos [guias por estado](../fontes/estados.md). Pergunte pelos dois fundos: o da **polícia** e o da **justiça** |

As duas páginas foram lidas em 30/12/2026.

Exemplo inventado: a família diz que Bento Jatobá morreu soterrado num poço em 1925. O óbito diz "tétano, no hospital". As duas coisas cabem juntas: o acidente foi dias antes. O jornal daquela semana e o inquérito diriam onde foi.

*Engana* porque o jornal mal lido pela máquina dá zero falso, e muito acidente de roça nunca virou inquérito. O processo conta versões: o que uma testemunha disse não é fato provado. É papel duro de ler. Se a morte é recente, ou há parente próximo vivo, converse com a família antes de procurar e antes de contar.

Os passos 1 e 2 foram testados em 28 e 29/12/2026, num caso do Paraná: o óbito trouxe uma causa diferente da história, mas que cabia nela, e o jornal deu zero pelo nome inteiro. **O passo 3 não foi testado.** Ideia de [almeidafb](https://github.com/almeidafb), na [issue 677](https://github.com/jotage0410/genealogia-brasil/issues/677).

## Padre na família
Para se ordenar, o padre provava renda. Quase sempre há uma escritura em que um tio ou o pai dá terra a ele, e um processo em que a Igreja investigou pais e avós. Procure também entre sobrinhos e primos.
