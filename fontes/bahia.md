# Bahia

Guia escrito a partir de pesquisa real, em dezembro de 2026. O aviso sobre os casamentos de Jiquiriçá é de [ApoloGrecco](https://github.com/ApoloGrecco).

## Pela internet

| Fonte | O que tem | Como usar |
|---|---|---|
| FamilySearch, registros da igreja e do cartório | Paróquias de Salvador, Recôncavo e interior, com muitos buracos | Muita coisa está indexada só como "Brasil". Procure os livros em Imagens, pelo lugar |
| [Passageiros e imigrantes, Salvador](https://www.familysearch.org/search/collection/1928179) | 1855 a 1964. Inclui registro de passaporte, que servia para viagem dentro do país | Estudante e comerciante aparecem ali |
| Pedidos de passaporte ao Governo da Província, Salvador, 1845 e 1846, no [texto completo do FamilySearch](https://www.familysearch.org/pt/search/full-text) | Um volume de 1.100 imagens, anterior à coleção acima. Passaporte para viagem dentro do país, também de gente vinda de Minas. O que li trazia terra natal, morada, ofício, idade, cor, sinais do rosto e assinatura | Conta grátis. Escreva o nome entre aspas, sem lugar, e repita com a grafia antiga (Souza, Sousa). Abra a imagem: a transcrição errou o nome e a idade. O que li não dizia os pais: confirme em outro papel que é a mesma pessoa. Testado com um passaporte, em 28/12/2026. Dica de [renatoppinheiro](https://github.com/renatoppinheiro), no [PR 147](https://github.com/jotage0410/genealogia-brasil/pull/147) |
| Índices do Arquivo Público, em PDF, na página de [bases de dados](https://www.ba.gov.br/fpc/base-de-dados) | Inventários (mais de 70 mil processos), testamentos, terras, cíveis, crimes, casamentos, aposentadorias, livros de notas | Só índice. `ferramentas/indice_apeb.py` põe um processo por linha |
| [Anais do Arquivo Público](http://www.atom.fpc.ba.gov.br/index.php/anais-do-arquivo-publico/digitalobject/browse?sort=alphabetic) | 80 arquivos em PDF, sem código. Alguns trazem resumo de inventários e tutelas de uma vila inteira | O número no nome do arquivo não é o do volume |
| [Escrituras de Salvador, projeto EAP703](https://eap.bl.uk/project/EAP703) | Livros de notas antigos, fotografados com a Biblioteca Britânica | O índice por nome é do Arquivo Público. Pede verificação humana uma vez; depois vá devagar |
| [Acervo do Tribunal de Justiça](https://acervo.tjba.jus.br/ConsultaWeb) | Diário Oficial e Diário da Justiça antigos, com busca por frase | Edital de casamento, eleitor, nomeação, recurso trabalhista. Cada volume é um PDF: anote o volume e a página |
| [Hemeroteca, por estado](https://memoria.bn.gov.br/hdb/uf.aspx) | Jornais de Salvador e do interior | O nome do jornal pode não trazer a cidade |
| Braz do Amaral, [*Historia da Bahia do Imperio á Republica*](https://www2.senado.leg.br/bdsf/handle/id/660943) | O que aconteceu em cada governo | Para dar contexto à história |

Livros, almanaques e jornais da Bahia, um por um: [lista.md](lista.md).

## Índice de inventários: como tirar proveito
- Procure nas duas colunas de nomes.
- Os acentos saem trocados no texto do PDF. Busque por pedaços sem acento, ou use o script.
- O arquivo renumerou o índice entre uma versão e outra. Anote a versão, e também estante, caixa, maço e documento.
- O índice de testamentos dá livro e folha.

## No Arquivo Público, em Salvador
Protocolo de setembro de 2026. Confira antes de ir na [página de serviços](https://www.ba.gov.br/fpc/arquivo-publico-servicos).
- Não faz pesquisa a distância.
- Consulta só com agendamento, de pelo menos 3 dias úteis, e confirmação por e-mail.
- Até 15 processos por pedido.
- Pode fotografar, sem flash. Leve luvas.

Vá com o pedido pronto (`modelos/PEDIDO-ARQUIVO.md`).

## Igreja
O que não está no FamilySearch pode estar na cúria. A diocese de hoje pode não ser a da época: muita paróquia do interior era de Salvador.

A cúria de Salvador guarda também os processos de ordenação, no [Laboratório Eugênio Veiga](https://www.ucsal.br/lev/), da UCSal. Neto ou sobrinho padre é um atalho: o processo investigava a família e costuma dizer pais, avós e de onde vieram.

## Fora de Salvador
- **Cachoeira, Nudoc da UFRB:** acervo da comarca de Maragogipe, 1804 a 1980, com inventários, livros de tabelião e habilitações de casamento ([relato da equipe](https://portal.febab.org.br/cbbd2019/article/view/1981)). Não fomos lá.
- **Xique-Xique e médio São Francisco, século 19:** a tese [Entre vazantes, caatingas e serras](https://repositorio.ufba.br/handle/ri/11248), de Elisangela Oliveira Ferreira (UFBA, 2008), em três PDFs grátis. Conta casamentos, terras e brigas de família. Tire o texto, procure os sobrenomes e leia as notas de rodapé: elas dizem em que maço do Arquivo Público está cada inventário. Vale como livro: falta ver o documento, e há gente com o mesmo nome. Dica de [moreiralud](https://github.com/moreiralud), na [issue 33](https://github.com/jotage0410/genealogia-brasil/issues/33).
- **Paratinga (já foi Urubu e Rio Branco):** o livreto [Paratinga: História e Tradição](https://www.introvertendo.com.br/wp-content/uploads/2023/06/Paratinga-Historia-e-radicao-1990.pdf), de 1990, tem nas últimas páginas a lista de intendentes e prefeitos do século 20. Serve para conferir a história do parente prefeito. A lista não tem datas, e nome igual não prova que é a mesma pessoa: siga pelo jornal e pelo diário oficial. Dica de [moreiralud](https://github.com/moreiralud), na [issue 32](https://github.com/jotage0410/genealogia-brasil/issues/32).
- **Jiquiriçá, casamentos de 1899 a 1905:** no FamilySearch, estão no grupo de imagens 4897668 (Livro-10), que a etiqueta diz ser de 1929 a 1932. Pelo catálogo, parece que esses anos faltam entre o Livro-04 (1894 a 1899) e o Livro-06 (1906 a 1916). Na busca de texto completo, preencha o número do grupo de imagens (DGS) com 4897668 e, em palavras-chave, o sobrenome com + na frente. Em 28/12/2026 abrimos assentos de 1899 a 1905. Não folheamos o filme inteiro, e a transcrição automática erra nomes: zero ali não prova que o casamento não existe.
- **São Félix, [Arquivo Municipal](https://arquivomunicipaldesaofelix.blogspot.com):** jornais e papéis do Recôncavo.

## Cuidados daqui
- No interior, o escrivão errava muito. Refaça os zeros com letra trocada e sobrenome no lugar do nome.
- Freguesia com o mesmo santo existe em várias vilas. Leia o assento até o fim.
- Morte recente no interior costuma estar no fórum da comarca.
- **Acervo do TJBA (Diário Oficial da Bahia):** a busca por frase às vezes devolve volumes onde as palavras aparecem separadas em páginas diferentes; abra o PDF e confira com Ctrl+F. Antes de 1927, o Diário Oficial quase não publica proclamas de casamento. Já o Boletim Eleitoral de 1937 no DOE-BA traz filiação, data de nascimento, profissão e endereço do eleitor (as listas de 1946 a 1952 estão em [jornais](../metodos/09-jornais.md)). Testado em dezembro de 2026. Dica de [rafaelss95](https://github.com/rafaelss95), no [PR 139](https://github.com/jotage0410/genealogia-brasil/pull/139).
- **Processos de Aposentadoria no SICRO (Arquivo Público):** a coluna de data final do índice marca o ano de inclusão no sistema (como 2018), e não a data real do processo. Exemplo inventado: um processo de aposentadoria de Bento Jatobá listado com data final 2018 pode ser dos anos 1930 ou 1940; não descarte o resultado pela data final. Testado em dezembro de 2026. Dica de [rafaelss95](https://github.com/rafaelss95), no [PR 139](https://github.com/jotage0410/genealogia-brasil/pull/139).

## Falta escrever
Cúrias do interior, arquivos municipais, Santa Casa, irmandades, fóruns do sertão, sul e oeste. Contribua.
