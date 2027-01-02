# Jornais, diários oficiais e almanaques

## Hemeroteca Digital Brasileira
[memoria.bn.gov.br/hdb](https://memoria.bn.gov.br/hdb/periodico.aspx), da Biblioteca Nacional. Grátis. Em 14/12/2026 a Biblioteca avisava que o acervo voltou ao ar e ainda está sendo completado aos poucos: zero hoje pode virar achado no mês que vem.

**Começo certo:** a [busca por local](https://memoria.bn.gov.br/hdb/uf.aspx). Se abrir na aba "Periódico", clique em "Local". Escolha o estado, todos os períodos, todos os jornais, e a frase entre aspas. Volta a contagem por jornal, sem pedir código. "Lista de ocorrências" dá ano e edição: já é uma linha do tempo.

**Repita a mesma varredura trocando uma palavra no endereço.** A busca por local é um widget em JavaScript: para cada nome é preciso reabrir a aba, rolar a lista de siglas, clicar no estado, esperar o combo de período e só então digitar. Varrer dez nomes assim leva muitos minutos e quebra no meio. Depois da primeira busca, a página de resultados fica num endereço assim:

```
memoria.bn.gov.br/DocReader/docmulti.aspx?bib=%5Bcache%5Dhem06_NNNNNNNNNN.DocLstX&pesq=%22frase%22
```

O `bib=[cache]...DocLstX` é **o conjunto de jornais que você montou**, não a frase buscada. Então, para procurar o nome seguinte no mesmo acervo inteiro, troque só o que vem depois de `pesq=`, com as aspas escritas como `%22`. Nada de widget. O cache vale enquanto a sessão durar; se der erro, refaça a busca uma vez pelo formulário e pegue o `bib` novo. A lista vem ordenada pela contagem, da maior para a menor, 50 por página: se as 50 primeiras linhas estiverem todas em zero, o total é zero.

**Trocou a palavra pela caixa do alto? Confira se a contagem mudou.** Na lista de jornais, a caixa de busca no alto parece fazer o mesmo que trocar o `pesq=`. Mas, ao trocar uma palavra por outra ali, a coluna "Ocorrências" e o total podem continuar com os números da busca anterior. Aí você gasta um código de verificação numa página que não tem o nome.
1. Anote o total de ocorrências do alto antes de trocar a palavra.
2. Trocou, e o total e os números por jornal ficaram idênticos? Desconfie.
3. Prefira trocar o `pesq=` no endereço, como acima, ou recarregue a página.
4. Antes de dizer que o nome está num jornal, abra o jornal e repita a palavra na caixa de busca dele. Se não houver, aparece "Sem ocorrências".

**Exemplo inventado:** "Jatobá" deu 61 ocorrências no estado, uma delas na *Gazeta de Curió*. Você troca a caixa do alto para "Sabiá", e a tela segue com 61 e com a *Gazeta* marcando 1. Dentro da *Gazeta*, "Sabiá" responde "Sem ocorrências": o 1 era do Jatobá.

**O que foi testado** (30/12/2026): dois sobrenomes seguidos, trocados pela caixa do alto, numa lista filtrada pelo nome de uma cidade. O total ficou igual nos dois, e o mesmo jornal marcou 1 para os dois. Dentro do jornal, o primeiro sobrenome estava na página e o segundo deu "Sem ocorrências". **Quando engana:** duas palavras podem ter mesmo a mesma contagem, por acaso. Por isso a conferência vale é dentro do jornal.
**Erro do leitor? Veja se é a sua cache ou o site inteiro.** Em vez dos resultados, o DocReader às vezes responde "Server Error in '/DocReader' Application. Runtime Error". Pode ser só a cache da sua sessão, que expirou, e aí basta refazer a busca pelo formulário e pegar o `bib` novo. Mas pode ser a aplicação inteira fora do ar, e nesse caso a tarde está perdida e nenhum zero daquele dia vale.

Para separar as duas coisas, abra **um jornal pelo código fixo dele, sem busca nenhuma**: `memoria.bn.gov.br/DocReader/docreader.aspx?bib=030015`. Escolha um título grande e antigo, que você sabe que está digitalizado.

- Abriu o jornal? O site está bom, e o erro era da sua cache. Refaça a busca.
- Deu o mesmo erro? É a aplicação. Pare, não anote zero nenhum e volte noutro dia.

Testado em 30/12/2026: uma busca montada sobre 2.738 jornais de um estado respondeu erro 500; o mesmo com um jornal pelo código e uma frase; e o mesmo, por fim, com o jornal sozinho, sem frase. O endereço `docreader.aspx` redireciona sempre para `docmulti.aspx`, e é este que responde o erro. *Engana:* o título escolhido para o teste pode estar fora do ar sozinho, por isso teste dois se puder. E o teste tem de ser feito no navegador: o site responde 403 a programa que não seja navegador.

**Meça a cobertura antes de acreditar num zero.** No mesmo acervo, procure o nome do **município** onde a pessoa viveu, na mesma época, e confira se as ocorrências falam daquele lugar. Muitas ocorrências dizem que o acervo cobre a região, e aí o zero do nome pesa mais. Mesmo assim ele pode esconder uma edição que falta ou um nome mal lido pela máquina. Pouco ou nada quer dizer que o zero do nome pesa bem pouco.

**Espere o "carregando" sumir antes de anotar um zero.** Na busca por local, a lista de jornais aparece na tela com 0 em todos enquanto o site ainda procura. O número certo entra depois. Serve para não registrar zero falso, principalmente quando quem lê a tela é um programa.
1. Fez a busca? Espere o aviso de carregando desaparecer. No código da página, é o elemento `div.updateprogressdiv`. Num teste levou de 3 a 80 segundos.
2. Só então olhe o total, no alto. Há ocorrências? Aparece o número ("Matchs", com o site em inglês). Não há? Esse campo nem aparece.
3. Repita uma palavra que você sabe que existe ali, como o nome de uma cidade. Ela tem de voltar com o mesmo número de antes.
4. Dentro de um jornal, o zero de verdade costuma abrir uma janela: "Sem ocorrências", ou "No match" se o site estiver em inglês. Alguns títulos não mostram a frase: veja [o zero da contagem](#o-zero-da-contagem-espere-e-use-dois-controles).
5. Faça uma busca por vez. Com várias ao mesmo tempo, o site ficou lento e deu erro 500.

**Exemplo inventado:** "Bento Jatobá" mostra 0 em todos os jornais do estado logo que a lista abre. Dez segundos depois o aviso some, e o jornal *Gazeta de Curió* passa a marcar 2.

**O que foi testado** (31/12/2026, 367 jornais da Bahia e 99 do Espírito Santo): três nomes anotados como zero viraram 1 ou 2 depois de esperar, e o nome de uma cidade foi de 0 para 1.478. Nos mesmos testes, a busca entre aspas ignorou "de" e "do" e deu o mesmo resultado para "Sant'Ana" e "Santana", mas "Sant'Anna" deu outro. **Quando engana:** as palavras podem estar em colunas vizinhas, e não no mesmo nome: abra a página antes de anotar um achado. E a lista montada expira: a mensagem "This temporary list is no longer on the server" pede para refazer a busca no formulário, e não é zero. Dica de [armand1m](https://github.com/armand1m).

**Teste a grafia de época do nome da pessoa, não só a do lugar.** Jornal do século XIX e começo do XX escrevia Ignacio, Jeronymo, Anna, Luiz, Thereza. A troca muda o resultado de verdade: numa varredura de 29/12/2026, um nome de batismo com *I* voltou 2 ocorrências, e o mesmo nome com *Ig*, no mesmo acervo e na mesma hora, voltou 7.

**Cortar o sobrenome alarga, e às vezes é a diferença entre zero e achado.** Na mesma varredura, um nome completo de quatro palavras deu zero, e as duas primeiras palavras dele deram cinco ocorrências em cinco jornais. Vale sempre que o primeiro nome for raro. Em compensação traz homônimo: confira a cidade do jornal antes de comemorar, porque uma folha do outro lado do estado quase sempre é outra pessoa.

**Exemplo inventado:** procurando a família Jatobá no distrito de Curió, a busca por local devolve "Bento Jatobá" = 0 em todos os jornais do estado. Antes de desistir, procure "Curió": se o distrito voltar 1.800 ocorrências no diário oficial, o acervo cobre o lugar, e o zero do Bento pesa mais. Anote o que você fez, "Bento Jatobá deu zero em todos os jornais do estado, e Curió deu 1.800", e não "o Bento nunca saiu no jornal". Depois tente "Bento Jatobá" cortado para "Bento", e a grafia de época do nome dele.

**O que foi testado** (29/12/2026, sem login): a busca por local de um estado somou 989 jornais e 362.794 páginas. Seis nomes varridos trocando só o `pesq=` no endereço; o teste de cobertura com o nome do município voltou 2.018 ocorrências só no diário oficial do estado. **Quando engana:** a contagem é grátis, mas abrir a página cai no código de verificação. Levante todas as contagens de uma sentada e deixe a leitura para quem pode digitar o código. Dica de [araujogbs](https://github.com/araujogbs).

**O código de verificação** aparece ao abrir a página e volta depois de umas 15 ou 20. Quem digita é a pessoa.
- Abra uma aba por jornal, a pessoa digita todos de uma vez, e só depois comece a ler.
- Passe as páginas pela seta. Abrir pelo endereço pede código na hora.
- Na mesma aba dá para trocar a palavra da busca sem novo código.
- Guarde a captura de cada página difícil.

O endereço já abre com a busca: `memoria.bn.gov.br/DocReader/docreader.aspx?bib=CODIGO&pesq=FRASE`.

**Leitura:** passe o mouse em cima da página e aparece a barra de ampliar. Use "ajustar à largura": a letra fica legível e a marca verde fica no lugar certo. "100%" às vezes centra no lugar errado.

**Guardar a página:** aí o "100%" ajuda. Clique nele, espere carregar, clique na página com o botão direito e escolha "Salvar imagem como". Abra o arquivo e confira a letra miúda. Numa página testada em 28 e 29/12/2026, no Chrome do Windows, a imagem passou de 474 × 596 para 4.302 × 5.414 pixels. O [guia da Biblioteca](https://www.gov.br/bn/pt-br/atuacao/colecoes-e-servicos-aos-leitores/publicacoes-seriadas/tutorial-basico_hdb_v5.pdf), na página 8, ensina esse caminho.

### Confira se faltam edições no período
Um jornal digitalizado na Hemeroteca pode ter buracos de semanas inteiras. Se a busca der zero para uma data certa, como a semana de uma morte, verifique os números de edição no visualizador antes de descartar o jornal.

1. Abra o jornal na década desejada e navegue até a edição mais próxima da data procurada.
2. Olhe o número da edição no alto da primeira página e avance uma edição por vez.
3. Um salto na numeração indica que os exemplares daquele intervalo não estão no acervo digitalizado.

**Exemplo inventado:** Bento Jatobá morreu em 10 de maio de 1932, e a busca por "Jatobá" naquele ano dá zero. Nas imagens de maio, a edição 210, do dia 4, pula para a 225, do dia 22. A semana do enterro falta no acervo.

**O que testamos:** em dezembro de 2026, ao conferir *A Tarde* de 1945 (`bib=870986`), encontramos lacunas entre as edições 11.457 e 11.472 (05/03 a 23/03/1945), além dos blocos 11.598 a 11.604 e 11.606 a 11.611.

**Quando engana:** nem todo buraco na Hemeroteca significa que o jornal se perdeu para sempre; o exemplar físico ou o microfilme pode existir na biblioteca pública do estado. Dica de [rafaelss95](https://github.com/rafaelss95), no [PR 138](https://github.com/jotage0410/genealogia-brasil/pull/138).

## Buscar em jornal
- Uma palavra só, o sobrenome mais raro.
- A grafia muda: "de Almeida" sai como "d'Almeida".
- A busca com aspas junta frases vizinhas: "Fulano Silva. Rocha disse" conta como "Silva Rocha". Abra a página.
- Nome partido em duas linhas some da busca. Zero não é ausência.
- Sobrenome que é palavra comum traz anúncio de loja.
- Descobriu a profissão? Mude a busca. O jornal da categoria noticia luto e casamento dos colegas.

## Homônimo de outro lugar: conte antes de abrir
Serve quando a frase aparece num jornal ou almanaque que cobre o país todo e você não sabe se é a sua gente ou um homônimo de longe. O número de ocorrências aparece no alto da tela antes de pedir o código. Dá para saber de onde é a ocorrência sem abrir nenhuma página.

1. Abra o título com a frase entre aspas no endereço: `memoria.bn.gov.br/DocReader/docreader.aspx?bib=CODIGO&pesq="Simão Jatobá"`. No alto aparece "Ocorrências 1/12": são 12 páginas.
2. No mesmo endereço, ponha uma palavra solta depois das aspas: `pesq="Simão Jatobá" Pernambuco`. Agora só contam as páginas que têm a frase **e** a palavra.
3. Repita com outras palavras: cada estado possível, a cidade, o que a família plantava ou vendia. Anote o número de cada uma.
4. Compare. Quase tudo com um estado e zero com o seu? O homônimo é de lá.

Exemplo inventado: "Simão Jatobá" dá 12 páginas num almanaque nacional. Com `Pernambuco`, 10. Com `Minas`, zero. Com o nome da cidade da família, zero. Esse Simão é de Pernambuco.

Testado em 27/12/2026 no Almanak Laemmert: uma frase com 12 ocorrências caiu para 10 com o nome de um estado, para 2 com o nome de um produto, e para zero com o outro estado e com a cidade procurada. Repetimos no mesmo dia com um nome comum: de 625 para 31, só com o nome de um estado.

Engana quando a página não repete o nome do lugar: a lista de uma cidade pode continuar da página anterior. Zero com uma palavra só não descarta. Teste duas ou três, e a grafia antiga do lugar. Deu ocorrência com o seu lugar? Aí vale abrir e ler.

### Só um ano, ou só uma edição, pelo endereço
Serve quando o nome dá ocorrência demais na década, ou quando você já sabe o ano. A contagem aparece antes do código de verificação.

1. Abra o jornal com a frase, como no passo 1 aí de cima.
2. No fim do endereço, ponha `&pasta=ano 1964`. O leitor abre na primeira ocorrência daquele ano. No alto, ao lado do ano e da edição, o número entre parênteses diz quantas há naquela edição.
3. Troque só o ano e repita. Dez endereços dão o mapa da década.
4. Quer uma edição só? `&pasta=ano 1964\Edição 20001`. Serve para ver se outro nome da família está no mesmo jornal do aviso de missa.

Exemplo inventado: "Simão Jatobá" dá 40 páginas nos anos 60. Com `ano 1964`, o leitor abre na edição 20001, com (1): é a missa dele. Na mesma edição, "Rita Curió" vem sem número: ela não assina o aviso.

*Engana:* sem ocorrência naquele ano, o leitor abre do mesmo jeito, só que sem o número entre parênteses. Isso é o zero. Cada década tem o seu código, como `030015_08` para o *Jornal do Brasil* de 1960 a 1969: ano fora da década não vale. E o nome que a máquina leu errado continua de fora. Testado em 31/12/2026 e 01/01/2027, no *Jornal do Brasil* e no *Correio da Manhã* dos anos 60: uma palavra comum abriu no ano pedido, com o número, e uma frase inventada veio sem número. Dica de [rarf](https://github.com/rarf).

### O zero da contagem: espere, e use dois controles

Enquanto o site soma, a tabela das décadas aparece com **0** em todas as linhas, igual a um resultado vazio de verdade. Quem anota nessa hora guarda um zero que não existe.

1. Espere a tela **parar de mudar**: leia a tabela, conte uns segundos, leia de novo. Só vale quando duas leituras seguidas derem o mesmo número.
2. Faça um **controle positivo**: uma palavra que com certeza está naquele jornal, como o nome da cidade onde ele era impresso. Veio número alto? A soma está funcionando.
3. Faça um **controle negativo**: uma frase inventada, como `"Zzqx Jatobazeiro"`. Tem que dar zero. Deu número? Você está lendo outra coisa na tela.
4. Só então anote o seu resultado, com a data.

**Exemplo inventado:** `"Jatobá Curió" Serra Azul` mostra 0 em todas as décadas, e a pesquisa conclui que a família nunca aparece ligada a Serra Azul. Refeita com calma, a mesma busca devolve 130 páginas. A conclusão era o contrário do que o acervo diz.

**O que testamos:** em 29/12/2026, no *Diario de Pernambuco*, uma busca de sobrenome mais município foi anotada como zero e, refeita com os dois controles, devolveu 130 páginas. Uma frase inventada deu zero em todos os 17 acervos do jornal, como se espera. Dica de [gabrielfirminus-cmd](https://github.com/gabrielfirminus-cmd), no [PR 294](https://github.com/jotage0410/genealogia-brasil/pull/294).

**Quando engana:** o zero de verdade também existe. Alguns títulos mostram a frase "Sem ocorrências", e outros deixam só a tabela zerada, que é exatamente o que aparece enquanto carrega. Com a tabela zerada e sem a frase, o controle negativo não separa uma coisa da outra: a frase inventada dá zero nos dois casos. O positivo mostra que a soma funciona, mas não que a busca do seu nome terminou. Espere e repita a busca do nome antes de anotar o zero. Correção de [pjfpl-prog](https://github.com/pjfpl-prog), no [PR 648](https://github.com/jotage0410/genealogia-brasil/pull/648).

### A edição também existe em PDF, por endereço

Há edições em PDF em `hemeroteca-pdf.bn.gov.br/CODIGO/perCODIGO_ANO_EDICAO.pdf`, com o texto lido por máquina dentro. Cada arquivo traz a edição toda, e não uma página. É um recurso oficial: o [guia da Biblioteca](https://www.gov.br/bn/pt-br/atuacao/colecoes-e-servicos-aos-leitores/publicacoes-seriadas/tutorial-basico_hdb_v5.pdf), nas páginas 5 e 6, ensina a chegar ao PDF pelo ícone de calendário do menu da esquerda, diz que dá para procurar palavras nele com Ctrl+F e avisa que jornal com restrição de direitos autorais não tem PDF. Buscadores indexam esses arquivos, então procurar a frase com `site:hemeroteca-pdf.bn.gov.br` às vezes mostra o trecho do texto automático e leva direto à edição.

**Exemplo inventado:** `"Jatobá Curió" site:hemeroteca-pdf.bn.gov.br` devolve `hemeroteca-pdf.bn.gov.br/128066/per128066_1901_00252.pdf`, e no resumo aparece uma linha de processo com o nome. É a edição 252 de 1901.

**O que testamos:** em 23 e 29/12/2026, a busca por buscador devolveu endereços nesse formato, com trecho de texto automático citando um sobrenome e um município na mesma página. **Baixar o PDF não funcionou**: as tentativas caíram antes de o arquivo chegar, e não sabemos se a causa é o servidor ou a rede de quem tentou. No navegador, em 29/12/2026, no Chrome, abriram uma edição de 1875 da *Gazeta de Noticias*, pelo calendário, e a 193 de 1921, pelo endereço direto, com seis páginas. No endereço, o código foi sem o final da década: `103730`, e não `103730_05`.

**Quando engana:** o resumo do buscador junta linhas distantes da mesma página, então o nome e o lugar podem não ter relação nenhuma; e o índice do buscador cobre só parte do acervo. Dica de [gabrielfirminus-cmd](https://github.com/gabrielfirminus-cmd), no [PR 294](https://github.com/jotage0410/genealogia-brasil/pull/294).

**Em 01/01/2027, baixar já funcionou.** Serve quando a busca do leitor não acha o nome numa edição que você conhece:

1. No leitor, anote o código (o número depois de `bib=`), o ano e a edição. Eles aparecem na pasta, como "Ano 1901, Edição 00252".
2. Monte o endereço e baixe só a edição de que precisa.
3. Procure no texto do PDF um pedaço curto do nome, e não o nome inteiro: a máquina parte palavras em duas linhas e troca letras.
4. Achou? Leia a página na imagem. O número da página do PDF costuma ser diferente do número impresso no papel.

Vale também para revista com documentos antigos, como os *Anais da Biblioteca Nacional* (código `402630`, 1876 a 2022).

**Exemplo inventado:** a busca do leitor não acha "Engenho Curupaiti". No PDF da edição, procurando só "Curup", aparece "Curupai-" no fim de uma linha e "ti" no começo da outra.

**O que testamos:** em 01/01/2027, de uma rede de casa, quatro volumes dos *Anais* baixaram inteiros, de 5 a 16 MB, sem cadastro nem código. O mais longo tem 631 páginas, e todos vieram com o texto dentro. Edição com letra também responde no endereço, como `per402630_1881_A00009.pdf`; essa não baixamos.

**Quando engana:** é preciso já saber o ano e a edição, porque o PDF não substitui a busca por nome no acervo todo. Ano ou edição errada dá erro 404, como vimos em dois testes. Nome que não aparece no texto pode estar na página, mal lido pela máquina.

## Opcional: pela rua ou pelo trabalho
Gasta muito. Só use quando a busca pelo nome falhou **e** você já sabe, por um papel, a rua com número, a loja ou a fábrica. Com "lavrador" e nome de cidade não adianta.

**Antes, esgote o nome.** Procure só os dois sobrenomes, entre aspas: `"Jatobá Curió"`. Sem o primeiro nome aparece mais, e também aparece outra gente: confira a época.

Depois procure `"rua do Ipê, 23"` ou a firma. Firma também sai errada: tente `"Sabiá & Filhos"` e `"Sabia & Filhos"`. O filtro de local é o estado, não a cidade. O de tempo é a década, como 1940 a 1949. Escolha os dois **antes** de contar. Passou de umas 50 ocorrências na década? Junte a cidade à frase ou desista.

Espere a contagem terminar. Enquanto carrega, a tela mostra 0 em tudo, e isso não é zero.

Achou? Confirme com um segundo dado, porque a casa e a firma tinham mais gente.

**Imposto, rua por rua.** O *Correio Paulistano* dos anos 1920 publicava a lista de impostos da capital por rua: número do prédio, nome, ramo e valor. Diz onde a pessoa morava ou trabalhava. Exemplo inventado: "Rua do Ipê, 12, Bento Jatobá, cocheira". *Engana* o homônimo: compare o ano com a idade. Uma obra estava em nome de alguém que, se fosse o parente, teria só 18 anos. Visto em 29/12/2026. Dica de [Takasss](https://github.com/Takasss), na issue [466](https://github.com/jotage0410/genealogia-brasil/issues/466).

## Onde está a gente comum
- **Agradecimentos, missas e convites de enterro** rendem mais que notícia: data da morte, apelido, nome de casada.
- **Páginas 2 e 3**: editais, jurados, eleitores, dívidas, anúncios.
- **Despachos do governo**: professor pedindo carteira, pensão, pagamento.
- **Imposto sobre casas** é lista de vizinhos. Olhe os nomes de cima e de baixo.
- **Aniversários**: compare o dia com o do batismo.
- **Assinantes** de jornal literário.

## Nota de falecimento, missa e agradecimento
Quando o convite ou o agradecimento traz a lista de quem assina, ele pode dar marido ou mulher, filhos, genros, irmãos e sobrinhos de uma vez. Serve para descobrir parentes e, por eles, chegar aos pais de [quem travou](22-pessoa-travou-lados.md).

1. Comece pela data da morte. Sem data, use o intervalo em que a pessoa some dos papéis.
2. Leia os dias seguintes e também os de cerca de um mês e de um ano depois: há missa de sétimo dia, de trigésimo e de aniversário.
3. Busque o sobrenome, o seu e o dos genros. Junte `missa`, `setimo dia`, `convidam`, `agradecem` ou `fallecimento`, na grafia da época.
4. Anote cada nome com o grau **como está escrito**. "Filhos, genros e netos" sem nomes não prova ninguém.
5. Anote jornal, data e página.

Exemplo inventado: o convite para a missa de Bento Jatobá é assinado pela viúva Rita, pelo genro Simão Curió e pela irmã Ana. Simão é o marido de uma filha que ninguém conhecia: o próximo passo é o casamento dele.

*Engana* porque a ordem dos nomes não diz o parentesco, nota paga sai mais para quem tinha dinheiro, e quem estava brigado ou longe pode faltar. Recente, a lista traz gente viva: essa não se guarda nem se pesquisa.

**Não testei** o passo a passo inteiro. O que já foi usado neste guia é que agradecimentos, missas e convites rendem mais que notícia. Dica de [virgiliojr94](https://github.com/virgiliojr94), no [PR 112](https://github.com/jotage0410/genealogia-brasil/pull/112).

## Aviso de falecimento em jornal alemão
Serve para achar a aldeia de origem, o ano da viagem, o nome de solteira e os irmãos de quem morreu numa colônia alemã. A família mandava o aviso (*Todesanzeige und Danksagung*) ao jornal, e ele costuma dizer mais que o óbito. Para o Rio Grande do Sul, comece pelo Acervo Benno Lermen, grátis: o endereço está em [Rio Grande do Sul](../fontes/rio-grande-do-sul.md).

1. O acervo é uma lista em ordem alfabética: abra a letra do sobrenome. A mulher está pelo nome de **casada**, com o de solteira depois: "Jatobá, Anna, geb. Curió". Tente as grafias alemãs do prenome: João é Johann, Pedro é Peter, Isabel é Elisabeth.
2. Leia na imagem e copie: dia da morte, nascimento, aldeia, ano da viagem, ano do casamento, a conta de filhos, netos e irmãos, e quem assina.
3. Desconfie da conta de anos. *Im 81. Lebensjahre* é no 81º ano de vida: tinha **80** anos.
4. **Faça a conta dos irmãos.** O aviso diz "deixa 1 irmão e 3 irmãs". Com avisos de dois ou três irmãos, de anos diferentes, veja se a sua lista dá o mesmo número de vivos em cada data.
5. Abra também os avisos dos irmãos, do marido e dos genros. A aldeia que falta num pode estar no outro.

| No aviso | Quer dizer |
|---|---|
| geb. antes de sobrenome (*geborene*) | nascida: é o sobrenome de solteira |
| geb. antes de data (*geboren*) | nasceu em |
| verw., Wwe. | viúvo ou viúva; viúva |
| d. M., ds. Mts. | deste mês |
| ds. Js., lf. J. | deste ano |
| hinterläßt | deixa |
| gingen im Tode voraus | morreram antes |
| Geschwister | irmãos, homens e mulheres |
| Enkel, Urenkel | netos, bisnetos |
| Schwiegersohn | genro |
| Vetter | primo, e às vezes qualquer parente |

Exemplo inventado: Rosa Jatobá, morta em 1914, "deixa 6 irmãos". Bento Jatobá, em outubro de 1926, "deixa 1 irmão e 3 irmãs". A lista da família tem sete filhos, e um dos filhos homens morreu em 1925. Em 1914, sem Rosa, sobram seis. Em 1926, sem Rosa, sem o de 1925 e sem Bento, sobram quatro. As duas contas fecham.

*Engana* porque quem dá as datas é a família, de memória. Comparados com registros e com o trabalho de um genealogista, alguns avisos tinham um dia de diferença na morte ou um ano no nascimento, e num deles o ano da viagem estava errado por oito. A aldeia pode vir escrita de ouvido. Alguns recortes não trazem o jornal nem a data: anote isso ao lado da citação. Há homônimo até da mesma aldeia: confira o nome da mulher. A conta de irmãos **reforça o grupo, não prova os pais**, e pode deixar de fora quem ficou na Europa. Recente, o aviso cita gente viva: essa não se guarda nem se pesquisa.

Testado em 31/12/2026: cerca de 180 recortes lidos na imagem, de 1883 a 1941. A conta de irmãos foi testada numa família só, de sete irmãos: três avisos, um de 1914 e dois de 1926, deram o número certo.

## Lista de votantes: a idade e o pai, nos anos 1870
Serve para achar o pai de um homem adulto e para ver se havia outro com o mesmo nome na paróquia. A [lei de 20 de outubro de 1875](https://www2.camara.leg.br/legin/fed/decret/1824-1899/decreto-2675-20-outubro-1875-549763-publicacaooriginal-65281-pl.html) mandava pôr na lista idade, estado civil, profissão, se sabia ler, **filiação**, domicílio e renda, e publicar no jornal, se houvesse no município.

1. Descubra a paróquia da família naquele ano. Ela pode ter mudado de nome. Já tem árvore? `python3 ferramentas/naquele_ano.py 1876` diz quem estava vivo, com que idade e onde.
2. Na Hemeroteca, abra a busca por local, escolha o estado e a década de 1870 e procure `"qualificados votantes"`. Tente também `"lista geral"` e o nome da paróquia, na grafia da época: `parochia`.
3. A lista vem por quarteirão, um pedaço da paróquia, em ordem do primeiro nome. A ordem recomeça em cada um: olhe todos.
4. Leia **até o fim**. "Continúa" quer dizer que o resto está em outra edição.
5. Anote todos os de nome igual ou parecido, com idade, estado civil e pai. Calcule o ano de nascimento e compare com o batismo.

Exemplo inventado: a lista de 1878 diz "Bento Jatobá, 41 annos, casado, lavrador, não sabe ler, filho de Simão Jatobá". Há um batismo de Bento, filho de Simão, em 1836, e nenhum outro Bento Jatobá na lista. O pai do votante está escrito. Que ele é o marido de Rita Curió, a lista não diz: fica como **provável** até vir outro papel.

*Engana* porque falta muita gente. Mulher não entra. Pela [lei de 1846](https://www2.camara.leg.br/legin/fed/leimp/1824-1899/lei-387-19-agosto-1846-555122-publicacaooriginal-83186-pl.html), ficavam fora os menores de 25 anos (menos os casados maiores de 21 e alguns outros), o filho que morava com o pai, o criado e quem não tinha a renda mínima. O homônimo pode estar na paróquia vizinha. Testado em 28/12/2026: uma lista em duas edições seguidas, com mais de 400 nomes lidos um a um, e a idade e o pai bateram com um batismo. Chegamos ao jornal por uma transcrição já pronta. Em 29/12/2026 a busca do passo 2 foi testada **só até a contagem**, no *Diario de Pernambuco*, com um município do Agreste: `"qualificados votantes"` e o nome do município deram 93 páginas, 51 delas nos anos 1860, e `"lista geral"` com `votantes` e o município, 47. Nenhuma página foi aberta, e as palavras podem estar em notícias diferentes da mesma folha. Mas as décadas já dizem por onde começar. A contagem é de [gabrielfirminus-cmd](https://github.com/gabrielfirminus-cmd), no [PR 295](https://github.com/jotage0410/genealogia-brasil/pull/295). Dica de [felipewilliam2](https://github.com/felipewilliam2), na issue [167](https://github.com/jotage0410/genealogia-brasil/issues/167).

**De 1881 em diante, a lista de eleitores.** Ela costuma trazer só o nome, o número e a seção, sem idade nem pai. Mesmo assim mostra que a pessoa estava viva e em que município votava.
1. Na Hemeroteca, escolha o estado e busque o sobrenome entre aspas. Procure os títulos "Alistamento eleitoral", "Eleitores alistados", "Qualificação" e "Revisão do anno de".
2. Leia a coluna inteira. A marca do site às vezes cai na coluna errada.
3. Anote o dia do jornal, o município, a seção e o número. Duas listas de anos diferentes dão um pedaço da vida da pessoa.
4. Na revisão, veja também quem foi excluído e por quê.

Exemplo inventado: Simão Jatobá está na revisão de 1890 em Olinda e numa lista de 1904 no Recife. Se for o mesmo homem, mudou de cidade nesse meio tempo. *Engana* porque nome igual pode ser outra pessoa, e a lista não ajuda a separar. Quem não aparece não estava por isso morto nem ausente: mulher e analfabeto ficavam de fora. Testado em 29/12/2026, em jornais de Alagoas: o mesmo nome apareceu em duas listas, de 1883 e de 1905. Dica de [armand1m](https://github.com/armand1m).

### Eleição brigada: a lista de eleitores saiu no jornal da capital
Serve para achar, com posto e profissão, os homens de posse de uma paróquia do interior no tempo do Império.

1. No Internet Archive, em "Text contents", busque o nome antigo do lugar entre aspas e a palavra `eleição`.
2. Houve briga ou morte? Leia o número da notícia e os dez seguintes. A primeira notícia pode vir errada, e a correção pode trazer a mesa e a lista completa de eleitos.
3. Copie a lista para um arquivo e rode `python3 ferramentas/nomes.py texto ARQUIVO.txt`.
4. Procure o lugar nos discursos da Câmara nos meses seguintes: a eleição brigada costumava ser discutida lá.

Exemplo inventado: o jornal dá Bento Jatobá como morto numa eleição. Seis dias depois, corrige: está vivo e foi eleito, e o irmão Pedro também está na lista.

*Engana:* a lista não traz idade nem parentesco, e ata de eleição podia ser falsa. O nome na lista não prova que a pessoa votou. Testado em 31/12/2026, numa eleição de 1860 em Pernambuco: a lista de trinta e um nomes trouxe cinco parentes de uma mesma família.

## Sociedade de socorro mútuo: o dia da morte e quem era sócio
Serve para achar o dia da morte quando o óbito não aparece, e para descobrir nomes em volta da família. Entre o fim do século 19 e os anos 1940, muita gente pagava a uma sociedade para a família receber um dinheiro quando o sócio morresse, o **pecúlio**. Para cobrar a cota dos outros, a sociedade punha um aviso no jornal.

1. Na Hemeroteca, escolha o estado e busque o sobrenome entre aspas.
2. Procure os títulos "Pecúlio n.", "Montepio", "Socorros Mútuos", "Previdência" e "Caixa Beneficente".
3. Anote o nome do morto e o dia da morte. Com o dia, procure o óbito no cartório.
4. Anote os sócios da lista, com o dia do jornal. Sobrenome igual ao da família é pista para procurar.
5. A sociedade virou sindicato, clube ou hospital? Pergunte se guardaram as fichas dos sócios. Elas podem dizer idade, terra, profissão e quem ia receber.

Exemplo inventado: a busca por "Jatobá" traz, em 1912, "Pecúlio n. 47, Bento Jatobá, fallecido no dia 3 de Maio". Na lista de sócios está um Simão Jatobá que ninguém conhecia. O óbito de Bento se procura em maio de 1912; o parentesco com Simão, em outro papel.

*Engana* porque o aviso não diz parentesco, e estar na mesma lista não faz de ninguém parente. Havia sócio de outra cidade. O nome pode vir abreviado ou com erro. Testado em 29/12/2026 num jornal de Maceió de 1910: um aviso trazia o dia da morte de um sócio e nove nomes. O arquivo de uma sociedade, passo 5, não testamos. Dica de [armand1m](https://github.com/armand1m).

## Data da morte pelo jornal
- **"Faleceu ontem"** conta a partir da carta ou da notícia, não do jornal. Suba a coluna até achar a data da carta: o jornal pode ser de semanas depois.
- **Alguém com cargo público some dos óbitos da cidade?** Pode ter morrido fora. Procure nos jornais da capital do país, inclusive nas cartas do estrangeiro. Quem tirava licença de saúde muitas vezes ia para a Europa, e o óbito de lá pode trazer o nome dos pais.

O jornal da cidade é pequeno? Leia tudo. A busca achou duas menções, a leitura a olho achou a terceira na mesma página.

O jornal sumiu? Os vizinhos falam dele. Procure o título e a pessoa nos jornais grandes e nos anais da assembleia do mesmo ano. O nome do jornal nem sempre traz o da cidade: ache a lista no catálogo de microfilmes do arquivo do estado.

## O jornal da cidade na internet
Serve para achar homenagem, nota de falecimento, nome de rua e história de família em cidade pequena, que o buscador comum não mostra. Cobre só os anos em que o jornal tinha site.
1. Muito jornal pequeno usa WordPress. Abra `https://SITE-DO-JORNAL/wp-json/wp/v2/posts?search=SOBRENOME&per_page=50`. Veio uma lista de textos? Funciona.
2. Busque cada grafia do sobrenome. Depois junte "homenagem", "falecimento", "rua" ou "pioneiro".
3. Não veio lista? Use a busca do próprio site: `https://SITE-DO-JORNAL/?s=SOBRENOME`.
4. Guarde o endereço da notícia e a frase exata.

Exemplo inventado: "Jatobá homenagem" traz a notícia da praça Bento Jatobá, com o ano em que ele chegou à cidade.

Engana porque matéria de jornal erra data e parentesco: é pista. Notícia recente fala de gente viva: não anote nem pesquise. Testado em 28/12/2026, no site de um jornal do interior de São Paulo: veio o texto inteiro das notícias. Horas depois o mesmo site passou a recusar programa. Se acontecer com você, abra no navegador e vá devagar. Dica de [pedronalis](https://github.com/pedronalis), no [PR 174](https://github.com/jotage0410/genealogia-brasil/pull/174).

**Biblioteca municipal também guarda jornal.** A de Lençóis Paulista (SP) tem *O Éco* em PDF, [grátis e sem login](https://bmol.lencoispaulista.sp.gov.br/xmlui/), com mortes e acidentes também das cidades vizinhas. Abra pela data: em 29/12/2026, a busca do site deu zero para um nome que estava na página. Dica de [Takasss](https://github.com/Takasss), na issue [466](https://github.com/jotage0410/genealogia-brasil/issues/466).

## Jornal da diocese: que paróquia atendia o povoado
Serve quando você sabe o povoado, mas não sabe em que igreja pedir o batismo ou o casamento. Ajuda ainda mais se o povoado mudou de nome ou não existe mais.
1. Descubra a diocese da cidade na época. Ela pode ter mudado.
2. Procure o jornal dela na biblioteca da universidade, no arquivo do estado e na Hemeroteca.
3. Busque o nome do **povoado**, não o da pessoa. Teste a grafia antiga.
4. Anote a paróquia, o padre e o ano. Confira na imagem da página.
5. Peça o registro a essa paróquia. O livro costuma ficar na sede, não na capela.

Exemplo: o povoado do Ipê não existe mais. O jornal de 1964 põe o Ipê na lista da paróquia do Cedro. O batismo de Bento Jatobá se pede no Cedro.

Engana porque o limite da paróquia muda com o tempo: use uma edição perto da data. E gente pobre raramente aparece pelo nome: zero aqui não diz nada sobre a pessoa. Um acervo para começar é [Jornais de Sergipe](https://jornaisdesergipe.ufs.br).

## Diário oficial e da justiça
Alguns tribunais e estados têm o acervo com busca por palavra. Procure:
- edital de casamento, pelo nome do **pai** seguido de "e de": aparecem os irmãos que a família esqueceu;
- nomeação, férias, salário-família (diz esposa e filhos), aposentadoria;
- alistamento eleitoral dos anos 1930 em diante;
- inventário e arrolamento;
- recurso trabalhista, com o nome do empregado e da empresa;
- homenagem de centenário: conte 100 anos do nascimento.

Boletim Eleitoral, 1946 a 1954: lista de eleitores excluídos por morte e de eleitores que mudaram de cidade. A data é a da decisão, não a da morte: veja [como ler](#eleitor-falecido-e-eleitor-transferido).

Edital recente cita gente viva. Guarde só a parte dos pais.

### Eleitor falecido e eleitor transferido
Quando um eleitor morria ou se mudava, o tribunal eleitoral cancelava o título e publicava o nome no diário oficial. Serve para dois buracos comuns: o óbito que não aparece e o parente que "foi embora" e sumiu dos livros.

1. No acervo do diário oficial do estado, busque entre aspas e sem acento: "eleitor falecido", "eleitores falecidos", "exclusao por falecimento" e "transferencia de domicilio". Busque também o nome inteiro.
2. Abra o mês e procure o número da **zona** da cidade. A sede podia ser em outro município, e a zona podia mudar de número quando um município novo ganhava a dele.
3. Anote o número do processo e siga nos meses seguintes. O mesmo nome sai na pauta, às vezes num pedido de documento, e só depois na decisão.
4. Leia a imagem. A leitura automática come nomes, e pode pular justamente o primeiro.

Exemplo: "N. 10.001, eleitor falecido, Bento Jatobá" na pauta de dezembro de 1951, e a exclusão em outubro de 1952. Bento morreu **até** dezembro de 1951. O óbito se procura dali para trás. Já "transferência para a zona de Ipê Novo, São Paulo, da eleitora Rita Curió" manda procurar o óbito dela, e o casamento dos filhos, naquela cidade paulista.

Engana porque a data é a do tribunal. Num caso conferido com o jornal da cidade, o título caiu 16 meses depois da morte. O ato não diz idade nem pais, e muitos dizem só "fulano e outros": sozinho, é pista, e zero não prova que a pessoa estava viva.

Testado em janeiro de 2027 no [acervo do Tribunal de Justiça da Bahia](https://acervo.tjba.jus.br/ConsultaWeb/). Ali, quase todos os nomes saem entre 1946 e meados de 1954. Outros estados não foram testados.

### Contrato social: o antepassado que teve negócio
O homem que a família lembra como "tinha uma loja", "mexia com gado" ou "tinha serraria" pode não estar em livro de igreja nem de cartório, mas estar no diário oficial. Antes de a empresa existir, o contrato social era arquivado na Junta Comercial, e o pedido saía publicado na seção de atos do comércio, com o **nome inteiro de cada sócio**, o capital, o ramo e a **cidade da sede**.

Serve para achar alguém que some entre o nascimento e o óbito, e para saber que posição social ele tinha.

1. Busque o nome entre aspas no acervo do diário oficial do estado. Nome raro vale mais: o sobrenome sozinho traz lixo demais.
2. A busca costuma devolver o **volume**, que é o mês inteiro, e não a página. Baixe o PDF e procure o nome dentro dele com `python3 ferramentas/pdf_texto.py volume.pdf volume.txt` e depois `python3 ferramentas/buscar_texto.py volume.txt "NOME" --grafias`.
3. Anote os **outros sócios**. Em empresa de interior, sócio costuma ser irmão, cunhado, sogro ou primo. Cada nome vira uma busca.
4. Veja na Junta Comercial do estado como pedir a **cópia do contrato social** arquivado e quanto custa. Quem decide pedir e pagar é você. Diferente da publicação, o contrato traz a qualificação completa de cada sócio: estado civil, profissão, endereço, documento e, muitas vezes, a **filiação**. Se ela vier, a notícia leva à prova de quem são os pais.

Exemplo inventado: ninguém acha Bento Jatobá entre 1930 e 1970. O diário oficial de 1955 publica o arquivamento do contrato social de uma madeireira na cidade de Cedro, com os sócios Bento Jatobá, Simão Curió e Lauro Curió. Os dois Curió são irmãos da mulher dele. O contrato na Junta Comercial diz que Bento é filho de Zeca Jatobá e Rita Sabiá.

*Engana* porque a publicação não traz data de nascimento nem filiação: **nome igual não é a mesma pessoa**, e quem amarra é a cidade e a época. O texto do diário é lido por máquina e erra sobrenome, então sócio de nome parecido pode ser outro. E só aparece quem teve empresa registrada, que é a minoria. Sócio dos anos 1950 pode estar vivo: esse não se pesquisa, e endereço e documento não se copiam.

Testado em 31/12/2026, num volume de outubro de 1955 do Diário Oficial do Estado da Bahia, com 961 páginas e 109 MB, baixado do acervo do Tribunal de Justiça. Um nome raro deu uma ocorrência: arquivamento de contrato social, com quatro sócios, capital, ramo e cidade da sede. O pedido do contrato à Junta Comercial **ainda não foi feito**, então a parte da filiação é o que a regra permite esperar, e não o que foi visto. Dica de [ferrazrafael2003-art](https://github.com/ferrazrafael2003-art).

## Processo antigo pelo número
O número velho vira o novo (`NNNNNNN-DD.AAAA.J.TR.OOOO`) e o dígito se calcula:

```bash
python3 ferramentas/processo.py 0003741 2019 2 00 0000
```

A consulta do tribunal mostra partes, datas e se os autos foram eliminados. Veja isso antes de pedir vista.

## Jornais paulistas de assinatura: o que a busca grátis já diz
*O Estado de S. Paulo* e a *Folha* não estão na Hemeroteca. Os dois têm acervo próprio, com busca por palavra lida por máquina. Abrir a página costuma pedir assinatura, mas o resultado da busca já ajuda.

**[Acervo Estadão](https://acervo.estadao.com.br)**, de 1875 até hoje. Serve para a coluna "Falecimentos" (nome, idade, pais, cônjuge, filhos casados com o nome dos genros, cemitério), missas de 7º dia, listas de reservistas, notícias do Fórum e anúncios.
1. Busque o nome entre aspas, ou o sobrenome raro. O resultado mostra a data e a página, e um gráfico por década diz quantas vezes o nome aparece.
2. Os resultados vêm 10 por vez. Se a troca de página ou de busca travar, recarregue a página.
3. Ao abrir a página, a palavra fica marcada em vermelho.
4. A página inteira passada de uma vez na leitura automática sai quase vazia. Recorte a imagem em faixas e leia cada uma.

**[Acervo Folha](https://acervo.folha.com.br)**, a *Folha de S.Paulo* e as *Folhas da Manhã* e *da Noite*, de 1921 em diante.
1. Use o campo "Exatamente esta frase", um nome por vez. Dá para limitar o período.
2. Sem abrir, a lista mostra a data e o número da edição. Cada resultado tem um código de página no link (o parâmetro `anchor`).
3. Dois nomes buscados em separado deram o mesmo código? Estão na mesma página: bom sinal de nota de falecimento ou de missa da família.
4. Para ler, vá a uma biblioteca com acesso ou peça a um assinante.

**Exemplo inventado:** "João Jatobá" aparece em três edições logo depois da morte dele. "Maria Imbuia" aparece uma vez só, com o mesmo código de página da segunda. No Estadão, a coluna diz "JOÃO JATOBÁ. Faleceu ontem, aos 80 anos, filho de... casado com d. Maria Imbuia Jatobá. Deixa os filhos...".

**Quando engana:**
- Depois de algumas buscas, aparece o aviso de assinatura. Pare aí, sem contornar.
- A busca é por frase exata: nome cortado ou mal lido não aparece. Anúncio de missa em letra enfeitada quase nunca entra na leitura: zero não prova nada.
- **E ela também inventa gente que não existe.** A busca varre o texto que o OCR cuspiu, numa fita corrida: ponto final, fim de parágrafo e **divisão de coluna** não existem para ela. Duas palavras em frases diferentes, ou em **colunas diferentes** da página, contam como a frase que você procurou. Isso derruba a busca quando alguma parte do nome é **palavra comum da língua**: Rosa, Campos, Flor, Neves, Santos, Cruz, Amor, Paz, Dias. A contagem enche, e nenhum resultado é gente.
  Os quatro jeitos de enganar, todos vistos numa varredura só (exemplos reescritos com o nome inventado "Rosa Campos"):
  1. **Fim de frase mais começo da seguinte:** "...colheu uma **rosa**. **Campos** inteiros foram queimados naquele ano."
  2. **Duas colunas diferentes:** "...três dúzias de **rosa**s" no pé de uma coluna, e "**Campos** de futebol serão interditados" no alto da coluna ao lado. Esse é o pior, porque na tela as duas partes ficam longe uma da outra.
  3. **Adjetivo ou substantivo mais sobrenome de outra pessoa:** "a **rosa** que **Campos** de Oliveira trouxe".
  4. **OCR de letra ornamentada:** o nome de uma cidade, no cabeçalho enfeitado de um anúncio, lido como o nome procurado.
  **Como se proteger:** abra **sempre** a imagem, porque nenhum desses se denuncia na lista; **olhe onde a marca verde caiu**: se as duas partes do nome estão em parágrafos ou colunas diferentes, é lixo, e isso se vê em dois segundos; quando o nome tem palavra comum, **busque sozinha a parte incomum** e leia a lista; e ponha no fim da fila o jornal de região que não tem nada a ver com a família.
  **Testado em 29/12/2026**, com o código de verificação digitado por pessoa: de cinco ocorrências levantadas para um mesmo nome, **quatro eram isso** e a quinta era homônima de outra região, de geração muito mais velha. Nenhum parente. **Quando engana:** não conclua que o nome não existe no acervo: o avesso, logo acima, continua valendo. Falso positivo e falso negativo moram no mesmo acervo. Dica de [araujogbs](https://github.com/araujogbs).
- Mesma página não é mesma nota.
- No Estadão, os resultados de 1940 a 1945 vêm marcados "período de intervenção". A coluna de falecimentos de fim dos anos 1970 pode dizer só "deixa filhos, genros, noras", sem os nomes.

Usado em 28/12/2026, nos dois acervos, com sobrenomes raros. Dica de [helommr](https://github.com/helommr), no [PR 165](https://github.com/jotage0410/genealogia-brasil/pull/165).

## Almanaques e relatórios
- **Almanaque**: profissão, rua, patente, irmandade. Procure a lista de sinais nas primeiras páginas: pode ser medalha ou título.
- **Relatório de presidente de província**: mapas de professores, com freguesia, nomeação e número de alunos. Muitos no [Internet Archive](https://archive.org).
- **Anais da Câmara e das assembleias**: discurso de deputado às vezes transcreve a ficha inteira de um militar. Achou o nome? Folheie as páginas seguintes: a história pode estar seis páginas depois.

Texto de adversário é bom para data, cargo e lugar. Não serve para dizer quem tinha razão.
