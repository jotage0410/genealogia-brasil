# Bahia

Guia escrito a partir de pesquisa real, em dezembro de 2026. O aviso sobre os casamentos de Jiquiriçá é de [ApoloGrecco](https://github.com/ApoloGrecco).

## Pela internet

| Fonte | O que tem | Como usar |
|---|---|---|
| FamilySearch, registros da igreja e do cartório | Paróquias de Salvador, Recôncavo e interior, com muitos buracos | Muita coisa está indexada só como "Brasil". Procure os livros em Imagens, pelo lugar |
| [Passageiros e imigrantes, Salvador](https://www.familysearch.org/search/collection/1928179) | 1855 a 1964. Inclui registro de passaporte, que servia para viagem dentro do país | Estudante e comerciante aparecem ali |
| Pedidos de passaporte ao Governo da Província, Salvador, 1845 e 1846, no [texto completo do FamilySearch](https://www.familysearch.org/pt/search/full-text) | Um volume de 1.100 imagens, anterior à coleção acima. Passaporte para viagem dentro do país, também de gente vinda de Minas. O que li trazia terra natal, morada, ofício, idade, cor, sinais do rosto e assinatura | Conta grátis. Escreva o nome entre aspas, sem lugar, e repita com a grafia antiga (Souza, Sousa). Abra a imagem: a transcrição errou o nome e a idade. O que li não dizia os pais: confirme em outro papel que é a mesma pessoa. Testado com um passaporte, em 28/12/2026. Dica de [renatoppinheiro](https://github.com/renatoppinheiro), no [PR 147](https://github.com/jotage0410/genealogia-brasil/pull/147) |
| [Livros do Arquivo Público no FamilySearch](https://www.familysearch.org/search/catalog/2813829) | 567 livros, de 1498 a 1966, com busca por texto. Entre eles, entrada de estrangeiros em Salvador (1839 a 1856), passaportes, ofícios da polícia e nomeação de delegados do interior | Conta grátis. [Passo a passo](#estrangeiro-em-salvador-antes-de-1855) |
| [geneaSOBA](https://geneasoba.github.io/), Alto Sertão da Bahia | Mais de 70 mil batismos, casamentos e óbitos de Rio de Contas, Caetité, Macaúbas, Condeúba, Livramento, Brumado, Érico Cardoso e outros, parte com imagem. Traz livros de igreja de Rio de Contas que o FamilySearch não indexa. Tem também [fotos de inventários de Rio de Contas](https://geneasoba.github.io/galeria.html?g=inventarios), de 1721 a 1962, em cerca de 314 pastas | Grátis. Escreva o nome na grafia de hoje, espere uns 15 segundos e abra "ver a imagem do registro". *Engana:* a leitura é de voluntários e de IA, e um sobrenome saiu trocado, então confira na imagem. "Possível família" junta só pelo nome. Algumas imagens dão "não encontrada". Testado em 27/12/2026. Dica de [moreiralud](https://github.com/moreiralud), na issue [123](https://github.com/jotage0410/genealogia-brasil/issues/123) |
| [Catálogo da UNEB](https://acervos.uneb.br/), sudoeste e Chapada Diamantina | 19 mil fichas de papéis de fórum, de cartório e de família. Mais de 3 mil são de inventário, de Rio de Contas, Paratinga, Palmas de Monte Alto, Guanambi, Andaraí e Caetité | Grátis, sem login. O filtro de data engana: veja o passo a passo em [Fora de Salvador](#fora-de-salvador) |
| Índices do Arquivo Público, em PDF, na página de [bases de dados](https://www.ba.gov.br/fpc/base-de-dados) | Inventários (mais de 70 mil processos), testamentos, terras, cíveis, crimes, casamentos, aposentadorias, livros de notas | Só índice. `ferramentas/indice_apeb.py` põe um processo por linha |
| [Anais do Arquivo Público](http://www.atom.fpc.ba.gov.br/index.php/anais-do-arquivo-publico/digitalobject/browse?sort=alphabetic) | 80 arquivos em PDF, sem código. Alguns trazem resumo de inventários e tutelas de uma vila inteira | O número no nome do arquivo não é o do volume |
| [Registros eclesiásticos de terras](http://www.atom.fpc.ba.gov.br/index.php/registros-eclesiasticos-de-terras), no catálogo do Arquivo Público | O que cada dono declarou ao vigário nos anos 1850, em cerca de 23 freguesias. Os livros que abri são a transcrição, em PDF, com texto que dá para procurar: Macaúbas (1857 a 1859), Minas do Rio de Contas, Santo Antônio Além do Carmo e Barra de Sergipe do Conde. Diz de quem a terra foi comprada ou herdada, os vizinhos e, às vezes, a mulher, o pai ou o sogro | Grátis, sem cadastro. Escolha a freguesia, baixe o PDF e procure o sobrenome também como vizinho, vendedor e assinante. Tente abreviação, como "Per.a". Na busca do site, use aspas e `AND`. Testado em 29/12/2026: um nome do índice apareceu, com mais três menções que o índice não trazia. *Engana:* a transcrição tem falhas, e só parte das freguesias está lá. Dica de [moreiralud](https://github.com/moreiralud), na issue [452](https://github.com/jotage0410/genealogia-brasil/issues/452) |
| [Escrituras de Salvador, projeto EAP703](https://eap.bl.uk/project/EAP703) | Livros de notas antigos, fotografados com a Biblioteca Britânica | O índice por nome é do Arquivo Público. Pede verificação humana uma vez; depois vá devagar |
| [Acervo do Tribunal de Justiça](https://acervo.tjba.jus.br/ConsultaWeb) | Diário Oficial e Diário da Justiça antigos, com busca por frase | Edital de casamento, eleitor, nomeação, recurso trabalhista. Cada volume é um PDF: anote o volume e a página |
| [Inventários sumários do Arquivo Público](https://www.ba.gov.br/fpc/inventarios-sumarios), em PDF | O que há em cada fundo, com o código para pedir. O da Agricultura traz escrituras de compra e venda de 1902 em diante, algumas com o nome das partes. O do Conselho Administrativo Municipal separa por prefeitura | Grátis, sem login. [Quais servem e quais enganam](#terra-no-século-20-editais-e-inventários-do-arquivo) |
| [Hemeroteca, por estado](https://memoria.bn.gov.br/hdb/uf.aspx) | Jornais de Salvador e do interior | O nome do jornal pode não trazer a cidade |
| Listas de falecimentos do portal [A TARDE](https://atarde.com.br/), Salvador | Quem morreu, separado por cemitério, às vezes com o hospital, a idade e a terra natal. Li uma lista de janeiro de 2006; os outros anos falta verificar | Grátis, sem login. Num buscador, escreva `site:atarde.com.br "Falecimentos" "Rita Curió"` e repita só com os sobrenomes. Leia o **título do cemitério acima do nome** e anote a data da publicação. Depois vá ao livro do cemitério ou ao óbito no cartório. *Engana:* a data da notícia pode não ser a da morte, faltam pais e cônjuge, e é fácil pegar o dado da linha vizinha. Testado em 29 e 30/12/2026. Dica de [lpmor22](https://github.com/lpmor22), na issue [748](https://github.com/jotage0410/genealogia-brasil/issues/748). |
| [Jornais de Caetité](https://arquivocaetite.uneb.br/jornais), no Arquivo Público Municipal | *A Penna*, de 1897 a 1943, e mais sete jornais da cidade, até 1958. São 853 edições, com as páginas em foto | Grátis, sem login. A busca do site não lê o texto do jornal: veja o passo a passo em [Fora de Salvador](#fora-de-salvador) |
| Braz do Amaral, [*Historia da Bahia do Imperio á Republica*](https://www2.senado.leg.br/bdsf/handle/id/660943) | O que aconteceu em cada governo | Para dar contexto à história |

Livros, almanaques e jornais da Bahia, um por um: [lista.md](lista.md).

### Estrangeiro em Salvador antes de 1855
As listas de passageiros com índice começam em 1855. Para antes, há livros do Arquivo Público com a entrada e o título de residência de estrangeiros. Podem trazer idade, terra natal, ofício e navio.

1. No [texto completo](https://www.familysearch.org/search/full-text) do FamilySearch, ponha o nome entre aspas, `+` antes de cada palavra obrigatória e o lugar "Bahia, Brazil".
2. Para ficar em um livro só, preencha o número do grupo de imagens: 103708560 a 103708567 (títulos de residência, 1842 a 1854) ou 103708570 (entrada de estrangeiros, 1851 a 1855).
3. Parente com cargo de polícia no sertão? Junte o sobrenome com a vila, na grafia antiga: `+Jatobá +Macahubas`.
4. Não achou? Há outra cópia, os [filmes 1366174 a 1366178](https://www.familysearch.org/search/catalog/95156), de 1839 a 1854. De casa, o filme 1366176 deu "não temos permissão": peça num [centro do FamilySearch](https://www.familysearch.org/pt/centers/locator).

Exemplo inventado: Bento Jatobá, português, já estava em Salvador em 1850. Comece pelos livros de 1842 a 1850.

*Engana* porque a leitura automática erra nome e ano: um 1883 saiu como 1889. Há imagens bloqueadas, e o livro 103708565 tem só 6. O site falha se duas buscas rodam juntas. Quem desceu em outro porto não está aqui. Testado em 28/12/2026: buscas em seis desses livros e mais de trinta páginas abertas na imagem. Dica de [moreiralud](https://github.com/moreiralud), nas issues [119](https://github.com/jotage0410/genealogia-brasil/issues/119) e [144](https://github.com/jotage0410/genealogia-brasil/issues/144).

**Português que chegou a Salvador, 1830 a 1889.** O recém-chegado se inscrevia no Consulado de Portugal. De 1852 em diante, segundo [Tania Gandon](https://saberaberto.uneb.br/server/api/core/bitstreams/b65da201-c9a6-4c24-8867-be0694c68d64/content), o livro traz a freguesia, o concelho, o porto, o navio, a data da chegada, a profissão e a idade. Os originais foram para Lisboa em 1977. Os microfilmes ficaram num centro da UFBA que acabou em 2008: pergunte às [bibliotecas da UFBA](https://sibi.ufba.br/bibliotecas-universitarias-especiais) se ainda existem, que anos cobrem e se há índice. Exemplo inventado: Bento Jatobá, português, casou em Salvador em 1870. Peça as inscrições de 1860 a 1870. *Engana* porque muitos se inscreviam anos depois, e nem todos se inscreviam. Só li a descrição, em 29/12/2026; ninguém confirmou os microfilmes. Dica de [moreiralud](https://github.com/moreiralud), na issue [453](https://github.com/jotage0410/genealogia-brasil/issues/453).

### Parente médico ou farmacêutico: a dedicatória da tese
Para se formar em medicina na Bahia, o estudante imprimia uma tese. As primeiras páginas costumam dizer de quem ele era filho, onde nasceu e a quem dedica o trabalho: mãe, irmãos, irmãs, avós, tios e padrinhos, muitas vezes com nome e profissão. É um retrato da família em um ano certo. Serve quando o batismo não aparece e para saber quem já tinha morrido.

1. Abra o [Internet Archive com a busca pronta](https://archive.org/search?query=%22Faculdade+de+Medicina+da+Bahia%22+these). Em 01/01/2027 ela deu 407 trabalhos. É grátis e sem login.
2. Junte o sobrenome à busca: `"Faculdade de Medicina da Bahia" these Jatobá`. Não veio? Marque **Search text contents**, que procura dentro dos livros, e repita com a grafia antiga.
3. Abra a tese e leia as dez primeiras páginas **na imagem**. A leitura automática erra muito nas letras enfeitadas da dedicatória.
4. Separe quem vem depois de "à memória de": já tinha morrido naquele ano. Os outros, em geral, estavam vivos.
5. Procure também a tese dos irmãos. Um pode dar os nomes que o outro calou.

Exemplo inventado: Bento Jatobá se forma em 1870 e dedica a tese "à memória de meu pai", à mãe, Rita Curió, e à irmã, D. Joana. O pai morreu antes de 1870. A Joana, sem batismo achado, ganha mãe e irmão em papel de época.

*Engana* porque nem toda tese tem dedicatória, e algumas só dizem "a meus irmãos". A folha de rosto pode calar um dos pais. "Irmão" e "tio" podem ser cunhado ou tio por casamento. "Dona" e "doutor" são tratamento e não dão idade. Nem toda tese foi digitalizada: zero não prova que o parente não se formou. Testado em 31/12/2026, em três teses de 1870 e 1872: uma trouxe todos os irmãos com nome, outra só "a meus irmãos", e a terceira não tinha dedicatória.

## Índice de inventários: como tirar proveito
- Procure nas duas colunas de nomes.
- Os acentos saem trocados no texto do PDF. Busque por pedaços sem acento, ou use o script.
- O arquivo renumerou o índice entre uma versão e outra. Anote a versão, e também estante, caixa, maço e documento.
- O índice de testamentos dá livro e folha.
- **O mesmo processo pode ter dois números (ID),** um para o marido e outro para a mulher. Compare estante, caixa, maço e documento: se tudo for igual, é um processo só, e basta um pedido.
- **Data 30/12/1899, no índice de escrituras de Salvador, quer dizer "sem data".** Procure outras escrituras do mesmo tabelião e do mesmo livro: as datas delas dão o ano aproximado.

## Terras de 1850: ponha o índice na ordem do livro
O [índice dos registros eclesiásticos de terras](https://www.ba.gov.br/fpc/sites/site-fpc/files/2025-02/1_BasedeDadosSICRORegistrosEclesiasticosdeTerras_compressed.pdf) traz a freguesia, a terra, quem declarou, o livro, a folha e o número do registro. Dentro da freguesia, ele vem na ordem do nome da terra, e isso espalha a família por muitas páginas. Parente que foi ao vigário no mesmo dia costuma ter número vizinho.

1. Baixe o PDF e tire o texto: `python3 ferramentas/pdf_texto.py terras.pdf terras.txt`.
2. Separe as linhas da sua freguesia e anote o livro, a folha e o número de cada uma.
3. Ponha essas linhas na ordem do número do registro, e não na do nome da terra.
4. Ache o seu parente e leia os dez números de cima e os dez de baixo.
5. Confira cada linha boa na imagem da página. Depois leia a declaração inteira: é ela que pode dizer se a terra foi comprada ou herdada, e de quem. Veja se a freguesia já está transcrita no catálogo do Arquivo, na [primeira tabela](#pela-internet). Não está? Peça a cópia da folha.

Exemplo inventado: Rita Curió declara a terra do Brejo, nº 40, e Bento Jatobá, a terra da Lagoa, nº 41. No índice estão a dez páginas um do outro. No livro estão na mesma folha, e um casamento de anos antes mostra que Bento é genro dela.

*Engana:* número vizinho é pista, não prova: o índice não diz parentesco. O nome sai escrito de vários jeitos, e a mesma declaração pode virar três linhas com nomes diferentes: compare o número do registro. Faltam freguesias: Saúde e Campo Formoso não aparecem com nome próprio, e o zero ali não quer dizer nada. Testado em 01/01/2027, no índice inteiro, com 50.520 registros: numa freguesia do sertão, um genro e uma sogra já conhecidos pelo livro da igreja saíram com números seguidos. Só li o índice; as folhas ainda não.

## Terra no século 20: editais e inventários do arquivo
O registro de terras da igreja é dos anos 1850. Para o século 20, o Diário Oficial publicava editais de venda de terras devolutas (terras do Estado), com **requerente, lugar, área, município e número do processo**. Serve para achar quem era posseiro num povoado que não tem livro.

1. Abra o [acervo do Tribunal](https://acervo.tjba.jus.br/ConsultaWeb) e busque `venda de terras devolutas`. Depois tente o nome do povoado, com e sem acento: são buscas diferentes.
2. Veja a data de cada volume e escolha a época que interessa.
3. Abra o PDF e procure o povoado com Ctrl+F. Leia a lista inteira: os outros requerentes do mesmo lugar podem ser vizinhos.
4. Anote o edital, o processo, o volume e a página. O processo original pode ter planta com os confrontantes. Esse pedido eu não testei.

**Exemplo inventado:** o edital traz "Bento Jatobá, Sítio Ipê, 50 hectares". Duas linhas abaixo está "Rita Curió", no mesmo lugar.

*Engana* de três jeitos: o leitor automático estraga nomes, então zero não prova ausência; o mesmo nome de povoado existe em vários municípios; e o edital mostra quem pediu a terra, não quem recebeu.

**Inventários sumários do Arquivo Público:** a [página](https://www.ba.gov.br/fpc/inventarios-sumarios) tem mais de 40 PDFs. Quase todos dizem a caixa e o assunto, e não o nome das pessoas. Alguns são só imagem, sem texto para o Ctrl+F.

**Bases que parecem servir e enganam:** nas [bases de dados](https://www.ba.gov.br/fpc/base-de-dados), a de aposentadorias não tem município. As de certidão de nascimento e de óbito são quase só de Salvador. Nelas, "Bonfim" costuma ser o bairro ou o sobrenome, e não Senhor do Bonfim. A de processos de terras tem muita coisa do sul do cacau e quase nada do sertão norte: conte quantas linhas há do seu município antes de acreditar no zero.

**O que testei, em 29/12/2026:** "venda de terras devolutas" trouxe 64 volumes, de 1915 a 1988, e uma palavra inventada, nenhum. Em 28/12/2026 conferi na imagem um edital de 1969, com os cinco dados. Li as bases inteiras em 27 e 28/12/2026. Dica de [olucasfarias](https://github.com/olucasfarias), no [PR 620](https://github.com/jotage0410/genealogia-brasil/pull/620).

## No Arquivo Público, em Salvador
Protocolo de setembro de 2026. Confira antes de ir na [página de serviços](https://www.ba.gov.br/fpc/arquivo-publico-servicos).
- Não faz pesquisa a distância.
- Consulta só com agendamento, de pelo menos 3 dias úteis, e confirmação por e-mail.
- Até 15 processos por pedido.
- Pode fotografar, sem flash. Leve luvas.

Vá com o pedido pronto (`modelos/PEDIDO-ARQUIVO.md`).

### Escravidão: o número do maço antes da visita
O catálogo antigo da seção colonial e provincial do Arquivo Público está no [Internet Archive](https://archive.org/details/cata-logos-colonial-apeb), com texto, grátis e sem login. Serve para chegar com o pedido pronto, porque o arquivo não pesquisa a distância.

| Maço | O que é | Anos |
|---|---|---|
| 2870-1 | Mapas de pessoas escravizadas e dos donos, capital e interior | 1872 a 1887 |
| 2870-2, 2871 e 2872 | Saídas, chegadas e passaportes | 1844 a 1848, 1855 e 1863 |
| 2873-1 | Juntas de classificação: Camamu, Cachoeira, Nova Boipeba e Itaparica | 1876 a 1887 |
| 2876 | Livro de classificação de Inhambupe | 1882 a 1886 |
| 2880 | Cartas de alforria registradas na capital | 1878 a 1881 |
| 2880-1 | Africanos livres, com uma relação de libertos da freguesia de Santana | 1849 a 1861 |
| 2881 e 2882 | **Índices** de cartas de libertos | 1831 a 1851 e 1863 a 1871 |
| 2883 a 2901 | "Escravos (assuntos)", com cartas de liberdade no meio | 1821 a 1889 |

1. Comece pelos índices, 2881 e 2882, se souber o nome.
2. Só sabe o lugar e o senhor? Peça o 2870-1 e o da junta daquela cidade.
3. Confirme o número com o arquivo ao agendar.

Exemplo inventado: Rita Curió, liberta, aparece em Salvador em 1868. Peça o 2882 e procure "Rita" e o nome do senhor.

*Engana:* o catálogo é antigo e diz que alguns maços mudaram de lugar. O texto automático erra números: confira na página. Não abrimos os maços. Testado em 02/01/2027: o catálogo abriu e a lista foi lida no texto. Dica de [rafaelss95](https://github.com/rafaelss95).

## Igreja
O que não está no FamilySearch pode estar na cúria. A diocese de hoje pode não ser a da época: muita paróquia do interior era de Salvador.

**Batismo em Salvador nos anos 1930:** em 29/12/2026, a busca de Imagens do FamilySearch não mostrou nenhum livro de batismo de 1934. Vieram 34 grupos: óbitos, alguns nascimentos de cartório (São Pedro, Santo Antônio, Vitória) e papéis de polícia. Dos Mares, só batismos de 1881 a 1903. Peça à paróquia. Três livros de óbito de setembro de 1930 abriram com "Imagem com restrição": tente num [centro do FamilySearch](https://www.familysearch.org/pt/centers/locator). O acervo cresce, então [repita o filtro por ano](../metodos/03-familysearch-buscar.md#imagens-os-lugares-ao-redor) antes de desistir. Dica de [nicolasbicalho](https://github.com/nicolasbicalho), na issue [785](https://github.com/jotage0410/genealogia-brasil/issues/785).

A cúria de Salvador guarda também os processos de ordenação, no [Laboratório Eugênio Veiga](https://www.ucsal.br/lev/), da UCSal. Neto ou sobrinho padre é um atalho: o processo investigava a família e costuma dizer pais, avós e de onde vieram.

**Sudoeste do estado:** o site da [Diocese de Caetité](https://diocesedecaetite.org.br/paroquias/) tem uma página por paróquia, com a data de fundação, o e-mail e o telefone da secretaria. Quando o FamilySearch só mostra o cartório de uma cidade, escreva à paróquia, com cópia para a cúria, e pergunte onde está o livro. *Engana* porque a paróquia ter sido fundada em 1840 não garante que o livro exista, e o que é de antes está em outra paróquia. Lida a página de Macaúbas em 27/12/2026; o pedido, ninguém testou. Dica de [moreiralud](https://github.com/moreiralud), na issue [118](https://github.com/jotage0410/genealogia-brasil/issues/118).

**Norte do estado, Jacobina e Senhor do Bonfim:** a [Diocese de Bonfim](https://diocesedebonfim.org.br/paroquias/) tem uma ficha por paróquia, separadas por região. A [história da diocese](https://diocesedebonfim.org.br/historia-da-diocese/) conta que ela saiu da arquidiocese de Salvador em 1933. Serve para saber a quem perguntar por um livro que não está na internet.
1. Ache a paróquia de hoje e veja que municípios e povoados ela atende.
2. O registro é de antes de 1933? Pergunte pelo livro na paróquia e na cúria de Bonfim, e lembre que a cúria de Salvador pode ter papéis da época em que mandava ali.
3. No pedido, diga o tipo de livro e o ano. Pergunte onde o livro está guardado hoje.

Exemplo inventado: Rita Curió foi batizada em 1900 num povoado que hoje tem paróquia própria. A paróquia é nova, e o livro de 1900 deve ter ficado na matriz antiga.

*Engana:* a área de hoje não garante onde se fez o registro antigo, nem quem guarda o livro. Testado em 30/12/2026: li a história e quatro fichas, e uma das paróquias atende dois municípios. Pedido de livro, não testei.

## Fora de Salvador
- **Cachoeira, Nudoc da UFRB:** acervo da comarca de Maragogipe, 1804 a 1980, com inventários, livros de tabelião e habilitações de casamento ([relato da equipe](https://portal.febab.org.br/cbbd2019/article/view/1981)). Não fomos lá.
- **Inventários de seis fóruns, no catálogo da UNEB:** o [catálogo](https://acervos.uneb.br/) traz a ficha de cada processo. São 1.223 fichas de Rio de Contas, 602 de Paratinga, 557 de Palmas de Monte Alto, 383 de Guanambi, 173 de Andaraí e 135 de Caetité. A mais antiga que vi é de 1735.
  1. Em "Pesquisar", escreva `inventariad*` e o sobrenome. O asterisco pega "inventariado" e "inventariada".
  2. Repita com a outra grafia, ou corte o fim do nome: "Vasconcelos" deu 36 fichas, "Vasconcellos" deu 24, e `Vasconcel*` deu 62. Acento não muda nada.
  3. Abra a ficha. Ela diz o morto, o inventariante, o ano, o número de folhas e, às vezes, a fazenda. Anote o código de referência, a caixa (Cx) e o maço (Mç).
  4. Andaraí tem 82 inventários com o PDF na própria ficha: o que abri trazia o processo inteiro, 57 páginas. Dos outros, a página inicial diz que a imagem se pede por e-mail.

  Exemplo inventado: a ficha diz "Inventariado Bento Jatobá e Inventariante Rita Curió", 1866, 28 folhas, Cx 5, Mç 12. Os filhos estão lá dentro, na lista de herdeiros.

  *Engana:* o filtro de data esconde fóruns inteiros. Paratinga tem 602 fichas de inventário na busca por palavra e zero com qualquer ano no filtro. A busca só lê a ficha, então o filho não aparece: procure pelo pai e pela mãe. E o site cai: em 29/12/2026 deu erro 502 e voltou sozinho no mesmo dia. Testado em 29/12/2026.

  Sua cidade não está entre as seis? Pergunte antes de ir ao fórum: o [cadastro do Polo Judiciário de Caetité](https://www.gov.br/conarq/pt-br/servicos-1/consulta-as-entidades-custodiadoras-de-acervos-arquivisticos-cadastradas/entidades-custodiadoras-no-estado-da-bahia/polo-regional-judiciario-de-caetite) diz que ele guarda papéis de 28 comarcas do sudoeste e do oeste da Bahia. O pedido, não testei. Dica de [viniciusdsandrade](https://github.com/viniciusdsandrade), no [PR 347](https://github.com/jotage0410/genealogia-brasil/pull/347).
- **Soure, Cipó e Nova Soure são o mesmo cartório em épocas diferentes:** quem nasceu perto do rio Itapicuru, entre Tucano e Ribeira do Pombal, pode não estar no livro que a família imagina. Pelo [histórico do IBGE](https://biblioteca.ibge.gov.br/visualizacao/dtb/bahia/novasoure.pdf), o município de Soure existiu de 1759 a 1943, aparece como distrito de Cipó de 1939 a 1943 e voltou em 1944 com o nome de Nova Soure.
  1. No [catálogo do FamilySearch](https://www.familysearch.org/search/catalog), procure pelo lugar "Nova Soure". Não use "Soure" sozinho, que também é cidade do Pará e de Portugal.
  2. Na [busca de registros](https://www.familysearch.org/search/), escreva o lugar "Nova Soure, Bahia, Brasil" e marque "exato".
  3. A família fala do povoado, como Paiaiá, a 5 km da sede? O povoado não aparece no índice: o registro está no livro do município.
  4. Nascido de 1939 a 1943? Veja também o livro de Cipó.

  Exemplo inventado: a família diz que Bento Jatobá nasceu "no Paiaiá" em 1910 e sempre procurou em Ribeira do Pombal. O nascimento deve estar no livro de Soure, catalogado como Nova Soure.

  *Engana:* o índice é ralo. Em 29/12/2026, um sobrenome comum com o lugar exato deu 13 registros, todos óbitos de São Paulo de gente nascida lá depois de 1933, e nenhum da década de 1910. Zero ali não prova que o registro não existe: conte com ler a imagem num [centro do FamilySearch](https://www.familysearch.org/pt/centers/locator). O catálogo mostrou um item de registro civil, em microfilme, mas a lista de filmes deu erro técnico nesse dia e não abri nenhum livro. Fazenda de divisa pode ter sido registrada em Pombal, Tucano ou Cipó. Testado em 29/12/2026. Dica de [prenansantana](https://github.com/prenansantana).
- **Xique-Xique e médio São Francisco, século 19:** a tese [Entre vazantes, caatingas e serras](https://repositorio.ufba.br/handle/ri/11248), de Elisangela Oliveira Ferreira (UFBA, 2008), em três PDFs grátis. Conta casamentos, terras e brigas de família. Tire o texto, procure os sobrenomes e leia as notas de rodapé: elas dizem em que maço do Arquivo Público está cada inventário. Vale como livro: falta ver o documento, e há gente com o mesmo nome. Dica de [moreiralud](https://github.com/moreiralud), na [issue 33](https://github.com/jotage0410/genealogia-brasil/issues/33).
- **Macaúbas, que livros a paróquia tem:** a dissertação de Luciana Deise Sant'Ana Magalhães Neves (UESB, 2022), [grátis no eduCAPES](https://educapes.capes.gov.br/handle/capes/717473), estuda a escravidão na cidade. A tabela da página 87 lista os livros de batismo, casamento e óbito do século 19, que não estão na internet: use para dizer à paróquia qual livro você quer. Um guia traz fotos e transcrições de alguns registros, com pessoas escravizadas e senhores. Exemplo inventado: Bento Jatobá casou em 1862; a tabela diz que livro pedir. *Engana:* são só alguns registros, e um período da tabela saiu trocado ("1849 a 1843"). Lido em 28/12/2026. Dica de [moreiralud](https://github.com/moreiralud), na issue [141](https://github.com/jotage0410/genealogia-brasil/issues/141).
- **Paratinga (já foi Urubu e Rio Branco):** o livreto [Paratinga: História e Tradição](https://www.introvertendo.com.br/wp-content/uploads/2023/06/Paratinga-Historia-e-radicao-1990.pdf), de 1990, tem nas últimas páginas a lista de intendentes e prefeitos do século 20. Serve para conferir a história do parente prefeito. A lista não tem datas, e nome igual não prova que é a mesma pessoa: siga pelo jornal e pelo diário oficial. Dica de [moreiralud](https://github.com/moreiralud), na [issue 32](https://github.com/jotage0410/genealogia-brasil/issues/32).
- **Jiquiriçá, casamentos de 1899 a 1905:** no FamilySearch, estão no grupo de imagens 4897668 (Livro-10), que a etiqueta diz ser de 1929 a 1932. Pelo catálogo, parece que esses anos faltam entre o Livro-04 (1894 a 1899) e o Livro-06 (1906 a 1916). Na busca de texto completo, preencha o número do grupo de imagens (DGS) com 4897668 e, em palavras-chave, o sobrenome com + na frente. Em 28/12/2026 abrimos assentos de 1899 a 1905. Não folheamos o filme inteiro, e a transcrição automática erra nomes: zero ali não prova que o casamento não existe.
- **Caetité, jornais de 1897 a 1958:** o [Arquivo Público Municipal](https://arquivocaetite.uneb.br/jornais) mostra na tela oito jornais da cidade. O maior é *A Penna*, com 758 edições. Ele traz lista de imposto por distrito, votos para juiz de paz e abaixo-assinado de povoado, com o nome de quem morava ali.
  1. Marque o jornal na coluna da esquerda e escolha a "Década", ou preencha "A partir de" e "Até".
  2. Abra a edição e passe as páginas na barra de baixo. O botão "PDF" guarda a edição inteira: a que baixei tinha 30 MB.
  3. O PDF é foto, sem texto. Para procurar um sobrenome nele, rode `python3 ferramentas/pdf_texto.py edicao.pdf edicao.txt --ocr` e depois `python3 ferramentas/buscar_texto.py edicao.txt Jatobá --grafias`.

  Exemplo inventado: Bento Jatobá some dos registros depois do casamento. A lista de imposto de 1921 traz "Bento Jatobá, engenho", no distrito do Ipê: ele continuava lá, e tinha engenho.

  *Engana:* a caixa "Termo" só procura etiqueta e anotação. "Casamento" deu zero no acervo inteiro. Em *A Penna* faltam 1906 a 1910 e 1934 a 1939. A data do site pode estar errada: a edição 96 aparece como 13/01/1991, e o cabeçalho diz 15 de janeiro de 1901. E a letra gasta confunde o leitor de texto: deu zero, olhe a página. Testado em 29/12/2026. Dica de [viniciusdsandrade](https://github.com/viniciusdsandrade), no [PR 344](https://github.com/jotage0410/genealogia-brasil/pull/344).
- **Morro do Chapéu e sertão de Irecê, jornal de 1917 a 1964:** o [Correio do Sertão](http://www.atom.fpc.ba.gov.br/index.php/correio-do-sertao) está em PDF, grátis e sem login, no catálogo da Fundação Pedro Calmon. São 516 arquivos, um por mês. Traz falecimento com idade, viúvo e filhos, casamento, batizado, viajantes, agradecimento da família e lista de assinantes, também dos povoados e das cidades vizinhas.
  1. Abra a [lista dos arquivos](http://www.atom.fpc.ba.gov.br/index.php/correio-do-sertao/digitalobject/browse?sort=alphabetic). O mês está no fim do nome: "1950-AGO50" é agosto de 1950.
  2. Baixe os meses perto da data que procura. O PDF é só foto, e o Ctrl+F não acha nada. Tire o texto com `python3 ferramentas/pdf_texto.py mes.pdf mes.txt --ocr`.
  3. Procure com `python3 ferramentas/buscar_texto.py mes.txt Jatobá --grafias` e leia a notícia na imagem.
  4. Achou o falecimento? Leia também as edições das semanas seguintes: o agradecimento e a missa trazem filhos, genros e irmãos que a primeira notícia não disse.

  Exemplo inventado: falta o óbito de Rita Curió, da Vila do Ipê. O jornal de agosto de 1950 conta que ela morreu, com 80 anos, viúva de Bento Jatobá. O agradecimento, dias depois, traz o nome de três filhos e de um genro.

  *Engana:* o endereço só abre com `www` e sem `https`. Não estão no catálogo 1922, 1923 e 1963 inteiros, nem janeiro a maio e dezembro de 1919, março e junho de 1925, fevereiro de 1926, agosto, novembro e dezembro de 1938, julho e setembro a dezembro de 1939, e agosto de 1949. O arquivo "FEV28" aparece com 1929 no nome, mas é de fevereiro de 1928. A leitura automática junta colunas e troca letras: zero não prova que a notícia não saiu. "Cunhado" e "sobrinho" não dizem por qual lado. Testado em 31/12/2026: tirei o texto de 515 dos 516 arquivos, 6.482 páginas, e conferi várias notícias na imagem.
- **Ribeira do Amparo (já foi Amparo, e passou por Pombal e Cipó):** antes de 1944 o lugar se chamava só "Amparo", e o livro onde o registro está depende do ano. Pelo [histórico do IBGE](https://biblioteca.ibge.gov.br/visualizacao/dtb/bahia/ribeiradoamparo.pdf): distrito de Pombal (hoje Ribeira do Pombal) de 1848 a 1890; município próprio, com o nome Amparo, de 1890 a 1931; distrito de Cipó de 1931 a 1958; município de novo, já como Ribeira do Amparo, desde 1958. A freguesia é Nossa Senhora do Amparo da Ribeira do Pau Grande, de 1848.
  1. Veja o ano do registro que procura e ache, na lista acima, a quem o lugar pertencia.
  2. Procure pelo nome da época: "Amparo" até 1943, e também o município de cima, Pombal ou Cipó.
  3. Fazenda de divisa pode estar no vizinho: confira Itapicuru, Cipó e Soure (hoje Nova Soure) antes de dizer que não achou.

  Exemplo inventado: a família diz que Bento Jatobá nasceu em 1912 numa fazenda "de Ribeira do Amparo". Em 1912 não existia esse nome: o nascimento deve estar no cartório do município de Amparo. Já o irmão dele, de 1935, estará no distrito de Amparo, município de Cipó.

  *Engana:* "Amparo" sozinho também é cidade de São Paulo e da Paraíba, então escreva sempre o estado. Testei só o histórico do IBGE, em dezembro de 2026. Ainda não conferi em que coleção do FamilySearch esses livros estão. Dica de [prenansantana](https://github.com/prenansantana), no [PR 623](https://github.com/jotage0410/genealogia-brasil/pull/623).
- **Vitória da Conquista, 1º distrito: não há nascimentos de cartório antes de 1921.** O [catálogo do FamilySearch](https://www.familysearch.org/search/catalog/koha:404087) tem um filme só do 1º distrito (grupo 008156717): casamentos de 1880 a 1921 e óbitos de 1918 a 1921. A nota do catálogo diz que os livros de nascimento dessa época se perderam numa enchente. Para saber onde e quando alguém nasceu, use o casamento, que traz a idade, a naturalidade e os pais, ou o batismo, pedido à paróquia. Exemplo inventado: Bento Jatobá nasceu em Conquista em 1895 e não tem registro de nascimento, mas o casamento dele, de 1918, diz "22 anos, natural desta cidade" e dá os nomes dos pais. *Engana:* a nota fala só do 1º distrito, e os outros distritos do município podem ter livros próprios. Testado em 31/12/2026: lida a nota e achado no índice um casamento de 1915 desse filme.
- **São Félix, [Arquivo Municipal](https://arquivomunicipaldesaofelix.blogspot.com):** jornais e papéis do Recôncavo.
- **Rio de Contas, Arquivo Público Municipal:** inventários, testamentos, cartas de alforria e livros de notas da antiga Minas do Rio de Contas, do século 18 ao 20. Fica no Largo do Rosário, CEP 46170-000, e o e-mail está na [ficha do CONARQ](https://www.gov.br/conarq/pt-br/servicos-1/consulta-as-entidades-custodiadoras-de-acervos-arquivisticos-cadastradas/entidades-custodiadoras-no-estado-da-bahia). Peça por caixa, maço e documento. Exemplo inventado: "caixa 10, maço 20, documento 30, inventário de Bento Jatobá, 1790". Esses números estão no Catálogo Seletivo de Fontes (IPAC, 2016), que em 27/12/2026 pedia autorização para abrir. Olhe antes o geneaSOBA e o catálogo da UNEB, que já trazem parte. Não testamos o pedido. Dica de [moreiralud](https://github.com/moreiralud), na issue [454](https://github.com/jotage0410/genealogia-brasil/issues/454).
- **Tucano, casamentos da igreja de 1819 a 1897:** quatro livros em foto no Internet Archive, grátis e sem conta, sem busca por nome: [1819 a 1848](https://archive.org/details/2019-11-04-15-52-29-053), [1850 a 1864](https://archive.org/details/2019-11-05-09-18-35-046), [1864 a 1880](https://archive.org/details/2019-11-04-17-24-45-017) e [1882 a 1897](https://archive.org/details/2019-11-05-11-51-26-033). Trazem a data, os pais dos noivos e as testemunhas. Folheie pela margem, onde estão os nomes. Exemplo inventado: procure "Bento Jatobá com Rita Curió" nos anos perto do nascimento do primeiro filho. *Engana:* antes de 1833 a tinta vazou e quase não se lê. Tente a [limpeza pelo canal vermelho](../metodos/06-leitura-de-documentos.md#só-a-foto-desta-página-e-colorida-use-o-canal-vermelho). Testado em 29/12/2026: três casamentos de data conhecida estavam lá. Dica de [felipefjo](https://github.com/felipefjo), na issue [530](https://github.com/jotage0410/genealogia-brasil/issues/530).
- **Araci (já foi Raso, e fez parte de Tucano), cartório de 1877 a 1929:** quatro livros em foto no Internet Archive, e mais onze logo abaixo, grátis, sem conta e sem busca por nome: nascimentos de [1889 a 1903](https://archive.org/details/NASCIMENTOS18891903) e de [1903 a 1919](https://archive.org/details/NASCIMENTOS19031919), casamentos de [1890 a 1934](https://archive.org/details/CASAMENTOS18901934) e de [1925 a 1929](https://archive.org/details/CASAMENTOS19251929). Folheie pelo nome da criança ou dos noivos. Exemplo inventado: Bento Jatobá, de Tucano, pode ter casado no Raso com Rita Curió. *Engana* o título: o livro "1890 a 1934" só vai até 1924, e o "1903 a 1919" termina em setembro de 1917. De 1897 a 1900 há de 2 a 4 nascimentos por ano, e algumas folhas do fim desse livro estão rasgadas: não achar não prova nada. Testado em 30 e 31/12/2026: os quatro lidos inteiros. Dica de [felipefjo](https://github.com/felipefjo), na issue [1127](https://github.com/jotage0410/genealogia-brasil/issues/1127).

  **Mais livros do mesmo cartório, de 1877 a 1925.** Também em foto, grátis, sem conta e sem busca por nome:
  - Nascimentos: [1877](https://archive.org/details/NASCIMENTOS1877) e [1878 a 1920](https://archive.org/details/NASCIMENTOS18781920).
  - Casamentos: [1878 a 1882](https://archive.org/details/CASAMENTOS18781882) e [1889 a 1890](https://archive.org/details/CASAMENTOS18891890).
  - Óbitos: [1878 a 1883](https://archive.org/details/OBITOS18781883) e [1889 a 1925](https://archive.org/details/OBITOS18891925). Costumam trazer os filhos, com a idade de cada um.
  - Livros do tabelião, com escrituras de terra e procurações: [notas nº 2, 1899 a 1907](https://archive.org/details/20181201120649001), [notas nº 3, 1908 a 1913](https://archive.org/details/20181201134945006), e [instrumentos nº 1, 1901 a 1905](https://archive.org/details/20181201151115001).
  - [Atas e procurações, 1887 a 1892](https://archive.org/details/ATASEPROCURAES1887), e [atas do júri, 1901 a 1920](https://archive.org/details/LivroDeAtasDaSessesDoGrandeJuryDeAraci-1901-1920).

  **A eleição de Tucano de 1904 está no livro de Araci.** O livro de notas nº 2 traz as atas de novembro e dezembro, com os mesários, os votados e os votos de cada um. Começam na folha 36 verso, na imagem `2018_12_01_12_06_49_037`. O nº 3 tem atas de eleição de Araci, com a lista de quem votou em 1911.

  1. Abra o livro e folheie. No de notas nº 2, a maioria das fotos está deitada: gire a imagem.
  2. Para ir direto a uma página, use `https://archive.org/download/OBITOS18781883/page/n37_w1400.jpg` e troque o número depois do `n`.
  3. Leia também as assinaturas. Quem não sabia escrever pedia a um conhecido para assinar.

  Exemplo inventado: Bento Jatobá, de Tucano, não aparece nos livros de lá. Mas assinou no Raso o óbito da mãe de um vizinho, e foi mesário em 1904 sem nunca ter feito escritura em Araci. *Engana:* no livro de casamentos de 1889 a 1890, os registros acabam na imagem n60, e o resto repete a capa. No de óbitos de 1878 a 1883 há folhas com um buraco de queimado no meio. A ata de eleição não diz idade, pais nem profissão: nome igual é pista, não prova. E nascido há menos de 110 anos, sem óbito, conta como vivo. Testado em 31/12/2026 e 01/01/2027: todos lidos inteiros, menos os óbitos de 1889 a 1925, lidos até março de 1891, e os nascimentos de 1878 a 1920, em que só algumas páginas foram abertas. Dicas de [felipefjo](https://github.com/felipefjo), nas issues [1251](https://github.com/jotage0410/genealogia-brasil/issues/1251) e [1232](https://github.com/jotage0410/genealogia-brasil/issues/1232).

## O cartório do distrito fechou: com quem ficaram os livros
Em 2018 o Tribunal de Justiça fechou cartórios de distrito que estavam sem titular. A [lista dele](https://www.tjba.jus.br/extrajudicial/desativacao/) tem 299. Pela [regra](https://www.tjba.jus.br/extrajudicial/provimento-conjunto-no-cgj-cci-07-2018/), de 29/06/2018, os livros vão para a sede do município, e podem se separar: nascimento, casamento e óbito para o registro civil, escritura e procuração para o tabelionato. Serve para saber a quem pedir antes de pagar por uma certidão.

1. Na [lista de cartórios fechados](https://www.tjba.jus.br/extrajudicial/desativacao/), ache o distrito e anote o código (CNS), como `00.876-3`.
2. Tire o ponto, o traço e os zeros do começo: `00.876-3` vira `8763`.
3. Abra a [relação de cartórios de 30/03/2026](https://www.tjba.jus.br/extrajudicial/wp-content/uploads/2026/04/Lista-de-vacancia-DJE-30mar2026.pdf) (PDF) e procure com Ctrl+F o número, um espaço e um traço: `8763 -`. Ele está na coluna "Acervos Recebidos". O cartório daquela linha é o que recebeu.
4. **Vá até o último resultado.** O mesmo código costuma aparecer em mais de um cartório. Para nascimento, casamento e óbito, fique com o que diz "Registro Civil das Pessoas Naturais" ou "Ofício Único". Para escritura, com o que diz "Tabelionato" ou "Ofício Único".
5. Pergunte a esse cartório se ele tem o livro e o ano, antes de pagar.

O distrito de Ibó, em Abaré, mostra como é: o `8763` aparece no tabelionato e também no Ofício Único de Abaré. Para um óbito, o caminho é o Ofício Único.

**Exemplo inventado:** Bento Jatobá morreu em 1930 no distrito de Lagoa Verde, e o cartório de lá fechou. O código aparece em dois cartórios da sede. O óbito se pede ao registro civil. A escritura do sítio, ao tabelionato.

**Quando engana:**
- A relação diz quem deveria ter recebido. Não prova que um livro chegou, nem que anos ele cobre.
- 32 dos 299 códigos não aparecem na coluna. Nesse caso, pergunte ao registro civil da sede do município.
- A relação muda. Se o cartório que recebeu também fechou, procure o código dele do mesmo jeito, ou uma relação mais nova no menu "Lista de Vacância" do site.

Conferido em 31/12/2026: os três endereços abriram sem conta. Cruzamos os 299 códigos com a relação, e 267 apareceram. Nenhum cartório foi consultado. Dica de [twkryan](https://github.com/twkryan), na [issue 1001](https://github.com/jotage0410/genealogia-brasil/issues/1001).

## Jequié e sudoeste: livros de igreja e cartório
**Entre o Recôncavo e Jequié, livros de igreja com texto pesquisável:** o FamilySearch tem os de [Amargosa](https://www.familysearch.org/en/search/catalog/olib:1482750), de 1856 a 1956, e os de [Ubaíra](https://www.familysearch.org/en/search/catalog/olib:1482776), a antiga Areia, de 1853 a 1955. Servem para quem saiu dali para a zona de Jequié.
1. No Catálogo, procure pelo nome da cidade. Procurar "igreja" ou "Jequié" não mostra estes livros.
2. Abra os casamentos: abriram até os anos 1950. Os batismos abriram até cerca de 1925, e alguns de Ubaíra estavam fechados.
3. Use a busca de texto completo dentro do livro, com o nome dos dois noivos.

Exemplo inventado: Bento Jatobá mora em Jequié em 1940, e a família dizia que veio de Areia. O casamento dele pode estar nos livros de Ubaíra. Testado em 31/12/2026: abri os livros e busquei nomes no texto. *Engana:* a máquina erra nomes, então repita com "Maria" antes de acreditar num zero. Dica de [armand1m](https://github.com/armand1m).

**Boa Nova e Vitória da Conquista, cartório com cadeado:** o livro de nascimentos de Boa Nova, de 1889 a 1922 (filme 008157704), não abre de casa no FamilySearch. O [geneaSOBA](https://geneasoba.github.io/) traz esse cartório transcrito, com avós em muitos registros, e também parte de Conquista e de Belo Campo.
1. No geneaSOBA, busque o nome. No filtro de lugar, escolha Boa Nova, e ponha os anos.
2. Para ler um ano inteiro, busque só "Boa Nova", com o ano, e vire as páginas.
3. No FamilySearch, a [busca de registros](https://www.familysearch.org/pt/search/record/results) com `q.filmNumber=8157704` no endereço mostra os nomes do índice, sem a imagem.

Exemplo inventado: Rita Curió nasceu em 1911. O livro está com cadeado, mas a transcrição dá o dia, os pais e os avós dela. Com o dia, peça a certidão. Testado em 31/12/2026: 2.113 registros com o filtro Boa Nova e 26.709 nomes no índice do filme. *Engana:* "Poções" naquele filtro é gente do livro de Boa Nova, e não o cartório de Poções. É transcrição: confira na certidão ou na imagem. Dica de [armand1m](https://github.com/armand1m).

## Cuidados daqui
- No interior, o escrivão errava muito. Refaça os zeros com letra trocada e sobrenome no lugar do nome.
- Freguesia com o mesmo santo existe em várias vilas. Leia o assento até o fim.
- Morte recente no interior costuma estar no fórum da comarca.
- **Acervo do TJBA, zero que engana:** a busca por frase pode pular um nome partido entre duas linhas do jornal. Deu zero? Busque o cônjuge entre aspas, abra o volume e procure só o primeiro nome no texto do PDF. Vale para edital de casamento, que pode trazer os pais dos noivos. Exemplo inventado: "Rita Curió" dá zero, mas "Bento Jatobá" traz o volume, e o edital diz "filho de Bento Jatobá e Rita", com "Curió" na linha de baixo. Foi um caso só, em um volume de 1993: a quebra de linha é a causa provável, não comprovada. O PDF tinha 105 MB. Testado em 29/12/2026. Dica de [reuterfrancadesigner-create](https://github.com/reuterfrancadesigner-create), no [PR 272](https://github.com/jotage0410/genealogia-brasil/pull/272).
- **Acervo do TJBA, escreva o nome sem acento:** a busca por frase perde quase tudo quando o nome leva acento. A causa provável é o texto dos volumes, lido por máquina, que muitas vezes perde o acento.
  1. Na [busca simples](https://acervo.tjba.jus.br/ConsultaWeb), ponha o nome entre aspas e sem acento. Depois repita com acento: a lista muda.
  2. A lista só diz o mês do diário. Clique no ícone da coluna DOC: ele mostra o tamanho do PDF, que é do mês inteiro.
  3. Baixe, passe por `python3 ferramentas/pdf_texto.py volume.pdf volume.txt` e procure o nome no texto. Leia a página na imagem.

  Exemplo inventado: "Bento José Jatobá" dá zero. "Bento Jose Jatoba" traz um volume de 1939, e nele Bento é nomeado escrivão de paz de um distrito.

  *Engana:* muitos achados são só um nome em lista, sem pais nem cidade, e nome igual não é a mesma pessoa. O distrito vem com o nome da época. Testado em 29/12/2026: "José Joaquim Seabra", que foi governador, trouxe 8 volumes com acento e mais de 200 sem. Outro nome com "José" deu zero com acento e 27 volumes sem. Os seis PDFs que baixei tinham de 91 a 217 MB, todos já com texto. Dica de [ricardonasx](https://github.com/ricardonasx), no [PR 531](https://github.com/jotage0410/genealogia-brasil/pull/531).
- **Acervo do TJBA, cruze o nome com o lugar usando AND:** serve para baixar menos PDFs. Na [busca simples](https://acervo.tjba.jus.br/ConsultaWeb), escreva as duas frases entre aspas, sem acento, com AND maiúsculo no meio e o nome do lugar na época. Repita com cada grafia do nome, como Luis e Luiz: a lista muda. Exemplo inventado: `"Bento Jatoba" AND "Vila do Ipe"`. *Engana:* AND só garante que os dois estão no mesmo mês, não na mesma página, e lugar lido errado pela máquina some da lista. Sem o AND, as duas frases juntas deram zero falso. Testado em 30/12/2026 com um par já lido no volume: só o nome trouxe 11 volumes; com o lugar, 5, e o certo estava entre eles. Dica de [ricardonasx](https://github.com/ricardonasx).
- **Acervo do TJBA (Diário Oficial da Bahia):** a busca por frase às vezes devolve volumes onde as palavras aparecem separadas em páginas diferentes; abra o PDF e confira com Ctrl+F. Antes de 1927, o Diário Oficial quase não publica proclamas de casamento. Já o Boletim Eleitoral de 1937 no DOE-BA traz filiação, data de nascimento, profissão e endereço do eleitor (as listas de 1946 a 1952 estão em [jornais](../metodos/09-jornais.md)). Testado em dezembro de 2026. Dica de [rafaelss95](https://github.com/rafaelss95), no [PR 139](https://github.com/jotage0410/genealogia-brasil/pull/139).
- **Processos de Aposentadoria no SICRO (Arquivo Público):** a coluna de data final do índice marca o ano de inclusão no sistema (como 2018), e não a data real do processo. Exemplo inventado: um processo de aposentadoria de Bento Jatobá listado com data final 2018 pode ser dos anos 1930 ou 1940; não descarte o resultado pela data final. Testado em dezembro de 2026. Dica de [rafaelss95](https://github.com/rafaelss95), no [PR 139](https://github.com/jotage0410/genealogia-brasil/pull/139).
- **Livro de Salvador com o nome de outro estado.** No texto completo do FamilySearch, a freguesia do **Pilar** aparece como "Pilar, Alagoas" (grupo 004005338: batismos de 1870 a 1884 e casamentos de 1831 a 1877), e a da **Penha**, como "Penha, Santa Catarina" (grupo 004001514, item 3: batismos de 1895 a 1902). Busque o nome entre aspas, com o lugar vazio, e leia o assento: a matriz, a capela e o vigário dizem de onde é. Exemplo inventado: um batismo de Bento Jatobá Curió vem como "Penha, Santa Catarina", mas a página diz Bomfim, e o vigário é o da Penha de Salvador. *Engana* porque os dois lugares existem mesmo nos outros estados: só a página decide. Visto em 29/12/2026, em três páginas. Dica de [nicolasbicalho](https://github.com/nicolasbicalho), na issue [497](https://github.com/jotage0410/genealogia-brasil/issues/497).

## Falta escrever
Cúrias do interior, arquivos municipais, Santa Casa, irmandades, fóruns do sertão, sul e oeste. Contribua.
