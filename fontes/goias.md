# Goiás

Quem testou e quando: [heitordelima](https://github.com/heitordelima), na [issue 197](https://github.com/jotage0410/genealogia-brasil/issues/197), em 28/12/2026. Guia curto: jornais, donos de terra de 1920, inventários, os cartórios de Anápolis e onde estão os livros de igreja de Pirenópolis e Corumbá. O quadro dos livros de Pirenópolis e Corumbá, os papéis de Lisboa e as sesmarias são de [JvChaveiro](https://github.com/JvChaveiro), no [PR 445](https://github.com/jotage0410/genealogia-brasil/pull/445).

## Pela internet

| Fonte | O que tem e que anos cobre | Como usar | Controle |
|---|---|---|---|
| [Hemeroteca do IHGG](https://hemeroteca.ihgg.org), Instituto Histórico e Geográfico de Goiás | Jornais que não estão na Biblioteca Nacional, como *O Anápolis* (1938 a 1950) e o *Correio Oficial*. São 119 títulos, de 31 cidades | Grátis, sem login. Escolha a cidade ou o jornal e abra o PDF por ano | abriu em 28 e 29/12/2026. *Engana:* a busca falha em página manchada; folheie os editais. [Como buscar](#jornais-do-ihgg-a-busca-perde-nomes) |
| [Recenseamento de 1920, donos de terra de Goiás](https://archive.org/details/recenseamento1920go), no Internet Archive | Nome do dono e da propriedade, por município. Anápolis aparece como "Annapolis", com 670 propriedades | Grátis, sem login. Use a lupa do livro com o município ou o sobrenome | abriu em 28/12/2026. Só mostra quem era dono naquele ano, sem pais nem idade. [Como achar a página](#recenseamento-de-1920-do-nome-à-página) |
| [Acervo do Tribunal de Justiça de Goiás](https://atom.tjgo.jus.br) | Fichas de processos e inventários | Grátis. Busque o sobrenome ou a comarca | às vezes sai do ar: deu erro 502 em 28/12/2026 e em 01/01/2027, e abriu em 29 e 31/12/2026. Testado com [Luziânia](#luziânia-inventários-de-1824-a-1932-em-pdf) |
| FamilySearch, registro civil de Goiás | Livros de cartório | Conta grátis. Folheie pelo lugar ou busque por nome | falta testar |

## Jornais do IHGG: a busca perde nomes
Serve para não tomar um zero da [Hemeroteca](https://hemeroteca.ihgg.org) como prova de que a pessoa não saiu no jornal.

1. Escreva o nome na caixa "Pesquisar em todo o Acervo", **com acento e depois sem**. Os resultados são outros: em 29/12/2026, "Anápolis" trouxe 703 edições, e "Anapolis", 127.
2. Voltou zero e você sabe a data? Escolha o jornal, abra o PDF da edição daquele dia e procure o sobrenome dentro dele, com Ctrl+F.
3. Não achou no PDF? Folheie: o texto automático erra letra.

Exemplo inventado: Bento Jatobá morreu em maio de 1933. A busca por "Jatobá" não traz nada. Abra as edições de maio e junho e procure dentro de cada uma.

*Engana* porque a busca pula nomes que estão no texto. Testado em 29/12/2026: numa edição de 1933, um sobrenome aparecia quatro vezes no texto do PDF, e a busca não mostrou essa edição.

**Vai montar o endereço da busca à mão, ou pedir ao Claude?** O site usa a codificação antiga, Latin-1: "á" é `%E1`, não `%C3%A1`. Com `termo=An%C3%A1polis`, o resultado foi zero falso. Dica de [JvChaveiro](https://github.com/JvChaveiro), no [PR 446](https://github.com/jotage0410/genealogia-brasil/pull/446).

## Recenseamento de 1920: do nome à página
Serve para procurar um sobrenome no estado todo de uma vez e depois ver a página.

1. Abra o [texto do volume de Goiás](https://archive.org/stream/recenseamento1920go/Gois_djvu.txt) e procure o sobrenome com Ctrl+F. Teste a grafia antiga.
2. Achou? Veja o número da página impressa mais perto no texto.
3. Abra a página pelo número impresso, no fim do endereço do livro: `https://archive.org/details/recenseamento1920go/page/19` abre a página 19. Se o endereço tiver um "n" antes do número, a conta muda: a imagem `n17` é a página 19, sempre dois a menos.
4. Leia o nome na imagem, porque o texto automático erra.

Exemplo inventado: "Jatobá, Bento" está no texto perto da página 100. Abra `/page/100`.

*Engana* porque o número da página pode ter saído errado no texto. Olhe também as páginas vizinhas. Testado em 29/12/2026: a conta do "n" bateu nas páginas 17, 19, 29, 31 e 138, e o endereço com o número impresso abriu a 138. Dica de [JvChaveiro](https://github.com/JvChaveiro), no [PR 446](https://github.com/jotage0410/genealogia-brasil/pull/446).

## Desde que ano cada cartório tem registro
Serve para não pedir a um cartório que ainda não existia, e para escolher o próximo quando o primeiro não acha.

A [lista de vacância do Tribunal de Justiça](https://www.tjgo.jus.br/files/2026/07%20-%20Julho/Lista_Vacancia.pdf), de julho de 2026, traz a data de criação, ou do primeiro ato, de cartórios das cidades e dos distritos de Goiás. São 56 páginas, grátis e sem login.

1. Abra o PDF e procure a cidade ou o distrito com Ctrl+F. O distrito aparece como "Distrito Judiciário de...", ao lado da comarca.
2. Na coluna **Unidade**, fique com a linha que diz "Registro Civil das Pessoas Naturais". As de imóveis, notas e pessoas jurídicas não servem.
3. Leia a **Data de criação**, não a "Data da Vacância", que é quando o cargo ficou vago. O mesmo cartório pode aparecer em várias páginas.
4. O nascimento, casamento ou óbito é de antes? Pergunte no cartório da cidade de onde aquele lugar saiu. Para saber qual é, veja o histórico do município no [IBGE](https://cidades.ibge.gov.br).

Exemplo inventado: Bento Jatobá morreu em 1909 no distrito do Cedro. Na lista, o registro civil do Cedro começa em 1912. O óbito se pede na sede do município.

*Engana* de quatro jeitos:
- **Um cartório com várias funções tem uma data só**, que pode ser a das notas ou dos imóveis. Em São Domingos ela é de 1854, antes de haver [registro civil no país](../metodos/07-certidoes.md).
- **Data tarde não prova que não havia registro antes.** Ipameri é município desde 1858, e a linha só do registro civil é de 1919. Pergunte ao cartório quem ficou com os livros anteriores.
- **Data cedo pode ser de outro lugar.** A 2ª Circunscrição de Goiânia aparece com 1877, e a cidade só virou município em 1935.
- A lista não diz se algum livro se perdeu. E o texto copiado do PDF mistura as linhas: confira na página.

Testado em 30/12/2026, lendo a página do PDF: Rio Verde, 29/04/1875; Catalão, 01/01/1877; Formosa, 30/11/1878; Posse, 18/01/1889; Mineiros, 14/09/1899; Porangatu, 02/01/1907. Não fizemos pedido a esses cartórios.

## Anápolis: em qual cartório pedir
A 1ª Zona do registro civil começou em [01/10/1883](https://www.tjgo.jus.br/files/2026/07%20-%20Julho/Lista_Vacancia.pdf). A 2ª, segundo a issue, abriu em 07/05/1974. Então quem nasceu, casou ou morreu na sede **antes de maio de 1974** está na 1ª Zona.

Exemplo inventado: Rita Curió nasceu em Anápolis em 1958, e os filhos dela, nos anos 1980, estão na 2ª Zona. O nascimento de Rita, com os quatro avós, se pede na 1ª.

## Luziânia: um cartório só, e o nome antigo
Na [lista do Tribunal](https://www.tjgo.jus.br/files/2026/07%20-%20Julho/Lista_Vacancia.pdf) de julho de 2026, Luziânia tem um só registro civil, com o primeiro ato em 10/05/1887. O pedido se faz no [site do cartório](https://www.cartorioluziania.com.br), em Formulário de Certidão, e é pago.

Até 31/12/1943 a cidade se chamava **Santa Luzia** ([ficha do IBGE](https://biblioteca.ibge.gov.br/visualizacao/dtb/goias/luziania.pdf)). Exemplo inventado: Rita Curió morreu em Luziânia em 1985, e o pai dela nasceu ali em 1920. O nascimento dele pode estar no índice como Santa Luzia.

*Engana* porque quem mora perto do Distrito Federal pode ter morrido em hospital de lá, e o óbito fica lá. Há outras cidades chamadas Santa Luzia. Visto em 29/12/2026, sem fazer pedido. Dica de [MagnusIIIBR](https://github.com/MagnusIIIBR), na issue [342](https://github.com/jotage0410/genealogia-brasil/issues/342).

**Livro das famílias antigas.** Gelmires Reis publicou em 1929 uma genealogia das famílias de Santa Luzia. Procure o livro em biblioteca pelo autor. Exemplo inventado: o livro traz os filhos de Bento Curió. *Engana* porque livro não é registro: serve de pista.

### Luziânia: inventários de 1824 a 1932, em PDF
Serve para achar filhos, netos e genros na lista de herdeiros, antes do registro civil. Os processos de Santa Luzia, hoje Luziânia, estão no [arquivo histórico do Tribunal de Justiça](https://atom.tjgo.jus.br), grátis e sem conta.

1. Escreva "Luziânia" na busca e abra um processo. Quase todos se chamam "Inventário de" e o nome do morto.
2. Abra o PDF da ficha. A lista se chama "título de herdeiros" e fica quase sempre nas 16 primeiras páginas.
3. Anote nome, idade, estado civil e com quem cada filha casou.
4. Não sabe o nome do morto? Abra os processos dos anos em que o avô da pessoa pode ter morrido e leia só essa lista.

Exemplo inventado: o inventário de Bento Jatobá, de 1860, dá os filhos Ana, José e Rita, com as idades, e diz que Rita era casada com Simão Curió.

*Engana* porque a busca só acha o nome do morto: herdeiro, testemunha e tabelião não aparecem nela. Alguns processos não têm PDF, e nos grandes há herdeiros fora das primeiras páginas. Testado em 31/12/2026, com mais de 40 processos abertos. No mesmo dia, Corumbá tinha três, e não achei nenhum de Bonfim, Pirenópolis ou Planaltina.

## Goiânia: em qual cartório pedir, pelo ano
Serve para não pedir certidão a um cartório que ainda não existia. As datas são as da [lista do Tribunal](https://www.tjgo.jus.br/files/2026/07%20-%20Julho/Lista_Vacancia.pdf) de julho de 2026.

| Registro civil | Data de criação |
|---|---|
| [2ª Circunscrição](https://cartorioantoniodoprado.com.br), de Campinas | 03/02/1877 |
| [1ª Circunscrição](https://cartoriosilvagoiania.com.br) | 20/12/1935 |
| 4ª Circunscrição | 21/11/1968 |
| 3ª Circunscrição | 22/05/1970 |
| 5º ao 12º | criados por lei em 26/11/2024, ainda à espera de instalação |

A 2ª é mais velha que a cidade porque Goiânia foi feita em terras do antigo município de Campinas, hoje bairro ([ficha do IBGE](https://biblioteca.ibge.gov.br/visualizacao/dtb/goias/goiania.pdf)).

1. Até 1935: pergunte na 2ª.
2. De 1936 a novembro de 1968: na 1ª e na 2ª.
3. Depois: some a 4ª e, de maio de 1970 em diante, a 3ª.

Exemplo inventado: Bento Jatobá nasceu em Goiânia em 1950. Pergunte na 1ª e na 2ª. A 3ª e a 4ª ainda não existiam.

*Engana* porque nascimento registrado com anos de atraso pode estar em cartório mais novo, e os distritos têm cartório próprio. Não achamos a divisa das circunscrições em cada época. Datas lidas na página do PDF em 30/12/2026. O site da 1ª diz que o primeiro nascimento de lá é de 10/01/1936. Nenhum pedido foi feito.

## Goiânia: o índice de sepultamentos traz o nome da mãe
Serve para separar pessoas de mesmo nome e ganhar uma geração antes de pagar certidão. A [consulta da prefeitura](https://www10.goiania.go.gov.br/sisobweb/) cobre os cemitérios públicos da cidade e mostra nome, mãe, nascimento, óbito e cemitério. Grátis, sem login.

1. Em **Nome Inumado**, comece pelo **primeiro nome**. A busca só casa o começo do que está escrito.
2. **Nome da Mãe** e **Cemitério** são opcionais. Só com a mãe, o site exige o cemitério. **Deixe o cemitério em branco** quando a morte foi até 2016: o motivo está logo abaixo.
3. Clique em **Pesquisar** e espere alguns segundos. Passou de 50? O site pede para melhorar a pesquisa: escreva mais um pedaço do nome.
4. Abra a ficha. Ela pode trazer também o pai, a data do sepultamento e o número da sepultura.
5. Compare rua, quadra e número de quem tem os mesmos pais: sepultura repetida costuma ser o túmulo da família.

Exemplo inventado: a família lembra que Bento Jatobá morreu em Goiânia nos anos 1980. A busca por "BENTO JATOBA" traz dois homens. Um é filho de Rita Curió, e a data serve.

*Engana* de quatro jeitos:
- **Sobrenome sozinho dá zero**, mesmo com a pessoa no índice.
- **O campo da mãe falha em registro antigo.** Use para conferir, e não para dizer que a pessoa não está lá.
- Linha antiga pode vir sem mãe e com nascimento 00/00/0000. A grafia também erra: tente outras formas do primeiro nome.
- Cemitério particular e outra cidade não aparecem.

Testado em 29/12/2026: um primeiro nome comum passou de 50 linhas; um sobrenome comum só trouxe quem tem essa palavra no começo do nome; e um registro que já conhecíamos, com a mãe preenchida, não voltou na busca pela mãe.

**Escolher o cemitério esconde quem morreu até 2016.** O site junta duas bases, e a última coluna da tabela, sem título, diz qual: **1** é a nova, de 2017 em diante; **2** é a antiga. Com um cemitério escolhido, só a nova responde. Como a busca só pela mãe obriga a escolher cemitério, ela não acha morte antiga.
1. Escreva o nome da pessoa e deixe o cemitério em branco.
2. Leia a coluna da mãe na própria tabela. Ela costuma vir preenchida do fim dos anos 1990 em diante.
3. Use a busca pela mãe só para óbitos de 2017 em diante, nos sete cemitérios, um por um.
4. Veja também o cemitério "Interior": é quem foi sepultado em outra cidade.

**O registro antigo não traz a mãe, mas traz o que falta para pedir a certidão.** Abra a ficha: ela tem a data do sepultamento, o **cartório** ("2.ZONA", "3.ZONA", ou o nome da cidade, quando é de fora) e a **sepultura**. Dois irmãos sepultados com mais de vinte anos de diferença estavam na mesma quadra e no mesmo número: é o túmulo da família.

Exemplo inventado: "BENTO JATOBA", de 1979, vem sem mãe, com "2.ZONA" e sepultura 1500. Uma irmã, de 2003, tem pai e mãe escritos e a mesma sepultura. Agora dá para pedir o óbito de Bento à 2ª Zona.

*Engana* porque a busca que dá zero **não limpa a tela**: a tabela anterior continua ali e parece a resposta. Sepultura igual é pista forte, e não prova. A base antiga tem buracos: uma pessoa com lápide dos anos 1970 não está nela. Testado em 01 e 02/01/2027: o mesmo nome deu zero com o cemitério escolhido e veio com ele em branco. Dica de [rckmath](https://github.com/rckmath).

**Os livros estão no FamilySearch, mas fechados.** O catálogo tem as folhas de sepultamento dos cemitérios municipais, [de 1958 a 2016](https://www.familysearch.org/pt/search/catalog/olib:4114720), e as do Cemitério Santana, [de 1994 a 2015](https://www.familysearch.org/pt/search/catalog/olib:2813277). Ache o dia na consulta da prefeitura e anote o filme daquele período: ajuda no pedido à prefeitura. Testado em 29/12/2026, com conta: os quatro filmes que tentamos, de 1962, 1995 e 2003, tinham cadeado. Não sabemos se abrem num Centro FamilySearch.

## Nova Veneza: foi Goianás, e era de Anápolis
Serve para quem procura família italiana de Goiás e não acha nada em "Nova Veneza". Pela [ficha do IBGE](https://biblioteca.ibge.gov.br/visualizacao/dtb/goias/novaveneza.pdf), o lugar foi distrito de Anápolis desde 1927, chamou-se **Goianás de 31/12/1943 a 14/11/1958** e só então virou município, de novo como Nova Veneza.

1. Veja o ano do papel. De 1943 a 1958, procure também "Goianás" e "Goianaz".
2. Para ato até 1958, busque também em [Anápolis](#anápolis-em-qual-cartório-pedir), que era a sede.
3. O distrito pode ter tido cartório próprio: antes de pagar, pergunte ao de Nova Veneza desde que ano ele tem livros.

Exemplo inventado: a família diz que Rita Curió nasceu em Nova Veneza em 1950. O papel pode dizer "Goianás, município de Anápolis".

*Engana* porque há outra Nova Veneza, em Santa Catarina, também italiana e mais conhecida. Confira o estado. Lemos a ficha do IBGE em 29 e 31/12/2026; não fizemos pedido a cartório.

## Pirenópolis e Corumbá: onde estão os livros de igreja
Serve para saber a quem pedir. Em 28/12/2026, a busca por lugar em Imagens do FamilySearch deu zero livros para Pirenópolis, Meia Ponte e Corumbá de Goiás. **Pirenópolis se chamava Meia Ponte.**

**Não vimos nenhum destes livros.** A tabela diz onde os estudos que os usaram contam que eles estão. Estudos lidos em 28 e 29/12/2026.

| Livro | Onde está, segundo o estudo |
|---|---|
| Óbitos, Meia Ponte, 1760 a 1776 | IPEHBC, em Goiânia ([artigo de 2007](https://cajapio.ufma.br/index.php/rbrascaribe/article/download/2427/472/7637), nota 29). A nota 2 fala de um livro com Corumbá, Jaraguá, Lavrinhas e Santana do Rio do Peixe, sem deixar claro se é este |
| Batismos, Meia Ponte, 1765 a 1774 | Paróquia Nossa Senhora do Rosário, em Pirenópolis ([artigo de 2019](https://www.snh2019.anpuh.org/resources/anais/8/1563889484_ARQUIVO_AVIDAEMMEIAPONTEDOSECULOXIXcorrigido.pdf)) |
| Batismos, Meia Ponte, 1819 a 1868 | **As fontes divergem.** Arquivo Geral da Diocese de Goiás ([artigo de 2022](https://anpuhgoias.com.br/periodicos/index.php/caliandra/article/view/117)) ou IPEHBC ([dissertação da UFG](https://repositorio.bc.ufg.br/tede/items/5568db5f-d5b2-486f-9e6e-2ecde3360e51), da mesma autora, que em um quadro ainda cita a Diocese). Pergunte nos dois |
| Casamentos, Meia Ponte, 1835 a 1852 | Paróquia Nossa Senhora do Rosário, em Pirenópolis (o mesmo artigo de 2019). Ele avisa que há falhas de 1810 a 1835 e que falta 1839 |
| Óbitos, Corumbá, livro 3, 1847 a 1867 | **As fontes divergem.** Santuário de Santa Luzia ([dissertação de 2020](https://files.cercomp.ufg.br/weby/up/570/o/%28ARQUIVO-COMPRIMIDO%29dissertac_a_o-Amanda_Moreira_de_Amorim.pdf)) ou Arquivo Histórico Estadual ([artigo da mesma autora](https://revistas.uminho.pt/index.php/diacritica/article/download/5164/5713/24886)). O laboratório LALEFIL, em Catalão, tem cópia digital |

O IPEHBC é o Instituto de Pesquisas e Estudos Históricos do Brasil Central, da PUC Goiás. O telefone está na [lista da universidade](https://www.pucgoias.edu.br/atendimento/telefones-da-universidade/), com a sigla IPHBC.

1. Ache na tabela o livro que cobre o ano. É de Corumbá, no século 18? Peça também os livros de Meia Ponte.
2. Escreva ou ligue para o lugar indicado. Dê nome, data, lugar e as grafias possíveis, e pergunte se o livro está mesmo lá.
3. Disseram que não? Tente o outro lugar da linha.

Exemplo inventado: Rita Curió foi batizada em Meia Ponte em 1840. O livro é o de 1819 a 1868: pergunte na Diocese de Goiás e no IPEHBC.

*Engana* o zero nos estudos: os que usaram os batismos de 1819 a 1868 e os óbitos de Corumbá tratam de pessoas escravizadas e libertas. Dos 658 óbitos do livro de Corumbá, a dissertação só estuda 83. Quem era livre pode estar no livro e não estar no texto.

**Inventários.** Um estudo dos [anais da ANPUH de 1977](https://anpuh.org.br/uploads/anais-simposios/pdf/2018-12/1545757827_5d11c7ebf6c6db5f3ee571e2eb16d192.pdf) conta 386 inventários, em 31 maços, no Cartório de Órfãos de Pirenópolis. Só lemos o resumo que o buscador mostra, porque o PDF não abriu para nós. O estudo é antigo: pergunte ao cartório se os maços ainda estão lá.

Para Corumbá, o arquivo histórico do Tribunal de Justiça tem a série [Comarca de Corumbá de Goiás](https://atom.tjgo.jus.br/index.php/comarca-de-corumb-de-goi-s), de 1739 a 1937, com inventários, testamentos e partilhas. Quem guarda é o Centro de Memória e Cultura do Poder Judiciário. Em 29/12/2026 só três processos dela estavam no catálogo da internet: não achar o nome ali não quer dizer que o processo não existe. Pergunte ao Centro de Memória. Não achamos série de Pirenópolis. O site às vezes sai do ar; tente de novo mais tarde.

## Sul de Goiás: de que cidade de Minas a família pode ter vindo
Serve quando a família para no sul de Goiás no século 19, ou por volta de 1900, e ninguém sabe em que cidade de Minas continuar.

Hamilton Afonso de Oliveira juntou inventários, testamentos, processos e casamentos e viu de onde eram os primeiros moradores, de 1800 a 1850. A lista de cidades está na página 168 de [*A marcha das migrações: a ocupação e colonização da região sul de Goiás*](https://revistas.ufg.br/historia/article/view/5421) (História Revista, UFG, v. 13, n. 1, 2008, p. 157 a 176). Entre elas: **Sacramento, Piumhi, Araxá, Formiga, Passos, Campanha, Varginha, Pitangui e São João del-Rei**.

1. Abra o artigo e baixe o PDF, grátis e sem login. Vá à página 168.
2. Comece pelas cidades da lista que ficam mais perto da divisa. Veja quais têm livro de igreja aberto no FamilySearch.
3. Procure ali o **casamento dos pais**, e não o batismo do filho: o casal pode ter casado em Minas e batizado em Goiás.
4. Achou o sobrenome? Compare cônjuge, padrinhos e data antes de ligar.

Exemplo inventado: Bento Jatobá nasceu por volta de 1890 em Morrinhos, e o óbito dá os pais, Elpidio Jatobá e Rita Curió. Nada em Goiás. O casamento dos dois se procura em Sacramento, Araxá e Piumhi, de 1870 a 1890.

*Engana* porque fala da região, não da sua família: é pista de onde procurar, não prova. O estudo vai até 1850, e quem chegou depois pode ter vindo de outro lugar. O PDF é imagem: Ctrl+F não acha palavra dentro dele. Lido em 30/12/2026, por reconhecimento de texto. Dica de [rckmath](https://github.com/rckmath).

## Goiás colônia: papéis de Lisboa e sesmarias
**Projeto Resgate.** O [catálogo dos avulsos de Goiás](https://www.gov.br/bn/pt-br/central-de-conteudos/projeto-resgate/novos-instrumentos-de-pesquisa/catalogo-de-verbetes-dos-documentos-manuscritos-avulsos-da-capitania-de-goias-existentes-no-arquivo-historico-ultramarino), da Biblioteca Nacional, resume papéis de 1731 a 1822 guardados em Lisboa, como cartas, pedidos e sesmarias. É grátis e sem login.

1. Abra cada um dos quatro períodos (1731-1755, 1756-1774, 1775-1799 e 1800-1822) e procure o sobrenome na página, com Ctrl+F. Teste as grafias antigas.
2. Nos resumos, a cidade está escrita **"Meiaponte", tudo junto**. Procurar "Meia Ponte" ali dá um zero falso.
3. Abra também o "Índice antroponímico", de nomes de gente, e o "Índice toponímico", de lugares. No de lugares a grafia é outra: "MEIA PONTE", separado.
4. O número ao lado do nome, no índice, é o do documento. No resumo ele vem depois de "D.".

Exemplo inventado: o índice traz "JATOBÁ, Bento 3500". No período certo, o resumo que termina em "D. 3500" conta o que ele pediu.

*Engana* porque o resumo não traz todos os nomes que estão no documento. E "Corumbá", ali, é o rio, não o arraial. Testado em 29/12/2026: "Meiaponte" apareceu 87 vezes nos quatro períodos, e "Meia Ponte", nenhuma. Não abrimos os documentos.

**Sesmarias.** Um livro de Paulo Bertran sobre a história da terra no Planalto Central traz, nas [páginas 287 a 290 do PDF](https://www.pirenopolis.tur.br/arquivo/historia_da_terra.pdf), um extrato das sesmarias de Pirenópolis, Jaraguá e Corumbá. São pedidos de 1753 a 1779 que estavam no arquivo histórico do estado, e alguns citados num índice de 1913, com os papéis já perdidos. Dá o ano, quem pediu, o lugar e, em parte deles, os vizinhos. Grátis, com texto que a busca acha. Procure o sobrenome também entre os vizinhos.

*Engana* porque a lista só tem o que sobrou ou foi citado. Lido em 29/12/2026; os pedidos originais, não vimos.

## Cuidados daqui
- **Anápolis já foi Santana das Antas**, ligada a Meia Ponte, que é a Pirenópolis de hoje. Para antes de 1883, procure [lá](#pirenópolis-e-corumbá-onde-estão-os-livros-de-igreja).
- **Há outra Corumbá**, em Mato Grosso do Sul. A daqui é Corumbá de Goiás.
- **Outras cidades se chamaram Anápolis:** [Simão Dias, em Sergipe](sergipe.md), de 1912 até o fim de 1943, e Analândia, em São Paulo. Confira o estado antes de ligar o papel à família.
- **Campos Belos dependeu de Arraias, que hoje é Tocantins.** Antes de 1954, o papel pode estar lá, em Chapéu ou em Monte Alegre de Goiás. [Ano por ano](tocantins.md#arraias-campos-belos-paranã-e-aurora-onde-o-papel-ficou-em-cada-ano), no guia do Tocantins.

## Falta escrever
- Arquivo Histórico Estadual, em Goiânia: endereço e regras. Veja a [lista do CONARQ](https://www.gov.br/conarq/pt-br/servicos-1/consulta-as-entidades-custodiadoras-de-acervos-arquivisticos-cadastradas/entidades-custodiadoras-no-estado-de-goias).
- Livros de igreja das outras cidades. E alguém que tenha visto os de Pirenópolis e Corumbá, para dizer onde estão hoje. É de Goiás? Uma linha já ajuda.

---
Não ponha nome de família, código de ficha nem imagem de documento.
