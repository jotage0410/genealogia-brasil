# Processos da Inquisição: cristãos-novos do Nordeste

Muita família do Nordeste tem, na ponta da árvore, um cristão-novo dos séculos 16 e 17. Os processos da Inquisição contam quem eram os pais, os irmãos, o marido e os filhos, com o lugar de origem. Às vezes são o único papel que fala dessas pessoas.

Estão no [Digitarq](https://digitarq.arquivos.pt), da Torre do Tombo, com imagem grátis e sem login.

## Achar o processo

1. No Digitarq, pesquise pelo nome. O título vem como "Processo de Fulana". A busca não respeita aspas: leia a lista inteira.
2. A cota diz o tribunal: "Inquisição de Lisboa", "de Coimbra" ou "de Évora", e o número do processo. No código de referência aparecem como TSO-IL, TSO-IC e TSO-IE.
3. **Quem foi preso nas visitações ao Brasil** (Bahia em 1591 a 1593; Pernambuco, Itamaracá e Paraíba em 1593 a 1595) era mandado para Lisboa. O processo está no tribunal de Lisboa, não no lugar onde a pessoa morava.
4. Abra a ficha. Quando foi tratada pelo arquivo, a aba "Descrição" traz naturalidade, morada, pais, cônjuge, estado civil, acusação e as datas de prisão, sentença e auto-da-fé. Veja também "Atores relacionados".
5. Para as fotos, use o botão que diz quantos ficheiros o processo tem. Cada imagem é uma página, numerada em sequência.

Número com sufixo, como "proc. 1234-1", costuma ser de outra pessoa da mesma casa, processada na mesma época. Vale abrir. A ficha do "-1" diz "sem imagem"? Leia o campo de história da ficha. "Encontra-se cosido ao processo n.º 1234" quer dizer que as folhas do "-1" foram costuradas no processo principal e estão nas imagens dele, em sequência. Exemplo inventado: as folhas 56 a 218 do 1234-1 começam na imagem 113 do 1234. Testado em 28/12/2026, num processo de Coimbra.

## Não trocar de pessoa

Nomes como Isabel, Branca, Violante e Beatriz Dias, ou Fernandes, se repetem muito entre cristãos-novos. Já descartamos quatro processos de homônimas antes de achar os certos.

- Confira **naturalidade, morada, pais e cônjuge** na ficha. Basta um deles não bater para ser outra pessoa.
- A **data da prisão** precisa caber na vida dela. Exemplo inventado: Rita Curió nasceu por volta de 1515 e morreu antes de 1590. Um processo de Rita Curió aberto em 1620 é de outra mulher.
- O **tribunal** também separa: quem morava em Trás-os-Montes ia para Coimbra; quem foi preso em Pernambuco, para Lisboa.
- Ficha marcada "Não tratado arquivisticamente" ou "Registo migrado" pode ter só o nome. Abra as imagens antes de descartar.

## Habilitação: quem quis entrar para o Santo Ofício
Além dos réus, há os candidatos. Quem queria ser "familiar" do Santo Ofício, ou casar com um, tinha a família investigada. O processo copia batismos e casamentos dele, dos pais e dos avós, às vezes de livros que não existem mais, e ouve vizinhos. Vale para todo o Brasil, até o começo do século 19. Comerciante, capitão ou padre na família é bom motivo para procurar.

1. No [Digitarq](https://digitarq.arquivos.pt), busque "Diligência de habilitação de" e o nome. Busque também o nome do sogro e dos irmãos.
2. Veja se a ficha diz quantas imagens há. A letra da cota é o primeiro nome: "Habilitações, José, maço 1".
3. Folheie até achar as certidões copiadas. Elas dizem a igreja, o livro e a folha.
4. Anote, para cada parentesco, se veio de uma certidão ou da fala de uma testemunha.
5. Leia os boatos com calma. As testemunhas contam filhos de fora do casamento, inclusive de mulheres escravizadas ou indígenas, que não aparecem em outro papel.

Exemplo inventado: o livro de batismos de 1690 se perdeu, mas a habilitação do neto de Bento Jatobá, de 1750, copia o batismo de Bento, com os pais.

*Engana:* testemunha repete o que ouviu, e isso não prova. O processo pode trazer dois batismos diferentes para a mesma pessoa, porque o primeiro era de homônima: vale o que o tribunal aceitou depois. Muitas fichas dizem só o nome, sem os pais. Testado em 01/01/2027, em processos de paulistas do século 18 lidos na imagem. Dica de [rafaelss95](https://github.com/rafaelss95).

## Nome entre colchetes na ficha

A ficha pode dizer "filha de [Simão Jatobá] e de Rita Curió". **O que está entre colchetes foi completado pelo arquivista**, por outra fonte ou por leitura dele. Não é o que se lê no papel.

- Trate como **provável** até achar o nome escrito no processo.
- Se as partes legíveis do processo só citam a mãe, isso é informação. Não complete o pai por palpite (veja [prova](02-prova.md)).
- Um nome estranho na tradição da família pode ser leitura errada de uma abreviatura. "Vio.te", por exemplo, é "Violante" e pode virar outro nome numa cópia mal lida.

## Coimbra e Évora: a ficha por endereço e as siglas antigas

### A ficha e as imagens pelo endereço
O Digitarq também responde por endereço, sem login. Serve para ler a filiação de vários processos de um período sem abrir um por um, e para achar a sessão de genealogia sem folhear o processo inteiro.

1. **Busca:** `https://digitarq.arquivos.pt/api/docs/search?query="Processo de NOME"&dateInitial=AAAA-MM-DD&dateFinal=AAAA-MM-DD&fromIndex=0`. Vêm 10 resultados por vez. Pedir mais com `max` não funciona: troque `fromIndex` por 10, 20, 30.
2. **Ficha:** `https://digitarq.arquivos.pt/api/docs/details/ID`, com o ID que veio na busca. O campo `description` traz naturalidade, morada, pais, cônjuge, datas de prisão e de sentença e o auto-da-fé.
3. **Imagens:** `https://digitarq.arquivos.pt/api/rdigital/ID?max=1000` lista as folhas digitalizadas. `filesCount` igual a 0 quer dizer que o processo só tem a ficha.
4. **A genealogia:** nos processos de Coimbra do século 18 que lemos, a sessão de genealogia vem depois do inventário e da primeira confissão, com a palavra "Genealogia" no alto da folha. Abra uma imagem a cada 10 ou 20 para achar o trecho.

Peça uma coisa de cada vez. Se vier o erro 429, o site está pedindo para esperar: pare um pouco antes de seguir. Não é para baixar o arquivo em massa.

**Exemplo inventado:** a busca "Processo de Bento Jatobá" entre 1700 e 1705 dá um ID. A ficha diz "Pai: Simão Jatobá, sapateiro; Mãe: Rita Curió". Nas imagens 40 a 45, a genealogia diz os irmãos, os filhos e a idade de cada um.

**Quando engana:** buscar pelo nome da aldeia não traz todos os réus de lá, porque a busca não lê a descrição inteira. Busque pelo nome do réu. Há fichas "Documento em falta". Testado em 28/12/2026, em quatro processos de Coimbra do século 18, lidos na imagem. Dica de [helommr](https://github.com/helommr), no [PR 165](https://github.com/jotage0410/genealogia-brasil/pull/165).

### "R.C." e "M.C." não são a sentença
Nas fichas que vieram da base antiga de 1995 (elas dizem "Este registo foi migrado de uma base de dados Oracle"), o campo "Outros Dados" começa muitas vezes com **R.C.**, **M.C.** ou **M.M.C.** Isso é o **estado de conservação** do processo: razoável, mau, muito mau. Não quer dizer "reconciliado" nem "relaxado em carne".

- A prova está na mesma ficha: mais abaixo, "Características físicas" diz "Razoável" quando há R.C., e "Má" quando há M.C. As fichas com M.M.C. dizem "retirado da leitura".
- Há fichas com "R.C." que dizem, à parte, "mais tarde, foi reconciliado".
- A ficha só tem "R.C."? Ela não diz nada da sentença. Procure nos processos de parentes, digitalizados: a confissão ou a genealogia costuma dizer "foi relaxado à justiça secular" ou "faleceu nos cárceres". As fichas novas escrevem a pena por extenso ("Sentença: auto-da-fé de ...").

**Exemplo inventado:** "Outros Dados: R.C.; termo de soltura em 1660-05-24" quer dizer processo em estado razoável e réu solto no dia seguinte ao auto. Uma ficha só com "R.C." e sem termo de soltura pode ser de um réu relaxado.

**Quando engana:** o Digitarq não explica a sigla em lugar nenhum, e é fácil ler R.C. como "reconciliado". Testado em 28/12/2026: uma ficha antiga só com "R.C." era de um réu relaxado num auto-da-fé, o que a confissão do filho, em outro processo, mostrou. Dica de [helommr](https://github.com/helommr), no [PR 165](https://github.com/jotage0410/genealogia-brasil/pull/165).

## O que ler

| Parte do processo | O que costuma trazer |
|---|---|
| Capa e primeira folha | Nome, condição ("cristã-nova"), terra, data do começo |
| Perguntas ao preso | Pais, irmãos, cônjuge, filhos, onde moram. Nos processos dos anos 1540 que lemos, não havia sessão de genealogia separada: a família aparecia aqui |
| Depoimentos de testemunhas | Parentes que denunciam ou defendem, com o grau ("sua tia", "cunhado") |
| Contraditas e defesa | Às vezes, a história da família contada pelo próprio réu |
| Abjuração | "Eu, Fulana, cristã-nova, moradora em...": confirma nome e morada |
| Acórdão e sentença | Pena, data do auto-da-fé, quem assinou |
| Petições e provisões depois da sentença | Pedido para tirar o hábito penitencial, com a situação da família (pobreza, filhos pequenos) |

**Abreviaturas que aparecem muito:** "xpã noua" e "xpão nouo" (cristã-nova, cristão-novo), "mor.or" (morador), "q" (que), "dto" (dito), "recon." (reconciliada), números em romano minúsculo ("xxbj" é 26).

**Mancha de água** é comum e apaga o meio da folha. O nome que falta numa folha pode estar na margem, no pé da página, na abjuração ou num depoimento.

## Cruzar com o que já foi publicado

- **Denunciações e Confissões** das visitações da Bahia e de Pernambuco foram publicadas. Servem mesmo para quem nunca foi preso: veja [a família nos depoimentos](#a-família-nos-depoimentos).
- **José Antônio Gonsalves de Mello, *Gente da Nação*** reúne famílias cristãs-novas de Pernambuco, com os processos citados.
- **[BRASILHIS](https://brasilhis.usal.es)**, da Universidade de Salamanca, tem fichas de pessoas ligadas ao Brasil de 1580 a 1640, muitas com filiação, casamento e a fonte de onde vieram.
- **Joy Oakley, *Lists of the Portuguese Inquisition*, vol. III, Coimbra 1565–1781** (Society of Heshaim, Londres, 2021) transcreve as listas dos autos-da-fé, com a sentença de cada réu. O índice de nomes e de lugares está num PDF grátis no site [sephardi.org.uk](https://www.sephardi.org.uk) (arquivo "Portuguese-inquisition-Vol-III-summary.pdf"). Procure "Sobrenome, Nome". Página sem † é do réu; página com † é de um parente citado na entrada de outro réu. Com o número da página, peça o livro impresso numa biblioteca. O PDF só traz o índice, não a sentença, e a cópia do texto pode juntar números: "952" pode ser a página 95 duas vezes. Usado em 28/12/2026 para achar réus de Coimbra; o livro impresso não foi visto.

Livro e base são pista com página. Duas obras que repetem a mesma genealogia, uma copiando a outra, contam como uma prova só. Certificado de comunidade judaica feito para pedido de nacionalidade costuma se apoiar nessas genealogias publicadas: é pista forte, não prova de cada passo.

## A família nos depoimentos

Quem ia à mesa do visitador, para denunciar ou confessar, dizia primeiro quem era: terra, pais, idade, cônjuge, ofício e onde morava. Isso vale para cristão-velho também. É um registro de 1591 a 1595, época em que é difícil achar livro de igreja no Nordeste.

**Os livros**
- *Primeira Visitação do Santo Ofício às Partes do Brasil: Denunciações e Confissões de Pernambuco, 1593-1595* (Recife, FUNDARPE, 1984). Reúne em fac-símile as edições de 1929 e de 1970. Cobre também Itamaracá e Paraíba. Há PDF com texto pesquisável no [Internet Archive](https://archive.org/details/primeira-visitacao-do-santo-oficio-as-partes-do-brasil-denunciacoes-de-pernambuco_202212), grátis e sem conta.
- Bahia, 1591 a 1593: há um volume de confissões e um de denunciações, publicados por Capistrano de Abreu. O de [confissões, na edição de 1922](https://archive.org/details/primeiravisita00sociuoft), está no Internet Archive, também grátis. A leitura automática dele erra muito: "cristão" vira "eristáo". Veja [como procurar nele](#o-livro-da-bahia-a-busca-comum-dá-zero). O de denunciações (São Paulo, Paulo Prado, 1925, 571 páginas) não achamos na internet. A [UFPE tem um exemplar](https://biblioteca.ufpe.br/acervo/303959), no catálogo, na Biblioteca de Ciências Jurídicas, com o número 272.2 M539p 1925. Só lemos a ficha.
- Família de Pernambuco? O livro da Bahia também interessa: o visitador passou primeiro por lá, e trabalhos publicados citam denúncias feitas na Bahia, em 1591, contra moradores de Pernambuco. Isso nós só vimos em trecho.

**Como fazer**
1. Procure a pessoa no índice de nomes. No livro de Pernambuco são dois, um no fim das denunciações e outro no fim das confissões.
2. Procure também no texto do PDF, com as grafias da época: "Olanda" (Holanda), "Breatiz" (Beatriz), "Balthesar", "Rõiz" (Rodrigues), "molher", "ydade". Leitura automática troca letra: tente um pedaço do nome.
3. Leia três tipos de página: a em que a pessoa **depõe**, as em que ela é **denunciada** e as em que é só **citada**, como patroa, vizinha ou sogra.
4. No depoimento dela, copie a abertura: "filha de... e de sua molher...". É ela mesma dizendo quem são os pais.
5. No fim, leia a frase que começa por "do costume". Ali a testemunha diz se é parente, amiga ou inimiga do denunciado. É onde aparece "é tia de sua mulher".
6. Faça a conta da idade: 32 anos em 1594 dá nascimento por volta de 1562.
7. Confira na imagem da página, não só no texto copiado.

Exemplo inventado: Rita Curió depõe em 1594, com 30 anos, filha de Simão Jatobá e de Ana Sabiá, já defunta. Um lavrador que comia na casa dela a denuncia no mesmo ano e a chama "filha de Ana Sabiá, filha de Firmina Imbuia". Dois depoimentos, três gerações.

### O livro da Bahia: a busca comum dá zero
O texto do Internet Archive tem dois espaços entre as palavras. Quem baixa o arquivo e procura "Bento Jatobá" não acha, mesmo que ele esteja lá.

1. Na página do livro, abra **Full Text** e salve o texto.
2. Rode `python3 ferramentas/buscar_texto.py livro.txt "Bento Jatobá" --grafias`. Ele junta os espaços e as palavras partidas no fim da linha.
3. Deu zero? Procure só o sobrenome, e depois um pedaço dele, como "atob". A leitura troca letra no meio do nome.
4. Antes de aceitar o zero, procure um nome que está no índice do livro. Não voltou? O problema é a busca.
5. Achou? Abra a imagem da página.

*Engana* de três jeitos. Pedaço curto traz gente demais. O texto vem sem divisão de páginas: a ferramenta diz sempre "p. 1", então ache a página pelo leitor do site. E o nome no alto da página se repete: a contagem é de menções, não de pessoas.

**O que dá para tirar além dos pais**
- **Morte aproximada:** "defunta", ou "haverá quatro anos que é falecida".
- **Casamento aproximado:** um feitor que diz ter servido o casal "haverá quinze anos".
- **Casamento anterior:** se a neta é "cristã-velha" e a avó da árvore era cristã-nova, aquela neta vem de outra união. É dedução: anote como provável.

**Quando engana**
- **Idade "pouco mais ou menos".** Use como "por volta de".
- **Quem fala de terceiros repete o que ouviu.** O que a pessoa diz dos próprios pais vale mais do que o que o vizinho diz.
- **A edição tem erro.** Vimos um depoimento de janeiro de 1594 impresso como 1584. Olhe a data do depoimento anterior e a do seguinte.
- **A introdução do livro não é documento.** O autor resume famílias inteiras ali. Vá à página que ele cita.
- **Não estar no livro não quer dizer nada.** Só aparece quem depôs ou foi citado, e parte dos livros da visitação se perdeu.
- **É transcrição.** Para tratar como provado, o melhor é ver o manuscrito, que está na Torre do Tombo.

O texto é duro: tem escravidão e denúncia entre parentes. Leia sabendo disso.

## O que foi testado

Em 12/2026, [cassianoliveira](https://github.com/cassianoliveira) leu inteiros três processos da Inquisição de Lisboa, de 1543 a 1546, e as fichas de outros quatro, de homônimas, todos com imagem aberta no Digitarq. Não testamos processos dos tribunais de Coimbra e de Évora além da ficha, nem processos do século 17.

Em 27/12/2026, ele baixou o livro de Pernambuco (754 páginas de PDF) e o Claude procurou nele uma família que já conhecia por genealogias. Dois antepassados depunham e declaravam os pais; outros quatro depoimentos falavam da geração de cima. Um dos anos de nascimento da árvore estava errado em 14 anos. As páginas principais foram conferidas na imagem. Busca de controle: dois sobrenomes que as genealogias citavam no livro apareceram, e outros da mesma árvore, de gente mais nova, não. Numa contagem automática, que é aproximada, 216 de 229 aberturas de depoimento diziam de quem a pessoa era filha.

Em 28/12/2026, ele testou o livro de confissões da Bahia. Controle: 40 nomes tirados do índice do próprio livro, procurados só no corpo dele. Do jeito comum, no arquivo baixado, voltaram 0. Com `buscar_texto.py`, voltaram 25. Com `--grafias`, 32. Aceitando letras parecidas no nome e no sobrenome, 39. O exame foi só no texto digital; as páginas não foram conferidas na imagem.
