# São Paulo

Quem conferiu e quando: brunomartinsmv, dezembro de 2026. O aviso sobre nomes de sítio no ABC é de [araujogbs](https://github.com/araujogbs), em 28/12/2026. Os endereços abertos foram testados via HTTP em 27/12/2026; fontes que pedem login, CAPTCHA ou busca interativa no navegador estão marcadas como não testadas na coluna Controle.

## Pela internet

| Fonte | O que tem e que anos cobre | Como usar | Controle |
|---|---|---|---|
| [Acervo Digitalizado do APESP](https://web.arquivoestado.sp.gov.br/web/acervo/digitalizados), Arquivo Público do Estado de São Paulo | Maços de população, correspondências, registro de terras, livros de notas e inventários | Grátis, mas **algumas buscas pedem login gratuito**, que é a pessoa quem faz: veja os Maços de População e os Ofícios Diversos, logo abaixo. O portal novo ([arquivoestado.sp.gov.br](https://www.arquivoestado.sp.gov.br)) usa bloqueio para programas; os formulários diretos em `web.arquivoestado.sp.gov.br` abriram normalmente | endereço abriu em 27/12/2026; pedido de login visto em 29/12/2026; falta busca de controle com nome |
| [Maços de População (1765 a 1866)](https://web.arquivoestado.sp.gov.br/web/digitalizado/textual/macos_populacao), APESP | Listas nominativas casa por casa, por vila e ano: nome, idade, parentesco, cor, ocupação e pessoas escravizadas | Grátis, mas **a busca pede login gratuito**, que é a pessoa quem faz. Entre na sua conta e selecione a vila antiga (antes dos desmembramentos) e o ano. Cobre também parte do antigo Paraná (Paranaguá). **Atenção à cobertura:** a lista tem só 179 combinações de vila e ano. Veja primeiro se a sua vila aparece. Em 29/12/2026, Sorocaba e Campo Largo não apareciam. Sorocaba, Itapetininga e Itapeva [abrem no FamilySearch](#listas-de-habitantes-sorocaba-itapetininga-e-itapeva-no-familysearch). Exemplo inventado: Bento Jatobá casou em 1802; entre na conta, escolha a vila e um ano perto desse e leia casa por casa | endereço e seletor conferidos em 29/12/2026 (179 opções carregadas); sem entrar na conta, a busca respondeu "Efetuar o Login". *Engana:* sem login, o vazio não quer dizer que a vila não tem lista. Falta busca de controle com nome. Dica de [rafaelss95](https://github.com/rafaelss95), no [PR 633](https://github.com/jotage0410/genealogia-brasil/pull/633) |
| [Maços de População no catálogo do FamilySearch](https://www.familysearch.org/pt/search/catalog) (os mesmos maços, filmados) | Listas casa por casa, vila por vila, com nome, idade, estado civil, cor, muitas vezes a naturalidade e os agregados. Tem vilas que o formulário do APESP não mostra | Grátis, com conta. Sorocaba, Itapetininga e Itapeva já têm [os filmes anotados](#listas-de-habitantes-sorocaba-itapetininga-e-itapeva-no-familysearch). Para outra vila, busque o lugar no catálogo com o assunto "Census". A freguesia fica dentro da vila a que pertencia no ano, às vezes como uma "companhia" própria. **Atenção:** a capa da companhia pode vir dobrada no **fim** do maço, depois da lista. Confira o título da primeira página antes de ler, senão você lê a companhia vizinha. Idades são aproximadas. Exemplo inventado: Bento Jatobá está na 2ª companhia da vila, em 1828, com a mulher e três filhos | testado em 01/01/2027: uma vila, ano de 1828, duas companhias, cerca de 300 casas lidas na imagem |
| [Ofícios Diversos (1822 a 1921)](https://web.arquivoestado.sp.gov.br/web/digitalizado/textual/oficios_diversos), APESP | Correspondência das câmaras, juízes de paz e autoridades municipais com o governo provincial | Grátis, mas **a busca passou a pedir login gratuito**, que é a pessoa quem faz. Entre as 2.665 opções de lugar há freguesias e vilas do interior, como `Sorocaba` e `Freguesia de Nossa Senhora das Dores de Campo Largo, São Paulo` (hoje Araçoiaba da Serra). Exemplo inventado: entre no portal com sua conta gratuita, escolha `Sorocaba` em Localidade e leia os ofícios enviados pelas autoridades locais. Bom para nomes de juízes, professores, delegados e conflitos locais | testado em 29/12/2026: a página abriu com 2.665 lugares, e a busca sem login respondeu "Efetuar o Login". *Engana:* sem entrar na conta, o vazio não quer dizer que não há documento. Dica de [er1carruda](https://github.com/er1carruda), no [PR 240](https://github.com/jotage0410/genealogia-brasil/pull/240) |
| [Matrículas da Hospedaria de Imigrantes](https://www.museudaimigracao.org.br/acervo/registro-de-matricula), Museu da Imigração | Livros de registro da Hospedaria do Brás (1887 em diante) e listas de bordo de Santos, com imagem do livro em PDF | Grátis, sem login. Busque por um pedaço do sobrenome sem partículas ("De", "Di", "Da") e pelo ano. A lista costuma mostrar só o chefe da família; abra o PDF e olhe a folha seguinte se a família cortar (caminho 95 de [01-caminhos.md](../metodos/01-caminhos.md)). **Antes do PDF, clique em "Ver Mais"**: a ficha mostra [a família inteira](#hospedaria-a-família-inteira-na-ficha) | testado por [imptrck](https://github.com/imptrck) em 27/12/2026 |
| [Pesquisa em livros de cemitérios da capital](https://prefeitura.sp.gov.br/web/cultura/w/arquivo_historico/servicos/pesquisa-registro-cemiterios), Arquivo Histórico Municipal | Livros de sepultamento da cidade de São Paulo, 1858 a 1977 | Grátis, formulário online. Pede o nome do cemitério e aceita até 3 anos por pedido; resposta em até 20 dias úteis | endereço abriu em 27/12/2026; não testado com pedido |
| [Sepultamentos de Bauru, EMDURB](https://www.emdurb.bauru.sp.gov.br/NET/cemiterios/sepultamentosNET/sepultamentos.php) | Cemitérios municipais. Vimos registros dos séculos XX e XXI, com nome, idade, data do sepultamento, cemitério e **número do jazigo**. | Grátis, sem cadastro nem código. Em **Nome do Falecido**, escreva parte do nome, deixe **Data do Sepultamento** em branco e clique em **Pesquisar**. Se houver homônimos, compare as idades. **Para juntar um casal**, quando o óbito de um não cita o outro: anote o cemitério e o jazigo, busque os outros sobrenomes da família, com todas as grafias, e compare o número. Exemplo inventado: o óbito de Bento Jatobá não diz o nome da esposa; ele e Rita Curió estão no mesmo cemitério e no mesmo jazigo, com meses de diferença | Em 29/12/2026, a busca por parte do nome trouxe registros de anos diferentes. Use a data para procurar o óbito também nos dias anteriores ao enterro. Em 01/01/2027, o mesmo jazigo juntou três pessoas de uma família, e os óbitos do cartório confirmaram o casal. *Engana:* jazigo pode ser vendido ou emprestado, e por isso apoia, mas não prova sozinho. O número só vale dentro do mesmo cemitério. O titular pode estar vivo: não anote o nome dele. Dica de [lucasguerras](https://github.com/lucasguerras), no [PR 562](https://github.com/jotage0410/genealogia-brasil/pull/562) |
| [Cemitérios de Itapuí, Prefeitura](https://www.itapui.sp.gov.br/portal/cemiterios/) | Fichas de falecidos com idade e data de falecimento. Vimos registros do século XX. | Grátis, sem cadastro nem código. Selecione o cemitério. Em **Consulta de Sepultados**, preencha **Nome do falecido** e clique em **Buscar**. Abra o nome na lista e confira o cabeçalho antes de guardar o link. | Em 29/12/2026, a busca por sobrenome levou às fichas individuais. A mesma pessoa aparecia nas listas de várias páginas. Só conte uma vez. Dica de [lucasguerras](https://github.com/lucasguerras), no [PR 562](https://github.com/jotage0410/genealogia-brasil/pull/562) |
| [Consulta de sepultados de Presidente Prudente](https://www.presidenteprudente.sp.gov.br/site/cemiterio/index.xhtml), Prefeitura | Cemitérios municipais: nome, **data do falecimento**, quadra e lote. Vimos mortes de 1963 a 2018 | Grátis, sem login nem código. Escreva o nome ou parte dele e clique em "Pesquisar". Abra a ficha e anote quadra e lote. Depois busque os outros sobrenomes da família e compare. Exemplo inventado: Bento Jatobá e Rita Curió estão na quadra 12, lote 30. Procure no cartório se eram marido e mulher | testado de 29/12/2026 a 01/01/2027: um sobrenome trouxe 39 fichas, todas abertas, e duas no mesmo lote eram de irmãos, segundo a família. *Engana:* a ficha não diz pais, idade nem cônjuge, e o lote pode ter gente de mais de uma família. Serve de pista, não de prova. Dica de [julioy1](https://github.com/julioy1). |
| [Consulta de Sepultados da Prefeitura de Sorocaba](https://sepultados.sorocaba.sp.gov.br/), PMS | Sepultamentos nos cemitérios municipais de Sorocaba (Santo Antônio, Saudade, Consolação e Aparecida): nome, data de sepultamento, remoção, cemitério, quadra, sepultura, **número do livro e da folha**; registros históricos até os atuais (com lacunas em livros mais antigos) | Grátis, sem login e sem código. Busque **sem acento** (o campo diferencia "Ç" e "É"). Achou a sepultura? Refaça a busca filtrando apenas por cemitério, quadra e sepultura para ver todos os sepultados no mesmo jazigo — costuma revelar pais, cônjuges e filhos mesmo com sobrenome diferente. Exemplo inventado: buscar "JOSE JATOBA" sem acento, achar Consolação, Quadra X, Sepultura 12 e consultar só esse jazigo para descobrir quem mais está ali | testado em 28/12/2026: buscas reais por nome, data e jazigo voltaram com livro, folha e demais ocupantes. *Engana:* buscar com acento dá zero para nomes gravados sem acento, e óbitos antigos (como crianças dos anos 1950) podem faltar na base; zero não prova sepultamento em outra cidade. Dica de [er1carruda](https://github.com/er1carruda), no [PR 201](https://github.com/jotage0410/genealogia-brasil/pull/201) |
| [Consulta de Falecidos do Grupo Memorial](https://fenix.grupomemorial.net/finados/) | Sepultamentos nos cemitérios atendidos pelo grupo, entre eles o Jardim Vale da Paz, em Diadema: nome, cemitério, lugar do jazigo, nascimento, falecimento, inscrição e titular. Os anos que cobre não estão no site | Grátis, sem login nem código. Escreva o nome e clique em **Consultar**. Leve a data à certidão de óbito. Exemplo inventado: Bento Jatobá aparece no Jardim Vale da Paz, com o dia da morte, e com isso você pede o óbito. **O titular é quem responde pelo jazigo e pode estar vivo:** não pesquise o nome dele, a não ser que você já saiba que morreu | Em 30/12/2026, a busca por uma pessoa falecida trouxe cemitério, datas e inscrição; outra deu zero. *Engana:* gente do mesmo jazigo nem sempre é parente, a data de nascimento pode ser só preenchimento, e a cidade do cemitério pode não ser a da morte. Dica de [kauelopes7](https://github.com/kauelopes7), na issue [833](https://github.com/jotage0410/genealogia-brasil/issues/833). |
| [Obituário público da OSSEL](https://obituario.ossel.com.br/), Sorocaba e região | Notas públicas de falecimento antigas e recentes (vimos páginas de 2013 a 2026): data exata da morte, idade, cônjuge, nomes e idades dos filhos, horário e cemitério do sepultamento | Grátis, sem login. O formulário de busca pede verificação humana; a lista pública de notas abre por páginas numeradas (`?pag=N`). Quando você já sabe a data aproximada da morte (por exemplo, pela lista de sepultados da prefeitura), pule manualmente na paginação até a data desejada — sem automatizar o formulário nem baixar em massa. Exemplo inventado: pela prefeitura, Bento Jatobá foi sepultado em março de 2018; abrindo páginas próximas desse mês, a nota traz a idade (79 anos) e os filhos | testado em 28/12/2026: páginas públicas abertas em 2013 (`pag=6105`), 2016 (`pag=5015`) e 2018 (`pag=4108`), com nota real conferida. *Engana:* quase nunca traz o nome dos pais e só cobre quem foi sepultado por essa funerária; não achar não prova que a pessoa morreu em outra cidade. Evite anotar dados de filhos vivos. Dica de [er1carruda](https://github.com/er1carruda), no [PR 201](https://github.com/jotage0410/genealogia-brasil/pull/201) |
| [Legislação Municipal de Araçoiaba da Serra](https://www.aracoiaba.sp.gov.br), no site da Prefeitura | Leis ordinárias, decretos e portarias de Araçoiaba da Serra-SP (antiga Campo Largo de Sorocaba), de pelo menos **1950 a 2026**, com PDF anexo: nomes de ruas, doações/vendas de lotes municipais antigos e homenagens | Grátis, sem login e sem código. No site da Prefeitura, clique em **Legislação Municipal**. O endereço que abre é feito só de números (`189.57.151.122:5656`) e não tem cadeado: chegue a ele sempre pelo site oficial e não digite nada seu ali. Escreva o termo, com ou sem acento, e **filtre pelo tipo Lei**, para evitar portarias recentes de servidores. Exemplo inventado: buscar `Jatobá` com o tipo Lei lista leis antigas de denominação de vias e vendas de terrenos públicos, com PDF para conferir | testado em 29/12/2026: `Rua` trouxe 201 leis, de 1950 a 2026. *Engana:* **portarias recentes podem mostrar RG e CPF de servidores vivos**: nunca copie nem publique esses dados. Lei de nome de rua costuma citar só o homenageado, sem os pais. Dica de [er1carruda](https://github.com/er1carruda), no [PR 240](https://github.com/jotage0410/genealogia-brasil/pull/240) |
| [SAPL da Câmara Municipal de Votorantim](https://sapl.votorantim.sp.leg.br/), Câmara Municipal de Votorantim | Leis municipais, indicações, denominações de vias e **votos de pesar** de Votorantim-SP (município desmembrado de Sorocaba em 1963) | Grátis, sem login e sem código. Use a busca do site ou a API JSON aberta (`/api/norma/normajuridica/?ementa__icontains=TERMO` e `/api/materia/materialegislativa/?ementa__icontains=TERMO`). Exemplo inventado: consultar `ementa__icontains=Jatoba` traz leis de denominação de rua e moções de pesar, úteis para achar data e nome de familiares já falecidos na região de Sorocaba/Votorantim | testado em 29/12/2026: `Rua` trouxe 335 normas e 8.270 matérias. *Engana:* duas palavras sem aspas podem vir de ruas diferentes, citadas na mesma indicação. Voto de congratulação cita gente viva: não copie. Dica de [er1carruda](https://github.com/er1carruda), no [PR 240](https://github.com/jotage0410/genealogia-brasil/pull/240) |
| FamilySearch, [Igreja Católica em São Paulo](https://www.familysearch.org/search/collection/2177299) | Batismos, casamentos e óbitos paroquiais, 1640 a 2013 | Conta grátis no navegador (bloqueia robôs). Cobre também paróquias antigas do Paraná até 1892. Procure também no Catálogo e em Imagens por município | exige login no navegador; não testado aqui |
| FamilySearch, [livros da igreja de Pirassununga](https://www.familysearch.org/pt/search/catalog/koha:266779) | Batismos de 1855 a 1920, casamentos de 1851 a 1921 e óbitos de 1855 a 1920, com buracos (anos do catálogo). O filme 004632462, item 5, traz filhos livres de mães escravizadas, de 1871 a 1888. O 004632467 traz óbitos de pessoas escravizadas, de 1869 a 1888 | Conta grátis. Abre de casa. [Passo a passo](#pirassununga-os-livros-da-igreja-de-casa) | batismos e casamentos pesquisados por [rckmath](https://github.com/rckmath) em 28/12/2026; óbitos, só no catálogo |
| FamilySearch, livros da igreja de [São Simão](https://www.familysearch.org/pt/search/catalog/results?q.filmNumber=004618133) e [Cravinhos](https://www.familysearch.org/pt/search/catalog/koha:275196) | São Simão: batismos de 1888 a 1919 e casamentos de 1888 a 1921. Cravinhos: batismos de 1898 a 1921 e casamentos de 1898 a 1926 (anos do catálogo) | Conta grátis. Abre de casa. [Passo a passo](#são-simão-e-cravinhos-o-batismo-que-diz-a-cidade-dos-pais) | batismos e casamentos pesquisados por [LeAlencar](https://github.com/LeAlencar) em 31/12/2026 |
| FamilySearch, [livros da igreja de Jaboticabal](https://www.familysearch.org/pt/search/catalog/koha:150357) | Batismos de 1874 a 1900 e casamentos de 1868 a 1919 (anos do catálogo). Trazem também os batismos e casamentos da capela de Pitangueiras. O filme 004633102, item 2, é só de filhos de mulheres escravizadas, de 1874 a 1885 | Conta grátis. Abre de casa. [Passo a passo](#jaboticabal-o-livro-que-guarda-a-capela-de-pitangueiras) | batismos e casamentos pesquisados por [LeAlencar](https://github.com/LeAlencar) em 31/12/2026 |
| FamilySearch, [livros da igreja de Cerquilho](https://www.familysearch.org/pt/search/catalog/koha:44949) | Batismos e casamentos de 1914 a 1925, óbitos de 1914 a 1929 e, [em outra linha do catálogo](https://www.familysearch.org/pt/search/catalog/olib:3222567), batismos de 1926 em diante (anos do catálogo). O livro de batismos de 1914 a 1925, filme 004632373, aparece na busca de texto com o título "Tupã" | Conta grátis. Os batismos abrem de casa. [Passo a passo](#cerquilho-o-livro-que-aparece-como-tupã) | batismos pesquisados por [LeAlencar](https://github.com/LeAlencar) em 31/12/2026; casamentos, só no catálogo |
| FamilySearch, Registro Civil e Cemitérios de São Paulo | Nascimentos, casamentos, óbitos e declarações do Serviço Funerário da capital. Nos resultados de Texto Completo essas coleções aparecem como **"Cemitério São Paulo"** ou **"Cemitérios São Paulo"**, seguidas de *Declarações de Óbito* ou *Certidões de óbito* e do ano. Vimos folhas de vários anos entre 1942 e 2018, mas não conferimos ano por ano. A folha traz o **nome do pai e da mãe**, a data de nascimento, a naturalidade, o hospital, o cemitério e o cartório | Conta grátis no navegador. Em Texto Completo, buscar `+"Cidade Natal" +Sobrenome` acha declarações de óbito de quem migrou para a capital (caminho 103 de [01-caminhos.md](../metodos/01-caminhos.md)). Vale também quando o índice do registro civil traz a pessoa sem os pais: a declaração do cemitério costuma trazer. Passa de 1977, ano em que para o pedido ao Arquivo Histórico Municipal. Papel recente cita gente viva: veja os [cuidados](#cuidados-daqui). **Morte recente, sem índice:** as *Declarações de Óbito* de 2021 vêm em volumes por dia ("7 de set. de 2021", umas 400 imagens). Muitos volumes não têm índice, não entram no texto completo, e dentro deles a ordem não é alfabética nem por número. Sabendo o dia da morte, abra em [Explorar imagens](https://www.familysearch.org/pt/records/images/) o município de São Paulo com a data da morte e a do dia seguinte, e leia em cada folha a linha "Falecido/a", no alto. Uma imagem em duas é verso em branco. Vá devagar, e pare se o site deixar de mostrar as imagens | testado por [imptrck](https://github.com/imptrck) em 27/12/2026; anos e campos vistos por [araujogbs](https://github.com/araujogbs) em 28/12/2026. Volumes por dia lidos por [helommr](https://github.com/helommr) em 28/12/2026: depois de umas 200 imagens seguidas, o site deixou de mostrar qualquer imagem, inclusive as já vistas, por horas |
| FamilySearch, coleção "Brasil, São Paulo, Registro Civil, 1925-2023" | Nascimento, casamento e óbito. O índice traz nome, data, lugar, pais e cônjuge. Serve para montar a família do século 20 antes de pagar certidão | Conta grátis. Busque pelo nome do **pai** ou da **mãe**: assim aparecem os irmãos. A imagem deu "Imagem com restrição", mas o nome do livro e o número da certidão aparecem. Com eles e o ano, peça o inteiro teor ao cartório do distrito | testado em 29/12/2026, com três registros de 1930 a 1941: os três com os pais e o número, e os três com a imagem fechada. *Engana:* o índice erra muito (1930 pode virar "1740"), então ele é pista. Nos óbitos dos anos 2000 (testado em Itapecerica da Serra), mais da metade traz nascimento "1721": é o ano lido errado. Abra o registro, leia o campo "Idade" e subtraia do ano do óbito (Rita Curió, óbito em 2004, "nascida em 1721", 35 anos: nasceu em 1968 ou 1969). O filtro de data também falha: "a partir de 2005" trouxe óbitos de 2000 a 2007, então confira o ano de cada resultado. Testado em 30/12/2026, numa lista de 35 óbitos. Dica de [benjenheiro](https://github.com/benjenheiro), na issue [392](https://github.com/jotage0410/genealogia-brasil/issues/392) |
| FamilySearch, [cartório de Osvaldo Cruz e do distrito de Lagoa Azul](https://www.familysearch.org/search/catalog/2656519) | Nascimento, casamento e óbito, de 1935 a 1976, em cerca de 190 grupos de imagens | Conta grátis. Escolha o livro pelo tipo e pelas datas e folheie: serve quando a busca por nome não acha. A cidade só virou município em 1944: antes, veja também Guararapes e Tupã. Exemplo inventado: Bento Jatobá morreu ali em 1950; abra "Óbitos, 1935 jan-1953 out" | só abri a lista, em 29/12/2026. *Engana:* nada depois de 1976, e algum livro pode estar fechado. Dica de [brurissi](https://github.com/brurissi), na issue [529](https://github.com/jotage0410/genealogia-brasil/issues/529) |
| FamilySearch, texto completo: "Óbitos: Diocese de São Carlos. Listas de óbitos 1995" | Apesar do nome, a folha vista é a declaração de óbito do Ministério da Saúde, de São Carlos, em 1995: dia e **cidade de nascimento**, pai e mãe. São 1.282 imagens | Conta grátis. Ache o óbito no índice do registro civil e busque a pessoa e o pai entre aspas, cada um com `+`: `+"Rita Curió" +"Bento Jatobá"`. Serve quando a imagem do cartório só abre em centro FamilySearch. A folha traz endereço: guarde só o que é de quem já morreu | testado em 29/12/2026, com um óbito: a imagem abriu de casa e dizia a cidade, que o índice não dava. Outros anos, falta testar. Dica de [nonaime](https://github.com/nonaime), na issue [323](https://github.com/jotage0410/genealogia-brasil/issues/323) |
| FamilySearch, livros católicos de Santo Amaro (hoje bairro da capital), em Imagens ou no Catálogo, lugar "Santo Amaro, São Paulo" | "Santo Amaro. Registros de casamento 1841–1924" (703 imagens) e "Santo Amaro. Batismos 1914–1919" (filme 004624424, item 4). Servem para a **colônia alemã de Santo Amaro e Itapecerica** (famílias do Hunsrück e da região de Kusel e Baumholder, assentadas em 1828–1829) e para qualquer família do lugar | Conta grátis no navegador. Os dois livros abrem em casa. O casamento dá os pais do noivo e da noiva; o batismo dá o dia do nascimento e o bairro. O botão "Transcrição" ajuda a varrer a página, mas confira na imagem | lidos na imagem em 29/12/2026: casamentos de 1870 e 1902 e batismos de 1917 e 1918. Dica de [tmoreiradev](https://github.com/tmoreiradev), no [PR 242](https://github.com/jotage0410/genealogia-brasil/pull/242) |
| FamilySearch, "São Paulo. Batismos 1838–1849" (filme 004624423, item 2) | Batismos da década de 1840, citados em índices de famílias de Santo Amaro | Em casa aparece "Imagem com restrição". Tente em um centro do FamilySearch ou biblioteca afiliada | testado em 29/12/2026: imagem fechada em casa. Dica de [tmoreiradev](https://github.com/tmoreiradev), no [PR 242](https://github.com/jotage0410/genealogia-brasil/pull/242) |
| [Projeto Compartilhar](http://www.projetocompartilhar.org/) | Transcrições de inventários, testamentos e genealogias antigas de São Paulo e Minas Gerais | Grátis, sem login. Trate como pista e confira no documento original quando possível | endereço abriu em 27/12/2026; falta busca de controle |
| [Diário Oficial do Estado de São Paulo](https://www.doe.sp.gov.br) e [Imprensa Oficial](https://www.imprensaoficial.com.br) | Nomeações, aposentadorias, concursos, atos estaduais e **editais de casamento** da capital, com o lugar de nascimento e os pais dos noivos, e **transferência de título de eleitor**, [com os pais de quem se mudou](#diário-oficial-o-edital-de-título-de-eleitor-diz-os-pais) | Grátis no navegador, sem login. **São duas buscas, e elas não alcançam os mesmos anos.** A **Busca por Palavra**, na página inicial da [Imprensa Oficial](https://www.imprensaoficial.com.br), lê o texto desde os anos 1890: [passo a passo](#diário-oficial-o-edital-de-casamento-diz-onde-os-noivos-nasceram). A [avançada](https://www.imprensaoficial.com.br/DO/BuscaDO2001_11_2.aspx) deixa escolher o caderno e a data, **mas só lê de 01/01/2003 em diante**: serve para aposentadoria, pensão, nomeação, licença-prêmio e processo desse período. Ponha o nome entre aspas e junte palavras soltas (cargo, bairro, sobrenome do cônjuge): volta só a página que tem todas. Não escreva AND, que é procurado como palavra. Zero na avançada, para antes de 2003, não quer dizer nada | endereços abriram em 27/12/2026. Na avançada, em 28/12/2026, um nome de controle que sabidamente sai em atos antigos e recentes deu dezenas de páginas de 2003 em diante e zero de 1960 a 1990; o calendário do formulário também começa em 01/01/2003. Na busca da página inicial, em 29/12/2026, `professor` trouxe 4.277 páginas só dos anos 1890 |
| *Genealogia Paulistana*, de Silva Leme, 1903 a 1905, nove volumes, no [texto completo do FamilySearch](https://www.familysearch.org/pt/search/full-text) | Famílias antigas de São Paulo, do século 16 ao 19, com cônjuge, filhos, lugar e ano, e às vezes o cartório de onde saiu a informação. Serve também para quem saiu de São Paulo para o Sul e para Minas | Conta grátis. Busque marido e mulher juntos, entre aspas e com `+`, na grafia antiga: `+"Bento Jatobá" +"Rita Curió"`. O livro aparece com o título errado, como "Recife. Genealogies 1904" ou "1905": abra assim mesmo. "Tit." é o capítulo da família, e "V. 3.º pag. 100" manda para outro volume. Os números à esquerda são as gerações: 5-2 é o segundo filho de um 4. **Sem conta:** os nove volumes também estão no [Internet Archive](https://archive.org/details/GenealogiaPaulistana), em PDF com texto. Serve para procurar com Ctrl+F e para citar volume, título e página. **Só o texto, no navegador:** o [arvore.net.br](http://www.arvore.net.br/Paulistana/) tem o livro digitado por voluntários, com um link por título e o número da página do livro no meio do texto. Clique no título e use Ctrl+F. Ajuda a achar a mulher, que fica dentro do título do marido ou do pai: no Tit. Curiós, buscar "Jatobá" mostra Rita Curió casada com Bento Jatobá (exemplo inventado). O nome falta na lista de filhos? Veja as [correções do autor](#silva-leme-veja-as-correções-e-a-família-do-marido). Depois, procure o casal na [Revista da ASBRAP](https://www.asbrap.org.br), com artigos em PDF grátis que corrigem partes do livro. Exemplo inventado: o Tit. Jatobás diz que Bento nasceu em São Paulo, e um artigo mostra que ele veio de Portugal | testado em 29/12/2026: buscas por casais trouxeram as páginas certas dos volumes 2, 3 e 7. *Engana:* é livro, não registro, e as linhagens nobres em nota de rodapé podem não ter prova. Achamos um casal com a origem corrigida por artigo da ASBRAP. Anote como provável até achar o papel. A mesma pessoa pode ter outro sobrenome, ou outro número, em outro volume: siga as remissões e confira o cônjuge antes de juntar ou separar. Dica de [Anamolia](https://github.com/Anamolia), no [PR 250](https://github.com/jotage0410/genealogia-brasil/pull/250). Internet Archive e diferença entre volumes: dica de [rafaelss95](https://github.com/rafaelss95), no [PR 637](https://github.com/jotage0410/genealogia-brasil/pull/637), em 29/12/2026. Texto no arvore.net.br: testado em 01/01/2027, com cerca de 80 páginas abertas e buscadas, sem conferir se todos os títulos estão lá. Uma data de casamento do livro estava dez anos antes da que o registro da igreja mostra. Dica de [dantaspg](https://github.com/dantaspg) |
| *Os Amparenses*, site de genealogia, em [cópia de 04/12/2023 na Wayback Machine](https://web.archive.org/web/20231204063552/https://osamparenses.com.br/) | Famílias de Amparo, Bragança e região, com casamentos e, às vezes, o livro e a folha de escrituras | Grátis, sem login. As famílias ficam em páginas por sobrenome: abra a cópia, entre na do seu e procure o nome com Ctrl+F. Achou livro e folha? Vá ao original. Exemplo inventado: a página dos Jatobá diz que Bento casou com Rita Curió em 1850, e o passo seguinte é o livro de casamentos da igreja | em 29/12/2026 o site de hoje não abriu, e a cópia abriu. *Engana:* é trabalho de pesquisador, então use como pista e confirme no assento. A cópia é de 2023, e alguma página pode não ter sido guardada. Dica de [rafaelss95](https://github.com/rafaelss95), no [PR 637](https://github.com/jotage0410/genealogia-brasil/pull/637) |
| [Diário da Justiça Eletrônico (DJE/TJSP)](https://dje.tjsp.jus.br) | Editais, inventários e despachos judiciais recentes | Grátis no navegador; busca por palavra-chave e comarca | endereço abriu em 27/12/2026; falta busca de controle |
| [Inventários e Testamentos (vols. 1 a 31)](https://archive.org/details/inventarios-e-testamentos-vol-01-a-31), APESP no Internet Archive | Transcrições impressas da série colonial de São Paulo, 1578 a 1801 | Grátis, PDF baixável. Rode `ferramentas/pdf_texto.py` e `ferramentas/nomes.py texto` | testado em 01/01/2027. O pacote tem também volumes depois do 31: [passo a passo](#inventários-e-testamentos-um-nome-em-todos-os-volumes-de-uma-vez) |
| Projeto Compartilhar, índices por nome dos inventários [publicados](http://projetocompartilhar.org/SAESPp/indiceSAESPp.htm) e [não publicados](http://projetocompartilhar.org/SAESPn/indiceSAESPn.htm) | Inventários e testamentos antigos de São Paulo já transcritos por pesquisadores. Serve para saber, antes de ler volume por volume, se o do seu antepassado está entre eles | Grátis, sem login. Procure o nome com Ctrl+F, também na grafia antiga, e abra a transcrição. Se é dos publicados, confira a leitura no volume digitalizado, na linha de cima. Ao citar, dê crédito aos autores e ao Projeto. Exemplo inventado: Bento Jatobá está no índice dos publicados, e a transcrição traz a viúva Rita Curió e os filhos | os dois índices abriram em 29/12/2026; falta busca de controle. *Engana:* só tem o que alguém transcreveu, então zero não prova que não houve inventário. É transcrição: confira no original. Dica de [rafaelss95](https://github.com/rafaelss95), no [PR 635](https://github.com/jotage0410/genealogia-brasil/pull/635) |
| [Índice de inventários do Arquivo do Estado](http://asbrap.org.br/pdf/inventario_daesp_versao13-08-14.pdf), publicado pela ASBRAP | Quem foi inventariado, quem foi o inventariante, o ano e o número de ordem, separados por ofício (cartório). Nas partes que vimos, do começo do século 17 a meados do 19. O título diz DAESP, nome antigo do APESP. Serve para saber se há inventário antes de pedir o processo | Grátis, sem login. PDF de 68 páginas, versão de 13/08/2014, com texto: procure o sobrenome com Ctrl+F, também na grafia antiga. Olhe as duas colunas de nomes, porque o seu parente pode ser o inventariante. Anote o ofício, o ano e a ordem e leve no pedido (`modelos/PEDIDO-ARQUIVO.md`). Exemplo inventado: "Bento Jatobá" está como inventariado em 1760, e a inventariante é Rita Curió | PDF aberto em 29/12/2026; não testamos o pedido ao arquivo. *Engana:* há muito homônimo, então confira o inventariante e o ano. É índice, não traz os filhos. Dica de [rafaelss95](https://github.com/rafaelss95), no [PR 635](https://github.com/jotage0410/genealogia-brasil/pull/635) |
| [Centro de Memória da Unicamp (CMU)](https://atom.cmu.unicamp.br/index.php/informationobject/browse?topLod=0&sort=relevance), em Campinas | Campinas e distritos (Sousas, Joaquim Egídio e outros), 1793 a 1990. Três séries rendem para família comum: **denominação de ruas** (fundo Arthur N. P. Villagelin), em que cada rua com nome de pessoa traz a lei e uma biografia de 1 a 5 folhas, com datas, pais, cônjuge, filhos e ofício; **recortes de jornal** (fundo João Falchi Trinca e outros), muitos do *Diário do Povo* e do *Correio Popular*, que não estão na Hemeroteca; e **processos-crime da Comarca de Campinas**, com vítimas, comerciantes e testemunhas, e o endereço de cada um | Grátis, sem login nem código. Ponha o sobrenome no campo de busca do catálogo. Cada registro tem PDF para baixar. Os de recorte e de rua já têm texto: procure o nome dentro com Ctrl+F. Os processos são só imagem. Busque as grafias com e sem acento e com letra dobrada. Exemplo inventado: o avô Bento Jatobá deu nome a uma rua em 1970, e a ficha da rua diz "nasceu em 1890, filho de..., casado com Rita, 7 filhos, teve armazém" | testado por [helommr](https://github.com/helommr) em 28/12/2026 com dois sobrenomes raros: 66 registros, entre eles 2 biografias de rua, 2 processos-crime e 5 recortes. A biografia de rua é homenagem escrita a pedido da família: boa para nascimento, casamento e morte, fraca para data de chegada e feitos. A leitura automática troca letras e dá falso acerto em palavra solta. Programas de busca automática podem falhar nesse site; no navegador abre |
| [Pesquisa de Registro de Estrangeiro](https://web.arquivoestado.sp.gov.br/web/acervo/solicitacao_certidoes/delegacia), APESP | Fichas da antiga Delegacia de Estrangeiros: nome, **nome do pai e da mãe**, estado civil, às vezes a nacionalidade, ano de emissão do registro (R.E.), número do registro e do certificado e a página. A certidão traz a ficha inteira, com chegada, navio e foto | A busca é grátis e sem login; só o pedido da certidão pede conta gov.br (prazo de 30 dias). O campo **Nome** procura um pedaço em qualquer parte do nome. Os campos **Nome do pai** e **Nome da mãe** leem a partir do começo: escreva "Prenome Sobrenome" ("Tiziano Jatob" acha Tiziano Jatobello); só o sobrenome dá zero. **Antes de cada busca nova, clique em Limpar:** quando a caixa diz que não há registro, o resultado anterior continua na tela, atrás dela ([issue 213](https://github.com/jotage0410/genealogia-brasil/issues/213)). O ano de emissão pode ser bem depois da chegada ao Brasil. Vêm 10 por página, e o total de páginas que o site mostra pode estar errado: siga até acabar. Serve para achar o irmão que a família esqueceu, pelo pai, e a grafia certa para pedir a certidão. Os cartões de imigração do FamilySearch quase sempre estão fechados e escondem nomes; aqui a série aparece inteira. Exemplo inventado: pai = "Tiziano Jatob" traz três filhos registrados em 1942, 1943 e 1949, dois com a mãe "Maria Imbuia" e um com "Maria Jatobello", o nome de casada | testado por [helommr](https://github.com/helommr) em 28/12/2026: uma imigrante conhecida voltou com o mesmo número de registro e de certificado do FamilySearch, e a busca pelo pai trouxe uma irmã que não estava em nenhuma árvore. O servidor leva de 20 a 60 segundos por busca e manda para o login depois de um tempo parado. *Engana:* só tem quem estava vivo e estrangeiro depois de 1938; a mãe pode vir com o nome de casada; há fichas repetidas de renovação; "Ano de entrada" é o ano do R.E., não o da chegada |
| FamilySearch, [livros do Cemitério do Brás](https://www.familysearch.org/search/collection/2137269), na coleção "Brasil, Registros de Cemitérios, 1799-2024" | Sepultamentos do Cemitério do Brás, na capital, com imagem aberta de casa. Cada assento traz idade, naturalidade (às vezes o país), cônjuge, pais, endereço, causa da morte e o cartório do registro civil | Conta grátis no navegador. Busque o nome junto com o do pai ou da mãe e abra "Ver o documento original". Serve no lugar do óbito civil dos anos 1920 e 1930, que muitas vezes tem cadeado, e dá o cartório para pedir a certidão. Exemplo inventado: Bento Jatobá, 42 anos, natural da Itália, casado com Rita Curió, filho de Simão Jatobá, morador da Rua do Cedro | testado por [helommr](https://github.com/helommr) em 28/12/2026: dois assentos dos anos 1920 e 1930 abertos e lidos. *Engana:* o índice põe o lugar como "Braz, Cassongue, Cuanza Sul, Angola", por erro de mapa. A pasta pode ter o rótulo de outro ano, e o índice pode errar o ano e a idade: veja [cuidados](../metodos/03-familysearch-buscar.md#não-se-engane) |
| [Hemeroteca Digital Brasileira](https://memoria.bn.gov.br/hdb/uf.aspx), Biblioteca Nacional | Jornais da capital e do interior (séculos 19 e 20) | Grátis no navegador; pede código de verificação ao abrir páginas | exige navegador e código; não testado aqui |

### Hospedaria: a família inteira na ficha

A lista de resultados mostra uma pessoa por vez. A ficha de cada uma mostra todos os que vieram na mesma matrícula.

1. Busque o sobrenome nas [matrículas da Hospedaria](https://www.museudaimigracao.org.br/acervo/registro-de-matricula).
2. No resultado, clique em **Ver Mais**.
3. Desça até o fim da ficha. A tabela **Registros relacionados** traz uma linha por pessoa, com idade, parentesco, nacionalidade, vapor e estado civil.
4. Leia também o resto da ficha. Às vezes ela diz o porto de embarque, a data da partida, a profissão e o lugar de nascimento. Muitos campos ficam vazios.

Serve para achar quem a busca pelo sobrenome não mostra: a mulher com o nome de solteira, o filho anotado sem sobrenome, o sogro que veio junto. Em família espanhola, o filho leva um sobrenome do pai e um da mãe. Por isso, a busca pelos dois sobrenomes juntos traz os filhos, e não os pais.

**Exemplo inventado:** você busca "Jatobá Curió" e acha quatro crianças. Na ficha de uma delas aparecem o pai, Bento Jatobá Silva, a mãe, Rita Curió Melro, e Joaquim Curió Sabiá, 68 anos, sogro. É o pai da Rita.

**Quando engana:**
- A mesma família pode ter duas matrículas, em anos diferentes, porque muita gente foi embora e voltou. Achou uma? Procure a outra.
- O lugar de nascimento pode não combinar com o porto de embarque. Confira na imagem do livro.

Testado em 28/12/2026. Dica de [araujogbs](https://github.com/araujogbs), no [PR 102](https://github.com/jotage0410/genealogia-brasil/pull/102).

**Sobrenome comum? Filtre pelo ano e abra cada chefe.** A lista mostra quase só o chefe da família, que pode ser o sogro ou o avô. Por isso a busca pela mulher ou pelo filho pode dar zero com a família toda no livro.
1. Escreva um pedaço do sobrenome, sem partículas: "Bianc" pega Bianchi, Bianco e Bianconi.
2. Em **Selecione o Ano**, escolha o ano da chegada. Repita um por um, do último filho nascido lá até o primeiro nascido aqui.
3. Abra **Ver Mais** em cada chefe, mesmo que o nome não seja o que você procura, e leia os **Registros relacionados**.
4. Leia também **Fazendeiro**, que diz quem contratou a família e ajuda a achar os primeiros registros no Brasil, e **Observação**, que pode dizer "já esteve no Brasil": então houve outra viagem.
5. Abra a **Imagem do Registro**, em PDF, e confira.

Exemplo inventado: "Jatob" traz 400 nomes, e "Rita" com "Jatob" dá zero. Com o ano de 1897 aparece só Tibúrcio Jatobá, de 64 anos. Na ficha dele estão o filho Bento, a nora Rita e os netos.

*Engana* porque o índice troca o sexo e arredonda a idade de alguns, e zero num ano pode ser grafia: tente outra e o ano seguinte. No teste, a página do livro não dizia a cidade de origem. Testado em 30/12/2026 com um sobrenome italiano comum: sem ano, a lista não passou da letra G; com ano, vieram de 1 a 5 nomes; e o casal estava na ficha do pai do marido. No mesmo dia, repetindo só a busca, "Bianc" deu 108 páginas sem ano e 6 com 1897. Dica de [rafaelperoco](https://github.com/rafaelperoco), na issue [786](https://github.com/jotage0410/genealogia-brasil/issues/786).

**Na nacionalidade, escreva só o começo da palavra.** O livro tem `PORTUGUESA`, `PORTUGUEZA`, `PORTUGUEZ` e `PORT.`, e a palavra inteira perde boa parte das famílias. Escreva `PORT`, `ITAL` ou `BRA`. Para espanhol, faça duas buscas, `ESP` e `HESP`: o campo lê do começo, e uma não traz a outra. Pelo endereço: `https://www.museudaimigracao.org.br/acervo/registro-de-matricula?nome=&sobrenome=PEDAÇO&nacionalidade=PORT&chegada=ANO`. Exemplo inventado: com `PORTUGUESA`, Bento Jatobá dá zero; com `PORT`, ele aparece como `PORTUGUEZA`. *Engana* porque o filho nascido aqui está como brasileiro e some do filtro: abra a ficha de um dos pais. Testado em 31/12/2026 com um sobrenome comum: `PORTUGUESA` trouxe 183 registros, `PORTUGUEZA`, 280, e `PORT`, 653. Em 01/01/2027, um sobrenome espanhol, em 1896, deu 321 com `HESP` e zero com `ESP`. Dica de [leoporto15](https://github.com/leoporto15), na issue [1178](https://github.com/jotage0410/genealogia-brasil/issues/1178).

**A ficha do filho veio quase vazia? Abra a do chefe.** Profissão, filiação e quem trouxe a família costumam estar só na ficha dele.
1. Nos **Registros relacionados**, veja quem está como CHEFE, com o número de ordem 1.
2. Procure o nome dele na lista e clique em **Ver Mais**. A página leva uns 15 segundos.
3. Leia Profissão, Filiação (o primeiro nome do pai dele), Última residência, Introductor e Notas, que avisa quando o nome estava abreviado no livro.

Exemplo inventado: a ficha de Bento Jatobá, filho, não diz nada. A do chefe diz agricultor, filho de Simão. *Engana* quando o livro também não dizia. Testado em 30/12/2026, em duas famílias. Dica de [krustbr](https://github.com/krustbr), na [issue 940](https://github.com/jotage0410/genealogia-brasil/issues/940).

**Entrou sem vapor e muito depois da chegada? Leia onde morava e há quanto tempo.** Quem já vivia no Brasil também passava pela Hospedaria: doente que saiu do hospital, colono que trocava de fazenda. Essa matrícula não é a chegada ao país, mas diz onde a pessoa morava.
1. Busque o sobrenome sem filtrar por ano e abra **Ver Mais** também de quem entrou muito depois da época em que a família diz que ele chegou.
2. Leia os campos do fim da ficha: **Res_Local** (onde morava), **Res_Tempo** (há quanto tempo), **Fazendeiro**, **Destino** e **PQEntraram** (por que entrou).
3. O vapor está vazio e **Res_Tempo** está preenchido? A pessoa já estava aqui. Use o lugar e o tempo para escolher o cartório, a paróquia e o ano em que começar a busca. Antes, veja de que município aquele lugar era distrito na época.

Exemplo inventado: Simão Jatobello, italiano, 58 anos, entra em 1913, sozinho e sem vapor. A ficha diz que morava havia 10 anos em um distrito do interior e voltava para a fazenda de Bento Curió. A busca do casamento dos filhos passa a ser no cartório daquele distrito, de 1903 em diante.

*Engana* porque a idade e o tempo de residência são o que a pessoa disse no balcão, a ficha não diz a vila de origem, e dois homônimos podem ter passado pela Hospedaria em anos diferentes. Testado em 31/12/2026 em uma ficha de 1913, lida só no índice do site; a imagem do livro não foi aberta. Dica de [Medawarjv](https://github.com/Medawarjv).

**O botão "Visualizar" deu erro 404?** O problema é do site, e não seu. No livro 09A, as páginas testadas até a 30 abriram, e as da 35 em diante, não. Tente de novo outro dia. Enquanto isso, leia a ficha do chefe e peça a cópia da página ao museu, em `pesquisa@museudaimigracao.org.br`. Testado em 30/12/2026. Dica de [krustbr](https://github.com/krustbr), na [issue 941](https://github.com/jotage0410/genealogia-brasil/issues/941).

### Navio para Santos: a lista tem a família, a cidade e a fazenda
Serve quando a família lembra o nome do navio e não a data, quando ela não aparece na Hospedaria, ou quando a matrícula só diz "italiano". O Museu da Imigração tem [listas de passageiros](https://www.museudaimigracao.org.br/acervo/passageiros) de navios que chegaram a Santos de 1888 a 1973, com falhas. Cada uma é um PDF grátis, sem login.

1. **Sabe só o navio?** Abra `https://www.museudaimigracao.org.br/acervo/passageiros?navio=NOME`. Vêm as datas das viagens guardadas, cada uma com o PDF.
2. **Já achou a família na Hospedaria?** Anote o navio e o dia da chegada, e abra a lista daquela viagem. Na matrícula, o campo do navio também funciona sozinho, sem acento.
3. A lista não tem busca por nome de gente, e a ordem não é alfabética. Leia folha por folha: nome, idade e parentesco.
4. **Leia até a borda direita.** Algumas listas têm a coluna "último domicílio", com a cidade.
5. **Vá até a última folha do PDF.** Em navios dos anos 1920 pode haver ali a relação dos imigrantes com passagem paga pelo Estado: "Immigrantes chamados de... e embarcados no vapor...". Ela diz a última residência, o nome da fazenda e a estação de trem. Pode haver duas cópias, e a fazenda estar só em uma, em Observações.
6. Leia os vizinhos. Gente da mesma cidade e para a mesma fazenda costuma ser parente.
7. Compare o sobrenome da mulher nos dois papéis: cada escrivão errou de um jeito.

**Exemplo inventado:** a família Jatobá só lembra "vapor Aurora". A busca dá três viagens. Na segunda, Bento aparece com a mulher e dois filhos, sem cidade. No fim do mesmo PDF está o resto: Vila do Ipê, fazenda Curió, estação Boa Vista.

**Quando engana:** de 1924 a 1930 quase só há lista de navio japonês. O nome do navio pode estar com outra grafia: ache [pela data](#navio-para-santos-ache-a-lista-pela-data-e-não-pelo-nome). Último domicílio não é lugar de nascimento. A fazenda é o destino previsto, e a família podia sair logo. Não achar não prova que ela não veio nele. Testado em 30/12/2026, com navios dos anos 1890 e 1920.

### Navio para Santos: ache a lista pela data, e não pelo nome
Serve quando a matrícula da Hospedaria dá o vapor e o dia, mas a busca pelo nome do vapor não traz aquela viagem.

1. Nas [listas de passageiros](https://www.museudaimigracao.org.br/acervo/passageiros), deixe o navio vazio e preencha dia, mês e ano, **sem zero na frente**: 1 e 7, e não 01 e 07. Pelo endereço: `https://www.museudaimigracao.org.br/acervo/passageiros?navio=&periodo_ano=&periodo_ano2=&dia=1&mes=7&ano=1895`.
2. Vem o navio daquele dia, com a grafia que o site usa. Não veio? Busque só o ano, com `periodo_ano=1895&periodo_ano2=1895`, e passe as páginas com `&page=2`, `&page=3`. São dez listas por página, fora da ordem de data.
3. Abra o PDF. Cada porto de embarque tem capa e folhas próprias. Veja nas capas quais são e leia as do porto da sua família.
4. Nas folhas de Lisboa, a coluna "Naturalidade ou último domicílio" traz a vila. A linha do chefe diz o nome, e as de baixo repetem com aspas.
5. Na matrícula, o PDF da página não mostra o chefe que a ficha indica? Abra o arquivo de número seguinte.

Exemplo inventado: a matrícula de Bento Jatobá diz vapor "Sabiaa", 3 de março de 1896. Pelo nome só vêm outros anos. Com o navio vazio e o dia 3, mês 3, ano 1896, vem o "Sabiá", e a folha de Lisboa diz "Vila do Ipê".

*Engana* porque o PDF pode não ter todos os portos em que o navio parou: a família do teste não estava em nenhuma folha. Não achar não prova que ela não veio nele. Testado em 31/12/2026, com um vapor de 1895: o dia trouxe uma lista só, a certa, com uma letra diferente no nome. O arquivo de número seguinte foi visto em um livro só. Dica de [lucasalmeida80](https://github.com/lucasalmeida80), na issue [1103](https://github.com/jotage0410/genealogia-brasil/issues/1103).

### Da ficha de Registro de Estrangeiro ao navio, e daí ao PDF
Serve quando a matrícula da Hospedaria não acha o nome: a pessoa não dormiu lá, chegou mais tarde ou o sobrenome saiu trocado. O dia do desembarque, escrito na ficha de Registro de Estrangeiro (R.E.), leva ao navio, e o navio leva à lista de passageiros. As buscas são grátis e sem login.

1. **Leia o dia do desembarque na ficha inteira.** O índice da [pesquisa de Registro de Estrangeiro](https://web.arquivoestado.sp.gov.br/web/acervo/solicitacao_certidoes/delegacia) só mostra o ano em que a ficha foi feita, e não o da chegada. O dia, o porto e o navio estão na ficha, que vem na certidão. Quem pede é a pessoa, com a conta gov.br dela.
2. Achou "20/08/1938" impresso na carteira? É a data do Decreto 3.010, e não a da chegada.
3. **Ache os navios daquele dia.** Na [busca de listas de passageiros do Arquivo do Estado](https://web.arquivoestado.sp.gov.br/web/acervo/solicitacao_certidoes/lista_passageiros_pesquisa), escolha dia, mês e ano e clique em **Buscar**. Espere até um minuto: o resultado aparece embaixo dos campos. A [busca do Museu](#navio-para-santos-ache-a-lista-pela-data-e-não-pelo-nome) também procura por dia.
4. **Abra o PDF de cada navio e leia a capa.** Um PDF pode ser só uma parte da chegada: quem embarcou num porto, só a 3ª classe, ou só quem entrou já na costa do Brasil. A família não está? Procure a parte do porto dela, como Lisboa, Leixões ou Hamburgo.
5. Volte à matrícula da Hospedaria com o navio e o dia, e teste o sobrenome com outra grafia.

Exemplo inventado: o índice mostra Bento Jatobá com o ano de 1945. A ficha diz "desembarque em Santos, 14/05/1922". Nesse dia chegaram três navios, e no PDF do segundo está Bento, 24 anos, sozinho, embarcado em Lisboa.

*Engana* de quatro jeitos. Quem desembarcou no Rio ou veio por terra não está nas listas de Santos. Bebê viaja no grupo da mãe, sem sobrenome: procure o adulto. Para quem chegou depois de 1938, o ano da ficha pode ser o da chegada: confira na ficha. E a ficha pode citar gente viva: use só para quem já morreu. Testado em 01/01/2027, com duas datas tiradas de fichas lidas na imagem: a busca por dia trouxe os navios certos nas duas. Um dos PDFs era só a parte de um porto, e outro só trazia gente em trânsito de Buenos Aires. Dica de [joaomj](https://github.com/joaomj).

### A estação da fazenda não existe mais: os relatórios da Sorocabana
A lista do navio ou a Hospedaria diz só o nome da estação. O relatório de 1923 da Estrada de Ferro Sorocabana lista as estações com ramal, quilômetro e altitude: pelas vizinhas, dá para achar a cidade.

1. Baixe o [relatório de 1923](https://memoriaferroviaria.assis.unesp.br/memoriaferroviaria/documentos/ESTRADA%20DE%20FERRO%20SOROCABANA/BR_APESP_003REL_EFS_1923.pdf), no acervo [Memória Ferroviária, da Unesp](https://memoriaferroviaria.assis.unesp.br/).
2. Procure o nome da estação no PDF, que tem texto.
3. Veja o ramal e as estações antes e depois.
4. Procure o cartório e a igreja da cidade a que o lugar pertencia naquele ano.

**Exemplo inventado:** "estação Boa Vista" aparece entre duas estações do ramal da Vila do Ipê. O nascimento dos filhos estava no cartório da vila.

**Quando engana:** o texto automático erra letras, e o mesmo nome de estação se repete em outras ferrovias. Vale só para a Sorocabana. Testado em 30/12/2026, com uma estação de ramal extinto.

### Pirassununga: os livros da igreja, de casa

Serve para achar família da região antes do cartório, ou quando o livro do cartório está fechado: os dois filmes de cartório da cidade que tentamos, 008154960 e 008154961, estavam com cadeado.

1. Na busca de texto completo do FamilySearch, prenda a busca ao filme pelo endereço, com `q.groupName=004632462`.
2. Use uma ou duas palavras, cada uma com `+`.
3. Role a lista até o fim antes de ler.
4. Abra a imagem e confira.

**Exemplo inventado:** `+Rita +Jatobá`, presa ao filme 004632464, mostra os batismos de 1912 a 1919 em que os dois nomes aparecem na mesma folha.

**Quando engana:**
- Um filme pode ter livro de cidade vizinha. Olhe a cidade no título.
- As duas palavras podem estar em registros diferentes da mesma folha, e o índice troca letras do sobrenome.
- "Faça sua busca novamente" é erro do site, não é zero.

Testado em 28/12/2026, com busca nos filmes 004632461 a 004632466 e imagens abertas em três deles. Nos óbitos não há teste que valha: no 004632468, a busca só trouxe batismos de Leme. Dica de [rckmath](https://github.com/rckmath).

**Sobrenome comum? Filtre o ano pelo endereço.** A busca aceita os campos no próprio endereço, inclusive o ano de chegada: `https://www.museudaimigracao.org.br/acervo/registro-de-matricula?nome=&sobrenome=PEDAÇO&nacionalidade=&chegada=ANO`. Um sobrenome comum devolve centenas de nomes, e o site mostra poucos por vez. Ano a ano, a lista fica curta, e dá para achar o chefe da família pela idade.

1. Busque um pedaço do sobrenome, sem a vogal do fim, com `chegada=` para cada ano provável.
2. Escolha o chefe pela idade esperada.
3. A imagem da página do livro fica em `https://www.museudaimigracao.org.br/uploads/portal/acervo/livros/pdfs/LNNN_PPP.pdf`, com o livro e a página em três algarismos cada.
4. Leia navio, dia de chegada e destino na **primeira linha da página**: as famílias de baixo repetem com aspas.

Exemplo inventado: Tiziano Jatobello, nascido por volta de 1850, chegou "lá por 1890". `sobrenome=Jatobel&chegada=1890` dá quatro nomes; o chefe de 40 anos está no livro 21, página 152; `L021_152.pdf` mostra a mulher e cinco filhos, o navio e a fazenda de destino. *Engana:* a lista repete nomes de uma página para outra; o navio do livro pode não ser o do passaporte; destino em branco é comum. Em 28/12/2026, o filtro de ano achou duas famílias que a busca sem ano não mostrava, conferidas pelas idades e pelos nomes dos filhos. No mesmo dia, o "Ver Mais" deu erro 500 numa ficha: aí o PDF resolve. Dica de [helommr](https://github.com/helommr), no [PR 165](https://github.com/jotage0410/genealogia-brasil/pull/165).

### São Simão e Cravinhos: o batismo que diz a cidade dos pais

Serve para família que passou pelo café da região de Ribeirão Preto e só aparece nos papéis como "natural do Estado do Rio" ou "da Itália".

| Igreja | Batismos | Casamentos |
|---|---|---|
| São Simão | 004618130 (1888 a 1899), 004618131 (1896 a 1907), 004618132 (1907 a 1913) e 004618133 (1913 a 1919) | 004618134 (1888 a 1921) |
| Cravinhos | 004618125 (1899 a 1907), 004618126 (1907 a 1913), 004618127 (1913 a 1919) e 004618128, item 1 (1919 a 1921) | 004618128, itens 2 a 5 (1898 a 1914), e 004618129 (1914 a 1926) |

1. Liste os filhos do casal, do mais velho ao mais novo. O batismo do caçula pode dizer o que os outros calam.
2. Procure os que nasceram de 1914 em diante no filme 004618133, item 2. O registro que li ali traz onde o pai e a mãe nasceram e em que igreja casaram.
3. Na busca de texto completo, prenda a busca ao filme: `https://www.familysearch.org/pt/search/full-text/results?q.groupName=004618133&q.text=NOME`.
4. Troque as letras como a máquina trocaria: x por s, i por o no fim do sobrenome italiano, e a letra maiúscula do começo.
5. Abra a imagem e confira.
6. Não veio nada? Abra uma folha do livro com `?view=fullText` no fim do endereço e passe uma a uma: o texto lido pela máquina fica ao lado da imagem.

**Exemplo inventado:** o casamento de Rita Jatobá, de 1940, diz que o pai é "do Estado de Minas". O batismo do irmão dela, em São Simão, em 1916, diz a cidade.

**Quando engana:**
- Zero na busca não prova nada: a máquina erra muito nome nesses livros, e o filme 004618125 não respondeu à busca.
- Dois irmãos podem dar igrejas diferentes para o casamento dos mesmos pais. Anote as duas e procure o registro.
- As primeiras imagens dos livros de casamento de Cravinhos aparecem com restrição. São poucas, no começo.

Testado em 31/12/2026: busca de texto nos filmes 004618128, 004618131, 004618132, 004618133 e 004618134, e leitura folha por folha de cerca de 150 imagens dos casamentos de Cravinhos, de 1898 a 1906. Os casamentos que li dizem os pais dos noivos. Dica de [LeAlencar](https://github.com/LeAlencar).


### Caconde, Tambaú e Santa Rosa de Viterbo: livros de cartório que abrem em casa
Na coleção "Brasil, São Paulo, Registro Civil, 1925-2023" há muitos **talões**: a certidão que o cartório escrevia no dia e mandava para o arquivo do estado. Trazem os pais, a idade e a terra de cada um. Estes abriram em casa, com conta grátis.

| Cidade | Filme | O que é |
|---|---|---|
| Caconde | [102473299](https://www.familysearch.org/search/film/102473299) | casamentos, de maio de 1929 a outubro de 1931 |
| Caconde | [102680733](https://www.familysearch.org/search/film/102680733) | óbitos; vimos 1934 |
| Caconde | [103208878](https://www.familysearch.org/search/film/103208878) | óbitos, de dezembro de 1935 a dezembro de 1936 |
| Caconde | [103596008](https://www.familysearch.org/search/film/103596008) | óbitos, de abril a dezembro de 1940 |
| Caconde | [102681999](https://www.familysearch.org/search/film/102681999) | casamentos; vimos 1945 |
| Caconde | [102708238](https://www.familysearch.org/search/film/102708238) | casamentos; vimos 1947 |
| Caconde | [103068908](https://www.familysearch.org/search/film/103068908) | óbitos; vimos 1951 |
| Tambaú | [103240193](https://www.familysearch.org/search/film/103240193) | casamentos; vimos 1934 |
| Tambaú | [103354470](https://www.familysearch.org/search/film/103354470) | óbitos, de abril de 1971 a junho de 1973 |
| Santa Rosa de Viterbo | [102708943](https://www.familysearch.org/search/film/102708943) | óbitos; vimos 1943 |
| Santa Rosa de Viterbo | série com o título "São Simão", de maio de 1929 a junho de 1932 | casamentos; vimos um de Santa Rosa, de 1931 |

1. Busque o nome na coleção. Diz "Imagem indisponível"? Não pare aí.
2. Veja na tabela se há talão daquele ano e abra o filme.
3. Vá pela data. Os termos estão quase sempre em ordem.
4. Leia o talão: ele diz o livro, a folha e o termo, que servem para pedir a certidão.

**Exemplo inventado:** o índice do casamento de Bento Jatobá, de 1931, não mostra a imagem. No filme 102473299, pela data, está o talão, com os pais dos noivos e o número do livro.

**Quando engana:**
- **Santa Rosa aparece como São Simão.** O distrito saiu de lá. Leia o nome do cartório no alto da folha.
- O índice erra o ano e o nome: confira sempre na imagem.
- Há buracos. Na lista de imagens de Tambaú não vimos óbitos de 1945 a 1948; uma ficha de 1946, de outra série, só abria em centro do FamilySearch. Um casamento de Caconde de 1955 também não abriu.
- Os livros mais novos citam gente viva. Use só para quem já morreu.

Testado em 31/12/2026 e 01/01/2027: uma ou mais páginas de cada filme, lidas na imagem. Nenhum foi folheado inteiro, e pode haver outros. Dica de [julioy1](https://github.com/julioy1).

### Jaboticabal: o livro que guarda a capela de Pitangueiras

Serve para quem nasceu ou casou em Pitangueiras no fim do século 19. Na igreja de lá, os casamentos que estão no FamilySearch começam em 1902 e os batismos em 1904. Antes, o lugar era uma capela, e o padre anotava no livro de Jaboticabal.

| O que | Filme |
|---|---|
| Batismos de 1874 a 1890 | 004633102 (o item 2 é só de filhos de mulheres escravizadas, de 1874 a 1885) |
| Batismos de 1890 a 1895 | 004633103 |
| Batismos de 1895 a 1900 | 004633104 |
| Casamentos de 1868 a 1895 | 004633110, itens 5 e 6 |
| Casamentos de 1895 a 1919 | 004633111 |

1. Na busca de texto completo, prenda a busca ao filme: `https://www.familysearch.org/pt/search/full-text/results?q.groupName=004633103&q.text=NOME`.
2. Filho de mãe solteira: procure `"natural de"` e o nome da mãe.
3. Anote os padrinhos. O mesmo padrinho em dois filhos de uma mãe com nome comum ajuda a mostrar que ela é uma só.
4. A mãe pode ter sido escravizada até 1888. Procure o nome dela também no filme 004633102: lá o registro diz quem era o senhor.
5. Abra a imagem e confira.

**Exemplo inventado:** Bento Ipê diz no casamento que nasceu em Pitangueiras em 1898. A igreja de lá não tem livro desse ano. O batismo está no de Jaboticabal, e o padre escreveu que foi na capela das Pitangueiras.

**Quando engana:**
- Zero na busca não prova nada: a máquina erra nomes.
- Frase longa às vezes devolve "Faça sua busca novamente". Use menos palavras.

Testado em 31/12/2026: busca de texto nos filmes 004633102, 004633103, 004633110 e 004633111, e imagens abertas de casa nos batismos de 1874 a 1895 e nos casamentos de 1890 a 1895. O filme 004633104 só vi no catálogo. Dica de [LeAlencar](https://github.com/LeAlencar).


### Avaí: o livro que guarda a capela de Tibiriçá

Serve para quem casou na igreja em Tibiriçá, hoje distrito de Bauru, e não aparece nos livros de Bauru. Pelo menos parte dos casamentos da capela está no livro de Avaí, cidade vizinha que saiu de Bauru em 1919. O catálogo do FamilySearch diz só "Avaí".

1. Com a conta grátis aberta, abra o filme 004632019 e escolha o item 13, casamentos de 1924 a 1935. São 211 imagens.
2. Para pular de ano, escreva o número da imagem. A 30 é do fim de 1925, e a 148, do começo de 1932.
3. Procure "Tibiriçá" no começo de cada termo e leia o nome dos noivos.
4. Não achou? Siga para os livros da igreja de Bauru e para o cartório.

**Exemplo inventado:** Bento Jatobá e Rita Curió moravam em Tibiriçá e casaram em 1930. Nos livros de Bauru não há nada. O casamento está no de Avaí, e o padre escreveu que foi na capela de Tibiriçá.

**Quando engana:** não sei se todos os casamentos da capela foram para esse livro, nem onde estão os batismos. Não achar ali não quer dizer que não casaram.

Testado em 01/01/2027: li na imagem um casamento da capela, de 1932, e a transcrição automática de novembro de 1925 a junho de 1926. O resto do livro não folheei.

### Taquaritinga e Jurema: onde cada livro de casamento começa e termina
Jurema, hoje Jurupema, era capela da paróquia de São Sebastião de Taquaritinga. Os casamentos das duas estão em dois filmes do [catálogo 166856](https://www.familysearch.org/pt/search/catalog/koha:166856) do FamilySearch. Serve para não dar por lido um livro que continua no outro filme.

| Filme | Imagens | O que é |
|---|---|---|
| [004633140](https://www.familysearch.org/search/film/004633140) | até a 666 | Matriz de Taquaritinga, casamentos de 1899 até maio de 1921 |
| [004633141](https://www.familysearch.org/search/film/004633141), item 1 | 5 a 62 | continuação da matriz, de 19/05/1921 a 21/10/1922. Inclui atos da capela de Santa Ernestina |
| [004633141](https://www.familysearch.org/search/film/004633141), itens 2 e 3 | | óbitos de 1912 a 1920, segundo o catálogo |
| [004633141](https://www.familysearch.org/search/film/004633141), itens 4 e 5 | 235 a 311 | Jurema, casamentos de 04/01/1913 a 11/12/1920. Muitos foram na capela de Santo Antônio de Pádua, e alguns citam Fernando Prestes ou Cândido Rodrigues |

1. Entre na conta grátis e abra o filme pelo ano do casamento.
2. Leia o nome dos noivos na margem. É mais rápido que o texto do termo.
3. Casou em 1921? Veja o fim do primeiro filme e o começo do segundo.
4. Não achou na matriz? Procure em Jurema, e o contrário também.

**Exemplo inventado:** Bento Jatobá casou em junho de 1921. O filme 004633140 termina em maio, e parece que o casamento não existe. Ele está no outro filme, no item 1.

**Quando engana:**
- Algumas imagens têm cadeado: 562 a 566 e 668 a 670 no primeiro filme; 1 a 4 e 63 no segundo.
- Há tinta apagada perto do fim do primeiro filme.
- O texto automático erra nomes: um casamento que está no livro pode não aparecer na busca.
- Neste catálogo não há livro de Jurema depois de 11/12/1920, nem da matriz depois de 21/10/1922.
- O cartório de Jurema (filme 008152569, de 1912 a 1922) não abriu em casa.

Testado em 29 e 30/12/2026: percorridos os casamentos de janeiro de 1919 a outubro de 1922 na matriz e os de 1918 a 1920 em Jurema, quase todos pelo texto automático. Lemos na imagem cerca de dez páginas, entre elas as do começo e do fim dos livros. O resto não foi folheado. Dica de [julioy1](https://github.com/julioy1).

### Cerquilho: o livro que aparece como Tupã

Serve para achar família que trabalhou nas fazendas da região de Tietê antes de ir para a capital ou para o ABC. Na busca de texto completo, o livro de batismos da igreja de São José de Cerquilho de 1914 a 1925 tem o título errado: "São José, Tupã". Quem filtra por Cerquilho não vê o livro, e quem lê "Tupã" passa direto.

| O que | Filme |
|---|---|
| Batismos de 1914 a 1925 | 004632373 (título errado: Tupã) |
| Batismos de janeiro de 1926 a junho de 1929 | 007021970 |
| Casamentos de 1914 a 1925 | 004000286 |
| Óbitos de 1914 a 1929 | 004632392 |

1. **De 1914 a 1925:** prenda a busca de texto ao filme, sem filtro de cidade: `https://www.familysearch.org/pt/search/full-text/results?q.surname=SOBRENOME&q.groupName=004632373`.
2. Leia também os padrinhos. O casal que você procura pode estar ali como padrinho do filho de um vizinho, e isso já mostra que ele morava lá naquele ano.
3. **De 1926 a 1929:** o filme 007021970 não tem busca de texto. Folheie: são 104 imagens, na ordem do batismo.
4. Nesse livro o registro é um formulário impresso. Diz o dia e o lugar do nascimento, às vezes com o nome da fazenda, a nacionalidade dos pais e onde eles casaram.
5. Achou o batismo? Peça no cartório de Cerquilho o nascimento, em inteiro teor. Um registro civil dos anos 1920 que vi no índice cita os quatro avós.

**Exemplo inventado:** a família Jatobello só lembra que o tio Bento, já falecido, nasceu "para os lados de Tietê", em 1928. O índice não o mostra. Folheando o filme 007021970, ele está lá, com o nome da fazenda.

**Quando engana:**
- Zero na busca não prova nada: a máquina erra nomes, e sobrenome italiano mais ainda.
- O batismo pode ser semanas depois do nascimento, e o nome da criança pode sair em português.
- Os registros de Tupã de verdade estão em outros livros.
- Quem nasceu há menos de 110 anos e não tem óbito conta como vivo: esse não se pesquisa.

Testado em 31/12/2026: busca de texto nos filmes 004632373 e 004632392, e imagens dos dois livros de batismos abertas de casa. O de 1926 a 1929 folheei só em parte. Os casamentos só vi no catálogo, e o registro civil, só no índice. Dica de [LeAlencar](https://github.com/LeAlencar).

### Santa Rita do Passa Quatro: o nome do fazendeiro cortado na matrícula

Serve quando a coluna Destino da matrícula da Hospedaria traz o nome do fazendeiro cortado ou ilegível.

1. Anote o que dá para ler do nome.
2. Abra a [lista de fazendas de Santa Rita do Passa Quatro](http://www.imigrantesitalianos.com.br/FAZENDAS_SANTARITADOPASSAQUATRO.html), grátis e sem login. Ela reproduz o livro *Imagens da Época do Café*, de Carlos Alberto Del Bel Belluz (1991): fazendas e donos em 1887, e uma lista posterior de donos com os pés de café.
3. Procure por um pedaço do sobrenome com Ctrl+F.

**Exemplo inventado:** a matrícula diz "João Jatobá de Oliv...". A lista tem um só João Jatobá, de Oliveira.

**Quando engana:** a lista com os pés de café não dá o nome da fazenda, e pai e filho podem ter o mesmo nome. É pista para saber em que fazenda procurar, não prova de que a família morou lá.

Testado em 29/12/2026 com um nome cortado, que a lista completou. Não vimos o livro impresso. Dica de [bzangi](https://github.com/bzangi).

### São Carlos: óbitos, cemitérios e habilitações de casamento
O Arquivo Público e Histórico de São Carlos, da [Fundação Pró-Memória](https://promemoria.saocarlos.sp.gov.br/registroscivisdigitalizados), pôs parte do acervo no FamilySearch. Segundo a página da fundação, estão lá:

| O que | Anos |
|---|---|
| Registros civis de óbito | 1889 a 1999 |
| Guias de sepultamento | 1896 a 2013 |
| Livros do Cemitério Nossa Senhora do Carmo | 1896 a 2007 |
| Livros do Cemitério Santo Antônio de Pádua | 1964 a 1990 |
| Habilitações de casamento de São Carlos | 1890 a 1921 |
| Habilitações de casamento de Santa Eudóxia | 1913 a 1921 |

A habilitação é o maço de papéis que os noivos entregavam para casar. Costuma ter a certidão de nascimento ou de batismo dos dois, e por isso pode dizer a cidade de origem de quem veio da Itália, de Portugal ou de outro estado.

1. Entre na conta grátis do FamilySearch e abra [Imagens](https://www.familysearch.org/pt/records/images/).
2. Em localidade, escreva São Carlos, São Paulo, e escolha o grupo pelo tipo e pelo ano.
3. Repita com Santa Eudóxia, Água Vermelha e os outros distritos.
4. Não sabe o ano da morte? Comece pelos livros do cemitério.

**Exemplo inventado:** o casamento de Bento Jatobello, de 1905, só diz "natural da Itália". Na habilitação está a certidão que ele trouxe, com o nome do *comune*, o município italiano.

*Engana* porque guia de sepultamento dá o dia do enterro, e não o da morte. Os documentos mais novos citam gente viva: use só para quem já morreu. **Não testado:** em 01/01/2027 lemos a página da fundação, com os anos acima, mas não abrimos os livros no FamilySearch. Pode haver cadeado. Dica de [julioy1](https://github.com/julioy1).

### Ibitinga e Ibaté: dois livros de óbitos com o título errado

Serve para achar óbito da igreja nessas cidades, e para não dizer "não achei" por ter aberto o livro errado. Os dois estão no FamilySearch, em **Imagens**, e pedem conta grátis.

| O catálogo diz | O que é |
|---|---|
| Filme 004004570, item 7: "Ibitinga, casamentos paroquiais, 1886 a 1923" | **Óbitos** de Ibitinga, livro 1. Imagens 5 a 67: 1886 a abril de 1902. Imagens 68 a 102: 1920 a 1923. No fim está escrito "Continua no livro nº 2" |
| Filme 004004569, item 1: "Ibitinga, óbitos paroquiais, 1906 a 1949" | Óbitos de **Ibaté**, em todas as imagens que abrimos |

1. Abra o livro e leia as primeiras linhas de um registro: elas dizem a matriz e se é óbito, batismo ou casamento.
2. Está em ordem de data. Pule de dez em dez imagens até chegar perto do ano.

**Exemplo inventado:** Rita Curió morreu em Ibitinga em 1921. Procure no livro que o catálogo chama de casamentos, entre as imagens 68 e 102.

**Quando engana:** de 1902 a 1920 não há óbito de Ibitinga nesses dois livros. Em 1922 o bispo autorizou copiar assentos de folhas soltas, então pode haver registro fora de ordem. Sete imagens do primeiro têm cadeado. Do segundo só abrimos quatro (7, 60, 90 e 120, de 150), e pode haver um trecho de Ibitinga.

Testado em 29/12/2026, por amostra: 14 imagens do primeiro e 4 do segundo. Dica de [bzangi](https://github.com/bzangi).

### Macatuba: os óbitos de 1930 a 1932 estão em Bocaiúva, Minas Gerais

Macatuba chamava-se **Bocaiúva** de 1912 a 1944, e há uma Bocaiúva em Minas Gerais. No FamilySearch, em **Imagens**, um livro de óbitos do cartório de Macatuba está guardado na cidade mineira. Serve para achar óbito de 1930 a 1932 em Macatuba, e para quem pesquisa a Bocaiúva mineira não juntar gente de outra cidade à família.

| O site diz | O que é |
|---|---|
| Grupo de imagens 103302852, "Óbitos", Bocaiúva, Bocaiúva, Minas Gerais, outubro de 1930 a agosto de 1932, 196 imagens | Óbitos do **registro civil de Macatuba, São Paulo**, guardados no Arquivo do Estado de São Paulo |

1. Com conta grátis, abra [o grupo 103302852](https://www.familysearch.org/pt/records/images/search-results?page=1&imageGroupNumbers=103302852). Pela cidade, o caminho é Imagens, lugar "Bocaiúva, Minas Gerais", data de 1930 a 1932.
2. Abra o livro e clique em **Informações**. O "Criador" diz Registro Civil de Macatuba (e de Bocaina), e o "Guardião" é o Arquivo do Estado de São Paulo. A coleção do grupo é a do registro civil de São Paulo, não a de Minas.
3. Folheie pela data: os assentos estão em ordem. A leitura começa na imagem 4.

**Exemplo inventado:** Bento Jatobá morreu em Macatuba em 1931. Procurar só por Macatuba pode dar zero, porque um livro desse ano está guardado em Bocaiúva, Minas Gerais.

**Quando engana:** as três primeiras imagens têm cadeado. O painel cita também Bocaina, São Paulo, então um trecho pode ser de lá: confira a cidade no corpo do assento, que na época se escrevia "Bocayuva". Não sabemos se outros livros de Macatuba estão no mesmo lugar.

Testado em 01/01/2027: painel lido e uma página aberta, de outubro de 1930, que diz "cidade de Bocayuva". O [IBGE](https://cidades.ibge.gov.br/brasil/sp/macatuba/historico) confirma o nome antigo. Não folheamos o resto do livro nem testamos a busca pelo nome de Macatuba.

### A rua mudou de nome: o endereço antigo no Diário da Justiça
Serve quando a certidão diz "Rua X, nº 3" e ninguém sabe qual é a casa de hoje. O edital de processo de imóvel costuma trazer o endereço novo e o antigo, a matrícula e o cartório de imóveis.

1. Abra a [pesquisa avançada do Diário da Justiça](https://dje.tjsp.jus.br/cdje/consultaAvancada.do). Ela vai de 2007 até hoje. Marque todos os cadernos.
2. Escreva o nome antigo da rua entre aspas e o bairro, com `E` no meio: `"Rua da Esperança" E "Vila Sabiá"`. Repita com o nome de hoje e o número, com e sem vírgula. Não ponha "nº".
3. Abra a página pelo ícone do PDF e procure "EDITAL DE CITAÇÃO". Anote a matrícula e o cartório.
4. Com o número do processo, veja as partes na [consulta do Tribunal](https://esaj.tjsp.jus.br/cpopg/open.do). Processo antigo se busca na opção "Outros".
5. A certidão da matrícula, no cartório de imóveis, é paga. Ela conta quem foram os donos.

Exemplo inventado: o óbito de Gaspar Jatobá, de 1938, diz "Rua da Esperança, 3". Um edital de 2009 fala da "Rua Rita Curió, n. 40 (antiga Rua da Esperança, n. 3)" e dá a matrícula.

*Engana* porque só aparece casa que teve processo de 2007 para cá. E o edital cita herdeiro vivo: use só o endereço e quem já morreu. Testado em 29/12/2026, com uma rua da capital: o nome antigo com o bairro trouxe dois editais, os dois com o endereço velho e a matrícula. Dica de [helommr](https://github.com/helommr), na issue [264](https://github.com/jotage0410/genealogia-brasil/issues/264).

### Diário Oficial: o edital de casamento diz onde os noivos nasceram

Quem casava em cartório da capital saía no Diário Oficial, num aviso chamado **proclamas**. Ele traz os noivos, a profissão, a cidade e o dia em que cada um nasceu, e os pais dos dois. Ajuda muito quem tem avô que veio do Nordeste, de Minas ou de outro país e não sabe de que cidade.

1. Abra a [Imprensa Oficial](https://www.imprensaoficial.com.br) e use a caixa **Busca por Palavra**, na página inicial. A "Busca Avançada" não serve aqui: só lê de 2003 em diante.
2. Escreva **uma palavra rara do casal e `casar`**. Pode ser o sobrenome menos comum ou o primeiro nome menos comum, do noivo ou da noiva.
3. Clique em **Buscar**. Na primeira vez, uma explicação do site cobre a tela: feche no X.
4. Na lista da esquerda, clique na **década** do casamento. Com poucos resultados, ela mostra os anos.
5. Abra a página e leia a imagem. O subdistrito, no alto do edital, é o cartório onde pedir a certidão.

**Exemplo inventado:** Bento Jatobá casou em São Paulo nos anos 1950, e a família só sabe que ele "era da Bahia". `Jatobá casar`, na década de 1950, traz o edital de Vila Mariana: ele nasceu em 12 de março de 1929, em Vila do Sabiá, filho de Pedro Jatobá e de Rita Curió. Agora dá para procurar o nascimento na cidade certa.

**Por que não o nome inteiro:** quem leu o jornal foi um programa, e ele troca letras. Peguei na imagem oito casais, de uma página de 1934 e outra de 1956. Com o nome inteiro entre aspas, a busca achou 3 das 16 pessoas. Com uma palavra do casal, `casar` e a década, achou 7 dos 8 casais, e seis deles estavam entre os três primeiros resultados.

**Quando engana:**
- **Zero não prova nada.** Tente o outro noivo, o sobrenome dos pais e a cidade onde a pessoa nasceu.
- O edital diz que eles queriam casar, não que casaram. Confirme na certidão.
- Quase tudo vai dos anos 1930 aos 1970: antes e depois há poucas páginas.
- Só vi cartórios da capital. As cidades do interior aparecem como lugar de nascimento.
- Alguns editais dizem só a idade, sem o dia.
- Noivos dos anos 1950 em diante podem estar vivos. Use para a sua família e não publique.

Testado em 29/12/2026: `"pretendem casar"`, entre aspas, trouxe 16.258 páginas. Dica de [luis-braghin](https://github.com/luis-braghin), na issue [299](https://github.com/jotage0410/genealogia-brasil/issues/299). Passo a passo de [t1zzo](https://github.com/t1zzo), no [PR 555](https://github.com/jotage0410/genealogia-brasil/pull/555).

### Diário Oficial: o edital de título de eleitor diz os pais

Quem votava em outro lugar e pedia para votar na capital saía no Diário Oficial, num aviso de **transferência**. Os que li trazem o nome, o pai, a mãe, a zona e o estado de onde a pessoa vinha e o número do título. Serve para quem se mudou para São Paulo já adulto e a família não sabe de quem era filho, nem de que estado veio.

1. Abra a [Imprensa Oficial](https://www.imprensaoficial.com.br) e use a caixa **Busca por Palavra**, na página inicial.
2. Escreva o sobrenome mais raro e `titulo zona filho`, sem aspas.
3. Não veio? Escreva só o nome completo, também sem aspas.
4. Olhe os resultados do caderno **Executivo** e abra a página. Leia a imagem, não o trecho da busca.
5. Repita com o marido ou a mulher: cada um podia transferir o título em um ano.

**Exemplo inventado:** a família sabe que Bento Jatobá "veio do Sul". `Jatobá titulo zona filho` traz uma lista dos anos 1960: "Bento Jatobá, filho de Pedro Jatobá e Rita Curió, 2.a Zona, RGS". Agora dá para procurar o casamento de Pedro e Rita no Rio Grande do Sul.

**Quando engana:**
- **Não diz idade, nem cidade.** Nome comum pede outra prova: o cônjuge, a mesma zona de origem, um processo.
- O programa que leu o jornal troca letras, até no nome dos pais. Entre aspas, a busca pode dar zero para quem está lá.
- O mesmo edital pode sair em dois dias, com um algarismo diferente no número do título.
- A lista pode ter gente viva. Use só para quem já morreu.

Testado em 31/12/2026: procurei duas pessoas e achei as duas, em editais dos anos 1960 e 1970, com pai e mãe conferidos na imagem. Uma delas não aparecia com parte do nome entre aspas, e apareceu sem aspas. Só vi editais da capital.

### Diário Oficial: no interior, busque a cidade pequena e leia a página
Serve quando o nome da pessoa dá zero. O programa que leu o jornal erra muito nome de gente, e o nome da cidade se repete e costuma sair certo.

1. Na [Imprensa Oficial](https://www.imprensaoficial.com.br), em **Busca por Palavra**, escreva só o nome da cidade pequena e escolha a década.
2. Abra o PDF da página, um por vez. Ele tem texto por baixo da imagem.
3. Com Ctrl+F, procure os sobrenomes da família, inteiros e sem as últimas letras. Depois leia a imagem.
4. Repita com o sobrenome de solteira da mãe. Em lista de nomes, os irmãos podem sair em sequência.

Exemplo inventado: `Bento Jatobá` dá zero. `Vila do Cedro`, na década certa, traz uma lista de moradores com "Bento Jatoba".

*Engana* a cidade com nome de santo ou de rua, que traz páginas demais. O trecho que a busca mostra quase nunca é o da pessoa, e nome igual ainda pede outra prova. Testado em 31/12/2026: saíram papéis que a busca pelo nome não trazia. Dica de [leoporto15](https://github.com/leoporto15), na issue [1171](https://github.com/jotage0410/genealogia-brasil/issues/1171).

### Diário Oficial: a lista militar do interior diz o nome do pai
O Diário Oficial publicava, município por município, os rapazes alistados e os chamados para o Exército. Nas listas que lemos, cada linha traz o nome do rapaz e o do pai: "Bento, filho de Simão Jatobá". Serve para achar irmãos e para saber o nome do pai de quem não tem batismo nem registro.

1. Na [Imprensa Oficial](https://www.imprensaoficial.com.br), em **Busca por Palavra**, escreva o nome completo do **pai**. O rapaz costuma sair só com o primeiro nome.
2. Deu zero? Escreva a cidade e `filho de`, ou a cidade e `incorporação`, e escolha a década.
3. Abra a página e ache o título "MUNICIPIO DE", com o nome da cidade.
4. Leia a lista inteira da cidade. Irmãos podem estar em anos diferentes.
5. O rapaz era chamado com cerca de 20 anos. Use isso só para escolher os anos do nascimento.

**Exemplo inventado:** a busca por "Simão Jatobá" traz duas páginas. Na de 1920 está "Bento, filho de Simão Jatobá". Na de 1932, "Pedro, filho de Simão Jatobá". São dois filhos que a família não conhecia.

*Engana* porque a lista não diz a mãe nem a idade, e dois pais podem ter o mesmo nome na cidade. Ser chamado não quer dizer que o rapaz serviu. Testado em 01/01/2027, em duas listas de um mesmo município do interior, de 1920 e de 1932, lidas na página: cada uma trouxe filhos de dois pais que procurávamos. Não testamos outras cidades nem outros anos. Em outros estados: [Minas](minas-gerais.md#jornal-minas-gerais-o-sorteio-militar-traz-o-nome-do-pai) e [Ceará](ceara.md#sorteio-militar-de-1927-no-jornal-com-o-nome-do-pai). Dica de [julioy1](https://github.com/julioy1).

### Capital: declarações de óbito de 1996, um volume por dia
Serve quando a imagem do cartório está trancada e você sabe o dia da morte. A folha do Serviço Funerário traz pais, estado civil, filhos, hospital e cemitério. É o mesmo tipo de volume que a tabela descreve para 2021, e também não entra na busca de texto.

1. Abra [Imagens no estado de São Paulo, em junho de 1996](https://www.familysearch.org/pt/records/images/search-results?place=5727&startDate=1996-06-01&endDate=1996-06-30), com a conta grátis, e troque as datas no endereço. No teste, a capital não apareceu na lista de lugares, só o estado.
2. Abra "Cemitérios São Paulo - Declarações de Óbito" do dia da morte e folheie.
3. Veja também o **dia seguinte**. O volume segue o dia da declaração, e não o da morte.
4. Vá devagar, uma página por vez, com uns 10 segundos entre elas. Pare se o site deixar de mostrar as imagens.

Exemplo inventado: Rita Curió morreu num dia 10, perto da meia-noite. A folha dela está no volume do dia 11.

*Engana:* só um lado de cada folha é escrito, e ele alterna entre imagem par e ímpar. Não há ordem de nome nem de cartório, e umas poucas folhas estão trancadas. **As folhas citam gente viva:** guarde só o que é de quem morreu.

Testado em 29 e 30/12/2026, com os volumes de 13 a 17/06/1996 na lista: um foi lido inteiro, e o seguinte, no começo. Outros meses de 1996 falta ver. Dica de [anagrecco](https://github.com/anagrecco), na issue [707](https://github.com/jotage0410/genealogia-brasil/issues/707).

### Fundo SEADE: quem morreu em São Paulo, mesmo morando fora
São formulários de óbito do estado, com foto, na coleção "Brasil, São Paulo, Registro Civil, 1925-2023" do FamilySearch. Servem para achar quem sumiu dos livros da própria cidade porque morreu num hospital paulista. O que lemos traz nascimento, naturalidade, estado civil, endereço, pais e cemitério.

1. Na [busca de registros](https://www.familysearch.org/pt/search/record/results), escreva o nome completo e o lugar "São Paulo, Brasil", mesmo que a pessoa morasse em outro estado.
2. Abra o resultado dessa coleção e leia o formulário inteiro na imagem. O índice pode não mostrar tudo.

Exemplo inventado: Rita Curió morava em Minas e não está nos óbitos de lá. A busca por São Paulo traz o formulário, com a rua dela em Minas e os pais.

*Engana* porque o índice trocou a cidade do óbito, e o título do rolo trazia outra: vale o que está no papel. Cônjuge e filhos não estavam no formulário: isso se vê na certidão. Testado em 30/12/2026 com um só, dos anos 1980, que abriu de casa. Dica de [stormofsteel](https://github.com/stormofsteel), na issue [670](https://github.com/jotage0410/genealogia-brasil/issues/670).

### Birigui: a ficha do cemitério traz o nome da mãe
A [consulta de falecidos](https://pmbirigui01.smarapd.com.br/smarit/#!/consultafalecido) da prefeitura cobre os cemitérios da Saudade e da Consolação. É grátis e sem conta. Serve para achar irmãos: a ficha traz a mãe, o nascimento, a morte e a idade.

1. Abra no navegador e clique em "Falecido/CPF".
2. Digite **parte** do sobrenome e aperte Enter. A lista mostra cinco por vez.
3. Clique no olho, ao lado do nome, para abrir a ficha.
4. Compare a mãe de todas as fichas do mesmo sobrenome.

Exemplo inventado: "JATOB" traz Bento Jatobá e Ana Jatobá Curió. As duas fichas dizem mãe Rita Canário: devem ser irmãos.

*Engana* porque a mãe só aparece dentro da ficha, e não dá para buscar por ela. O nome dela muda de uma ficha para outra. A data do sepultamento pode ser a da mudança de túmulo. Vi mortes de 2006 a 2019 e não sei o ano da mais antiga. A ficha mostra o CPF: não copie. A mãe de quem morreu há pouco pode estar viva: não pesquise. Testado em 01/01/2027: a busca juntou irmãos pelo nome da mãe.

### Franca: a busca do cemitério acha os filhos pelo nome da mãe
A [pesquisa de sepultamentos](https://www.franca.sp.gov.br/pmf-cemiterio/paginas/publica/pesquisa_sepultamentos.xhtml) da prefeitura é grátis e sem conta. Cobre os cemitérios da Saudade e Parque Santo Agostinho. Serve para achar irmãos já falecidos, mesmo com sobrenomes diferentes, e a cidade onde a pessoa nasceu.

1. Escreva o nome da mãe ou do pai.
2. Marque "Incluir pesquisa pelo nome do pai ou da mãe" e toque em "Pesquisar".
3. Em cada linha, abra "+ Detalhes": ali estão o pai, a mãe, a cidade natal e a sepultura.
4. Anote a quadra e a sepultura. Parente pode estar na mesma.

Exemplo inventado: "Rita Curió", com a caixa marcada, traz Bento Jatobá e Ana Canário. Os dois têm Rita como mãe: devem ser irmãos.

*Engana* porque o site para de responder depois de poucas buscas, e isso é erro, não zero. Só vi mortes dos anos 1990 para cá, e não sei quando a base começa. O nome do pai pode vir sem o último sobrenome. É índice: confirme na certidão. Pai ou mãe de quem morreu há pouco pode estar vivo: não pesquise. Testado em 31/12/2026: a mesma busca trouxe mais gente com a caixa marcada do que sem ela.

### Inventários e Testamentos: um nome em todos os volumes de uma vez
Serve para achar pais, genros, filhas com dote e irmãos no século 17, quando quase não há livro de igreja. A pessoa aparece também no inventário dos outros. O pacote do [Internet Archive](https://archive.org/details/inventarios-e-testamentos-vol-01-a-31) diz "vol. 1 a 31", mas tem também volumes depois do 31, como 32, 33, 45, 46 e 47. São 42 textos prontos.

1. Veja o nome no índice do [Projeto Compartilhar](http://projetocompartilhar.org/SAESPp/indiceSAESPp.htm), que diz o volume.
2. Na lista de arquivos do Internet Archive, abra os que terminam em `_djvu.txt` e procure o nome em todos.
3. Tente as grafias: Alvares, Alves, Alvres; Suzana, Susana; Fernandes, Frz.
4. Achou? Abra o volume na página e leia na imagem impressa.
5. Procure também o sogro, a sogra e o cunhado.

**Exemplo inventado:** o inventário de Bento Jatobá não diz o nome do sogro. No da sogra, o juiz lista os dotes das filhas, e Bento está lá como genro.

**Quando engana:** o texto automático troca letras, e zero nele é fraco. A edição é cópia: partes estão cortadas com pontinhos, e o manuscrito pode dizer mais. Nome comum pede vila, mulher e irmãos iguais. Testado em 01/01/2027: 41 textos abriram e o do volume 46 falhou; cinco papéis de 1607 a 1638 foram lidos na página impressa. Dica de [ParksLorna](https://github.com/ParksLorna).

### Silva Leme: veja as correções e a família do marido
Serve para não dar como desmentido um parentesco só porque o nome falta na lista de filhos da *Genealogia Paulistana*. O autor publicou uma lista de correções, a "Addenda", por volume e página. Às vezes corrige também no meio de outro volume, na família do marido.

1. Ache a família e anote volume, página e número da pessoa.
2. No [texto completo](https://www.familysearch.org/pt/search/full-text), busque o nome do pai entre aspas e veja todas as páginas do livro.
3. Procure uma página com "ADDENDA" que cite aquele volume e aquela página.
4. Leia também a família do marido ou da mulher.

**Exemplo inventado:** Rita Jatobá não está entre os filhos de Bento Jatobá no volume 2. Na família do marido, no volume 5, o autor diz que ela foi omitida, e a lista de correções a põe no lugar.

**Quando engana:** continua sendo livro, e não registro da época. Cópias em páginas da internet podem não trazer as correções. Testado em 01/01/2027, com uma família de Sorocaba: a filha faltava no volume 6 e aparecia no 8 e nas correções. Dica de [ParksLorna](https://github.com/ParksLorna).

### Presidente Prudente: o jornal O Imparcial, de 1961 a 1983
A [Biblioteca Digital da Unesp](https://bibdig.biblioteca.unesp.br) tem o jornal *O Imparcial* em PDF, grátis e sem login. Serve para quem viveu na região de Presidente Prudente: há proclamas de casamento, convites de missa e notas de falecimento, anos em que o cartório ainda não abre na internet.

1. Na busca do site, escreva o sobrenome mais raro e `Imparcial`. A busca lê o texto de dentro das edições.
2. Veio demais? Junte outra palavra com `AND`: `Jatobá AND proclamas`, `Jatobá AND missa`.
3. Repita com cada grafia do sobrenome, e com o nome do cônjuge.
4. Abra o PDF e procure com Ctrl+F. Depois leia a página, e não só o trecho.

**Exemplo inventado:** ninguém sabe quando Bento Jatobá morreu. `Jatobá AND missa` traz uma edição de março de 1971: "a família de Bento Jatobá convida para a missa de sétimo dia". A morte foi cerca de uma semana antes, e o óbito já tem onde ser procurado.

**Quando engana:**
- O programa que leu o jornal troca letras, mais ainda em sobrenome japonês, italiano ou polonês. Zero não prova nada.
- Proclama diz que o casal queria casar, não que casou.
- Nome igual é comum: confirme com pais ou cônjuge.
- São edições recentes e citam gente viva. Use só para quem já morreu, e não publique.

Testado de 28/12/2026 a 01/01/2027: a busca pelo título trouxe 5.642 resultados, do começo de 1961 a 31/12/1983. Achamos proclamas e convites de missa de pessoas que conhecíamos por outros papéis. Não conferimos se falta alguma edição. Dica de [julioy1](https://github.com/julioy1).

### Piracicaba: notas de falecimento e um dicionário de moradores
Serve para subir uma geração a partir de quem morreu há pouco, sem esperar a certidão. Os três sites são grátis e abrem sem login.

| Site | O que traz |
|---|---|
| [Histórias de Nassif](https://historiasdenassif.com.br/) | Notas de falecimento, com idade, pais, cônjuge e filhos, e entrevistas com moradores antigos |
| [Pirapop](https://pirapop.com.br/) | Notas de falecimento, uma página por mês |
| [Dicionário de Piracicabanos](https://www.ihgp.org.br/wp-content/uploads/2023/07/Dicionario_dos_Piracicabanos.pdf), do Instituto Histórico, em PDF | Verbetes de moradores e comerciantes, com datas, cônjuge e filhos |

1. Num buscador, escreva o nome completo e `Piracicaba`.
2. No primeiro site, use `https://historiasdenassif.com.br/?s=SOBRENOME`. No Pirapop, abra a página do mês e use Ctrl+F.
3. Procure no dicionário o sobrenome dos pais.

Exemplo inventado: a nota de Rita Curió diz que ela era filha de Bento Jatobá. O verbete de Bento traz o ano em que nasceu e a mulher.

*Engana:* a nota tem erro de digitação e é pista, não certidão. Ela cita filhos vivos: **não anote nem pesquise quem está vivo.** Testado em 31/12/2026: as pessoas procuradas vieram nas notas, com os pais. Vimos notas de 2024 e 2026 e um mês só do Pirapop; não sabemos se elas cobrem todos os óbitos. Dica de [fooabobabar](https://github.com/fooabobabar), na issue [1007](https://github.com/jotage0410/genealogia-brasil/issues/1007).

### Listas de habitantes: Sorocaba, Itapetininga e Itapeva no FamilySearch

São os maços de população do Arquivo do Estado, microfilmados. Servem para achar a família inteira quando falta o livro de batismo. O formulário do Arquivo não mostrou Sorocaba nem Itapetininga; aqui as imagens abrem de casa, com conta grátis.

| Vila | Anos do catálogo | Filmes |
|---|---|---|
| [Sorocaba](https://www.familysearch.org/pt/search/catalog/koha:1124513) | 1765 a 1844; o catálogo avisa que falta 1784 | 008019305 (até 1811) e 008162421 (de 1813) |
| [Itapetininga](https://www.familysearch.org/pt/search/catalog/koha:1052848) | 1769 a 1850; o catálogo não lista 1800 nem 1837 a 1839 | 008162405 (até 1829) e 008162406 |
| [Itapeva, a antiga Faxina](https://www.familysearch.org/pt/search/catalog/koha:1015403) | 1775 a 1846 | 008162398 (até 1815, no fim do rolo) e 008162399 (de 1816) |

Cada casa traz nome, idade, estado civil, cor, ofício, filhos, agregados e pessoas escravizadas. Nas de Itapeva de 1805 e 1806 há também a terra natal.

1. Abra o catálogo e clique na câmera do filme. Outra vila: procure no catálogo o nome antigo dela e "maços de população".
2. Abra a grade de miniaturas. Cartões quadriculados separam os anos. O ano está no cartão ou no título da primeira folha.
3. Em Itapeva, 1803 começa na imagem 2698, 1805 na 2790 e 1806 na 2838. Em Sorocaba, 1790 vai da 1450 à 1532. Em Itapetininga, o cartão de 1790 é a 492. Digite o número no campo "Imagem".
4. Leia o chefe de cada casa e a última coluna. "Falta nesta casa" diz quem casou, morreu ou mudou.
5. O número das casas voltou ao 1? É outra companhia do mesmo ano. Siga até o próximo cartão.

**Exemplo inventado:** em 1805, a casa 11 tem Bento Jatobá, 49 anos, de Sorocaba, a mulher e cinco filhos. A última coluna diz que Rita e Ana casaram naquele ano: vá aos casamentos da vila.

**Quando engana:** no primeiro filme de cada vila, a busca por texto não achou nem "Maria", porque não há transcrição. É preciso folhear, e zero na busca não vale. A idade é aproximada, e a letra de alguns anos está apagada.

Testado em 01/01/2027: li casas de Sorocaba, 1790, e de Itapeva, 1805 e 1806. De Itapetininga, só vi as miniaturas. O segundo filme de cada vila não foi testado.

### O cartório do distrito fechou: quem ficou com os livros
Muitos distritos paulistas tiveram cartório e perderam. A [lista de cartórios anexados e extintos](https://www.arpensp.org.br/cartorios-anexados-e-extintos), da associação dos registradores (Arpen-SP), tem mais de 390 linhas. De um lado está o nome antigo, e do outro, o cartório que guarda os livros hoje. É grátis e não pede login.

1. Abra a lista e procure o distrito com Ctrl+F. Tente também o nome antigo.
2. Anote o "Cartório Atual".
3. Pegue o contato dele na [lista de cartórios paulistas](https://www.arpensp.org.br/cartorios-paulistas), da mesma associação. Prefira esse endereço ao de sites de lista: dois e-mails que tiramos de outros lugares voltaram, porque não existiam mais.
4. Confira desde quando o distrito tem cartório. Antes disso, o registro está no distrito de onde ele saiu.

| Lugar | O que vimos |
|---|---|
| Ururaí | os livros estão em Santa Adélia. O distrito é de 1919, com a grafia "Ururahy" ([Lei 1.665](https://www.al.sp.gov.br/repositorio/legislacao/lei/1919/lei-1665-27.11.1919.html)) |
| Jurema | hoje é Jurupema |
| Bastos | o distrito só foi criado em 14/01/1936, com terra de Varpa ([Lei 2.620](https://www.al.sp.gov.br/repositorio/legislacao/lei/1936/lei-2620-14.01.1936.html)). Nasceu na colônia antes disso? Comece por Varpa |
| Varpa | passou de Campos Novos para Marília em dezembro de 1933 ([Decreto 6.204](https://www.al.sp.gov.br/repositorio/legislacao/decreto/1933/decreto-6204-11.12.1933.html)), para Pompéia em 1938 e para Tupã em 1944, segundo o IBGE ([Marília](https://biblioteca.ibge.gov.br/visualizacao/dtb/saopaulo/marilia.pdf), [Tupã](https://biblioteca.ibge.gov.br/visualizacao/dtb/saopaulo/tupa.pdf)). No FamilySearch está em Tupã, com [nascimentos de 1929 em diante](https://www.familysearch.org/en/search/catalog/olib:4282558); as imagens que tentamos tinham restrição |

**Exemplo inventado:** a avó dizia que nasceu em Vila do Sabiá, e a cidade não tem cartório. A lista diz "Vila do Sabiá" e, ao lado, "Vila do Cedro". A certidão se pede em Vila do Cedro.

*Engana* porque a lista não traz datas, nem diz se todos os livros foram para o mesmo lugar: pergunte ao cartório antes de pagar. A data da lei também não é o dia em que o cartório abriu. Testado em 01/01/2027: a lista abriu, com Ururaí e Jurema. As leis foram lidas de 29 a 31/12/2026; em 01/01/2027 o site da Assembleia dava erro. Não pedimos certidão por esse caminho. Dica de [julioy1](https://github.com/julioy1).

## Presencial

**Arquivo Público do Estado de São Paulo (APESP)**, em São Paulo ([arquivoestado.sp.gov.br](https://www.arquivoestado.sp.gov.br)). Guarda séries originais de maços de população, registro de terras, processos judiciais históricos, polícia (DEOPS) e documentos coloniais. Confirme regras de agendamento e reprodução na página oficial antes de ir e leve o pedido pronto (`modelos/PEDIDO-ARQUIVO.md`).

**Parente já falecido que trabalhou no prédio do DEOPS/SP entre 1971 e 1979?** O APESP guarda seis **livros de portaria** manuscritos, de 30/03/1971 a 08/01/1979, com mais de dez mil páginas: cada linha traz nome, cargo ou órgão e horário de quem entrou, funcionário ou visitante ([Agência Brasil, 2016](https://agenciabrasil.ebc.com.br/direitos-humanos/noticia/2016-08/digitacao-de-registros-no-dops-paulista-vai-facilitar-pesquisas)). Peça a consulta pelo e-mail do setor, deops@arquivoestado.sp.gov.br, ou na sala de consulta, com o nome, o cargo e os anos. Pesquisadoras passaram os nomes para planilha em 2015 e 2016, mas não achamos a planilha publicada. A [busca de documentos do DEOPS](https://web.arquivoestado.sp.gov.br/web/digitalizado/textual/deops_documento) é outra coisa: trata de quem foi vigiado, e funcionário só aparece ali como autor de relatório. Ela abre com um termo de responsabilidade e, em 29/12/2026, pediu código de verificação: as duas coisas são com a pessoa. *Engana:* os livros não eram preenchidos em fim de semana nem feriado, preso não aparece e agente do DOI quase nunca foi anotado. Não abrimos os livros: só lemos a notícia, em 28/12/2026. Exemplo inventado: Bento Jatobá foi investigador de 1972 a 1975; o pedido leva o nome, o cargo e esses anos. Dica de [helommr](https://github.com/helommr), no [PR 165](https://github.com/jotage0410/genealogia-brasil/pull/165).

**Arquivo Metropolitano Dom Duarte Leopoldo e Silva**, da [Arquidiocese de São Paulo](https://arquisp.org.br/arquivo-metropolitano/) (endereço conferido em 27/12/2026). Reúne livros paroquiais, processos matrimoniais (dispensas de parentesco e banhos) e processos de ordenação da antiga Diocese de São Paulo.

## Igreja

A Diocese de São Paulo foi criada em **1745** e cobria todo o território paulista atual e o Paraná até 1892. No começo do século 20 surgiram as dioceses do interior (Campinas, Botucatu, Taubaté, São Carlos e Ribeirão Preto em **1908**), seguidas de dezenas de novos desmembramentos.

Por isso, um livro do século 19 de uma cidade do interior pode estar no arquivo da diocese antiga ou no Arquivo Metropolitano em São Paulo, e não na diocese criada depois. Confira a árvore de dioceses em [Catholic Hierarchy](https://catholic-hierarchy.org/country/dbr.html) e veja o passo a passo em [toponímia e desmembramentos](../metodos/19-toponimia-e-desmembramentos.md).

**Vale do Paraíba: cidade que não está na coleção.** A coleção da igreja de São Paulo no FamilySearch ([2177299](https://www.familysearch.org/search/collection/2177299)) tem Guaratinguetá, Aparecida, Roseira e Lagoinha. Não tem Pindamonhangaba, Taubaté, Lorena, Cachoeira Paulista nem Cruzeiro. Ali o zero não prova nada: tente o cartório, os inventários no texto completo e a cúria. Exemplo inventado: Rita Curió nasceu em Cruzeiro em 1895 e a busca dá zero, porque o livro não está lá. *Engana:* a "Bocaina" da lista não parece ser a antiga Bocaina, que hoje é Cachoeira Paulista. A lista pode crescer. Lida inteira em 27/12/2026. Dica de [pedroapsm](https://github.com/pedroapsm), na issue [268](https://github.com/jotage0410/genealogia-brasil/issues/268).

**"Cidade da Bocaina" até 1915 pode ser Cachoeira Paulista.** A vila de Santo Antônio da Bocaina, criada em 1880, virou Cachoeira [em 29/10/1915](https://www.al.sp.gov.br/repositorio/legislacao/lei/1915/lei-1470-29.10.1915.html), Valparaíba em 1944 e Cachoeira Paulista em 1948 ([IBGE](https://biblioteca.ibge.gov.br/visualizacao/dtb/saopaulo/cachoeirapaulista.pdf)). A Bocaina de hoje é outra, perto de Jaú.

1. Veja que cartório emitiu a certidão. Se foi o de Cachoeira Paulista, "Cidade da Bocaina" é ela.
2. Na busca e no pedido de certidão, use Cachoeira Paulista também para os anos até 1915.

Exemplo inventado: Bento Jatobá casou em 1910 "nesta Cidade da Bocaina", e o filho aparece como "natural de Bocaina". Se a certidão do casamento veio de Cachoeira Paulista, procure lá o nascimento do filho.

*Engana* porque a outra Bocaina também existe, e na busca vêm registros dela, marcados "São João da Bocaina". O escrivão também escreve Bocaiuva e Bocaiva. Testado em 29/12/2026: duas certidões de antes de 1915 dizem "Cidade da Bocaina" e foram emitidas em Cachoeira Paulista. Dica de [rafaelperoco](https://github.com/rafaelperoco), na issue [662](https://github.com/jotage0410/genealogia-brasil/issues/662).

### Vale do Ribeira: Eldorado (Xiririca), Jacupiranga e Iguape

Serve para achar batismo, casamento e óbito de quem nasceu, casou ou morreu no Vale do Ribeira, de 1814 a 1950. Eldorado se chamava **Xiririca** (o catálogo escreve "Xixirica"). Jacupiranga já foi **Butujuru** e, antes de 1927, era distrito da comarca de **Iguape**.

| Livro | O que tem e que anos cobre | Abre de casa? |
|---|---|---|
| [Paróquia N. S. da Guia de Eldorado](https://www.familysearch.org/pt/search/catalog/334585), 6 filmes | Batismos de 1814 a 1923, com buracos; **casamentos só de 1844 a 1864 e de 1903 a 1916**; óbitos de 1869 a 1880 e de 1916 a 1919. Inclui gente de Jacupiranga e de Pariquera-Açu | Sim, com conta grátis |
| [Paróquia N. S. da Conceição de Jacupiranga](https://www.familysearch.org/pt/search/catalog/334693) | Batismos até 1920, casamentos de 1869 a 1925 e óbitos. Inclui Pariquera-Açu e Cananéia | Sim (o filme 4610869 abriu) |
| [Registro civil de Jacupiranga](https://www.familysearch.org/pt/search/catalog/514117) | Nascimentos, casamentos e óbitos de 1889 a 2006. O catálogo avisa que parte dos livros queimou num incêndio | Não: imagem só em Centro FamilySearch (filmes 8152827 e 8152828) |
| Registro civil de Eldorado | Nascimentos de 1889 a 1931 (filme 8157843) e casamentos de 1889 a 1930 (filme 8157844) | Não: imagem só em Centro FamilySearch |
| [Registro civil de Itapeúna, distrito de Eldorado](https://www.familysearch.org/pt/search/catalog/olib:4282932) ("Brazil, São Paulo, Eldorado, Itapeuna, registros civis", do Arquivo do Estado), um filme por livro | Nascimentos, casamentos e óbitos de 1943 a 1975. Nos óbitos faltam set/1946 a mar/1947 e jan/1949 a mar/1952. Cobre os bairros rurais do distrito, como a Barra do Batatal | Óbitos sim, com conta grátis. **Nascimentos não**: cadeado em todas as imagens (testado nos livros de 1943 e de 1958 a 1960); só em Centro FamilySearch ou com certidão de inteiro teor no cartório. Casamentos: não testei |
| [Paróquia de Eldorado, livros da Diocese de Registro](https://www.familysearch.org/pt/search/catalog/olib:3190605) ("Brazil, São Paulo, Registro, Paróquia de Eldorado, registros paroquiais", do Arquivo Diocesano de Registro) | Os livros de **depois de 1923**, que não aparecem no catálogo de Eldorado: batismos de 1912 a 1914, de 1923 a 1943 e de 1953 a 2012; casamentos de 1928 a 1985; óbitos de 1913 a 1926; crismas de 1936 a 1945. Um filme por livro, com o número do livro e as datas no título | Varia por livro. Abriram: batismos de 1923 a 1924 (filme 105124101) e óbitos de 1913 a 1926 (105123997). Trancado: batismos de 1929 a 1935 (105124051) |

**Como usar:**
1. **Eldorado, filme 4001334: três livros de batismo misturados.** O item 1 vai de 1869 a 1871 (imagens 1 a 104). O item 2, "Batismos 1871, Nov-1893, Out", que inclui os filhos livres de mães escravizadas, vai da imagem 109 até perto da 330. Os itens 3 a 5 voltam a 1871 e vão até 1887, na imagem 756. Quem abre as últimas imagens acha 1887 e pensa que o filme para ali, mas 1888 a 1893 está no meio. Veja [filme com vários livros](../metodos/03-familysearch-buscar.md#filme-com-vários-livros-ache-onde-cada-um-começa).
2. **Casamento entre 1865 e 1902 em Eldorado não está online.** Procure o casamento civil (desde 1889, só em Centro FamilySearch) ou a paróquia vizinha. A noiva e o noivo também podiam casar longe: há casais de Xiririca casados em Capão Bonito.
3. **O padre de Eldorado batizava em lote nas capelas dos bairros**, como Sete Barras, Barras e Jaguary. Num mesmo dia ele fazia 15 ou 20 batismos, com crianças de até um ano. A capela escrita no assento não é, necessariamente, onde a família morava, e o batismo pode ser meses depois do nascimento.
4. **Óbito de Jacupiranga dos anos 1930** aparece como certidão dentro da coleção "Óbitos: Nossa Senhora das Neves de Iguape" e no índice "Brasil, São Paulo, Registro Civil, 1925-2023". Busque pelo nome com sobrenome, não pelo lugar.
5. Na busca de texto completo, o link com filtros na URL não funcionou: preencha o formulário em "Alterar a pesquisa" e aplique.
6. **Itapeúna, óbito que a busca não acha.** No [catálogo](https://www.familysearch.org/pt/search/catalog/olib:4282932), ponha 50 resultados por página para ver todos os livros e abra o do período. Cada imagem é uma certidão (com a marca "SEM VALOR LEGAL"), e cada óbito tem número seguido no alto ("ÓBITO N. ..."). Abra uma imagem qualquer, veja o número e a data e calcule quantas pular. Em 1956 o cartório fazia uns 50 óbitos por ano, umas 4 imagens por mês. O óbito traz idade, pais, estado civil, o declarante (muitas vezes um filho) e o cemitério do bairro.
7. **Vale do Ribeira depois de 1923: procure pela Diocese, não pela cidade.** No Catálogo, campo Lugar, escreva "Brasil, São Paulo, Registro" e abra "Church records". Aparecem títulos separados por paróquia, todos do Arquivo Diocesano de Registro: Cajati, Cananéia, Eldorado, Iguape, Iporanga, Itariri, São Francisco Xavier (Registro) e um geral. Abra o da paróquia e veja a lista de livros, com número e datas. Para saber se o livro abre em casa, abra `familysearch.org/search/film/NÚMERO`: miniaturas com foto abrem; todas com cadeado, só em Centro FamilySearch. A busca de texto completo presa ao filme (`q.groupName=NÚMERO`) só funciona nos livros que foram transcritos.

**Exemplo inventado:** Rita Curió nasceu em Xiririca em 1891. A busca por nome dá zero, e as últimas imagens do filme 4001334 são de 1887. No catálogo, o item 2 vai até 1893: na imagem 270 começa 1892, e o batismo dela está ali, com os pais.

**Quando engana:** o "Índice de imagens" desses livros traz datas impossíveis, como "0245" ou "1640", e o nome da criança quase nunca: leia a imagem. Numa mesma página há batismos da Matriz e de capelas. Algumas imagens não carregam ("Não é possível exibir a imagem"): abra pelo link da imagem (`ark:/61903/3:1:...`), que mostra também o nome do livro no alto. O índice do registro civil errou a idade num óbito (leu 58 onde a imagem diz 28). Em Itapeúna, o índice "Brasil, São Paulo, Registro Civil, 1925-2023" cobre só parte dos óbitos: zero na busca por nome não quer dizer que o óbito não existe, abra o livro. O índice também leu 79 anos onde a imagem diz 49, e mostra o filme 102598595 como "1939-1962", mas o livro começa em abril de 1959. Nos livros da Diocese, zero no texto completo pode ser só livro sem transcrição: o de batismos de 1924 a 1927 respondeu à busca, e os de 1923 a 1924 e de 1929 a 1935 deram zero para o mesmo nome. Num mesmo título há livros que abrem e livros trancados.

**Exemplo inventado (Itapeúna):** a família lembra que Joana Bem-te-vi morreu em março de 1957, num bairro de Itapeúna. A busca por nome dá zero. O catálogo mostra o livro de óbitos de jun/1955 a mar/1959, com 204 imagens. A imagem 60 é de abril de 1956 e a 75 é de setembro; andando umas 4 imagens por mês, março de 1957 fica perto da 100. Dali, leia uma por uma.

Testado em 29/12/2026: catálogo de Eldorado lido inteiro, e o livro de 1871 a 1893 lido na imagem, assento por assento, de abril de 1891 a agosto de 1892. Nos livros de Jacupiranga, um óbito de 1934 e um casamento de 1948, de gente de Jacupiranga casada na capital, foram achados e lidos. Em 30/12/2026, no registro civil de Itapeúna: um óbito de outubro de 1956 que não aparecia no índice nem na busca de texto completo pelo nome foi achado lendo as imagens de setembro e outubro do livro de 1955 a 1959. Outros dois óbitos do mesmo cartório, de 1952 e 1962, estavam na busca de texto completo. Também em 30/12/2026: os livros de nascimento de Itapeúna de 1943 e de 1958 a 1960 estavam todos com cadeado, e o título da Paróquia de Eldorado da Diocese foi aberto, com três livros testados (dois abriram em casa, um trancado). Dica de [marproducoes](https://github.com/marproducoes).

### Santana de Parnaíba: antes de 1722, peça à diocese

Serve para não dar por perdido um batismo ou casamento antigo só porque ele não está na internet.

O [catálogo do FamilySearch](https://www.familysearch.org/pt/search/catalog/346131) chama o conjunto de "Registros paroquiais, 1722-1933". Os batismos e os casamentos da lista começam em 1722. O catálogo diz que os originais estão no Arquivo Diocesano de Jundiaí.

1. Veja no catálogo o livro do ano que você procura. Há livros separados para livres e para pessoas escravizadas.
2. O ano é anterior a 1722? Pergunte ao Arquivo Diocesano de Jundiaí se o livro existe e como pedir.
3. Procure também na [Revista da ASBRAP](https://www.asbrap.org.br). Um resumo do primeiro livro de casamentos da matriz, de 1662 a 1721, é citado como publicado no nº 2.

**Exemplo inventado:** Bento Jatobá casou em Parnaíba em 1705. A busca dá zero, porque o catálogo começa depois. O caminho é o resumo publicado e o pedido à diocese.

**Quando engana:** o catálogo não mostra tudo. Procure também em Imagens, pelo lugar. E resumo não é o assento: use como pista. Não confunda com Parnaíba, no Piauí.

Lista do catálogo lida em 29/12/2026. Não pedimos nada à diocese nem abrimos a revista ou o livro de 1662. Dica de [rafaelss95](https://github.com/rafaelss95), no [PR 634](https://github.com/jotage0410/genealogia-brasil/pull/634).

### Ibiúna (antiga Una): o padre anotava a origem da família

Serve para conferir a memória de um antepassado indígena, quando a família passou por Una na primeira metade do século 19. Nos registros que lemos, de 1836 a 1842, o mesmo padre escreve depois dos nomes: "pessoas brancas", "semibrancos", "pardos" ou "Indios". Como ele marcava as outras famílias, ali a palavra e o silêncio pesam.

Os livros são os da paróquia de Nossa Senhora das Dores, no FamilySearch: batismos de 1827 a 1840 e de 1840 a 1849 (este no filme 004624519, item 3) e óbitos de 1824 a 1861. Conta grátis, e abriram de casa.

1. Na [busca de texto completo](https://www.familysearch.org/pt/search/full-text), escreva o sobrenome e a palavra, cada um com `+`: `+Jatobá +Indios`. Troque depois por `+pardos` e `+brancas`.
2. Abra a imagem e leia o registro inteiro. A palavra vem depois dos nomes dos pais, ou do morto e da mulher.
3. Leia também os vizinhos da mesma página. O padre anotava todo mundo? Então a falta da palavra quer dizer alguma coisa. Não anotava ninguém? Não quer dizer nada.
4. Não achou pela busca? Folheie o livro: a máquina erra nomes.

**Exemplo inventado:** a família conta que Rita Curió era indígena. O batismo do irmão dela, em 1838, diz "filho de Simão Curió e sua mulher Joana, Indios". O da vizinha, na mesma página, diz "pardos".

**Quando engana:** a palavra é do padre, e não da família. "Brancas" não prova que não houve antepassado indígena, e só vale para aquele casal. O costume mudava com o padre: nas páginas que lemos de Una em 1870 e de São Roque em 1846, nenhuma pessoa livre tem a origem anotada.

Testado em 01/01/2027: três registros lidos na imagem, um batismo de 1841 e dois óbitos, de 1836 e 1842. Não lemos os livros inteiros. Dica de [dantaspg](https://github.com/dantaspg).

### Sorocaba: casamentos de 1679 a 1773, com os avós desde 1754
Serve para ligar um casal de 1740 aos pais dele sem achar o casamento antigo: o de um filho ou sobrinho, depois de 1754, pode dizer quem eram. Daí em diante, muitos assentos dizem os quatro avós e a terra de cada um. É o [filme 004632386](https://www.familysearch.org/search/film/004632386), com 645 imagens, grátis, com conta.

| Imagens | O que tem |
|---|---|
| 1 a 306 | casamentos até 1757 |
| 315 até perto da 444 | outro livro: casamentos de pessoas escravizadas e de "administrados" (indígenas postos a serviço de colonos), de 1736 em diante |
| dali até a 645 | casamentos até 1773 |

1. Liste os filhos e os sobrinhos do casal.
2. Abra o filme, com a transcrição ao lado, e vá ao ano pelo número da imagem.
3. Procure o sobrenome dos pais em cada folha.
4. Leia a imagem e anote os avós e a terra de cada um.
5. Compare com a terra que aparece no casamento mais antigo.

**Exemplo inventado:** Rita Jatobá casou em 1742, e o papel só diz os pais. A filha dela casou em 1766, e o papel diz que a avó, mãe de Rita, era de Itu. Combina com uma noiva de 1718 que também era de Itu.

**Quando engana:** o padre às vezes parece pôr um avô do lado errado, ou o da primeira mulher. A transcrição erra sobrenomes. As imagens 105 a 108, 307 a 313, 523 a 531 e 642 a 645 estão restritas. Testado em 01/01/2027: seis assentos de 1754 a 1770 lidos na imagem, todos com avós, e outros só na transcrição. As imagens 348 a 399 e 401 a 439 não foram lidas. Dica de [ParksLorna](https://github.com/ParksLorna).

### Dispensas de casamento: comece pelo nome do noivo

Serve quando os noivos eram parentes, ou quando o assento do casamento não diz o bastante. O processo pode trazer a árvore dos dois até o antepassado em comum.

Parte das dispensas da Arquidiocese de São Paulo, de 1667 a 1920, está no [catálogo 245954](https://www.familysearch.org/pt/search/catalog/245954) do FamilySearch. Entram também lugares do Paraná e de Minas que antes eram desse bispado. Grátis, com conta.

1. Abra o [guia do blog Genealogices](https://genealogices.wordpress.com/2025/04/20/pesquisa-de-dispensas-matrimoniais-na-arquidiocese-de-sp-instrumento-de-pesquisa/). Ele tem uma lista com o link de cada índice.
2. Escolha a letra do **primeiro nome do noivo**. Nome muito comum, como Antonio, tem índice só dele.
3. Olhe todos os índices daquela letra que cobrem o ano, porque os períodos se repetem de um para outro.
4. Com a referência do índice, abra o processo. Para ler o parentesco, veja [dispensa de casamento](../metodos/06-leitura-de-documentos.md#parentesco-na-dispensa-de-casamento).

**Exemplo inventado:** Olavo Jatobá casou com Rita Curió em 1885. Procure na letra O, em todos os índices que passam por 1885, e não em Jatobá nem em Rita.

**Quando engana:** só parte das dispensas foi digitalizada, e nem todo casal precisou de uma. Zero ali não prova que os noivos não eram parentes.

Lemos o guia do blog em 29/12/2026. Não abrimos os processos. Dica de [rafaelss95](https://github.com/rafaelss95), no [PR 634](https://github.com/jotage0410/genealogia-brasil/pull/634).

### Santa Cruz das Palmeiras e Casa Branca: a quem pedir

Em 28/12/2026, o catálogo do FamilySearch só tinha livros de cartório dessas duas cidades. Para batismo, casamento ou óbito de igreja, o caminho é pedir:

1. Pegue o e-mail na página. A [cúria de São João da Boa Vista](https://diocesesaojoao.org.br/curia-diocesana/) publica um só para pesquisa de casamento, batizado e óbito. A [paróquia de Santa Cruz das Palmeiras](https://diocesesaojoao.org.br/santa-cruz-das-palmeiras-sp/) publica outro, para pesquisa de certidões. Veja também a página de [Casa Branca](https://diocesesaojoao.org.br/casa-branca-sp/).
2. Diga o nome, os pais, o ano aproximado e as grafias. Pergunte onde está o livro e quanto custa.
3. Palmeiras saiu de Casa Branca: a freguesia é de 1881, e a paróquia consta como de 1884. Para antes disso, pergunte por Casa Branca.

**Exemplo inventado:** o batismo de Bento Jatobá, por volta de 1880, em Palmeiras, se pede primeiro em Casa Branca.

**Quando engana:** o livro antigo pode estar em outra cúria, porque a diocese só foi criada em 1960, a partir de Ribeirão Preto. Os anos dos livros não estão no site.

Lemos as páginas e o catálogo em 28/12/2026 e mandamos um pedido por e-mail à paróquia. Ainda não sabemos da resposta. Dica de [rckmath](https://github.com/rckmath).

### Piracicaba: o livro com cadeado e o Arquivo Diocesano

Serve para achar batismo, casamento ou óbito de igreja em Piracicaba quando o livro não abre de casa no FamilySearch.

1. Veja no [catálogo](https://www.familysearch.org/pt/search/catalog/339183) qual livro cobre o ano. O título "Batismos 1856-1859, 1866-1872", por exemplo, está no filme 004632500, itens 4 a 6.
2. Tente primeiro um [centro do FamilySearch](https://www.familysearch.org/pt/centers/locator), que é grátis. Antes de ir, pergunte se o filme abre lá e diga o número.
3. Não deu? O [Arquivo Diocesano de Piracicaba](https://www.diocesedepiracicaba.org.br/pagina/centro-documental-arquivo-diocesano) recebe pedido pelo formulário "Pesquisa de Certidões", no menu do site da diocese. O e-mail é arquivo@diocesedepiracicaba.org.br, e o telefone está na página do arquivo.
4. Cada pedido vale para uma pesquisa, num período de 5 anos, com resposta em até 30 dias. Valores do formulário em 29/12/2026: pesquisa R$ 200, paga antes e sem devolução; cópia digitalizada, mais R$ 200, só se acharem; pesquisa presencial, R$ 60. Confirme antes de pagar.

**Exemplo inventado:** Bento Jatobá nasceu em Piracicaba por volta de 1868. Peça de 1866 a 1870, com o nome dos pais e as grafias do sobrenome.

**Quando engana:** zero na busca não quer dizer nada nesses livros. No filme 004632500, até "Maria" e "Silva" deram zero, porque ele não está transcrito. E até 1877 a cidade se chamava Constituição ([IBGE](https://cidades.ibge.gov.br/brasil/sp/piracicaba/historico)): tente os dois nomes na busca por lugar.

Em 29/12/2026, de casa e com conta grátis, também demos com cadeado nestes filmes da região. Abrimos só algumas imagens de cada um, então pode haver trecho aberto:

| Cidade | Filme | O que olhamos |
|---|---|---|
| Piracicaba | 004632500 | imagens 1, 401 e 651, de 764 |
| Piracicaba | 004632501 | imagens 1 e 201 |
| Rio Claro | 004632514 | começo e meio |
| São Pedro | 004000512 | começo e meio |
| Santa Bárbara d'Oeste | 004004986 | começo e meio |
| Capivari | 004001507 | só o começo |

Lemos a página do arquivo e o formulário em 29/12/2026. Não fizemos pedido nem testamos o filme num centro. Dica de [barbararezzo](https://github.com/barbararezzo), no [PR 624](https://github.com/jotage0410/genealogia-brasil/pull/624).

### São José do Rio Preto e distritos: os livros antigos estão na outra entrada
No FamilySearch, a cidade tem mais de uma entrada na [lista de livros](https://www.familysearch.org/pt/records/images/search-results?place=10978080). A de nome "São José do Rio Preto, município, 1944 - atual" só traz cartório de 1920 em diante. Os antigos estão em **"Rio Preto, São Paulo, município, 1906 - 1944"**:

| Livro | O que tem |
|---|---|
| 004003457 | batismos de 1888 a 1889 e de 1896 a 1910 |
| 004634152 | batismos de 1910 a julho de 1915, e um trecho de 1920 (o título diz 1888 a 1921) |
| 004634153 a 004634156 | batismos de 1914 a 1921 |
| 004003458 | casamentos de 1896 a 1918 |
| 004003459 | casamentos e óbitos de 1914 a 1921 |
| 102295973 | fichas de óbito em ordem de letra, de 12/1937 a 02/1939 |

A mesma entrada tem cartório de Rio Preto, Cedral, Uchoa, Nova Aliança, Tanabi e outros, de 1929 em diante. **Guapiaçu se chamava Ribeirão Claro** e aparece assim na lista. Os livros dela de 1945 em diante estão guardados por engano em "Guapiaçu, Guapiara".

1. Abra a lista pela entrada certa, com a conta grátis.
2. Copie o número do livro e use a busca de texto completo só dentro dele.
3. Ponha a frase entre aspas, com o nome da mãe ou da madrinha.

Exemplo inventado: `"Rita Maria do Curió"`, entre aspas, no livro 004634152. *Engana* porque faltam os batismos de 1890 a 1895, algumas folhas têm cadeado e o título do livro erra os anos. Testado em 30/12/2026: abri os batismos e os casamentos; dos livros 004634153 em diante, só vi os anos na lista.

### Santa Cruz do Rio Pardo e Palmital: casamentos dentro de um filme só
Serve para achar os pais e a origem de quem casou no oeste paulista entre 1912 e 1926, inclusive imigrante. Os casamentos da **capela de Palmital** estão num filme cujo título só fala em Santa Cruz do Rio Pardo, Bernardino de Campos e Timburi. Quem procura por "Palmital" na lista de livros não o encontra.

No [filme 004594909](https://www.familysearch.org/pt/search/film/004594909), com conta grátis:

| Imagens | O que tem |
|---|---|
| 6 a 97 | casamentos da capela de Santa Cruz do Palmital, 1915 a 1926; índice à mão, pelo nome do marido, nas imagens 6 a 12 |
| 102 a 211 | matriz de Santa Cruz do Rio Pardo, abril a dezembro de 1912 |
| 217 a 333 | matriz, 1913 |
| 339 a 380 | matriz, 1914 |
| 381 a 431 | matriz, 1915; depois segue 1916 |

1. Use a busca de texto completo, presa ao filme: `https://www.familysearch.org/pt/search/full-text/results?q.groupName=004594909&q.text=SOBRENOME`.
2. Não veio? Folheie pela data, com a tabela acima. Os registros da matriz trazem idade, pais, lugar de batismo e testemunhas.
3. Para antes de abril de 1912, faça a mesma busca no filme 004594908, que tem casamentos de Santa Cruz e de Bernardino de Campos.

**Exemplo inventado:** Bento Jatobá casou em Santa Cruz em maio de 1913, e a busca comum não o mostra. A busca presa ao filme, com `Jatobá`, traz a página. Se a máquina leu "Jatolá", abra a imagem 217 e avance até maio.

**Quando engana:**
- A máquina erra nomes. Zero na busca não prova nada: folheie.
- No filme 004594908 não vimos as folhas 117 a 128 do livro 5, de fevereiro e março de 1912.
- Há imagens com cadeado entre um livro e outro, e o visualizador trava nelas. Volte à grade e abra a imagem seguinte.
- Depois de várias buscas seguidas, o site pode mostrar "Faça sua busca novamente". Pare e volte mais tarde.
- Campos Novos Paulista, ali perto, não tem casamentos de 1910 a 1915 no site. Da igreja de lá, o [catálogo](https://www.familysearch.org/pt/search/catalog/koha:212026) só traz batismos de 1910 a 1912 e de 1943 a 1944.

Testado em 01/01/2027: folheamos a matriz de abril de 1912 a dezembro de 1915. Um sobrenome raro lido num casamento de 1915 não veio na primeira página da busca comum, mas veio na de texto completo presa ao filme. De Palmital, só lemos parte do índice à mão.

### Itaporanga e Coronel Macedo: a igreja abre, o cartório tem cadeado
Serve para famílias do sudoeste do estado, na divisa com o Paraná. Coronel Macedo foi distrito de Itaporanga até 1964, então os batismos da capela de lá estão nos livros de Itaporanga.

| Livros no FamilySearch | Anos do catálogo | De casa |
|---|---|---|
| [Igreja de Itaporanga](https://www.familysearch.org/pt/search/catalog/koha:144611) | batismos de 1847 a 1924; casamentos de 1854 a 1923, sem 1890 a 1893 | abriram os filmes 4004060 e 4004061. Os 4634163 e 4004059 não foram testados |
| [Cartório de Itaporanga](https://www.familysearch.org/pt/search/catalog/koha:515376) | 1883 a 1998 | só o índice: o que tentamos tinha cadeado |
| [Cartório de Coronel Macedo](https://www.familysearch.org/pt/search/catalog/koha:623134) | 1911 a 1998 | só o índice: o que tentamos tinha cadeado |

1. A igreja tem índice por nome. Para buscar num filme só, ponha `q.filmNumber=4004060` no endereço da busca.
2. Os filmes do cartório juntam várias cidades. Escreva um número no campo "Imagem" e leia o título que aparece no alto.

Exemplo inventado: Bento Jatobá foi batizado na capela de Coronel Macedo em 1918. O batismo está no filme 4004060, de Itaporanga.

*Engana* porque o título pode trazer outra cidade: no filme 8158782, o item 4 aparece como Itapeva, e o catálogo diz Coronel Macedo, 1928 a 1933. Testado em 30/12/2026, com um batismo lido na imagem. Dica de [stormofsteel](https://github.com/stormofsteel), na issue [668](https://github.com/jotage0410/genealogia-brasil/issues/668).

### Itapeva, a antiga Faxina: livros da igreja com o nome de outra cidade

No FamilySearch, dois livros da igreja de Itapeva da Faxina aparecem com outro lugar. Quem filtra por Itapeva não os vê, e pode achar que se perderam.

| O que é | Anos | Lugar que aparece no título |
|---|---|---|
| Casamentos, filme 004634168, item 6 | janeiro de 1796 a fevereiro de 1816 | Itapevi |
| Batismos | maio de 1798 a março de 1804 | Fartura |

1. Na [busca de texto completo](https://www.familysearch.org/pt/search/full-text), procure o nome sem pôr a cidade.
2. Apareceu Itapevi ou Fartura antes de 1830? Abra e leia como o padre chama a vila.
3. Para buscar só no livro de casamentos, ponha `q.groupName=004634168` no endereço da busca, com os nove algarismos.

Exemplo inventado: Bento Jatobá casou na Faxina em 1805. Com o lugar "Itapeva", nada. Sem o lugar, aparece em "Itapevi".

*Engana* porque o catálogo pode ser corrigido, e os livros mais novos de Itapevi e de Fartura são mesmo dessas cidades. Testado em 01/01/2027: no de casamentos, li na imagem registros de 1804 e 1805; no de batismos, só a transcrição automática. Não conferi outros livros.

### Franca: o filme de cada livro da matriz, e os que aparecem como Taubaté
Serve para achar batismo e casamento em Franca e nas capelas dela, como a de Restinga. Parte dos livros está no FamilySearch com o título **"Nossa Senhora da Conceição, Taubaté"**. Quem filtra por Franca não vê esses anos e acha que o livro se perdeu.

| Batismos | Filme |
|---|---|
| 1805 a 1829, 1830 a 1839 e 1840 a 1849 | 004634132, itens 1, 2 e 3 |
| 1861 a 1869 | 004634133, item 3 |
| novembro de 1868 a junho de 1873, e 1873 a 1876 | 004001370 (título errado: Taubaté) |
| 1889 a 1898 | 004634135, item 3 |
| 1898 a 1904 | 004634137, item 4 |
| 1904 a 1908 | 004634138, item 1 |
| 1910 a 1911 | 004634139, item 3 |
| 1914 a 1917 | 004634141 |

| Casamentos | Filme |
|---|---|
| 1806 a 1828, 1840 a 1860 e 1860 a 1879 | 004634143, itens 1, 3 e 4 |
| 1879 a 1893 | 004001371 (título errado: Taubaté) |
| 1890 a 1903 e 1903 a 1906 | 004634144, itens 2 e 3 |
| 1910 a 1914 e 1916 a 1917 | 004634145, itens 1 e 3 |
| 1917 a 1920 | 004634146, item 1 |

1. Com a conta grátis, prenda a busca de texto ao filme, sem pôr a cidade: `https://www.familysearch.org/pt/search/full-text/results?q.text=SOBRENOME&q.groupName=004001371`.
2. Não veio? Folheie pela margem, onde está o nome.
3. Confira a cidade no texto do assento: "nesta Matriz da Franca". A leitura automática costuma escrever "França".
4. Achou o batismo? Leia também a margem. Em livros do começo do século 20, o padre anotou ali o casamento, com a data e o cônjuge.

**Casamento civil:** Franca tinha mais de um cartório. Não está no da Sede? Procure no do Distrito da Estação.

**Restinga:** o [cartório de lá](https://www.familysearch.org/pt/search/catalog/koha:515171) está nos filmes 8157869, 8157870 e 8157871, de 1912 a 1933. As imagens que tentei têm cadeado, mas o índice abre de casa. Veja [como buscar o avô pelo número do filme](../metodos/03-familysearch-buscar.md#cartório-com-cadeado-busque-o-avô-pelo-número-do-filme-e-não-a-criança).

Exemplo inventado: Bento Jatobá casou em Franca em 1888, e a busca pela cidade dá zero. No filme 004001371, sem a cidade, ele aparece com o título "Taubaté".

**Quando engana:**
- Taubaté também tem livros próprios. Vale o que está escrito no assento.
- No filme 004001370, o item 4 tem o título de 1880 a 1885, mas um assento de lá é cópia de um do livro de 1873 a 1876. Setenta e oitenta se parecem nessa letra: confira o ano na outra cópia.
- No livro de 1861 a 1869, o índice errou o ano dos dois assentos que conferi, um deles por oito anos. A idade não bate? Leia o ano por extenso na imagem.
- Os itens que faltam nas tabelas eu não abri. Há folhas com cadeado.

Testado entre 31/12/2026 e 02/01/2027: abri páginas dos livros das tabelas e li alguns assentos na imagem. Nenhum livro foi lido inteiro.

## Cuidados daqui

- **Cartões de imigração de São Paulo (1902 a 1980) no FamilySearch:** a busca esconde boa parte dos nomes, e muitas imagens estão restritas. Zero ali não descarta chegada por Santos; use a matrícula da Hospedaria no Museu da Imigração. Em alguns filmes a imagem abre a partir de um cartão já ligado à árvore, e a família está nas imagens ao lado: [como usar](../metodos/11-imigrantes.md#cartões-de-são-paulo-quando-a-imagem-abre-a-família-está-ao-lado).
- **Declarações de óbito do Serviço Funerário da capital** (caminho 103) citam gente viva, endereço e documento. Guarde apenas os dados de pessoas já falecidas.
- **Oeste paulista e fronteira do café (1890 a 1950):** muitos municípios da Alta Paulista, Alta Sorocabana e Noroeste se desmembraram rápido. Se não achar o registro na cidade lembrada pela família, suba para o município-mãe da década do evento.
- **Livros anteriores a 1853:** incluem vilas que hoje pertencem ao Paraná (veja [parana.md](parana.md)).
- **"Natural deste distrito de Paz" vira "Paz, Candói, Paraná".** Na coleção "Brasil, São Paulo, Registro Civil, 1925-2023", o índice do FamilySearch pode dar Candói, no Paraná, como lugar de nascimento de quem nunca saiu do município. O escrivão escreveu "natural deste districto de Paz", e o computador tomou "Paz" por nome de lugar. Abra a imagem e leia depois de "natural de". O distrito é o do cartório, que está no alto da folha. Vale também para os pais: o mesmo erro aparece no lugar deles. Exemplo inventado: o índice diz que Bento Jatobá nasceu em "Paz, Candói, Paraná, Brasil". Na folha do cartório de Vila do Cedro está "natural deste districto de Paz", então ele nasceu ali mesmo. *Engana* ao contrário: Candói existe, e há quem tenha nascido lá. Sem a imagem, deixe o lugar em aberto. Testado em 01/01/2027, em dois óbitos de 1936 de um mesmo cartório, lidos na imagem. Dica de [julioy1](https://github.com/julioy1).
- **No ABC, sobrenome que também é nome de sítio.** Nos livros de batismo da região de Ribeirão Pires e do Alto da Serra, de 1914 a 1921, o escrivão anota onde a família morava, e muitos sítios têm nome que também é sobrenome comum. A busca de texto completo conta essas linhas como se fossem pessoas. Leia a frase em volta antes de contar o resultado: "morador no Alto do Jatobá" é lugar; "José do Jatobá, filho de" é sobrenome. Conferido um a um na imagem em 28/12/2026, num sobrenome em que **todas** as ocorrências daqueles livros eram topônimo, nenhuma era gente. Vale para Serra, Campo, Pinheiro, Olaria, Barreiro e outros.
- **Colônia alemã de Santo Amaro e Itapecerica (colonos de 1827 a 1829).** Quem tem sobrenome alemão em Santo Amaro, Parelheiros ou Itapecerica da Serra costuma chegar a um colono dessa leva. Os descendentes casam entre si por gerações e aparecem nos livros católicos de Santo Amaro. O padre escreve o sobrenome alemão de ouvido e o índice piora: o mesmo sobrenome aparece sem o H inicial, com vogais trocadas e com a terminação mudada ("Jatobahn" vira "Atobá", "Jatoban", "Jatobar"). Busque pelo prenome, pelo ano e pelo cônjuge, e leia a página inteira. O índice também erra o lugar e o ano: um casamento de 1870 apareceu como "Santo Amaro, Bahia" e outro, do século 20, com o ano "1721". Irmãos de uma família casam com irmãos de outra, muitas vezes no mesmo dia ou na véspera: o registro vizinho na página costuma ser de um cunhado e confirma os pais. Lido na imagem em 29/12/2026. Não testei o livro *A Colônia Alemã de Santo Amaro: sua instalação em 1829* (1949), as listas de passageiros de 1827 nem os livros de Itapecerica. Dica de [tmoreiradev](https://github.com/tmoreiradev), no [PR 242](https://github.com/jotage0410/genealogia-brasil/pull/242).

## Não serviu

- **Endereço antigo do Museu da Imigração** (`inci.org.br/acervodigital`) e `acervodigital.museudaimigracao.org.br`: não abriram nem responderam no teste em 27/12/2026. Use o portal atual [museudaimigracao.org.br/acervo/registro-de-matricula](https://www.museudaimigracao.org.br/acervo/registro-de-matricula).

## Falta escrever

- Controle prático nas coleções estaduais do FamilySearch logado (IDs de registro civil e listas de cidades com cadeado).
- Arquivos municipais e cúrias do interior (Campinas, Santos, Ribeirão Preto, Sorocaba, Vale do Paraíba, São José do Rio Preto).
- Regras atualizadas de atendimento à distância no Arquivo Metropolitano de São Paulo e no APESP.

---
Não ponha nome de família, código de ficha nem imagem de documento.
