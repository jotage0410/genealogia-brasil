# Imigrantes

O que destrava é o **nome na forma original** e a **aldeia ou comune**. Quase nunca estão na lista do navio. Procure em casa, no casamento e no óbito dos primeiros que chegaram, e no batismo dos filhos ("natural de tal lugar").

O nome mudou no caminho: Giovanni vira João, Schmidt vira Ximite. Faça a lista das duas línguas. Para o nome de batismo, `python3 ferramentas/traduz.py "João"` dá a forma em italiano, alemão, polonês, ucraniano, espanhol, francês e no latim da igreja, e faz também o caminho de volta.

**Em que ano chegou?** Antes de abrir as listas, `python3 ferramentas/mudancas.py` junta o último papel de lá e o primeiro daqui, contando o nascimento dos filhos, e diz o período mais curto em que a viagem cabe.

## No Brasil

| Fonte | O que tem |
|---|---|
| [Arquivo Nacional, entrada de estrangeiros](https://www.gov.br/pt-br/servicos/consultar-registros-de-entrada-de-estrangeiros-do-acervo-do-arquivo-nacional) | registros de 1875 a 1987, pelo [SIAN](https://sian.an.gov.br). A base do porto do Rio, 1875 a 1910, estava em manutenção em 26/12/2026 |
| [Museu da Imigração, São Paulo](https://www.museudaimigracao.org.br/acervo/registro-de-matricula) | matrículas das hospedarias (a do Brás recebeu gente de 1887 em diante), com a página do livro em PDF, sem login, e listas de bordo de Santos. O endereço antigo, inci.org.br/acervodigital, não abria em 27/12/2026. Como usar: caminho 95 de [01-caminhos.md](01-caminhos.md) |
| [CISEI, "Dal Porto al Mondo"](https://www.ciseionline.it), centro italiano de Gênova | italianos na Hospedaria de São Paulo, de 1887 ou 1888 a 1912. Grátis, sem login. A lista mostra **cada pessoa**, com idade e data, e não só o chefe. Como usar: [seção abaixo](#italianos-em-são-paulo-achar-pela-mulher-ou-pelo-filho-no-cisei) |
| [Arquivo Público de Santa Catarina](https://acervo.arquivopublico.sc.gov.br) | índices de nomes de imigrantes em quatro volumes, de 1820 a 1933 |
| [Joinville](https://www.joinville.sc.gov.br/wp-content/uploads/2016/06/Listas-de-imigrantes-de-Joinville-de-1851-a-1891-e-de-1897-a-1902.pdf) | listas de 1851 a 1891 e de 1897 a 1902, em PDF |
| [Arquivo Público do Paraná](https://www.administracao.pr.gov.br/ArquivoPublico/Pagina/Registro-de-Imigrantes) | registro de imigrantes |
| [Espírito Santo, Projeto Imigrantes](https://imigrantes.es.gov.br/) | busca por família, com cruzamento de várias fontes. A ficha pode dizer a comuna e o porto: [como usar](#espírito-santo-a-ficha-diz-a-comuna-e-o-zero-pode-ser-falso) |
| [Arquivo Público Mineiro](https://www.siaapm.cultura.mg.gov.br/modules/imigrantes/index.php) | imigrantes em Minas. A [foto do livro](../fontes/minas-gerais.md#base-de-imigrantes-a-foto-do-livro-diz-mais-que-a-ficha) pode dizer o município de destino |
| [Bahia, passageiros e imigrantes](https://www.familysearch.org/search/collection/1928179) | coleção do FamilySearch, 1855 a 1964 |
| [Instituto Martius-Staden](https://acervo.martiusstaden.org.br/Default.aspx) | imigração alemã. Pede cadastro |
| [Vapores que chegaram ao Rio](https://imigracao.duobox.com.br/) | relação de navios de 1875 a 1964, feita por um pesquisador. **Em 27 e 28/12/2026 abria uma página vazia**, sem a lista. No lugar dela, procure as listas de passageiros no [SIAN](https://sian.an.gov.br). O Arquivo Nacional também pôs uma [amostra em planilha](https://www.gov.br/arquivonacional/pt-br/acesso-a-informacao/dados-abertos-2/bases-de-dados-abertos-pda-2022-2024/RVBNDS092023.csv/view), mas pequena: 863 linhas de 11 listas |

**Cartões de imigração**, do [Rio, 1900 a 1980](https://www.familysearch.org/search/collection/1932363), e [de São Paulo, 1902 a 1980](https://www.familysearch.org/search/collection/2140223). O cartão traz nascimento, pais e às vezes foto, mas hoje quase não dá para ver. A busca abre e esconde quase todo mundo, e a imagem diz "Imagem com restrição" (visto em 27/12/2026). Segundo a [comunidade do site](https://community.familysearch.org/en/discussion/comment/611531/), é por causa das regras de dados pessoais do Brasil. **Zero ali não quer dizer que Giuseppe Jatobá não veio.** Não gaste tempo na busca por nome: siga pelas listas de passageiros e pela hospedaria. Mas, se alguém já ligou um cartão à ficha da pessoa na árvore, tente abrir a imagem: em alguns filmes ela abre, e a família inteira está nas imagens ao lado ([veja abaixo](#cartões-de-são-paulo-quando-a-imagem-abre-a-família-está-ao-lado)).

Procure também: carteira de estrangeiro, processo de naturalização (SIAN), habilitação de casamento (às vezes traz a certidão do país de origem), sociedade de socorros mútuos, igreja luterana ou ortodoxa, sinagoga, jornal na língua da colônia.

### Cartões de São Paulo: quando a imagem abre, a família está ao lado
Serve para achar a aldeia de origem, a chegada e os irmãos de um imigrante que viveu em São Paulo depois de 1938. O cartão é o registro da antiga Delegacia Especializada de Estrangeiros. Na frente: nome, nacionalidade, naturalidade, nascimento, pais, profissão e endereço. No verso: dia e porto da chegada, navio, número e cidade do passaporte, consulado que deu o visto e, às vezes, o casamento averbado, com o nome de casada.

1. Abra a ficha da pessoa na árvore, aba **Fontes**, e procure uma fonte da coleção "Brasil, São Paulo, Cartões de Imigração, 1902-1980". Abra o registro e clique em **Ver documento original**.
2. Abriu? Leia a frente. O verso costuma ser a imagem seguinte: frente e verso se alternam.
3. Os cartões estão em ordem de sobrenome. Troque o número no campo **Imagem**, de 5 a 10 para trás e para a frente. Pais, irmãos e cunhadas com o mesmo sobrenome costumam estar ao lado.
4. Para ter certeza de que é a mesma família, compare o número do visto, o dia da chegada, a cidade e o dia do passaporte e o endereço. Dois iguais já ajudam, mas um deles tem de ser o número do visto ou o endereço: gente sem parentesco vinha no mesmo navio, da mesma cidade.
5. Leia o verso de todos: um cartão pode dizer "porto do Rio de Janeiro, vapor tal" e o do irmão, "Rio Grande do Sul". Anote os dois.

Exemplo inventado: o cartão de Rita Jatobá está na imagem 300. Nas imagens 296 a 310 estão o pai, a mãe e dois irmãos, todos com o visto 123 do Consulado do Brasil em Varsóvia, de 1937, e passaportes da mesma cidade, do mesmo dia. O verso da mãe dá o navio, que o de Rita não dava.

*Engana:* a imagem não abre em todos os filmes. Na mesma pesquisa, cartões de outro sobrenome, em outro filme, mostraram só "Imagem indisponível". Mulher casada pode estar em outra parte do filme, pelo sobrenome do marido. Cunhadas aparecem juntas e parecem irmãs: confira os pais. Muitos cartões são de gente que pode estar viva: veja a data antes de usar. O cartão traz o que a pessoa declarou ao delegado; ainda é preciso o batismo ou o registro civil para provar o parentesco.

*Testado* em 30/12/2026, num filme de 800 imagens, a partir de um cartão já ligado à árvore: a imagem abriu, e as vizinhas trouxeram o pai, a mãe, dois irmãos e duas cunhadas, com os pais do pai e da mãe, o mesmo visto e o mesmo dia de chegada.

**Naturalização no Império: procure no decreto.** Nos anos 1860, a Assembleia autorizava cartas de naturalização em decretos com dezenas de nomes. O título só cita o primeiro: "a Fulano, e outros". O texto traz nacionalidade, província e às vezes o ofício, como padre ou engenheiro.
1. Busque na internet o nome entre aspas, com "carta de naturalisação" (grafia da época) e o ano. A [legislação da Câmara](https://www2.camara.leg.br/legin/fed/decret/1824-1899/decreto-1097-10-setembro-1860-556058-publicacaooriginal-75651-pl.html) tem o texto inteiro, sem cadastro.
2. Não veio? Tire o sobrenome e deixe os prenomes, a nacionalidade e a província. Sobrenome estrangeiro saía torto: Jatobacci pode virar "Jatobak" (exemplo inventado).
3. Confira com outro papel que diga "naturalisado" na mesma província.
4. Procure o processo no [SIAN](https://sian.an.gov.br), que pede cadastro: "Fundos/Coleções", "Pesquisa Livre". Os processos ficam no fundo BR RJANRIO A9 (Nacionalidades, IJJ6), muitos com PDF.
   - A busca é por frase exata e segue o título da ficha: "processo de naturalização de antonio". Para religioso: "processo de naturalização de padre".
   - **Não use o filtro de ano:** muita ficha está sem data e some da lista.
   - Deu zero? Teste com outros nomes do mesmo decreto. Em 28/12/2026, três nomes de um decreto de 1860 estavam lá e outros três, não.

O decreto autoriza a carta, mas não prova que ela foi entregue. Também não dá idade, pais nem a data da chegada. Testado em 28/12/2026: um nome achado num decreto de 1860, com o sobrenome torto, bateu com um relatório da província de 1863. Dica de [henriquedpl](https://github.com/henriquedpl), no [PR 155](https://github.com/jotage0410/genealogia-brasil/pull/155).

**O processo de naturalização pode guardar a certidão que a igreja perdeu.** O governo pedia prova de que o estrangeiro casou com brasileira. Por isso o processo pode trazer, copiados, o casamento dele e o batismo da mulher, com pais e avós. Serve quando o livro sumiu, queimou ou está com cadeado.
1. No SIAN, busque "processo de naturalização de NOME" e abra **todos** os homônimos do mesmo ano. A mesma pessoa pode ter dois processos: o pedido e, meses depois, os documentos que faltavam. Exemplo inventado: Bento Alves tem um de 10 páginas, com testemunhas, e outro de 6, com as certidões.
2. Olhe a ficha antes do PDF. Se ela traz o nome do pai e da mãe, há boa chance de haver certidão dentro.
3. Clique em "Arquivo digital", abra o PDF e leia até a última folha. Anote: idade, anos de Brasil, filhos, lugar do casamento, testemunhas.
4. Com os nomes dos avós, volte ao FamilySearch e busque o casal no texto completo. Os batismos dos irmãos podem dizer a ilha ou a freguesia que a certidão resumiu.
5. No óbito, procure "brasileiro adotivo" (na grafia antiga, "brazileiro adoptivo"): costuma ser o estrangeiro naturalizado. O índice pode ler isso como nome de lugar.

*Testado:* em 29/12/2026, em dois processos de 1857 da mesma pessoa, no Rio Grande do Sul. O segundo trazia um casamento de 1833, refeito em 1857 porque o livro se perdeu na guerra, e um batismo de 1812 com os quatro avós. *Engana:* a data dita de memória no pedido errava o ano do casamento em três. Nem todo processo tem certidão, e a freguesia de origem do estrangeiro pode não aparecer. Dica de [henriquedpl](https://github.com/henriquedpl), no [PR 208](https://github.com/jotage0410/genealogia-brasil/pull/208).

**Carteira de estrangeiro: "20 de agosto de 1938" não é a chegada.** Na carteira de identidade para estrangeiro dos anos 1940, essa data vem impressa. É a do [Decreto 3.010](https://www2.camara.leg.br/legin/fed/decret/1930-1939/decreto-3010-20-agosto-1938-348850-publicacaooriginal-1-pe.html), que regulou a entrada de estrangeiros. Para achar a chegada:
1. Na mesma carteira, veja a linha do desembarque. Pode estar riscada ou vazia.
2. Procure em casa a **carteira profissional** do Ministério do Trabalho e abra a página "Estrangeiros". Ela pergunta "Chegado ao Brasil em", com quem a pessoa casou e quando.
3. Na página ao lado, veja os pais, o endereço e quem ela sustentava.
4. Compare com o passaporte ou a lista do navio.

Exemplo inventado: a carteira de Bento Jatobá parecia dizer que ele chegou em 1938, mas ele casou no Brasil em 1919. A carteira profissional trazia 1913. *Engana* porque a chegada era declarada de memória, muitos anos depois. Testado em 27/12/2026 com as duas carteiras de uma pessoa: a data da profissional bateu com o passaporte, tirado semanas antes. Dica de [rodrigoleonessa](https://github.com/rodrigoleonessa), no [PR 66](https://github.com/jotage0410/genealogia-brasil/pull/66).

**Registro de estrangeiro em recibo da prefeitura.** Passado o primeiro ano do regulamento, o [art. 157 do Decreto 3.010, de 1938](https://www2.camara.leg.br/legin/fed/decret/1930-1939/decreto-3010-20-agosto-1938-348850-publicacaooriginal-1-pe.html), mandava a repartição pedir a prova de registro do estrangeiro antes de receber imposto, e anotar isso. Procure o contribuinte no livro de lançamentos da prefeitura. Com a data e o número da guia, procure o recibo ou o requerimento. Exemplo inventado: Bento Jatobá, lavrador, pagou imposto em 1943. Veja se o canhoto cita a carteira de estrangeiro, e quem pagou. *Engana* porque o livro pode ter só o nome e o valor. Lemos a lei e um catálogo municipal em 29/12/2026. A anotação num recibo, ainda não vimos. Dica de [rugged97](https://github.com/rugged97), no [PR 273](https://github.com/jotage0410/genealogia-brasil/pull/273).

**Registro de estrangeiro, de 1938 a 1940, no seu estado.** Depois do Decreto 3.010, o imigrante preencheu uma ficha com a aldeia, os pais, a profissão, onde morava e quando chegou. Vale para quem vivia fora do Rio e de São Paulo.
1. Entre no [SIAN](https://sian.an.gov.br), com o login grátis, e abra "Fundos/Coleções", "Pesquisa Livre".
2. Em "Termo", ponha só o sobrenome usado no Brasil. Teste várias grafias.
3. No filtro **COD DE REFERENCIA**, ponha o código da polícia marítima do estado. `BR DFANBSB E1` é o do Amazonas. Outros fundos parecidos (E3, E5, E8) aparecem nos resultados, e o nome diz o estado.
4. Clique em "Arquivo Digital". O PDF tem de 4 a 7 páginas.

Exemplo inventado: "Jatobá" sozinho traz milhares de papéis de outros órgãos. Com o código do Amazonas, vêm só as fichas dos Jatobá de lá, com a aldeia e os pais. *Engana* porque quem já era naturalizado em 1938 não fez a ficha. Testado em 29/12/2026: 133 fichas de um sobrenome no Amazonas, e duas lidas na imagem. Dica de [saidph32](https://github.com/saidph32), na issue [478](https://github.com/jotage0410/genealogia-brasil/issues/478). No Rio Grande do Sul os nomes não estão na busca, e o prontuário [se pede por formulário](../fontes/rio-grande-do-sul.md#registro-de-estrangeiro-de-1938-a-1983-o-prontuário-no-arquivo-nacional).

**A folha da hospedaria traz outra família?** O índice de São Paulo pode ter dado o livro errado.
1. Leia a data escrita no alto da folha. Compare com o dia da chegada que o índice dá.
2. Não bateu? Deixe o número da folha como está e troque só o livro, um para trás e um para a frente, no endereço `https://www.museudaimigracao.org.br/uploads/portal/acervo/livros/pdfs/LNNN_FFF.pdf`. O livro e a folha têm três algarismos cada.
3. Pare quando a data do alto for a do índice. Procure a família ali.
4. Anote o livro certo e o errado, para ninguém repetir o caminho.

Exemplo inventado: o índice manda Bento Jatobá para o livro 40, folha 118. A folha é de março de 1892, e ele chegou em dezembro de 1891. No livro 39, folha 118, está a família inteira. *Engana* quando a data do índice também está errada: procure então outro parente que chegou junto. Testado em 28/12/2026, com uma família: ela estava na mesma folha do livro anterior, no dia certo. Dica de [pedronalis](https://github.com/pedronalis), no [PR 175](https://github.com/jotage0410/genealogia-brasil/pull/175).

**O sobrenome dela muda em cada papel?** Procure o óbito civil no Brasil. A certidão costuma trazer a terra de nascimento, a idade e o nome do pai e da mãe. Na cidade paulista que testamos, a imagem abriu no FamilySearch, na coleção "Brasil, São Paulo, Registro Civil, 1925-2023", com login grátis.
1. Procure o óbito pelo nome de casada e pela última cidade da família.
2. Leia a certidão inteira na imagem.
3. Diga em voz alta o sobrenome dos pais. O escrivão escreveu o que ouviu: "Corió" pode ser "Curiol".
4. Procure nas listas de chegada um casal com esses nomes e uma filha com o nome e a idade dela.
5. Feche com o nascimento lá fora, pelos nomes do pai e da mãe.

Exemplo inventado: Rita aparece como "Curió" no casamento e "Corió" no batismo do filho. O óbito, de 1936, diz que era de Cremona, filha de João Curiol. O nascimento é de Rita Curiol, em 1874. *Engana* a idade, que erra por dois ou três anos, e quem declarou nem sempre sabia os nomes. O óbito sozinho costuma dar os pais, não a aldeia. Testado em 28/12/2026, com duas mulheres da mesma cidade paulista: um óbito levou à aldeia e a mais três gerações, e o outro deu os pais que faltavam. Dica de [pedronalis](https://github.com/pedronalis), no [PR 175](https://github.com/jotage0410/genealogia-brasil/pull/175).

A [certidão de naturalização](https://www.gov.br/pt-br/servicos/obter-certidao-positiva-de-naturalizacao), positiva ou negativa, é do Ministério da Justiça e é grátis.

### Navio: achar a lista do porto do Rio pela data, de 1895 a 1898
Serve quando a busca por nome não acha o navio, mas você sabe mais ou menos o dia em que a família entrou no estado. Quem ia para o Sul podia chegar ao Rio e seguir em um vapor da costa. O livro do estado dá esse vapor, e não o navio da Europa.

1. **Ache o dia da entrada no estado.** No Rio Grande do Sul, ele está nos livros de registro de imigrantes. Anote os nomes, as idades e o vapor.
2. **Abra as listas do Arquivo Nacional pelo número.** Cada navio é um PDF, sem login. Troque as duas vezes o número, com cinco algarismos: `http://imagem.sian.an.gov.br/acervo/derivadas/BR_RJANRIO_OL/0/RPV/PRJ/05544/BR_RJANRIO_OL_0_RPV_PRJ_05544_d0001de0001.pdf`. Os números seguem a ordem das datas:

| Números | Chegada ao Rio |
|---|---|
| 05327 a 05543 | 1895 |
| 05544 a 05769 | 1896 |
| 05770 a 06070 | fim de 1896 e 1897 |
| 06071 a 06340 | janeiro a julho de 1898 |

3. **Leia de trás para a frente.** Comece no dia da entrada no estado e volte, lista por lista. No caso testado, a família estava quatro semanas antes.
4. **Compare a família inteira.** Nomes, idades e parentesco têm de bater, não só o sobrenome.

Exemplo inventado: Bento Jatobá, 30 anos, entrou no Rio Grande do Sul em 20 de agosto de 1896 com a mulher Rita e uma filha de 5. Procure os três nas listas do Rio de agosto e, depois, de julho.

*Engana* de três jeitos. **Ler em miniatura:** passamos pela página certa, em tamanho pequeno, e anotamos que a família não estava. Amplie, sobretudo na letra do sobrenome. **O sobrenome:** no livro do estado faltava a última letra, e no navio ele estava inteiro. **Os buracos:** não achamos quase nenhuma lista de janeiro a março, maio e agosto de 1895, de fevereiro e março de 1896 e de janeiro a junho de 1897.

A lista prova a chegada, não o nascimento, e a que lemos não dizia a cidade. Abra poucos PDFs por vez, no navegador. Testado em 29/12/2026, com uma família: nomes iguais, e uma idade com um ano de diferença. Dica de [Avila237](https://github.com/Avila237).

**Chegou em 1893?** O FamilySearch tem listas do porto do Rio no [filme 004109383](https://www.familysearch.org/pt/search/film/004109383), dos [Registros de imigrantes, 1808 a 1922](https://www.familysearch.org/pt/search/catalog/379918). Trazem navio, dia, procedência, nome, estado civil e nação. É só imagem, com conta grátis.
1. Vá à imagem 362 e siga pela data de chegada. O trecho lido vai de 24 de março a maio de 1893. O catálogo tem 72 filmes.
2. Comece pela data do passaporte e leia os navios das semanas seguintes.
3. Confirme o navio no jornal, na coluna "Entradas no dia" da *Gazeta de Notícias*, pelo [PDF da edição](09-jornais.md#a-edição-também-existe-em-pdf-por-endereço). O código é 103730, e em 1893 a edição 86 é a de 28 de março.

Exemplo inventado: Bento Jatobá tirou passaporte no começo de abril e aparece em maio, num vapor vindo de Lisboa. *Engana* porque falta a idade de muita gente, e a aldeia nunca aparece. Nome igual não basta: compare os vizinhos da lista com os passaportes do mesmo distrito. Testado em dezembro de 2026, na imagem. Dica de [ju-bi0207](https://github.com/ju-bi0207), na issue [1060](https://github.com/jotage0410/genealogia-brasil/issues/1060).

### O imigrante trocou de nome? Ache o casamento pelo sogro
Serve para quando a família só conhece o nome abrasileirado, e a busca por ele não traz o casamento. No papel, o noivo pode estar com o nome de origem, árabe por exemplo. O nome do pai da noiva não mudou.

1. Descubra os pais da esposa. O óbito dela e o inventário deles costumam dizer.
2. Na [busca de registros do FamilySearch](https://www.familysearch.org/pt/search/), com conta grátis, ponha em nome e sobrenome o **pai da noiva**. Em cônjuge, ponha a **mãe da noiva**. Deixe o noivo de fora.
3. O índice mostra esse homem também nos casamentos das filhas, em que ele é só o sogro. Abra cada casamento até achar o nome da noiva.
4. Leia a imagem: o nome do noivo, os pais dele, o lugar onde nasceu e a assinatura.
5. Confira se é a mesma pessoa. Compare idade, profissão, cidade e o nascimento do primeiro filho.

**Exemplo inventado:** a família conhece José Naves, marido de Rita Curió. "José Naves" não traz casamento nenhum. A busca por Bento Curió, com a esposa Ana Jatobá, mostra três casamentos de filhas. Num deles, Rita casa com "Yussef Nahas", negociante, nascido no Líbano.

*Engana* quando a noiva casou duas vezes, ou quando há duas irmãs ou primas com o mesmo nome. Trocar de nome é uma hipótese até outro papel ligar os dois: sem isso, fica como provável. Testado em 30/12/2026, em um casamento do começo do século 20 no Estado do Rio: o nome abrasileirado não trouxe o casamento, e o do sogro trouxe. Dica de [yagov93](https://github.com/yagov93).

### Espírito Santo: a ficha diz a comuna, e o zero pode ser falso
O [Projeto Imigrantes](https://imigrantes.es.gov.br/), do Arquivo Público do estado, é grátis e não pede login. Serve quando a família foi para o Espírito Santo e falta saber de que lugar da Europa saiu.

1. Deixe ligados os cookies do site.
2. Em **Iniciais**, escreva só o começo do sobrenome e clique em **Filtrar**.
3. Escolha o sobrenome na lista **Família** e clique em **Pesquisar**. Aparecem os grupos, com navio e ano.
4. Clique em **Pesquisar** na linha do grupo. Abre a família, com parentesco, idade e, às vezes, pai e mãe.
5. Clique em **Pesquisar** na linha da pessoa. Ali estão o número do registro, a região, a província, a comuna, a data de chegada e o porto, quando a base tem.
6. Deu zero? Busque "Rossi". Se também vier vazio, o problema é a busca: ligue os cookies e recarregue a página.

Exemplo inventado: a família diz "Jatobi". Escreva "Jat", e aparece "Jatobatti". Abra o grupo, depois o chefe da família, e leia a comuna e o porto.

**A lista de sobrenomes é fechada, e isso dá mais força ao zero.** O menu **Família** não é um resultado de busca: ele traz **todos os sobrenomes do banco** que começam pelas letras que você digitou. Então, com os cookies ligados e "Rossi" respondendo, sobrenome fora do menu não está no banco com aquela grafia. Para usar isso:

- Digite só **duas letras** e leia o menu inteiro. Anote **quantos sobrenomes vieram**: esse número dá força ao seu zero. Lendo a lista, você também acha a grafia vizinha com que a família pode ter sido registrada.
- **O filtro é por começo de palavra, não por pedaço.** Procurar "riolli" dá zero mesmo havendo "Curiolli" no banco. Comece sempre pelas primeiras letras.
- Anote a data do seu zero. O arquivo diz que acrescenta dados sempre que aparece documento novo.

Exemplo inventado: a família se chama Curió e você quer saber se vale continuar. "CURI" traz só "CURIONI" e "CURIEL". Antes de desistir, digite "CU" sozinho: vieram 40 sobrenomes e nenhum é "CURIÓ". Agora o zero vale, e você pode escrever no diário "os 40 sobrenomes com CU foram lidos". De quebra, "CURIONI" vira um candidato a erro de escrivão: se o chefe tem a idade certa e o ano certo, peça o registro de entrada por e-mail e compare a comuna.

Testado em 01/01/2027: nove começos de quatro letras deram zero, e os de duas ou três letras trouxeram listas de 2 a 36 sobrenomes. Como controle, um sobrenome que já se sabia estar lá apareceu, com ficha igual à de um documento de época.

*Engana* porque, sem cookies, o zero parece resultado de verdade. O sobrenome está na grafia da lista: teste variantes. Família grande continua na página 2. Algumas fichas não têm comuna. A base junta várias listas e não é o documento original. O site diz que a cópia do registro de entrada se pede por imigrantes@ape.es.gov.br. Testado em 29/12/2026: com cookies, "Rossi" trouxe 5 nomes e "Bon", 90; sem cookies e com a página recarregada, tudo deu zero. Dez grupos foram abertos até a ficha da pessoa. Dica de [lchenri](https://github.com/lchenri), na [issue 238](https://github.com/jotage0410/genealogia-brasil/issues/238).

### Italianos em São Paulo: achar pela mulher ou pelo filho no CISEI
O [CISEI](https://www.ciseionline.it) é um centro de estudos de Gênova. Ele tem uma cópia dos dados da Hospedaria de Imigrantes de São Paulo. Serve quando você não sabe o nome do chefe da família: a lista do Museu da Imigração costuma mostrar só o chefe, e a do CISEI traz também crianças, cada uma com idade e data.

1. Abra [ciseionline.it](https://www.ciseionline.it). Em **Archivio on line**, escreva o sobrenome em **Cognome** e, se quiser, o nome em **Nome**.
2. Marque **Brasile** e clique em **Avvia la ricerca**.
3. Leia a lista: nome, idade, data da viagem e lugar do registro. São 15 por página; **Successivi** passa para a próxima.
4. Clique no ícone da coluna **Scheda**. A ficha traz o navio e, às vezes, a profissão e o grupo familiar.
5. Com a data e o navio, ache a família na [matrícula da Hospedaria](https://www.museudaimigracao.org.br/acervo/registro-de-matricula) e confira na página do livro.

**Exemplo inventado:** você só sabe que a avó Rita Imbuia chegou criança. No CISEI, "Imbuia" traz Rita, 4 anos, em 10/03/1895. No Museu, os Imbuia desse dia aparecem com o pai, Bento, chefe da família.

**Quando engana:** o grupo familiar da ficha pode vir vazio ou só com o chefe. Muitos campos dizem "nd", sem dado, e o lugar de nascimento estava em branco nas fichas vistas. É transcrição, com nomes e idades mal lidos. O próprio site avisa que está em teste e que a ficha completa é para associados. Zero ali não prova que a pessoa não veio.

Testado em 29/12/2026: um sobrenome italiano comum, com **Brasile** marcado, trouxe 2.586 nomes, entre eles crianças de 1 ano. Das duas fichas abertas na busca, uma tinha o grupo familiar vazio, e a outra, só o chefe. Dica de [jaopanes](https://github.com/jaopanes), no [PR 257](https://github.com/jotage0410/genealogia-brasil/pull/257).

**Escreva o sobrenome inteiro.** O CISEI não procura por pedaço, e não avisa: um pedaço do sobrenome dá "Nessun nominativo", como se não houvesse ninguém. Faça uma busca para cada grafia inteira, com letra dobrada e sem, e com a vogal do fim trocada. Exemplo inventado: para Jatobello, busque também Jatobelo e Giatobello; "Jatobel" não serve. No Museu da Imigração é o contrário: lá o pedaço ajuda. *Engana* porque a mulher pode estar com o sobrenome de solteira. Testado em 29/12/2026, com **Brasile** marcado: "Ferrar" deu zero e "Ferrari", 1.730 nomes. Dica de [Lzocatelli](https://github.com/Lzocatelli).

**Formulário antigo (`portomondo/ricerca.asp`):** em 29/12/2026, o endereço `ciseionline.it/portomondo/ricerca.asp` devolveu "nenhum nominativo" até para um sobrenome muito comum (`Rossi`). Antes de anotar zero em qualquer buscador de embarque ou desembarque, faça o teste de controle com `Rossi` (Itália) ou `Silva` (Brasil e Portugal): veja o caminho 137 de [01-caminhos.md](01-caminhos.md).

**O CISEI tem mais que a Hospedaria.** A mesma busca junta outras listas. A página inicial diz quais: saídas do porto de Gênova (1793 a 1852), chegadas a Nova York, listas de passageiros desembarcados em Buenos Aires (1888 a 1950, com lacunas), a Hospedaria de São Paulo (1887 a 1912), listas de bordo do porto de Santos (1888 a 1965) e registros de estrangeiros do Arquivo Nacional.

1. Deixe marcado **Tutti**, em vez de **Brasile**.
2. Veja a coluna **Luogo registrazione**: ela diz de que lista veio cada linha, como Genova, Argentina, Brasile, San Paolo ou Stati Uniti.
3. Abra a ficha. A de Buenos Aires dá idade, profissão, porto de embarque, navio e data do desembarque. A da Hospedaria dá o livro e a página.
4. Repita com cada grafia do sobrenome.

**Quando engana:** a ficha de Buenos Aires quase nunca diz o comune de origem nem os pais. Idade parecida não basta para dizer que é a mesma pessoa. Uma data de 1885 aparece numa lista que o site descreve como de 1888 a 1950: confira a fonte na ficha.

Testado por [vpizzoni](https://github.com/vpizzoni) em 25/12/2026 e 28/12/2026, com **Tutti**: um sobrenome e três grafias dele trouxeram chegadas a Buenos Aires, à Hospedaria de São Paulo, a Nova York e saídas de Gênova. Nenhuma ficha deu o comune de origem.
### Sobrenome comum: procure pelo sobrenome raro da mulher
O sobrenome do marido traz milhares de resultados e pode estar traduzido. O da mulher, quando é raro, traz só a família. Vale para o índice do FamilySearch no Brasil todo, e deu certo em São Paulo.

1. Ache o sobrenome de solteira da mulher na lista do navio ou na matrícula da Hospedaria.
2. Na [busca de registros](https://www.familysearch.org/pt/search/record), ponha só esse sobrenome, com o lugar "Brasil", sem nome e sem ano.
3. É composto? Busque cada parte sozinha. No Brasil costuma sobrar uma delas.
4. Abra o casamento e o óbito dos filhos: dizem os pais e a cidade. O óbito da própria mulher diz os pais dela.
5. Veja se o sobrenome é também nome de aldeia. Isso pode apontar a vila de origem.

Exemplo inventado: Pietro Rossi e Anna Jequitibá Curió. Busque "Jequitibá" e depois "Curió", no Brasil. *Engana* porque o índice troca letras, e só o índice não prova: anote o filme e a imagem. Testado em 30/12/2026: um sobrenome assim trouxe o óbito da mulher, com os pais, e o casamento de duas filhas.

### "De Napoli" no papel brasileiro pode ser o sul inteiro da Itália
Serve quando o batismo, o casamento ou o óbito diz "de Napoli", "napolitano" ou "natural de Nápoles", e na província de Nápoles não há ninguém.

Até 1861 o sul da Itália era um país só, com capital em Nápoles. Quem saía de lá podia continuar dizendo que era "de Nápoles", mesmo sendo de uma vila longe da cidade.

1. Leia como "do sul". Além de Nápoles, procure em Benevento, Avellino, Caserta e Salerno, e depois na Calábria, na Basilicata, na Puglia, no Molise e no Abruzzo.
2. No FamilySearch, busque o nascimento com nome, ano e pais **na Itália toda**, sem escolher a província.
3. Ache a família no navio, pelo [CISEI](#italianos-em-são-paulo-achar-pela-mulher-ou-pelo-filho-no-cisei). As idades dos pais e dos irmãos mostram se é ela.
4. Com o comune na mão, leia o registro no [Portale Antenati](#itália-descobrir-o-comune-e-usar-o-portale-antenati).

Exemplo inventado: o batismo de 1915 diz que a mãe, Rita Curió, era "de Napoli". Em Nápoles, nada. No índice de Avellino há uma Rita Curió de 1890, filha de Bento e de Ana. No CISEI, os três chegam juntos em 1891, com as idades certas.

*Engana* de dois jeitos. Às vezes é mesmo a cidade. E Nápoles era também o porto: o padre pode ter escrito de onde o navio saiu. Nome igual não basta, confira os pais e os irmãos. Testado em 30/12/2026, com uma família: o batismo de 1919, no interior de São Paulo, dizia "de Napoli", e o nascimento estava na província de Benevento. Dica de [brurissi](https://github.com/brurissi), na [issue 691](https://github.com/jotage0410/genealogia-brasil/issues/691).

### O verso da certidão pode mostrar que um primo já juntou os papéis
Serve antes de gastar com certidão. Uma correção mandada por juiz, anotada na certidão do imigrante, quer dizer que alguém da família já pediu o acerto, muitas vezes para a cidadania. Esse parente pode ter a certidão de fora, a negativa de naturalização e a árvore montada.

1. Peça a certidão de **inteiro teor**. As anotações costumam vir no verso.
2. Leia todas, no nascimento, no casamento e no óbito. A correção às vezes já traz o nome original, a data e a cidade de nascimento.
3. Veja a data da sentença e **pergunte na família quem foi**.
4. Use o que o juiz corrigiu como pista, e confira no registro de origem.

Exemplo inventado: o óbito de Bento Jatobello, de 1960, tem uma anotação de 2018 com o nome "Benedetto" e o comune. Uma prima já tinha a certidão italiana.

*Engana* porque a correção pode ter sido para outra coisa, como um inventário. **Não pesquise o processo para saber quem pediu:** as partes são gente viva. Testado em 29/12/2026 num caso italiano: o que a sentença corrigiu bateu com o extrato do comune. Dica de [rafaelperoco](https://github.com/rafaelperoco), na issue [663](https://github.com/jotage0410/genealogia-brasil/issues/663).

## Lá fora

O seu país não está na tabela, ou você quer mais sites? Veja [Europa: onde procurar em cada país](../fontes/europa.md) e, para o resto do mundo, os [guias por país, comunidade e rota](../fontes/internacionais/README.md).

| País | Comece por |
|---|---|
| Portugal | [Digitarq](https://digitarq.arquivos.pt), [tombo.pt](https://tombo.pt) (acha os livros de cada freguesia), [Nós, Portugueses](https://nosportugueses.pt/pt/paroquiais), [Repositório Genealógico Nacional](https://porgener.csarmento.uminho.pt/) (famílias já montadas, em poucas regiões). [Passaportes](#portugal-o-registro-de-passaporte) nos arquivos distritais e na [base do CEPESE](https://www.remessas.cepese.pt/remessas/mod/itsdatabase/view.php?n=1&v=1). Falta o batismo? [Anos quase vazios](#portugal-o-livro-de-batismo-tem-anos-quase-vazios). Ou [a freguesia dos irmãos](#portugal-o-batismo-não-está-na-terra-dos-pais-siga-os-irmãos). Évora? [Do índice ao livro](#portugal-évora-do-índice-ao-livro-e-os-enterros-da-misericórdia) |
| Itália | [Portale Antenati](https://antenati.cultura.gov.it), registro civil por província, grátis e sem login. [Passo a passo](#itália-descobrir-o-comune-e-usar-o-portale-antenati). Não sabe a província? [Mapa de sobrenomes](#itália-em-que-província-começar-pelo-mapa-de-sobrenomes). Ou os [mortos da guerra de 1915](#itália-de-que-comune-era-o-sobrenome-pelos-mortos-da-guerra-de-1915). Não sabe o comune, ou ele não tem livro? [Busca por nome](#itália-a-busca-por-nome-do-antenati-e-o-comune-sem-livro). Garfagnana, ao norte de Lucca? [Índice de nomes de 1852 a 1865](#itália-garfagnana-os-nascimentos-de-1852-a-1865-em-um-pdf-só). Vicenza sem livros principais? [Índices, *allegati* e ARSAS](#itália-vicenza-quando-só-há-índice-decenal-allegati-e-listas-militares). Província de Pádua: [no FamilySearch](#itália-registro-civil-de-pádua-no-familysearch-com-imagem). Cidade de Bolonha antes de 1866: [batismos da catedral](#itália-bolonha-todo-batismo-da-cidade-está-na-catedral). Província de Bergamo: [índices militares em PDF](#itália-bergamo-os-índices-militares-em-pdf-do-arquivo-de-estado) e [índice no FamilySearch](#itália-registro-civil-de-bergamo-no-familysearch-pelo-índice). Lombardia antes de 1866: [livros da paróquia](#itália-lombardia-onde-está-o-registro-antes-de-1866) |
| França: Córsega | [Arquivo da ilha](#frança-registro-civil-da-córsega), registro civil por comuna, grátis e sem cadastro |
| Bélgica | [Registro civil por aldeia](#bélgica-registro-civil-por-aldeia), de 1796 a 1900, com lista de nomes por ano. Grátis, com conta. A mãe muda de nome? [Registro de moradores](#bélgica-o-registro-de-moradores-por-casa) |
| Suíça | Não sabe o município? [Registro de sobrenomes](#suíça-o-registro-de-sobrenomes-diz-o-município). [Recenseamentos do Valais](#suíça-recenseamentos-do-valais-casa-por-casa), casa por casa, de 1829 a 1880. Grátis e sem cadastro |
| Espanha | Registro civil da vila, de 1871 em diante, e o arquivo da diocese. [Passo a passo](#espanha-por-onde-começar). [E se a diocese não está no FamilySearch?](#espanha-a-diocese-não-está-no-familysearch) |
| Argentina | [Buenos Aires](#argentina-italianos-que-passaram-por-buenos-aires-antes-de-são-paulo): italianos que passaram por lá antes de São Paulo. Chegou entre 1882 e 1960? [Buscador do CEMLA](#argentina-o-buscador-do-cemla-de-1882-a-1960) |
| Uruguai | [Fronteira com o Rio Grande do Sul](../fontes/rio-grande-do-sul.md#fronteira-com-o-uruguai-o-que-o-índice-não-cobre): o que o índice cobre e o que não cobre. Século 20: [certidão, edital e aviso fúnebre](#uruguai-parente-do-século-20-que-o-índice-não-tem) |
| Alemanha | [Renânia do Norte-Vestfália](#alemanha-renânia-do-norte-vestfália), registro civil com foto. [Hesse Renano](#alemanha-hesse-renano-da-aldeia-ao-livro-da-igreja), lista de imigrantes e livros de igreja. Mosela e Sarre: [listas de quem emigrou](#alemanha-mosela-e-sarre-listas-de-quem-emigrou). Hunsrück e Mosela: [cartório desde 1798, com imagem](#alemanha-cartório-de-1798-em-diante-no-hunsrück-e-no-mosela-com-imagem). Região de Trier: [índices dos livros de famílias](#alemanha-região-de-trier-os-índices-dos-livros-de-famílias-das-aldeias). Para o resto, [comece pela religião da família](#alemanha-o-resto-do-país). Já estava no Brasil? [Matrícula no consulado](#alemanha-ele-se-inscreveu-no-consulado) |
| Holanda | [Open Archives](#holanda-quem-morreu-no-porto-antes-de-embarcar): óbito de emigrante que morreu no porto. [Alemães anotados na fronteira](#holanda-alemães-anotados-na-fronteira-de-1823-a-1828), de 1823 a 1828 |
| França | [FranceArchives](#frança-uma-busca-só-em-muitos-arquivos), uma busca por nome em muitos arquivos |
| Inglaterra | [FreeREG](#inglaterra-o-batismo-no-freereg-sem-conta), batismos, casamentos e enterros transcritos, sem conta |
| Irlanda | Séculos 17 e 18: [escrituras, licenças de casamento e testamentos de Dublin](../fontes/internacionais/ilhas-britanicas.md#irlandês-dos-séculos-17-e-18-os-pais-pela-escritura-e-pelo-testamento) |
| Polônia | [Geneteka e GenBaza](#polônia-do-índice-ao-livro), índices e livros da Mazóvia. Outras regiões: [três impérios, três arquivos](#polônia-e-ucrânia-que-império-era) |
| Hungria | [Aldeias alemãs do Bakony](#hungria-aldeias-alemãs-do-bakony-em-veszprém), livros de igreja. Mapas, jornais, anuários e papéis de arquivo: [Hungaricana](https://library.hungaricana.hu/hu/), na [lista](../fontes/lista.md) |
| Ucrânia | [Que império era](#polônia-e-ucrânia-que-império-era). Achou dois livros do mesmo ato? [Veja a diferença](06-leitura-de-documentos.md#quando-há-dois-livros-do-mesmo-ato) |
| Japão | [Busca do museu da Bunkyo](#a-família-no-navio-pela-busca-do-museu), Hospedaria de São Paulo e o [*koseki*](#japão), o registro de família |
| Síria e Líbano | [SIAN, hospedaria e as igrejas daqui](#síria-e-líbano) |

### Portugal: chegar na foto do livro da igreja
Serve quando você sabe a **freguesia**, que é a paróquia de lá, e o FamilySearch só mostra o índice.

1. Abra o [tombo.pt](https://tombo.pt) e escreva o nome da freguesia na busca. Há muitas com o mesmo nome: confira o distrito e o concelho.
2. A página lista os livros, com o tipo e os anos: batismos, casamentos, óbitos.
3. Toque no livro. O link abre as fotos no site do arquivo, quase sempre o [Digitarq](https://digitarq.arquivos.pt), grátis e sem login.
4. **Antes de folhear, procure o índice.** Na maior parte das freguesias o site não tem busca por nome ([em algumas de Aveiro tem](#portugal-buscar-o-batismo-pelo-sobrenome-do-pai)), mas muitos livros têm um índice à mão, feito pelo padre: criança, pai, mãe e folha, ou noivo, noiva e folha. Olhe a capa, as primeiras 15 imagens e as últimas 30.
5. **O índice pode estar no livro seguinte.** A etiqueta da capa avisa: "v. L. 2/4" é "ver livro 2/4". O mesmo volume pode guardar índices de três livros. Confira o título e os anos de cada um antes de dizer que o nome não está.
6. **Da folha para a imagem:** abra uma imagem qualquer, leia o número no alto da página da direita e some a diferença. O verso ("v") está à esquerda da foto seguinte. Se cada foto é uma página só, conte duas imagens por folha. A numeração pula: olhe também as vizinhas.
7. Sem índice, folheie olhando a margem, onde o padre escrevia o nome e o lugar.

Exemplo inventado: o casamento de Bento Jatobá e Rita Curió, por volta de 1760. O livro de 1747 a 1779 diz na capa "v. L. 2/4". No fim do livro de 1779 a 1802 está o índice do anterior: "Bento Jatobá e Rita Curió, 91". Se a folha 90 é a imagem 97, a 91 é a 98.

*Engana* quando os anos do livro têm buraco, ou quando a freguesia mudou de concelho. Se o noivo é viúvo, o índice do FamilySearch às vezes põe a primeira esposa no lugar da mãe dele: leia a imagem antes de anotar os pais. Alguns lugares, como Guimarães, Lamego, Açores e Madeira, usam o site deles, e o link leva para lá.

Testado em 27/12/2026: [imptrck](https://github.com/imptrck) leu batismos e casamentos de uma freguesia de Aveiro. Nós abrimos livros de uma freguesia do distrito do Porto e de uma do distrito de Lisboa. Os sites de Guimarães e Lamego não carregaram na hora, e o de Coimbra estava em manutenção.

**Cidade do Porto:** busque o nome na coleção "Portugal, Porto, Registros Paroquiais, 1535-2006", do FamilySearch, anote a data e a freguesia e abra o livro pelo tombo.pt. Testado em 28/12/2026 em Santo Ildefonso: casamentos de 1842 a 1859 e batismos de 1847 a 1857 abriram, e os registros estavam na data do índice, com pais e avós. Dica de [ju-bi0207](https://github.com/ju-bi0207), na issue [191](https://github.com/jotage0410/genealogia-brasil/issues/191).

**A imagem do FamilySearch está fechada e a cidade é grande demais para folhear?** O índice dá o número da página, e o mesmo livro está aberto no Digitarq.
1. Na ficha do registro, no FamilySearch, abra **Informações do documento** e anote o **DGS do FamilySearch** e o **Image Number**.
2. No [catálogo do FamilySearch](https://www.familysearch.org/pt/search/catalog), busque por esse número em **Filme/Ficha/Número do grupo de imagens (DGS)**: o resultado diz a paróquia.
3. Ache os livros da paróquia pelo tombo.pt ou pelo Digitarq. Batismos são a série 001, casamentos a 002 e óbitos a 003.
4. Não sabe qual dos livros é o do DGS? Em **Registros**, busque só pelo número do filme e um sobrenome comum. As datas dos outros registros mostram os anos do livro.
5. No visualizador do Digitarq, o livro pode ter **duas séries de fotos**: primeiro as do microfilme antigo, em preto e branco e com duas páginas por foto, e depois as novas, em tons de cinza e com uma página por foto. O *Image Number* é o número do **ficheiro** da série nova, que aparece no rodapé (`..._m0098.jpg`), e não a posição na barra de navegar. Some a quantidade de fotos do microfilme.

Exemplo inventado: o índice diz "Bento Jatobá, batizado em 1674, pai Baltazar Jatobá", DGS 100000001, imagem 120. O livro tem 300 fotos de microfilme e depois as novas: o termo está na posição 420, ficheiro m0120, e diz 1664.

*Engana* porque esse índice é automático e erra muito. Trocou "sesenta" por "setenta", dez anos de diferença. Junta no mesmo registro os padrinhos e gente de outros termos da página, e muitas vezes não traz a mãe. Serve para chegar à página: só a imagem prova. Se o ano do índice não bate com a idade da pessoa, procure dez anos antes e dez depois. Nem todo livro tem as duas séries. Testado em 31/12/2026 num livro de batismos da Sé de Évora, de 1668 a 1673: a conta do passo 5 bateu em dois registros do mesmo DGS, e o batismo procurado estava lá, com pai, mãe e padrinhos. Dica de [knorrium](https://github.com/knorrium).

O índice feito pelo padre, dos passos 4 e 5 lá de cima, foi testado em 28/12/2026 em uma freguesia do distrito de Setúbal: três batismos e três casamentos achados por ele e lidos na imagem. Dica de [henriquedpl](https://github.com/henriquedpl), no [PR 88](https://github.com/jotage0410/genealogia-brasil/pull/88).

**Vai baixar as fotos do Digitarq?** Vá devagar e baixe só o que for usar. Depois de várias imagens seguidas, o site respondeu erro 429, que quer dizer pedidos demais. Vai pôr a foto num site da família? Veja a licença: nas do Arquivo Distrital do Porto que foram usadas, era a CC BY-SA 4.0, que pede o crédito ao arquivo. Visto em dezembro de 2026. Não sabemos o limite exato, nem quanto o erro dura. Quatro pedidos ao mesmo tempo já bastaram, em 29/12/2026, e no lugar da foto ficou um arquivo de 178 bytes: confira o tamanho do que baixou. Dica de [Takasss](https://github.com/Takasss), na issue [401](https://github.com/jotage0410/genealogia-brasil/issues/401).

**Quanto esperar entre uma foto e outra: pelo menos 3 segundos.** Em 01/01/2027, num livro de 12 fotos pedidas sem pausa, 4 vieram como página de erro. Com 1 segundo de pausa ainda falhava. Com 3, oito livros pequenos vieram inteiros. O erro fica gravado com o nome da foto, terminado em `.jpg`, e só se nota ao abrir. Veio erro? Pare, volte mais tarde e peça de novo só as que não abrem. Continua valendo baixar só o que for usar. Dica de [rarf](https://github.com/rarf).

**Distrito do Porto: procure a série "Índices".** No Arquivo Distrital do Porto, algumas paróquias têm, ao lado dos batismos (001), casamentos (002) e óbitos (003), uma série **027, Índices**. No livro que abrimos, o índice é datilografado, um por ano, com a criança, o pai, a mãe, o número do registo, o livro, a folha e o dia.
1. No [Digitarq](https://digitarq.arquivos.pt), procure a freguesia, abra o fundo da paróquia e veja se há a série 027.
2. Abra o livro e leia o título de cada tabela, "Índice dos registos de Baptismos", com o ano. Na freguesia que vimos, cada ano ocupava umas sete imagens.
3. A ordem é a do **primeiro nome** da criança. Não sabe o nome? Desça pela coluna dos pais.
4. Com o número e a folha, abra o batismo na série 001: é ele que traz os avós.

Exemplo inventado: Rita, filha de Bento Curió, nasceu por volta de 1895. No índice de 1895, leia todas as Ritas e veja se algum pai é Bento Curió. Depois faça o mesmo em 1894 e 1896.

*Engana* porque nem toda paróquia tem essa série, e a que vimos ia só de 1880 a 1911. Nome composto fica depois: "Rita Aparecida" vem depois de todas as "Rita". Não estar no índice não prova que não nasceu ali. Testado em 29/12/2026 numa freguesia de Vila Nova de Gaia: lemos 1894, 1895 e 1896, com dezenas de nomes, e a pessoa procurada não estava. Dica de [armand1m](https://github.com/armand1m).

**Leia a margem até o fim.** O batismo português pode ter notas escritas décadas depois, com o casamento e a morte. Anote o número e o ano e abra esses livros. Exemplo inventado: o batismo de Bento Jatobá, de 1870, tem na margem o casamento em 1895 e a morte em 1948. *Engana:* margem vazia não quer dizer que a pessoa não casou nem morreu ali. Testado em 29/12/2026 em livros da Póvoa de Varzim, de 1863 a 1898: havia mortes de 1946 e 1959. No Brasil é parecido: veja o [caminho 115](01-caminhos.md). Dica de [AndreeBurlamaqui](https://github.com/AndreeBurlamaqui), no [PR 564](https://github.com/jotage0410/genealogia-brasil/pull/564).

### Portugal: buscar o batismo pelo sobrenome do pai
Serve para achar o batismo sem folhear, quando o arquivo já fez uma ficha para cada criança. Vimos isso no Arquivo Distrital de Aveiro. Ajuda também quando o FamilySearch não mostra o livro da freguesia.

1. Abra o [Digitarq](https://digitarq.arquivos.pt) e escreva o **sobrenome completo do pai, entre aspas**. Não ponha o nome da criança.
2. Preencha **Data inicial** e **Data final** no formato 1885-01-01, com uns cinco anos de folga para cada lado, e pesquise.
3. Na lista, abra os itens "Registo de batismo de...". Em **Âmbito e conteúdo** está o nome do pai e da mãe. Em **Cota atual**, o livro, a folha e o número do assento.
4. À esquerda, clique no livro, um nível acima, e depois em **Ver ficheiros**. Vá até a folha e leia na imagem: ela traz avós, padrinhos e o dia do nascimento, que a ficha não traz.
5. Olhe também os itens "Registo de passaporte de..." da mesma lista. A ficha pode dar a mulher e os filhos que foram junto, com a idade.

Exemplo inventado: Rita Curió nasceu por volta de 1890, filha de Bento Jatobá do Cedro. A busca `"Jatobá do Cedro"`, de 1885 a 1895, traz o batismo de Rita, com livro e folha, e o passaporte de Bento.

*Engana* porque o título da ficha só tem o nome da criança: buscar por ele trouxe gente de vários distritos e não mostrou a ficha certa. Nem toda freguesia tem ficha por batismo, então zero não prova nada; aí volte ao passo a passo de cima. O número do assento na ficha pode não ser o da página.

Testado em 29/12/2026: vimos fichas por batismo em quatro freguesias do concelho de Anadia. Em uma delas, a busca pelo sobrenome do pai trouxe cinco fichas, entre batismo e passaportes, e o batismo foi conferido na imagem. Dica de [bzangi](https://github.com/bzangi).

**Em que concelhos de Aveiro há ficha por batismo.** Em 01/01/2027, buscamos `"Registo de batismo de"` ano por ano, só no Arquivo Distrital de Aveiro. Além de Anadia, vieram fichas de mais cinco concelhos, todas de 1900 a 1911: Águeda, Albergaria-a-Velha, Arouca, Aveiro e Espinho. Cada uma diz o número do registro, o lugar do batismo, a data de nascimento, o pai e a mãe. Algumas têm o campo "Averbamentos e/ou anotações", com as palavras "Casamento" ou "Óbito": quer dizer que há essa nota na margem. Aí vale abrir a foto e ler. De Ovar e de Oliveira de Azeméis só vieram os livros. *Engana* porque foi uma amostra, com dez resultados por ano: pode haver mais freguesias e outros anos, e zero não prova nada. Dica de [rarf](https://github.com/rarf).

**Sobrenome composto invertido e acesso ao novo Digitarq:** ao procurar um imigrante português nos papéis do Brasil e de Portugal, teste sempre as duas ordens de sobrenomes compostos (`A B` e `B A`) e grafias antigas (`ph/f`, `oe/ue`). Exemplo inventado: alguém batizado em Portugal como `Simão Jatobá Curió` pode aparecer no cartório brasileiro como `Simão Curió Jatobá`. Só trate como a mesma pessoa depois de confirmar os pais ou a freguesia. No novo [Digitarq](https://digitarq.arquivos.pt), a imagem abre no navegador pelo link do `tombo.pt`. Por programa, dá erro 401 (testado em 29/12/2026, em livros de 1862 a 1871 de Aveiro). Dica de [joaoschlickmann](https://github.com/joaoschlickmann), no [PR 324](https://github.com/jotage0410/genealogia-brasil/pull/324).

**O batismo não diz os avós? Leia o dos irmãos.** Procure dez anos para cada lado, no mesmo livro e nas paróquias vizinhas, e compare os pais. Exemplo inventado: no batismo de Bento Jatobá, de 1810, o padre diz que ignora os avós. No de Rita, irmã dele, de 1825, na paróquia ao lado, estão os quatro e a aldeia do pai. *Engana:* o índice pode trocar a criança pela madrinha, e o pai pode aparecer sem o último sobrenome. Testado em 28/12/2026 em uma família do distrito do Porto. Dica de [pedroapsm](https://github.com/pedroapsm), na issue [269](https://github.com/jotage0410/genealogia-brasil/issues/269).

### Portugal: livro do Minho, folheado no novo Digitarq
Serve quando é preciso ler o livro da freguesia, e os endereços antigos não abrem.

1. Link antigo, como `digitarq.advct.arquivos.pt`, dá erro 404. Busque de novo no [Digitarq](https://digitarq.arquivos.pt) pelo nome da freguesia: "Paróquia de Ribeira".
2. Abra o fundo da paróquia e a série: 001 é batismo, 002 é casamento e 003 é óbito.
3. No batismo do século 19, o nome da criança está na margem. Ache o "Anno de 18.." e siga dali.
4. No casamento de antes de 1860, a margem pode trazer só o lugar. Aí é preciso ler cada assento.
5. Não sabe onde os pais casaram? Leia o batismo de um filho: "naturais de X, e **nesta** recebidos" quer dizer que casaram na freguesia do batismo.
6. O casamento dos pais não aparece? Procure o de um irmão deles, que dá os mesmos avós.

Exemplo inventado: em 1863, Bento Jatobá e Rita Curió batizam um filho na Ribeira, "naturaes de Cedro, e nesta recebidos". O casamento está na Ribeira, e não em Cedro.

*Engana* porque um ano pode estar num caderno à parte, com outro número na série. O mesmo nome de criança se repete muito: confira pais e avós. Testado em dezembro de 2026, em livros de 1849 a 1896 lidos na imagem. Dica de [oprprfbio](https://github.com/oprprfbio), na issue [554](https://github.com/jotage0410/genealogia-brasil/issues/554).

### Portugal: Viana do Castelo antes do livro da igreja, pelos livros da Câmara
Serve para quem chegou a uma família de **Viana do Castelo** por volta de 1500 a 1600 e não tem batismo para ler. Os livros dos acordos e vereações da Câmara dizem quem morava na vila: quem teve cargo no ano, quem foi chamado para uma reunião e quem assinou. Há livro de 1516, com foto, grátis e sem conta.

1. Abra o [Arquivo e Memória de Viana do Castelo](https://arquivo.cm-viana-castelo.pt/) e procure os livros dos acordos e vereações da Câmara. Entre os mais antigos há os de 1516, 1517 e 1518, 1521, 1525, 1526, 1531, 1533, 1538 e 1543.
2. Comece pelas **listas de cargos**: juízes, almotacés (fiscais do mercado), jurados e quadrilheiros (guardas de rua). Elas juntam muitos nomes em poucas folhas, e a dos quadrilheiros costuma dizer a rua.
3. Depois vá às **reuniões com muita assinatura**, quando o povo foi chamado por pregão. Folheie as miniaturas e pare nas folhas que terminam com um bloco de nomes.
4. Achou o nome? Anote livro, imagem, data e o que o papel diz dele: assinou, foi testemunha, teve cargo.
5. Compare a [assinatura](06-leitura-de-documentos.md) de um ano com a de outro. É o que separa dois homens de mesmo nome.

Exemplo inventado: Simão Jatobá assina em 1531 e em 1533, com o mesmo traço. Um terceiro papel, de 1538, tem outro traço. Anote os dois primeiros como a mesma pessoa, provável, e o terceiro como dúvida.

*Engana* porque quase nunca diz pai, mulher ou idade: prova que um homem com aquele nome estava na vila, e não que era o seu. Nome comum se repete no mesmo ano. O catálogo não traz os nomes, então não adianta buscar. Use sempre a lista de imagens do próprio livro: os números do endereço não são seguidos, e um número chutado abre papel de outra pessoa. As fotos têm a marca do arquivo: peça autorização antes de publicar.

Testado em 31/12/2026: nove livros, de 1516 a 1543, folheados em parte, e não lidos inteiros. Um nome procurado apareceu em 1531 e em 1533, com a mesma assinatura, e uma vez como testemunha; um segundo nome não apareceu. Não testamos os livros depois de 1543. Dica de [cassianoliveira](https://github.com/cassianoliveira).

### Portugal: o batismo não está na terra dos pais? Siga os irmãos
Serve quando se sabe a data de nascimento, mas a pessoa não está na freguesia onde os pais casaram, nem na do pai, nem na da mãe. Família de jornaleiro ou caseiro mudava de freguesia a cada poucos anos.

1. Liste os irmãos com o ano de nascimento.
2. Anote a freguesia de batismo de cada um que nasceu em Portugal.
3. Pegue o irmão **mais próximo em idade**, abra o [livro da freguesia dele](#portugal-livro-do-minho-folheado-no-novo-digitarq) no ano da pessoa e leia mês a mês, pelos nomes da margem.
4. Não deu? Tente o irmão do outro lado: um antes, um depois.
5. Achou o nome? Confira os pais e os avós no texto.

Exemplo inventado: Bento Jatobá nasceu em dezembro de 1885. Os pais casaram em Cedro, em 1881, e moravam em Vilar em 1882, mas ele não está em nenhuma das duas. O irmão de 1888 foi batizado na Ribeira. É lá que está o Bento, com os mesmos pais e avós.

*Engana* porque a família pode ter mudado de novo entre um filho e outro, e porque há assento sem nome na margem. José, Maria e Joaquim se repetem muito no mesmo ano: só valem com pais e avós batendo. Testado em 30/12/2026, no concelho de Fafe, com as imagens do Arquivo Distrital de Braga: três freguesias da família não tinham o batismo, e ele estava na do irmão nascido três anos depois, com a data que a pessoa dizia no Brasil. Dica de [FarmaciaAnalitica](https://github.com/FarmaciaAnalitica), na issue [889](https://github.com/jotage0410/genealogia-brasil/issues/889).

### Portugal: o rapaz que fugiu do serviço militar
Quem não se apresentava ganhava um processo no tribunal da comarca. A ficha no [Digitarq](https://digitarq.arquivos.pt) traz o nome, a profissão, o pai, a mãe, a freguesia e, às vezes, "ausente no Brasil". Serve para quem saiu moço, sem passaporte, e aqui só aparece como "natural de Portugal".

1. Busque o sobrenome junto com a freguesia ou o concelho.
2. Procure "Autos de infração ao recrutamento contra" ou "Autos de execução de refratário contra". O título pode ter só o primeiro nome.
3. Leia "Âmbito e conteúdo". Inventário da mesma família costuma vir na mesma lista: abra também.

Exemplo inventado: Bento, lavrador, filho de Joaquim Jatobá e Rita Curió, da Ribeira, julgado em 1895, "ausente em parte incerta do Brasil". No óbito daqui ele era só "português".

*Engana* porque a data é a do julgamento, e não a da viagem, e muita ficha não tem imagem. Só entra rapaz em idade de recrutamento. Testado em 29/12/2026, em Monção: um processo de 1896 deu os pais e a freguesia, e os mesmos pais estavam no casamento de uma irmã em São Paulo. Dica de [oprprfbio](https://github.com/oprprfbio), na issue [551](https://github.com/jotage0410/genealogia-brasil/issues/551).

### Portugal: o soldado, nos livros de matrícula do GERMIL
Serve quando a família só sabe que ele veio de Portugal e foi soldado. O [GERMIL](https://ahmgermil-exercito.defesa.gov.pt/), do Arquivo Histórico Militar, em Lisboa, tem fichas tiradas dos livros de matrícula de 1763 a 1908. É grátis, sem cadastro e sem código. A ficha é um resumo, sem a foto do livro.

1. Escreva o nome e clique na lupa. Abriu com aviso de erro? Feche o aviso e siga.
2. Clique em **Ver registo**. A ficha pode trazer o ano de nascimento, a localidade, a altura, os olhos e o cabelo, e às vezes o pai e a mãe.
3. Veja as fichas vizinhas do mesmo livro, no **Plano de classificação**. Se muitas são da mesma região, foi ali que o grupo se alistou.

Exemplo inventado: a ficha de Bento Jatobá diz a aldeia onde nasceu e que era filho de Tomé Jatobá.

*Engana* porque a busca simples acha o soldado pelo nome dele, e não pelo do pai. O mesmo homem pode ter uma ficha por livro, com a terra diferente, e algumas listas só dizem nome e posto. Testado em 31/12/2026: um sobrenome comum trouxe 3.379 resultados; a ficha aberta tinha localidade e sinais, sem os pais, e outras tinham os pais. Dica de [leoporto15](https://github.com/leoporto15), na issue [1173](https://github.com/jotage0410/genealogia-brasil/issues/1173).

### Portugal: o livro de batismo tem anos quase vazios
Serve quando a pessoa não está no livro da freguesia, e o padre deixou anos sem escrever.

1. Veja quantos batismos há em cada ano e se a numeração é contínua. Um ano com um ou dois, numa freguesia que costuma ter dezenas, é buraco. Não prova que a pessoa não nasceu ali.
2. Olhe a primeira folha de cada ano. Pode haver uma lista "Indivíduos registados fora do prazo", com nome, lugar, nascimento e o número do registro civil feito mais tarde, de 1911 em diante.
3. Veja também os papéis soltos, colados nas páginas.
4. Com o número e o ano, peça o registro na conservatória do concelho.

Exemplo inventado: Bento Jatobá nasceu em 1884 e não tem batismo. A lista de 1884 diz que ele foi registrado em 1914, com o número. É esse o registro a pedir.

*Engana* porque a lista não traz todo mundo. Quem emigrou antes de 1911 pode nunca ter sido registrado.

Testado em 28/12/2026 em um livro de uma freguesia de Portugal, do fim do século 19, lido na imagem: quatro anos estavam quase vazios e cinco tinham a lista. A pessoa procurada não estava nela, e não pedimos nenhum registro à conservatória. Dica de [eloynunes](https://github.com/eloynunes), no [PR 156](https://github.com/jotage0410/genealogia-brasil/pull/156).

**As datas do catálogo não contam os buracos.** Um livro descrito como 1730 a 1776 pulava nove anos no meio, dentro da mesma imagem. Confira o ano folha a folha antes de dizer que a pessoa não foi batizada ali. Há também livro que está no catálogo e não tem foto nenhuma. Exemplo inventado: Bento Jatobá nasceu em 1750, e o livro vai de 1748 direto a 1757. O que falta é o ano, e não o Bento. E abra a janela: a idade dita no Brasil pode errar em cinco anos. Testado em 29/12/2026, em livros de uma freguesia do distrito de Bragança. Dica de [armand1m](https://github.com/armand1m).

**O batismo pode estar no livro de muitos anos depois.** Vale para os livros de 1860 a 1911, um por ano. Quando o padre esquecia um batismo, a pessoa, já adulta, pedia ao bispo que o registro fosse aberto. Ele entra no livro do ano do **pedido**. Procure quando os irmãos estão na freguesia e só a pessoa falta.
1. Leia o índice do fim do livro do ano certo, e as margens: pode haver nota que manda para o assento de outro ano.
2. Não há nota? Veja os livros de quando a pessoa tinha de 15 a 30 anos, antes de casar ou viajar. O assento atrasado é bem mais comprido e fala em ordem e justificação.
3. Comece pela última página: o visto do arcipreste às vezes cita o número dos assentos atrasados.
4. A lista do [tombo.pt](https://tombo.pt) pode parar antes do fim. No [Digitarq](https://digitarq.arquivos.pt), abra um livro e clique no nome da série, à esquerda: aparecem todos.

Exemplo inventado: Bento Jatobá falta no livro de 1868, onde estão os irmãos. O registro dele é o último do livro de 1889. *Engana* porque foi feito de memória: confira pais, avós e padrinhos com os batismos dos irmãos. Testado em 30/12/2026, numa freguesia do interior: ao menos quatro registros assim em dois livros seguidos, e a lista do Tombo parava em 1889, com o Digitarq indo até 1911. Dica de [ju-bi0207](https://github.com/ju-bi0207), na issue [1057](https://github.com/jotage0410/genealogia-brasil/issues/1057).

**O mesmo livro em dois arquivos.** Muitas freguesias têm livros num arquivo distrital (código `PT/AD...`) e outros na Torre do Tombo (código `PT/TT/PRQ/...`), com o mesmo final de código e anos diferentes. No Digitarq, busque a freguesia nos dois e junte os anos. Um livro só pode guardar mais de cem anos de casamentos, e o de batismos pode começar muito depois. Exemplo inventado: Vila do Cedro tem no arquivo distrital casamentos de 1706 a 1858 num livro de 448 imagens, e batismos só de 1873 em diante; na Torre do Tombo, o mesmo final de código traz 1753 a 1911. *Engana* porque o site de um arquivo não avisa que o outro tem mais anos. Testado em 28/12/2026 em duas freguesias do Norte: nos casamentos dos anos 1660 já vinham os pais dos noivos. Dica de [helommr](https://github.com/helommr), no [PR 165](https://github.com/jotage0410/genealogia-brasil/pull/165).

**Olhe também os livros curtos e de data estranha da mesma paróquia.** O padre que veio depois pode ter lançado os batismos atrasados em outro livro. Em Águas Santas, na Maia, os batismos param em janeiro de 1830. Os que faltaram, de 1830 a 1834, estão num [livro de 50 fotos](https://digitarq.arquivos.pt/documentDetails/87efee76fe3a4f6b968ed916cda6cddd) que o catálogo data só de "1803-06-05" (`PT/ADPRT/PRQ/PMAI01/001/0009`). Leia inteiro, porque os anos estão misturados. Só entrou quem mandou refazer o registro, então não achar não prova nada. O livro foi lido inteiro em 28/12/2026. Dica de [moreiralud](https://github.com/moreiralud), na issue [121](https://github.com/jotage0410/genealogia-brasil/issues/121).

### Portugal: enjeitado da Roda do Porto, pelo nome da ama
Serve quando o papel diz "enjeitado da Roda, criado por Fulana, de tal lugar". Enjeitado, ou exposto, é a criança deixada na Roda, a casa que recebia bebês. A do Porto atendia muitas freguesias em volta, e os livros dela estão no [Digitarq](https://digitarq.arquivos.pt), com imagem e sem login.

| Livros | O que trazem |
|---|---|
| **Entradas**, de 1683 a 1955 | dia e hora, idade, roupa, batismo, padrinhos e o bilhete que veio com a criança |
| **Saídas**, de 1689 a 1930 | a ama que levou a criança, o marido e o ofício dele, o lugar, os pagamentos e o fim, com a morte ou a entrega |

1. Calcule os anos do nascimento. No Digitarq, busque `Roda Livro Saídas` e abra os livros desses anos. A referência é `PT/ADPRT/ACD/CRPRT/AE`.
2. As primeiras imagens são um índice das **amas**, pelo primeiro nome, com freguesia e folha. Procure a ama, não a criança.
3. A folha não é o número da imagem: a diferença foi de 3 a 25 e muda ao longo do livro. Abra uma, leia o número no canto e acerte.
4. Confira o marido, o lugar e a freguesia.
5. O assento cita o livro e a folha das **Entradas**. Abra lá para ler o bilhete.
6. O número do arquivo não é o do livro. De 1730 a 1779, nas Entradas some 1 ao número do livro, e nas Saídas some 102: o livro 28 de Saídas é o `003/0130`.

Exemplo inventado: Rosa Jatobá casou como enjeitada, criada por Luzia, mulher de Bento Pitanga. O índice leva a Luzia, a folha dela leva à menina, e a menina leva ao bilhete da entrada.

*Engana:* há muitas amas com o mesmo nome na mesma freguesia, e só o marido e o lugar separam. A criança pode ter um nome na Roda e outro, mais comprido, no casamento. "Cria no L.º 40 f. 100", na margem, manda para outra criança da mesma ama, e uma dessas notas levou à ama errada. Sem o nome da ama, sobra ler freguesia por freguesia. Abra devagar: muitos pedidos seguidos fazem o site recusar por um tempo.

Testado em 30/12/2026: índice do livro 28 de Saídas, de 1740, lido inteiro, e parte de outros da década de 1770. O caminho da ama até o bilhete funcionou, em um caso. As datas de 1683 e 1955 batem com o [artigo sobre a digitalização](https://publicacoes.bad.pt/revistas/index.php/congressosbad/article/view/3155/2848), visto no mesmo dia. Dica de [ju-bi0207](https://github.com/ju-bi0207), na issue [790](https://github.com/jotage0410/genealogia-brasil/issues/790).

### Portugal: Évora, do índice ao livro e os enterros da Misericórdia
Serve quando você sabe que a pessoa é da cidade de Évora, mas não a freguesia, ou quando falta o óbito. Para abrir um livro pelo tombo.pt, veja o [passo a passo geral](#portugal-chegar-na-foto-do-livro-da-igreja).

1. No FamilySearch, busque o sobrenome exato na coleção "Portugal, Évora, Registros Paroquiais, 1533-1912", com o lugar "Évora, Portugal". O resultado pode vir sem a freguesia e sem foto. Anote a data, os pais e os padrinhos.
2. Abra o [distrito de Évora no tombo.pt](https://tombo.pt/d/evora) e comece pela [Sé](https://tombo.pt/f/evr12), que tem 307 livros com imagem, de 1535 a 1911, grátis e sem login. Depois vá às outras freguesias da cidade.
3. Não está no dia do índice? Leia duas semanas para cada lado e teste o dia com os algarismos trocados. "7bro" é setembro, não julho.
4. **Página ilegível? Vá para o meio do livro.** Alguns foram fotografados duas vezes: primeiro com a tinta vazada, depois bem mais legível. Nos casamentos da Sé, a parte boa começa na imagem 242 do livro 002/0014 (1685 a 1697) e na 243 do 002/0015 (1697 a 1709). Nos casamentos de [Santo Antão](https://tombo.pt/f/evr05), perto da 205 do 002/0007 (1689 a 1712).
5. **Não há livro de casamentos da época? Abra os mistos**, que ficam em outra lista na página da freguesia:
   - [São Pedro](https://tombo.pt/f/evr10): os livros só de casamentos começam em 1718. O misto 004/0004 (1640 a 1718) tem casamentos no fim, fora da ordem dos anos.
   - [São Miguel de Machede](https://tombo.pt/f/evr09): no misto 004/0002, de 1615 a 1701, da imagem 183 em diante, mais ou menos.
   - [São Matias](https://tombo.pt/f/evr22): no misto 004/0002, de 1662 a 1708, da imagem 68 em diante.
6. Não achou na cidade? Leia as aldeias em volta. O casamento pode dizer de que freguesia a pessoa veio, e isso abre o próximo livro.

Exemplo inventado: o índice diz que Bento Jatobá foi batizado em Évora em 13 de maio de 1720. No livro da Sé não há nada no dia 13. O batismo está em 31 de maio: o índice trocou os algarismos.

*Engana* porque o índice também pula batismos: de cinco irmãos que achamos folheando os livros da Sé, ele só trazia dois. Há folhas fora de ordem, e uma das duas fotografias pode pular uma folha que está na outra. Para saber onde você está, siga o número da imagem e o nome do arquivo na tela, não o número `selectedFile` do endereço.

**Falta o óbito? Veja os enterros da Misericórdia.** Na Sé, os livros de óbitos começam em 1737. Antes disso, a Santa Casa anotava os enterros que fazia na cidade, nos Livros dos Defuntos.
1. No [Digitarq](https://digitarq.arquivos.pt), busque `Livro dos Defuntos SCMEVR`. Os volumes têm o código `PT/ADEVR/MIS/SCMEVR/H/003/`, e os que a busca mostrou vão de 1572 a 1826. O 0014 vai de 1691 a 1703, e o 0015, de 1703 a 1716.
2. Abra o volume do ano e ache o mês, que tem título próprio.
3. Leia os nomes na margem. O texto pode dar marido ou mulher, pais, terra, ofício e a igreja do enterro.
4. Confira se todos os meses apareceram: há folhas fora de ordem e repetidas.

Exemplo inventado: Bento Jatobá some dos livros da freguesia em 1702. No volume de 1691 a 1703 está "marido de Rita Curió, sepultado em São Francisco".

*Engana* porque só entra quem a Misericórdia enterrou, e quase só adultos. Não achar não prova que a pessoa estava viva, menos ainda uma criança.

Testado em 28/12/2026, na imagem: um batismo da Sé achado pelo índice; batismos e casamentos do fim do século 17 e começo do 18 na Sé, em outras freguesias da cidade e em aldeias; e dois volumes da Misericórdia, lidos pela margem, em que a pessoa procurada não apareceu. Os volumes 0014 e 0015 abriram sem login; os outros, só vimos no catálogo. As listas de livros foram conferidas de novo em 29/12/2026. Dica de [JvChaveiro](https://github.com/JvChaveiro), no [PR 447](https://github.com/jotage0410/genealogia-brasil/pull/447).

### Portugal: a herança de quem morreu no Brasil
Serve para achar a aldeia, os pais, os irmãos e a data da morte do português que morreu no Brasil nos anos 1700. Quando ele deixava dinheiro aqui, os herdeiros de lá tinham de provar quem eram, num juízo de Lisboa. Os processos estão na Torre do Tombo, no fundo **Juízo da Índia e Mina**, série **Justificações Ultramarinas** (código `PT/TT/JIM-JJU`).

1. Abra o [Digitarq](https://digitarq.arquivos.pt), sem login, e busque duas ou três palavras soltas: o sobrenome, a aldeia e "Brasil", ou a capitania ("Paraíba", "Ceará", "Minas").
2. Leia o resumo da ficha. Ele costuma dizer pais, irmãos e o lugar da morte.
3. Tem imagem? Folheie e procure três coisas: a guia do dinheiro, o que dizem as testemunhas e a cópia do testamento.
4. Não achou? Troque a grafia da aldeia e tire o sobrenome.
5. Anote a freguesia e vá ao [batismo](#portugal-chegar-na-foto-do-livro-da-igreja).

Exemplo inventado: Gaspar Curió morreu solteiro em Goiás em 1742. A busca "Curió Cedro Brasil" traz o processo em que o pai, da aldeia do Cedro, pede o dinheiro dele. As testemunhas dizem o nome da mãe e dos avós.

*Engana* de três jeitos. Há aldeias de nome quase igual: confira o bispado em outro papel, ou nas Memórias Paroquiais de 1758, no mesmo site. A testemunha é vizinha de quem cobra, então não é prova separada. E quem não deixou dinheiro não aparece: zero não prova nada. Testado em 01/01/2027: a busca por palavras soltas trouxe processos do século 18 com imagem aberta, e um deles tinha a cópia do testamento.

### Portugal: Olivença, a vila que hoje é da Espanha
Olivença foi de Portugal até 1801. No FamilySearch, os livros de igreja estão em **Portalegre, Portugal**, e não na Espanha. Serve para a família de militar português que veio para o Sul do Brasil e dizia ser do Alentejo.

1. Na coleção "Portugal, Portalegre, Registros Paroquiais, 1532-1928", com conta grátis, siga Portalegre, **Olivença** e a freguesia.
2. **Olhe as duas paróquias da vila.** Santa Maria do Castelo, a Matriz, tem batismos até 1797 e casamentos também. Santa Maria Madalena tem batismos até 1796 e casamentos até 1786. Irmãos podem estar um em cada.
3. Na Matriz, os batismos de 1785 a 1790 (filme 005440818) e de 1790 a 1797 (005440819) têm busca de texto. Procure pelos nomes dos **avós**.
4. Na Madalena, os batismos de 1792 a 1796 (005444454) não têm transcrição. Folheie pela margem, onde está o nome da criança: são 153 imagens.

**Exemplo inventado:** o batismo de Rita Curió, de 1789, está na Matriz. O de Bento, irmão dela, de 1794, não está. Ele aparece na Madalena, com os mesmos quatro avós.

**Quando engana:** a transcrição da Matriz erra muito, e a busca na Madalena dá zero até para nome que está no livro. Zero, ali, não prova nada. Testado em 29/12/2026: o livro da Matriz de 1790 a 1797 foi folheado de outubro de 1790 ao fim, e o da Madalena, em cerca de um terço. Os dois trazem os quatro avós, com a terra de cada um. Dica de [AndreeBurlamaqui](https://github.com/AndreeBurlamaqui), no [PR 564](https://github.com/jotage0410/genealogia-brasil/pull/564).

### Portugal: o registro de passaporte
Serve quando você sabe o **concelho** de onde a pessoa saiu e quer os pais, a aldeia ou a família que veio junto. O registro pode trazer pais, terra, idade, ofício, altura, porto e os filhos.

1. Abra o [Digitarq](https://digitarq.arquivos.pt) e busque o **nome e o concelho juntos**. Num teste, só o nome trouxe 944 resultados; com o concelho, 14.
2. Abra a ficha e depois **a imagem**. A descrição é um resumo e pode errar.
3. Procure a mesma pessoa de novo. Muita gente tirou mais de um passaporte, em viagens diferentes.
4. Achou a freguesia no passaporte? Vá ao batismo pelo passo a passo [de cima](#portugal-chegar-na-foto-do-livro-da-igreja). Também dá para buscar no Digitarq pela **referência** da freguesia, que está na ficha de qualquer livro dela. No distrito de Bragança ela começa com `PT/ADBGC/PRQ/`. A lista vem livro por livro, com os anos.
5. O índice do FamilySearch dá um nome de santo que não é freguesia nenhuma? Pode ser o padroeiro da igreja. Descubra de que freguesia ele é e procure o livro dela.

Exemplo inventado: Belmiro Curió saiu da Vila do Cedro com a mulher e quatro filhos. A busca `Belmiro Curió Vila do Cedro` traz dois passaportes: o da família e outro, de seis anos antes, só dele.

*Engana* porque tirar passaporte não prova que a pessoa embarcou, e o registro que vimos não diz o navio. Num deles a descrição dava 9 anos a uma criança, e a imagem diz 9 meses. O site também recusa por um tempo quem abre páginas rápido demais: vá devagar.

**Só sabe o distrito, e não o concelho?** Dá para pedir a ficha ao Digitarq por endereço, sem login, e ler nela a aldeia da pessoa. Serve quando o documento do Brasil diz só "natural de Leiria", por exemplo.

1. Abra no navegador, trocando o nome: `https://digitarq.arquivos.pt/api/docs/search?query="Passaporte de Bento Jatobá"&dateInitial=1890-01-01&dateFinal=1930-12-31&fromIndex=0`. Vêm 10 resultados por vez: para os próximos, troque `fromIndex` por 10, 20.
2. Fique com os itens cuja referência (`referenceCode`) começa pela sigla do arquivo do distrito. Em Leiria é `PT/ADLRA/`.
3. Copie o `id` do item e abra `https://digitarq.arquivos.pt/api/docs/details/ID`. O campo `description` pode trazer idade, filiação, naturalidade, residência e destino.
4. Tente também `Registo de passaporte de Bento Jatobá`: o título muda de um arquivo para outro.

Exemplo inventado: a busca de `Passaporte de Bento Jatobá` volta um item `PT/ADLRA/...` de 1913. A ficha diz 20 anos, natural da aldeia do Cedro, destino Santos.

*Engana* porque a busca traz nomes parecidos junto, a ficha pode não ter imagem, e nome comum pode ser de outra pessoa. Zero não prova que não houve passaporte. Testado em 29/12/2026 no distrito de Leiria: a busca de um nome real trouxe um só item de lá, e a ficha abriu com a idade, a aldeia e o destino. Outros distritos, não testamos por este caminho. Dica de [brunommon](https://github.com/brunommon), no [PR 613](https://github.com/jotage0410/genealogia-brasil/pull/613).

**Veio do Minho?** O Digitarq tem a [série de passaportes de Viana do Castelo](https://digitarq.arquivos.pt/documentDetails/d5f2921799f540d5bd59958ff03afe5e), de 1835 em diante. Parte dela tem ficha por nome: vimos fichas de 1842 a 1858 e de junho de 1912 a dezembro de 1919. Dica de [danielaraujoadv](https://github.com/danielaraujoadv), no [PR 95](https://github.com/jotage0410/genealogia-brasil/pull/95).
1. Na busca do Digitarq, escreva `Registo de passaporte` e a **freguesia**. Ou `passaporte`, o concelho e o sobrenome. Use a grafia de hoje: Manuel, não Manoel.
2. Ponha a data inicial e a final ao lado, como `1912-06-01` e `1919-12-31`.
3. Abra a ficha. Ela traz a freguesia, o concelho e o destino e, em parte delas, a idade, o ofício e o pai.
4. Saiu em ano sem ficha? Busque `PT/ADVCT/GCVCT/A/001` com as datas. A lista mostra de que dia a que dia vai cada livro. Abra o do ano certo e folheie.

Exemplo inventado: Bento Jatobá saiu da freguesia do Cedro em 1913. A busca `Registo de passaporte Cedro`, com as datas de 1912 a 1919, traz a ficha dele, com o nome do pai.

*Engana* porque, fora desses anos, o zero não quer dizer nada: nos livros de 1905 a 1911 só achamos imagem. No de 1911 são uns 5 nomes por página, em ordem de data, e não vimos índice. Ficha antiga pode ter no título só "Registo de passaporte", sem o nome. Testado em 29/12/2026: uma freguesia trouxe 42 fichas, 24 delas entre 1894 e 1922, duas de outro distrito, e um sobrenome com o concelho trouxe uma, com o pai. Lemos as fichas, não a imagem de cada registro. Dica de [RaphaelSR](https://github.com/RaphaelSR), no [PR 259](https://github.com/jotage0410/genealogia-brasil/pull/259).

**Embarcou pelo Porto ou por Lisboa, entre 1839 e 1856?** Os livros de passaportes estão em foto no Digitarq, mas a busca por nome não alcança as pessoas. É preciso buscar pelo **código do livro** e ler na ordem das datas.
- **Porto:** `PT/ADPRT/AC/GCPRT/J-E/026/3266` (outubro de 1851) até `3273` (março de 1855). [Um deles](https://digitarq.arquivos.pt/documentDetails/f8205babc2504470a325549797799347). São seis registros por foto, com idade, concelho, estado civil, destino e quem vai junto.
- **Lisboa:** `PT/TT/AC/GCL/H-D/001/0003` (1839 a 1843), `0004` (1850 a 1854) e `0008` (1854 a 1856). [Um deles](https://digitarq.arquivos.pt/documentDetails/7ca947c7c60941ea877ab0ed56773f8a). Só data, nome, número e destino, uns 25 por página, misturados com viagens dentro de Portugal.

Exemplo inventado: "Bento Jatobá, 20 anos, solteiro, de Barcelos, para a Bahia". *Engana* o sobrenome abreviado: Mor.a, Per.a e Fer.a se confundem. Menor de idade viaja no passaporte de outra pessoa. Testado em 28/12/2026: lidos inteiros os livros do Porto e algumas páginas do de Lisboa de 1850 a 1854. Dica de [moreiralud](https://github.com/moreiralud), na issue [122](https://github.com/jotage0410/genealogia-brasil/issues/122).

**Veio do distrito de Braga?** (Barcelos, Guimarães, Famalicão e outros.) O [Arquivo Distrital de Braga](https://pesquisa.adb.uminho.pt) tem busca própria, grátis e sem login, com passaportes, processos de padres e livros de igreja.

1. Para o passaporte, busque sem acento o sobrenome, a freguesia ou o concelho e a palavra `passaporte`. Exemplo inventado: `jatoba barcelos passaporte`.
2. Abra a ficha. Ela pode trazer pais, idade e destino.
3. Para o batismo ou casamento a regra é outra: busque a paróquia **com acento e como frase exata**. Veja [logo abaixo](#portugal-em-braga-o-livro-da-paróquia-pede-acento).
4. A página demora de 10 a 20 segundos. Travou? Recarregue.

*Engana* porque quem viajou antes dos passaportes guardados não aparece. E casal com nome comum pode ser outro: veja se ele ainda batizava filhos lá quando o seu já estava no Brasil. Testado em 28/12/2026: a busca trouxe 44 fichas de passaporte de um sobrenome em uma freguesia, de 1889 em diante, e li na imagem um casamento e batismos, em livros de 1826 a 1833. Dica de [jefterxavier](https://github.com/jefterxavier).

**Veio do distrito da Guarda?** Tente antes a busca por nome do [Passaportes Portugueses](https://passaportes.genea.pt/), mais abaixo. Não veio nada? Folheie os Termos de Identidade do Governo Civil, no Digitarq: são 50 livros, de 1879 a 1907, com falhas. Trazem destino, dia, idade, altura, ofício, pais e freguesia. Grátis, sem conta, só imagem.
1. Abra um [livro da série](https://digitarq.arquivos.pt/fileViewer/18f92d16ddeb465285836481ea54fb9a), o 8, de 1891 a 1893, e clique no nome dela, à esquerda, para ver todos os anos. O código é `PT/ADGRD/ACD/GC/H-HD/007`.
2. Cada imagem é uma pessoa, em ordem de data. De agosto de 1898 em diante, leia só as ímpares: as pares são o verso.
3. Olhe o meio da página: nome, pais e freguesia. O sobrenome do viajante muitas vezes falta, então procure pelos pais.
4. Confira o concelho: há freguesias de mesmo nome em concelhos diferentes.

Há também o Registo de Passaportes, `H-HD/005`: 1871 a 1874, 1906 a 1920 e 1925 a 1937. Exemplo inventado: Bento Jatobá aparece só como "Bento Luiz, filho de João Jatobá", para o Rio de Janeiro. *Engana* porque é a licença, e não o embarque, e mulher e filhos podem estar só nas observações, à esquerda. Faltam partes de 1888, 1899 e 1901. Testado em 30 e 31/12/2026: os livros 8 a 24, de 1891 a 1900, foram lidos, e quatro registros procurados estavam lá. Dica de [ju-bi0207](https://github.com/ju-bi0207), na issue [1059](https://github.com/jotage0410/genealogia-brasil/issues/1059).

**Veio do distrito de Coimbra?** Os processos de passaporte estão no texto completo do FamilySearch, com login grátis. Os que lemos têm de 10 a 12 folhas: pedido, cópia do batismo, sinais físicos, registro criminal, licença do marido ou do pai e, às vezes, carta da família.
1. No [texto completo](https://www.familysearch.org/pt/search/full-text), busque o sobrenome raro entre aspas, com o sinal de mais: `+"Alves Jatobá"`. Não filtre por país. Com o filtro de Portugal, a nossa busca zerou.
2. Troque a grafia. A leitura automática erra letra parecida, e o escrivão usava formas antigas, como Joze, Thereza e Simoens.
3. Achou uma folha? Olhe as 10 anteriores e as 10 seguintes. O resto do processo está ali, e a busca pode mostrar uma folha só.
4. Imagem ruim? Procure a outra cópia pelo mesmo nome e ano. Muito livro de lá foi filmado duas vezes.

Exemplo inventado: Bento Alves Jatobá aparece em São Paulo só como "português, 24 anos". A busca traz o pedido de passaporte de 1898. Três folhas depois está a cópia do batismo, com os pais, os avós e a aldeia. *Engana* porque a leitura automática troca nome, ano e lugar, e "sessenta" vira "setenta": confira na imagem. Primos com o mesmo nome aparecem juntos: só vale com os pais escritos. Testado em 28/12/2026, com uma freguesia: processos do fim do século 19 e do começo do 20, lidos na imagem. Dica de [pedronalis](https://github.com/pedronalis), no [PR 175](https://github.com/jotage0410/genealogia-brasil/pull/175).

Testado em 27/12/2026, no distrito de Bragança: passaportes de 1908 e 1911 e batismos de 1888 a 1896, lidos na imagem. Uma ou outra folha não abriu. Os outros distritos, não testamos. Dica de [rodrigoleonessa](https://github.com/rodrigoleonessa), no [PR 63](https://github.com/jotage0410/genealogia-brasil/pull/63).

**Quer buscar em todos os distritos de uma vez?** O [Passaportes Portugueses](https://passaportes.genea.pt/) junta 1,35 milhão de passaportes dos séculos 19 e 20, com Madeira e Açores. É grátis e sem login, e cada um tem link para o livro.
1. Escreva o nome, escolha o distrito e os anos. O site aceita grafia antiga e pequenos erros.
2. Abra o resultado e siga para o livro ou para "Imagem". Ali estão os pais, a freguesia, a idade e o destino.

Exemplo inventado: Bento Jatobá chegou a Santos em 1891. A busca em Viana do Castelo, de 1885 a 1891, traz um passaporte de 1890, e a imagem diz os pais e a freguesia. *Engana* porque em Viana, de 1882 a 1910, o índice só traz nome, livro e número: abra a imagem. Quem saiu pelo Porto, ou no passaporte do pai, não aparece no distrito de origem. Muitas buscas seguidas dão erro 429: espere. Testado em 30/12/2026: um sobrenome em Viana trouxe 35 registros, e um deles, lido na imagem, bateu com o livro da Hospedaria de São Paulo. Dica de [oprprfbio](https://github.com/oprprfbio), na issue [650](https://github.com/jotage0410/genealogia-brasil/issues/650).

**Só sabe o nome, ou quer achar os irmãos?** A [base de passaportes do CEPESE](https://www.remessas.cepese.pt/remessas/mod/itsdatabase/view.php?n=1&v=1) tem busca por nome, naturalidade, pai e mãe. É grátis e sem login, e cobre o norte de Portugal.

1. No campo **Nome**, escreva só o sobrenome mais raro e leia todas as páginas do resultado.
2. Compare as colunas do pai, da mãe e do concelho. Quem tem os três iguais deve ser irmão.
3. A tela não mostra a data. Some a idade ao nascimento da pessoa: dá o intervalo de um ano em que o passaporte saiu.
4. Anote o ID. É com ele que se pede ao CEPESE a data e o lugar do original, por e-mail e pago.

Exemplo inventado: Bento Jatobá nasceu em 3 de maio de 1890 e está na lista com 20 anos. O passaporte saiu entre 3 de maio de 1910 e 2 de maio de 1911. Rita Jatobá, com os mesmos pais e o mesmo concelho, deve ser irmã dele.

*Engana* porque é índice, não a imagem, e nome comum traz muito homônimo. Passaporte também não prova que a pessoa embarcou. Criança podia ir no passaporte de um adulto: há uma [busca de acompanhantes](https://www.remessas.cepese.pt/remessas/mod/itsdatabase/view.php?n=1&v=2), que não testamos.

Testado em 28/12/2026 com um sobrenome: vieram duas páginas, e os pais juntaram irmãos. A busca seguinte, pelo nome da mãe, deu "403 Forbidden", e paramos ali. Se acontecer com você, não insista: volte outro dia. Base sugerida também por [moreiralud](https://github.com/moreiralud), na [issue 120](https://github.com/jotage0410/genealogia-brasil/issues/120), que a testou em 27/12/2026. Passo a passo de [eloynunes](https://github.com/eloynunes), no [PR 156](https://github.com/jotage0410/genealogia-brasil/pull/156).

### Portugal: em Braga, o livro da paróquia pede acento
Serve quando a busca do [Arquivo Distrital de Braga](https://pesquisa.adb.uminho.pt) dá zero para a freguesia, mas os livros estão lá, com foto. As fichas de passaporte foram escritas sem acento. As das paróquias, com acento.

1. Na busca avançada, escolha **frase exata** e escreva `Paróquia de NOME`, com os acentos. No endereço da página, esse filtro aparece como `ContainsExactPhrase=Paróquia de NOME`.
2. Abra a paróquia, depois **Registos de Batismos** (ou de casamentos) e o livro dos seus anos. Clique em **Visualizar**.
3. O ícone da galeria, no alto à esquerda, mostra todas as imagens com número.
4. Para cair perto da data, divida as imagens pelos anos do livro. Abra a imagem da conta, leia o ano e ande para trás ou para a frente.
5. Cada ano acaba num termo que começa com "Vistos". Chegou nele, aquele ano terminou.

Exemplo inventado: `jatoba vilarinho baptismos` dá zero. `Paróquia de Vilarinho do Ipê`, como frase exata, traz os livros. O de batismos de 1879 a 1898 tem 200 imagens, umas 10 por ano. Dezembro de 1885 deve estar perto da 70.

*Engana* a conta das imagens, porque um ano pode ter muito mais batismos que outro, e há livro com anos misturados. A criança também pode ter sido batizada na freguesia vizinha: não achar não prova que ela não nasceu ali. Alguns livros podem estar sem foto.

Testado em 30/12/2026 em três paróquias de Fafe: sem acento, zero; com acento e frase exata, os livros apareceram, e foram lidos na imagem batismos de 1885 e 1886 e um casamento de 1881. Dica de [FarmaciaAnalitica](https://github.com/FarmaciaAnalitica), na issue [835](https://github.com/jotage0410/genealogia-brasil/issues/835).

### Portugal: quanto da sua freguesia está no GeneaPT
Serve para saber quanto vale o zero no [GeneaPT](https://paroquiais.genea.pt/pt/pessoas/), o índice grátis dos livros de igreja.

1. Escreva o nome, clique em "Filtros" e ponha a freguesia em "Lugar".
2. Acima dos resultados vem "A pesquisar em", com a freguesia e o **número de atos**. É quantos registros dela estão no índice.
3. Abra um resultado e veja o código do livro. São todos do mesmo livro? Então só ele foi indexado, e os outros anos se leem no Digitarq.
4. "Confiança alta" não quer dizer que alguém leu a imagem. Confira no livro, pelo link "Digitarq".

Exemplo inventado: Vila Bela tem 478 atos, todos do livro de 1893 a 1901. Rita Curió casou em 1860, então o zero não vale.

*Engana* porque o número muda conforme o site cresce: anote o dia. Testado em 30/12/2026 em duas freguesias vizinhas do Minho: uma tinha 478 atos, de um livro só, e a outra, nenhum. O site também oferece um [conector público para assistentes de IA](https://paroquiais.genea.pt/pt/mcp/), só de leitura. É serviço de terceiro: use só com nome de quem já morreu. Dica de [oprprfbio](https://github.com/oprprfbio), na issue [651](https://github.com/jotage0410/genealogia-brasil/issues/651).

### Portugal: a dispensa de primos em Braga e o inventário em Viana
Os dois juntam a família num papel só. Os catálogos são grátis e sem login, mas a maioria das fichas não tem foto: o processo se pede ao arquivo.

**Dispensa de casamento, no Minho e em Trás-os-Montes.** Serve quando o casamento diz "dispensados no 3º ou 4º grau de consanguinidade". O processo costuma trazer a árvore dos noivos até o antepassado em comum. O [Arquivo Distrital de Braga](https://pesquisa.adb.uminho.pt) tem mais de 16 mil, de 1698 a 1870, e processos de banhos de 1814 a 1900.
1. Busque `dispensa matrimonial` e o concelho.
2. A ficha diz o nome e a freguesia de cada noivo. Anote o número e peça a cópia.

Exemplo inventado: Bento Jatobá casou com a prima Rita Curió em 1816. A ficha desse ano dá as duas freguesias e o número do processo. *Engana* porque o catálogo é fraco antes de 1820: não achar não prova que não houve dispensa. Testado em 29/12/2026, na busca por concelho. Nenhum processo foi pedido. Dica de [oprprfbio](https://github.com/oprprfbio), na issue [643](https://github.com/jotage0410/genealogia-brasil/issues/643).

**Inventário com filhos menores, no distrito de Viana do Castelo.** Era obrigatório quando alguém morria e deixava filho menor. A ficha já traz o morto, a casa, o viúvo ou a viúva, os filhos com idade e o tutor, muitas vezes tio ou avô.
1. No [Digitarq](https://digitarq.advct.arquivos.pt), busque `Inventário` e o nome do morto, ou o lugar e a freguesia.
2. Confira a sigla do tribunal no código. `JTJMNC`, por exemplo, é Monção, de 1811 a 1960.
3. Leia a descrição inteira.

Exemplo inventado: o inventário de Bento Jatobá, de 1842, lista a viúva Rita Curió, João, de 12 anos, Ana, de 8, e o tio Manuel como tutor. *Engana* porque a busca mistura concelhos e não respeita aspas. Testado em 29/12/2026, em inventários de Monção. Dica de [oprprfbio](https://github.com/oprprfbio), na issue [644](https://github.com/jotage0410/genealogia-brasil/issues/644).

**Veio gente de concelho demais? Ponha o código do tribunal na busca.** Serve quando o nome é comum e a lista não acaba.
1. Escreva o código e o nome juntos: `PT/ADVCT/JTJPTL João Jatobá`. `JTJPTL` é Ponte de Lima, `JTJVCT` é Viana do Castelo e `JTJMNC` é Monção. Outro concelho? Abra um inventário qualquer de lá e copie o começo do código.
2. Use a grafia de hoje: Inácia, Luís, Joaquim. O batismo pode dizer Ignacia ou Luiz.
3. Ainda vem muita gente? Limite os anos pelo endereço: `https://digitarq.arquivos.pt/api/docs/search?query=PT/ADVCT/JTJPTL João Jatobá&dateInitial=1850-01-01&dateFinal=1853-12-31&fromIndex=0`. Comece no ano da morte e vá até três anos depois.
4. Abra a ficha e compare a freguesia, o viúvo ou a viúva e, se houver, o dia da morte com o óbito da igreja. Ela pode dizer também se houve testamento.
5. Não tem foto? Peça ao arquivo o número de folhas e o orçamento, com o código completo do processo.

Exemplo inventado: João Jatobá morreu em 1850. Só o nome traz gente do distrito todo. Com o código e os anos, sobra o "Inventário de menores por óbito de João Jatobá", de 1850, casado com Rita Curió, na freguesia certa. *Engana* porque o sobrenome pode vir pela metade ou em outra ordem: tente mais de uma forma. Quem não deixou menor pode não ter processo com esse título, mas há também "Inventário de maiores". Testado em 30/12/2026, em Ponte de Lima: cinco processos de 1845 a 1856 achados assim, um deles com o dia da morte igual ao do óbito. Nenhum tinha foto, e as cópias ainda não vieram. Dica de [armand1m](https://github.com/armand1m).

### Portugal: o processo de padre de Braga, do índice à imagem
Serve para subir uma ou duas gerações quando o livro de batismos ou de casamentos da freguesia não está na internet. Quem queria ser padre passava por uma "inquirição de genere", que investigava os pais e os quatro avós. Um padre na família resolve os avós de todos os irmãos dele.

O índice está num site e a imagem está em outro. O que liga os dois é o **número do processo**.
1. No [Arquivo Distrital de Braga](https://pesquisa.adb.uminho.pt), grátis e sem login, busque sem acento o sobrenome e o concelho: `jatoba barcelos`. Procure as fichas "Inquirição de genere". O resumo costuma dar os pais, a freguesia e a data.
2. Anote o último número do código da ficha. Em `PT/UM-ADB/DIO/MAB/006/01234`, é o 1234. Nas fichas que abrimos, esse site não mostrava a imagem.
3. No FamilySearch, com login grátis, abra a coleção [Portugal, Braga, Processos de Habilitação Sacerdotal (Genere et Moribus), 1596-1911](https://www.familysearch.org/search/collection/2125025). Vá pela navegação das imagens: distrito, concelho e freguesia. Abra a **Pasta** com o mesmo número, que ali aparece sem os zeros da frente.
4. Leia primeiro a petição, na segunda ou terceira imagem, e depois a comissão, que traz os nomes dos pais e dos avós. As testemunhas confirmam e às vezes dizem o lugar da casa.

Exemplo inventado: a ficha diz "Inquirição de genere de Anselmo Jatobá, 1740, filho de Bento Jatobá e Rita Curió", com o número 01234. No FamilySearch, a "Pasta 1234, 1740" da freguesia dá os quatro avós. Eles são também os avós do irmão, Simão, que veio para o Brasil.

*Engana* de quatro jeitos. O sobrenome abreviado na petição ("Glz", "Frz", "Roiz") só se confirma na comissão ou nas testemunhas. O padre pode usar um sobrenome que não é o do pai nem o da mãe. Ter processo não quer dizer que ele se ordenou. E o processo prova os avós dele: que o seu antepassado era irmão, quem prova é outro papel. Testado em 30/12/2026, em duas freguesias do Minho, com cerca de vinte processos de 1689 a 1826: o número da ficha levou à pasta certa. Alguns foram lidos por dentro; na maioria, só a petição. Dica de [fornalhacriativa](https://github.com/fornalhacriativa).

### Portugal: o processo de padre copia assento de livro perdido
Serve para ler um batismo ou casamento cujo livro sumiu ou não tem imagem. A partir de meados de 1700, vários processos copiam os assentos dos pais e dos avós, com o número da folha e do livro.

1. No [texto completo do FamilySearch](https://www.familysearch.org/pt/search/full-text), com login grátis, busque a freguesia e um sobrenome, com `+` antes de cada palavra: `+Ipê +Jatobá`. Procure os resultados de "Processos de habilitação sacerdotal", de Braga. Não filtre por país: no nosso teste, deu erro.
2. Abra o processo e vá até o fim, onde costumam estar as cópias. Procure "revendo o livro".
3. Confira na imagem a data, os pais e as testemunhas.

Exemplo inventado: o livro de casamentos do Ipê não está na internet, mas o processo do padre Bento Curió copia o casamento dos avós dele, com as testemunhas.

*Engana* porque a transcrição troca nomes, e a cópia antiga também erra: numa delas, a data não batia com a do livro. O processo pode estar guardado sob outra freguesia do mesmo santo. Testado em 31/12/2026, numa freguesia do Minho, com um processo lido na imagem. Dica de [fornalhacriativa](https://github.com/fornalhacriativa).

### Portugal: só o nome dos pais, sem a freguesia, no texto completo
Serve quando o papel do Brasil dá os pais do emigrante, mas só diz "natural de Portugal". A busca lê os livros de batismo e os processos de padre que têm transcrição.

1. Copie do casamento, ou do nascimento de um filho, o nome completo do pai e da mãe do emigrante.
2. No [texto completo](https://www.familysearch.org/pt/search/full-text), com conta grátis, busque o mais raro dos dois, entre aspas e com `+`: `+"Curió Pitanga"`. Não ponha lugar.
3. Não veio? Tire o segundo nome de batismo e teste a grafia antiga, como Jozefa e Araujo.
4. Abra o resultado, ponha `?view=fullText` no fim do endereço e leia na página qual é a freguesia. O título do catálogo pode dizer outra.
5. Com a freguesia, busque os nomes dos pais e dos avós. Apareceu "Processos de habilitação sacerdotal"? Um tio ou irmão quis ser padre. [Folheie o processo inteiro](#portugal-o-processo-de-padre-copia-assento-de-livro-perdido).

Exemplo inventado: Bento Jatobá casa no Rio como filho de Antonio Jatobá e Maria Curió Pitanga. A busca traz o batismo dele no Minho. A dos avós traz o processo do tio, Anselmo, com o casamento dos avós copiado.

*Engana* porque o batismo quase nunca diz que a pessoa emigrou: o que liga os dois lados são os nomes completos dos pais e a idade, e com nomes comuns isso não basta. O mesmo nome passa de pai para neto. Nem todo livro tem transcrição, e a busca às vezes mostra zero ou erro: recarregue. Testado em 31/12/2026 com uma família do Minho: o nome da mãe levou ao batismo, lido na imagem, e o dos avós, a dois processos do século 19. Fora de Braga, não testamos. Dica de [ju-bi0207](https://github.com/ju-bi0207), na issue [1121](https://github.com/jotage0410/genealogia-brasil/issues/1121).

### Portugal: dois homens com o mesmo nome, separados pelo neto padre
Serve quando há dois homens com o mesmo nome no lugar, ou quando o óbito parece trocar o nome da mulher. O processo do neto traz os quatro avós e testemunhas da terra deles.

1. No óbito, veja se quem cumpre o testamento é um filho que mora em outra freguesia.
2. Procure o casamento desse filho na freguesia onde ele mora. O assento dá os pais dele.
3. No [Arquivo Distrital de Braga](https://pesquisa.adb.uminho.pt), busque o nome desse filho e o da mulher. Se tiveram filho padre, aparece o número do processo.
4. Chegue à imagem pelo passo a passo de [cima](#portugal-o-processo-de-padre-de-braga-do-índice-à-imagem). Leia os avós na petição e o que dizem as testemunhas.

Exemplo inventado: José Curió morre "viúvo de Ana Bicudo". O filho Bento, que morava em outra freguesia, casou lá como filho de José Curió e Ana Tico. O processo do neto confirma Ana Tico. O José que morreu não é o marido da Ana Bicudo que se procurava.

*Engana* porque o sobrenome da mulher mudava de um papel para outro. Não separe os dois só por isso: compare os filhos e as datas. Testado em 31/12/2026, num caso do Minho, com óbito, casamento e processo lidos na imagem. Dica de [fornalhacriativa](https://github.com/fornalhacriativa).

### Portugal: o registro brasileiro deu a invocação da igreja, não o nome da terra
Serve quando um casamento ou um óbito no Brasil diz de que freguesia o português veio, você procura esse
nome no mapa de Portugal e ele não existe, ou existe longe dali. Muitos registros brasileiros não escrevem
o topônimo: escrevem a **invocação** da igreja, o santo ou a Senhora a quem a paróquia é dedicada. "Nossa
Senhora da Penha de França", "Nossa Senhora dos Remédios", "Santo Antônio": isso é o nome da igreja, e a
terra tem outro.

Pior, a mesma invocação se repete em ilhas e províncias diferentes. Quem busca só pelo nome da igreja cai
na freguesia errada, às vezes a 1.500 km da certa, e perde semanas nos livros de outra gente.

1. No registro brasileiro, separe as duas coisas: o que é **invocação** ("Nossa Senhora de…", "São…",
   "Santa…", "Espírito Santo", "Divino…") e o que é **lugar** (a ilha, o concelho, a província, o bispado).
   O lugar é o que restringe; a invocação, sozinha, não.
2. Com a ilha ou a região em mãos, ache a freguesia pela invocação no
   [catálogo de paróquias da diocese](https://gcatholic.org/churches/local/angr0), que lista cada igreja com
   a terra onde fica. Serve qualquer diocese; essa é a de Angra, dos Açores. Ou busque a invocação com o nome
   da ilha, entre aspas, num buscador.
3. Confira pelo outro lado: a freguesia que você achou tem mesmo essa igreja como padroeira, e existia no
   ano do registro? Pergunte também se não há outra com a mesma invocação na mesma ilha.
4. Só então procure o batismo, com o nome da **terra**, nos livros daquele concelho.

**Exemplo inventado:** o casamento de Bento Jatobá em 1876, no Brasil, diz que ele foi batizado "na
freguesia de Nossa Senhora do Cedro, Ilha de São Jorge". Não há nenhuma terra chamada Cedro em São Jorge.
No catálogo da diocese, a igreja de Nossa Senhora do Cedro fica na freguesia da Ribeira Funda, concelho da
Calheta. É nos livros da Ribeira Funda que está o batismo, e não em nenhum lugar chamado Cedro.

**O que testei, em 31/12/2026:** um casamento de 1876 no interior do Rio de Janeiro diz que o noivo
português nasceu e foi batizado "na freguesia de Nossa Senhora da Penha de França, Ilha de São Miguel". Não
existe freguesia com esse nome em São Miguel. A igreja de Nossa Senhora da Penha de França da ilha fica na
freguesia da **Água Retorta**, concelho da **Povoação**, na ponta leste, e não em Ponta Delgada, que é onde
eu tinha começado a procurar, por ser a cidade grande da ilha. Conferi em duas fontes: o catálogo gcatholic,
que lista a igreja como paróquia da Água Retorta, e a descrição oficial da freguesia no
portal do governo dos Açores, que dá Nossa Senhora da Penha de França como padroeira. Não cheguei a abrir os livros de batismo da
freguesia.

**Quando engana:** a mesma invocação está em muitos lugares: Penha de França existe também em Lisboa, no
Posto Santo, na Terceira, e na Madeira. Sem a ilha ou o concelho, achar uma igreja com o nome certo não
prova nada. A invocação pode ter mudado, ou a igreja pode ter sido capela de outra freguesia no ano do
registro: veja [toponímia e desmembramentos](19-toponimia-e-desmembramentos.md). E o catálogo da diocese
mostra a paróquia de hoje, não a de 1850.

### Portugal: a freguesia certa pode estar no batismo do sobrinho
Serve quando os papéis da sua linha dizem só "do Porto", ou trazem um lugar que não existe. Cada padre escrevia a terra do avô português de um jeito.

1. Liste os irmãos do seu antepassado, filhos do mesmo português.
2. Leia os batismos dos filhos de **cada um**, nos anos em que o padre escrevia os quatro avós.
3. Ponha lado a lado como cada padre escreveu a terra do avô. Um dá só o nome da terra; outro dá o santo da igreja.
4. Procure a freguesia no [tombo.pt](https://tombo.pt), pelo santo e pelo nome.
5. Aldeia pequena? Folheie batismos, casamentos e óbitos juntos: costumam caber em poucas fotos.

Exemplo inventado: num batismo, o avô Gaspar Sabiá é "do Concelho de Pitangueira". No de uma sobrinha é "da freguesia de Santa Luzia do Cedro, Bispado do Porto". Essa existe, e o batismo dele está lá.

*Engana* porque "Arcebispado de Braga" não quer dizer distrito de Braga, e há freguesias de mesmo nome com santos diferentes. Testado em 01/01/2027, em livros do século 18 do Ceará: duas vezes a freguesia só saiu certa no batismo de um parente de lado.

### Portugal: achou o batismo do emigrado? Leia a morte da mãe antes de subir
Serve para saber se o menino de mesmo nome e data boa é mesmo quem veio para o Brasil.

1. No batismo, pegue o nome da mãe.
2. Procure o óbito dela nos 50 anos seguintes, na mesma freguesia.
3. Leia o testamento, mesmo o falado. Ele diz quem ficou de herdeiro, quem está solteiro e quem está ausente.
4. Compare com o que o seu antepassado fazia no Brasil naquele ano.
5. Só depois suba para os avós.

Exemplo inventado: Gaspar, batizado em 1702, parecia o avô que casou no Recife em 1731. Em 1745 a mãe morre na aldeia e deixa a casa ao "filho Gaspar, solteiro, que vive com ela". Não é ele.

*Engana* porque pode haver dois irmãos com o mesmo nome, quando o primeiro morreu menino. Testado em 01/01/2027, em um caso: o óbito da mãe derrubou três gerações que eu já tinha subido.

### Açores: a família já montada e o passaporte
Serve quando o papel do Brasil diz só a ilha, ou quando a foto do livro não abre.

**1. A família.** O [Repositório Genealógico Nacional](https://porgener.csarmento.uminho.pt/), da Universidade do Minho, juntou batismo, casamento e óbito de cada pessoa. Cobre só algumas regiões. Em 29/12/2026 achamos gente do Pico, do Faial, de São Jorge (Calheta e Velas) e de freguesias da Terceira, no concelho da Praia da Vitória, como Vila Nova. Em 27/12/2026 vieram também nomes de Guimarães, e nada em Angra e em Ponta Delgada (São Miguel).

**Tem também o Sul do Brasil.** Há batismos e casamentos do século 18 de **Rio Grande, Rio Pardo, Viamão e Desterro (Florianópolis)**, às vezes já ligados à família que ficou na ilha. Esses lugares aparecem na mesma lista do campo **Local**. Procure o casal aqui e lá: se Bento Jatobá casou em Rio Pardo, a ficha dele pode trazer os pais, da ilha. A cobertura é parcial: não achar ali não quer dizer que não exista. Dica de [henriquedpl](https://github.com/henriquedpl), no [PR 514](https://github.com/jotage0410/genealogia-brasil/pull/514).

1. Em **Nível**, toque em **Concelho**. O nível Distrito não terminou de carregar.
2. Em **Local**, escreva três letras e **toque no nome da lista**. A lista mostra também lugar sem nenhum dado: teste com um nome comum antes de acreditar no zero.
3. Em **Nome**, use `%` no lugar do que falta: `Bento%Jatobá%`. Ponha os anos, com folga.
4. Passe o mouse no desenho laranja para ver pai, mãe e datas. No verde, o casamento e os filhos.
5. Em **Filho**, dá para procurar o casal: nome `%Jatobá%`, filho `Bento%`.

Cinco cuidados:
- **Quem foi embora costuma ficar sem casamento e sem óbito.** É sinal, não prova.
- **A idade bateu? Veja se a criança não morreu.** Os pais costumavam dar o mesmo nome ao filho seguinte. Dois irmãos chamados Bento Jatobá é aviso.
- **Repita sem o ano.** Se o livro de batismos começa tarde, quem nasceu antes fica sem data e a busca por ano não pega. Os anos de cada livro estão no [tombo.pt](https://tombo.pt).
- **A lista de filhos pode estar incompleta.** O casal certo às vezes aparece sem o filho que você procura.
- **Nome curto trava.** Só `Ana%` ou `Francisco%` num lugar grande não respondeu. Ponha um sobrenome, o cônjuge ou o nome de um filho.

É transcrição de pesquisador, não a foto do livro. Com um candidato só pelo nome e pela época, o nível é **pista**. Leia depois a imagem do assento.

**2. O passaporte.** O [índice da São Jorge Genealogical Society](https://saojorgegenealogy.org/resources/passports/) tem 36.575 passaportes: Horta, 1836 a 1908, e Angra, 1832 a 1839 e 1860 a 1869. Traz idade, terra, destino e às vezes o navio. Alguns de Angra dão os pais. Procure um pedaço seguido do nome, como `Bento Jatobá`: ali o `%` deu zero até para nome que existe. Os primeiros costumam dizer só a ilha e "Brasil". Não achou? Pode ter saído antes, com outro nome ou sem passaporte.

Testado em 27/12/2026. No mesmo dia o site do governo dos Açores, onde ficam as fotos, barrou a nossa conexão, e os filmes de lá que tentamos no FamilySearch só abrem em centro parceiro. Se acontecer com você, não tente contornar: anote o livro e peça ao arquivo.

**Deu zero numa freguesia? Veja quanto dela já foi trabalhado.** O mapa da página inicial do [Repositório Genealógico Nacional](https://porgener.csarmento.uminho.pt/) mostra o número de registros de cada freguesia. Serve para separar "não está aqui" de "esta freguesia quase não foi feita".

1. No mapa, aproxime até a freguesia e leia o número.
2. Número alto? O zero vale um pouco mais. Busque de novo pelo casal: `Bento%Jatobá%` em **Nome** e `Rita%` no cônjuge.
3. Número baixo? O zero não diz nada. Volte ao livro de igreja.
4. Procure na ilha e também no Brasil. A mesma pessoa pode ter duas fichas, cada uma com filhos diferentes.

*Engana* porque uma ficha pode juntar dois homens de mesmo nome ou trazer data impossível. Compare com o papel do Brasil. Testado em 29/12/2026: Cedros, no Faial, tinha mais de 29 mil registros, e Santa Bárbara, na Terceira, 90. Mesmo assim, havia famílias de Santa Bárbara, por causa dos filhos batizados em Rio Grande. Dica de [bruschu](https://github.com/bruschu).

#### Candelária: há uma em São Miguel e outra no Pico
Serve para não abrir o livro da ilha errada quando o papel do Brasil diz só "Candelária, Açores".

| Freguesia | Ilha e concelho | O que a página dela conta |
|---|---|---|
| [Candelária](https://freguesiacandelaria.net/historia/) | São Miguel, Ponta Delgada | lugar povoado provavelmente antes de 1500 |
| [Candelária](https://www.jf-candelaria.pt/freguesia/historia) | Pico, Madalena | fundação em 1632 |

1. Procure no papel o nome do **concelho**. "Ponta Delgada" é São Miguel; "Madalena" é Pico.
2. Não diz? Abra os livros das duas e procure o casal, não só o nome da pessoa.
3. Copiou uma data da internet? Veja de que ilha é a página.

Exemplo inventado: o óbito de Rita Curió, no Brasil, diz "natural da Candelária, Açores". O batismo de uma Rita aparece no Pico. Antes de ligar, procure também em São Miguel, com os nomes dos pais.

*Engana* porque a busca na internet mistura as duas: a data de 1632, do Pico, aparece ao lado do nome da outra. Vale para qualquer freguesia de nome repetido. As duas páginas foram lidas em 30/12/2026. Dica de [rckmath](https://github.com/rckmath).

#### Candelária de São Miguel: as fichas de família da paróquia
Serve para subir várias gerações em uma noite, de 1900 até por volta de 1600. Alguém da paróquia leu os livros e fez um **boletim** para cada casal, numerado pela ordem do casamento. Ele traz os pais dos dois, com o número do boletim deles, as datas com a **folha** do livro e os filhos.

Abre de casa, com conta grátis, em `https://www.familysearch.org/pt/search/film/NUMERO`:

| Boletins | Filme | Imagem |
|---|---|---|
| 1 a 400 | 005231341 | número do boletim mais 11 |
| cerca de 400 em diante | 005231342 | número menos 397 |
| cerca de 800 em diante | 005231343 | número menos 799 |
| cerca de 1200 em diante | 005231344 | número menos 1197 |

1. Ache o boletim do casal. Não sabe o número? Comece pelo casamento, no índice: o jeito está logo abaixo.
2. O número ao lado do nome dos pais é o boletim deles. Abra e suba.
3. Nos quadrinhos estão dia, mês, ano e, embaixo, a folha. O de traço grosso é o óbito.
4. "Mosteiros", "Feteiras" ou "Relva" no lugar do número quer dizer que a pessoa veio de outra freguesia.
5. Com a folha na mão, abra o assento original. Casamentos de 1682 a 1773, filme 005228668: a imagem é a folha mais 3. Batismos de 1821 a 1851, filme 005228619: a folha mais 2.

Exemplo inventado: no boletim de Bento Jatobá, o pai traz ao lado o número 600. A conta dá a imagem 203 do filme 005231342, com os avós. O quadrinho diz folha 70: no livro de casamentos é a imagem 73, e ali o padre escreveu os nomes dos bisavós.

*Engana* porque é cópia feita depois, e não prova: leia o assento. Um dos boletins juntou dois casais de nome parecido; desconfie quando os filhos se espalham por mais de 25 anos. Os números 2, 4, 7 e 9 se confundem na letra: não deu no casal certo, tente o vizinho. Não achamos na internet os livros de casamento de 1773 a 1813: nesses anos, só o boletim. Testado em 01/01/2027, com mais de 40 boletins e 14 casamentos originais: os pais bateram em todos. Dica de [rckmath](https://github.com/rckmath).

#### Açores no FamilySearch: o livro de igreja que o catálogo não mostra
Serve quando o catálogo da freguesia só traz registro civil, ou quando a busca pelo número do filme dá zero.

**Ver os livros.**
1. Abra [Imagens](https://www.familysearch.org/pt/records/images/), escreva a freguesia e escolha a que tem o ano de criação ao lado.
2. Peça 100 linhas por página e procure o tipo e os anos na lista.
3. Abra o livro e vá pela data. Os mais antigos não têm índice.

**Achar os pais dos noivos sem abrir folha por folha.** Troque os nomes neste endereço: `https://www.familysearch.org/pt/search/record/results?count=100&q.surname=SOBRENOME&q.marriageLikePlace=FREGUESIA, Ponta Delgada, Açores&q.marriageLikeDate.from=1682&q.marriageLikeDate.to=1773&f.collectionId=4449047`. A lista já mostra pais e cônjuge.

Exemplo inventado: o catálogo de São Roque só tem cartório. Em Imagens há um livro de casamentos de 1622 em diante, e nele está o de Bento Jatobá. Na Candelária, a busca por "Jatobá" com o lugar traz Bento, filho de Gaspar Jatobá e Olívia Curió.

*Engana* de quatro jeitos:
- "Não foi possível mostrar os resultados" é erro do site, e não zero. Tente mais tarde.
- A freguesia pode ter nome antigo: São Roque foi "Rosto de Cão".
- O número do filme pode dar zero mesmo quando o livro tem índice. Procure pelo lugar.
- O índice é leitura de máquina. Num casamento, deu ao noivo o nome do padre e errou o ano. Abra a imagem.

Testado em 30/12/2026 e 01/01/2027. Em São Roque, o catálogo mostrava 2 itens e Imagens, 200 livros. Na Candelária, pelo filme 005228668 veio zero, e pelo lugar, 18 linhas. Abriram de casa, com conta. Dica de [rckmath](https://github.com/rckmath).

### Madeira: o livro de igreja com foto
Serve quando você sabe a **freguesia** da Madeira e quer ver o livro.

1. Abra o [Arquivo e Biblioteca da Madeira](https://arquivo-abm.madeira.gov.pt) e escreva a freguesia e o tipo de livro: `Estreito de Câmara de Lobos casamentos`.
2. **Não ponha o ano.** Essa busca deu 372 resultados. Com "1760" junto, deu zero. Use a barra de datas ao lado.
3. Marque **Com objetos digitais** para ver só o que tem foto.
4. Toque na foto da capa. O livro abre grátis e sem login. Folheie até a data.

Exemplo inventado: Bento Jatobá e Rita Curió casaram por volta de 1760. Procure um livro de casamentos da freguesia que inclua esse ano e leia os pais dos dois na foto.

*Engana* porque nem todo livro tem foto: naquela busca, 161 de 372. O site também aceita nome de pessoa, mas zero ali não quer dizer que ela não está no livro.

Dica de [gabriel-arnon](https://github.com/gabriel-arnon), na [issue 22](https://github.com/jotage0410/genealogia-brasil/issues/22). Testado em 27/12/2026: ele abriu um livro de 1760, e nós, um de 1905.

**Para conferir os casais de um ano inteiro**, abra a ficha do livro no Arquivo e Biblioteca da Madeira. Na árvore à esquerda, abaixo do ano, procure as linhas numeradas com os nomes dos noivos. Toque em `+` seguido de dois números para ver mais. Confira se a sequência vai do primeiro ao último assento. Conte só as linhas daquele livro, pois os anos vizinhos podem ficar abertos.

Em [Nós, Portugueses](https://nosportugueses.pt/pt/paroquiais/20/madeira), siga ilha, concelho, freguesia e **Casamentos**. A coluna **Assent.** ajuda a conferir a contagem. Se o número do livro levar a um índice exclusivo para sócios, procure o ícone na coluna **Digitarq**. Ele pode levar à imagem pública no arquivo regional.

Exemplo inventado. Há duas noivas chamadas Rita Curió. Abra a imagem de cada casamento e anote os pais. Se o nascimento de um filho trouxer os quatro avós e a data do casamento, confira qual casal reúne esses dados.

Testado em 27/12/2026 no Monte, Funchal. Os 12 livros de 1885 a 1896 somaram 253 títulos de casamentos. A contagem bateu com a coluna **Assent.** em cada ano. Conferimos duas imagens de casamento e uma de nascimento. O título pode abreviar um nome e omitir testemunhas. Conferir títulos não equivale a ler os manuscritos. Dica de [carloshbcabral](https://github.com/carloshbcabral), no [PR 58](https://github.com/jotage0410/genealogia-brasil/pull/58).

#### Funchal, Santa Maria Maior (Calhau): os livros de antes de 1803 se perderam
Serve quando o papel do Brasil diz que a pessoa era do **Calhau** ou de **Santa Maria Maior**, no Funchal, e o casamento ou batismo é antigo. No [Arquivo e Biblioteca da Madeira](https://arquivo-abm.madeira.gov.pt), os livros dessa paróquia começam em 1803. Notas do próprio catálogo dizem que registros anteriores se perderam no aluvião, a enchente, de 9 de outubro de 1803. Alguns batismos foram copiados depois, a pedido, no meio dos livros novos.

1. Busque os nomes do pai e da mãe, **sem ano**. A cópia aparece com a data em que foi feita, não com a do batismo. A data verdadeira fica em "Outras informações".
2. Busque também `registo perdeu-se aluvião outubro 1803`, que lista cópias já identificadas.
3. Achou uma? Abra a foto e leia as vizinhas: um mesmo pedido pode ter recuperado mais de um registro da família.
4. Procure no FamilySearch os batismos dos **netos** em outras freguesias da ilha. Eles podem trazer os quatro avós e de onde eram.

Exemplo inventado: Bento Jatobá e Rita Curió casaram no Calhau em 1700, e o livro sumiu. O batismo de um filho, copiado em 1816, dá o nome dos dois. O de uma neta, em outra freguesia, repete os avós e diz que eram do Funchal.

*Engana* porque só há cópia do que alguém pediu. Não achar não quer dizer que a pessoa não era dali. E cópia feita um século depois pode ter erro de leitura.

Testado em 29/12/2026: a busca do passo 2 deu 7 resultados. Cinco eram batismos, um era o livro de 1803 a 1806, com outras cópias descritas na ficha, e um era um processo sem relação. Abrimos a foto de uma cópia de 1816 e a de um batismo de neto com os avós paternos. Dica de [liviahpalma](https://github.com/liviahpalma), no [PR 605](https://github.com/jotage0410/genealogia-brasil/pull/605).

### Espanha: por onde começar
Serve quando você já sabe a **vila** de onde a pessoa saiu e procura os pais dela. Não sabe a vila? Volte aos papéis do Brasil.

1. **Nasceu de 1871 em diante? Registro civil.** Começou em 1º de janeiro de 1871, e cada município tem o seu. Peça a certidão *literal* de nascimento, que traz pais e avós. Ela é [grátis, segundo o Ministério da Justiça](https://www.mjusticia.gob.es/es/ciudadania/estado-civil/registro-civil): site que cobra é intermediário. Em vila pequena, quem atende é o *juzgado de paz*, que [desde 2025](https://www.boe.es/eli/es/rd/2025/06/24/530/con) passou a se chamar *Oficina de Justicia*. Papel antigo pode não sair pela internet: escreva para a vila. Na [página do pedido](https://sede.mjusticia.gob.es/es/tramites/certificado-nacimiento), a certidão eletrônica imediata só vale para quem nasceu de 1950 em diante. Antes disso ela vem pelo correio, e dá para pedir sem a senha *Cl@ve*, que é só de lá. O endereço, o telefone e o e-mail de cada registro civil estão no [diretório do Ministério](https://www.mjusticia.gob.es/BUSCADIR/ServletControlador). Lido em 30/12/2026.
2. **Nasceu antes? Igreja.** O livro pode estar na paróquia ou no arquivo da diocese. Pergunte aos dois onde está o livro daquele ano, e peça preço e prazo antes de mandar pesquisar.
3. **Arquivo municipal.** Procure o *padrón de habitantes*, que lista os moradores casa por casa, e os *expedientes de quintas*, o alistamento dos rapazes, com o nome dos pais. A lista do que cada arquivo guarda costuma estar em PDF no site da *diputación provincial*.
4. **FamilySearch.** Tem coleções por província, muitas só com imagem. Veja quais cidades entram antes de acreditar no zero: a [de Cádiz](https://www.familysearch.org/pt/search/collection/2015325) cita 14 lugares, não a província toda.
5. **[PARES](https://pares.cultura.gob.es)** reúne os arquivos do governo, inclusive o *Portal de Movimientos Migratorios Iberoamericanos*. No dia do teste ele não carregou para nós. Abra no navegador.

**Na Galícia, só sabe a aldeia?** No [Nomenclátor da Xunta](https://www.xunta.gal/nomenclator), digite pelo menos três letras em **Lugar**. Confira a paróquia (*Parroquia*) e o município (*Concello*). Se o nome se repetir, use a província e outras pistas da família para separar os lugares.

Exemplo inventado. O papel de Rita Curió diz só “Quenxe”. Na [planilha oficial](https://abertos.xunta.gal/catalogo/territorio-vivienda-transporte/-/dataset/0270/nomenclator-galicia), abra o CSV com ponto e vírgula como separador. Filtre **Nome Lugar NG2025** pelo valor exato Quenxe. Há duas linhas em A Coruña. Redonda (San Pedro) fica no município de Corcubión e Lemaio (Santa Mariña) em A Laracha. A província sozinha não resolve. Se o casamento de Rita indicar Corcubión, comece pelos batismos de San Pedro de Redonda. Se faltar essa pista, confira as duas paróquias.

O [CSV disponível em 27/12/2026](https://abertos.xunta.gal/catalogo/territorio-vivienda-transporte/-/dataset/0270/nomenclator-galicia/001/descarga-directa-ficheiro.csv) é gratuito, sem cadastro. A edição aprovada em 2026 conserva os cabeçalhos NG2003 e NG2025. Compare as grafias e confirme no livro a divisão paroquial da época. Dica de [carloshbcabral](https://github.com/carloshbcabral), no [PR 41](https://github.com/jotage0410/genealogia-brasil/pull/41).

Exemplo inventado: o casamento de Simão Curió, no Brasil, diz que ele nasceu em 1880 na Vila do Cedro, na Espanha. O pedido vai para o registro civil da vila, e a certidão deve dar os pais e os avós.

*Engana* o sobrenome. Lá a pessoa usa dois, o do pai e o da mãe, e no Brasil um deles costuma sumir ou inverter a ordem. Procure pelos dois, juntos e separados. Galícia, Andaluzia e Ilhas Canárias respondem por grande parte da imigração para o Brasil: nos papéis brasileiros, procure a *parroquia* e o *concello* ou *ayuntamiento* antes de escrever para a Espanha.

Dica de [gustafonciuu](https://github.com/gustafonciuu), na [issue 19](https://github.com/jotage0410/genealogia-brasil/issues/19). Em 27/12/2026 ele achou, para uma vila de Cádiz, o arquivo da diocese, o contato do registro civil e a lista do arquivo municipal. Nós conferimos o preço da certidão e a coleção de Cádiz. Ainda não sabemos quanto demora a resposta.

### Espanha: a lista de moradores diz de que vila a família veio
Serve quando você só sabe a cidade grande onde a família morava antes de embarcar.

1. Ache a família no *padrón municipal* da cidade onde ela **morava**.
2. Leia a coluna *Naturaleza*, dividida em *Pueblo* e *Provincia*. Ela diz de onde cada um **é**. Aspas nas linhas de baixo repetem a de cima.
3. Veja também *tiempo de residencia*: há quanto tempo estavam ali.
4. Com a vila, mude a busca de lugar: o batismo e o registro civil estão lá.

Exemplo inventado: os Curió aparecem numa cidade de minas, e a coluna diz que todos são da Vila do Cedro, em outra província. O batismo se procura na Vila do Cedro.

*Engana:* nem todo *padrón* tem essa coluna, ainda mais os antigos. As idades mudam de um ano para outro, então use a vila e não a idade. Testado em 29/12/2026, num *padrón* de 1900: deu a vila e a província das seis pessoas da casa. Dica de [benjenheiro](https://github.com/benjenheiro), na issue [395](https://github.com/jotage0410/genealogia-brasil/issues/395).

### Espanha: a diocese não está no FamilySearch
Há dioceses inteiras sem livros de igreja no FamilySearch. A de Zamora é uma: por local, o catálogo traz censos e o *Catastro de Ensenada*, mas nenhum "Church records". Mesmo assim, dá para achar gente da vila: muitos casaram em outra cidade cuja diocese foi indexada, como Valladolid, Segóvia ou Ávila, e o índice desses casamentos diz "natural de" a vila e traz os pais.

1. No [catálogo](https://www.familysearch.org/pt/search/catalog), busque por **local**: "Vila, Província, España", e depois só a província. Sem "Church records", não espere achar o batismo pelo nome.
2. Em [Registros históricos](https://www.familysearch.org/pt/search/), deixe o primeiro nome vazio, ponha só o sobrenome e, em **Qualquer lugar**, o nome da vila, marcado como **exato**.
3. Leia os resultados: vêm noivos e pais nascidos na vila e casados em outra diocese, e às vezes passaportes. Anote os do sobrenome da família como pista.
4. Teste as grafias do sobrenome, com e sem *s* no fim e com a primeira letra trocada. A que aparece ligada à vila mostra qual é a certa.
5. Para o batismo, escreva à diocese da vila e pergunte onde está o livro, o preço e o prazo. A de Zamora atende pelo [Obispado](https://www.diocesisdezamora.es/), que encaminha ao arquivo diocesano.

**Exemplo inventado:** a avó Rita Curió veio da "Vila do Cedro, Zamora". O catálogo não tem livros de Zamora. A busca "Curió" com o lugar "Vila do Cedro" exato traz um Bento Curió nascido lá em 1820, casado em Valladolid em 1848, filho de Simão Curió: pode ser tio dela.

**Quando engana:** o índice só traz o lugar quando o padre escreveu, e quem casou na própria vila não aparece. Nome igual não é a mesma pessoa. Testado em 28/12/2026, com uma vila de Zamora: vieram 10 registros de dois sobrenomes, de casamentos em Valladolid e de passaportes. Uma grafia deu zero e a outra deu 6, o que confirmou a leitura do sobrenome. Dica de [helommr](https://github.com/helommr), no [PR 165](https://github.com/jotage0410/genealogia-brasil/pull/165).

### Espanha: Granada, o registro da prefeitura de 1837 em diante, com os quatro avós
Serve para subir duas gerações com um papel só, numa época em que o livro da igreja não está na internet. A cidade de Granada fazia registro próprio de nascimentos, casamentos e óbitos antes do registro civil do país, que é de 1871.

1. Entre com a conta grátis na coleção [Espanha, Província de Granada, Registros Municipais, 1607-1955](https://www.familysearch.org/search/collection/2015356).
2. Busque pelos dois sobrenomes: o primeiro do pai e o primeiro da mãe. O da mãe é raro? A família costuma aparecer inteira. Não achou? Busque em toda a Espanha, e não só na cidade onde a pessoa morava.
3. Abra a imagem do nascimento. Ele diz os pais, o ofício do pai e os quatro avós, com o lugar de cada um.
4. Procure o casamento dos pais e o óbito dos avós com esses nomes. Os dois também dizem os pais de cada pessoa.

**Exemplo inventado:** Bento Silva Jequitibá morava em outra província. A busca "Silva Jequitibá" na Espanha toda mostra os irmãos dele em Granada, e o nascimento de um deles diz os avós.

**Quando engana:** nome e sobrenomes iguais em outra cidade é provável, não provado. Falta sempre um papel que ligue as duas. A idade dos óbitos erra por muitos anos. Testado em 30/12/2026: quatro atos dos anos 1840 e 1850 abriram de casa e foram lidos na imagem.

### Espanha: Granada, batismos do século 16 ao 18, com avós no índice
Serve para subir de cerca de 1780 até perto de 1600. A coleção "Batizados da Espanha, 1502-1940" tem igrejas da cidade de Granada, como Santos Justo y Pastor, San Matías, Santa María Magdalena e San Gil y Santa Ana. Muitos batismos de 1680 a 1735 dizem os quatro avós.

1. Abra a [busca de registros com o lugar já posto](https://www.familysearch.org/pt/search/record/results?q.anyPlace=Granada%2C%20Espanha), com a conta grátis.
2. Procure a **mãe**: o nome dela na pessoa e o primeiro nome do marido no cônjuge. Aparecem os batismos em que ela é a mãe.
3. Abra a ficha do batizado e clique em "Abrir todos". Os avós aparecem ali, e não na lista.
4. No quadro "Registros semelhantes", abra a versão da coleção "Espanha, Registros da Igreja Católica, 1307-2005". Ela pode trazer padrinhos, testemunhas e o dia do nascimento. Padrinho repetido ajuda a separar dois casais de mesmo nome.
5. Repita o passo 2 com os avós. Repare no nome da igreja: sobrenome raro numa igreja só costuma ser uma família só.
6. Os casamentos estão em duas coleções: "Casamentos da Espanha, 1565-1950", que às vezes diz os pais dos noivos, e "Arquivos católicos de investigação pré-casamento, 1556-1899", que só dá os noivos e o dia.

**Cada jeito de escrever é uma busca separada.** "do Ipê", "Ipê" e "Doipê" dão listas diferentes, e o índice perde letra. Troque também Z e S, B e V, com e sem H. Antes de anotar um zero, veja se um papel que você já conhece aparece naquela busca. Não apareceu? O zero não vale.

**Exemplo inventado:** Rita del Ipê, mulher de Bento, batiza um filho em 1740. Procure "del Ipê" na mesma igreja, uns 20 a 30 anos antes: o batismo dela diz os pais e os avós.

**Quando engana:** as imagens que tentamos só abrem num centro do FamilySearch, então tudo fica como índice, e não como prova. O mesmo batismo pode estar em duas coleções, lido de jeitos diferentes. Quase nenhum batismo de antes de 1650 diz os avós. Testado em 30/12/2026, com vários casais dos séculos 17 e 18.

### Espanha: povoados de Granada, busque pelo povoado e sem o ano
Serve para achar família de povoado, que some no meio de milhares de resultados da cidade de Granada. A coleção "Espanha, Registros da Igreja Católica, 1307-2005" tem batismos, casamentos e enterros desses povoados. Vimos Maracena, com batismos de cerca de 1600 a 1900.

1. Abra a [busca com o povoado já posto](https://www.familysearch.org/pt/search/record/results?q.anyPlace=Maracena%2C%20Granada%2C%20Espanha), com a conta grátis, e troque Maracena pelo seu. O povoado vem antes: "Maracena, Granada, Espanha", e não só "Granada, Espanha".
2. **Não ponha ano.** Quando o índice não entende o ano, escreve 1000 ou 1307, e o filtro de data esconde a ficha.
3. Ponha o sobrenome da pessoa e, no pai e na mãe, só o primeiro nome.
4. Ache o ano certo por outro caminho. O processo do mesmo casal, em "Arquivos católicos de investigação pré-casamento, 1556-1899", costuma trazer um dia pouco antes do casamento. Ou compare com as fichas vizinhas do mesmo livro, pelo número da imagem.

**Exemplo inventado:** o índice diz que Bento Jatobá casou com Rita Ipê em "14 de março de 1000". O processo do casal é de 12 de março de 1751. O dia e o mês combinam: o casamento é de 1751.

**Quando engana:** no fim da lista voltam nomes parecidos de outros lugares. Ano tirado do processo é provável, não provado: dois casais podem ter o mesmo nome. Em livro de antes de 1700 o índice lê os nomes muito errado, e só a imagem resolve. As que tentamos só abrem num centro do FamilySearch. Testado em 31/12/2026: com o povoado vieram 8 fichas de um casal; só com "Granada", milhares.

### Espanha: País Basco, subir pelos dois sobrenomes
Serve quando você já sabe que a pessoa nasceu no País Basco e quer os pais, os avós e os irmãos. O [índice dos livros de igreja](https://www.artxibo.euskadi.eus/webartxi00-container/es/ad53aArchivoHistoricoWar/sacramentales/maintSimple?locale=es) é grátis, sem conta, e traz os **dois** sobrenomes do pai e da mãe. O segundo sobrenome é o da avó, e vira a chave da busca seguinte.

1. Procure o batismo pelos dois sobrenomes da pessoa. Anote os dois do pai e os dois da mãe.
2. Procure agora pelos dois sobrenomes do pai. Vêm os irmãos dele e, às vezes, o batismo dele.
3. Repita com os dois sobrenomes do avô.
4. Teste as grafias: *b* e *v*, *r* e *rr*, *i* e *y*, com e sem *h*.
5. Veja também as abas de casamento e de óbito.
6. O índice acabou? Procure um processo de fidalguia (*expediente de hidalguía*). Nele a pessoa provava de quem descendia, e o papel pode trazer pais e avós. Para a Biscaia, comece pelo [Arquivo Foral](#espanha-biscaia-gente-comum-no-catálogo-do-arquivo-foral), que recebeu os papéis antigos de Gernika. Outros podem estar no Archivo Histórico Provincial de Bizkaia, em Bilbao.

**Exemplo inventado:** Bento Jatobá Curió, batizado em 1801, é filho de Simão Jatobá Sabiá. A busca "Jatobá" e "Sabiá" traz Simão, batizado em 1770, e três irmãos. Os pais de Simão dão os dois sobrenomes seguintes.

**Quando engana:** o índice não mostra a imagem, então o que sai dele é pista até ler o livro. Em algumas paróquias ele começa tarde: veja de que ano é o registro mais antigo antes de acreditar no zero. Na primeira busca pode aparecer um aviso laranja: clique de novo em **Buscar**. Testado em 31/12/2026, em uma família da Biscaia: três gerações pelo índice. O processo de fidalguia nós vimos só em resumo. Dica de [dantaspg](https://github.com/dantaspg).

### Espanha: Biscaia, gente comum no catálogo do Arquivo Foral
Serve para achar a pessoa fora da igreja: processos, escrituras, comércio, famílias e câmaras. O [catálogo do Archivo Histórico Foral de Bizkaia](https://apps.bizkaia.eus/ARIT/) é grátis, sem conta, e traz um resumo de cada documento. O resumo pode dizer os pais, a mulher, o ofício e onde a pessoa estava.

1. Escreva nome e sobrenome em **Texto** e clique em **Buscar**. Ele junta as palavras.
2. O resultado vem separado por seções. Abra uma de cada vez.
3. Anote a *signatura*: é o código para pedir a cópia ao arquivo.
4. O desenho de uma câmera mostra o que tem imagem.

**Exemplo inventado:** "Bento Jatobá" traz, na seção *Judicial*, a cobrança de uma dívida. O resumo dá o nome da mulher, Rita Curió, e diz que ele morava em outra vila.

**Quando engana:** sobrenome basco também é nome de bairro, e homônimo é comum. Só separa as pessoas o resumo que cita mulher, pais ou lugar. Testado em 31/12/2026: buscas por nome e sobrenome, com os resumos abertos em seis seções. A maioria dos documentos não tinha imagem. Dica de [dantaspg](https://github.com/dantaspg).

### Espanha: Ronda (Málaga), o índice de nascimentos com pai e mãe, de 1841 a 1871
Serve para achar os pais de quem nasceu em Ronda antes do registro civil, sem folhear o livro inteiro.

1. Entre com a conta grátis na [coleção de Málaga](https://www.familysearch.org/search/collection/2015362), peça para ver as imagens e escolha Ronda.
2. Abra o índice do ano provável. Existem os de 1841-44, 1851-53, 1853-56, 1855-58, 1861-63 e 1868-71.
3. A ordem é a letra do **primeiro nome** e, dentro dela, a dos registros. As colunas são criança, pai, mãe e número. Vá à letra e corra a coluna do pai.
4. Com o ano e o número, abra o livro de nascimentos da mesma época.

A mesma lista tem livros de nascimento de 1836 a 1878, índices de casamento de 1841-44 e 1850-62, listas de moradores de 1806 a 1877 e recrutamento de 1875 a 1899.

**Exemplo inventado:** Rita Jatobá Curió nasceu por volta de 1852. No índice de 1851-53, letra R, procure "Rita" com pai Jatobá e mãe Curió.

**Quando engana:** não vimos índice de 1845 a 1850, de 1859 e 1860 nem de 1864 a 1867. Alguns livros não têm transcrição, então a busca de texto dá zero mesmo quando a pessoa está lá. Testado em 30/12/2026: uma letra de três índices, lida na imagem, de casa.

### Espanha: Almuñécar (Granada), as listas de moradores que sobraram
Serve para saber se o sobrenome já estava na cidade antes de 1800. Os livros antigos da igreja se perderam na guerra civil, em 1936.

- **1752:** 642 moradores, com o ofício, nos anexos do livro [*Almuñécar ilustrada, 1752-1808*](https://www.comares.com/libro/almunecar-ilustrada-1752-1808_74485/).
- **1561 e 1587:** [este artigo](https://dialnet.unirioja.es/descarga/articulo/253367.pdf) diz onde estão. A de 1561 saiu num livro de M. Birriel, de 1989. A de 1587 está no Archivo General de Simancas.
- **1591 a 1806:** livros da câmara e cadastro, no [arquivo municipal](https://www.juntadeandalucia.es/cultura/archivos/DetalleFonColPdf?d=pdf&id=7114).

1. Descubra o ofício da família num papel do século 19.
2. Escreva à biblioteca ou ao arquivo da cidade, pelo [diretório da prefeitura](https://portaltransparencia.almunecar.es/directorio/), e peça que olhem o sobrenome nas listas.
3. Compare ofício e bairro, e procure o elo que falta em outro papel.

**Exemplo inventado:** os Jatobá eram ferreiros em 1850. Peça os ferreiros da lista de 1752.

**Quando engana:** sobrenome igual com cem anos de distância é pista, e não parentesco. Em 30/12/2026 lemos a ficha do livro, o artigo e o diretório. As listas em si não vimos.

### Espanha: subir pelo par de sobrenomes, com os irmãos
Serve quando o papel só dá os dois sobrenomes da pessoa, e não os pais.

1. A pessoa se chama Rita Jatobá Curió? O pai era um Jatobá, e a mãe, uma Curió.
2. No índice de casamentos da província, procure um Jatobá com uma Curió antes do nascimento dela. Comece pelo sobrenome mais raro e conte quantos casais servem. Granada tem [um índice de 1556 a 1899](https://www.familysearch.org/pt/search/collection/1865748), com noivos, data e lugar, sem os pais.
3. Procure os irmãos: gente com os mesmos dois sobrenomes, na mesma vila. No [texto completo](https://www.familysearch.org/pt/search/full-text), escreva `+Jatobá +Curió`, sem primeiro nome.
4. Leia os papéis militares dos irmãos. A *filiación* diz "hijo de... y de...", com o dia e o lugar do nascimento.
5. Procure um irmão que casou no fim do século 19 em "Casamentos da Espanha, 1565-1950". Alguns registros dessa época trazem os pais e os quatro avós de cada noivo.
6. Achou os pais pelo irmão? Peça a certidão literal de um filho da pessoa. Ela traz os avós e fecha a prova.

**Exemplo inventado:** o índice tem um só casal Jatobá e Curió, de 1820. Bento Jatobá Curió, da mesma vila, tem processo militar: "hijo de Simão y de Ana". Rita entra como filha **provável** de Simão e Ana, até chegar a certidão.

**Quando engana:** dois sobrenomes comuns dão muitos casais. O índice tem falhas, então "só um casal" não é prova. Primos também podem ter os mesmos dois sobrenomes. Testado em 30/12/2026, com uma vila de Granada: um processo militar deu os pais, e o casamento de um irmão deu os avós.

### Espanha: Granada, o livro de entradas do Real Hospicio, de 1754 a 1757
Serve para achar quem some dos livros da igreja na velhice. O Real Hospicio era a casa de assistência da cidade. Cada linha traz nome, lugar de nascimento, estado civil e idade, com gente da cidade e dos povoados em volta. Às vezes diz os pais, com quem a pessoa foi casada e o dia em que saiu ou morreu.

1. Com a conta grátis, procure o sobrenome dentro da pasta. Troque só a palavra do meio: `https://www.familysearch.org/pt/search/full-text/results?q.surname=SOBRENOME&q.groupName=005149878`.
2. Ou abra a [pasta em grade](https://www.familysearch.org/pt/search/film/005149878). As imagens 3 a 24 são um índice por letra, e os assentos começam na 25.
3. Olhe o sinal ao lado do número: a cruz aparece em quem morreu, e a bolinha em quem saiu.
4. Leia a linha inteira na imagem. A transcrição pode grudar a linha de baixo na da pessoa.
5. Com a idade e o povoado, procure o batismo.

**Exemplo inventado:** Bento Ipê, natural de um povoado perto de Granada, viúvo, entra com 80 anos em 1755. O batismo deve estar por volta de 1675, no livro daquele povoado.

**Quando engana:** o nome da mulher ou dos pais pode ficar em branco, e aí o nome sozinho não prova quem é. Idade de velho costuma ser arredondada. Sem sinal ao lado do número, o livro não conta o fim. Testado em 31/12/2026: a folha de rosto, o índice e uma página de assentos abriram de casa.

### Espanha: Granada, Málaga e Almería, o cadastro de 1750 a 1753 com a família e as idades
Serve para ver a casa inteira em 1752, mesmo quando os livros da igreja do povoado só abrem num centro do FamilySearch. É a cópia do *Catastro de Ensenada* guardada na *Real Chancillería* de Granada. O catálogo tem umas 280 fichas, uma por povoado do antigo reino de Granada, com o título "Censo, 1750-1753". Muitos povoados têm três partes: a lista das casas, com nome, ofício e idade; um índice; e uma folha por dono, com a casa, a terra e o gado.

1. No catálogo, procure o cadastro com o nome do povoado. Troque só a última palavra: `https://www.familysearch.org/pt/search/catalog/results?count=50&q.keywords=Catastro%20Ensenada%20POVOADO`. Anote o número do filme digital.
2. Abra o filme em grade: `https://www.familysearch.org/pt/search/film/NÚMERO`.
3. Um filme pode ter vários povoados. Procure as folhas de rosto com "Sección Catastro" e um número: ali começa outro volume.
4. Ache a lista das casas e leia do começo ao fim. Filho casado e avó viúva podem estar duas páginas adiante.
5. Depois vá ao índice. Ele segue o **primeiro nome** (Juan, Manuel), e não o sobrenome, e dá a folha de cada dono.
6. Confira a casa pelos nomes e idades dos filhos, contra o índice de batismos. A idade leva ao ano do batismo que falta.

**Exemplo inventado:** Bento Ipê, *jornalero*, 48 anos, aparece com a mulher e três filhos. No índice, três batismos do casal dão os mesmos nomes, nos anos certos. O batismo dele se procura por volta de 1704.

**Quando engana:** nem todo povoado tem a lista das casas. O filme de Santa Fe só traz donos, tabelas e gado. Quem não tinha casa nem terra fica fora do índice de donos, mas está na lista das casas. Idade de adulto é arredondada. O *j* no meio da palavra parece *s* ou *f*, e o 4 pode parecer 1: procure também o sobrenome com *x*. Não há busca por texto, é folhear. Testado em 31/12/2026 e 01/01/2027: os filmes de quatro povoados abriram de casa, com a conta grátis, e três tinham a lista das casas.

### Espanha: cidade de Granada, a lista de moradores de 1752 está com a data de 1771
O mesmo cadastro, na cópia da cidade, do *Archivo Municipal*. Os livros chamados *Personal de legos* trazem os moradores de cada paróquia, com ofício e idade. Servem para achar a família e os vizinhos numa cidade grande.

1. Abra a [ficha no catálogo](https://www.familysearch.org/pt/search/catalog/olib:1505698). A lista de moradores está nos filmes 005002236 a 005002242, em três tomos.
2. A segunda imagem de cada tomo diz que paróquias ele tem e a folha em que cada uma começa. O tomo 1 começa no filme [005002236](https://www.familysearch.org/pt/search/film/005002236), o 2 no [005002239](https://www.familysearch.org/pt/search/film/005002239) e o 3 no [005002241](https://www.familysearch.org/pt/search/film/005002241).
3. Descubra a paróquia pelo índice de batismos dos filhos.
4. Abra em grade e leia a paróquia inteira. Umas seguem a ordem das casas, outras a do primeiro nome do chefe.
5. Leia também as casas vizinhas. O casal só se formou depois de 1752? Procure cada um sozinho: ele na casa dos pais, ela também, ou com um marido anterior.

**Exemplo inventado:** o índice diz que Gaspar Jatobá batizou dois filhos na mesma paróquia, em 1740 e 1749. Na lista ele está lá, carpinteiro, com filhos de 12 e 3 anos.

**Quando engana:** o catálogo diz 1771, mas as idades só batem com os batismos se a lista for de 1752, mais ou menos. Vizinho com o mesmo sobrenome é pista, não parentesco. O sobrenome pode vir pela metade. Não há busca por texto. Testado em 31/12/2026 e 01/01/2027: os filmes dos três tomos abriram de casa, e lemos cinco paróquias inteiras.

### Espanha: provas de nobreza de outra família contam quem morava no povoado
Serve para achar gente comum, que não era nobre, em anos em que o livro da igreja não abre. Para dar um hábito de Santiago, Alcántara ou Calatrava, a ordem mandava gente ao povoado do candidato. Ela ouvia moradores, com a idade de cada um, e copiava listas antigas de imposto, com os nomes de quem mandava na câmara.

1. Na busca por texto do FamilySearch, junte o sobrenome e o povoado: `https://www.familysearch.org/pt/search/full-text/results?count=100&q.surname=SOBRENOME&q.text=%2BPOVOADO%20%2BSOBRENOME`.
2. Nos resultados, olhe os que dizem "Nobility Records", "Genealogies" ou "Order Of Chivalry".
3. Abra a folha e leia também as vizinhas. As testemunhas vêm numeradas, e as listas vêm depois delas.
4. Anote a idade da testemunha, se ela sabe assinar e o cargo de cada um em cada ano. Quem tinha 70 anos em 1720 nasceu por volta de 1650.

**Exemplo inventado:** Bento Ipê é a quarta testemunha no processo de um conde, em 1720. Diz que nasceu no povoado e tem 65 anos. O batismo deve estar por volta de 1655.

**Quando engana:** a nobreza é do candidato, não da testemunha. Cargo e sobrenome iguais não provam parentesco. As listas copiadas trazem só os cargos e a família do processo, e não todos os moradores. Testado em 31/12/2026, num processo de 1724 que copia listas de 1596 a 1716, lido na imagem.

### Espanha: a caderneta do emigrante, guardada em casa
A *Cartera de identidad del emigrante* era uma caderneta pequena da Dirección General de Emigración, que a família pode chamar de "passaporte do avô". Num papel só, ela dá as datas e as cidades para pedir as certidões na Espanha.

1. A família veio da Espanha nos anos 1920? Pergunte por "o passaporte" ou por "uma caderneta com foto".
2. Peça foto de **todas** as páginas, também das que parecem vazias ou só têm carimbo.
3. Procure, no começo, o retrato, a profissão, onde a pessoa morava, o dia e a cidade do nascimento e o primeiro nome dos pais. Mais para o fim podem vir a mulher, o dia e a cidade do casamento e os filhos, com cidade e data.
4. Com essas datas, peça a certidão literal ao registro civil de cada cidade.

**Exemplo inventado:** a caderneta de Bento Jatobá diz que ele casou na Vila do Ipê em 1910 e lista dois filhos, cada um nascido numa cidade.

**Quando engana:** dos pais só vem o primeiro nome, a profissão é a que a pessoa declarou, e pode haver emenda. Visto em 30/12/2026, em fotos de quatro páginas de uma caderneta dos anos 1920.

### Itália: descobrir o comune e usar o Portale Antenati
Quase nada anda na Itália sem o nome do **comune** (município) ou da **frazione** (distrito/aldeia). No Brasil, procure primeiro na matrícula da Hospedaria de São Paulo, no casamento religioso (onde o padre costumava escrever a diocese ou a terra), no óbito e na certidão de naturalização.

1. Abra o [Portale Antenati](https://antenati.cultura.gov.it) (grátis, sem login).
2. Tente primeiro **Cerca nei nomi** (busca por nome, cobre só os livros já indexados).
3. Deu zero? Use **Esplora gli archivi**, depois escolha o **Archivio di Stato** da província, abra o **comune** e escolha o tipo (*Nati*, *Matrimoni*, *Morti*) e o ano. Para o sul, veja também os sites dos arquivos de Estado de Salerno ([assa.cultura.gov.it](https://assa.cultura.gov.it/)), Cosenza ([PosterCosenza](https://postercosenza.cultura.gov.it/)) e Messina ([asmessina.cultura.gov.it](https://asmessina.cultura.gov.it/)), todos do Ministério da Cultura. Desses três, só vimos que abrem.
4. Quase todo livro anual italiano tem um **índice alfabético no começo ou no fim** (*indice annuale* ou *indice decennale*). Vá direto às últimas imagens do livro antes de folhear página por página.
5. **Anos cobertos:** no sul (Reino das Duas Sicílias) o registro civil começa por volta de **1809**; no país inteiro, em **1866**. No Vêneto e no Friuli, que entraram depois, em **1871**. No Trentino, que era da Áustria, só depois da Primeira Guerra. É o que dizem as [perguntas do próprio portal](https://antenati.cultura.gov.it/the-site/faq/?lang=en). No Piemonte e no Vale de Aosta há ato civil desde **1838**, guardado no comune: veja [a parte sobre 1838](#itália-no-piemonte-na-ligúria-e-na-sardenha-o-registro-civil-começa-em-1838-não-em-1866). Várias províncias têm ainda livros da época de Napoleão, de 1806 a 1815. Antes disso, procure os livros paroquiais na diocese ou no FamilySearch.
6. **Listas militares (*liste di leva* e *ruoli matricolari*):** os arquivos de Estado italianos guardam listas de alistamento de homens nascidos no século 19, com pais, data, profissão, altura e anotação de quem emigrou para o Brasil.

**Direto pelo endereço.** Já sabe o comune, o tipo e o ano? Escreva na barra do navegador, trocando o que está em maiúsculas:

`https://antenati.cultura.gov.it/search-registry/?localita=COMUNE&tipologia=Nati&anno=ANO`

Espaço no nome vira `%20`. No teste, com um livro só naquele ano, o site abriu direto nele. Deu moldura vermelha com erro? Abra o mesmo endereço de novo. Confira o ano na capa. Testamos com `Nati`; `Matrimoni` também funcionou, em 29/12/2026; `Morti` deve seguir a mesma regra.

**A página veio cinza, ou com "Si è verificato un errore"?** O livro continua lá:
1. Avance uma página por vez e anote o endereço de cada uma, sem esperar a imagem. Ele muda a cada página.
2. Abra cada endereço direto, um por vez, e espere uns 25 segundos.
3. O que falhou fica para o fim. Tente de novo.
4. Anote quais páginas ficaram sem ler. **Página que não abriu não é página sem o nome.**

**Continua cinza? Amplie na chegada.** O visor passa a pedir a imagem em pedaços de outro tamanho, e eles costumam vir quando a página inteira não vem.
1. Volte para a página anterior e avance uma.
2. Amplie na mesma hora, com o **+** ou com a roda do mouse em cima da imagem.
3. Espere uns 20 segundos. Para letra miúda, amplie mais um pouco e espere de novo.

Exemplo inventado: a página 4 do índice de Vila do Cedro abre cinza. Volte para a 3, avance e amplie logo: a letra J aparece, com Bento Jatobello. *Engana* porque às vezes um trecho continua cinza ou borrado: anote esse pedaço como não lido. Se aparecer o aviso de bloqueio, isto não serve: pare, como está abaixo. Testado em 30/12/2026, em índices de dez anos de cinco livros: resolveu na maioria das páginas. Dica de [fornalhacriativa](https://github.com/fornalhacriativa).

**"Sorry, you have been blocked"? Não abra a imagem fora do visor.** O visor do Antenati busca cada imagem num segundo endereço, que começa com `iiif-antenati.cultura.gov.it`. Se você copia esse endereço e abre numa aba nova, ou deixa um programa ou assistente baixar a imagem por ele, o site pode bloquear o navegador com a tela "Sorry, you have been blocked". Depois disso, as páginas novas param de carregar naquele navegador por um tempo.
1. Navegue só pelo visor: setas, **Galleria** e o endereço da página do livro (`antenati.cultura.gov.it/ark:/12657/...`).
2. Já foi bloqueado? Pare e não insista. Peça a outra pessoa que abra a mesma página no navegador dela, ou volte mais tarde.
3. Imagem borrada? Aproxime com a lupa **+** e espere uns 10 segundos: os pedaços nítidos chegam depois. Quem abre pode baixar a imagem pelo menu do visor ou tirar um print só do ato.

Exemplo inventado: um assistente abre direto o endereço `iiif-antenati...` da página 35 do livro de nascimentos de Vila do Cedro e recebe a tela de bloqueio. As páginas 36 a 55 não carregam mais para ele. Rita Curió abre o mesmo livro no navegador dela, vai pelo visor até o ato, aproxima e manda o print, que sai nítido.

*Engana:* o bloqueio não quer dizer que o livro sumiu nem que a página está vazia. Testado em 30/12/2026: o bloqueio veio depois de abrir um endereço de imagem fora do visor. Pelo visor, no navegador de quem pesquisava, o mesmo livro abriu, e o ato saiu legível depois de aproximar.

Exemplo inventado: Serafina Imbuia nasceu em 1871 na Vila do Cedro. O endereço com `localita=Vila%20do%20Cedro&tipologia=Nati&anno=1871` abre o livro do ano. A página 5 vem cinza no botão, e abre pelo endereço na segunda tentativa. O nome está na margem.

*Engana* quando o sobrenome veio aportuguesado (`Bianqui` para `Bianchi`, `Rosi` para `Rossi`) ou quando a família informou no Brasil o nome da província ou do porto de embarque (Gênova) no lugar do comune de nascimento.

Escrito por [brunomartinsmv](https://github.com/brunomartinsmv), no [PR 27](https://github.com/jotage0410/genealogia-brasil/pull/27). Em 27/12/2026 ele viu quais endereços abrem.

No mesmo dia testamos numa pesquisa de verdade, num comune pequeno do sul: nascimentos e casamentos de 1876 a 1909, achados livro por livro e lidos na imagem. Num livro de 29 páginas, abrimos 14 pelo endereço: 9 vieram na primeira vez, 3 na segunda e 2 não abriram. A busca por nome (*Cerca nei nomi*) foi testada depois: veja [a seção seguinte](#itália-a-busca-por-nome-do-antenati-e-o-comune-sem-livro). Dica de [rodrigoleonessa](https://github.com/rodrigoleonessa), no [PR 62](https://github.com/jotage0410/genealogia-brasil/pull/62).

**Índice de dez anos.** A busca por nome falhou, mas você sabe o comune? Em **Cerca nei registri**, escolha o município e não ponha o ano. Procure *Nati, indici decennali* ou *Matrimoni, indici decennali*. Ache a letra, anote o ano e o número do ato e vá ao livro daquele ano. Exemplo inventado: na letra J, "Jatobello, Bento, 1876, n. 40"; no livro de 1876, procure o ato 40. *Engana* porque o número da imagem não é o do ato, e nem todo comune tem esse índice. Testado em 29/12/2026, com índices de 1871 a 1881 no Vêneto e um nascimento conferido; o site deu erro 403 em parte das vezes. Dica de [lucianolbasso-svg](https://github.com/lucianolbasso-svg), na issue [213](https://github.com/jotage0410/genealogia-brasil/issues/213).

**O comune não aparece na lista?** Serve para achar os livros e procurar uma criança sem abrir todas as páginas.
1. A lista de [Esplora gli archivi](https://antenati.cultura.gov.it/esplora-gli-archivi/) é de arquivos, não de cidades. Clique no Archivio di Stato da província.
2. Clique em **Cerca nei registri**.
3. Na coluna da esquerda, em **Località**, clique em **Espandi**. Use o campo **Cerca** da janela: parte da lista fica fora da tela, à direita.
4. Clique no comune e depois em **Nati**, em **Tipologia**. Embaixo, escolha 100 resultados por página, para ver todos os anos.
5. Abra o ano. No alto do visor, clique no botão das visualizações e escolha **Galleria**. Procure perto da capa uma página em forma de tabela: é a *Tavola alfabetica annuale*, com a criança, os pais, o dia e a página do assento.

Exemplo inventado: em vez de ler 60 páginas atrás de Bento Jatobá, leia a tabela do ano. Ela diz os pais e a página dele.

*Engana* porque a tabela é só índice: confira o assento. Apesar do nome, em alguns anos ela segue a data, e não o alfabeto: leia até o fim. E a imagem dela pode vir cinza: abra de novo pelo endereço da página, como está acima. Testado em 29/12/2026, num comune do sul, em livros de 1832 a 1840: a tabela era sempre a terceira imagem. Lemos seis anos, dois deles só na segunda tentativa; nos outros três ela não abriu inteira. Dica de [leandrorsampaio](https://github.com/leandrorsampaio).

**O comune tem índice de dez anos? Veja antes de procurar.** Ele pode estar com mais de um nome, como `Indici decennali` ou `Matrimoni, indici decennali`: olhe também a lista de tipos no filtro do site. Abra `https://antenati.cultura.gov.it/search-registry/?localita=COMUNE&tipologia=Indici%20decennali`. Veio "Nessun risultato trovato"? Tire o `&tipologia=Indici%20decennali` e abra de novo. Se agora aparecem livros, falta só o índice de dez anos: vá ano a ano, com `&tipologia=Matrimoni&anno=ANO`, e leia o índice de cada livro. Se continua vazio, confira a grafia do comune.

Exemplo inventado: o casamento de Bento Curiolo, entre 1900 e 1909. Sem índice de dez anos, são dez livros, mas basta ler as últimas páginas de cada um.

*Engana* de quatro jeitos. Dentro da letra, os nomes podem seguir o número do ato, e não o alfabeto: leia a letra inteira. O sobrenome pode estar na letra de outra grafia, como Sciabica em C, de Chiabica. A imagem abre borrada e só depois fica nítida: espere antes de dizer que não dá para ler. E no fim do livro pode haver ato celebrado fora da Itália e copiado ali: leia o ato antes de dizer que casou no comune. Testado em 29/12/2026, num comune do sul com 107 livros de casamento e nenhum índice de dez anos: num livro de 170 imagens, o índice do ano começava na 166. Dica de [armand1m](https://github.com/armand1m).

### Itália: ir direto a uma página do Antenati, sem abrir a imagem solta
Serve quando você já sabe o número do ato e não quer passar o livro folha por folha. Serve também para não ser bloqueado: abrir o endereço da **imagem** sozinho é uma das coisas que disparam o bloqueio. Muitas consultas seguidas também [bloqueiam](03-familysearch-buscar.md#antes-os-termos-do-site), então vá sem pressa.

1. No [Portale Antenati](https://antenati.cultura.gov.it), abra o livro do comune e do ano. O endereço fica assim: `antenati.cultura.gov.it/ark:/12657/an_uaNNNN/CÓDIGO`. O último pedaço é o código da página.
2. Calcule a página. O número do ato fica na margem: num livro de 100 páginas com 160 atos, o 80 fica perto da página 50.
3. Vá até ela pela "Galleria" do visor. Prefere o endereço? A lista das páginas do livro está no manifesto, um endereço terminado em `/manifest` que aparece no código da página. Cada página tem ali o seu código: troque só o último pedaço do endereço do livro por ele.
4. O visor mostra "NN di TOTAL". Leia ali mesmo, com o zoom, e ande uma página para cada lado até achar o ato.

**Não abra `iiif-antenati.cultura.gov.it/...` numa aba.** É o endereço da imagem solta.

Exemplo inventado: Rita Curió nasceu em 1890, ato 60, e o livro tem 80 páginas e 160 atos. Você abre a página 29, vê o ato 58 na margem e avança uma.

*Engana* a imagem borrada, sem zoom: pode ser o bloqueio, e não a folha ruim. Apareceu "Sorry, you have been blocked"? **Pare e volte outro dia.** Não tente contornar. Não serve para baixar o livro inteiro. Testado em 30/12/2026, num livro de 1892 da província de Benevento: a troca do código abriu a página 43 de 99; a imagem aberta sozinha deu o bloqueio, e depois disso o visor só mostrou borrado. Dica de [brurissi](https://github.com/brurissi), na [issue 692](https://github.com/jotage0410/genealogia-brasil/issues/692).

### Itália: a vila saiu torta no índice? Compare com as aldeias do comune
O escrivão escreveu o lugar como ouviu, e quem fez o índice piorou. Serve quando outro papel da família já deu o comune.

1. Liste as aldeias (*frazioni*) do comune, na Wikipédia italiana ou no site dele, e o santo da igreja de cada uma.
2. Compare as consoantes do nome torto com as de cada aldeia. A vogal muda muito mais.
3. O índice traz nome de santo? Compare com o santo da igreja.
4. Confira o nome na imagem antes de pedir certidão à Itália.

Exemplo inventado: o índice diz "Sanpietro de Valdena". O comune tem a aldeia Valdine, e a igreja dela é San Pietro.

*Engana* porque muita aldeia tem igreja do mesmo santo: ele sozinho não basta. Sem o comune, o método não serve. Testado em 30/12/2026, nos casamentos de dois irmãos em São Paulo: os dois lugares tortos batiam com o comune da certidão italiana de outro irmão. Dica de [rafaelperoco](https://github.com/rafaelperoco), na issue [664](https://github.com/jotage0410/genealogia-brasil/issues/664).

### Itália: a busca por nome do Antenati, e o comune sem livro
Serve em duas horas: quando você tem um sobrenome pouco comum e não sabe o comune, e quando sabe o comune, mas o portal não mostra os livros dele.

**1. Procure o sobrenome no país todo.**
1. No [Portale Antenati](https://antenati.cultura.gov.it), abra **Cerca nei nomi** e escreva só o sobrenome, na grafia italiana. Deixe o lugar vazio.
2. Anote o comune e o ano de cada resultado. Muitos em dois ou três comuni vizinhos? Comece por eles.
3. Procure ali os pais e os irmãos de quem emigrou, e abra o livro para conferir.
4. Repita com outras grafias. A [regra de quem faz o índice](https://antenati.cultura.gov.it/wp-content/uploads/2024/07/Linee-guida-indicizzazione_20240709.pdf?lang=it) é copiar o nome como está no papel, com o erro junto. A mulher entra primeiro com o sobrenome de solteira.

O [mapa de sobrenomes](#itália-em-que-província-começar-pelo-mapa-de-sobrenomes) mostra as famílias de hoje. Esta busca mostra os registros da época.

**A conta já vem pronta.** No resultado, a coluna da esquerda tem o filtro **Località**, com o número de registros em cada comune. Dá para ir direto pelo endereço, trocando o sobrenome: `https://antenati.cultura.gov.it/search-nominative/?cognome=SOBRENOME`. Anote os primeiros comuni e a província de cada um. Repita com outro sobrenome raro da mesma família, como o da mãe, e veja onde as duas listas se encontram.

Exemplo inventado: "Curiolo" aparece em três províncias e "Imbuiari" em duas. Só Ferrara está nas duas listas. Comece por lá.

*Engana*, e muito, porque a lista mostra o que já foi indexado:
- **Compare com outro índice.** No FamilySearch, 198 de 199 registros de um sobrenome eram de uma província só. No Antenati, que cobre o país, outra província tinha peso parecido. O FamilySearch tinha muitos livros daquela diocese, e não a família inteira.
- **O sobrenome lido errado leva para a cidade errada.** Num caso nosso, um sobrenome mal lido no Brasil apontou para a Sicília. O casamento estava na Calábria. Resolveu buscar o noivo na grafia italiana, com letra dobrada, e o sobrenome certo da noiva.
- **Algum registro de parente já diz a cidade? Teste essa primeiro.** Naquele caso ela estava anotada e foi deixada de lado.

Testado em 29/12/2026, com dois sobrenomes no Antenati e no FamilySearch. Dica de [armand1m](https://github.com/armand1m).

**2. O zero não prova nada.** O próprio portal diz que [só a minoria dos livros](https://antenati.cultura.gov.it/the-site/instructions/?lang=en) está no índice de nomes. Veja se o comune tem livro daquele ano em **Esplora gli archivi**. Tem? Folheie.

**3. O comune não tem livro nenhum, ou faltam anos?**
1. Procure o casal nos comuni vizinhos. O casamento pode estar no da noiva.
2. Em **Esplora gli archivi**, veja se o Archivio di Stato diz guardar aqueles anos. Diz, e a foto não está no portal? Segundo as [perguntas do portal, em português](https://antenati.cultura.gov.it/wp-content/uploads/2024/08/FAQ_por-1.pdf), o livro deve estar sendo digitalizado: escreva ao arquivo.
3. O arquivo não guarda aqueles anos? As mesmas perguntas mandam escrever ao arquivo histórico do município.
4. O ano é recente? O portal [só publica](https://antenati.cultura.gov.it/the-site/instructions/?lang=en) nascimento com 100 anos ou mais, e casamento e óbito com 70 ou mais.

**4. No índice do fim do livro, procure o noivo.** Nos livros de casamento que abrimos, o índice do ano trazia um nome só por casamento, e parecia ser o do homem. Só sabe o nome da noiva? Leia os atos um por um.

Exemplo inventado: ninguém sabe de onde veio Bento Curiolo. A busca só por `Curiolo` traz dezenas de registros, quase todos em três comuni vizinhos. Num deles há um filho de Simone Curiolo e Rita Imbuia, os pais de Bento. O casamento dos dois não está ali, porque Rita era do comune ao lado. No índice de lá, ele aparece na letra C, de Curiolo, e não na I.

*Engana* de três jeitos. Os resultados se juntam onde o índice já foi feito, e não só onde a família morava. Sobrenome comum traz gente demais. E nome igual é pista: confira os pais na imagem.

Testado em 23/12/2026, no navegador, sem login. Um sobrenome raro trouxe 75 resultados, a maioria em três comuni do nordeste, e entre eles um filho já conhecido do casal procurado. Vimos esse só no índice. Num comune do norte, o nome deu zero, e o portal também não mostrou livro nenhum de lá. No comune vizinho havia casamentos de 1866 a 1868 e nada de 1869 a 1876; lemos os sete atos de um ano e o índice dos outros dois, e o casal não apareceu. As regras de publicação e a quem escrever, só lemos: não fizemos nenhum pedido. Dica de [guiqui-24](https://github.com/guiqui-24).

### Itália: o comune não tem livro no portal? Procure quem saiu de lá
Serve quando você sabe o comune, mas os livros dele não estão no [Portale Antenati](https://antenati.cultura.gov.it). Quem nasceu ali e casou ou morreu em outra cidade ficou no livro **dessa outra cidade**. O registro pode dizer onde a pessoa nasceu e quem eram os pais.

1. Abra `https://antenati.cultura.gov.it/search-nominative/?cognome=SOBRENOME&s_size=100`. O `s_size=100` mostra cem nomes por página.
2. À esquerda, veja em que cidades o sobrenome aparece. Comece pelas vizinhas e pela cidade grande mais próxima. Depois veja Roma, Milão, Turim e Gênova, para onde muita gente ia trabalhar.
3. Aperte a busca no próprio endereço, com `&nome=`, `&localita=` e `&anno=`. Exemplo: `?cognome=Curiolo&nome=Simone&localita=Torino&anno=1905&s_size=100`.
4. Abra primeiro os **óbitos** e os **casamentos**. Na imagem, procure *nato a* ou *nata in* (nascido em), *figlio di* (filho de) e *vedovo di* (viúvo de).
5. Achou alguém do comune? Anote os pais. São um casal que vivia lá quando essa pessoa nasceu, mesmo que você nunca veja o livro.
6. Guarde o endereço que começa com `ark:`. Ele é fixo. O da busca muda.

**Exemplo inventado:** os livros de Vila Tal não estão no portal. Simone Curiolo morreu em Turim, em 1905, com 60 anos. O óbito diz "nato a Vila Tal", filho de Bento e Rita Imbuia. Já se sabe que havia um casal Curiolo e Imbuia em Vila Tal por volta de 1845.

*Engana* de quatro jeitos:
- Sobrenome igual do mesmo lugar **não prova parentesco**. É pista, até um papel ligar as duas famílias.
- Quando só há um resultado, o site abre a ficha direto, e parece que a busca deu errado.
- O índice é incompleto. O pai muitas vezes aparece sem o nome do filho. Zero não prova nada.
- A idade no óbito é dita por outra pessoa, e pode errar alguns anos.

Testado em 30/12/2026, no navegador, sem conta. Os filtros no endereço funcionaram juntos. Um óbito em cidade grande, lido na imagem, deu a terra natal, num comune sem livros no portal, e os nomes dos pais. A ligação com a família procurada não ficou provada. Dica de [Avila237](https://github.com/Avila237).

### Itália: o livro existe no FamilySearch, mas a busca não mostra
Serve quando o nome dá zero e você não sabe em qual cidade vizinha procurar.

1. No [texto completo](https://www.familysearch.org/search/full-text), busque só `+Sobrenome +Comune`. Repita com cada cidade vizinha e compare quantas páginas vêm. Comece pela que tem mais.
2. Veja os anos dos livros que apareceram. Falta a sua época? Pode ser livro sem transcrição, e o zero não vale.
3. Abra a coleção do registro civil daquele tribunal e "Procurar todas as imagens". Escolha a província, o comune, *Nati* e os anos.
4. O índice costuma ficar no fim do ano, depois da Parte II. Ele dá o número do registro.

Exemplo inventado: "Curió" dá 700 páginas em Vila Tal e 12 na cidade ao lado, mas só de 1904 em diante. Rita nasceu em 1896. O volume "Nati 1866-1904" está lá, e no fim de 1896 há o índice com a letra C.

*Engana* porque um ano pode ter dois volumes, cada um com o seu índice, e há livro sem índice. A contagem mostra onde o sobrenome é comum, e não onde a pessoa nasceu. Testado em 29/12/2026, em três cidades da Calábria: os índices abriram; a pessoa procurada não estava neles. Dica de [yan-provenzano](https://github.com/yan-provenzano), na issue [457](https://github.com/jotage0410/genealogia-brasil/issues/457).

### Itália: o arquivo do comune, quando o Antenati não tem o livro
O [Portale Antenati](https://antenati.cultura.gov.it) mostra livros guardados nos arquivos de Estado. O comune tem os dele, e o arquivo histórico municipal pode guardar mais do que nascimentos: o cadastro de moradores e a lista de quem foi embora.

| Peça | Em italiano | O que pode trazer |
|---|---|---|
| Cadastro de moradores | *registro di popolazione*, *foglio di famiglia* | a casa inteira numa folha: pais, filhos, datas, mudanças |
| Saídas | *registro di emigrazione* | quem saiu, quando e para onde |
| Alistamento | *lista di leva* | o homem pelo ano de nascimento, com os pais |

1. Descubra onde está o arquivo histórico. Ele pode ficar na biblioteca da cidade, e não na prefeitura. Busque na internet `"archivio storico" comune di NOME`. Há portais por região, como os da [Emilia-Romagna](https://archivi.ibc.regione.emilia-romagna.it/) e da [Lombardia](https://www.lombardiabeniculturali.it/archivi/).
2. Na ficha do arquivo, procure *Stato civile*, *Anagrafe*, *Censimento* e *Leva*, com os anos. Veja se há *inventario*.
3. Escreva pedindo a família, e não só uma certidão: nomes, ano aproximado, nome dos pais e quando devem ter saído.
4. Peça em separado ao arquivo de Estado da província a *lista di leva*. Os *ruoli matricolari* (ficha de quem serviu) podem estar em outra província: leia o guia do arquivo. O de [Bolonha](https://archiviodistatobologna.it/wp-content/uploads/2024/05/GUIDA-RICERCHE-ANAGRAFICHE-E-MILITARI.pdf), por exemplo, guarda também os de um distrito vizinho, conta os anos pela **classe de nascimento** e limita os nomes por pedido.
5. Pegue o e-mail na página oficial de hoje. Endereço PEC é o correio certificado italiano, e a mensagem de um e-mail comum pode voltar: procure também o e-mail ordinário.

Exemplo inventado: Bento Curiolo nasceu em 1870 e o comune não tem livro no portal. No arquivo da cidade, a folha da família traz Bento, a mulher Rita e um filho de dois anos, com a nota "Brasile, 1896".

*Engana:* quem emigrou criança pode não estar no alistamento. O registro de saída pode faltar ou não dizer o país. E a ficha do arquivo diz que a série existe, não que a sua família está nela.

O que testamos, em 29/12/2026: lemos a ficha do arquivo de um comune do norte sem livros no Antenati, com registro civil e cadastro de moradores desde 1866 e alistamento desde 1843, e o guia de Bolonha. **Ainda não recebemos resposta de nenhum pedido.** Dica de [Avila237](https://github.com/Avila237).

### Itália: Garfagnana, os nascimentos de 1852 a 1865 em um PDF só
Serve quando o papel do Brasil diz só "Itália", "Toscana" ou "Lucca" e a pista aponta para a Garfagnana, os vales ao norte de Lucca. Um índice com o nome de cada criança diz o comune, sem abrir livro por livro. Esses registros ficam no arquivo de **Massa**, e não no de Lucca, embora hoje a região seja da província de Lucca.

1. Abra a página [Stato Civile](https://archiviodistatodimassa.cultura.gov.it/?page_id=490) do Archivio di Stato di Massa. É grátis e sem cadastro.
2. Baixe o [PDF dos nascimentos](https://archiviodistatodimassa.cultura.gov.it/wp-content/uploads/2022/09/Stato-Civile-Garfagnana-NATI-1852-65.pdf), de 314 páginas. Não abriu? Use a [cópia de 2024 no Wayback Machine](https://web.archive.org/web/20240517073653/https://archiviodistatodimassa.cultura.gov.it/wp-content/uploads/2022/09/Stato-Civile-Garfagnana-NATI-1852-65.pdf).
3. Procure o sobrenome com Ctrl+F, em todas as grafias. Cada linha traz comune, sobrenome, nomes, nome do pai, data e número do ato.
4. Não achou a pessoa? Procure os irmãos: o mesmo sobrenome com o mesmo pai já mostra o comune da família.
5. Anote ano, comune e número do ato e procure a imagem no [Portale Antenati](https://antenati.cultura.gov.it). O ato completo é que pode dizer a mãe.

Comuni no PDF: Castiglione, Fosciandora, Gallicano, Giuncugnano, Minucciano, Molazzana, Piazza al Serchio, Pieve Fosciana, San Romano, Sillano, Trassilico, Vagli Sotto e Vergemoli. A mesma página tem casamentos e óbitos, e arquivos separados de Castelnuovo e de Careggine.

**Exemplo inventado:** Bento Jatobini casou no Brasil como "natural da Itália", filho de Pietro. Ele não está no índice, mas há `JATOBINI | Maria Rosa | Pietro | 1856 | ato 12`. O comune dela é o primeiro lugar para procurar o dele.

**Quando engana:** o índice não diz a mãe nem a localidade dentro do comune, então pai de mesmo nome é pista, não prova. Faltam anos inteiros em alguns comuni: conte as linhas do ano antes de concluir que a pessoa não nasceu lá. Quem nasceu antes de 1852 só aparece no livro da igreja.

Testado em 30/12/2026: o PDF dos nascimentos foi pesquisado inteiro, voltou um irmão de quem se procurava, e vimos comune sem nenhuma linha em alguns anos. Os de casamentos e óbitos só foram vistos na lista. O endereço direto do PDF falhou nesse dia; por isso a cópia está no passo 2.

### Itália: em que província começar, pelo mapa de sobrenomes
Serve quando a família só lembra do sobrenome, e para comparar grafias. O [Cognomix](https://www.cognomix.it/mappe-dei-cognomi-italiani/ROSSI) mostra quantas famílias de cada sobrenome há **hoje** em cada região e província.

1. Abra `https://www.cognomix.it/mappe-dei-cognomi-italiani/SOBRENOME`, uma vez para cada grafia.
2. Clique na região para ver as províncias, ou ponha a região no fim do endereço: `.../SOBRENOME/VENETO`.
3. Anote os números e comece pela província mais forte.

Exemplo inventado: a família diz "Passarotti", e o mapa quase não mostra ninguém. "Passarotto" se concentra em uma província. Comece por ela.

*Engana* porque são famílias de hoje, não da época da viagem, e não prova parentesco. A página tem muito anúncio. Testado em 28/12/2026 com quatro grafias de um sobrenome: uma não existia, e duas apareciam em regiões bem diferentes. Dica de [rckmath](https://github.com/rckmath). O endereço veio deste [apanhado de Dan Munz](https://gist.github.com/danmunz/85b7725536aed8730d5b7f25018d78c2), que cita mattprusak/autoresearch-genealogy e ItIsCuthNotCup/genealogy-agent-skills.

### Itália: de que comune era o sobrenome, pelos mortos da guerra de 1915
Serve quando a família só sabe o sobrenome. O [Albo d'Oro](https://www.cadutigrandeguerra.it/CercaNome.aspx) lista os militares italianos mortos na Primeira Guerra Mundial, e cada ficha diz o nome do pai, o ano e o comune de nascimento. Um irmão ou primo que ficou na Itália pode mostrar a vila. Grátis, sem cadastro.

1. Escreva o sobrenome em "Cognome" e busque. Teste uma grafia de cada vez.
2. Conte os comuni que se repetem. Sobrenome raro costuma se juntar em poucas vilas.
3. Se souber o nome do avô que ficou na Itália, procure soldados com esse nome de pai: "di Andrea" quer dizer filho de Andrea.
4. Leve o comune e o ano para o [Portale Antenati](#itália-descobrir-o-comune-e-usar-o-portale-antenati) e procure a família lá.

Exemplo inventado: a família só sabe "Curiolo". A lista traz dois soldados Curiolo, os dois filhos de Pietro, do mesmo comune. É por ele que começo a procurar o nascimento de Bento Curiolo.

*Engana* porque só entram homens que morreram na guerra, quase todos nascidos bem depois de muita família ter vindo para o Brasil. É pista de lugar, e não prova parentesco. Compare com o [mapa de sobrenomes](#itália-em-que-província-começar-pelo-mapa-de-sobrenomes), que mostra as famílias de hoje. Busca de controle em 30/12/2026: "Brambilla", sobrenome comum em Milão, deu 284 nomes, e os comuni mais frequentes foram Milano (37), Bernareggio (16), Vimercate (13) e Caponago (11), todos daquela região. Dica de [israelkitz](https://github.com/israelkitz), na issue [891](https://github.com/jotage0410/genealogia-brasil/issues/891).

### Itália: registro civil de Pádua no FamilySearch, com imagem
Serve para subir gerações sem sair de casa. A coleção "Italia, Padova, Padova, Stato Civile (Tribunale), 1871-1929" tem nascimentos, casamentos e óbitos de comuni da província de Pádua. O óbito italiano diz os pais do morto: o de quem morreu velho leva a gente nascida no século 18.

1. Na [busca de registros](https://www.familysearch.org/pt/search/record/results), procure o óbito de cada avô no comune e nos vizinhos.
2. Clique na câmera e leia na imagem. O número do registro está na margem.
3. Repita com os pais que o óbito trouxe.
4. Busque também só pelos pais, com o sobrenome da mãe. Os óbitos dos irmãos confirmam o casal.

Exemplo inventado: o óbito de Bento Jatobá, em 1902, com 75 anos, diz "del fu Simone e della fu Rita Curió". O de Simone, em 1874, dá os bisavós. *Fu* quer dizer que a pessoa já tinha morrido.

*Engana* de dois jeitos:
- O título do livro pode ter outro ano ou tipo: um "Birth Records 1879" tinha óbitos de 1882.
- O índice pode juntar o nome de um registro com o sobrenome do registro ao lado, e criar uma pessoa que não existe. Leia a imagem antes de aceitar ou descartar.

Testado em 28/12/2026, com sete registros lidos na imagem, em livros de 1874 a 1907 de um comune. Na coleção de Verona (Archivio di Stato, 1630-1946), o índice apareceu, mas a imagem tinha cadeado. No mesmo dia o Portale Antenati respondeu "403 Forbidden" para nós: se acontecer com você, não tente contornar, abra depois no seu navegador. Dica de [rckmath](https://github.com/rckmath).

### Itália: o casamento diz quem ainda estava vivo
Serve quando você já achou o casamento dos imigrantes na Itália e quer subir mais. Ajuda onde o registro civil começou só em 1871, como no Vêneto.

1. No casamento, veja como vem o nome do pai e da mãe de cada noivo. *Vivente* está vivo. *Fu* antes do nome quer dizer que já tinha morrido.
2. Quem estava vivo morreu depois, então tem óbito no registro civil. Procure esse óbito na mesma vila e nas vizinhas. Ele traz os pais do morto, que são mais uma geração.
3. Abra também o livro de anexos do casamento, *Matrimoni, allegati*. Ali ficam a certidão de nascimento dos noivos, com o dia certo mesmo quando é de antes do registro civil, e o óbito dos pais que já tinham morrido.
4. Leia sempre na imagem. O índice troca nome e idade.

Exemplo inventado: Bento Jatobá e Rita Curió casaram em 1876. O papel diz que Simão, o pai dele, era vivo. O óbito de Simão, em 1901, dá os avós de Bento.

*Engana* a vila com muita gente de nome igual: só vale quando batem o cônjuge, a idade e a aldeia. Há livro com o aviso "Imagem com restrição", que só abre em [centro do FamilySearch](https://www.familysearch.org/pt/centers/locator).

Testado em 28/12/2026 no FamilySearch, com dois casais de duas províncias do Vêneto. Os casamentos, de 1874 e 1875, abriram na imagem, e os óbitos deram mais uma geração em cada um. Um livro de anexos de 1874 também abriu. Dica de [pedronalis](https://github.com/pedronalis), no [PR 175](https://github.com/jotage0410/genealogia-brasil/pull/175).

**Veio casado de pouco?** Na lista da Hospedaria, a mulher do filho pode estar anotada como nora do chefe da família. O casal pode ter casado pouco antes de embarcar. Procure no comune, nas semanas e nos meses antes da chegada: o casamento traz os pais dos dois. Exemplo inventado: a família de Bento Jatobá chega em julho, com a nora, e o casamento está no comune em junho. *Engana* porque eles podem ter casado anos antes. Testado em um caso só, com cerca de um mês entre o casamento e a chegada. Dica de [Takasss](https://github.com/Takasss), na issue [400](https://github.com/jotage0410/genealogia-brasil/issues/400).

### Itália, sul: a margem do nascimento conta o casamento
Serve quando você sabe o nome dos dois e mais ou menos quando nasceram, mas o livro de casamentos não aparece no Antenati, ou você não sabe o ano. O casamento pode estar anotado na margem do **nascimento** de cada um, décadas depois.

1. Abra o livro de nascimentos: `https://antenati.cultura.gov.it/search-registry/?localita=COMUNE&tipologia=Nati&anno=ANO`. Não sabe o ano certo? Tente os vizinhos.
2. Procure o índice nas últimas 10 a 30 imagens. Ele dá o número do ato. Não tem? Folheie.
3. Leia a margem inteira do ato, e também a página ao lado, porque o registro pode ocupar duas. Procure a palavra *matrimonio*. Pode haver a data, o nome do cônjuge e o do sogro.
4. Abra o nascimento do cônjuge e leia a margem dele.
5. Compare a data, os dois nomes e os pais. Uma margem cita a outra? São dois registros dizendo o mesmo casal.
6. Cada nascimento dá os pais. Recomece com eles.

Exemplo inventado: na margem do nascimento de Bento Jatobá, de 1848, está que ele casou em 1873 com Rita Curió, filha de Simão. O nascimento de Rita, de 1854, dá Simão como pai e traz o mesmo casamento.

*Engana* porque margem vazia não quer dizer solteiro, e a anotação pode não dizer onde foi. Nome igual é comum: confira o pai do cônjuge. Testado em 30/12/2026, com **um casal só**, num comune da Basilicata: as duas margens traziam o casamento, do começo dos anos 1870. Não sabemos se era costume em outras províncias. No mesmo comune havia índice no fim do livro em 1845, 1846, 1847, 1853, 1854 e 1855, e não achamos em 1819, 1840, 1841 e 1843. Dica de [helommr](https://github.com/helommr), na [issue 684](https://github.com/jotage0410/genealogia-brasil/issues/684).

### Itália, sul: os papéis do casamento trazem avós e bisavós
O livro *Matrimoni, processetti* guarda o que os noivos entregavam para casar, um maço por casal. Serve para quem já achou um casamento no sul e quer subir, até para antes de 1809, quando o registro civil começou ali.

1. Abra `https://antenati.cultura.gov.it/search-registry/?localita=COMUNE&tipologia=Matrimoni&anno=ANO`. O começo do livro costuma ter um índice, com os pais dos noivos. Anote o número do ato.
2. Volte à lista e abra *Matrimoni, processetti* do mesmo ano. Procure a capa com esse número.
3. Leia o maço inteiro. Pode haver o batismo dos dois, o óbito dos pais já mortos e, se o pai morreu, também o do avô.
4. Cada óbito diz os pais do morto. Procure o casamento deles e repita.

Exemplo inventado: Bento Jatobá casa com Rita Curió em 1850. No maço estão o óbito do pai, Gil, e o do avô, Simão. O de Simão diz quem eram os pais dele.

*Engana* porque a capa ora vem antes, ora depois dos papéis do casal: confira os nomes em cada folha. Nome igual é comum, e a idade erra. Testado em 30/12/2026, num comune do Molise, com três maços lidos na imagem, de 1817, 1825 e 1856. Dica de [teodorosobezak-netizen](https://github.com/teodorosobezak-netizen), na issue [655](https://github.com/jotage0410/genealogia-brasil/issues/655).

### Itália: o filho nasceu antes do casamento civil dos pais
Serve quando o nascimento não aparece com o sobrenome do pai. De 1866 em diante, a lei italiana só reconhecia o casamento civil. O filho de quem tinha casado só na igreja era registrado como ilegítimo, e isso muda o sobrenome a procurar.

1. **Veja se era comum na região.** O [relatório italiano de 1894](https://ebiblio.istat.it/digibib/Demografia/Movimentostatocivile/TO00191232Mov_stat_civ_1894.pdf) traz os nascidos ilegítimos por província (Tavola I). Naquele ano eram quase 7 em cada 100 no país, com números altos na Romanha, em Roma e em Perúgia e baixos na Lombardia. Para outro ano, troque o número no fim do endereço. Leia na imagem, porque o texto automático do PDF erra.
2. **Procure por mais de um sobrenome.** O registro só podia nomear o pai ou a mãe que se declarasse ([Código Civil de 1865](https://it.wikisource.org/wiki/Codice_civile_(1865)/Libro_I/Titolo_XII), art. 376):

| Quem se declarou | O que tentar primeiro |
|---|---|
| O pai, sozinho ou com a mãe | O sobrenome do pai |
| Só a mãe | O sobrenome da mãe |
| Nenhum dos dois (*genitori ignoti*) | O nome e a data, porque o sobrenome pode ser inventado |

3. **Leia a margem do nascimento.** O reconhecimento feito depois era anotado ali (art. 382).
4. **Peça o casamento em cópia integral** (*copia integrale*), não o extrato. Os pais podiam reconhecer o filho ao casar, e isso ficava escrito dentro do ato ([Regio Decreto 2602 de 1865, art. 100](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:regio.decreto:1865-11-15;2602~art100!vig=1900-01-01)). O extrato pode não contar.
5. **Peça também os atos transcritos no livro de nascimentos.** Ali entravam os reconhecimentos e as entregas a asilos ([art. 53](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:regio.decreto:1865-11-15;2602~art53!vig=1900-01-01)).
6. **Procure o batismo.** Se os pais já eram casados na igreja, o padre pode ter anotado os dois.

**Para ler a lei antiga** no Normattiva, junte `!vig=1900-01-01` ao fim do endereço do artigo, como acima. Sem isso, a página só diz que a norma foi revogada.

Exemplo inventado: Bento Jatobá e Rosa Curió casaram no civil em 1895, e a filha é de 1893. Procure a menina como Jatobá e como Curió, e peça a cópia integral do casamento.

*Engana* a idade: o filho pode ter nascido depois do casamento, então confira em mais de um papel. E extrato sem filhos não prova que não houve reconhecimento. Lido em 29/12/2026: os artigos e o relatório de 1894. **Ainda não achamos um nascimento por este caminho**, e o passo 6 é dedução. Dica de [Avila237](https://github.com/Avila237).

### Itália: o noivo era exposto, e a certidão do hospital está nos anexos do casamento
Serve quando o casamento civil italiano diz que o noivo ou a noiva é *figlio di ignoti*, *di genitori ignoti* ou *esposto*. Exposto é a criança deixada na roda de um hospital, o *Istituto* (ou *Ospizio*) *degli Esposti*, também chamado *brefotrofio*. O hospital dava à criança nome e sobrenome. Por isso não adianta procurar os pais pelo sobrenome: ele foi inventado. E a data de nascimento da árvore on-line costuma estar errada. É no sul, antes de 1866? Veja também [o registro da roda no maço](#itália-sul-antes-de-1866-o-registro-da-criança-da-roda-e-o-avô-no-casamento).

1. **Leia o casamento na imagem.** Procure *figlio di ignoti*, *genitori ignoti*, *padre ignoto e madre ignota* ou *esposto*. O índice quase nunca traz essas palavras.
2. **Abra o maço de anexos do mesmo casamento** (*Matrimoni, allegati*), do mesmo comune e do mesmo ano. A capa do maço traz o número do ato, os nomes dos noivos e quantos papéis há dentro (*Documenti inclusivi N.*). Leia todos. No FamilySearch, os anexos às vezes estão num filme separado do livro de casamentos. Procure no catálogo pelo comune: aparece como "*Comune*. Stato civile", e não na coleção que tem o índice.
3. **Ache a certidão do hospital.** Ela diz o número de matrícula e o ano de entrada da criança (*iscritto al N. 12 della matricola 1866*, por exemplo) e o dia do nascimento. Costuma vir *in carta libera*, sem selo, com o atestado de pobreza (*certificato di miserabilità*) do prefeito.
4. **Leia os pedidos de proclama** (*Richiesta di pubblicazioni di matrimonio*). O oficial mandava pregar os proclamas também nos comuni onde o noivo tinha morado antes (*ove lo sposo ebbe prima la sua residenza*). Para um exposto, essa outra vila costuma ser a da família de criação, a quem o hospital entregou o bebê.
5. **Peça a ficha da matrícula** ao *Archivio di Stato* da província ou ao arquivo do antigo hospital, com o número e o ano. A ficha pode dizer a ama ou família que criou a criança, a vila e o sinal deixado com o bebê (bilhete, medalha, pano).

**Exemplo inventado:** Bento Jatobá casa em 1890, e o ato diz *figlio di ignoti*. A árvore on-line dá nascimento em 1868. No maço de anexos, a certidão do hospital diz "*iscritto al N. 12 della matricola 1866, nacque da genitori ignoti il 5 aprile 1866*". O pedido de proclama vai também para a Vila do Cedro, onde Bento morou antes de casar. É ali que se procura a família que o criou.

**Quando engana:** o dia na certidão costuma vir escrito por extenso e apertado, e é difícil de ler. O sobrenome dado pelo hospital muda de grafia entre os papéis, ganhando ou perdendo letra dobrada. Nem todo *ignoti* é criança de hospital: o filho natural podia ser declarado pela parteira sem os pais (veja [o filho nasceu antes do casamento civil](#itália-o-filho-nasceu-antes-do-casamento-civil-dos-pais)). E a vila do pedido de proclama é residência anterior, que pode ser trabalho de adulto e não a casa de criação: confira nos livros dela.

Testado em 30/12/2026, num casamento de 1890 de um comune da província de Rovigo: o maço tinha nove papéis, lidos todos na imagem do FamilySearch, logado. Vieram a certidão do hospital da província, com matrícula, a certidão de batismo da noiva, os dois proclamas, as certidões de que ninguém se opôs e dois pedidos de proclama, um deles para uma vila que não aparecia em nenhum outro papel. O passo 5, o pedido ao arquivo, **não foi testado**.

### Itália, sul, antes de 1866: o registro da criança da roda e o avô no casamento
Completa os dois guias acima para o sul, no registro civil de antes da unificação. Ali o casamento diz "*padre incerto*" e "*madre incognita*", e o papel do maço pode ser o próprio registro da criança, e não a certidão do hospital.

1. Abra *Matrimoni, processetti* do ano do casamento e ache [o maço do casal](#itália-sul-os-papéis-do-casamento-trazem-avós-e-bisavós).
2. Procure a cópia do nascimento, feita na cidade do orfanato. Ela pode dizer o dia e a **hora** em que a criança foi posta na roda (*messo nella ruota*), como estava vestida, se tinha algum sinal no corpo e quem escolheu o nome.
3. Anote a cidade do orfanato. Costuma ser a capital da província, e não a vila onde a pessoa casou.
4. O pai de um dos noivos já tinha morrido? Leia o **verso** do casamento. O avô paterno (*avo paterno*) aparece de um jeito ou de outro: vivo, dando o consentimento, ou morto, com o óbito dele no maço.
5. Passe as testemunhas pela sua lista. Um parente do outro lado da família pode estar ali.

Exemplo inventado: Gil Curió casa em 1850, e o ato diz "*padre incerto*". No maço está a cópia do registro de 1822: posto na roda às oito da noite, sem nenhum sinal no corpo. A noiva, Rita Jatobá, é órfã de pai, e no verso quem consente é Simão Jatobá, o avô.

*Engana* de três jeitos. A data é a do dia da roda, e a criança podia ter nascido antes. O óbito da mesma pessoa pode dizer que ela nasceu na vila onde morreu. E o maço pode não ter tudo: em 1829, uma noiva jurou que não sabia onde os pais tinham morrido, e os óbitos não estavam lá. Testado em 31/12/2026, num comune da Calábria, com os casamentos e os maços de 1829, 1856 e 1858 lidos na imagem. No de 1856 estavam o registro da roda e os óbitos do pai e do avô da noiva. No de 1858, o avô estava vivo e consentiu. Dica de [rodrigoleonessa](https://github.com/rodrigoleonessa).

### Itália: Vicenza, quando só há índice decenal, *allegati* e listas militares
Serve quando o comune da província de Vicenza (Vêneto) não tem os livros principais de 1871 a 1900 no [Portale Antenati](https://antenati.cultura.gov.it). Em várias comunas desse fundo (*Archivio di Stato di Vicenza*, *Stato civile italiano*, a partir de setembro de 1871), estão publicados apenas os *indici decennali* (1871 a 1901), alguns anos soltos depois de 1900 e os volumes de anexos (*Nati, allegati*, *Matrimoni, allegati* e *Morti, allegati*).

1. Abra os **índices decenais** do comune e vá às páginas da letra inicial do sobrenome. Anote o ano e o número do ato. Se vier um `S.` depois do número, é *Supplemento* (*Parte II*), não o algarismo `5`.
2. Abra o volume de **anexos (`allegati`)** do mesmo ano:
   - Em `Morti, allegati` costumam estar os *Processi Verbali di Morte* (laudos impressos do médico e do oficial civil), que trazem pais (inclusive falecidos), marido ou mulher, idade, profissão e número da casa, suprindo o livro de óbitos ausente.
   - Em `Matrimoni, allegati`, a capa do fascículo traz o ano e o número exato do casamento civil para pedir a *copia integrale* ao *Comune*. Lá dentro também ficam certidões paroquiais de batismo de noivos nascidos antes de 1871 e atestados de pobreza. Repare se o formulário dos anos 1870 foi reaproveitado nos anos 1880 com a palavra *settanta* riscada à mão.
3. No portal gratuito [ARSAS](https://www.arsas.org/), cruze os nomes em três áreas:
   - `/leva`: listas de alistamento militar (*Leva*, 1873 a 1901, exceto 1876, mais resumos de 1866 e 1876), com busca inclusive pelo sobrenome da mãe no campo `MadreCognome`, ótimo para achar irmãos que ficaram na Itália e a profissão declarada;
   - `/cognomi`: distribuição de sobrenomes nos registros civis austríacos (1816 a 1871), útil para localizar comunas vizinhas com o mesmo sobrenome;
   - `/adviregistri`: catálogo de paróquias da Diocese de Vicenza já digitalizadas até 1929, com a data inicial de batismos, casamentos, óbitos e *Stati delle Anime*.

**Exemplo inventado:** Bento Jatobá morre em 1883, e o livro principal de óbitos não está no ar. O índice decenal aponta `1883 | 24`. No volume `Morti, allegati` de 1883, o *Processo Verbale di Morte N. 24* traz os dois pais de Bento e o nome da esposa. Na busca de `MadreCognome` no `/leva` do ARSAS aparecem dois filhos nascidos em 1889 e 1890, com profissão declarada.

**Quando engana:** o índice decenal traz apenas o nome do pai (`di ...`), sem a mãe. Nunca dê como provada a filiação materna ou o vínculo entre irmãos apenas pelo índice: abra o anexo antes. No `/leva`, a data de nascimento pode diferir em um ano da data do índice civil. O Antenati também devolve `403 Forbidden` depois de muitas páginas seguidas (pausa de alguns segundos e poucas páginas por vez no navegador ajudam). Em 29/12/2026, o espelho antigo `arsas.netsons.org/expoactes/` estava retornando erro 500; use `arsas.org`.

Testado em 29/12/2026, em 184 volumes de um comune de Vicenza no Antenati (índices decenais 1871 a 1901 e *allegati* de 1883 e 1884: achados um óbito completo, a capa do fascículo de casamento e a segunda publicação) e nas consultas `/leva`, `/ruoli98`, `/ruoli99`, `/cognomi` e `/adviregistri` do ARSAS. Dica de [joaoschlickmann](https://github.com/joaoschlickmann), no [PR 324](https://github.com/jotage0410/genealogia-brasil/pull/324).

### Itália: subir gerações pelo casamento, no texto completo do FamilySearch
Serve quando você já sabe o comune e o casal casou lá antes de vir. De um casamento dá para chegar aos avós e, às vezes, aos bisavós dos noivos.

1. No [texto completo](https://www.familysearch.org/pt/search/full-text), busque o casal com o nome do comune, na grafia italiana. No Brasil o sobrenome pode ter perdido letra dobrada ou trocado a vogal do fim.
2. Abra o casamento e os proclamas na imagem. Eles dizem os pais dos dois.
3. Busque o nascimento dos noivos **e dos irmãos**, agora pelos nomes dos pais. Nele o pai e a mãe podem vir com o nome do pai de cada um.
4. Leia as palavrinhas: *di Simone* é filho de Simone; *del fu Simone* é filho do falecido Simone.
5. Quem levou o bebê para registrar foi a avó? O papel pode dizer o nome dela, a idade e o pai dela.

Exemplo inventado: Bento Jatobá e Rita Curió casaram em 1890. O casamento diz que a mãe dela é Clara Sabiá. O nascimento de uma irmã de Rita, em 1865, diz "Clara Sabiá del fu Simone": está ali o avô de Rita.

*Engana* a idade, que muda vários anos de um papel para outro. Engana também o nome repetido: a criança nova podia receber o nome da irmã que morreu, então confira a data. E pode faltar o livro de um ano inteiro no filme.

Testado em 28/12/2026, num comune do sul, com livros da segunda metade do século 19, tudo lido na imagem. Dica de [gabriellorencetti](https://github.com/gabriellorencetti), no [PR 164](https://github.com/jotage0410/genealogia-brasil/pull/164).

### Itália: achar o comune pelo casal, no texto completo
Serve quando nenhum papel do Brasil diz a vila, mas algum diz os pais do imigrante. O casal que teve vários filhos aparece várias vezes no registro civil do mesmo comune.

1. Pegue no papel do Brasil o nome do pai e o sobrenome de solteira da mãe.
2. No [texto completo](https://www.familysearch.org/pt/search/full-text) do FamilySearch, busque os dois com `+`, na grafia italiana. **Não ponha lugar nem ano:** no teste, com esses filtros veio um zero falso.
3. Troque a grafia: *i* por *j*, uma letra por duas.
4. Veja em que vila o casal se repete. Abra na imagem os proclamas e os nascimentos dos filhos.
5. Falta um ano no livro? Olhe o rolo inteiro, porque o ano pode estar fora de ordem.

Exemplo inventado: o papel de São Paulo diz "filho de Bento Jatobá e Rita Curió". O casal aparece em três nascimentos da mesma vila. É por ela que se começa.

*Engana* porque nome comum junta famílias diferentes, e a transcrição erra sobrenome. Só aceite a vila quando o nascimento do próprio imigrante, ou de um irmão conhecido, bater na imagem.

Testado em 29/12/2026, nas coleções "Tribunale" da província de Agrigento, de 1866 a 1910: um casal foi achado assim, com dois papéis lidos na imagem, e um ano estava cerca de 160 imagens antes do lugar dele. Dica de [anagrecco](https://github.com/anagrecco), na issue [706](https://github.com/jotage0410/genealogia-brasil/issues/706).

**Também dá pela busca de registros, só com os pais.** Em Pesquisar > Registros, ponha o sobrenome, o primeiro nome do pai e o primeiro nome da mãe, e no lugar a região ("Calabria, Italia"). Não ponha o nome do imigrante. Vêm os casamentos e os óbitos dos irmãos que ficaram e, às vezes, um primeiro casamento do próprio imigrante, antes da viagem.

1. Leia o *nato in* do ato. A vila de nascimento pode não ser a do casamento, nem ficar na mesma província: a família pode ter mudado.
2. A vila pode ser uma aldeia de outro comune. No Antenati, procure o livro pelo nome da aldeia como está no ato, sem escolher o tipo: `search-registry/?localita=ALDEIA&anno=ANO`.
3. O índice do casamento dos pais, nas coleções "Archivio di Stato" de 1809 a 1865, diz os avós mesmo com a imagem fechada. A imagem costuma estar aberta no Antenati.

Exemplo inventado: o papel de Ribeirão Preto diz "filho de Bento Jatobá e Rita Curió", sem lugar. A busca por Jatobá, pai Bento, mãe Rita, traz o casamento de um irmão em 1875, numa vila do litoral: *nato in* uma aldeia da serra, em outra província. Traz também o próprio imigrante casando na mesma vila em 1889, cinco anos antes do casamento no Brasil.

*Engana* o homônimo: na mesma vila pode haver dois homens com o nome do pai procurado, então confira a mãe. O índice troca sobrenome de mãe; vale a imagem. E um primeiro casamento na Itália só é do imigrante se baterem os pais, a idade e o ofício.

Testado em 31/12/2026, na Calábria: dois casamentos de irmãos lidos na imagem numa coleção "Tribunale" da província de Cosenza deram a aldeia de nascimento, na província de Catanzaro; a busca pelo nome da aldeia no Antenati listou 60 livros. Não testei outras regiões. Dica de [Medawarjv](https://github.com/Medawarjv).

### Itália: achar a vila pelos sobrenomes dos compadres
Serve quando nenhum papel diz de onde a família veio. Muita gente da mesma vila vinha para o mesmo lugar e se chamava para padrinho. O [Italy Heritage](https://www.italyheritage.com/genealogy/surnames/regions/) lista os sobrenomes de cada município, com o número de assinantes da lista telefônica de meados dos anos 1990.

1. Anote os sobrenomes dos padrinhos, das testemunhas e dos noivos que a pessoa acompanhou nos primeiros anos no Brasil.
2. Escreva cada um como seria em italiano.
3. Abra a região, a província e as páginas dos municípios. Veja onde vários desses sobrenomes aparecem juntos e em número alto.
4. Procure a família no registro civil desse município e dos vizinhos.

Exemplo inventado: a família é Curió, e os compadres são Jatobá, Imbuia e Sabiá. Só uma vila tem os três, com dezenas de assinantes cada. Comece por ela.

*Engana* porque a lista é de um século depois, sobrenome comum está em toda parte e nem todo município tem página. **Dá direção, não prova.** Testado em 28/12/2026, com 93 páginas de duas províncias do sul: uma vila juntou quatro sobrenomes de compadres, mas a família procurada ainda não apareceu nela. Na nossa conferência, no mesmo dia, o site não respondeu: se acontecer com você, tente mais tarde. Dica de [gabriellorencetti](https://github.com/gabriellorencetti), no [PR 164](https://github.com/jotage0410/genealogia-brasil/pull/164).

### Itália: Sicília, o que abre e o que fecha
O mesmo registro civil siciliano está em dois lugares, e cada um fecha uma parte.

- **No FamilySearch**, as coleções "Tribunale" (de 1866 ou de 1900 em diante, conforme a província) abrem para quem está logado. Os filmes do "Archivio di Stato" (1820 a 1865, e em algumas províncias até 1899) e os "Matrimoni, allegati" vêm com "Imagem com restrição": só num [centro FamilySearch](https://www.familysearch.org/pt/centers/locator). O texto completo desses filmes também fica fechado.
- **O índice pode cobrir só a capital da província.** Vimos uma coleção "Stato Civile (Archivio di Stato) 1820–1865" de uma província siciliana em que só a cidade-sede estava indexada, e nenhuma outra comuna. Zero ali não testa nada: veja no catálogo que comunas o índice tem.
- **A saída é o [Portale Antenati](https://antenati.cultura.gov.it)**, com as mesmas imagens abertas. Use o endereço `search-registry/?localita=COMUNE&tipologia=Nati&anno=ANO` (veja acima). No visor, a "Galleria" pula de página, e o duplo clique amplia. O índice do ano fica nas últimas páginas do livro.
- **Igreja:** os livros da Arquidiocese de Siracusa (1768 a 1876) estão indexados no FamilySearch, e os batismos trazem o pai e a mãe.

**Exemplo inventado:** Serafina Imbuia nasceu em 1850 numa comuna siciliana. O índice da província dá zero, o filme do Archivio di Stato tem cadeado, e o livro de 1850 abre no Antenati, com o índice no fim.

**Quando engana:** o Antenati responde "403 Forbidden" depois de muitas páginas seguidas, ou quando é aberto por programa. Espere, volte mais tarde e abra poucas páginas por vez, no navegador. Testado em 12/2026. Dica de [helommr](https://github.com/helommr), no [PR 165](https://github.com/jotage0410/genealogia-brasil/pull/165).

### Itália: Veneza, o alistamento diz os pais e o dia
Serve quando os papéis do Brasil só dizem "Itália" ou "Veneza". O arquivo de Veneza tem um [índice do alistamento militar](https://leva.archiviodistatovenezia.it/ricerca/) da província, com os homens nascidos de 1851 a 1898. É grátis e sem conta, mas não mostra a foto do livro.

1. Em "Cognome / detto", escreva o sobrenome. Veio gente demais? Limite os anos em "Dall'anno" e "All'anno".
2. **Para achar irmãos**, deixe o nome vazio e preencha o nome do pai ("Nome padre / detto") e o sobrenome da mãe ("Cognome madre / detto").
3. Clique em "Cerca" e abra "Leggi tutto": vêm os pais, o dia e o comune de nascimento, onde morava e a profissão.
4. Não sabe a grafia? O traço baixo vale por letras que faltam: `jatob_`.

Exemplo inventado: Bento Jatobello chegou em 1888 com um tio e dois primos. Buscando pelo nome do tio como pai e pelo sobrenome da tia como mãe, vêm os dois primos, com as idades da lista do navio.

*Engana:* mulher não entra, o sobrenome da mãe muda de um irmão para outro, e quem tinha dois nomes pode estar só com o segundo. É transcrição: confirme no ato de nascimento. Testado em 29/12/2026: vieram irmãos e primos já conhecidos, e três idades bateram com uma lista da Hospedaria. Dica de [luis-braghin](https://github.com/luis-braghin), na issue [300](https://github.com/jotage0410/genealogia-brasil/issues/300).

**A ficha pode dizer que ele emigrou.** Em "Leggi tutto", procure *Segnalazione dell'emigrazione* (por exemplo, "Brasile") e o ano, nas notas. Quando aparece, separa a família que veio para cá dos homônimos. Dica de [Takasss](https://github.com/Takasss), na issue [466](https://github.com/jotage0410/genealogia-brasil/issues/466).

### Itália: Veneza no FamilySearch, os irmãos de quem nasceu antes de 1871
Serve quando o antepassado nasceu na província de Veneza antes do registro civil e você não sabe quem eram os irmãos dele. A coleção [Itália, Veneza, Venezia, Registro Civil (Tribunale), 1871-1930](https://www.familysearch.org/pt/search/collection/2043809) tem índice por nome. O irmão que morreu ou casou de 1871 em diante pode estar lá, e o papel dele costuma dizer os pais. A conta é grátis.

1. Abra a coleção. Escreva só o sobrenome em **Sobrenomes**. Em **Ano do nascimento (período)**, ponha de 1800 até 1870, e clique em **Pesquisar**.
2. Leia a lista pela linha **Pais**, e não pelo nome. Anote todos os que têm os mesmos pais.
3. Repita com cada grafia do sobrenome. Basta uma letra trocada para a pessoa não vir.
4. Abra a imagem de cada um, pelo ícone da câmera, antes de aceitar.
5. **O óbito é uma cópia?** Quem morria no hospital de outra cidade tinha o óbito feito lá e copiado depois no comune onde morava. Repita a busca **sem escolher a coleção**: o papel do hospital pode estar na província vizinha. Ele pode trazer a idade com meses e dias, e a conta para trás dá o nascimento.

Exemplo inventado: o óbito de Simão Jatobá, no comune dele, é cópia de um papel do hospital. Na busca sem coleção aparece o original, de 10/03/1879, que diz "61 anos, 2 meses e 5 dias". Ele nasceu por volta de 05/01/1818. Na lista do sobrenome, Rita Jatobá, morta em 1892, tem o mesmo pai e a mesma mãe: é irmã de Simão.

*Engana* o índice. No teste, ele pôs uma mulher como homem, tirou dez anos de uma idade e errou o ano de um óbito. Engana também o nome da mãe: se o pai e o sobrenome dela batem, mas o primeiro nome não, o irmão é provável, e não provado. Quem morreu antes de 1871 não aparece, então zero não quer dizer filho único.

Testado em 01/01/2027, logado, num comune da província, com três sobrenomes. Vieram oito irmãos e filhos, todos lidos na imagem: quatro eram desconhecidos, e quatro estavam na árvore sem prova. O óbito original de um hospital estava na coleção de Rovigo, com a idade em anos, meses e dias.

### Itália: o ano que falta no Trentino

Se o papel brasileiro diz “Áustria” e a aldeia fica no Trentino, consulte o [Nati in Trentino](https://www.natitrentino.mondotrentino.net/) (1815 a 1923). Antes de mudar a grafia do sobrenome, procure a paróquia em [I registri mancanti](https://www.natitrentino.mondotrentino.net/I-registri-parrocchiali/I-registri-mancanti). Leia *Anni mancanti* (anos que faltam). Em Campi di Riva faltam 1815 a 1823 e um ano isolado, 1844. Encontrar irmãos em 1843 e 1845 não resolve essa lacuna.

Na busca, leia os termos e, se concordar, marque *Accetto*. Preencha *Cognome* (sobrenome) e o intervalo em *Anno di nascita*. As [instruções](https://www.natitrentino.mondotrentino.net/Istruzioni-e-termini-d-uso) pedem apóstrofo no lugar do acento. Para separar homônimos, acrescente *Nome del padre* (nome do pai) ou *Cognome della madre* (sobrenome da mãe). Dica de [carloshbcabral](https://github.com/carloshbcabral), no [PR 354](https://github.com/jotage0410/genealogia-brasil/pull/354).

### Itália: Bolonha, todo batismo da cidade está na catedral
Serve quando o antepassado nasceu na cidade de Bolonha antes de 1866 e você quer subir para os pais e avós dele. Não é preciso saber a paróquia: a catedral de San Pietro foi a única pia batismal de Bolonha e arredores de 1459 a 1918, diz o [inventário dos livros](https://www.archivio-arcivescovile-bo.it/wp-content/uploads/Battistero-della-Cattedrale-di-Bologna-1.pdf) (PDF grátis, sem login). Os livros estão no [Archivio Generale Arcivescovile di Bologna](https://www.archivio-arcivescovile-bo.it/), fundo *Registri battesimali della Cattedrale*.

1. **Confira a certidão.** A certidão de batismo da catedral traz "vol. N, pag. N". Abra o inventário, procure o número do volume e veja o ano e os meses daquele livro. Tem de bater com a data do batismo.
2. **Faça a conta dos pais.** Eles nasceram uns 20 a 45 anos antes do filho. Se eram da cidade, o batismo deles está na mesma série.
3. **Conte com os índices.** De 1690 a 1854 há um índice por sobrenome para cada ano. De 1855 a 1894 os índices juntam vários anos sob o mesmo sobrenome (*indici complessivi*).
4. **Peça a busca.** Em 29/12/2026 não achamos foto desses livros na internet. Escreva ao arquivo pela página [Contatti](https://www.archivio-arcivescovile-bo.it/contatti/), com o nome, os pais e os anos prováveis. A sala de consulta abre às quintas e sextas.
5. **Registro civil da cidade:** só existe de 1806 a 1815 e de 1866 em diante. O Archivio di Stato di Bologna diz, no [guia de pesquisa](https://archiviodistatobologna.it/wp-content/uploads/2024/05/GUIDA-RICERCHE-ANAGRAFICHE-E-MILITARI.pdf), que esses anos (até 1899) estão no Portale Antenati e que ele não faz pesquisa genealógica por encomenda. Depois de 1899, é com o Comune.

Exemplo inventado: a certidão de Bento Jatobello diz "vol. 370 pag. 7v", batismo em janeiro de 1859. No inventário, o volume 370 é "1859/1, gennaio - giugno": bate. O pai, Pietro, teria nascido entre 1814 e 1839. O pedido ao arquivo é a busca de "Jatobello, Pietro" nos índices desses anos.

*Engana:* os pais podem ter nascido fora da cidade, e aí não estão nesses livros. Casamento e óbito não ficam na catedral, e sim na paróquia de cada um. Os *strazzetti* (rascunhos) têm outra numeração: o mesmo número cai em outro ano. O arquivo fecha no fim do ano (em 2026, de 19/12 a 13/01). Testado em 29/12/2026: o volume de uma certidão de 1859 bateu com o inventário. Não testamos o pedido por e-mail nem os índices. Dica de [leonardocapraranetwork](https://github.com/leonardocapraranetwork), no [PR 538](https://github.com/jotage0410/genealogia-brasil/pull/538).

### Itália: Verona antes de 1871, o batismo está na paróquia
Serve quando o antepassado nasceu na província de Verona antes de 1871, quando começa o registro civil no Vêneto. Para muitas vilas da Bassa Veronese, o catálogo do FamilySearch só tem registro civil e o [Portale Antenati](https://antenati.cultura.gov.it) não tem nada antes de 1871. O caminho é a igreja, pelo [Archivio Storico Diocesano di Verona](https://archiviostorico.chiesadiverona.it/).

1. **Veja se a diocese tem cópia.** Abra o PDF [registri canonici](https://archiviostorico.chiesadiverona.it/wp-content/uploads/sites/14/2018/07/registri_canonici.pdf) e procure a vila. Ele lista os anos de que o arquivo guarda cópia. Se aparecem só anos do século 20, os livros antigos continuam na paróquia.
2. **Descubra a paróquia certa.** O [annuario storico delle parrocchie](https://archiviostorico.chiesadiverona.it/wp-content/uploads/sites/14/2018/07/annuario_storico_parrocchie_2019-1.pdf) traz o padroeiro de cada paróquia e de que *pieve* (matriz) ela dependia. Aldeia pequena pode ter paróquia própria, subordinada à vila vizinha: procure as duas.
3. **Escreva.** Sem o e-mail da paróquia, escreva ao arquivo da diocese (o e-mail e o telefone ficam no rodapé do site). Peça que respondam ou repassem ao pároco. Mande o nome, os pais, a data aproximada e o casamento civil que você já leu, se houver. Pergunte o preço antes.
4. **Use o casamento civil como ponte.** O casamento de 1871 em diante diz a idade, a vila de nascimento e se os pais estavam vivos. Com isso, o ano do batismo fica estreito (veja [o casamento diz quem ainda estava vivo](#itália-o-casamento-diz-quem-ainda-estava-vivo)).

Exemplo inventado: Bento Jatobello casou em 1875 numa vila da Bassa Veronese, com 23 anos, filho do falecido Ottone. O PDF da diocese mostra cópias da vila só de 1924 a 1960. O pedido vai ao arquivo, com o batismo de Bento por volta de 1852 e o casamento religioso de 1875.

*Engana:* o PDF fala só das cópias guardadas na diocese, não de tudo o que a paróquia tem. Paróquias se juntaram, e o pároco de hoje pode cuidar de várias vilas. Testado em 30/12/2026: lemos os dois PDFs e achamos a vila e a aldeia procuradas. O e-mail ainda não teve resposta.

### Cabo Verde: o título do livro e as folhas que ele contém

Descobriu a ilha do Sal na habilitação de casamento no Brasil? Abra os [23 livros de Nossa Senhora das Dores](https://atom.arquivonacional.cv/registos-de-nascimentos), de 1839 a 1914. O endereço fala em nascimentos, mas a série é de batismos. Anote as duas datas separadamente quando aparecerem.

Compare *Data(s)* e *Âmbito e conteúdo*. No [primeiro livro](https://atom.arquivonacional.cv/assentos-de-batismos-da-freguesia-de-nossa-senhora-das-dores-ilha-do-sal-1-3), o título indica 1839 a 1848. A descrição menciona cinco folhas de 1839 a 1856. Para um batismo por volta de 1850, confira essas folhas antes de descartar o livro. O intervalo maior também não garante batismos de todos os anos. Visto em 29/12/2026: a série e a descrição do primeiro livro, sem buscar nome. Dica de [carloshbcabral](https://github.com/carloshbcabral), no [PR 354](https://github.com/jotage0410/genealogia-brasil/pull/354).

### Itália: no Piemonte, na Ligúria e na Sardenha o registro civil começa em 1838, não em 1866

**O que é.** A data de 1866 vale para a Itália unificada, mas não para todo mundo. Quem nasceu, casou ou morreu entre 1838 e 1865 no antigo **Reino da Sardenha** — Piemonte, Ligúria, ilha da Sardenha e Vale de Aosta — tem ato de **stato civile**, vinte e oito anos antes do prazo que o portal anuncia.

As Regias Patentes de 20 de junho de 1837 aprovaram o Regulamento dos registros de stato civile, em vigor com o Código Albertino em **1º de janeiro de 1838**. Quem escrevia continuava sendo o pároco, mas **em duas vias**: uma ficava na igreja e a outra ia para a administração civil. É por isso que hoje, como diz a [Superintendência de Arquivos do Piemonte e do Vale de Aosta](https://sab-piemonte.beniculturali.it/ricerche-on-line/ricerche-genealogiche), cada comune guarda também os registros paroquiais das suas paróquias no período de 1838 a 1865, como antecedentes dos registros italianos de 1866.

**Para que serve.** Evita mandar a pessoa para o arquivo diocesano, ou desistir do ramo, quando existe ato civil pedível por e-mail. E evita anotar um zero falso: esses anos quase nunca estão no Portale Antenati.

**Como fazer.**
1. Veja em que **Estado pré-unitário** ficava o comune **no ano que você procura**, não em que região ele fica hoje. A fronteira de hoje engana: boa parte da Itália mudou de província depois da unificação.
2. Era Reino da Sardenha, e o ano está entre **1838 e 1865**? Peça ao **arquivo histórico do comune**, pela PEC, o ato daquele ano. O endereço PEC de cada comune está no site dele e nos diretórios públicos de administrações municipais. PEC é um e-mail registrado, em geral pago. Não tem? Mande um e-mail comum ao comune e pergunte se aceitam.
3. O comune não responde, ou diz que não tem? Peça ao **Archivio di Stato** da província. Vários guardam a série de 1838 a 1900 dos comuni pequenos do território.
4. **Não conclua pelo Portale Antenati.** Nesses arquivos o portal costuma publicar só a janela napoleônica (os departamentos franceses, de 1805 a 1814). O período de 1838 em diante fica de fora, e o zero do portal não é zero.
5. Anterior a 1838: aí sim é livro de paróquia, no arquivo histórico diocesano.

**Exemplo inventado.** Bento Jatobello nasceu em 1859 num comune pequeno da província de Novara. A busca por nome no Antenati dá zero, e a ficha do arquivo no portal só anuncia 1805 a 1814. Como aquele comune era do Reino da Sardenha em 1859, o ato civil de nascimento existe no registro de 1838 a 1865 guardado no arquivo do próprio comune: um pedido pela PEC traz a cópia integral, com os nomes dos pais.

**O que testei.** Li a página de pesquisas genealógicas da Superintendência de Arquivos do Piemonte, que descreve a dupla via de 1838 a 1865 e diz que o comune guarda uma delas; e uma ficha de arquivo de Estado do Piemonte que lista a série de stato civile de comuni da província em **1806–1814 e 1838–1900**, enquanto a página do mesmo arquivo no Antenati anuncia apenas **1805–1814**. Em 30/12/2026. **Não testei o pedido pela PEC**, nem li um ato de 1838 a 1865 na imagem. A página da Superintendência fala do Piemonte e do Vale de Aosta. A Ligúria e a ilha da Sardenha eram do mesmo reino, mas a regra lá não foi conferida: pergunte ao comune.

**Quando engana.** O Vêneto, o Friuli e o Trentino **não** eram Reino da Sardenha: para eles a regra antiga continua valendo. A Lombardia só passou para a Sardenha em 1859, tarde demais para a série. E a dupla via de 1838 a 1865 tem o formato do livro de igreja, não o do registro civil de 1866: procure **por paróquia dentro do comune**, não por "nascimentos" do município inteiro. O comune também pode ter perdido a cópia dele, sem que isso signifique que a da igreja se perdeu.

### Itália: Lombardia, onde está o registro antes de 1866
Na Lombardia, o registro civil italiano começa em 1º de janeiro de 1866. Antes disso, o registro passou por duas fases:

- **1806 a 1815, estado civil napoleônico.** O comune registrava nascimentos, casamentos e óbitos.
- **1816 a 1865, domínio austríaco.** Os párocos voltaram a registrar, com função de oficial do registro civil. Para esses cinquenta anos, o livro da paróquia é a fonte principal.

Quem procura no Antenati um nascimento lombardo de 1830 e não acha nada pode estar olhando o livro errado: o registro daquele ano está na paróquia.

1. Descubra a paróquia do comune. A [wiki do FamilySearch sobre as paróquias da Diocese de Bergamo](https://www.familysearch.org/en/wiki/Diocese_of_Bergamo,_Italy:_Parish_Records) traz uma tabela com os livros de cada paróquia e os anos guardados.
2. No FamilySearch, procure no catálogo pelo lugar, no formato "Italy, Bergamo, NOME DO COMUNE", e veja se há livros de igreja (*registri parrocchiali*, *church records*).
3. Veja também se o Antenati tem, para o comune, livros do estado civil napoleônico.

**Exemplo inventado:** Bento Jatobá nasceu por volta de 1832 num comune da província de Bergamo. O Antenati só mostra os livros do comune a partir de 1866. O batismo dele está no livro da paróquia, que cobre desde o século 17.

**Quando engana:** há exceções dentro da própria Lombardia. Na província de Mântua, não conte com 1866: a página citada abaixo diz 1º de setembro de 1866, mas no Antenati os livros italianos de Sermide, Felonica, Revere, Pieve di Coriano e Villa Poma só aparecem de **1871** em diante, como no Vêneto. Antes disso há o estado civil napoleônico, até 1815, e a paróquia. Visto em 29 e 30/12/2026, na lista de registros do portal; os outros comuni da província não foram vistos. Na Lomellina e no Oltrepò Pavese, o registro civil do Reino da Sardenha já valia desde 1838. As datas acima vêm da página [Registros civis na Lombardia](https://www.radici-genealogia.com/en/articoli/articoli_lombardia.html), de um serviço particular de pesquisa, lida em 29/12/2026. **Não testado:** só li a página citada, não testei os livros paroquiais de Bergamo nem o estado civil napoleônico.

### Itália: Vittorio Veneto (Treviso), a lista de óbitos de 1882 a 1911, com o pai de cada morto
Serve para achar o pai de quem ficou na Itália, sem saber o ano da morte. O índice de dez anos do cartório está no FamilySearch: uma lista em ordem alfabética para 1882-1891, outra para 1892-1901 e outra para 1902-1911.

1. Entre com a conta grátis e abra o [filme 005422466](https://www.familysearch.org/search/film/005422466), de 351 imagens.
2. Escolha a década. De 1892 a 1901, a imagem é o número da página mais 111.
3. Leia o nome inteiro. "di" antes do nome do pai quer dizer pai vivo. "fu" quer dizer pai já morto. "mar." e "ved." querem dizer casada e viúva, e trazem o marido.
4. Copie o ano e o número e procure o livro *Morti* daquele ano. O registro inteiro costuma dizer também a mãe.

**Exemplo inventado:** "Jatobá Rita fu Bento ved. Curió, 1895, 40" é Rita, filha do falecido Bento Jatobá e viúva de um Curió. O registro é o 40 de 1895.

**Quando engana:** a lista não diz a mãe nem a idade, e há muitos nomes iguais. Só entra quem morreu em Vittorio: as cidades vizinhas têm livros próprios. Testado em 30/12/2026: folhas de várias letras, lidas na imagem, de casa.

### Itália: Treviso, o registro militar de quem nasceu na província
Serve quando a família lembra que o avô "lutou na guerra", ou só sabe a província, e não o comune. O [Archivio di Stato di Treviso](https://archiviodistatoditreviso.cultura.gov.it/ricerche-anagrafiche/) guarda os *ruoli matricolari* do distrito militar, de homens nascidos de 1874 a 1945, com índice alfabético; as *liste di leva* dos nascidos de 1902 a 1907 e de 1911 a 1949; e os que faltaram à convocação, nascidos de 1855 a 1873.

1. Tenha o ano de nascimento, mesmo aproximado, e o nome do pai, que é obrigatório. A busca cobre até três anos.
2. Leia [como pedir por carta ou e-mail](https://archiviodistatoditreviso.cultura.gov.it/ricerche-per-corrispondenza/) e baixe o formulário "ricerca anagrafico-militare" na página de [formulários](https://archiviodistatoditreviso.cultura.gov.it/modulistica/).
3. A própria pessoa manda, com a cópia do documento de identidade. É um formulário por e-mail.
4. O arquivo responde com o preço em até 10 dias úteis. Só se paga depois de aceitar.

**Exemplo inventado:** Bento Jatobá nasceu por volta de 1880, filho de Tomé, "na província de Treviso". Pelo índice alfabético, o arquivo chega ao registro, e o registro diz o comune.

**Quando engana:** custa no mínimo 25 euros por meia hora, sem devolução se não acharem, e a cópia é à parte. Só entrou no registro quem foi considerado apto, e quem emigrou antes da convocação costuma faltar. As regras mudaram em 09/11/2026: texto mais antigo pode dizer outra coisa. Em 30/12/2026 lemos as páginas do arquivo e o formulário. O pedido ainda não teve resposta.

### Itália: Bergamo, os índices militares em PDF do arquivo de Estado
O [Archivio di Stato di Bergamo](https://asbergamo.cultura.gov.it/servizi-al-pubblico/ricerche-militari-e-portale-antenati) publicou em PDF os índices alfabéticos das listas de alistamento (*liste di leva*) e dos registros de serviço (*ruoli matricolari*). Os PDFs têm texto, então dá para procurar o sobrenome com Ctrl+F, sem folhear. Serve para achar irmãos, o comune de nascimento e para saber se o pai já tinha morrido quando a lista foi feita.

O arquivo guarda as listas de leva dos nascidos de 1822 a 1940 e os ruoli de 1868 a 1947, mas só parte está indexada, e alguns índices existem só em papel.

1. Abra os [índices de leva da província](https://asbergamo.cultura.gov.it/patrimonio-documentario/inventari-digitali/ufficio-di-leva-per-la-provincia-di-bergamo): [1822 a 1885](https://asbergamo.cultura.gov.it/fileadmin/risorse/Inventari/Liste_di_Leva/Cart.1-78__1822-1885_.pdf), [1886 a 1890](https://asbergamo.cultura.gov.it/fileadmin/risorse/Inventari/Liste_di_Leva/Cart.79-93__1886-1890_.pdf) e [1891 a 1899](https://asbergamo.cultura.gov.it/fileadmin/risorse/Inventari/Liste_di_Leva/A_-_Z__1891-1899_.pdf). Para a cidade de Bergamo, há o [índice de 1851 a 1896](https://asbergamo.cultura.gov.it/patrimonio-documentario/inventari-digitali/ufficio-di-leva-di-bergamo-citta).
2. Abra os [índices dos ruoli de Bergamo](https://asbergamo.cultura.gov.it/patrimonio-documentario/inventari-digitali/distretto-militare-di-bergamo), por classe, a partir de 1868, e os [de Treviglio](https://asbergamo.cultura.gov.it/patrimonio-documentario/inventari-digitali/distretto-militare-di-treviglio).
3. Procure o sobrenome com Ctrl+F, em todas as grafias.
4. Leia a linha inteira. Na leva: sobrenome, nome, pai (*Paternità*), mãe (*Maternità*), data e lugar de nascimento, e a *cartella*, que é a pasta onde está a lista. Nos ruoli: os mesmos dados, mais o número de matrícula e o volume.
5. Veja o pai. ***Fu* antes do nome do pai quer dizer que ele já tinha morrido** quando a lista foi feita. Isso dá um limite para procurar o óbito.
6. Para ver a lista original, o arquivo informa a *cartella* (leva) ou a matrícula e o volume (ruoli). Para pedir cópia, o arquivo exige esses dados.

**Exemplo inventado:** a lista de leva traz "Jatobá, Bento, fu Simone, Curió Rita, 14/03/1851, Vila do Cedro". Simone já tinha morrido quando a lista foi feita. Procure o óbito de Simone entre o nascimento de Bento e a data da lista.

**Quando engana:**
- **Zero não prova nada.** Num comune pequeno, o índice de 1822 a 1885 não tinha nenhum rapaz nascido em dois anos seguidos, embora tivesse mais de duzentas entradas do mesmo comune em outros anos.
- **O índice erra nomes.** A mesma mãe apareceu com sobrenome e nome diferentes na leva e no ruolo. Compare nome, pai, data e lugar antes de descartar.
- **O pai pode vir diferente de outro papel.** Um índice dava um pai, e o registro civil, outro. Índice é pista: confira no ato.
- **O nome do comune pode vir sem espaço**, com as duas palavras grudadas. Procure também assim.
- Há linhas de listas estragadas ou sem inscritos, só com a letra e o comune.

Testado por [vpizzoni](https://github.com/vpizzoni) em 28/12/2026: os índices de leva da província (1822 a 1885, 1886 a 1890 e 1891 a 1899), o da cidade de Bergamo, o de *irreperibili* e os ruoli de Bergamo e de Treviglio foram baixados e lidos pelo texto. Um irmão apareceu na leva e no ruolo, com o pai marcado *fu*. Dois outros irmãos, de duas classes, não apareceram. Os endereços dos índices foram conferidos de novo em 29/12/2026.

### Itália: o índice de dez anos pode apontar o ato errado
O índice de dez anos (*indice decennale*) é uma cópia feita depois, e pode errar o ano, o número do ato ou o nome. Antes de aceitar ou descartar um óbito, casamento ou nascimento por causa dele, abra o ato no livro do ano.

1. Anote o ano e o número do ato que o índice dá.
2. Abra o livro daquele ano e ache o ato pelo número, na margem.
3. Leia o ato inteiro. Se for de outra pessoa, percorra o livro todo, inclusive o termo de encerramento, antes de concluir que o registro não existe.
4. Se o ato não estiver ali, releia o índice: o ano ou o número pode ter sido lido errado. Depois procure nos anos vizinhos.

**Exemplo inventado:** o índice de óbitos de 1866 a 1875 diz "Curió, Rita, 1869, n. 9". No livro de óbitos de 1869, o ato 9 é de outra pessoa, e Rita não aparece no livro.

**Quando engana:** o contrário também acontece. O índice pode estar certo e o livro ter o ato em outra parte, como uma *Parte Seconda*. Veja se o livro tem mais de uma parte antes de descartar.

Testado por [vpizzoni](https://github.com/vpizzoni) em 24/12/2026, num comune da província de Bergamo: o índice de dez anos apontava um óbito que não estava no ato indicado nem no resto do livro daquele ano.

### Itália: a criança nasceu no hospital da cidade
Uma criança nascida no hospital da capital da província pode estar registrada no livro do comune onde os pais moravam. Nesse caso, o ato do comune copia o registro do hospital e pode ficar numa parte separada, a *Parte Seconda*.

1. No ato de nascimento, veja o lugar onde a criança nasceu e quem fez a declaração. Se foi o hospital, o ato diz o número do registro do hospital.
2. Procure os irmãos no livro do comune dos pais, inclusive na *Parte Seconda*.
3. Se o comune dos pais não tiver o ato, procure no registro da cidade do hospital.

**Exemplo inventado:** Rita Curió nasceu no hospital de Bergamo, mas os pais moravam na Vila do Cedro. O nascimento está no livro da Vila do Cedro, na *Parte Seconda*, e copia o ato do hospital.

**Quando engana:** o lugar de nascimento no ato não é o comune do livro. Quem filtra pelo comune de nascimento pode perder o registro.

Testado por [vpizzoni](https://github.com/vpizzoni) em 24/12/2026: um nascimento ocorrido no hospital de Bergamo foi lido na *Parte Seconda* do livro do comune onde os pais moravam.

### Itália: registro civil de Bergamo no FamilySearch, pelo índice
A coleção [Italy, Bergamo, Civil Registration (State Archive), 1866-1903](https://www.familysearch.org/en/search/collection/1986789) tem índice por nome do registro civil da província de Bergamo. Serve quando o Portale Antenati responde "403 Forbidden" e não abre.

1. Entre no FamilySearch com a sua conta.
2. Busque pelo nome e sobrenome, com o lugar "Bergamo".
3. Anote o comune, o ano, o número do ato e o filme que o índice dá.
4. Abra a imagem, se ela abrir. Se não abrir, procure o mesmo ato no Antenati quando ele voltar.

**Exemplo inventado:** o Antenati dá 403. No FamilySearch, o índice traz o óbito de Simone Jatobá, com idade, pais e mulher. A imagem ainda precisa ser lida.

**Quando engana:** o índice é pista, não prova. Ele pode juntar dados de registros vizinhos. Só vale depois de ler a imagem.

Testado por [vpizzoni](https://github.com/vpizzoni) em 28/12/2026: o índice trouxe um óbito com idade, lugar de nascimento, pais e cônjuge, num dia em que o Antenati respondia 403. A imagem desse óbito ainda não foi conferida.

### Itália: o mesmo sobrenome com várias grafias no Brasil
No Brasil, o escrivão escrevia o sobrenome italiano como ouvia. A mesma família pode aparecer com letra dobrada ou simples, com s ou z, e com a terminação trocada. A busca por uma grafia só deixa registros de fora.

1. Faça a lista das grafias: tire ou dobre letras (s e ss, z e zz, l e ll), troque s por z, e troque a vogal do fim.
2. Busque cada grafia no [texto completo](03-familysearch-buscar.md#as-quatro-buscas) do FamilySearch, presa ao lugar.
3. Junte os registros pelos pais, pelo cônjuge e pelas datas, não pela grafia.
4. Para gerar as variantes, use `python3 ferramentas/grafias.py SOBRENOME`.

**Exemplo inventado:** a família Jatobá aparece como "Jatoba", "Jatobá" e "Jattobá" em casamentos da mesma cidade. A busca só por "Jatobá" não traz o casamento escrito "Jattobá".

**Quando engana:** grafia igual não faz a mesma família, e grafia diferente não separa. Compare pais, cônjuge, idade e lugar.

Testado por [vpizzoni](https://github.com/vpizzoni) em 28/12/2026, em livros civis e paroquiais de Santa Catarina: a mesma família apareceu com quatro grafias do sobrenome em registros civis e paroquiais.

### Argentina: italianos que passaram por Buenos Aires antes de São Paulo
Muita família italiana casou e batizou os primeiros filhos em Buenos Aires, nos anos 1880 e 1890, e só depois veio para São Paulo. Essas famílias não passaram pela Hospedaria, e o rastro da Itália fica na Argentina.

1. **Quando suspeitar:** o índice brasileiro traz "Buenos Ayres" ao lado da mãe ou de um filho, ou a família não aparece na Hospedaria.
2. **Igreja:** no FamilySearch, a coleção "Argentina, Capital Federal, registros parroquiales, 1640-1978" abre a imagem de casa. Busque o casal com o lugar "Argentina". O casamento dá a idade e os pais dos noivos, e às vezes diz que os pais moravam na Itália.
3. **Navio:** a [consulta de antecedentes migratórios](https://www.argentina.gob.ar/interior/archivo-general-de-la-nacion/consulta-de-antecedentes-migratorios) do Archivo General de la Nación busca por sobrenome, nome, navio e ano de chegada ao porto de Buenos Aires, de 1882 a 1937, e dá um certificado em PDF. Não pede login nem código. O buscador do CEMLA, que tem a mesma base, pede CAPTCHA.

**Exemplo inventado:** o batismo de Ana Imbuia, em São Paulo, em 1895, diz que a mãe era "natural de Buenos Ayres". Em Buenos Aires está o casamento dos pais, de 1888, com os avós que ficaram na Itália.

**Quando engana:** o índice argentino pode errar o ano (1888 lido como 1880): confira na imagem. O nome pode vir traduzido para o espanhol (Vincenzo vira Vicente). A consulta do Archivo não cobre antes de 1882. Usado em 28/12/2026 numa família italiana: o ano do índice estava errado, e a imagem corrigiu. Na mesma data, o servidor da busca do Archivo não respondeu; no dia seguinte, respondeu. Dica de [helommr](https://github.com/helommr), no [PR 165](https://github.com/jotage0410/genealogia-brasil/pull/165).

**Travou em Buenos Aires? Vá pela mãe e pelos sogros.**
1. Na busca de registros, procure pela **mãe**, com o nome em espanhol e um asterisco: Concetta vira Concepción, então `Con*`.
2. Anote os quatro pais dos noivos, no casamento da igreja.
3. Procure as crianças no "Argentina, National Census, 1895". Leia também a folha de antes: a casa pode começar nela.
4. O batismo não veio? A paróquia de **Balvanera** tem índices à mão, de 1874 a 1904, por letra, com o livro e a folha.
5. Leve os **sogros** para o índice da Itália, com o nome em italiano. Vários filhos do mesmo casal na mesma cidade apontam o lugar.

Exemplo inventado: o casamento de Bento Jatobá dá os sogros, Pascual Curió e Rosa Ipê. Na Itália, três filhos de Pasquale e Rosa nasceram na mesma vila. *Engana* porque a cidade é a dos sogros, e não a do noivo. O índice quase não traz óbitos da cidade de 1901 a 1909. Testado em 29/12/2026: um casamento, um batismo e duas folhas do censo lidos na imagem. Dica de [ju-bi0207](https://github.com/ju-bi0207), na issue [608](https://github.com/jotage0410/genealogia-brasil/issues/608).

### Argentina: quanto vale o zero na lista de desembarque
Serve para quem procurou a família na [consulta do Archivo General de la Nación](https://www.argentina.gob.ar/interior/archivo-general-de-la-nacion/consulta-de-antecedentes-migratorios) e não achou. Muitos livros de desembarque de Buenos Aires se perderam, e em alguns anos o zero não diz nada.

1. Preencha só o sobrenome e a faixa de anos. A busca aceita um pedaço da palavra: `Imbui` acha Imbuia e Imbuias.
2. Teste a grafia espanhola: V pode virar B, e LL pode virar L.
3. A resposta para em 500 nomes e mostra os anos mais recentes. Sobrenome comum? Procure um ano por vez.
4. Só o nome do navio e o ano também funcionam, e mostram quem veio junto.
5. Deu zero? Veja na tabela quantos nomes daquele ano se salvaram.

| Ano | Chegaram | Nomes que restam | Parte salva |
|---|---|---|---|
| 1882 a 1887 | 384.017 | 375.352 | 98% |
| 1888 | 129.115 | 56.550 | 44% |
| 1889 | 218.744 | 44.996 | 21% |
| 1890 | 77.815 | 60.103 | 77% |
| 1891 | 28.266 | 13.805 | 49% |
| 1892 | 39.973 | 34.084 | 85% |
| 1893 | 52.067 | 11.078 | 21% |
| 1894 | 54.720 | 186 | menos de 1% |
| 1895 | 61.226 | 23.181 | 38% |
| 1896 | 102.673 | 20.706 | 20% |
| 1897 | 72.978 | 37.953 | 52% |
| 1898 | 67.130 | 66.345 | 99% |

Os números são do inventário do CEMLA até 1991, na revista [Altreitalie, nº 7](https://www.altreitalie.it/pubblicazioni/rivista/numeri_arretrati/n_7/saggi/le_liste_di_sbarco_degli_immigrati_in_argentina.kl). As porcentagens são conta nossa.

**Teste rápido:** procure no mesmo ano um sobrenome muito comum, como Rossi. Zero também? O ano está vazio.

**Exemplo inventado:** Bento Imbuia teria chegado em 1894, e a busca dá zero. Rossi também dá zero naquele ano. Não anote "não passou pela Argentina": anote "ano sem lista" e procure o casamento na igreja.

*Engana* o homônimo: nas fichas antigas aparece só "italiana", sem a cidade. Sem outro papel, é pista. O buscador do CEMLA parte dos mesmos livros, então não deve preencher os buracos, mas isso não testamos, porque ele pede CAPTCHA. Testado em 29/12/2026, sem login: Rossi, Ferrari e García deram zero em 1894. Dica de [Avila237](https://github.com/Avila237).

### Argentina: o buscador do CEMLA, de 1882 a 1960
Serve para procurar quem desembarcou em Buenos Aires quando a [consulta do Archivo](#argentina-quanto-vale-o-zero-na-lista-de-desembarque) está fora do ar, ou depois de 1937, onde ela para. O CEMLA é um centro de estudos de migração. A busca é grátis, sem cadastro, e pede CAPTCHA: quem faz é você, no navegador.

1. Abra o [buscador](https://cemla.com/buscador/) e ponha o sobrenome em "Apellido". O nome e os anos são opcionais.
2. Teste a grafia espanhola e a italiana, uma por vez.
3. Anote navio, data, porto de saída, idade e profissão.
4. Procure quem veio no mesmo navio e dia, com o mesmo sobrenome: costuma ser a família.

Exemplo inventado: Bento Curiolo não está na Hospedaria de São Paulo. No CEMLA, ele chega em 1889, vindo de Gênova, com 30 anos. A idade e a profissão batem com o casamento dele em Campinas.

**O que não esperar**, segundo as [perguntas frequentes do CEMLA](https://cemla.com/faqs/), lidas em 30/12/2026:

- O lugar de nascimento só começou a ser anotado, e em parte, a partir de 1925. Antes disso, a ficha não diz a vila.
- O nome dos pais não era perguntado.
- Parte das listas de 1882 a 1932 se estragou, e as de 1870 a 1881 não foram achadas.

*Engana* porque é cópia digitada: nome e idade vêm com erro, e a busca não mostra a lista original. Zero em ano com lista perdida não diz nada: veja a [tabela de anos](#argentina-quanto-vale-o-zero-na-lista-de-desembarque). Usado por quem deu a dica; nós só lemos as regras, sem fazer busca, por causa do CAPTCHA. Dica de [israelkitz](https://github.com/israelkitz), na issue [887](https://github.com/jotage0410/genealogia-brasil/issues/887).

### Uruguai: parente do século 20 que o índice não tem
Serve para achar os pais, a data da morte ou a cidade de um uruguaio já falecido, quando o FamilySearch não ajuda. Comece pelo que é grátis.

1. **Diário Oficial.** Na [busca de avisos do IMPO](https://www.impo.com.uy/cgi-bin/bases/consultaBasesBS.cgi?tipoServicio=3), em **Búsqueda aplicable a**, escolha **Avisos** e depois o tipo, ou **Todos**. Escreva o nome como frase, sem o segundo sobrenome. O `+` soma palavras, como sobrenome e cidade. **Ver Imagen del D.O.** abre a página do jornal. Há edital de casamento (idade, estado civil, profissão e endereço dos noivos), inventário, que lá é *sucesión*, chamado de juiz e retificação de certidão. Vimos avisos de 1979 a 2026, do país todo.
2. **Avisos fúnebres.** O [Montevideo Portal](https://www.montevideo.com.uy/funebres/) busca por sobrenome e período, e dá a data da morte, o velório e o cemitério. Escolha as datas no calendário: o campo não aceita digitar.
3. **Eleitores falecidos.** A [Corte Electoral](https://www.gub.uy/corte-electoral/cancelados-fallecimiento) publica, por departamento, a lista em PDF das credenciais canceladas por morte. O clique já baixa o arquivo.
4. **Certidão.** Com a data exata, peça a de [nascimento](https://www.gub.uy/tramites/solicitud-partidas-nacimiento) ou a de [óbito](https://www.gub.uy/tramites/solicitud-partidas-defuncion). A busca é por cédula, ou por nomes, sobrenomes e data. O que foi inscrito de 2022 em diante é digital e grátis. Antes disso, eram 153 pesos no pedido comum e 612 no urgente, mais a taxa do pagamento. Falta um dado? O campo **Enviar una consulta**, no fim da página do trâmite, aceita pergunta grátis.

**Exemplo inventado:** a família só sabe que Juan Jatoba morava em Montevidéu. A frase "juan jatoba", em Todos, traz o edital de casamento, com a idade dele, e anos depois a *sucesión*, com os dois sobrenomes. Com os sobrenomes e o ano, dá para perguntar pela certidão.

**Quando engana:**
- **Diário Oficial:** a busca leva uns 20 segundos, e a tela mostra o resultado anterior até acabar. A palavra também acha nome de escrivão. Edital não prova que o casamento aconteceu, e nem toda morte tem inventário.
- **Avisos fúnebres:** o calendário aceita 2022, mas o aviso mais antigo que veio era de junho de 2026. Só há duas funerárias na lista.
- **Eleitores:** a página mostra só a última leva, sem a data da morte, e vale o departamento da credencial, não o da morte.
- **Certidão:** só o ano não basta. Cada busca tem teste de robô, que é com a pessoa. Sem resultado, o site passa sozinho para o pedido em papel, que é pago: é só fechar. A página não diz se manda para fora do Uruguai, nem se o óbito traz os pais.

Testado em 29/12/2026: no Diário Oficial, buscas por frase e por palavras somadas, com dois avisos conferidos na imagem. Nos fúnebres, um sobrenome comum trouxe sete nomes. Na Corte Electoral, uma lista de 80 nomes lida inteira. No pedido de óbito, cinco buscas por nome e data, sem achar; nenhuma certidão foi comprada. Dica de [AndreeBurlamaqui](https://github.com/AndreeBurlamaqui), no [PR 563](https://github.com/jotage0410/genealogia-brasil/pull/563).

### França: registro civil da Córsega
Serve quando o papel do Brasil diz "natural da França", mas o sobrenome soa italiano. A Córsega é uma ilha francesa de língua próxima do italiano, e muita família de lá parece italiana pelo nome.

1. Descubra a **comuna**. Procure em casamento, óbito e naturalização, também dos irmãos: um deles pode ter casado em outro lugar, com o nome da vila escrito.
2. Abra os [Archives de Corse](https://archives.isula.corsica/) e clique em **Etat civil**.
3. Escolha a comuna na lista. A tela traz os livros dela, com os anos.
4. Comece pela **table décennale**, o índice de dez em dez anos. Depois vá ao **registre des actes** do ano, com nascimentos (*naissances*), casamentos (*mariages*) e óbitos (*décès*).
5. O livro abre pelo ícone da coluna **Voir le document**, em outra janela. Nada aconteceu? O navegador bloqueou: permita as janelas desse site e clique de novo. Para ir direto a uma página, escreva o número na caixa à esquerda e aperte Enter.
6. O texto pode estar em **italiano**, mesmo com a ilha já francesa. Procure *nascita*, *matrimonio* e *morte* na margem, ao lado do nome.

Exemplo inventado: o óbito de Bento Curió diz "natural da França, 80 anos" em 1920. O casamento do irmão dá a comuna. Procure Bento na *table décennale* que cobre 1840 e abra o livro do ano que ela indicar.

*Engana* tomar "França" mais sobrenome italiano por prova: isso é só pista, até um registro dizer a comuna. Os anos mudam de uma comuna para outra.

Em 28/12/2026 a lista de uma comuna abriu sem cadastro e trouxe 15 livros, de 1800 a 1902. Um livro de 1820 a 1839 abriu com 210 imagens, em italiano nas páginas que lemos, e nele achamos um nascimento e um casamento. O casamento trazia os pais dos noivos. Dica de [henriquedpl](https://github.com/henriquedpl), no [PR 76](https://github.com/jotage0410/genealogia-brasil/pull/76).

**Censos da Córsega: a casa inteira em uma página.** O mesmo site tem os *Recensements de population*. Servem para achar irmãos, parentes que moram junto e vizinhos do mesmo sobrenome, também quando falta o livro de nascimentos.

1. No menu à esquerda, clique em **Recensements de population**, escolha a comuna e pesquise.
2. Comece pelo censo mais perto do ano em que a família saiu. O de 1851 traz nome, profissão, estado civil e idade, e costuma dizer o parentesco: *sa femme*, *leur fils*, *son frère*.
3. Leia também as casas de antes e de depois.
4. Volte à **table décennale** com o nome e o ano calculado pela idade, e abra o registro. É ele que confirma os pais.

Exemplo inventado: em 1851, Bento Curió mora com a mulher, três filhos e "Tomé, *son frère*". O irmão ainda não aparecia em papel nenhum. O casamento de Tomé dá os pais dele, e é pista para os de Bento. Confira no registro de Bento: os dois podem ser irmãos só por um lado.

*Engana:* a idade pode errar em alguns anos. No censo de 1818 que lemos, só o chefe da casa tem nome; mulher e filhos aparecem pela idade. Testado em 29/12/2026, sem cadastro, em uma comuna pequena, que tinha os censos de 1769, 1818, 1846, 1851, 1911, 1926 e 1931. Não testamos outras comunas. Dica de [henriquedpl](https://github.com/henriquedpl), no [PR 219](https://github.com/jotage0410/genealogia-brasil/pull/219).

### Bélgica: registro civil por aldeia
Serve quando o papel do Brasil diz "natural da Bélgica" e dá o nome dos pais, mas a busca por nome não acha nada. Boa parte dos livros está em foto no FamilySearch, sem índice de nomes.

1. Descubra a **aldeia** (*commune*). Procure em casamento, óbito e batismo dos filhos, também dos irmãos. Sem ela, teste o sobrenome na busca com o nome da província.
2. No FamilySearch, abra **Pesquisa > Imagens** e escreva o lugar. Limpe os filtros antigos: o site guarda o último filme e esconde os outros.
3. Dentro do livro, procure a lista alfabética de nomes. Há uma por ano e outra por década (*table décennale*), para nascimentos, casamentos e óbitos.
4. Comece pelo **casamento**. Ele diz o dia e o lugar em que nasceram os noivos, os pais, onde moravam e, se já tinham morrido, quando e onde.
5. Com esses dados, suba para o casamento dos pais e repita.

Exemplo inventado: Bento Jatobá casa no Sul em 1894, "natural da Bélgica", filho de Simão e Rita Curió. A lista de 1861 da aldeia traz o nascimento dele. O casamento dos pais, de 1860, dá os quatro avós.

*Engana:* a idade dita no Brasil pode errar em cinco anos ou mais, então olhe dez anos de listas. O sobrenome muda de grafia de um livro para o outro. Entre 1793 e 1805 as datas estão no calendário da Revolução Francesa (*floréal an onze*) e precisam ser convertidas: `python3 ferramentas/datas.py converte "3 floréal an onze"`. Filho "natural" pode ter o pai citado, se ele o reconheceu.

Testado em 28/12/2026 em uma aldeia da província de Namur, [Orchimont](https://www.familysearch.org/pt/records/images/search-results?place=6735712&page=1): há registro civil de 1796 a 1900 e livros de igreja de 1655 a 1796. Lidos nascimentos de 1861 a 1870 e três casamentos, de 1826 a 1860. Os livros da igreja e as outras aldeias não foram testados. Dica de [math251](https://github.com/math251), no [PR 176](https://github.com/jotage0410/genealogia-brasil/pull/176).

### Bélgica: o registro de moradores, por casa
Serve quando o nome da mãe muda de um papel para outro, ou quando ela teve um filho antes de casar com outro homem. O registro de população traz todos os que moravam na casa, com idade, ofício e lugar de nascimento.

1. No FamilySearch, abra **Pesquisa > Imagens**, escreva a aldeia e procure os livros de população. No que vimos, o primeiro começa em 1847.
2. Descubra antes em que aldeia a mãe morava. O casamento dela diz.
3. Folheie o livro. Cada página traz uma casa, e no que testamos não havia índice.
4. Procure uma criança com sobrenome diferente do dono da casa. Compare idade e lugar de nascimento com o que você já tem.

Exemplo inventado: Bento Jatobá nasceu em 1851, filho de Rita Curió, solteira. Em 1855 uma "Ana Rita Curió" casa na aldeia vizinha com Simão Sabiá. Alguns anos depois, na casa de Simão, aparece "Jatobá, Bento, 9 anos", nascido na aldeia certa. As duas Ritas são a mesma pessoa.

*Engana:* a idade pode errar em um ano ou mais, e o livro não diz de quem cada criança é filha. O que prova é a soma de nome, idade, lugar e casa.

Testado em 29/12/2026, no primeiro volume de uma aldeia da província de Liège: uma criança apareceu na casa do padrasto, com o sobrenome do pai. Outras aldeias não foram testadas. Dica de [math251](https://github.com/math251), no [PR 217](https://github.com/jotage0410/genealogia-brasil/pull/217).

### Suíça: o registro de sobrenomes diz o município
Serve quando a família só sabe que "veio da Suíça". Lá a cidadania é do município, e passa de pai para filho. O [Familiennamenbuch der Schweiz](https://familiennamenbuch.ch) lista as famílias que tinham cidadania em algum município suíço em 1962, com cerca de 48.500 sobrenomes. É grátis e sem login, em alemão, francês, italiano, romanche e inglês.

1. Escreva o sobrenome em **Name** e busque. Marque **Exact Match** se vier coisa demais.
2. Anote o município (*Gemeinde*), o cantão, a época em que a família ganhou a cidadania e o lugar de origem (*Herkunftsort*).
3. Prefira as linhas de antes de 1800. Quem virou cidadão no século 20 veio de outro lugar.
4. Repita com outras grafias. No Brasil o trema some e a letra dobrada cai.
5. Com o município, procure os livros da igreja e do registro civil de lá.

Exemplo inventado: "Jatobahler" aparece em Zurique, com cidadania de 1920 e origem numa vila de Aargau. Comece pela vila.

*Engana* porque a família que emigrou inteira pode não estar em 1962. Sobrenome igual é só pista: o mesmo nome pode ter nascido em vários municípios.

Testado em 30/12/2026: um sobrenome trouxe 11 linhas e outro, 2; outras grafias deram zero. Os livros dos municípios não foram conferidos. Dica de [rigao-alexandre](https://github.com/rigao-alexandre), na issue [795](https://github.com/jotage0410/genealogia-brasil/issues/795).

### Suíça: recenseamentos do Valais, casa por casa
Serve quando a família veio do Valais, cantão de onde saiu gente para o Rio Grande do Sul. O [site do arquivo do cantão](https://recensements.vallesiana.ch/) busca por nome nos recenseamentos de 1829, 1837, 1846, 1850, 1870 e 1880 e mostra a página. É grátis e sem cadastro, em francês e alemão.

1. Escreva o sobrenome em **Nom de famille**. Muitos resultados? Escolha o **District** e a **Commune**, ou ponha também o **Prénom**.
2. Olhe a coluna **Fichier/Page** e abra a página. Leia na imagem: quem fez o índice foi um programa, e ele erra.
3. Leia a casa inteira, e a página seguinte. A família pode continuar nela.
4. Comece por 1870. No que lemos, ele traz o dia e o mês do nascimento, e não só o ano.
5. Repita nos outros anos e veja as crianças crescerem. Em 1829 lemos mulheres com o nome de solteira, depois de *née*, e a filha de um homem já morto, com *fille de feu* e o nome dele.

Exemplo inventado: em 1870 aparece "Jatobá, Simão de Bento, pai, 12 de março de 1825". Quer dizer Simão, filho de Bento. Em 1829, na casa de Bento, há um Simão nascido em 1825.

*Engana* o nome igual: na mesma aldeia havia dois homens com o mesmo nome, nascidos no mesmo ano. Quem separou foi o "de Fulano" de 1870. O ano de nascimento muda um pouco de um recenseamento para outro. Zero na busca não prova nada: tente outra grafia, ou abra a aldeia pelo ano, no menu.

Testado em 28/12/2026: quatro anos, 1829, 1837, 1850 e 1870, lidos na imagem em uma aldeia do distrito de Monthey. Em 29/12/2026 um sobrenome comum trouxe 2.998 resultados. Os anos de 1846 e 1880 não foram testados. Dica de [math251](https://github.com/math251), no [PR 217](https://github.com/jotage0410/genealogia-brasil/pull/217).

### Luxemburgo: registro civil, paróquias no Matricula e jornais
Serve quando o óbito ou o casamento no Brasil diz apenas "natural da Alemanha", mas a família conta que veio de Luxemburgo (ou um irmão aparece como natural do Grão-Ducado). No Brasil, quem falava luxemburguês muitas vezes saía como alemão no papel.

1. **Confirme pelo óbito de irmãos no Brasil:** outro cartório pode ter anotado "natural do Grão-Ducado de Luxemburgo".
2. **Comece pelo registro civil pós-1796 no FamilySearch:** há três coleções que se completam: [Registro Civil, 1796-1941](https://www.familysearch.org/search/collection/1709358) (índices e imagens abertas, ora em francês, ora em alemão, com *tables décennales*), [Igreja e Registro Civil, 1601-1923](https://www.familysearch.org/search/collection/5000012) e [Registros da Igreja, 1601-1948](https://www.familysearch.org/search/collection/2037955) (somente imagens para folhear). Em comunas fundidas nas últimas décadas, busque tanto pelo nome da comuna nova quanto pelo nome antigo da aldeia e pelo cantão. Comece pelo **casamento civil**, que costuma trazer data e local exatos de nascimento dos dois noivos, nomes dos pais e data de óbito de genitor já falecido.
3. **Imagem paroquial fora do índice ou restrita?** Abra grátis e sem login a [Arquidiocese de Luxemburgo no Matricula Online](https://data.matricula-online.eu/en/LU/luxemburg/). Os endereços das paróquias costumam usar a **grafia alemã** do nome da localidade, não a francesa. As imagens abrem no navegador. Por programa, dão erro 403.
4. **Anúncios de partida e leilões de bens (*Versteigerung*):** busque o nome e a aldeia por frase exata nos jornais digitalizados da [eLuxemburgensia](https://eluxemburgensia.lu) (Biblioteca Nacional de Luxemburgo). Não use `OR`: em francês, `or` é palavra comum (ouro), e vem coisa demais.

Exemplo inventado: Bento Jatobá tem óbito no Brasil dizendo "natural da Alemanha", mas o óbito do irmão, em comarca vizinha, diz "Luxemburgo". No Registro Civil (`1709358`), o nascimento de Bento traz os pais e a aldeia; o casamento civil dos pais, de décadas antes, traz a data de nascimento dos dois, os avós e a data exata em que o avô faleceu.

*Engana:* parte dos livros paroquiais dos séculos XVII e XVIII não está no Matricula Online, e sim em arquivo civil. Índices automáticos também trocam letras de sobrenomes luxemburgueses (`T` por `C` ou `F`). E na busca da eLuxemburgensia, a leitura automática da letra gótica erra bastante, então zero não prova nada.

Testado em 28 e 29/12/2026: no Registro Civil do FamilySearch, lemos na imagem um nascimento em alemão e um casamento em francês. O catálogo do Matricula Online abriu, e a busca da eLuxemburgensia também, grátis e sem conta. Dica de [joaoschlickmann](https://github.com/joaoschlickmann), no [PR 309](https://github.com/jotage0410/genealogia-brasil/pull/309).

### França: Alsácia do sul (Haut-Rhin)
Serve para achar os pais de quem veio do sul da Alsácia e subir antes de 1792, quando começa o registro civil.

1. No FamilySearch, na coleção "França, Haut-Rhin, Registro Civil, 1792-1919", busque o óbito com o nome do cônjuge. Ele costuma dar os pais. Anote a comuna e o dia.
2. No [arquivo da Alsácia](https://archives68.alsace.eu), abra "Archives numérisées" e "Registres paroissiaux et état civil". Escolha a comuna e o ano. A busca é por lugar, e não por nome.
3. Não sabe o ano? Use as "Tables décennales". Ou, no livro de óbitos, volte uma ou duas imagens da primeira folha de cada ano: ali costuma ficar a lista dos mortos do ano anterior.
4. **Família judia:** na mesma comuna, abra o "Registre des noms des juifs", de 1808, em que cada família declarou os nomes antigos e os novos. Depois, veja o [censo de 1784](https://genami.org/en/lists/alsace/census-1784.php), casa por casa, com o sobrenome de solteira da mulher. A página do livro está no FamilySearch, filme 007957722, imagens 5 a 209.

Exemplo inventado: Bento Jatobá morreu em 1840, filho de Moisés. No censo de 1784, a família 9 da aldeia tem "Jatobá, viúva" e "Bento, filho". Moisés já tinha morrido, e não adianta procurar o óbito civil dele.

*Engana* porque a aldeia no censo tem a grafia da época. Nome igual é pista: confira na imagem. Testado em 27 e 28/12/2026: dois óbitos do índice, conferidos na imagem, listas de 1808 de três comunas e quatro aldeias do censo. Dica de [pedroapsm](https://github.com/pedroapsm), na issue [265](https://github.com/jotage0410/genealogia-brasil/issues/265).

### França: Alsácia do norte (Bas-Rhin), e a foto que o índice diz não ter
Serve para família que chegou como "francesa" ou "alemã" e veio do norte da Alsácia. O site do [arquivo do departamento](https://archives67.alsace.eu) tem uma barreira contra robôs, e só a pessoa abre. Muitos dos mesmos livros estão no FamilySearch, com conta grátis.

**A ordem que funcionou:**
1. **O nascimento de um filho em cidade grande.** O operário e o artesão saíam da aldeia antes de emigrar. O registro do filho pode dizer onde o pai nasceu.
2. **O livro da aldeia.** No catálogo do FamilySearch, busque a aldeia em **Lugar**. Ele separa os filmes por tipo e por ano.
3. **As tabelas de dez anos** (*tables décennales*). São listas de nomes que dão o dia do registro. Comece por elas, e não pelo livro.
4. **O casamento civil.** Traz o dia em que cada noivo nasceu e os pais dos dois. No livro sem tabela, procure a lista de nomes na última página de cada ano.
5. **O casamento dos pais**, do mesmo jeito.
6. **Antes de 1793, a igreja.** Veja se o filme da paróquia tem um índice de batismos escrito à mão. O casamento em latim pode dizer a aldeia de quem veio de fora.

**O índice diz que não há imagem?** Olhe se ele mostra o campo **ID da imagem externa**, como `001234567_00605`. O primeiro número é o filme, e o segundo é a imagem. Abra `https://www.familysearch.org/pt/search/film/001234567?i=604`. No endereço, o `i` é sempre **um a menos** que a imagem.

**Exemplo inventado:** Bento Jatobier chegou em 1872. O nascimento do filho, na cidade, diz que ele era padeiro e nascera em Vogelheim. A tabela de dez anos de Vogelheim dá o dia. O casamento dos pais, em 1835, dá os quatro avós.

*Engana* porque nem todo filme abre em casa: se aparecer o cadeado, só num centro do FamilySearch. Livros da aldeia podem estar em alemão, francês ou latim, conforme o ano. Nome igual na mesma aldeia é comum: confira os pais e o ofício.

Testado em 30/12/2026, com uma família, do nascimento do filho até o casamento dos avós na igreja, tudo lido na imagem. O campo do ID apareceu num índice do sul da Alsácia, e o filme abriu. Dica de [Avila237](https://github.com/Avila237).

### França: o casamento pelo nome da mulher
Serve quando a busca pelo marido dá zero. O sobrenome dele pode ter saído errado no índice. No FamilySearch, ponha só o nome e o sobrenome dela e a década. Exemplo inventado: Bento Jatobá virou "Jacoba", mas a busca por Rita Curió, de 1840 a 1850, traz o casamento. A foto fica no arquivo do departamento. No [Loiret](https://www.archives-loiret.fr), o site pede verificação humana, que é a pessoa quem faz. *Engana:* o mesmo casamento pode vir duas vezes, em duas comunas, e uma delas pode ser só a proclama. Testado em 28/12/2026, com um casal, só no índice. Dica de [pedroapsm](https://github.com/pedroapsm), na issue [270](https://github.com/jotage0410/genealogia-brasil/issues/270).

### França: uma busca só em muitos arquivos
Serve quando você tem um sobrenome francês pouco comum e não sabe em que arquivo procurar. Serve mais ainda para padre, militar, policial e funcionário, que deixaram pasta com nome no governo. O [FranceArchives](https://francearchives.gouv.fr/fr/) junta o catálogo do Arquivo Nacional da França, do arquivo das colônias (ANOM) e de muitos arquivos de cidade e departamento.

1. Escreva só o sobrenome na busca e toque em **Rechercher**.
2. À esquerda, abra **Dates**, ponha **Année de début** e **Année de fin** e toque em **Valider**.
3. Faça outra busca com o sobrenome e o ofício em francês: `prêtre` (padre), `militaire`, `passeport`.
4. **Clique no nome.** A lista não mostra tudo: é na ficha, em **Contenu**, que vem o resumo da pasta.
5. Anote a **Cote**, que é o código da pasta. É com ela que se pede a cópia. O botão **Voir sur le site d'origine** leva ao arquivo que guarda o papel.

Exemplo inventado: Rita Curió sabe que o tio-bisavô, o padre Jatobaux, veio da França por volta de 1860. Ela busca `Jatobaux prêtre`, com datas de 1830 a 1880. Aparece "JATOBAUX, B.", e a ficha diz que ele foi missionário numa colônia francesa antes de vir. É uma etapa da vida que os papéis do Brasil não contavam.

*Engana* porque é catálogo, e não o papel: muitas pastas não têm foto e trazem só as iniciais. Iniciais iguais são pista, não prova. A data pode ser a do conjunto inteiro, como "1870 a 1970". Não substitui o livro de nascimento, que está no site do arquivo de cada departamento. O endereço copiado de uma ficha às vezes dá "Page non trouvée": volte à busca e clique no nome.

*Testado* em 28/12/2026, grátis e sem conta: um sobrenome raro trouxe 204 resultados, 14 deles entre 1790 e 1885, e a ficha de um padre deu a carreira dele. Não pedimos cópia. O endereço veio da [lista de fontes por país reunida por danmunz](https://gist.github.com/danmunz/85b7725536aed8730d5b7f25018d78c2), em inglês, que tem mais de mil sites de 110 países e serve para famílias de outros lugares. Dica de [henriquedpl](https://github.com/henriquedpl), no [PR 181](https://github.com/jotage0410/genealogia-brasil/pull/181).

### Luxemburgo e a divisa da França com o Sarre: que livro abre
Serve para família "alemã" que veio de aldeia perto de Trier, Echternach ou Saarlouis. Ali a fronteira mudou, e o papel pode estar no país vizinho.

**Luxemburgo.** A coleção "Luxembourg, Church and Civil Registration, 1601-1923", no FamilySearch, tem índice e, nos livros que testamos, imagem aberta. As outras coleções e os jornais estão em [Luxemburgo](#luxemburgo-registro-civil-paróquias-no-matricula-e-jornais).

1. Na [busca de registros](https://www.familysearch.org/pt/search/record/results), escreva o homem e, em cônjuge, o sobrenome de solteira da mulher.
2. Achou o casamento civil, de cerca de 1800 em diante? Abra a imagem. Ele dá o dia e o lugar em que cada noivo nasceu, os pais e, às vezes, o dia em que um deles morreu.
3. Com o nome dos pais, busque o casamento deles na igreja. Está em latim: *filius legitimus* é filho legítimo, e *p.m.* junto de um nome quer dizer já falecido.

**Aldeias da divisa.** De 1815 a 1829, parte das aldeias que hoje são da Moselle, na França, ficou com a Prússia. O registro desses anos pode estar em alemão, no livro da prefeitura alemã vizinha.

1. No [catálogo](https://www.familysearch.org/search/catalog), busque pelo lugar, com o nome francês: `France, Moselle, ALDEIA`.
2. Olhe a lista toda. Villing, por exemplo, tem o livro francês e também o de [Kerlingen, 1816-1875](https://www.familysearch.org/search/catalog/54838), onde a aldeia se chama Willingen.
3. Na coluna "Format", veja se a câmera traz um aviso. O [livro francês de Villing](https://www.familysearch.org/search/catalog/495316) só abre em [centro do FamilySearch](https://www.familysearch.org/pt/centers/locator). O alemão abriu em casa.

Exemplo inventado: Bento Jatobá casou em 1811 em uma aldeia de Luxemburgo. O papel diz que é filho de Simão Jatobá e Rita Curió. Uma busca por Simão, com a mulher Curió, traz o casamento de 1785, com os avós de Bento.

*Engana* o sobrenome, que muda de um papel para outro: confira a profissão e a aldeia. A idade do óbito é redonda e pode errar vários anos. Nos livros de Kerlingen, de 1816 a 1820 cada aldeia tem o seu caderno: não achar em um não vale para os outros. Os livros católicos da diocese de Trier que testamos têm índice em casa, mas a imagem só em centro.

Testado em 29/12/2026: em Luxemburgo, um casamento civil, um óbito, um casamento e um batismo de igreja, de 1763 a 1812, todos na imagem; em Kerlingen, dois filmes abertos. Dica de [henriquedpl](https://github.com/henriquedpl), no [PR 298](https://github.com/jotage0410/genealogia-brasil/pull/298).

### Alemanha: Renânia do Norte-Vestfália
Serve quando a busca pelo nome não achou nada. O arquivo estadual tem **duas listas**: a dos livros com foto e a dos livros com índice de nomes. A segunda é menor.

1. Abra a [lista dos livros com foto](https://www.archive.nrw.de/landesarchiv-nrw/geschichte-erfahren/familienforschung/familienforschung-digital) e procure o distrito com Ctrl+F. Na parte de Westfalen-Lippe, **H** é casamento e **S** é óbito. Há óbitos de 1874 a 1938 e casamentos até 1899.
2. Procure o mesmo código na [lista dos índices](https://www.archive.nrw.de/landesarchiv-nrw/geschichte-erfahren/familienforschung/familienforschung-digital/indexdaten-zu-den). A letra só aparece na primeira? O livro tem foto, mas não tem busca por nome. Abra o catálogo pelo código e procure o cartório (*Standesamt*), o tipo de livro e o ano.
3. No óbito com índice, veja o campo **Rolle**. *Verstorbene Person* é quem morreu. *Anzeigende Person* é quem declarou.

Exemplo inventado: Rita Curió procura o casamento dos avós, de 1890, no distrito de Lüdinghausen. Na série [P 9/9](https://www.archive.nrw.de/archivsuche?link=FINDBUCH-Fb_0D49B657-0EFA-4E78-974C-34661E8F6CD7), a lista de fotos tem H e S, e a de índices só tem S. O nome dá zero, mas vale folhear o livro de casamentos.

*Engana* quando a série tem falha: confira se o livro do seu cartório e do seu ano está lá.

Dica de [carloshbcabral](https://github.com/carloshbcabral), no [PR 40](https://github.com/jotage0410/genealogia-brasil/pull/40). Em 27/12/2026 ele viu essa diferença nas duas listas, e nós conferimos. Grátis e sem cadastro.

#### Alemanha: Vestfália católica antes de 1874, no Matricula Online
Serve quando o registro civil alemão (que começa em 1874) não cobre o nascimento ou o casamento procurado e o microfilme do FamilySearch aparece com cadeado. Os mesmos códices católicos da Diocese de Münster costumam abrir de graça e sem login no [Matricula Online](https://data.matricula-online.eu/de/deutschland/muenster/).

1. **Verifique o acervo diocesano antes de depender de um centro físico:** procure o nome da paróquia em `muenster/` no Matricula Online (use o navegador; fora dele o site costuma devolver erro 403) e pule páginas direto pelo parâmetro `?pg=` no endereço.
2. **Confira as paróquias rurais vizinhas:** índices agregados costumam rotular o batismo com o nome da cidade-sede do distrito quando o assento real está em uma paróquia rural adjacente. Se o livro da sede der zero no ano exato, abra as paróquias vizinhas antes de descartar.
3. **Não trate falha de carregamento como zero:** se alguma página não renderizar durante a varredura de batismos ou óbitos, anote exatamente quais páginas ficaram sem leitura e marque o resultado como parcial.
4. **Respeite o *Rufname* (prenome de uso):** na Alemanha é comum o pai aparecer com dois ou três prenomes e os documentos no Brasil usarem só um deles (ou um prenome diferente do primeiro). Não funda em silêncio dois prenomes distintos em registros europeus e brasileiros; mantenha o conflito explícito até abrir o batismo da geração intermediária.

Exemplo inventado: o índice de uma busca por `Bento Jatobá` em 1860 aponta a cidade-sede da comarca, onde o livro dá zero. Ao folhear a paróquia rural vizinha no Matricula Online, o batismo aparece na página 32. Duas páginas seguintes (33 e 34) falham ao carregar e ficam registradas como lacuna de leitura, e o nome do pai no assento alemão (`João Bernardo`) é mantido ao lado do registro brasileiro (`Bernardo`) até abrir o casamento da geração do meio.

*Engana:* nem toda paróquia tem todos os séculos digitalizados; a página exibida em `?pg=` pode ser diferente da numeração impressa no papel; e o mesmo livro pode ter cadernos separados para nascimentos, casamentos e óbitos.

Testado em 29/12/2026: abrimos e lemos grátis, sem login, assentos manuscritos de batismo e casamento do século XIX em livros paroquiais da Vestfália no Matricula Online, incluindo um batismo que o índice atribuía à sede do distrito e duas falhas de carregamento registradas como leitura parcial. Dica de [joaoschlickmann](https://github.com/joaoschlickmann), no [PR 409](https://github.com/jotage0410/genealogia-brasil/pull/409).

### Alemanha: Hesse Renano, da aldeia ao livro da igreja
Serve quando a família era católica e veio da região de Alzey, Worms e Mainz. O papel daqui costuma dizer só "Alemanha", "Hesse" ou "Prússia". São duas fontes grátis e sem login: uma dá a **aldeia e o navio**, a outra mostra a **página do livro**.

1. Abra a [lista de imigrantes de Alzey-Worms](https://www.auswanderung-rlp.de/fileadmin/Rheinhessenportal/Themenportale/Auswanderung/Bilder/Auswanderungslisten/Deutsche_Einwandererliste_im_Suedbrasilien_aus_dem_Landkreis_Alzey-Worms.pdf), um PDF de Rodrigo Trespach com 121 famílias que vieram para o Sul do Brasil de 1825 a 1860. Traz nascimento, religião, ofício, aldeia, navio e chegada.
2. Procure o sobrenome com Ctrl+F, em mais de uma grafia. Procure também a aldeia: parentes saíam do mesmo lugar em anos diferentes.
3. Com a aldeia e o ano, abra a [diocese de Mainz no Matricula](https://data.matricula-online.eu/de/deutschland/mainz/) e escolha a paróquia. Câmera azul abre as imagens. Câmera cinza, não.
4. Clique no ícone de livro, *Matrikelinfos*. Ele diz em que páginas estão batismos (*Taufen*), casamentos (*Heiraten*) e enterros (*Sterbefälle*).
5. Mude o número depois de `?pg=` no endereço para pular de página. O número da imagem não é o da folha.

Exemplo inventado: Rita Curió aparece como "alemã" em uma colônia do Sul. A lista traz uma família Curió, com a aldeia e o ano da chegada. No livro da aldeia, o batismo de Rita dá o nome dos pais, e o casamento deles dá os avós.

Vale também para quem já achou o registro no índice do FamilySearch e viu "imagem restrita": a mesma página pode estar aberta no Matricula.

*Engana:* em 28/12/2026 o Matricula tinha só 18 paróquias da diocese de Mainz, em ordem alfabética, até Freimersheim. Na mesma paróquia pode haver livro sem imagem. A lista de Alzey-Worms não é completa: zero ali não quer dizer que a família não veio de lá. E há tio e sobrinho com o mesmo nome, da mesma aldeia: confira a data. O texto dos livros testados é em latim.

Testado em 28/12/2026: a lista inteira, com um sobrenome que apareceu, e uma paróquia, com páginas de batismo, casamento e enterro. As datas bateram com o índice do FamilySearch. Dica de [bruschu](https://github.com/bruschu), no [PR 93](https://github.com/jotage0410/genealogia-brasil/pull/93).

### Alemanha: o navio que ninguém anotou, pelo dia da chegada
Serve quando você sabe o dia em que a família chegou a São Leopoldo (RS), entre 1825 e 1830, mas o livro não diz o navio. Dá os navios mais prováveis, não a prova.

Rodrigo Trespach fez três listas de imigrantes, em PDF, grátis e sem conta. Elas trazem o dia da chegada e o navio:

- [Alzey-Worms](https://www.auswanderung-rlp.de/fileadmin/Rheinhessenportal/Themenportale/Auswanderung/Bilder/Auswanderungslisten/Deutsche_Einwandererliste_im_Suedbrasilien_aus_dem_Landkreis_Alzey-Worms.pdf)
- [Mainz-Bingen](https://www.auswanderung-rlp.de/fileadmin/Rheinhessenportal/Themenportale/Auswanderung/Aufsaetze/Deutsche_Einwandererliste_im_Suedbrasilien_aus_dem_Landkreis_Mainz-Bingen.pdf)
- [Bad Kreuznach](https://www.auswanderung-rlp.de/fileadmin/Rheinhessenportal/Themenportale/Auswanderung/Aufsaetze/Deutsche_Einwandererliste_im_Suedbrasilien_aus_dem_Landkreis_Bad_Kreuznachalt.pdf)

1. Ache o dia da chegada no [livro de entrada da colônia](../fontes/rio-grande-do-sul.md#chegada-a-são-leopoldo-quem-veio-no-mesmo-grupo).
2. Nas três listas, procure esse dia com Ctrl+F, no formato `04.02.1827`.
3. Anote o navio e a aldeia de cada família que aparecer.
4. Volte ao livro de entrada e veja o número de cada uma. Quem é da mesma aldeia que a sua família, ou está perto dela na folha, pesa mais.

Exemplo inventado: a família Curió chegou em 04/02/1827, sem navio. As listas mostram outras famílias desse dia no Brodtrae e no Creole. Os vizinhos de aldeia vieram no Creole: é o primeiro a conferir.

*Engana* porque um só dia junta gente de navios diferentes, e na folha elas se misturam: perto do vizinho não é prova. As listas são parciais. A de Bad Kreuznach tem só 34 famílias. Testado em 30/12/2026, com o dia 04.02.1827: a data aparece 22 vezes nas três listas, com dois navios principais. Conferi parte dessas famílias na imagem do livro de entrada, e os dois navios apareceram misturados na folha. Dica de [bruschu](https://github.com/bruschu).

### Alemanha: Mosela e Sarre, listas de quem emigrou
Serve quando a família católica veio do vale do Mosela, do Hunsrück ou dos arredores de St. Wendel, no Sarre. São duas listas grátis, sem login e em alemão. Elas dão a aldeia, a idade e os filhos.

- **Pedidos para emigrar, região de St. Wendel:** a [página de Roland Geiger](https://hfrg.de/index.php?id=1234) resume papéis do arquivo de Koblenz. Os que lemos são da época de 1850 a 1865 e trazem o casal, as idades, os filhos e o destino. Um deles tinha o dia em que cada filho nasceu.
- **Briedel, no Mosela:** a [lista de Hermann Thur](https://www.auswanderung-rlp.de/fileadmin/Rheinhessenportal/Themenportale/Auswanderung/Aufsaetze/Briedel_Auswandererliste_Hermann_Thur.pdf), em PDF, traz as famílias que saíram dessa aldeia, com nascimento, casamento, navio e lugar no Brasil.

1. Abra a lista e procure com Ctrl+F o sobrenome do marido, em mais de uma grafia. Procure também o da mulher.
2. Procure a aldeia. Vizinhos e primos pediam licença na mesma época.
3. Compare os filhos e as idades com os batismos do Brasil. Um dia de nascimento igual vale mais que o nome.
4. Anote o maço e a página que a lista cita. É com eles que se pede a cópia ao arquivo.

Exemplo inventado: um pedido de 1860 diz "Bento Jatobá, 41 anos, e a esposa Rita Curió, 38", com um filho nascido em 3 de fevereiro de 1852. O batismo desse filho tem o mesmo dia. É a mesma família.

*Engana:* são resumos feitos por outra pessoa, não o papel. Pedir licença não prova que embarcou. Nos pedidos que lemos a mulher vinha com o nome de solteira, mas um casal aparece com o mesmo sobrenome e ficou a dúvida.

Testado em 28/12/2026: famílias que já conhecíamos por registros do Brasil apareceram nas duas listas, com nomes e datas que batiam. Não vimos os papéis em Koblenz. Dica de [math251](https://github.com/math251), no [PR 217](https://github.com/jotage0410/genealogia-brasil/pull/217).

### Alemanha: região de Trier, os índices dos livros de famílias das aldeias
Serve quando você já sabe a aldeia, ou a região, e quer o ano do casamento na Alemanha, a aldeia da mulher ou a idade certa. Voluntários leram os livros de igreja e de cartório de cada aldeia e montaram as famílias, uma a uma, num livro (*Familienbuch*). O livro inteiro raramente está na internet. O índice de nomes, sim.

A [página da WGfF Trier](https://www.wgff.de/trier/ABC-Liste.php) tem 179 índices em PDF, grátis e sem conta. A maioria é de livros de famílias; alguns são de listas de impostos, crônicas e moradores da cidade de Trier. São lugares da região de Trier, da Eifel e do Mosela, alguns do Hunsrück e do Sarre, e poucos mais longe, no Reno e em Luxemburgo. A associação falava em cerca de 1,4 milhão de pessoas em 2019.

1. Abra a página e desça até *Einzelne Ortschaften*, a lista de lugares. Clique na aldeia. Não está? Tente a aldeia vizinha: um livro cobre várias, e o fim do PDF costuma trazer os lugares citados (*Ortschaften*).
2. No PDF, use Ctrl+F com o sobrenome em maiúsculas. Tente outras grafias: `ß`, `ä` e `ae` mudam o resultado.
3. Leia a linha: `CURIOMANN Peter *1809 Vogelheim 1840 JATOBACH Rita` quer dizer nascido em 1809, em Vogelheim, casado em 1840 com Rita. `I.` e `II.` são o primeiro e o segundo casamento.
4. Os sinais, pela página: `e` é data calculada, `v` é suposição (*vermutlich*), `+` é morte e `NN` é nome desconhecido. Colados no ano há mais dois, que ela não explica: pelo uso, `u1809` parece ser "por volta de 1809" e `<1809`, "antes de 1809".
5. Procure também o cônjuge. A linha dele diz onde nasceu, e pode ser outra aldeia: é lá que deve estar o batismo dele, e às vezes o dos filhos.
6. Anote o nome do livro e do autor, no alto da primeira página. O livro completo deve trazer pais, filhos e datas. A lista de [livros de famílias](https://www.wgff.de/trier/pub-Familienbuecher.php) marca os que estão na loja da associação e os que se leem na biblioteca digital dela. *Selbstverlag* se pede ao próprio autor, e outros só existem em biblioteca.

**Exemplo inventado:** o óbito de Rita Jatobach, no Brasil, diz 73 anos, e a lista de emigrantes daria cinco a menos. O índice de Vogelheim traz `JATOBACH Rita *1812 Finkenbach 1840 CURIOMANN Peter`. Agora há o ano do casamento e uma segunda aldeia para procurar.

*Engana* de quatro jeitos. É índice de um livro, não o registro: sozinho, é pista. Só sobe para provável quando outro papel bate, como o mesmo casal num documento do Brasil. Procure a imagem. Ele não diz quem são os pais, e a mesma aldeia tem várias pessoas com nome igual e idade próxima: compare o casal inteiro, e veja se não há outro casal parecido. Cada livro tem anos de começo e de fim, escritos no alto. E zero não prova nada: a maioria das aldeias não tem índice ali. Os PDFs têm dono: use para a sua pesquisa e dê o link, sem republicar a lista.

Testado em 31/12/2026: abrimos 13 índices. Em dois, casais que já conhecíamos por registros do Brasil estavam lá, com o ano e a aldeia batendo. Em um deles, dois irmãos tinham o ano trocado em relação à lista de emigrantes, e um óbito no Brasil dava razão ao índice. Nos outros 11, os nossos casais não apareceram. Não vimos nenhum livro completo.

### Alemanha: Reno, Mosela e Sarre, cinco listas só de quem foi para o Brasil
Serve quando a família veio do Hunsrück, do Mosela, da região de Trier ou do Sarre, e falta a aldeia. São duas fontes em alemão, grátis e sem conta, da associação de genealogia WGfF. Para conferir uma família da lista, há uma terceira, o APERTUS: está no fim desta parte.

**1. As cinco listas para o Brasil.** São PDFs escritos à mão, com letra clara, tirados dos processos de emigração do arquivo de Koblenz e de listas locais. Estão separados por aldeia. Trazem o ano da saída e, em muitos casos, nascimento, ofício, mulher, filhos e até a colônia de destino.

| Região de origem | Páginas |
|---|---|
| [St. Goar](https://www.wgff.de/koblenz/download/PDFBrasilien-01.pdf) | 10 |
| [Simmern, no Hunsrück](https://www.wgff.de/koblenz/download/PDFBrasilien-02.pdf) | 47 |
| [Zell, no Mosela](https://www.wgff.de/koblenz/download/PDFBrasilien-03.pdf) | 30 |
| [Trier](https://www.wgff.de/koblenz/download/PDFBrasilien-04.pdf) | 34 |
| [Sarre](https://www.wgff.de/koblenz/download/PDFBrasilien-05.pdf) | 55 |

1. Vá direto às últimas páginas: ali está o *Namensregister*, o índice de sobrenomes. Ctrl+F não funciona, porque a página é uma foto.
2. O número ao lado do sobrenome é a página. `16×2` quer dizer que ele aparece duas vezes na página 16.
3. Na página, `*` é nascimento, `geb.` vem antes do sobrenome de solteira, `ledig` é solteiro e `J. alt` é a idade. Anote também a **profissão** e o **dia exato** de nascimento: dois homônimos da mesma aldeia podem sair no mesmo mês com uma ou duas letras trocadas.
4. Leia a aldeia inteira. Irmãos e vizinhos saíam em anos próximos.

**2. A MigraBase.** A [busca](https://www.wgff-migrabase.de/suchen.php) junta 105 mil registros de emigrantes, para vários países.

1. Escolha o campo, escreva a palavra **entre dois sinais de porcentagem** e clique em *Suchen*: `%Simmern%`. Sem eles, o site só mostra o campo que for igual ao que você escreveu.
2. Não há campo de destino. Escolha *alle Felder* (todos os campos) e escreva `%Brasilien%`. Na segunda linha, com *und*, ponha o sobrenome. Para o Claude: no endereço da busca, essa ligação é um número. `ddSuchExt1=1` é *und* (e), e `2` é *oder* (ou). Com a palavra `AND`, o site ignora a segunda linha sem avisar.
3. Clique no **i** ao lado do nome. A ficha pode trazer o casamento, os pais de cada um, o destino e o livro de onde o dado saiu.

**Exemplo inventado:** o óbito de Bento Curiomann diz só "Prússia". No índice da lista de Simmern, Curiomann está na página 12. Ali aparece "1846 Curiomann Benedikt, com mulher e 2 filhos", debaixo do nome da aldeia. Com a aldeia, procure o batismo dele no livro da igreja.

**A mãe da lista não é a mãe que está nos papéis do Brasil?** Não conclua que é madrasta. Quem copiou pode ter posto os filhos debaixo da mulher errada.

1. Na lista, na mesma aldeia e no mesmo ano, leia as linhas de cima e de baixo. Há uma viúva "com filhos" (*Witwe; mit Kindern*), sem o nome deles? Compare o sobrenome dela com o da mãe nos papéis do Brasil, aceitando letra trocada.
2. Abra o [APERTUS](https://apertus.rlp.de/), grátis e sem conta ([o que mais há nele](#alemanha-cartório-de-1798-em-diante-no-hunsrück-e-no-mosela-com-imagem)). Em *Erweiterte Suche*, escreva o sobrenome do marido, marque só *Auswandererdatenbank* (o banco de emigrantes) e clique em *Suche starten*. Não achou? Repita com o sobrenome de solteira e com outras grafias.
3. O banco tem gente de muitas aldeias e de muitos destinos. Fique só com as fichas da mesma aldeia e do mesmo ano.
4. Abra a ficha de cada mulher. A observação (*Bemerkung*) pode dizer *Witwe des*, "viúva de", com o nome do marido. Nas que lemos, os parentes que iam junto também estavam lá, com a data de nascimento.
5. Separe as famílias por esses parentes. A ficha traz ainda o número do processo, mas duas famílias podem estar no mesmo: ele sozinho não junta ninguém.

**Exemplo inventado:** a lista diz "1851 Canarimann Rosa, geb. Ipêmann, com os filhos Johann e Karl" e, na linha de baixo, "1851 viúva Cedromann, com filhos". No Brasil, o casamento de João Canarimann diz que a mãe dele era Ana Cedromann. Nas fichas, Ana é *Witwe des Peter Canarimann* e viaja com Johann e Karl. Rosa era viúva de outro Canarimann e tinha outros filhos.

*Engana* de cinco jeitos. São resumos, e não o papel. Pedir licença não prova que embarcou, e muita gente saiu sem pedir: zero não prova nada. As listas têm também gente que foi para os Estados Unidos. O "Trier" da lista é o distrito, com muitas aldeias, e não só a cidade. E a cópia à mão pode juntar duas famílias ou ter uma data errada.

Testado em 30/12/2026. Nas listas, abrimos os cinco PDFs e lemos o começo e o fim do índice; nas páginas que conferimos, o número do índice é o mesmo da página do PDF. Na MigraBase, `Brasilien` trouxe 15 registros e `%Brasilien%` trouxe 2.184; `Simmern` deu zero e `%Simmern%` deu 27. Não vimos os papéis em Koblenz. Dica de [Avila237](https://github.com/Avila237).

Em 01/01/2027 comparamos duas famílias da lista com as fichas do APERTUS. Numa, a lista juntava duas viúvas de mesmo sobrenome de casada; as fichas separavam, e três registros de igreja no Brasil davam razão às fichas. Nas duas famílias, uma data de nascimento da lista tinha um mês de diferença da ficha. A ficha também é resumo, e não vimos os processos.

### Alemanha: é a mesma família? Conte as pessoas
Serve quando a lista de chegada do Brasil só traz o nome do chefe e quantas pessoas vieram, e o nome é comum. É o caso das páginas de 1857 dos [colonos chegados a Porto Alegre](../fontes/rio-grande-do-sul.md#colonos-chegados-a-porto-alegre-de-1857-a-1863). O resumo do pedido para emigrar, nas listas alemãs, diz quem eram essas pessoas.

1. Ache o pedido do casal nas listas [do Mosela e do Sarre](#alemanha-mosela-e-sarre-listas-de-quem-emigrou) ou nas [cinco listas para o Brasil](#alemanha-reno-mosela-e-sarre-cinco-listas-só-de-quem-foi-para-o-brasil). Procure também pelo sobrenome de solteira da mulher.
2. Conte: o casal, mais os filhos, mais quem foi junto. Compare com o número da chegada, poucos meses depois.
3. Nas páginas de 1857 há colunas por sexo e faixa de idade. Ponha cada filho na coluna dele, com a idade que tinha no dia da chegada.
4. Leia as observações da linha. Algumas marcam que alguém nasceu ou morreu na viagem.
5. A conta não fecha? Falta um: veja se há marca de morte e se um filho nascido depois, no Brasil, ganhou o mesmo nome. Sobra um: pode ser bebê nascido no mar, sobrinho ou criança de vizinho que viajou com eles.
6. Olhe quem mais saiu da aldeia, e das aldeias ao lado, no mesmo mês. Podem ter vindo no mesmo navio: confira o nome dele em cada linha ou na observação.

**Exemplo inventado:** em fevereiro, Benedikt Curiomann e Rita Jatobach pedem para sair com quatro filhos: 12, 10 e 5 anos, e um de três meses. Em julho a lista de Porto Alegre diz "Bento Curiomann, 5", com um rapaz e duas meninas, e uma morte na viagem. Os três cabem nas colunas de idade. Falta o bebê.

*Engana* de três jeitos. A conta que fecha é pista forte, não prova: o parentesco ainda precisa de um registro do Brasil, como o batismo de um neto, com o nome dos avós. As faixas de idade da chegada erram para os adultos. E a lista não diz o nome de quem morreu: escreva "deve ser", até achar um papel que diga.

Testado em 31/12/2026, com pedidos de 1857 e uma folha de chegada do mesmo ano: em sete famílias a conta fechou. Em duas delas, só com a nota da viagem: uma de morte e uma de nascimento. Alguns adultos apareciam mais novos do que eram. Lemos a folha na imagem; os pedidos, só no resumo publicado.

### Alemanha: cartório de 1798 em diante no Hunsrück e no Mosela, com imagem
Serve quando a família veio do Hunsrück ou do Mosela e você já sabe a aldeia. A oeste do Reno, o cartório é bem mais antigo que no resto da Alemanha: começou em 1798, com os franceses, e os prussianos continuaram. O [APERTUS](https://apertus.rlp.de/), a sala de leitura na internet dos arquivos do estado da Renânia-Palatinado, mostra muitos desses livros, grátis e sem conta. Nem toda aldeia e nem todo ano têm imagem.

O que achamos nos seis atos que lemos:

- **Nascimento:** dia e hora, pai, mãe, idade e profissão do pai. O de 1806 trazia também **o dia em que o pai e a mãe nasceram**.
- **Casamento:** os pais dos noivos, o dia em que os já falecidos morreram e quem não sabia escrever. No que lemos, os noivos assinaram: pode ser a letra do seu antepassado.
- **Óbito:** os pais do falecido, o cônjuge e o filho ou irmão que foi avisar.

1. Descubra a que prefeitura a aldeia pertencia: *Mairie* até 1814, *Bürgermeisterei* depois. Escreva a aldeia no [GenWiki](https://wiki.genealogy.net/) e leia a história dela. A prefeitura pode mudar de um ano para outro.
2. Ache a prefeitura na [lista oficial](https://lav.rlp.de/geschichte-entdecken/familienforschung/personenstandsarchiv/bestaende), separada pelos municípios de hoje. Cada uma tem um código, o *Bestand*. Nele, a vírgula não é de milhar. Simmern é 657,668 até 1814 e 657,669 de 1815 a 1856. Depois, a cidade é 657,670, e as aldeias em volta, 657,671. Zell muda do mesmo jeito: 657,366, depois 657,367 e, desde 1857, 657,368 e 657,365.
3. No APERTUS, abra *Navigierende Suche*, depois *Personenstandsarchiv Rheinland-Pfalz*, e desça até o código. Em *Zivil- und Personenstandsregister*, os livros vão por ano: *Geburtsregister* é nascimento, *Heiratsregister* é casamento e *Sterberegister* é óbito. Em alguns anos, os três estão num livro só.
4. Abra o livro em *Archivgut Vollbild*. Ele vem como PDF, e dá para baixar. Procure um índice de nomes no começo ou no fim.
5. Não sabe o ano? Veja se há índice de dez anos, a *Dezennaltabelle*. Em *Erweiterte Suche*, escreva `Dezennaltabellen Simmern`, com a sua prefeitura no lugar de Simmern. O resultado vem em gavetas: abra *Landeshauptarchiv Koblenz* e depois *Verzeichnungseinheiten*. O de Simmern tem outro código, 656,107, e vai de 1813 a 1872.
6. Anote o código, o número do livro, o ato e a página do PDF. O endereço do PDF só funciona por um tempo: guarde o do botão *Permalink*.
7. Até 1814 o texto pode estar em francês. Depois é alemão, em letra antiga. O nome muda junto: Peter vira `Pierre`, e Johann, `Jean`. Os nomes costumam vir em letra mais clara: ache o nome e peça ajuda para ler o resto.

**Quem saiu do país.** O mesmo site tem um banco de emigrantes. Abra *Erweiterte Suche*, escreva o sobrenome, marque só *Auswandererdatenbank* e clique em *Suche starten*. Abra as gavetas até o nome. Nas quatro fichas que abrimos, de 1854 a 1861, havia o dia do papel e o número do processo. Algumas diziam a aldeia, o destino e a mulher e os filhos com as datas de nascimento. Uma contava a viagem, com o nome do navio. Zero não prova nada: o banco não tem todo mundo. Veja também as [listas de quem emigrou](#alemanha-mosela-e-sarre-listas-de-quem-emigrou) e as [cinco listas para o Brasil](#alemanha-reno-mosela-e-sarre-cinco-listas-só-de-quem-foi-para-o-brasil).

**Exemplo inventado:** o óbito de Ivo Quatimann, no Brasil, diz só "natural da Prússia, filho de Pedro". A lista de emigrantes diz Tatuzheim. O índice de dez anos traz o casamento de Ivo em 1829. O ato diz que o pai, Peter, morreu em 4 de maio de 1811. Com o dia, chega-se ao óbito dele, em francês, com o nome `Pierre`, e ali estão os avós de Ivo.

*Engana* de quatro jeitos. Idade em óbito pode errar por vários anos: um dia de nascimento igual vale mais. Nome igual na mesma aldeia é comum: compare pais, cônjuge e profissão. O cartório dá o dia do nascimento, e a igreja, às vezes, só o do batismo: um ou dois dias de diferença podem ser a mesma criança. E a ficha do banco é resumo: licença não prova que embarcou.

Testado em 31/12/2026 e 01/01/2027. Em Simmern, lemos na imagem seis atos de 1806 a 1844, e dois leitores compararam. O casamento repetia os dias dos nascimentos e dos óbitos que tínhamos lido nos outros livros. Em Zell, só folheamos índices. Não achamos imagem de Bernkastel nem das aldeias em volta, e essa região não está na lista oficial. Não abrimos livros de depois de 1856.

### Alemanha: o resto do país
Antes da unificação alemã (1871), o registro no Brasil frequentemente diz apenas "Prússia", "Hesse", "Baviera", "Pomerânia", "Hannover" ou "Alemanha". O registro civil alemão (*Standesamt*) começou em **1874** na Prússia e em **1876** no Império Alemão inteiro; antes disso, a fonte principal é a igreja. A oeste do Reno é diferente: há [cartório desde 1798](#alemanha-cartório-de-1798-em-diante-no-hunsrück-e-no-mosela-com-imagem).

- **Religião muda o arquivo:** famílias evangélicas/luteranas têm livros digitalizados no [Archion](https://www.archion.de) (pago); famílias católicas têm grande acervo gratuito no [Matricula Online](https://data.matricula-online.eu). Na Diocese de Münster, os assentos de casamento anteriores às tabelas prussianas de **1822** trazem fórmula latina curta (sem pais, idades ou moradia): se o mesmo nome reaparecer um ou dois anos depois com as mesmas testemunhas, confira os óbitos intermediários da paróquia, pois costuma ser o segundo casamento do mesmo viúvo (testado em 29/12/2026). O Archion tem também livros **católicos** do bispado de Trier (Bistumsarchiv Trier): a [lista de livros de cada paróquia](https://www.archion.de/en/alle-archive/rheinland-pfalz/bistumsarchiv-trier/bollendorf-st-michael) abre sem conta, e a ficha do livro pode dizer os anos de batismo, casamento e óbito, com as falhas. Veja isso antes de pagar: a imagem pede conta e [passe](https://www.archion.de/en/buy-access), 19,90 euros por 30 dias. Lido em 29/12/2026, só a lista de uma paróquia e a ficha de um livro, sem abrir imagem. Procure antes no FamilySearch, que é grátis. Dica de [henriquedpl](https://github.com/henriquedpl), no [PR 205](https://github.com/jotage0410/genealogia-brasil/pull/205).
- **Duas aldeias com o mesmo nome:** o [Meyers Gazetteer](https://www.meyersgaz.org) lista os lugares do Império Alemão. Escreva o nome da aldeia: cada resultado traz a cadeia inteira, do distrito (*Kreis*) à província. Compare com o que diz o papel do Brasil antes de abrir qualquer livro. Em 28/12/2026, uma aldeia que procuramos apareceu duas vezes, uma no Reno e outra na Prússia Oriental. Dica de [henriquedpl](https://github.com/henriquedpl), no [PR 182](https://github.com/jotage0410/genealogia-brasil/pull/182).
- **Uma busca em várias bases:** a [Metasuche da CompGen](https://meta.genealogy.net/), grátis e sem conta, procura de uma vez em árvores (GEDBAS), livros de família das aldeias (*Ortsfamilienbücher*), listas de endereços, lápides e outras. Preencha o sobrenome e o lugar, e espere todas as caixas ficarem verdes. Exemplo inventado: `Curiomann` com `Vogelheim`. *Engana* porque o zero vale pouco: ela não lê os livros de igreja, e uma das bases, a DES, só funciona sem o lugar. Em 28/12/2026 um sobrenome comum em Trier trouxe vários resultados, quase todos de 1901; na aldeia pequena deu zero, embora a família tenha vivido lá. Dica de [henriquedpl](https://github.com/henriquedpl), no [PR 182](https://github.com/jotage0410/genealogia-brasil/pull/182).
- **Direto no GEDBAS:** a [busca do GEDBAS](https://gedbas.genealogy.net/), grátis e sem conta, abre árvores de pesquisadores da Alemanha. Procure o sobrenome com a aldeia, abra a ficha e veja a fonte: muitas citam o livro de famílias da aldeia (*Familienbuch*), que não está na internet. Exemplo inventado: `Curiomann`, em `Vogelheim`, traz os pais e o dia do casamento. *Engana* porque é árvore, não registro: anote como provável, com o nome do livro citado. Teste antes com uma família que você sabe que está lá. Em 28/12/2026 achou famílias do Mosela e do Sarre que batiam com papéis do Brasil; em uma aldeia do Sarre, com dezenas de fichas dos mesmos sobrenomes, os casais procurados não estavam. Dica de [math251](https://github.com/math251), no [PR 217](https://github.com/jotage0410/genealogia-brasil/pull/217).
- **Portos de embarque:** grande parte saiu por **Hamburgo** (listas preservadas desde 1850, disponíveis em bases indexadas como Ancestry e microfilmes no FamilySearch) ou por **Bremen** (parte destruída na guerra; índices sobreviventes e reconstruídos em [passagierlisten.de](https://www.passagierlisten.de)).
- **No Brasil:** cruze com o [Instituto Martius-Staden](https://acervo.martiusstaden.org.br/Default.aspx), o AHRS (Rio Grande do Sul), o APESC (Santa Catarina), o DEAP (Paraná) e os livros das igrejas evangélicas (IECLB/IELB) das colônias.
- **Mudança de fronteira:** parte da antiga Prússia, Pomerânia e Silésia hoje fica na **Polônia** ou na Rússia. Os livros antigos dessas regiões costumam estar nos arquivos estatais poloneses.

Escrito por [brunomartinsmv](https://github.com/brunomartinsmv), no [PR 27](https://github.com/jotage0410/genealogia-brasil/pull/27). Em 27/12/2026 ele viu quais endereços abrem. **Ninguém fez ainda uma busca com nome aqui.** Se você fizer, conte o que deu.

### Alemanha: o porto de Bremen, com as partidas para o Brasil
Serve para quem veio da Alemanha, da Polônia ou de outro país do leste **entre 1920 e 1939**, com algumas listas de 1907 a 1914. A lista de saída pode dizer a cidade onde a pessoa morava, que a lista de chegada daqui muitas vezes não diz.

A [base de Bremen](https://public-juling.de/passagierlisten/) tem 738 mil passageiros. É grátis, sem conta, em alemão e inglês.

1. Em **Familienname**, escreva o sobrenome e clique em *Suchen*. Marque *Soundex* para achar grafias parecidas.
2. Cada linha diz o nome, o lugar de onde vinha, o dia, o navio e o porto de destino.
3. Clique no navio. A lista traz idade, estado civil, última residência (*Bisheriger Wohnort*), nacionalidade e profissão. Veja quem viajou junto.
4. O nome não veio, mas você sabe o mês da chegada? Abra [**Zielhäfen**](https://public-juling.de/passagierlisten/listen.php?submit_search=zielhaefen&lang=de) (portos de destino). Há Rio de Janeiro, Santos, São Francisco do Sul, Rio Grande, Porto Alegre, Paranaguá e outros. Abra a partida de duas a quatro semanas antes e leia a lista inteira.

**Exemplo inventado:** Rita Curiowski desceu em Santos em maio de 1927, e o papel diz só "polonesa". Em Bremen, um navio saiu para Santos em abril. A lista traz "Curiowski, Rita, 22", com a aldeia onde morava.

*Engana* porque quase tudo de antes de 1920 se perdeu. O próprio site conta que Bremen jogou fora as listas até 1907 e que outras queimaram na guerra. Do período de 1920 a 1939 restam 3.017 listas, de mais de 4.500. Zero não prova nada. *Wohnort* é onde a pessoa morava, e não onde nasceu. Há também brasileiros voltando de viagem. E criança dos anos 1930 pode estar viva: não pesquise.

Testado em 30/12/2026: um sobrenome comum trouxe resultados de 1907 a 1928; o porto de Santos mostrou cerca de 240 partidas, de 1907 a 1938, a maioria de 1925 a 1935; e abrimos uma lista. Não comparamos com a chegada no Brasil. O prazo de duas a quatro semanas de viagem é estimativa nossa. Dica de [Avila237](https://github.com/Avila237).

### Alemanha: o índice das igrejas católicas, pelo nome dos pais
Serve quando os papéis do Brasil já dizem os pais do imigrante e falta o batismo ou o casamento na Alemanha. O FamilySearch tem índices de livros católicos alemães, grátis, com conta. Duas coleções que usamos:

- *Germany, Rhineland, Diocese of Trier, Catholic Church Records, 1543-1958*: Hunsrück, Mosela e Sarre. É a mesma que [aparece em alemão](../fontes/rio-grande-do-sul.md) como *Bistum Trier*.
- *Germany, Baden, Archdiocese of Freiburg im Breisgau, Catholic Church Records, 1463-1931*: Baden.

Procure também em *Germany, Births and Baptisms*, *Germany, Marriages* e *Germany, Deaths and Burials*: o mesmo assento pode estar só em uma delas.

1. Abra a [busca de registros](https://www.familysearch.org/pt/search/record/results). **Deixe em branco o nome do imigrante.** Preencha o nome dos pais dele, com o sobrenome de solteira da mãe, e `Germany` no lugar. Podem vir vários filhos do casal, e o seu entre eles, mesmo com o nome escrito de outro jeito.
2. Veio pouco? Tire o sobrenome do pai e tente outras grafias do da mãe.
3. Os nomes estão em latim, e a forma dos pais muda: "filho de Johann" vira `Joannis`. `Petri` é Peter, `Jacobi` é Jakob, `Nicolai` é Nikolaus.
4. O casamento muitas vezes diz os pais do noivo e os da noiva. Com esses nomes, faça a mesma busca de novo, um casal por vez, e suba uma geração.
5. Leia todos os filhos. Dois com o mesmo nome? Procure o óbito do primeiro. Era comum dar ao bebê o nome do irmão morto, e o seu pode ser o segundo ou o terceiro.
6. Confira com outra fonte: a lista de emigrantes, o aviso no jornal, o livro de famílias da aldeia.
7. A imagem pode não abrir em casa. Anote o endereço do registro e o número do filme e da imagem, e veja [como usar um centro FamilySearch](03-familysearch-buscar.md).

**Exemplo inventado:** o casamento de Bento Curiomann, no Brasil, diz que ele era filho de Pedro Curiomann e Rita Jatobach. A busca por `Bento Curiomann` dá zero. A busca só com os pais, `Peter Curiomann` e `Rita Jatobach`, traz `Benedictus Curioman`, de Vogelheim, e seis irmãos.

*Engana* de quatro jeitos. É índice: sozinho, é pista. Só sobe para provável quando outro papel bate, como o dia do nascimento ou o mesmo casal num documento do Brasil. Provado, só com a imagem lida. Quem indexou às vezes troca o homem pela mulher no casamento, corta o sobrenome ou põe só "Rhineland" no lugar da aldeia. Aldeia pequena tem casais quase iguais: compare os dois nomes, o lugar e a data. E faltam livros e anos: não achar não prova nada. Para saber se o erro é da busca, procure do mesmo jeito um casal que você já achou.

Testado em 31/12/2026, com 14 grupos de casais conhecidos por papéis do Brasil: em nove apareceu pelo menos um registro que batia. Em dois batismos, o dia era o mesmo do aviso de morte publicado no Brasil. Um batismo que não vinha pelo nome veio pelo nome dos pais. Nos três registros em que tentamos, a imagem não abriu em casa.

### Alemanha: quando o código do lugar zera a busca no anuário

Uma certidão brasileira diz a cidade e a profissão do imigrante? O anuário de endereços (*Adressbuch*) pode indicar em que rua procurar a família antes da partida.

1. No [GOV](https://gov.genealogy.net/), escreva o lugar em *Ortsname* e clique em *Suche*. Na coluna *Typ*, distinga a povoação (*Stadt*, *Siedlung*) da paróquia (*Kirchspiel*) e do distrito eclesiástico (*Dekanat*). Anote o código da povoação em *GOV-Kennung*.
2. Nos [anuários](https://adressbuecher.genealogy.net/), escolha a cidade e o ano. Procure primeiro sem preencher *GOV identifier*. Use *Family name* para o sobrenome ou *Occupation* para a profissão em alemão e clique em *Search*. Repita com o código da povoação.
3. Se o resultado sumir, retire o código e confira a localidade das entradas. A cobertura varia por ano e município. Pessoas da mesma casa podem ficar de fora.

**Exemplo inventado.** Bento Jatobá era padeiro. Procure *Bäcker* no ano anterior à viagem, anote o endereço e confira quem aparece ali no ano seguinte. Morar junto não demonstra parentesco.

**Controle em 29/12/2026.** No [anuário de Schwäbisch Hall de 1938](https://adressbuecher.genealogy.net/search?bookId=e89a9fd3-0236-4548-93b6-ea3f17384036), *Bäcker* trouxe 33 entradas sem código e 28 com a [povoação](https://gov.genealogy.net/item/show/SCHALLJN49UC). O código do *Dekanat* de mesmo nome deu zero. Consulta gratuita, sem login ou código de verificação no teste. Dica de [carloshbcabral](https://github.com/carloshbcabral), no [PR 348](https://github.com/jotage0410/genealogia-brasil/pull/348).

### Alemanha: ele se inscreveu no consulado?
O consulado alemão mantinha um livro com os alemães que moravam na região, a **matrícula consular** (*Konsulatsmatrikel*). Serve para achar o imigrante já no Brasil e para quem pensa em cidadania. Pela [página oficial alemã](https://brasil.diplo.de/br-de/service/staatsangehoerigkeit/konsulatsmatrikel/2600664), quem emigrou antes de 1904 perdia a cidadania depois de 10 anos fora, e a inscrição evitava isso.

1. Abra a [página oficial](https://brasil.diplo.de/br-de/service/staatsangehoerigkeit/konsulatsmatrikel/2600664). Ela traz os índices de nomes de Porto Alegre, Joinville, Rio de Janeiro, Santos, São Paulo, Recife, Belém e Juiz de Fora. Grátis e sem login.
2. Escolha o consulado da região. Belém, Joinville, Juiz de Fora, Recife e Rio de Janeiro vêm em planilha: abra e procure o sobrenome com Ctrl+F. A primeira linha pode já ser um nome, e não o título. Porto Alegre, Santos e São Paulo vêm em PDF. O de Porto Alegre, de 1873 a 1941, são quatro, por letra: A-F, G-K, L-R e S-Z.
3. **Nos PDFs, Ctrl+F não funciona: é foto de letra de mão.** São sete arquivos. Leia a letra inteira, porque dentro dela os nomes seguem a ordem dos volumes, não o alfabeto. Amplie bem e vá até a borda direita, onde fica o número da matrícula. Número riscado? Veja a sequência nas linhas vizinhas. O de Santos traz o lugar de nascimento (*Geburtsort*), que separa quem tem o mesmo nome. Os de Porto Alegre e São Paulo só trazem nome e número: confira no *invenio*.
4. Achou? Anote o volume (*Bd.*) e a página (*S.*) ou o número (*N.º*). Quase todo índice só dá o nome: os dados ficam no livro original. A mesma página leva ao *invenio*, a busca do arquivo alemão, sem cadastro, que inclui também Bahia, São Francisco do Sul e Rio Grande do Sul. Essa busca, não testamos.

Exemplo inventado: Bento Jatobá procura o bisavô Karl Kurió e lê toda a letra K, porque Kurió pode vir antes de Kaiser. Acha "Kurió, Karl, Bd. II, S. 40". Em Santos, vê dois "Karl Kurió" e descarta os dois pelo *Geburtsort*.

**Era de Santa Catarina?** Veja antes se o livro da região ainda existe, e só depois pense em pagar assessoria.
1. Abra o [invenio](https://politisches-archiv.diplo.de/invenio/login.xhtml) e clique em **Direktzugang: Suche ohne Anmeldung** (sem cadastro). Feche o aviso.
2. À esquerda, abra *3. Amtsbücher*, *AB 2 Matrikel und Passregister des Deutschen Reiches*, *Amerika*, *Brasilien* e o grupo com a letra da cidade.
3. Clique na cidade para ver os anos. *Digitalisat anzeigen* abre as imagens, em outra janela.

De Santa Catarina só há Joinville (matrículas de 1914 a 1939 e passaportes de 1934 a 1939) e São Francisco do Sul (passaportes de 1928 a 1942). Blumenau, Desterro e Florianópolis não estão na lista. Exemplo inventado: Rita Curió, de Blumenau, abre o grupo A-D, só vê Bahia e Belém e já sabe que o livro de lá não está ali.

O livro sumiu? Isso não livra a família de provar a inscrição: foi o que decidiu um [tribunal alemão em 06/06/2012](https://de.openlegaldata.io/case/ovgnrw-2012-06-06-19-a-117011) (OVG NRW, 19 A 1170/11), no caso de uma família de Brusque. Para o filho nascido no Brasil, os 10 anos contaram dos 21 anos dele. Visto em 29/12/2026: abrimos os grupos A-D, E-K e S-Z e as fichas das duas cidades; as imagens, não lemos. Dica de [patrickbatista42](https://github.com/patrickbatista42).

*Engana* porque muita gente nunca se inscreveu, e livros de vários consulados se perderam. Não achar não quer dizer que a pessoa não era alemã. E achar não garante cidadania: quem decide é o órgão alemão.

Testado em 28/12/2026: três letras inteiras do índice de Porto Alegre, lidas na imagem. Os nomes procurados não estavam lá. Os outros consulados e o pedido do livro original, não testamos. Dica de [jefterxavier](https://github.com/jefterxavier).

### Inglaterra: o batismo no FreeREG, sem conta
O [FreeREG](https://www.freereg.org.uk/search_queries/new) é uma base de transcrições de livros de igreja, feita por voluntários. Serve quando a busca do FamilySearch não traz o batismo do inglês que veio para o Brasil. A ficha dá os pais, o ofício do pai e, às vezes, o sobrenome de solteira da mãe. Grátis, sem conta e sem a foto do livro.

1. Em "Surname", ponha só o sobrenome. Em "First year" e "Last year", um intervalo folgado.
2. Em "County", escolha o condado. Em "Record type", marque "Baptism". Clique em "Search".
3. A mesma linha traz dois nomes? É a mesma criança, e o segundo leva o sobrenome do outro lado da família, em geral o da mãe.
4. Clique em "View" e anote os pais e o ofício ("Father occupation"). Abra também os irmãos: a mãe igual confirma o casal, mesmo quando o pai muda de ofício.
5. Clique no nome da igreja: a página mostra quantos registros há por década.

Exemplo inventado: "Bento ASHDOWN / Bento REED", 1825, filho de John Ashdown, açougueiro, e Mary Reed. Em 1830, a irmã Rita tem os mesmos pais, e ele já é professor.

*Engana* porque é transcrição, com letra trocada, e há igreja com décadas quase vazias: zero não prova nada. Confira no livro antes de dar como provado. Testado em 31/12/2026, em Suffolk: só com o sobrenome, o condado e os anos de 1822 a 1840 vieram 231 resultados, e o batismo de 1825 estava lá. Dica de [gustoleao](https://github.com/gustoleao), na issue [1169](https://github.com/jotage0410/genealogia-brasil/issues/1169).

### Holanda: quem morreu no porto, antes de embarcar
Muito alemão vinha para o Brasil por um porto holandês. Se alguém morria ali, ou no navio ainda parado, o óbito podia ficar no registro civil holandês. Serve quando a família chega aqui com o pai ou a mãe **sozinho com filhos pequenos** e ninguém sabe o porquê.

1. Na lista de chegada no Brasil, anote o sobrenome, o ano e se falta o marido ou a mulher.
2. Abra o [Open Archives](https://www.openarchieven.nl), que junta índices de arquivos da Holanda. A busca é grátis e sem login. O site tem versão em inglês.
3. Escreva o sobrenome e o ano na mesma caixa: `Jatobá 1827`. Repita com o ano anterior e com outras grafias.
4. Em **Source type**, escolha *Civil registration deaths*, os óbitos. Em **Place**, veja se há cidade de porto, como Den Helder.
5. Abra a ficha. **Deceased** é quem morreu, com idade e terra natal. **Partner** é o marido ou a mulher. **Remark** é a observação: ali pode estar o nome do navio.
6. Compare idade, terra natal e filhos com o que você já tem. Só o nome não basta.

Exemplo inventado: Bento Jatobá chega a uma colônia do Sul em dezembro, com três filhos e sem mulher. O site traz Rita Curió, mulher de Bento Jatobá, morta em junho daquele ano em Den Helder, "a bordo do navio tal".

*Engana:* é índice, feito por outra pessoa, e o nome da aldeia alemã pode vir torto. A foto depende do arquivo de origem e pode não abrir. O navio da morte pode não ser o que chegou ao Brasil. Não achar não prova nada: a pessoa pode ter morrido no mar, ou o livro pode não estar no índice.

Testado em 28/12/2026, com um sobrenome e o ano de 1827: vieram 21 resultados, e um deles era o óbito procurado, com idade, terra natal, marido e navio. A foto não abriu. Não testei outros anos. Dica de [bruschu](https://github.com/bruschu), no [PR 103](https://github.com/jotage0410/genealogia-brasil/pull/103).

### Holanda: alemães anotados na fronteira, de 1823 a 1828
Serve quando a lista de chegada diz só "Prússia" ou "Alemanha" e você quer a **aldeia**, o **navio** ou o motivo de faltar gente na família.

O livro [*Durch Holland nach Brasilien*](https://www.martiusstaden.org.br/images/conteudo/325_30624_134306.pdf), de Friedrich Hüttenberger (2024), traz nomes de alemães anotados na Holanda a caminho da América. É um PDF grátis de 50 páginas, em alemão, sem login. Há listas de 1823, 1825, 1827 e 1828.

1. Na lista de chegada no Brasil, anote o sobrenome, o dia e os nomes dos filhos.
2. Abra o PDF e procure o sobrenome com Ctrl+F. Não veio? Teste outras grafias: os nomes foram escritos de ouvido.
3. Ao lado do nome, `F+4` quer dizer mulher e mais quatro pessoas. O número pequeno colado ao sobrenome leva à nota, em geral no pé da mesma página.
4. Leia a nota: `*` é nascimento, `+` é morte, `F` é a mulher, `Ki` são os filhos, `SL` é a chegada a São Leopoldo. `Hb.56-77` é a página 56, número 77, do registro de entrada da colônia (códice C-333).
5. Veja no começo da lista, ou na nota, qual foi o navio.
6. Faltou alguém na chegada? Procure o óbito no porto, como na seção anterior.

Exemplo inventado: Bento Jatobá chega a São Leopoldo em dezembro, com dois filhos e sem mulher. A lista de junho diz `JATOBÁ Bento, F+4`. A nota dá a aldeia e conta que a mulher e dois filhos morreram na viagem.

*Engana:* é livro, não o papel. O dia da chegada e parte dos filhos vêm do registro da colônia: bater com ele **não é uma segunda prova**. O ano de nascimento pode ter sido calculado pela idade. O autor às vezes supõe quem é a pessoa e avisa com *wohl* ou *vermutlich*, "provavelmente". Quem saiu por Hamburgo ou Bremen não está ali, e faltam os anos de 1824 e 1826.

Testado em 28/12/2026, com uma família de 1827: vieram a lista da fronteira, o navio, a aldeia e as mortes na viagem. O sobrenome da mulher e o ano de nascimento do marido não batiam com outras fontes. Procurei outros sobrenomes de imigrantes e vários não estavam. Dica de [bruschu](https://github.com/bruschu), no [PR 157](https://github.com/jotage0410/genealogia-brasil/pull/157).

### Holanda: como separar navios com nomes parecidos
A [MarHisData](https://www.marhisdata.nl/), base de uma fundação holandesa, reúne registros de navios mercantes desde 1813, com maior cobertura dos que navegaram sob bandeira holandesa. Serve para conferir a história do navio, não só a lista dos passageiros.

1. Abra o site, escolha **Schip** (navio) nas opções de busca, ou [a busca de navios](https://www.marhisdata.nl/zoeken&s=schip). Procure pelo nome e variações; se precisar, procure o capitão em **Gezagvoerder**.
2. Abra a ficha e compare as datas, o capitão, o porto, os nomes anteriores e a bandeira. Em **Algemene informatie** (informações gerais) ficam notícias de época; em **Akten** (atos), transcrições com a referência ao arquivo.
3. Anote o jornal e a data para procurar o original no [Delpher](https://www.delpher.nl/) ou o ato no arquivo indicado.
4. Compare a viagem com o manifesto de passageiros e o registro de chegada à colônia. Uma troca de navio no Rio de Janeiro pode explicar divergências.

Exemplo inventado: o manifesto de Bento Jatobá traz o veleiro Cedro, mas uma lista posterior diz Cedro Azul. Compare os capitães e as datas, sem concluir que são o mesmo navio só pelo nome.

*Engana:* a ficha é uma compilação. Uma notícia de chegada de navio não diz que determinada pessoa desembarcou, e as quantidades de passageiros podem variar conforme a fonte. A bandeira, o porto de saída e o local de registro do navio também são informações diferentes. Testado em 31/12/2026: a ficha de um navio de 1825 trouxe a transcrição da matrícula, o capitão, o porto de saída e notícia de chegada ao Rio. Os atos e jornais originais ainda não foram lidos.

### Holanda: a criança do navio com outro sobrenome
Serve quando a lista de chegada traz uma família holandesa e, no meio dela, uma criança com **outro sobrenome**. Ela pode ser filha do primeiro marido da mãe. Na Holanda, a criança continuava com o sobrenome do pai morto, e a viúva aparecia nos registros com o nome de solteira.

1. Na lista, anote o sobrenome do chefe, o da criança e a idade dos dois. Veja também a idade do filho mais velho do casal: o segundo casamento costuma ser de pouco antes.
2. No [Open Archives](https://www.openarchieven.nl), grátis e sem conta, busque os dois sobrenomes juntos, com `&` no meio: `Sabiá & Jatobá`.
3. Procure o **casamento** (*Huwelijk*) do chefe. A noiva viúva costuma ter o nome do marido morto no ato: *weduwe van* quer dizer "viúva de".
4. Com o nome da mãe e o do primeiro marido, procure o **nascimento** (*Geboorte*) da criança e o **óbito** (*Overlijden*) do pai.
5. Abra a foto, quando houver, e confira a idade da criança com a da lista.

**Exemplo inventado:** em 1862 chega Simão Sabiá, com a mulher, dois filhos pequenos e Rita Jatobá, de 9 anos. A busca `Sabiá & Jatobá` traz o casamento de Simão, em 1856, com a viúva de Bento Jatobá. Rita nasceu em 1853, filha de Bento.

**O nome mudava aqui.** O apelido holandês virava o nome inteiro, na forma do padre: *Grietje* é Margaretha e *Trijntje* é Catharina. Procure pelas duas formas.

*Engana* porque a criança também pode ser sobrinha, órfã ou criada. Só o papel diz. O óbito do pai pode estar em outra cidade, ou não estar no índice. E nem todo arquivo mostra a foto. Um deles parou de responder depois de vários pedidos seguidos: vá devagar, um registro de cada vez.

Testado em 30/12/2026, com uma família: o segundo casamento, o nascimento da criança e o óbito do pai apareceram, e foram lidos na imagem. A busca com `&` também foi testada com dois sobrenomes comuns. Dica de [Avila237](https://github.com/Avila237).

### Polônia: do índice ao livro
Se a busca pelo nome não trouxer nada, procure a paróquia. O índice de nomes pode cobrir menos anos que as imagens. Para a mesma vila, confira a religião e a época antes de escolher o livro.

1. Na [busca da Geneteka](https://geneteka.genealodzy.pl/index.php?rid=9680&w=07mz&op=gt), escolha a paróquia e a aba do ato: Urodzenia (nascimentos), Małżeństwa (casamentos) ou Zgony (óbitos). Confira o ano nos [registros indexados](https://geneteka.genealodzy.pl/rejestry.php?lang=pol&w=07mz). Nos [planos da Mazóvia](https://geneteka.genealodzy.pl/plany.php?wo=MZ), use Ctrl+F para localizar o arquivo pela paróquia. As datas dos planos podem estar desatualizadas.
2. No [catálogo da GenBaza](https://genbaza.pl/metryki), escolha o arquivo, procure a paróquia e confira a religião. Para Nowy Secymin, abra **AP_Grodzisk Mazowiecki-73** e [Secymin ewangelickie](https://genbaza.pl/metryki/zecrak9w41/ap-grodzisk-mazowiecki-73/secymin-ew), a paróquia evangélica. Escolha o intervalo e o ano. U indica nascimentos, M casamentos e Z óbitos.
3. Procure a lista alfabética no fim da seção de nascimentos (`SkU`), casamentos (`SkM`) ou óbitos. Ela pode começar na imagem do último registro. Anote o número do **ato**, que pode ser diferente da posição na lista e do número da imagem. Se não houver lista, folheie os atos daquele tipo no ano escolhido.
4. Se as miniaturas indicarem intervalos de atos, abra o que inclui o seu. Se mostrarem só números de imagens, avance ou volte pelos números dos atos na margem. Confira o nome da pessoa ou do casal e compare os dados disponíveis, como data, aldeia e nomes dos pais, quando constarem. Se o nascimento foi em dezembro, veja também o livro do ano seguinte.

Exemplo inventado. Rita Curió procura o casamento dos bisavós. A lista remete ao ato 5. Ela abre a miniatura `05-06` e confere os dois cônjuges antes de anotar os pais.

**Controle em 27/12/2026.** Para Nowy Secymin, os planos citavam nascimentos a partir de 1868, mas a relação de registros indexados indicava 1857 a 1920. Confira o ano desejado mesmo dentro do intervalo. Na GenBaza, abrimos grátis e sem login o índice de 1864 em polonês e atos de 1874 em russo. Se atingir o limite diário de imagens para visitantes, anote onde parou e volte outro dia. Isso não indica uma lacuna no livro. Respeite as [regras de consulta](https://genbaza.pl/en/regulamin). Dica de [carloshbcabral](https://github.com/carloshbcabral), no [PR 36](https://github.com/jotage0410/genealogia-brasil/pull/36).

**Polônia: o livro de moradores não está na comuna?** Uma [regra de 1930](https://eli.gov.pl/api/acts/DU/1930/653/text/O/D19300653.pdf#page=10), no § 54, deixava guardar esses livros no distrito. No [Szukaj w Archiwach](https://www.szukajwarchiwach.gov.pl/), abra o fundo do distrito e procure *księgi ludności* (livros de moradores), *protokół* (ata) e *rewizja* (inspeção). A ata da inspeção pode listar os livros que existiam. *Engana:* a guarda no distrito não era obrigatória, e o título do volume não garante que a aldeia esteja nele. Testado em 30/12/2026, na regra e nos títulos das inspeções.

### Polônia: quando a paróquia desaparece do índice de casamentos

O [Poznan Project](https://poznan-project.psnc.pl/) reúne casamentos da Grande Polônia histórica de 1800 a 1899. Se o índice termina logo antes do casamento procurado, veja se outra paróquia passou a atender a vila.

1. Abra [Zawartość](https://poznan-project.psnc.pl/page.php?page=content) (conteúdo) e escolha o *powiat* (distrito) de 1890. Em *Typ*, K indica registro católico, E evangélico e S civil.
2. Compare *Zakres lat* (anos cobertos) com *Inne* (observações). Se houver incorporação, procure a paróquia sucessora. Confira se cidade e aldeias têm listas separadas.
3. Volte a *Wyszukiwanie rozszerzone* (busca avançada). Em *Dane obojga małżonków*, procure pelos prenomes dos dois noivos se o sobrenome mudou no Brasil. Em *Rozwiń*, ajuste *Zakres czasowy* (período) e *Rodzaj akt* (tipo de registro). Clique em *Wyszukaj*.

**Exemplo inventado.** Bento Jatobá e Rita Curió teriam casado em 1834 na região de Gniezno. A lista de São Pedro termina em 1833. A observação remete à Santíssima Trindade. Se moravam numa aldeia, confira também a lista marcada com V.

**Controle em 29/12/2026.** Na [tabela de Gniezno](https://poznan-project.psnc.pl/page.php?page=content_gniezno), *św. Piotra* tem 379 entradas de 1808 a 1833. A indicação *Komplet* vale para esse intervalo. Veja *św. Trójcy* depois da incorporação. Tabela e formulário consultados gratuitamente, sem login nem código. Não foi feita busca nominal. Dica de [carloshbcabral](https://github.com/carloshbcabral), no [PR 350](https://github.com/jotage0410/genealogia-brasil/pull/350).

**Só sabe o nome de solteira da mãe?** A busca por sobrenome do Poznan Project acha o nome também entre os pais dos noivos. Serve quando um papel daqui ou da Polônia russa diz só "viúva de Fulano, nascida Tal, natural de Posen": os casamentos dos filhos dela aparecem e, neles, o nome do marido.

1. Escreva o sobrenome de solteira na busca simples (*Wyszukiwanie proste*). O site aceita grafia parecida: o padrão é 80%.
2. Leia, em cada resultado, as linhas *ojciec* (pai) e *matka* (mãe) dos dois noivos. O sobrenome achado vem marcado com a porcentagem.
3. Apareceu o aviso de resultados demais? Abra a busca avançada e estreite pelo período e pelo lugar, em *Rozwiń*. Ali há também uma caixa para procurar o sobrenome das mães (*Przeszukaj również nazwiska matek*).
4. Anote paróquia, número e ano. *Akt oryginalny* leva à imagem, quando o arquivo tem.

**Exemplo inventado.** Rita Curió morreu viúva de um Jatobá, e o papel não diz o primeiro nome dele. A busca por Curió traz o casamento de Bento Jatobá, "ojciec: Tomé Jatobá, matka: Rita Curió".

**Controle em 30/12/2026.** Na busca simples, grátis e sem login, um sobrenome raro trouxe 1 casamento exato e 94 de grafia parecida, vários deles achados pelo nome da mãe; um sobrenome comum trouxe 209 exatos e o aviso de resultados demais. A caixa das mães, na busca avançada, não foi testada. *Engana:* nem todo termo traz os pais, o índice cobre cerca de três quartos dos casamentos de 1800 a 1899, e a grafia parecida mistura sobrenomes diferentes. O rodapé do site proíbe baixar os dados de forma automática: faça poucas buscas, uma por vez, sem copiar listas inteiras; se for preciso mais, quem busca é a pessoa, à mão.

### Polônia e Ucrânia: que império era
Entre 1795 e 1918 a Polônia não existia como país independente: seu território estava dividido entre os impérios **Austro-Húngaro (Galícia)**, **Russo** e **Prussiano**. Por isso, imigrantes poloneses e ucranianos que entraram no Paraná, em Santa Catarina e no Rio Grande do Sul frequentemente aparecem nas listas de navio e certidões como **"austríacos"**, **"russos"** ou **"alemães"**.

- **Índices gratuitos:** [Geneteka](https://geneteka.genealodzy.pl) (mantido pela Sociedade Genealógica Polonesa). **Escolha sempre a província** (*województwo*), no campo "Teren": sem ela, o site dá zero para qualquer nome. Antes de acreditar num zero, busque um sobrenome comum, como Kowalski, na mesma província e no mesmo tipo de ato. Não sabe a província? Teste uma por uma e anote. Exemplo inventado: "Jatobski" dá zero sem província, e Kowalski também; em Lublin, vêm três batismos. *Engana* porque onde o controle traz muito pouco o zero não diz nada. Testado em 30/12/2026: Kowalski deu 0 batismo sem província, 472 em Opole, 12.762 na Silésia e só 2 na Baixa Silésia. Dica de [rafaelperoco](https://github.com/rafaelperoco), na issue [665](https://github.com/jotage0410/genealogia-brasil/issues/665). Teste também o sobrenome sem sufixo feminino (`-ska` / `-ski`, `-owa` / `-ic`).
- **Imagens oficiais:** [Szukaj w Archiwach](https://www.szukajwarchiwach.gov.pl), dos Arquivos Estatais da Polônia (retornou HTTP 403 para programa em 27/12/2026; abrir no navegador). Para partes da antiga Galícia e áreas católicas, confira também o [Matricula Online](https://data.matricula-online.eu).
  - **O link de uma imagem falhou?** Isso não quer dizer que o livro não tem imagem. Abra a ficha do livro no [Szukaj w Archiwach](https://www.szukajwarchiwach.gov.pl) e olhe **Skany**. **Skany (0)** quer dizer que a ficha não tem imagens. Com outro número, abra uma miniatura. Exemplo inventado: o link antigo da folha de Rita Curió falhou, mas a ficha diz **Skany (20)**. Abra a miniatura 7 e confira o número da folha no papel, porque a capa também conta. Testado em 29/12/2026: um link direto falhou, e as imagens abriram pela ficha. *Engana:* a conexão também tinha mudado no teste, então o site pode só ter falhado naquela hora. Dica de [rugged97](https://github.com/rugged97), no [PR 407](https://github.com/jotage0410/genealogia-brasil/pull/407).
  - **Polônia** · [Szukaj w Archiwach](https://www.szukajwarchiwach.gov.pl/). A página de cada fundo diz quantos volumes ele tem. Conte os títulos que aparecem na tela. Exemplo inventado: o fundo diz 70 e a tela mostra 67. Não conclua que três livros se perderam: podem só não estar descritos ainda. Escreva ao arquivo e peça a lista completa (*Spis roboczy*, o inventário de trabalho). (30/12/2026)
- **Igrejas no Brasil e na origem:** poloneses costumavam ser católicos latinos; ucranianos, greco-católicos ou ortodoxos. Em assentos antigos, a letra pode estar em latim, alemão, polonês ou cirílico (russo/ucraniano).
- **No Brasil:** comece pelos PDFs da *Coleção Pontos de Acesso* do DEAP ([fontes/parana.md](../fontes/parana.md)), pelo índice do APESC (Santa Catarina) e pelo AHRS ([fontes/rio-grande-do-sul.md](../fontes/rio-grande-do-sul.md)).

Escrito por [brunomartinsmv](https://github.com/brunomartinsmv), no [PR 27](https://github.com/jotage0410/genealogia-brasil/pull/27). Em 27/12/2026 ele viu quais endereços abrem. Na Geneteka já buscamos com nome. Nos outros, ainda não: se você fizer, conte o que deu.

### Volínia: família alemã que chegou como "russa"
A Volínia fica hoje no noroeste da Ucrânia. No século 19 era do Império Russo e recebeu muitos alemães, em boa parte vindos da Polônia. Serve quando a família falava alemão, era luterana e o papel do Brasil diz "Rússia", "Polônia" ou "Volínia".

A sociedade SGGEE tem três índices de livros luteranos da Volínia, de Kiev e da Podólia. A busca é grátis e sem conta, em inglês: [nascimentos e confirmações](https://sggee.org/stpete/birth/search), [casamentos](https://sggee.org/stpete/marriage/search) e [óbitos](https://sggee.org/stpete/death/search).

1. Comece por nascimentos. Escreva o sobrenome em **Surname** e clique em **Search**.
2. Veio gente demais? Junte o nome do pai (*Father's Given Name*) ou o sobrenome de solteira da mãe (*Mother's Surname*).
3. Não veio? Tire o sobrenome e busque pelo nome do pai com o da mãe. O sobrenome alemão mudava muito quando passava pelo russo e pelo polonês.
4. Anote a aldeia (*Birth Place*), a paróquia (*Parish*) e os pais. Repita com os irmãos.
5. A linha tem link do **AGAD**, o arquivo de Varsóvia? Ele leva à foto da página do livro. Leia ali antes de concluir.
6. A família veio da Polônia antes? Veja também as **confirmações** de Rożyszcze, na base de nascimentos: podem dizer onde o jovem nasceu.

**Exemplo inventado:** Bento Curiomann casou no Paraná, e o papel diz "natural da Rússia", filho de Simon e Rosine. Na base, `Curiomann` dá zero. A busca por pai `Simon` e mãe `Rosine` traz três irmãos "Kuriemann" da mesma aldeia. A foto do livro confirma os pais.

*Engana* porque o índice só tem livros luteranos: família católica ou batista fica de fora. As cópias que foram para São Petersburgo param em 1885, os livros de Varsóvia começam em 1862, e faltam anos nos dois. Zero não prova nada. Muitos registros não têm foto, só o número do filme. Aldeias diferentes tinham o mesmo nome.

Testado em 30/12/2026: um sobrenome comum trouxe 287 páginas de nascimentos, e os links do AGAD abriram uma página de nascimento e uma de casamento. Um dos servidores de fotos não respondeu: tente outro dia. A cobertura dos livros vem da [página da SGGEE](https://sggee.org/research/databases.html). Dica de [Avila237](https://github.com/Avila237).
### Europa Central e Oriental: onde a família morava, no Archival.name
Serve quando a busca por nascimento e casamento parou. O [Archival.name](https://archival.name/) junta índices de registros de moradia, de endereço e de registro civil de arquivos da Europa Central e Oriental, dos séculos 19 e 20.

1. Busque o sobrenome, em mais de uma grafia, e a localidade.
2. A busca é grátis, mas a ficha completa só aparece com uma conta gratuita, que é a pessoa quem cria.
3. Anote o endereço, quem morava junto e a referência do arquivo.
4. Com a referência, procure o papel original.

Exemplo inventado: a busca por Jatobá numa cidade traz a transcrição de um registro de moradia, com o número da casa. Na mesma casa está um irmão que ninguém conhecia.

*Engana* porque é transcrição, e não o papel. Ela não cobre todos os países nem todos os anos por igual, e zero não prova nada. Por ter registros do século 20, pode citar gente viva: use só com quem já morreu.

Quem deu a dica achou ali parentes distantes em cidades que não conhecia. Em 30/12/2026 o site recusou programa: abra no navegador. Dica de [israelkitz](https://github.com/israelkitz), na issue [777](https://github.com/jotage0410/genealogia-brasil/issues/777).

### Ucrânia: da referência do arquivo de Kyiv ao filme do FamilySearch

Se a certidão brasileira aponta uma vila na Ucrânia, procure o livro pelo lugar e pelo ano. Quando já tiver a referência do arquivo, dá para procurar o número do filme sem saber como o nome foi escrito.

1. Na [lista de arquivos](https://searcharchives.net.ua/archives/), abra *Детальніше* (detalhes) da instituição que guarda o livro. Use *Загальний пошук* (busca geral) antes de restringir a *Пошук в оцифрованих справах* (só documentos digitalizados). Anote o arquivo, o fundo, o inventário e a unidade.
2. **Só para o arquivo histórico central de Kyiv (ЦДІАК)**, abra a [tabela do projeto com o FamilySearch](https://cdiak.archives.gov.ua/fs.php). Preencha *Фонд* (fundo), *Опис* (inventário) e *Справа* (unidade). Clique em *Знайти* (buscar).
3. Confira as três colunas, inclusive as letras no fim do número. Clique no DGS (número do grupo de imagens) da linha certa. Confira a capa do livro, a paróquia e os anos. A coluna *Дата* é do projeto.

**Exemplo inventado.** Para procurar o batismo de Rita Curió, a família anotou a unidade 1а. Copiar só o 1 pode levar a outro livro. Confira a letra cirílica na referência.

**Controle em 29/12/2026.** A [consulta por 1 / 1 / 1](https://cdiak.archives.gov.ua/project_data/search.php?fond_search=1&opys_search=1&sprava_search=1) trouxe oito linhas. A unidade 1 remete ao DGS 116922006 e a 1а ao 116917715. A consulta à tabela foi gratuita, sem login nem código. O acesso às imagens não foi testado. A ausência na tabela não exclui a existência do livro no arquivo. Dica de [carloshbcabral](https://github.com/carloshbcabral), no [PR 349](https://github.com/jotage0410/genealogia-brasil/pull/349).

### Galícia austríaca: família de rabino, no Meorei Galicia
Serve para família judia que conta ter um rabino da Galícia entre os antepassados. O [Meorei Galicia](https://meoreigalicia.com/) é a edição digital da enciclopédia de rabinos da Galícia, do rabino Meir Wunder. Tem 7.829 verbetes, um mapa com 1.237 lugares, lista de comunidades e árvores de família. É grátis e em hebraico.

1. Abra no navegador e ligue a tradução da página.
2. Busque o sobrenome em letras hebraicas, que o tradutor também escreve para você, ou entre pelo **mapa** e pela lista de comunidades.
3. No verbete, anote as cidades, as datas e os parentes citados.
4. Leve cada nome ao registro da época. Para saber que livros existem, veja os outros trechos sobre a Galícia neste guia.

Exemplo inventado: a família conta que Bento Curió era neto do rabino de uma vila galiciana. O verbete do rabino dá a vila, a época e o nome dos genros. Um deles pode ser o pai de Bento, e é o nascimento dele que se procura agora.

*Engana* porque só traz rabinos e as famílias deles, e a filiação vem de livro, não de registro. O tradutor também estraga nome próprio. Trate como pista.

Usado antes, em pesquisa própria, por quem deu a dica. Em 30/12/2026 a página abriu sem login, e os números são os que ela mostra; não foi feita busca de nome. Dica de [israelkitz](https://github.com/israelkitz), na issue [798](https://github.com/jotage0410/genealogia-brasil/issues/798).

### Galícia austríaca: o número no mapa é o da casa?

Se o batismo traz a aldeia e o número da casa, abra a [mapoteca do Gesher Galicia](https://maps.geshergalicia.org/) e procure a aldeia. Leia a descrição antes de ampliar. No [mapa de Mikulice](https://maps.geshergalicia.org/cadastral/mikulice-1849/), a medição é de 1849 e a impressão de 1852. Há números de parcelas de terreno e de construção, mas nenhum número de casa.

Para localizar uma casa nesse mapa, procure um cadastro da mesma época que associe a casa à parcela. Sem essa correspondência, use o mapa para reconhecer a aldeia e compare os números de casa entre os batismos. Dica de [carloshbcabral](https://github.com/carloshbcabral), no [PR 359](https://github.com/jotage0410/genealogia-brasil/pull/359).

### Romênia · conferir as folhas puladas pelo índice

Serve quando o nome está no índice do livro e a folha não aparece. No [Descoperă Arhivele Naționale](https://descopera.arhivelenationale.ro/), abra o livro da localidade e siga o número que o índice dá. O número salta de uma imagem para a outra? A folha pode não ter sido fotografada, ou estar no fim, junto do termo que fecha o livro. Exemplo inventado: dois irmãos Curió nasceram na mesma aldeia, e cada registro dá um nome de lugar, porque a aldeia mudou de nome entre um e outro. *Engana:* o nome da repartição no alto da folha não prova onde a pessoa nasceu. Testado em 30/12/2026, num livro com uma anotação dessas.
### Galícia austríaca: que livros da vila já têm índice
Serve para família judia da Galícia, hoje dividida entre a Polônia e a Ucrânia. O Gesher Galicia, dono da mapoteca citada acima, tem também uma busca por nome e uma lista de livros. As duas abrem grátis; parte do site é só para sócio.

1. Abra o [inventário de registros](https://www.geshergalicia.org/vital-records/) e procure a vila com Ctrl+F. Cada linha dá o arquivo, o fundo, o número da pasta, a vila, os anos e o tipo de registro.
2. Anote esses números. São eles que se pede ao arquivo.
3. Busque o sobrenome na [All Galicia Database](https://www.geshergalicia.org/all-galicia-database/), em mais de uma grafia.
4. Achou? Procure a imagem ou peça a cópia ao arquivo da linha. O índice não basta.

Exemplo inventado: Rita Curió procura um casamento de 1892 e não sabe se o livro ficou na Polônia ou na Ucrânia. O inventário mostra a vila dela num fundo do AGAD, em Varsóvia, com casamentos de 1890 a 1895.

*Engana* porque a lista é do que o Gesher Galicia já indexou: vila que não está nela pode ter livro assim mesmo. O foco é em registros judaicos, e os anos mudam muito de uma vila para outra. Zero não prova que a família não viveu ali.

Usado antes, em pesquisa própria, por quem deu a dica. Em 30/12/2026 as duas páginas abriram sem login; não foi feita busca de nome. Dica de [israelkitz](https://github.com/israelkitz), na issue [797](https://github.com/jotage0410/genealogia-brasil/issues/797).

### Croácia: quando a paróquia mudou de nome

Na [lista de livros do Arquivo Estatal Croata](https://www.arhiv.hr/hr-hr/Pretraga-mati%C4%8Dnih-knjiga), use a busca da página para localizar `ZAPRUDJE`. A entrada fica em *Zagreb – Sv. Klara*. A palavra *ranije* indica o nome anterior. Anote também a forma *Zaprudje aliter Sv. Klara* para procurar no catálogo. Se o papel brasileiro diz apenas Zagreb, confira a paróquia e a religião antes de escolher o livro. Visto em 29/12/2026, sem buscar nome. Dica de [carloshbcabral](https://github.com/carloshbcabral), no [PR 359](https://github.com/jotage0410/genealogia-brasil/pull/359).

### República Tcheca: a aldeia da Boêmia e os quatro avós
Serve para quem aparece no Brasil como austríaco, alemão ou tcheco-eslovaco, às vezes as três coisas em papéis diferentes. A Boêmia foi do Império Austro-Húngaro até 1918, depois da Tchecoslováquia, e a parte de língua alemã passou à Alemanha em 1938. A pessoa não mudou: mudou o país.

A coleção é "República Tcheca, Livros de Igreja, 1552-1981", no [FamilySearch](https://www.familysearch.org/pt/search/). A conta é grátis.

1. Tire de um papel brasileiro o dia exato do nascimento e o nome dos pais. Processo de naturalização e carteira de estrangeiro costumam trazer os dois, e às vezes a aldeia.
2. Na busca de registros, ponha o sobrenome, o primeiro nome do pai e o da mãe **na forma alemã** (Adalberto vira Adalbert, Venceslau vira Wenzel). No lugar, escreva `Tschechien`. No nascimento, uma faixa de anos.
3. Confira na imagem o **dia** do nascimento. Nome igual não basta.
4. Leia a linha inteira. O livro em alemão pode dar a casa, o ofício do pai e os pais do pai e da mãe, com aldeia, casa e ofício. São os quatro avós num papel só.
5. **Leia também o que foi espremido na margem.** Ali entram notas de décadas depois: mudança de religião, casamento, declaração de morte.
6. Repita a busca só com o sobrenome e os pais. Aparecem os irmãos, e às vezes um casamento da própria pessoa.

**Exemplo inventado:** Bento Jatobá declara no Rio que nasceu em 3 de maio de 1890, filho de Carlos e Rosa. A busca por Jatobá, com Karl e Rosa como pais, traz um batismo com esse dia. A margem, escrita trinta anos depois, dá o dia e a igreja em que ele se casou.

**Quando engana:**
- A aldeia tem um nome alemão e outro tcheco, e há aldeias diferentes com nomes quase iguais. Confira o distrito, que vem depois de *Bez.* (*Bezirk*).
- A letra é a alemã antiga. O índice troca nomes e às vezes deixa a mãe sem sobrenome.
- "Declarado morto" (*für tot erklärt*) não prova a morte: é decisão de juiz sobre alguém sem notícia, e pode ter sido anulada (*aufgehoben*). Duas notas sobre o mesmo fato podem trazer anos diferentes.
- Zero na busca não quer dizer que o batismo não existe: não testei quanto de cada paróquia está no índice.

Testado em 30/12/2026, com uma família da Boêmia: vieram o batismo, um casamento e irmãos. As duas imagens que abri, o batismo e o casamento, apareceram em casa, só com a conta grátis.
### Europa Central e Oriental: ofício e endereço, no Genealogy Indexer
Serve para saber em que cidade a pessoa vivia, com que ofício e em que rua. O [Genealogy Indexer](https://genealogyindexer.org/) lê o texto de anuários de endereços e de comércio, listas militares, livros de memória de comunidades judaicas e relatórios de escola. Em 30/12/2026 a página anunciava 2,2 milhões de páginas de 3.724 anuários. É grátis e sem cadastro.

1. Escreva o sobrenome e escolha o lugar na lista. Há, entre outros, Hungria, Galícia, Polônia, Romênia, Áustria e Alemanha.
2. Muito resultado? Junte a cidade ou o ofício, na língua de lá.
3. Deu zero? Troque **Regular Match** por **OCR-Adjusted**, que tolera erro de leitura, ou por **D-M Soundex**, que busca pelo som.
4. Clique no nome da fonte, acima do resultado, para abrir a página do livro.

Exemplo inventado: Simão Curió era alfaiate e veio da Hungria. Um anuário de 1898 dá a rua dele em Budapeste, e a rua diz em que distrito está o registro civil.

*Engana* porque a leitura automática erra letras, e zero não prova nada. O anuário lista mais comerciante, profissional e chefe de família da cidade: camponês e mulher aparecem pouco. O link da fonte às vezes quebra, porque o livro está em outro site.

Quem deu a dica achou ali o comércio e a profissão de parentes na Hungria e na Áustria. As opções e os números foram lidos na página em 30/12/2026, sem buscar nome. Dica de [israelkitz](https://github.com/israelkitz), na issue [771](https://github.com/jotage0410/genealogia-brasil/issues/771).

### Hungria: aldeias alemãs do Bakony, em Veszprém
Serve quando o papel do Brasil diz só "natural da Hungria" e você já tem uma pista da aldeia.

1. No FamilySearch, procure o nome nas três línguas: Tamás, Thomas, Tomás. Em húngaro, o sobrenome vem antes.
2. Procure o casamento na paróquia da **noiva**, e não só na do noivo.
3. Confira o nome antigo da aldeia. Farkasgyepű aparece como Koplaló nos livros de Jákó.
4. Compare o número da casa no casamento e no batismo dos filhos. Ele separa famílias com o mesmo nome.
5. Faça a conta da idade do casamento e procure o batismo naquele ano.

Exemplo inventado: Bento Jatobá, da casa 12, casa em 1850. Em 1853 há o batismo de um filho na casa 12, com os mesmos pais. É o mesmo casal.

*Engana* quando a idade do casamento está errada: já apareceu diferença de quatro anos. E há batismo que não está no índice, só na imagem.

Dica de [BWismek](https://github.com/BWismek), na [issue 29](https://github.com/jotage0410/genealogia-brasil/issues/29), que leu livros de três paróquias, de 1818 a 1892, em 27/12/2026.

### Hungria, Áustria e vizinhos: a aldeia no mapa antigo
Serve quando o papel do Brasil cita uma aldeia que não existe mais no mapa, ou que mudou de nome e de país. O [Arcanum Maps](https://maps.arcanum.com/en/) põe os mapas militares do Império Habsburgo em cima do mapa de hoje: o [primeiro levantamento](https://maps.arcanum.com/en/browse/country/firstsurvey/) é de 1763 a 1787, o segundo, de 1806 a 1869, e o terceiro, de 1869 a 1887. Pega a Hungria, a Áustria, o Trentino e outras partes do antigo império.

1. Escolha o levantamento mais perto da época da família.
2. Busque a aldeia. Não achou? Busque uma cidade vizinha e ande pelo mapa.
3. Compare com o mapa de hoje e anote os dois nomes, o antigo e o atual.
4. Procure a igreja mais próxima no mapa: a aldeia pequena costumava ser da paróquia do lado.

Exemplo inventado: Bento Jatobá veio de uma vila do Reino da Hungria que nenhum mapa mostra. No levantamento antigo ela aparece com nome alemão, ao lado de uma cidade que hoje fica na Romênia. É nessa cidade que se procura o livro.

*Engana* porque é mapa, sem nome de pessoa. A mesma vila pode estar em alemão, húngaro ou italiano, conforme o levantamento. De graça dá para navegar, mas a imagem nítida é paga: o próprio site avisa que o [acesso completo pede assinatura](https://maps.arcanum.com/en/map/secondsurvey-tirol/).

Quem deu a dica achou ali o mapa antigo da cidade dos antepassados. As datas dos levantamentos foram vistas em 30/12/2026, na busca; o site recusou programa, então abra no navegador. Dica de [israelkitz](https://github.com/israelkitz), na issue [764](https://github.com/jotage0410/genealogia-brasil/issues/764).

### Japão
A imigração japonesa começou oficialmente em **1908** (navio *Kasato Maru*, porto de Santos) e deixou documentação detalhada tanto no Brasil quanto no Japão.

- **No Brasil:** procure primeiro na [matrícula da Hospedaria de São Paulo](https://www.museudaimigracao.org.br/acervo/registro-de-matricula) e no acervo do [Museu Histórico da Imigração Japonesa no Brasil (Bunkyo)](https://www.bunkyo.org.br/br/museu-historico/) em São Paulo (guarda listas de passageiros e fichas de imigrantes).
- **No Japão (*koseki*):** o registro familiar japonês (*koseki tohon* e *joseki*) reúne várias gerações da mesma família com datas, casamentos e filiação. Para pedir cópia na prefeitura japonesa (diretamente ou por despachante/consulado), você precisa saber a província (*ken*) e o endereço de domicílio familiar original (*honseki-chi*), além do nome escrito em **kanji**.
- **Cuidado com a grafia:** o mesmo nome japonês aparece romanizado de jeitos bem diferentes nos cartórios brasileiros (`Takahashi`/`Tacahachi`, `Watanabe`/`Vatanabe`, `Kobayashi`/`Cobaiaxi`). Busque nos papéis da família um passaporte antigo, cartão de estrangeiro ou bilhete em japonês que traga os caracteres originais.

Escrito por [brunomartinsmv](https://github.com/brunomartinsmv), no [PR 27](https://github.com/jotage0410/genealogia-brasil/pull/27). Em 27/12/2026 ele viu quais endereços abrem.

#### A família no navio, pela busca do museu
**Comece por aqui.** O Museu Histórico da Imigração Japonesa tem uma [busca de imigrantes](https://imigrantes.museuimigracaojaponesa.org.br/Busca/ListaFamilias), grátis e sem login. Ela cobre de 1908 em diante e dá navio, datas de partida e chegada, província, fazenda ou estação de destino e o grupo inteiro, com os nomes em ideogramas.

1. Abra a busca e preencha **Sobrenome** e **Nome**. Só com a província, o site pode dar erro.
2. Clique no nome para ver todos os que viajaram juntos.
3. Copie os ideogramas. Eles servem para a lista de embarque e para o *koseki*, logo abaixo.

Exemplo inventado: a busca por Sato Hanako traz o navio, a chegada em 1913, a fazenda e os cinco que vieram com ela.

*Engana* porque a tela não diz o parentesco nem a idade. Era comum viajar em família montada para a viagem (*kosei-kazoku*), com noivo ou agregado no meio. Confirme na lista de embarque ou em certidão. Testado em 28/12/2026. Dica de [gabrielts0](https://github.com/gabrielts0), na [issue 89](https://github.com/jotage0410/genealogia-brasil/issues/89).

#### Achar a família na lista de embarque

**O que é:** a Biblioteca do Parlamento do Japão ([dl.ndl.go.jp](https://dl.ndl.go.jp/)) tem digitalizada a série 伯剌西爾行移民名簿 (lista de emigrantes para o Brasil).

**Para que serve:** ver a família como saiu do Japão: nomes em japonês, parentesco com o chefe da família, data de nascimento e endereço do registro de família (本籍).

**Como fazer:**

1. Ache o ano de chegada e, se puder, o navio. O livro da Hospedaria de São Paulo ([museudaimigracao.org.br](https://museudaimigracao.org.br/)) ajuda.
2. Em dl.ndl.go.jp, busque 伯剌西爾行移民名簿 e abra o volume da época da saída.
3. Procure o sobrenome em ideogramas na coluna dos nomes. Comece pelo chefe da família.
4. Copie o endereço inteiro (県, 郡, 村, número), a data de nascimento e quem viajou junto.
5. Se a aldeia não existe mais, procure com que cidade ela se juntou.

**Exemplo inventado:** 佐藤花子 (Sato Hanako), filha do chefe da família, numa aldeia que hoje faz parte de outra cidade.

#### Que volume abrir, e em que página
A lista de embarque tem um volume por viagem, de 1917 a 1941, com quase 200 páginas cada. Os volumes de viagem abrem sem login.

**Sabe o dia da saída de Kobe?** O museu mostra no campo "Partida", como mês, dia e ano.
1. No [dl.ndl.go.jp](https://dl.ndl.go.jp), abra o volume "伯剌西爾行移民名簿 〔索引〕〔第1冊〕", quadros 14 e 15. A tabela dá ano Showa, mês, dia, navio e número da viagem: "8. 11. 30 あらびあ丸 212" é 30 de novembro de 1933, viagem 212.
2. Busque "伯剌西爾行移民名簿 第２１２回", com os algarismos largos, e anote o número `pid` do endereço.
3. Abra `https://lab.ndl.go.jp/dl/api/book/fulltext-json/PID`. Vem o texto lido por máquina, com o número de cada quadro. Procure o chefe da família ou a aldeia, em ideogramas.
4. Abra a página em `https://dl.ndl.go.jp/api/iiif/PID/R0000NNN/full/3000,/0/default.jpg`, trocando `NNN` pelo quadro, e leia na imagem.

**Não sabe o dia, ou é de antes de 1929?** Procure o sobrenome no índice de nomes, [de ア a ソ](https://lab.ndl.go.jp/dl/api/book/fulltext-json/2222419) ou [de タ a ワ](https://lab.ndl.go.jp/dl/api/book/fulltext-json/2222607). O número da viagem está ao lado do nome. Confira a capa do volume com o navio e a data do museu.

**Não lê japonês?** Salte pelo campo "Frame Number". Na margem estão a categoria (家族移民 é família; 呼寄移民, gente chamada por parente) e a província. Procure o carimbo em letras latinas com o destino no Brasil, como "Estação Cedro".

Exemplo inventado: 佐藤太郎 (Sato Taro) chegou em 1927. O índice dá "88", a capa do volume 88 diz o navio dele, e o quadro 56 mostra a filha 佐藤花子 como 長女, a mais velha.

*Engana* porque a máquina erra muito nome: procure também pelo endereço. No índice, os números sobem de cima para baixo, o que separa 88 de 98. A lista dá o parentesco com o chefe, e não a mãe de sangue. Carimbo e ordem das partes podem variar. Testado em 29/12/2026, com três famílias de 1927 e 1933, lidas na imagem; o carimbo, num volume só. Dica de [oprprfbio](https://github.com/oprprfbio), na issue [552](https://github.com/jotage0410/genealogia-brasil/issues/552). O jeito sem japonês é de [johnnytaira](https://github.com/johnnytaira), na issue [626](https://github.com/jotage0410/genealogia-brasil/issues/626).

#### Pedir o koseki

Com o endereço da lista, o pedido vai à prefeitura da cidade atual. Para registros antigos, peça o 除籍謄本 (registro encerrado). Confira na prefeitura quem pode pedir e que documentos exige.

#### O ano no papel japonês

O papel conta os anos pelo imperador. Some ao número: **Meiji** (明治) + 1867, **Taisho** (大正) + 1911, **Showa** (昭和) + 1925. Exemplo inventado: Bento Jatobá nasceu em Showa 5, que é 1930. `python3 ferramentas/datas.py converte "Showa 5"` faz a conta, e aceita a data inteira em letra japonesa. *Engana* o ano da troca, que tem dois nomes: 1912 é Meiji 45 e Taisho 1, e 1926 é Taisho 15 e Showa 1. Até 1872, o Japão usava outro calendário, e o dia e o mês não batem com os nossos. É regra geral, ainda não usada num papel nosso. Dica de [Takasss](https://github.com/Takasss), na issue [403](https://github.com/jotage0410/genealogia-brasil/issues/403).

#### Outras fontes

A busca da mesma biblioteca também acha diretórios e álbuns antigos de japoneses no Brasil, que podem dizer a cidade, o ofício e quem morava junto. Alguns itens mostram só trechos do texto lido por máquina. Quando for assim, diga que não viu a imagem.

No Brasil:

- **Óbito no registro civil** (FamilySearch): pode dar a província (ken) e o nome dos pais que ficaram no Japão.
- **Casamento no registro civil**: pode dar o nome dos pais e onde moravam.
- **Arquivo Público de São Paulo**, registro de estrangeiros: o índice traz o nome dos pais.

#### Quando engana

- O nome romanizado varia muito entre documentos, e o índice pode ler errado um nome japonês inteiro. Busque também pelos pais ou pelo cônjuge.
- A data de nascimento da lista pode diferir da usada no Brasil. Anote as duas.
- Mesmo sobrenome e mesma aldeia não provam parentesco.

*Testado em dezembro de 2026: listas de embarque em dl.ndl.go.jp lidas na imagem; óbitos e casamentos lidos no FamilySearch; no Arquivo Público de São Paulo, só o índice; dos diretórios, só o texto automático. O pedido de koseki não foi testado.* Dica de [Takasss](https://github.com/Takasss), no [PR 56](https://github.com/jotage0410/genealogia-brasil/pull/56).

### Japão: duas grafias de Brasil

No [Arquivo Nacional do Japão](https://www.digital.archives.go.jp/?lang=en), tente `ブラジル` e a grafia antiga `伯剌西爾`. Combine cada uma com `移民` (imigração). Compare o [histórico da imigração ao Brasil](https://www.digital.archives.go.jp/item/644540) com o [documento de 1937](https://www.digital.archives.go.jp/file/5282677). No primeiro, *大正13年* (1924) data o documento e *昭和46年* (1971) indica a transferência ao arquivo. A descrição apresenta um histórico da imigração. Para saber quem viajou, procure a lista de embarque.

Se o texto menciona o dirigente de uma companhia, tente o [repertório biográfico da Universidade de Nagoya](https://jahis.law.nagoya-u.ac.jp/who/). Compare o nome e a profissão com a edição da época. *Location of register* indica onde estava o registro familiar. *Address* traz o endereço, que pode ser outro. O repertório é seletivo e não substitui o *koseki*. Visto em 29/12/2026: as duas descrições e os campos do repertório, sem buscar nome. Dica de [carloshbcabral](https://github.com/carloshbcabral), no [PR 357](https://github.com/jotage0410/genealogia-brasil/pull/357).

### Síria e Líbano
Até o fim da Primeira Guerra Mundial (1918), o território da Síria e do Líbano fazia parte do **Império Otomano**. Por isso, nos registros brasileiros do fim do século 19 e início do 20, quase todo imigrante sírio ou libanês aparece como **"turco"**, **"turco-asiático"** ou **"otomano"**.

- **Nome e sobrenome mudam muito na transliteração:** nomes árabes foram escritos de ouvido pelos escrivães brasileiros (`Haddad`/`Hadad`/`Adade`, `Khoury`/`Cury`/`Kuri`, `Mansour`/`Mansur`, `Farah`/`Fara`). Além disso, muitos adotaram no Brasil o nome do pai ou da aldeia de origem como sobrenome da família.
- **Onde procurar no Brasil:** processos de naturalização e registros de entrada no [SIAN](https://sian.an.gov.br), matrículas da Hospedaria de São Paulo, editais e anúncios comerciais na Hemeroteca Digital (muitos trabalhavam como mascates e comerciantes registrados em almanaques), e livros de batismo/casamento das igrejas **maronita**, **melquita** e **ortodoxa antioquina** no Brasil, que costumam anotar a aldeia de origem no Líbano ou na Síria.
- **Lá fora:** há poucos registros digitalizados abertos em comparação à Europa. Depois de descobrir a aldeia (*qarya*) e a confissão religiosa nos papéis brasileiros, o caminho costuma ser a paróquia local, os registros civis (*ikhraj qayd* no Líbano) via consulado ou pesquisador local.

Escrito por [brunomartinsmv](https://github.com/brunomartinsmv), no [PR 27](https://github.com/jotage0410/genealogia-brasil/pull/27). Em 27/12/2026 ele viu quais endereços abrem. **Ninguém fez ainda uma busca com nome aqui.** Se você fizer, conte o que deu.

**A cidade é Antioquia?** Ela foi síria até 1939 e hoje é Antakya, na Turquia. Por isso o papel daqui pode dizer Síria ou Turquia.
1. Procure o casamento na igreja, no Brasil, da pessoa e dos irmãos. Ele pode dizer a cidade do batismo, quando o civil só diz Síria.
2. Teste as grafias Antiochia, Antioquia, Antakia e Antakya.
3. Veja os proclamas nos jornais, a Catedral Ortodoxa Antioquina de São Paulo e a Sociedade União Antiochina, de 1925.
4. Para saber que arquivos existem, em Istambul e em São Paulo, abra os [slides de uma aula](https://cms-z-assets.familysearch.org/f2/ce/97da8bcfa4469a014ea43cc5b060/presentation-slides-from-rubble-to-roots-mapping-genealogical-data-and-cultural-heritage-in-post-earthquake-antioch.pdf) sobre essas famílias, em inglês, grátis, ou a [reportagem em português](https://revistapesquisa.fapesp.br/terremotos-na-turquia-impactaram-trajetoria-de-pesquisador-brasileiro/). Não são base de nomes.

Exemplo inventado: o civil diz que Salim Jatobá é sírio; o casamento do irmão, na igreja, diz que foi batizado em Antiochia. *Engana* a palavra "antioquino", que é também o nome da igreja e não prova a cidade. Os arquivos das igrejas de lá estavam inacessíveis depois do terremoto de 2023. Testado em 31/12/2026 num caso: um casamento católico dos anos 1930 disse a cidade, e o civil não. A catedral e a sociedade, não testamos. Dica de [ju-bi0207](https://github.com/ju-bi0207), na issue [1061](https://github.com/jotage0410/genealogia-brasil/issues/1061).

### Europa: em que arquivo está o papel
Serve quando você sabe a cidade ou a região, mas não que arquivo guarda os papéis de lá. O [Archives Portal Europe](https://www.archivesportaleurope.net/) junta os catálogos de arquivos de [mais de 30 países](https://digitalorientalist.com/2024/01/30/archives-portal-europe-an-invaluable-tool-for-digital-archival-research/), grátis e sem cadastro. Ele mostra a descrição do papel e leva ao site do arquivo.

1. Busque o nome da cidade, na língua de lá. Depois tente o sobrenome, se for raro.
2. Filtre pelo país ou pelo arquivo.
3. Abra a ficha e anote o nome do arquivo, o fundo e a cota, que é o código do papel.
4. Siga para o site do arquivo. Sem imagem? Peça a cópia com esses três dados.

Exemplo inventado: a família de Rita Curió veio de uma vila da Espanha. A busca pela vila mostra um fundo de processos guardado no arquivo da província, com a cota para pedir.

*Engana* porque é catálogo, não busca de certidão: a maioria dos livros de igreja e de cartório não está ali por nome. Muita ficha não tem imagem, e nem todo arquivo participa.

Quem deu a dica achou ali registros de parentes, entre eles o prontuário de um paciente que morreu na Alemanha durante a Segunda Guerra. Em 30/12/2026 o site recusou programa: abra no navegador. Dica de [israelkitz](https://github.com/israelkitz), na issue [778](https://github.com/jotage0410/genealogia-brasil/issues/778).

### Escalas: o navio passou, mas quem desceu?

**Nascimentos e óbitos a bordo de navios civis franceses, 1872 a 1949.** Quando a lista de passageiros estiver incompleta, consulte o projeto [Naître ou mourir en mer](https://girophares.archives-nationales.culture.gouv.fr/lensemble-des-saisies-du-projet-naitre-ou-mourir-en-mer-publiees-en-ligne). Na cota do período, abra a planilha, procure o vapor e confira a data e o nome na imagem do tomo. Por exemplo, para o vapor fictício Aurore, procure os atos da viagem e confira se algum cita os pais e a residência. Testei o índice e duas páginas manuscritas em 30/12/2026. O resumo pode alterar a grafia. A data de remessa do ato não indica o desembarque.

**O nascimento no mar, transcrito em Paris.** O resumo do projeto acima diz o dia e o distrito que recebeu o ato. Com os dois, procure a transcrição em [Tables décennales → Naissances](https://archives.paris.fr/archives-numerisees/etat-civil-de-paris/etat-civil-a-partir-de-1860/consulter-les-tables-decennales). É grátis. Exemplo inventado: o bebê nasceu a bordo em fevereiro e só foi transcrito em abril, então procure em abril. A tabela não diz os pais: para isso, abra o ato inteiro. Testado em 30/12/2026, com duas remessas.

**Nova Zelândia e Rio de Janeiro.** No [Papers Past](https://paperspast.natlib.govt.nz/newspapers), procure o navio e o período. Tente *Shipping* (movimento do porto). Na [notícia de 15 de junho de 1909](https://paperspast.natlib.govt.nz/newspapers/EP19090615.2.56), a leitura automática do itinerário do *Arawa* traz “Eio de Janeiro”.

O [jornal de 22 de abril](https://paperspast.natlib.govt.nz/newspapers/NZTIM19090422.2.78) previa a saída de Wellington em 20 de maio. A notícia de 15 de junho confirma a partida naquela data. A [de 16 de junho](https://paperspast.natlib.govt.nz/newspapers/LT19090616.2.20) já relata a passagem pelo Rio a caminho de Londres. Volte aos jornais cariocas dos dias anteriores e procure a lista de passageiros.

**Canadá.** No [catálogo de chegadas do Pier 21](https://pier21.ca/immigration-records/ship-arrival-database), confira a estação do ano. A linha do *Adriatic* de 25 de agosto de 1928 indica 517 passageiros, mas diferencia Quebec e Montreal no verão de Halifax no inverno. A data prevista pode variar um ou dois dias. Na [lista nominal](https://pier21.ca/immigration-records/passenger-list-database), compare sobrenome, iniciais e navio. *Departure Date* é a partida. A lista é parcial.

**Estados Unidos.** Escolha o porto no [guia dos arquivos nacionais](https://www.archives.gov/research/immigration/passenger-arrival.html). Se o nome estiver riscado, leia a margem esquerda. *N.O.B.* (*Not on Board*) indica que a pessoa não embarcou naquela viagem. *Tsfd* (*Transferred*) pode remeter a outra folha.

No [exemplo do Antigone](https://www.archives.gov/research/immigration/passenger-manifest-annotations), em Nova York, em 1º de janeiro de 1920, siga a linha 14 da folha 3 da lista de cidadãos até a linha 8 da folha 1 da lista de estrangeiros. A anotação de volta liga as duas entradas. Cite as duas folhas e conte uma viagem. Visto em 29/12/2026: as três notícias, a linha do *Adriatic* e o exemplo do *Antigone*, sem buscar nome. Dica de [carloshbcabral](https://github.com/carloshbcabral), no [PR 358](https://github.com/jotage0410/genealogia-brasil/pull/358).

### Europa: jornais, livros e fotos da cidade, na Europeana
Serve quando você já sabe a cidade e quer o que os registros não contam: um anúncio de jornal, um livro escrito por alguém da família, uma foto da rua. A [Europeana](https://www.europeana.eu/pt) junta o acervo digital de bibliotecas, arquivos e museus da Europa. É grátis, sem cadastro, e tem a página em português.

1. Busque o sobrenome raro entre aspas. Se for comum, busque a cidade, com o nome que ela tinha na época.
2. Filtre pelo tipo (texto ou imagem), pelo país e pela língua.
3. Clique no link da instituição de origem. É lá que está o documento inteiro e a citação certa.

Exemplo inventado: Bento Curió era músico numa cidade alemã. A busca traz um jornal de lá com o anúncio das aulas dele, a rua e o nome do irmão.

*Engana* porque não é registro civil nem de igreja, e a cobertura muda muito de um país para outro. Em jornal antigo, mais ainda em letra gótica, a leitura automática erra bastante: zero não prova nada.

Quem deu a dica achou ali livros publicados por parentes. Em 30/12/2026, sem cadastro, a frase `"Auswanderung nach Brasilien"` (emigração para o Brasil) trouxe 4 resultados. Dica de [israelkitz](https://github.com/israelkitz), na issue [779](https://github.com/jotage0410/genealogia-brasil/issues/779).

### Lituânia: nomes da cidade e onde abrir o livro
Serve quando o papel do Brasil diz "Alemanha", "Rússia" ou "Polônia" e a família pode ter vindo do sudoeste da Lituânia. Antes da Primeira Guerra, essa região era da província russa de Suwałki, no nordeste da Polônia que pertencia ao Império Russo. Um pedaço dela hoje é da Polônia. A **mesma cidade** pode aparecer com os três países. Isso é pista de lugar, e não contradição. Os sites estão em [Fontes da Lituânia](../fontes/lituania.md).

1. **Junte os nomes da cidade.** Ela costuma ter nome lituano, polonês, alemão e russo. Virbalis, por exemplo, é *Wierzbołów* em polonês, *Wirballen* em alemão e `Вержболово` em russo, que se lê *Verzhbolovo*. Era do Império Russo, perto da fronteira com a Alemanha. Por isso "Alemanha" no papel pode ser só a fronteira, ou o país de onde o navio saiu.
2. **A estação de trem pode ter o nome da cidade vizinha.** A estação chamada Virbalis ficava em **Kybartai** (*Kibarty* em polonês), a uns 5 quilômetros. Procure os dois lugares, um de cada vez: os livros podem estar separados.
3. **Abra o [catálogo do FamilySearch](https://www.familysearch.org/search/catalog)** com a sua conta e teste cada nome. Anote os anos que há e os que faltam. O filme só abre num centro do FamilySearch? Anote isso, e não "não há registro".
4. **Ache o número do maço antes de pedir.** Com o número do filme, o [guia da LitvakSIG](https://www.litvaksig.org/all-lithuania-database/fhl-film-navigation) dá o número no arquivo histórico da Lituânia. Sem filme, procure a cidade no [Routes to Roots](https://www.rtrfoundation.org/). Nesses arquivos, *fond* é o fundo, *opis* é o inventário e *delo* é o maço. O fundo muda com a província. Na [lista de filmes da JewishGen](https://www.jewishgen.org/databases/fhlc/vilnamicrofilmsindex.htm), os livros dos judeus são o **728** em Vilnius, o **1226** em Kaunas e o **1108** em Suwałki. O contato do arquivo está [nesta página](https://www.litvaksig.org/information-and-tools/archives-and-repositories/lithuanian-state-historical-archives/). Quem decide pedir e pagar é você.
5. **Confira os dois calendários.** O Império Russo usava o antigo, 12 dias atrás do nosso no século 19 e 13 dias no começo do século 20. Uma diferença desse tamanho não descarta ninguém. `python3 ferramentas/datas.py converte 01/03/1895 --juliano` devolve 13/03/1895.
6. **Não adivinhe a religião.** Na mesma cidade podia haver igreja católica, igreja luterana e comunidade judaica, cada uma com o seu livro. Sobrenome não decide: procure nos três.
7. **Antes de pagar busca lá fora, feche os papéis daqui:** a imagem inteira do casamento, a habilitação de casamento (às vezes traz a certidão do país de origem), a naturalização no SIAN e a ficha de estrangeiro. Veja [No Brasil](#no-brasil).

Exemplo inventado: o casamento de Bento Jatobá, no Brasil, diz "natural de Wirballen, Alemanha". Esse é o nome alemão de Virbalis, que era do Império Russo. O batismo se procura nos livros de Virbalis e nos de Kybartai.

*Engana* porque zero num índice pode ser livro que ninguém indexou. Veja antes de que anos é o índice daquela cidade. Em 30/12/2026 foram conferidos os endereços e as regras de acesso de cada site, e não o caminho inteiro com uma família.

## Antes de 1822
Português no Brasil colonial: [Projeto Resgate](https://resgate.bn.gov.br), com papéis do Arquivo Histórico Ultramarino por capitania. A base "Movimentação de Portugueses no Brasil", do [Arquivo Nacional](https://www.gov.br/arquivonacional/pt-br/servicos/bases-de-dados/bases), tem 64 mil registros de 1808 a 1842, com idade, profissão e até descrição física.

## Cuidado
Não anexe fonte de outro país só porque o nome bate. Exija aldeia, pais ou cônjuge.
