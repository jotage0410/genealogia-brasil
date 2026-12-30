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

**Era rico?** Compare com os outros inventários do mesmo livro. A parte de cada filho, vezes o número de filhos, vezes dois, dá perto do total do casal.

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

### O casamento copiado dentro do inventário do sogro
Serve para achar os pais de um genro, de uma nora ou de um neto quando o livro de casamento não abre. O marido que pedia a herança da mulher juntava a certidão do casamento.

1. No [texto completo](https://www.familysearch.org/pt/search/full-text), busque o nome do **sogro** ou do **avô** entre aspas, com `+` na frente, e ponha o sobrenome no campo próprio.
2. No inventário, ache a petição do marido de uma herdeira. Ela costuma falar em "certidão junta".
3. Vire até umas dez páginas: a certidão copiada traz idade, terra e pais dos noivos.
4. Leia o "título de herdeiros", com filhos e netos. Veja também cobrança contra os herdeiros, que repete a lista.

Exemplo inventado: Bento Jatobá casou com Rita Curió, órfã de mãe, e pede a parte dela na herança do avô. Poucas páginas depois está o casamento, com os pais dos dois.

*Engana* porque a transcrição troca letras e datas, e o título traz um ano só. "Inclua o sobrenome" não é zero: tente com menos palavras. Testado em 29/12/2026, em Minas: a certidão estava em dois inventários, e um casamento que o índice dizia de 1900 era de 1907. Dica de [gustoleao](https://github.com/gustoleao), na issue [627](https://github.com/jotage0410/genealogia-brasil/issues/627).

### O tio que morreu solteiro
Sem filhos e sem pais vivos, os herdeiros costumam ser os irmãos e os **sobrinhos**. O inventário lista cada um, diz de quem é filho e às vezes dá a idade, o lugar onde mora e com quem casou. Serve quando o registro do seu antepassado não diz os pais.

1. Procure no [texto completo](03-familysearch-buscar.md#as-quatro-buscas) o nome dos irmãos do pai ou da mãe, e não só o do antepassado.
2. Achou o inventário? Vá à lista de herdeiros.
3. Leia as certidões do oficial de justiça: elas dizem para onde foi quem já não morava na cidade.
4. Siga até a última folha. Partilha, leilão e briga entre herdeiros vêm depois da lista.

Exemplo inventado: Quirino Jatobá morreu solteiro. O inventário lista cinco sobrinhos, e uma delas é Rita, "filha do finado Simão Jatobá". Nenhum registro civil dela trazia o pai.

*Engana* porque o título e o ano no catálogo podem estar errados: uma divisão de terras de 1900 estava guardada como habilitação de casamento de 1881 a 1899. Testado em 27/12/2026, num inventário de 1913 do interior de Minas. Dica de [rodrigoleonessa](https://github.com/rodrigoleonessa), no [PR 64](https://github.com/jotage0410/genealogia-brasil/pull/64).

## Portugal e Angola, o que veio junto com a herança

Se a família tinha vínculos com Portugal, vale procurar um **processo de imposto sucessório** em Lisboa, mesmo que a morte tenha ocorrido em Angola. Para provar quem herdava, a família podia juntar traslados, cópias de assentos feitas a partir dos livros.

1. No [catálogo das Finanças](https://badigital.sgmf.pt/tree.jsp), procure o nome de quem morreu. Na árvore do arquivo, procure também a Direcção-Geral dos Impostos, o serviço de finanças de Lisboa e a série **Imposto Sucessório**. Anote o código de referência completo.
2. Confira no resumo onde a pessoa morreu. A repartição de Lisboa identifica quem cuidou do imposto. A data do processo pode ser posterior ao óbito.
3. Leia os anexos até o fim. Em cada traslado, separe a data do ato da data da cópia. Procure a freguesia, os pais, os avós e as notas à margem. Guarde a referência do livro citado.

Exemplo inventado. Bento Jatobá morreu em Angola. No processo de Lisboa, a cópia do batismo da filha Rita indica a freguesia da mãe. É por essa freguesia que começa a busca do casamento dos pais.

Em pesquisa do século XX, encontramos traslados de Angola num processo de Lisboa 3. A [notícia do arquivo de 2015](https://publicacoes.sgmf.gov.pt/Arquivo/Newsletters/Newsletter_37_Jul-Set_15.htm) registra a digitalização de Lisboa 9A e Lisboa 13. A cobertura varia por serviço. Em 27/12/2026 o catálogo não respondeu ao novo teste. Se só achar a descrição, confira os [serviços e preços do arquivo](https://www.sgmf.gov.pt/conhecer-o-arquivo/) antes de pedir cópias. Dica de [carloshbcabral](https://github.com/carloshbcabral), no [PR 39](https://github.com/jotage0410/genealogia-brasil/pull/39).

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

## Padre na família
Para se ordenar, o padre provava renda. Quase sempre há uma escritura em que um tio ou o pai dá terra a ele, e um processo em que a Igreja investigou pais e avós. Procure também entre sobrinhos e primos.
