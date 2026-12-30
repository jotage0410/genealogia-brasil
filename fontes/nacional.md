# Fontes para o país todo

Legenda: **usado** = pesquisamos nela. **conferido** = o endereço abriu em 26/12/2026, mas ainda não pesquisamos a fundo. **não testado** = conhecida, falta conferir.

Livros, almanaques, jornais e índices, um por um: [lista.md](lista.md).

## Base de tudo

| Fonte | Para quê | Acesso | Situação |
|---|---|---|---|
| [FamilySearch](https://www.familysearch.org/pt/) | Igreja, cartório, imagens, árvore coletiva | Conta grátis. Parte só em [centro FamilySearch](https://www.familysearch.org/pt/centers/locator) | usado |
| [Hemeroteca Digital](https://memoria.bn.gov.br/hdb/uf.aspx) | Jornais de todo o país | Grátis, com código de verificação | usado |
| [Registro Civil](https://www.registrocivil.org.br) | Pedir certidão | Pago | usado só para pedido |
| [Cartórios do Brasil](https://transparencia.registrocivil.org.br/cartorios) | Achar o cartório da cidade | Grátis | conferido |
| [Nomes no Brasil, IBGE](https://censo2022.ibge.gov.br/nomes/) | Escolher onde começar a busca quando se conhece o sobrenome, mas há dúvida sobre o município. No Censo de 2022, escolha **Sobrenome**, digite uma grafia por vez e compare a frequência em cada município com o tamanho da população. | Grátis. [Dados públicos do IBGE](https://servicodados.ibge.gov.br/api/v3/nomes/2022/localidade/0/ranking/sobrenome) sem cadastro nem código | Em 29/12/2026, conferimos a mesma grafia nas tabelas do país, do estado e de municípios. O censo indica residência em 2022. A família pode ter vindo de outro lugar e as frequências baixas podem ficar de fora. Dica de [lucasguerras](https://github.com/lucasguerras), no [PR 562](https://github.com/jotage0410/genealogia-brasil/pull/562) |
| [CNF Brasil](https://www.falecidosnobrasil.org.br/) | Achar o óbito de quem morreu nos últimos anos, quando o FamilySearch ainda não indexou. Devolve cidade e UF do óbito, a data e o **primeiro nome da mãe**: uma geração acima, de graça | Grátis. Pede verificação humana, que é a pessoa quem faz. "Ver Cartório" vem desabilitado. **Só cobre óbito do ano 2000 para cá**, e a cobertura **muda muito de município para município**: antes de concluir algo de uma busca vazia, procure um primeiro nome muito comum na mesma cidade e veja quantos voltam. [Cuidado: são dois formulários](#cnf-brasil-cuidado-ele-tem-dois-formulários) | usado |

### CNF Brasil: cuidado, ele tem dois formulários
O Cadastro Nacional de Falecidos cobre óbitos **de 2000 em diante**, e a cobertura muda de município para município. Quando acha, devolve a cidade, a data do falecimento e **o primeiro nome da mãe**, que costuma ser um nome novo na árvore. O botão "Ver Cartório" é pago e fica desabilitado, mas com a cidade e a data o cartório já localiza a certidão pelo índice.

O site tem dois campos de busca, e eles não se comportam igual:

1. O da **página inicial** fica atrás de uma verificação Cloudflare, que leva uns 20 segundos. Quem marca a verificação é a pessoa, nunca o Claude.
2. O repetido no alto da **página de resultado** (`resultado2.php`) tem dois defeitos. Antes de a verificação passar pela primeira vez na sessão, ele devolve "Nenhum resultado encontrado" para **qualquer** nome, inclusive um que existe. E, depois, ele pode devolver a contagem nova e, abaixo dela, **a ficha da busca anterior**.

**Como usar:** faça toda busca pela página inicial, e depois de cada uma **confira se o nome na ficha é o que você pediu**. Se não for, refaça pela página inicial.

**Exemplo inventado:** você procura `JOAQUIM BENEDITO ARAGÃO` e logo depois `MARIA ARAGÃO ROCHA` no formulário de resultado. As duas podem mostrar a ficha do Joaquim. Pela página inicial, cada uma mostra a sua.

**O que voltou no teste, em 28/12/2026:** três nomes, dois existindo na base e um não. O zero falso antes da verificação apareceu em todos os três; a ficha grudada da busca anterior, em um.

**Quando engana:** a contagem no alto pode estar certa enquanto a ficha mostrada está errada, então não confie na contagem sozinha. E, como o site começa em 2000, zero não quer dizer que a pessoa esteja viva: pode ter morrido antes. Antes de concluir, teste o zero com um primeiro nome comum na mesma cidade. Dica de [araujogbs](https://github.com/araujogbs), no [PR 97](https://github.com/jotage0410/genealogia-brasil/pull/97).

### CNF Brasil: ele procura pelo começo do nome
Esta armadilha faz perder gente na base, e nada na tela avisa.

A busca olha o **começo do nome**. Digitar `SILVA` traz SILVANETE, SILVANA e SILVANO, e **não traz** quem tem "da Silva" no fim. Escreva o nome **desde a primeira palavra**. O mínimo é de três letras: com menos, abre um aviso.

**Isso vale para uma palavra só.** Com **duas ou mais**, e a caixa "Busca pelo nome exato" desmarcada, o site procura cada palavra em qualquer parte do nome. `BENTO JATOBA` acha "Bento Curió Jatobá". Não sabe o sobrenome do meio? Dê o prenome e o sobrenome que não muda. Dica de [carcaralivre](https://github.com/carcaralivre), na issue [468](https://github.com/jotage0410/genealogia-brasil/issues/468).

**A cidade está na base, e até que ano?** Filtre a cidade e busque um **prenome** comum, nunca um sobrenome. A lista vem da mais nova para a mais antiga: a data do primeiro resultado diz até quando a base vai ali. Exemplo inventado: Bento morreu em 2021. `JATOBA` sozinho dá zero, e parece que a cidade não está lá. `MARIA` dá 86, e o mais novo é de 2019. A base para antes da morte dele, então o zero não prova nada. Testado em 29/12/2026, numa cidade do Maranhão.

Mais coisas vistas nos testes:
- Passou de 5 resultados? Use a **seta verde** do rodapé. Digitar o número da página e teclar Enter não faz nada.
- Na página de resultado, **o filtro de estado e cidade funciona**, mas só se o nome for escrito de novo ali. Continue conferindo se a ficha é de quem você pediu.
- O endereço de uma página de resultado **não abre de novo por link**: volta para a página inicial. Para passar de página, clique.
- A verificação do Cloudflare na maioria das vezes passa sozinha. Quando aparece a caixinha "Verify you are human", quem marca é a pessoa.

**Exemplo inventado:** você procura **Bento Jatobá**, falecido numa cidade pequena. Nome exato: zero. Então filtra a cidade e busca "MAR", que pega Maria, Mário e Marcos: voltam só 3 registros, todos depois de 2015. Isso não diz que Bento está vivo. Diz que a base tem muito pouco daquela cidade.

**Testei** em 29/12/2026: busquei pela página inicial e pela de resultado, com nome exato e solto, com e sem filtro de cidade. O teste de cobertura com um começo de nome comum devolveu milhares no país e **três** na cidade pequena.

**Quando engana:** a pessoa parece não existir quando só faltou escrever o nome desde o início. E o zero de uma cidade pequena parece prova de que não houve óbito, e não é. Dica de [araujogbs](https://github.com/araujogbs), no [PR 245](https://github.com/jotage0410/genealogia-brasil/pull/245).

## Arquivos e bibliotecas

| Fonte | Para quê | Situação |
|---|---|---|
| [SIAN, Arquivo Nacional](https://sian.an.gov.br) | Estrangeiros, naturalização, terras, governo | conferido |
| [Outras bases do Arquivo Nacional](https://www.gov.br/arquivonacional/pt-br/servicos/bases-de-dados/bases) | Acervo judiciário do Rio (casamentos, inventários, "Escravos"), ofícios de notas do Rio, portugueses de 1808 a 1842 | página conferida; algumas bases fora do ar no dia |
| [Projeto Resgate](https://resgate.bn.gov.br) | Papéis do Brasil colônia guardados em Lisboa, por capitania | conferido |
| [DIBRARQ, Arquivo Nacional](https://dibrarq.arquivonacional.gov.br/) | Achar qual arquivo guarda um acervo, por município, instituição ou assunto. É diretório de arquivos, não índice de pessoas | o endereço abriu em 29/12/2026 e pediu código de verificação, que é a pessoa quem digita. Falta testar a busca. Dica de [lulibrbs-lgtm](https://github.com/lulibrbs-lgtm), no [PR 239](https://github.com/jotage0410/genealogia-brasil/pull/239) |
| [Biblioteca Digital do Senado](https://www2.senado.leg.br/bdsf) | Livros raros em PDF | usado. Pode pedir verificação: a pessoa baixa |
| [Biblioteca Digital da Câmara](https://bd.camara.leg.br) | Annaes dos deputados, com eleição contestada e nomes do interior | usado |
| [Brasiliana, USP](https://digital.bbm.usp.br) | Livros raros, dicionário de Sacramento Blake | usado |
| [SciELO Livros](https://books.scielo.org) | Livros acadêmicos abertos | usado |
| [Memória Estatística do Brasil](https://archive.org/details/memoriaestatisticadobrasil) | Relatórios de presidente de província, ministérios e censos, de todos os estados | usado |
| [Obras raras, UFRJ](https://bdor.sibi.ufrj.br/) | Viajantes, história regional | conferido |
| [Internet Archive](https://archive.org) | Relatórios de província, almanaques, índices de arquivo | usado |
| [Endangered Archives, Biblioteca Britânica](https://eap.bl.uk) | Arquivos brasileiros fotografados: cartórios, paróquias | usado. Pede verificação humana |
| Ficha da carteira de trabalho, [acervo da DRT-RS na UFPel](https://wp.ufpel.edu.br/acervosdocumentaisndh/delegacia-regional-do-trabalho/) | Só Rio Grande do Sul, [1933 a 1968](https://anais-siiepe.ufpel.edu.br/2024/CH_05150.pdf): cerca de 630 mil fichas, com pais, data e lugar de nascimento, estado civil, número de filhos, endereço, profissão, firma e foto. Umas 46 mil, de 1933 a 1944, estão num banco de dados | página conferida. Pergunte ao [núcleo, em Pelotas](https://wp.ufpel.edu.br/ndh/contato/): não sabemos se atende à distância |
| [Diário Oficial da União](https://pesquisa.in.gov.br/imprensa/core/start.action) | Nomeação, aposentadoria, naturalização. **A [busca por texto](https://www.in.gov.br/consulta/-/buscar/dou) não acha nada de 1964 a 1990:** esses anos só se leem por data, página a página. Zero ali não quer dizer que a pessoa não saiu no diário | conferido. Em 28/12/2026, um nome de controle que saiu no diário nos anos 1970 deu zero de 1970 a 1990 e achou atos de 2018 a 2024 |
| [*Brasil: Nunca Mais*](https://www.marxists.org/portugues/tematica/livros/nunca/03.htm), cópia em PDF dos tomos | Presos políticos e processos da Justiça Militar, 1964 a 1979: quadros com os denunciantes, os agentes citados e o número de cada processo ("BNM"), e trechos dos depoimentos. Serve para parente já falecido que foi preso, processado ou citado. Passo a passo em [Brasil: Nunca Mais](#brasil-nunca-mais-do-quadro-ao-depoimento) | pesquisado em 28/12/2026, com o site do BNM Digital fora do ar |
| [Justiça Aberta, CNJ](https://justicaaberta.cnj.jus.br/produtividade-e-localizacao-de-serventias-extrajudiciais) | Todo cartório em funcionamento, inclusive os de distrito: endereço, telefone, e-mail, horário, **data de criação** e **que cartório fechado ele recolheu**. [Passo a passo](#justiça-aberta-para-onde-foi-o-livro-do-cartório-que-fechou) | testado em 29/12/2026. Grátis, sem login |
| [CNEFE do IBGE](#cnefe-o-comércio-que-a-família-lembra) | Procurar um estabelecimento pelo nome ou pela rua nos censos de 2010 e 2022 | testado em 29/12/2026. Grátis, sem cadastro |
| [ViaCEP](https://viacep.com.br) | As ruas com o sobrenome da família, em cada cidade. A lei que deu o nome costuma vir com uma biografia. [Passo a passo](#viacep-a-rua-com-o-sobrenome-da-família) | testado em 28/12/2026. Grátis, sem login |
| [Dicionários biográficos do CPDOC, FGV](https://cpdoc.fgv.br/acervo/dicionarios) | Parente com cargo público de 1889 para cá: deputado, senador, ministro, governador, diplomata, militar. O verbete costuma dar nascimento, pais, casamento e a carreira. [Passo a passo](#cpdoc-o-parente-que-teve-cargo-público) | testado em 29/12/2026. Grátis, sem login |

### Justiça Aberta: para onde foi o livro do cartório que fechou
Serve quando a certidão ou a família cita o cartório de um distrito, e ele não existe mais. O cadastro do Conselho Nacional de Justiça diz quem ficou com os livros.

1. Abra a [consulta de cartórios](https://justicaaberta.cnj.jus.br/produtividade-e-localizacao-de-serventias-extrajudiciais). Escolha **UF** e **Município** e clique em **Pesquisar**. Não precisa de login.
2. A lista traz os cartórios do município, os da sede e os dos distritos. Olhe a **Atribuição**: nascimento, casamento e óbito ficam em "Registro Civil das Pessoas Naturais".
3. O do distrito não está na lista? Clique na **lupa** da coluna **Dados**, em cada cartório de registro civil da cidade, e leia o quadro **Acervos recolhidos**. É ali que aparece o cartório fechado.
4. Anote o telefone e o e-mail da ficha. É a quem se pede a certidão.

Exemplo de verdade, sem família nenhuma: em Itapeva, São Paulo, a lista tem quatro cartórios, e nenhum é o do distrito de Guarizinho. A ficha do registro civil da sede mostra que ele recolheu esse acervo.

**Tem uma certidão nova na mão?** Os seis primeiros números da matrícula são o código do cartório. Ponha os seis, sem ponto nem traço, no fim deste endereço e a ficha abre direto: `https://justicaaberta.cnj.jus.br/produtividade-serventia-extrajudicial/115857` é a de Itapeva.

*Engana:*
- A **data de criação** é a do cartório que está ali hoje. Pode haver livro mais antigo, vindo de outro cartório, ou livro perdido.
- O código do cartório fechado não abre ficha: responde "Nenhum dado do cartório encontrado".
- Quadro vazio não prova que nenhum cartório fechou ali. Pergunte ao registro civil da sede.

Testado em 29/12/2026, em três cidades: Diamantina, com 15 cartórios, e Jundiaí, com nove, não têm acervo recolhido; Itapeva tem quatro, um deles com o acervo de outro. Dica de [viniciusdsandrade](https://github.com/viniciusdsandrade), no [PR 313](https://github.com/jotage0410/genealogia-brasil/pull/313).

### CNEFE, o comércio que a família lembra

O Cadastro Nacional de Endereços para Fins Estatísticos do IBGE ajuda a localizar uma loja mesmo quando a família só lembra o ramo e a rua.

1. No [CNEFE de 2022](https://ftp.ibge.gov.br/Cadastro_Nacional_de_Enderecos_para_Fins_Estatisticos/Censo_Demografico_2022/Arquivos_CNEFE/CSV/Municipio/), abra a pasta do estado e baixe o ZIP do município. Abra o CSV com ponto e vírgula como separador. Busque o nome ou a atividade em `DSC_ESTABELECIMENTO`. Confira a rua em `NOM_SEGLOGR` e o número em `NUM_ENDERECO`.
2. No [CNEFE de 2010](https://ftp.ibge.gov.br/Cadastro_Nacional_de_Enderecos_para_Fins_Estatisticos/Censo_Demografico_2010/), abra a sigla do estado. Procure os ZIPs que começam pelos sete dígitos do código do município. Pode haver mais de um. No TXT de largura fixa, a descrição fica nas posições 474 a 513, conforme o [leiaute](https://ftp.ibge.gov.br/Cadastro_Nacional_de_Enderecos_para_Fins_Estatisticos/Censo_Demografico_2010/Layout.zip).
3. Anote ano, arquivo e linha de cada estabelecimento. Descarte os dados das moradias.

**Exemplo inventado.** A Sapataria do Ipê aparece em 2022. Em 2010, no mesmo número, está escrito só “sapataria”. Procure um anúncio da época para conferir o nome.

**Teste de 29/12/2026.** A comparação por rua e número localizou um comércio com descrição genérica em um censo e nome no outro. Os arquivos abriram sem cadastro nem código. O endereço pode mudar de número. A coincidência, por si só, não demonstra quem era o dono nem que a loja funcionou ali durante todo o intervalo. Dica de [rhacius](https://github.com/rhacius), no [PR 558](https://github.com/jotage0410/genealogia-brasil/pull/558).

### ViaCEP: a rua com o sobrenome da família
Serve para achar parente que virou nome de rua, no começo da pesquisa ou quando o ramo travou. O [ViaCEP](https://viacep.com.br) lista as ruas de uma cidade que têm CEP próprio.

1. Abra `https://viacep.com.br/ws/UF/CIDADE/SOBRENOME/json/`, trocando o que está em maiúsculas. Cidade e sobrenome precisam de três letras ou mais. Espaço no nome vira `%20`.
2. Repita com cada grafia do sobrenome e com as cidades vizinhas.
3. Veio uma rua? Procure "denomina" e o nome dela no site da câmara municipal, ou peça a lei à câmara. A justificativa do projeto costuma contar quem foi a pessoa.
4. Compare a biografia com o que a família conta.

Exemplo inventado: `https://viacep.com.br/ws/SP/Vila%20do%20Cedro/Jatoba/json/` traz a Rua Bento Jatobá. A justificativa da lei diz que ele era ferreiro, filho de Rita Curió, e chegou em 1902.

*Engana* em cidade pequena com um CEP só: volta zero mesmo tendo a rua. A busca acha pedaço de palavra, e "Silva" traz também "Silvana". Quem dá nome à rua pode ser só do mesmo sobrenome. A justificativa pode citar gente viva: não copie esses dados.

Testado em 28/12/2026. Um sobrenome raro, numa cidade média, trouxe 5 ruas e praças. Um sobrenome comum trouxe 50, que é o limite de cada busca. Dica de [pedronalis](https://github.com/pedronalis), no [PR 174](https://github.com/jotage0410/genealogia-brasil/pull/174).

### O projeto de lei que deu o nome à rua
A lei diz o número, a data e o vereador. O **projeto** traz a justificativa, com a biografia do homenageado: nascimento, pais, cônjuge, ofício, morte e, às vezes, a certidão de óbito anexa.

1. Veja que sistema a câmara usa. O SAPL tem endereço como `sapl.CIDADE.sp.leg.br` e consulta aberta, sem login. No fim dele, escreva `/api/norma/normajuridica/?ementa__icontains=SOBRENOME` para as leis e `/api/materia/materialegislativa/?ementa__icontains=SOBRENOME` para os projetos.
2. No SIAVE, abra o menu Proposituras e use o campo Assunto. O processo traz os anexos e o projeto, com a justificativa.
3. Não sabe a cidade? O [legislacaodigital.com.br](https://legislacaodigital.com.br) procura no texto das leis de muitas.
4. Em Campinas, a biografia da rua também está no [Centro de Memória da Unicamp](sao-paulo.md).

Exemplo inventado: "Rua João Jatobá" leva a uma lei de 2015, e o projeto diz "nasceu em 1931, filho de Pedro Jatobá e Maria Imbuia, comerciante".

*Engana* porque projeto de antes de 2000 quase nunca está digitalizado: só a ementa e a tramitação. A lei sozinha não traz biografia, e o mesmo sobrenome em outra cidade costuma ser outra família. A justificativa pode citar gente viva: não copie esses dados. Testado em 28/12/2026 em duas câmaras do interior de São Paulo, uma de cada sistema. Dica de [helommr](https://github.com/helommr), no [PR 165](https://github.com/jotage0410/genealogia-brasil/pull/165).

### Brasil: Nunca Mais: do quadro ao depoimento
Os processos estão resumidos no [BNM Digital](https://bnmdigital.mpf.mp.br), do Ministério Público Federal. Ele estava fora do ar em 28/12/2026. Dá para fazer o caminho sem ele:

1. No Tomo II, vol. 3 ([04.pdf](https://www.marxists.org/portugues/tematica/livros/nunca/04.pdf)), os quadros listam agentes e órgãos citados. Cada linha traz o lugar, o ano, o **número do denunciante** e o **número do processo** (BNM).
2. O Tomo V tem os trechos dos depoimentos: "A Tortura" e "As Torturas", vols. 1 a 3 ([07.pdf](https://www.marxists.org/portugues/tematica/livros/nunca/07.pdf), [08.pdf](https://www.marxists.org/portugues/tematica/livros/nunca/08.pdf), [09.pdf](https://www.marxists.org/portugues/tematica/livros/nunca/09.pdf)). O vol. 1 tem a lista numerada dos denunciantes: ache ali o nome que corresponde ao número.
3. Procure esse nome nos vols. 2 e 3. Cada trecho vem com profissão, idade, ano, lugar, número da apelação no Superior Tribunal Militar, volume e folhas.
4. O resumo do processo ainda pode ser lido no [Internet Archive](https://web.archive.org/web/2020/http://bnmdigital.mpf.mp.br/): no nosso teste, o endereço tinha a forma `bnmdigital.mpf.mp.br/sumarios/PASTA/NUMERO.html`.

Os PDFs são imagem: passe pela leitura automática (`ferramentas/pdf_texto.py`) e procure o número.

**Exemplo inventado:** o quadro cita um agente "Bento", denunciante 9999, processo BNM 123. Na lista do vol. 1, o 9999 é Rita Curió. No vol. 3 está o trecho do depoimento dela, e o resumo do BNM 123 dá a organização, os acusados e as datas.

**Quando engana:** a leitura automática erra número (no teste, trocou um dígito do número da apelação): confira na imagem. Agente aparece muitas vezes por apelido ou codinome, sem sobrenome: nome igual não é a mesma pessoa. Muita gente citada ali está viva, e os trechos contam tortura: não pesquise quem está vivo nem publique o que leu. Testado em 28/12/2026 com um caso, do quadro até o depoimento, conferido na imagem. Dica de [helommr](https://github.com/helommr), no [PR 165](https://github.com/jotage0410/genealogia-brasil/pull/165).

### CPDOC: o parente que teve cargo público

São verbetes biográficos escritos por pesquisadores da FGV. Servem para achar os pais, a cidade e a data de nascimento de quem passou pela política ou pela diplomacia, e para saber em que cidade procurar o batismo dos filhos. São dois caminhos, conforme a época.

**De 1930 para cá:**
1. Abra a [busca do CPDOC](https://www18.fgv.br/cpdoc/acervo/arquivo).
2. No campo "Acervos", troque "TODOS" por "Verbete". Sem isso vêm fotos, cartas e entrevistas junto.
3. Em "Busca", escreva nome e sobrenome **sem aspas** e clique em "Buscar".
4. O título vem com o sobrenome primeiro. Não apareceu? Troque a grafia: Oswaldo por Osvaldo, Paes por Pais, Mello por Melo.

**De 1889 a 1930:** cada verbete é um PDF. Procure em um buscador da internet o nome com as palavras `CPDOC verbete Primeira República`. Dá também para montar o endereço, com o sobrenome em maiúsculas: `https://cpdoc.fgv.br/sites/default/files/verbetes/primeira-republica/SOBRENOME, Nome.pdf`.

**Exemplo inventado:** a família diz que Bento Jatobá foi deputado em 1915. O PDF "JATOBÁ, Bento" conta que ele nasceu em Vila das Aroeiras, filho de Rita Curió. O próximo passo é o livro de batismos de Vila das Aroeiras.

**Testei** em 29/12/2026, com nomes públicos. Oswaldo Aranha, no filtro "Verbete": com aspas vieram 3 verbetes e nenhum era o dele. Sem aspas vieram 380, e o dele era o segundo, escrito "Osvaldo". Com "Osvaldo" ele veio em primeiro. Os PDFs de Rui Barbosa e de Nilo Peçanha abriram pelo endereço montado e trazem os pais dos dois.

*Engana* porque a busca com aspas dá zero ou erra a pessoa, e o verbete usa grafia moderna e nome curto. É texto de pesquisador, não registro de época: vale como pista forte, e a data ainda pede o batismo ou o cartório. Quem só foi vereador ou funcionário quase nunca está lá. Dica de [saiintbrisson](https://github.com/saiintbrisson), no [PR 369](https://github.com/jotage0410/genealogia-brasil/pull/369).

### Dossiê de tombamento: a história da cidade, com a página do livro
Serve quando você já sabe a cidade e o cartório e a igreja não têm o ano. Para tombar uma capela ou uma fazenda, a prefeitura conta a história do lugar: primeiros sesmeiros, famílias, donos de fazenda, fotos. O melhor está nas **notas de rodapé**, que citam livro local, edição e página.

1. No site da prefeitura, procure "tombamento", "patrimônio cultural" ou "inventário de proteção".
2. Baixe o PDF e procure o sobrenome, a fazenda e o bairro rural com Ctrl+F.
3. Anote os livros citados e peça a página numa biblioteca.

Exemplo inventado: o dossiê diz que a família Jatobá doou o terreno da capela e cita "PRADO, 1981, p. 191". Agora você sabe o livro e a página.

*Engana* porque é história para justificar o tombamento, e não genealogia: vale como pista. O mesmo trecho é copiado de um dossiê para outro, então cinco citações podem ser uma só. Nem toda prefeitura publica. Em 29/12/2026 abrimos seis, de Paraguaçu, no sul de Minas: um sobrenome da região voltou, ligado a uma sesmaria. Dica de [mariliarls](https://github.com/mariliarls), na issue [488](https://github.com/jotage0410/genealogia-brasil/issues/488).

### Decretos federais: a busca lê o texto inteiro
A [busca de legislação da Câmara](https://www.camara.leg.br/legislacao/busca) lê o corpo do decreto, e não só o resumo. Serve para achar **fazenda, córrego e povoado** em autorizações de pesquisa mineral, que descrevem o terreno e às vezes citam a casa de um morador como marco.

1. Abra a busca e escreva **uma palavra só**, a mais rara: o nome do córrego, da fazenda ou um sobrenome incomum.
2. Escolha o tipo "Decreto" e, se puder, o ano ou o intervalo de datas.
3. Abra o resultado. Se vier só o resumo, clique em "Publicação Original": é onde está o texto inteiro.
4. Ache a palavra com Ctrl+F e leia os marcos do terreno.

**Exemplo inventado:** "Jatobazinho" traz um decreto de 1941 que mede o terreno "a partir da casa de Simão Curió". Ele morava ali naquele ano.

*Engana* de três jeitos:

- **Duas palavras não se somam.** O site traz o que tem uma **ou** outra. Para cruzar nome e lugar, busque um e procure o outro no texto.
- **As aspas deram erro** nas vezes em que testei, em 27/12/2026.
- **O decreto raramente diz o dono da terra.** Dos que li, quase todos falavam só em "terras de domínio particular" ou "devolutas".

**O que testei:** "Papáyá", nome de um córrego, trouxe um decreto só, o certo, em 27/12/2026. Uma palavra inventada deu zero, em 29/12/2026. Dica de [olucasfarias](https://github.com/olucasfarias), no [PR 618](https://github.com/jotage0410/genealogia-brasil/pull/618).

## Escravidão

| Fonte | Para quê | Situação |
|---|---|---|
| [Slave Societies Digital Archive](https://archive.slavesocieties.org/?collection=brazil) | Livros de igreja e inventários fotografados; serve de espelho aberto do EAP627 de São João do Cariri-PB, sem verificação humana. Detalhes no [guia da Paraíba](paraiba.md) | usado |
| [Cartas de alforria da Bahia](https://dataverse.harvard.edu/dataset.xhtml?persistentId=doi:10.7910/DVN/LIIZXU) | Planilha, 1800 a 1850 | não testado: o site pediu verificação |
| [Slave Voyages](https://www.slavevoyages.org) | Viagens do tráfico | conferido |

Veja também [metodos/10-escravidao.md](../metodos/10-escravidao.md).

## Imigração
Lista própria em [metodos/11-imigrantes.md](../metodos/11-imigrantes.md).

## Quem pesquisa genealogia no Brasil

| Quem | O que oferece | Situação |
|---|---|---|
| [Colégio Brasileiro de Genealogia](https://cbg.org.br) | A melhor [lista de links](https://cbg.org.br/links-uteis) que achamos, com cemitérios de dezenas de cidades | conferido |
| [ASBRAP](https://www.asbrap.org.br) | Associação de pesquisadores, revista | conferido |
| [Projeto Compartilhar](http://www.projetocompartilhar.org/) | Inventários e testamentos transcritos, São Paulo e Minas | conferido |
| [IHGB](https://www.ihgb.org.br) | Revista desde 1839, arquivo | conferido |

## Donos de fábrica e oficina em 1920

O recenseamento de 1920 é conhecido pela lista dos donos de **terra**. Do mesmo censo saiu outra, a dos donos de **fábrica e oficina** do país inteiro: 13.336 estabelecimentos, em dois volumes. Serve para o antepassado que tinha serraria, olaria, curtume, sapataria, selaria, marcenaria, cervejaria ou tecelagem.

Cada linha traz o dono, o nome da casa, o município, a localidade (na cidade, muitas vezes com **rua e número**) e o que se fabricava ali. "Viuva Fulano", "Herdeiros de" e "& Filhos" também aparecem, e já dizem algo da família.

| Volume | Estado e página em que ele começa | Onde ler |
|---|---|---|
| I, de 1924 | Alagoas 4, Amazonas 24, Bahia 30, Ceará 60, Distrito Federal (a cidade do Rio) 78, Espírito Santo 176, Goiás 180, Maranhão 182, Mato Grosso 188, Minas 190, Pará 266, Paraíba 276, Paraná 292, Pernambuco 330, Piauí 356, Estado do Rio 360, Rio Grande do Norte 390 | [Internet Archive](https://archive.org/details/recensev1mento1924acr), com busca de palavra. Também em [PDF no IBGE](https://biblioteca.ibge.gov.br/visualizacao/livros/liv14642_1.pdf), só imagem |
| II, de 1925 | Rio Grande do Sul 4, Santa Catarina 114, São Paulo 162, Sergipe 412, Acre 426 | [PDF no IBGE](https://biblioteca.ibge.gov.br/visualizacao/livros/liv14642_2.pdf), 31 MB, só imagem |

Tudo grátis, sem login. O número da página é o impresso no alto do livro. No PDF, ela cai na mesma conta ou até três antes.

1. **Volume I:** abra no Internet Archive, clique na lupa e procure o sobrenome. Acento não faz diferença. Repita com a grafia da época (Souza, Luiz, Castello) e, se o nome começa com **F**, também com **P**: a máquina leu "Prancisco" 17 vezes.
2. Leia **duas páginas juntas**. A da esquerda tem o dono, a casa e o município. A da direita tem, na mesma altura, a rua e o que se fabricava.
3. **Volume II:** não tem busca. Vá à página do estado. Dentro dele a ordem é por ramo: tecido, couro, madeira, metal, barro, química, comida e bebida, roupa e calçado, móvel, construção, carroça e sela. O índice das páginas 431 a 434 diz onde está cada ramo em cada estado.
4. Achou? Com a rua e o número, procure o anúncio no almanaque e no jornal, e as escrituras no cartório de notas daquela cidade.

**Exemplo inventado:** a família diz que Bento Jatobá "tinha uma sapataria". Na parte de Minas, em roupa e calçado, está "Viuva Bento Jatobá, Casa Curió, Vila das Aroeiras". Na página ao lado: "Rua do Commercio, 12, Calçados". Já se sabe que Bento morreu antes de setembro de 1920, e em que rua procurar.

**Testei** em 29/12/2026. Li na imagem a primeira página de cada estado, nos dois volumes, e a tabela do livro soma mesmo 13.336. Depois procurei, no texto que a máquina fez do volume I, os 32 donos de uma página que eu já tinha lido na imagem: 30 vieram certos, e nos outros dois ela tinha trocado o F por P.

*Engana* porque só mostra quem era dono naquele dia: empregado não aparece, e o livro não diz que tamanho de oficina entrou. Zero não prova que a família não tinha uma. Nome igual não prova parentesco. E o "Distrito Federal" dali é a cidade do Rio, não Brasília. Dica de [t1zzo](https://github.com/t1zzo), no [PR 443](https://github.com/jotage0410/genealogia-brasil/pull/443).

## Listas de moradores
- São Paulo: [Maços de População](https://web.arquivoestado.sp.gov.br/web/digitalizado/textual/macos_populacao), 1765 a 1866, parte digitalizada. Casa por casa, com nome, idade, parentesco, cor e ocupação.
- Minas Gerais: listas nominativas da década de 1830, estudadas pela UFMG (Cedeplar). O endereço da base não abriu no dia da conferência. Há transcrição de 351 lugares no Minhas Origens: veja o [guia de Minas](minas-gerais.md).
- Recenseamento de 1920: o nome de cada dono de sítio e fazenda, município por município. [O volume de cada estado](#donos-de-terra-em-1920-o-volume-de-cada-estado).

### Donos de terra em 1920: o volume de cada estado

O recenseamento de 1º de setembro de 1920 imprimiu o nome de cada dono de sítio e fazenda, com o nome da propriedade ou do lugar. Nas colônias do Sul, o lugar muitas vezes é a **linha** ou a **picada** em que a família morava. Os municípios estão em ordem alfabética. Tudo grátis, sem login.

| Estado | Propriedades | Onde ler |
|---|---|---|
| Alagoas | 8.840, em 35 municípios | [Internet Archive](https://archive.org/details/recenseamento1920al) ou [IBGE](https://biblioteca.ibge.gov.br/visualizacao/livros/liv15299.pdf). [Guia](alagoas.md) |
| Bahia | 65.181, em 136 | volume 1, de Abrantes a Curaçá: [Internet Archive](https://archive.org/details/recenseamento1920ba1) ou [IBGE](https://biblioteca.ibge.gov.br/visualizacao/livros/liv17715_v1.pdf); 2, de Doutor Seabra a Muritiba: [Internet Archive](https://archive.org/details/recenseamento1920ba2) ou [IBGE](https://biblioteca.ibge.gov.br/visualizacao/livros/liv17715_v2.pdf); 3, de Nazaré a Wagner: [Internet Archive](https://archive.org/details/recenseamento1920ba3) ou [IBGE](https://biblioteca.ibge.gov.br/visualizacao/livros/liv17715_v3.pdf) |
| Ceará | 16.223, em 85 | [Internet Archive](https://archive.org/details/recenseamento1920ce) ou [IBGE](https://biblioteca.ibge.gov.br/visualizacao/livros/liv17714.pdf) |
| Distrito Federal, que era a cidade do Rio | 2.088, em 11 distritos. Mais da metade em Guaratiba | [Internet Archive](https://archive.org/details/recenseamento1920df) ou [IBGE](https://biblioteca.ibge.gov.br/visualizacao/livros/liv15308.pdf) |
| Espírito Santo | só achei o de Cachoeiro do Itapemirim | [Guia](espirito-santo.md) |
| Goiás | 16.634, em 49 | [Internet Archive](https://archive.org/details/recenseamento1920go) ou [IBGE](https://biblioteca.ibge.gov.br/visualizacao/livros/liv16371.pdf). [Guia](goias.md) |
| Mato Grosso | 3.484, em 21 | [Internet Archive](https://archive.org/details/recenseamento1920mt) ou [IBGE](https://biblioteca.ibge.gov.br/visualizacao/livros/liv15290.pdf) |
| Minas Gerais | quatro volumes | IBGE. [Guia](minas-gerais.md) |
| Pará | 26.907, em 54 | [Internet Archive](https://archive.org/details/recenseamento1920pa) ou [IBGE](https://biblioteca.ibge.gov.br/visualizacao/livros/liv15300.pdf) |
| Paraíba | 18.378, em 39 | [Internet Archive](https://archive.org/details/recenseamento1920pb) ou [IBGE](https://biblioteca.ibge.gov.br/visualizacao/livros/liv17723.pdf). [Guia](paraiba.md) |
| Pernambuco | 23.336, em 59 | [Internet Archive](https://archive.org/details/recenseamento1920pe) ou [IBGE](https://biblioteca.ibge.gov.br/visualizacao/livros/liv16382.pdf). [Guia](pernambuco.md#agreste-donos-de-terra-em-1920) |
| Rio de Janeiro | o estado, sem a capital | IBGE, só imagem. [Guia](rio-de-janeiro.md) |
| Rio Grande do Norte | 5.678, em 37 | [Internet Archive](https://archive.org/details/recenseamento1920rn) ou [IBGE](https://biblioteca.ibge.gov.br/visualizacao/livros/liv15289.pdf). [Guia](rio-grande-do-norte.md) |
| Rio Grande do Sul | 124.990, em 71 | volume 1, de Alegrete a Erechim: [IBGE](https://biblioteca.ibge.gov.br/visualizacao/livros/liv16383_v1.pdf); 2, de Estrela a Passo Fundo: [Internet Archive](https://archive.org/details/recen211920bras) ou [IBGE](https://biblioteca.ibge.gov.br/visualizacao/livros/liv16383_v2.pdf); 3, de Pelotas a São João do Montenegro: [IBGE](https://biblioteca.ibge.gov.br/visualizacao/livros/liv16383_v3.pdf); 4, de São José do Norte a Viamão: [Internet Archive](https://archive.org/details/recenseamento1920rs4) ou [IBGE](https://biblioteca.ibge.gov.br/visualizacao/livros/liv16383_v4.pdf). [Guia](rio-grande-do-sul.md) |
| Santa Catarina | 33.744, em 34 | [IBGE](https://biblioteca.ibge.gov.br/visualizacao/livros/liv16381.pdf). [Guia](santa-catarina.md) |
| Sergipe | 8.202, em 34 | [Internet Archive](https://archive.org/details/recenseamento1920se) ou [IBGE](https://biblioteca.ibge.gov.br/visualizacao/livros/liv15309.pdf). [Guia](sergipe.md) |

Não achei na internet os volumes do Acre, do Amazonas, do Maranhão, do Paraná, do Piauí e de São Paulo.

**Estado que não existia ainda:** Mato Grosso do Sul está no volume de Mato Grosso, com Santo Antônio do Rio Madeira, que hoje é Rondônia. Tocantins, Planaltina e Luziânia ("Santa Luzia") estão no de Goiás. Macapá, Mazagão e Amapá ("Montenegro") estão no do Pará.

1. Descubra o município **de 1920**: o sítio pode estar no nome de uma cidade vizinha. O `ferramentas/lugar.py` conta de quem o seu foi separado.
2. Abra o volume no Internet Archive, clique na lupa e procure **só o sobrenome**, com a grafia da época.
3. Não veio? **Leia as páginas do município.** O índice, quase sempre no fim do volume, diz em que página ele começa. São poucas: Corumbá tem três, Campo Grande tem doze.

Vale ler mesmo, porque a máquina erra bastante. Peguei uma página de cada volume, li os nomes na imagem e procurei um por um no texto:

| Página de | Vieram, no Internet Archive | Vieram, no PDF do IBGE |
|---|---|---|
| Cametá, Pará | 22 de 22 | 19 |
| São Sebastião do Caí, Rio Grande do Sul, volume 4 | 21 de 22 | 17 |
| Guaratiba, cidade do Rio | 24 de 28 | 20 |
| Cachoeira, Bahia, volume 1 | 19 de 23 | 10 |
| Couto Magalhães e Cristalina, Goiás | 16 de 20 | 12 |
| Limoeiro, Ceará | 16 de 25 | 18 |
| Santa Cruz, Rio Grande do Sul, volume 3 | não achei cópia | 13 de 23 |
| Aquidauana, Mato Grosso | **8 de 47** | **1** |

**Exemplo inventado:** a família veio da "Linha Aroeira", perto de Vila do Cedro. Na lista de Vila do Cedro estão Bento Jatobá, Pedro Jatobá e a viúva Rita Curió, um abaixo do outro, os três na "Linha Aroeira". Vizinho de lista costuma ser vizinho de cerca: procure os três no livro de batismos.

*Engana* porque só mostra quem era dono naquele dia. Quem arrendava, trabalhava para outro ou vendeu antes não aparece. Não traz pais, idade nem cônjuge, e nome igual não prova que é a mesma pessoa. Um zero na busca não prova nada em Mato Grosso, e prova pouco nos outros.

Testado em 29/12/2026. Dica de [t1zzo](https://github.com/t1zzo), no [PR 450](https://github.com/jotage0410/genealogia-brasil/pull/450).

## Sites pagos
MyHeritage, Ancestry e Geneall têm árvores de outras famílias e alguns índices. Olhe o catálogo do Brasil antes de pagar: boa parte é cópia do índice de outro site. Trate como pista.

**Geni e MyHeritage: quem abre é a pessoa, não o Claude.** Os [termos do Geni](https://www.geni.com/company/terms_of_use) proíbem agente de IA de acessar o site e proíbem dar a ele acesso à conta (seção de restrições a IA, letras B e C). Os do [MyHeritage](https://www.myheritage.com/terms-and-conditions) limitam a licença a uso pessoal, não comercial e humano (5.1). Para não pôr a conta em risco:
1. Se o Claude achar um link desses, passe o endereço para a pessoa e diga o que olhar.
2. Ela abre a ficha e conta o que leu.
3. O Claude procura o papel em outra fonte.

Exemplo inventado: uma árvore no Geni diz os pais de Bento Jatobá. A pessoa lê os nomes, e o Claude procura o batismo no FamilySearch. *Engana* porque termos mudam: confira a data. Lidos em 29/12/2026; do MyHeritage, só as seções 3 e 5. Dica de [AndreeBurlamaqui](https://github.com/AndreeBurlamaqui), no [PR 565](https://github.com/jotage0410/genealogia-brasil/pull/565).
