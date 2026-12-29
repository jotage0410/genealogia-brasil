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
| [CNF Brasil](https://www.falecidosnobrasil.org.br/) | Achar o óbito de quem morreu nos últimos anos, quando o FamilySearch ainda não indexou. Devolve cidade e UF do óbito, a data e o **primeiro nome da mãe**: uma geração acima, de graça | Grátis. Pede verificação humana, que é a pessoa quem faz. "Ver Cartório" vem desabilitado. **Só cobre óbito do ano 2000 para cá**, e a cobertura **muda muito de município para município**: antes de concluir algo de uma busca vazia, procure um sobrenome muito comum na mesma cidade e veja quantos voltam. [Cuidado: são dois formulários](#cnf-brasil-cuidado-ele-tem-dois-formulários) | usado |

### CNF Brasil: cuidado, ele tem dois formulários
O Cadastro Nacional de Falecidos cobre óbitos **de 2000 em diante**, e a cobertura muda de município para município. Quando acha, devolve a cidade, a data do falecimento e **o primeiro nome da mãe**, que costuma ser um nome novo na árvore. O botão "Ver Cartório" é pago e fica desabilitado, mas com a cidade e a data o cartório já localiza a certidão pelo índice.

O site tem dois campos de busca, e eles não se comportam igual:

1. O da **página inicial** fica atrás de uma verificação Cloudflare, que leva uns 20 segundos. Quem marca a verificação é a pessoa, nunca o Claude.
2. O repetido no alto da **página de resultado** (`resultado2.php`) tem dois defeitos. Antes de a verificação passar pela primeira vez na sessão, ele devolve "Nenhum resultado encontrado" para **qualquer** nome, inclusive um que existe. E, depois, ele pode devolver a contagem nova e, abaixo dela, **a ficha da busca anterior**.

**Como usar:** faça toda busca pela página inicial, e depois de cada uma **confira se o nome na ficha é o que você pediu**. Se não for, refaça pela página inicial.

**Exemplo inventado:** você procura `JOAQUIM BENEDITO ARAGÃO` e logo depois `MARIA ARAGÃO ROCHA` no formulário de resultado. As duas podem mostrar a ficha do Joaquim. Pela página inicial, cada uma mostra a sua.

**O que voltou no teste, em 28/12/2026:** três nomes, dois existindo na base e um não. O zero falso antes da verificação apareceu em todos os três; a ficha grudada da busca anterior, em um.

**Quando engana:** a contagem no alto pode estar certa enquanto a ficha mostrada está errada, então não confie na contagem sozinha. E, como o site começa em 2000, zero não quer dizer que a pessoa esteja viva: pode ter morrido antes. Antes de concluir, teste o zero com um sobrenome comum na mesma cidade. Dica de [araujogbs](https://github.com/araujogbs), no [PR 97](https://github.com/jotage0410/genealogia-brasil/pull/97).

## Arquivos e bibliotecas

| Fonte | Para quê | Situação |
|---|---|---|
| [SIAN, Arquivo Nacional](https://sian.an.gov.br) | Estrangeiros, naturalização, terras, governo | conferido |
| [Outras bases do Arquivo Nacional](https://www.gov.br/arquivonacional/pt-br/servicos/bases-de-dados/bases) | Acervo judiciário do Rio (casamentos, inventários, "Escravos"), ofícios de notas do Rio, portugueses de 1808 a 1842 | página conferida; algumas bases fora do ar no dia |
| [Projeto Resgate](https://resgate.bn.gov.br) | Papéis do Brasil colônia guardados em Lisboa, por capitania | conferido |
| [Biblioteca Digital do Senado](https://www2.senado.leg.br/bdsf) | Livros raros em PDF | usado. Pode pedir verificação: a pessoa baixa |
| [Biblioteca Digital da Câmara](https://bd.camara.leg.br) | Annaes dos deputados, com eleição contestada e nomes do interior | usado |
| [Brasiliana, USP](https://digital.bbm.usp.br) | Livros raros, dicionário de Sacramento Blake | usado |
| [SciELO Livros](https://books.scielo.org) | Livros acadêmicos abertos | usado |
| [Memória Estatística do Brasil](https://archive.org/details/memoriaestatisticadobrasil) | Relatórios de presidente de província, ministérios e censos, de todos os estados | usado |
| [Obras raras, UFRJ](https://bdor.sibi.ufrj.br/) | Viajantes, história regional | conferido |
| [Internet Archive](https://archive.org) | Relatórios de província, almanaques, índices de arquivo | usado |
| [Endangered Archives, Biblioteca Britânica](https://eap.bl.uk) | Arquivos brasileiros fotografados: cartórios, paróquias | usado. Pede verificação humana |
| Ficha da carteira de trabalho, [acervo da DRT-RS na UFPel](https://wp.ufpel.edu.br/acervosdocumentaisndh/delegacia-regional-do-trabalho/) | Só Rio Grande do Sul, [1933 a 1968](https://anais-siiepe.ufpel.edu.br/2024/CH_05150.pdf): cerca de 630 mil fichas, com pais, data e lugar de nascimento, estado civil, número de filhos, endereço, profissão, firma e foto. Umas 46 mil, de 1933 a 1944, estão num banco de dados | página conferida. Pergunte ao [núcleo, em Pelotas](https://wp.ufpel.edu.br/ndh/contato/): não sabemos se atende à distância |
| [Diário Oficial da União](https://pesquisa.in.gov.br/imprensa/core/start.action) | Nomeação, aposentadoria, naturalização | conferido |
| [Justiça Aberta, CNJ](https://www.cnj.jus.br/corregedoriacnj/justica-aberta/) | Que cartório ficou com o acervo de outro | conferido |
| [ViaCEP](https://viacep.com.br) | As ruas com o sobrenome da família, em cada cidade. A lei que deu o nome costuma vir com uma biografia. [Passo a passo](#viacep-a-rua-com-o-sobrenome-da-família) | testado em 28/12/2026. Grátis, sem login |

### ViaCEP: a rua com o sobrenome da família
Serve para achar parente que virou nome de rua, no começo da pesquisa ou quando o ramo travou. O [ViaCEP](https://viacep.com.br) lista as ruas de uma cidade que têm CEP próprio.

1. Abra `https://viacep.com.br/ws/UF/CIDADE/SOBRENOME/json/`, trocando o que está em maiúsculas. Cidade e sobrenome precisam de três letras ou mais. Espaço no nome vira `%20`.
2. Repita com cada grafia do sobrenome e com as cidades vizinhas.
3. Veio uma rua? Procure "denomina" e o nome dela no site da câmara municipal, ou peça a lei à câmara. A justificativa do projeto costuma contar quem foi a pessoa.
4. Compare a biografia com o que a família conta.

Exemplo inventado: `https://viacep.com.br/ws/SP/Vila%20do%20Cedro/Jatoba/json/` traz a Rua Bento Jatobá. A justificativa da lei diz que ele era ferreiro, filho de Rita Curió, e chegou em 1902.

*Engana* em cidade pequena com um CEP só: volta zero mesmo tendo a rua. A busca acha pedaço de palavra, e "Silva" traz também "Silvana". Quem dá nome à rua pode ser só do mesmo sobrenome. A justificativa pode citar gente viva: não copie esses dados.

Testado em 28/12/2026. Um sobrenome raro, numa cidade média, trouxe 5 ruas e praças. Um sobrenome comum trouxe 50, que é o limite de cada busca. Dica de [pedronalis](https://github.com/pedronalis), no [PR 174](https://github.com/jotage0410/genealogia-brasil/pull/174).

## Escravidão

| Fonte | Para quê | Situação |
|---|---|---|
| [Slave Societies Digital Archive](https://archive.slavesocieties.org/?collection=brazil) | Livros de igreja fotografados | conferido |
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

## Listas de moradores
- São Paulo: [Maços de População](https://web.arquivoestado.sp.gov.br/web/digitalizado/textual/macos_populacao), 1765 a 1866, parte digitalizada. Casa por casa, com nome, idade, parentesco, cor e ocupação.
- Minas Gerais: listas nominativas da década de 1830, estudadas pela UFMG (Cedeplar). O endereço da base não abriu no dia da conferência. Há transcrição de 351 lugares no Minhas Origens: veja o [guia de Minas](minas-gerais.md).
- Recenseamento de 1920: donos de estabelecimentos rurais, por município. Impresso em volumes por estado. Os quatro de Minas estão em PDF pesquisável no IBGE: veja o [guia de Minas](minas-gerais.md). O do Estado do Rio também está lá, só como imagem: veja o [guia do Rio](rio-de-janeiro.md). Também há os de [Santa Catarina](santa-catarina.md), [Rio Grande do Sul](rio-grande-do-sul.md), [Rio Grande do Norte](rio-grande-do-norte.md), [Paraíba](paraiba.md), [Pernambuco](pernambuco.md#agreste-donos-de-terra-em-1920) e [Alagoas](alagoas.md).

## Sites pagos
MyHeritage, Ancestry e Geneall têm árvores de outras famílias e alguns índices. Olhe o catálogo do Brasil antes de pagar: boa parte é cópia do índice de outro site. Trate como pista.
