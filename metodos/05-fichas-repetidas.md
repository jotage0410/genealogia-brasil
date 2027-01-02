# Ficha repetida: procurar, juntar e escrever para quem fez

Em árvore coletiva, outro parente pode ter feito a mesma pessoa com o nome errado. Juntar ajuda os dois lados: uma ficha traz os pais, a outra traz o cônjuge, os filhos e os netos.

## Procurar
1. Sobrenome exato e lugar exato. Depois sem o lugar.
2. Com erro de propósito: letra trocada, sílaba invertida, acento, z e s, y e i, sobrenome a mais (o da mãe) ou a menos.
3. Pelo parente: só o pai, a mãe ou o cônjuge, com o nome em branco.
4. Mulher com o sobrenome do marido no fim. O nascimento de um filho costuma trazer esse nome inteiro.
5. Repita para cada irmão, cada cônjuge e a geração de cima. Onde apareceu uma, costuma haver mais.
6. **Pelo registro.** Abra a página do registro indexado (o índice, não a imagem) e desça até "Anexado na árvore familiar". Se alguém já usou esse registro como fonte, ali estão o nome, os anos e o código da ficha. Abra a ficha e veja pais, cônjuge e filhos: o ramo pode já estar montado. Sem esse bloco, o registro ainda não é fonte de ninguém, e a procura segue pelos passos de cima.

   Exemplo inventado: o óbito de Rita Curió Jatobá mostra "Anexado na árvore familiar: Rita Curió, 1921–1996". A ficha já tem os pais, os irmãos e o marido, Bento Jatobá. *Engana:* registro anexado à pessoa errada aparece do mesmo jeito, e estar anexado a uma ficha não quer dizer que as outras pessoas do registro tenham ficha. Testado em 28/12/2026, em um óbito de Santa Catarina. Dica de [almeidafb](https://github.com/almeidafb), no [PR 116](https://github.com/jotage0410/genealogia-brasil/pull/116).

**Use o formulário de criar só para procurar.** Só para quem já morreu, e com o sim da pessoa: um clique a mais cria uma ficha na árvore de todos. Serve quando a busca por nome da árvore não mostrou ninguém. O formulário compara nome, lugar e datas, e pode mostrar a família já montada por outra pessoa, às vezes com mais gerações.

1. Na ficha, aba **Detalhes**, clique em "Acrescentar pai ou mãe" (ou "Acrescentar filho") e fique na aba "Por nome".
2. Ponha o nome, o sexo, "falecido", o ano e o lugar como estão no papel. Não sabe o lugar? Deixe em branco.
3. Clique em **Próximo**. Antes de criar, o site lista as fichas parecidas. Ainda não criou nada.
4. Alguma parece a sua? Anote o código. Parecida ou não, **feche sem criar e sem ligar**, recarregue a sua ficha e confira que ninguém entrou. Abra a parecida em outra página e compare cônjuge, pais, irmãos e fontes.
5. Repita com a irmã, com o sobrenome de casada: ele pode estar guardado como nome alternativo.

Exemplo inventado: Rita Curió só tem o óbito, com o nome de casada. Ao preencher "Rita Curió" como filha, o site mostra "Rita Jatobá", com os pais e os avós já ligados por outra família. *Engana:* a lista também traz homônimos. Cônjuge e lugar iguais valem mais que nome igual. E lista vazia não prova que a ficha não existe. Testado em 01/01/2027: em dois ramos a família já estava na árvore, com uma a três gerações a mais, e a busca por nome não tinha mostrado. Em outro, com quatro pessoas, só veio um homônimo.

**Vai criar um filho?** Antes, abra a ficha do pai e a da mãe, aba **Detalhes**, parte **Outros parentescos**. Às vezes o filho já existe, ligado só como "Parente", e não aparece entre os filhos. Abra essa ficha e compare cônjuge e datas com o registro. Bateu? Ligue por **Acrescentar Filho(a)**, aba **Por Número de ID**, em vez de criar outra. Exemplo inventado: o casamento diz que Rita Curió é filha de Bento Jatobá; há uma "Rita Curió" como parente dele, com o marido certo. *Engana* porque "Parente" também guarda sobrinhos, afilhados e homônimos: só ligue com um registro que diga a filiação. Testado em 29/12/2026, um caso. Dica de [uaijoaopaulo](https://github.com/uaijoaopaulo), no [PR 241](https://github.com/jotage0410/genealogia-brasil/pull/241).

**Vai criar uma pessoa nova, ou pagar uma certidão?** Antes, compare o código da imagem, o número do termo e a data com os que você já tem. O índice e a leitura automática podem dar dois nomes ao mesmo registro. Bateu tudo? É uma pessoa só, lida de dois jeitos. Fique com o nome que se lê na imagem e guarde o outro como forma do nome. Exemplo inventado: a lista tem duas irmãs, Olívia e Otília Jatobá. As duas casaram em 12 de maio de 1921, no termo 48, na imagem 120. É uma só, e a certidão também. *Engana* porque uma imagem pode ter vários registros, e irmãs podiam casar no mesmo dia: quem separa é o número do termo. Testado em dezembro de 2026: aconteceu duas vezes na nossa pesquisa, com dois agentes lendo o mesmo registro, e numa delas quase pedimos duas certidões. Dica de [viniciusdsandrade](https://github.com/viniciusdsandrade), no [PR 362](https://github.com/jotage0410/genealogia-brasil/pull/362).

**Corrigiu a ficha? Olhe de novo.** Com o nome ou o ano errados, o site pode não perceber a ficha igual. Corrija com o papel que prova, volte à página da pessoa e veja se surgiu algo em "Possíveis repetições". Abra a outra **sem juntar** e anote o que ela traz de novo. Sem fonte, é só pista: escreva a quem criou e pergunte de onde veio.

Exemplo inventado: a ficha dizia "Bento Jatobá, 1931". Com o óbito, virou "Bento Jatobá Curió, 1929", e apareceu outra ficha que diz onde ele nasceu. *Engana:* a sugestão também mostra gente de mesmo nome. Testado em 30/12/2026, em uma ficha. Dica de [guilhermevlima-gif](https://github.com/guilhermevlima-gif), na [issue 948](https://github.com/jotage0410/genealogia-brasil/issues/948).

## Decidir
- Dois dados raros que combinem: nome raro e o mesmo cônjuge, ou os mesmos pais e a data.
- O **histórico de alterações** mostra a conta, o dia e quem mais ela criou. Ficha vazia pode virar prova assim: a mesma conta, no mesmo dia, criou o cônjuge.
- Olhe os sogros. Nome igual com sogro de outro estado é outra pessoa.
- Escreva o que pesa contra.

## Juntar (depois do sim)
1. Anote como as duas estavam. Copie o texto dos alertas.
2. Fique com a que tem fontes. Escreva a prova no motivo.
3. A tela traz os campos preenchidos da outra quando os seus estão vazios, e pode não deixar recusar. Anote o que vai entrar sem prova.
4. Reabra a ficha e os parentes: um casal de pais só, nenhum filho em dobro, "Possíveis repetições (0)".
5. Corrija data errada que veio junto. Já vimos o ano do filho no lugar do ano do pai.

**O site avisou "mesclagem não recomendada"?** O aviso compara os dados das duas fichas, e um deles pode estar errado. Antes de desistir ou de insistir, ache o dado que causou o aviso.

1. Leia o motivo na tela de unir e anote. Saia sem unir.
2. Se for a distância entre os lugares, abra o lápis do nascimento nas duas fichas. Compare o lugar **escrito** com o lugar **padronizado**: o sistema às vezes troca um país ou uma cidade por outro lugar.
3. Veja no histórico de alterações se quem padronizou foi o sistema, e não uma pessoa.
4. Se for o ano, veja se ele tem fonte. Ano sem fonte não derruba um batismo lido na imagem.
5. Era erro, e há papel que liga as duas? Mostre o aviso e o papel à pessoa. Só una com o sim dela, explique o erro no motivo e fique com o valor que tem prova.

Exemplo inventado: a ficha de Bento Jatobá diz "Bélgica", e o sistema padronizou como um lugar em Minas Gerais. A outra ficha dele diz Bélgica, e está certa. O aviso mediu a distância entre os dois lugares. *Engana* porque o mesmo aviso aparece quando são mesmo duas pessoas. Sem papel que ligue as duas, obedeça e não junte. Testado em 01/01/2027, em duas uniões: numa, o lugar padronizado estava errado; na outra, o ano e o país não tinham fonte.

Unir mexe no trabalho de outra pessoa. Por isso a decisão é sempre de quem é dono da pesquisa, par por par ou pela lista.

## Chegou a árvore de um parente: compare antes de juntar

Um primo mandou o arquivo `.ged`, ou a árvore que você tem em outro site ficou diferente da daqui. Antes de copiar qualquer coisa, veja onde as duas se encontram:

```bash
python3 ferramentas/comparar.py minha-familia/entrada/primo.ged
```

1. **Só a outra tem.** O pai e a mãe que faltam na sua vêm primeiro, com quanta gente há acima deles. É pista: pergunte de que papel saiu e procure o papel.
2. **As duas discordam.** Data, lugar, mãe trocada. Uma das duas está errada, e às vezes é a sua. Volte ao documento.
3. **Talvez seja a mesma pessoa.** O nome bate e mais alguma coisa também, mas não o bastante. Abra as duas fichas e decida.

`--pessoa "Rita Curió"` mostra só o que toca nela, com o motivo de serem a mesma.

**Exemplo inventado.** Na sua, a mãe de Rita Curió é Clara Ipê. Na do primo, é Firmina Gameleira. Ele conta que tirou do casamento de Rita, de 1875. Você abre o registro, e está lá: "filha de Manoel Curió e de Firmina Gameleira". Clara era a segunda mulher.

**A mesma árvore, em dois dias.** Outras pessoas mexem nela? Guarde a exportação de hoje e, daqui a um mês, rode `python3 ferramentas/comparar.py em-outubro.ged --versao`. Ele diz quem entrou, quem saiu, que data trocaram e que pai alguém desligou.

*Engana* de dois jeitos. Avô, pai e filho com o mesmo nome e sem data nenhuma ficam em "talvez", e só o papel separa. E duas árvores que concordam não são duas provas: uma pode ter sido copiada da outra. Testado em 30/12/2026, só com árvores inventadas.
## Antes de desfazer uma união
O histórico sozinho engana: ligações feitas à mão no mesmo dia aparecem ao lado da união, e parece que veio tudo de uma vez.

1. Abra a ficha que foi excluída pela união (ela mostra "Pessoa excluída").
2. Clique em **Visualizar detalhes da unificação**.
3. Compare as três colunas: excluída antes, remanescente antes e remanescente depois. Só o que não estava em "remanescente antes" veio da união.
4. A tela tem o botão **Desfazer unificação**: olhe, não clique sem decidir.

Exemplo inventado: o histórico de Bento Jatobá mostra, no mesmo dia, uma união e um filho novo; a tela de detalhes mostra que o filho já estava na ficha, e que a união só juntou duas cópias com a mesma esposa.

Testado em 29/12/2026, em uma união. *Engana* porque a coluna "antes" é a foto do momento da união: não diz quem pôs cada ligação nem quando. Para isso, veja o histórico da ficha do filho. Dica de [virgiliojr94](https://github.com/virgiliojr94), no [PR 629](https://github.com/jotage0410/genealogia-brasil/pull/629).

## O que a ficha esconde: nomes alternativos e os pais de antes da união
Serve para achar grafias novas para buscar, e para saber quem disse primeiro quem eram os pais de alguém.

1. Na ficha, aba Detalhes, abra o bloco **Outras informações**. Ele pode vir recolhido, com os nomes alternativos dentro.
2. Toque em cada nome: aparecem a conta e o dia em que ele foi posto.
3. Em **Últimas alterações**, toque em **Mostrar todos**. Ache as linhas "Unificar" e anote o código da "Pessoa excluída".
4. Abra `familysearch.org/pt/tree/person/changelog/CÓDIGO` com esse código. O histórico da ficha excluída ainda mostra os pais que ela tinha e quem os pôs.

Exemplo inventado: a ficha de Rita Curió esconde o nome "Ritinha Coriol", posto por um primo em 2022. A ficha unida a ela, de 2019, já dizia que os pais eram Simão Curió e Ana Jatobá: é a memória de outro ramo.

Testado em 29/12/2026, em cinco fichas e três históricos: apareceram quatro nomes alternativos que a leitura da ficha não tinha mostrado. *Engana:* quem criou a ficha pode ter copiado de outra árvore. Vale como memória da família, não como registro. Dica de [marcosteixeira](https://github.com/marcosteixeira).

## A ficha está com o nome de outra pessoa: ache o papel que causou a troca
Serve quando o código é do seu antepassado, com as datas e o cônjuge certos, mas o nome ou os pais são de gente que você nunca viu. Antes de concluir que a ficha é de outra pessoa, ou que você errou, procure de onde veio o nome estranho.

1. Na ficha, abra a aba **Fontes** e ache o título que traz o nome estranho. Os outros títulos costumam trazer o nome certo.
2. Abra essa fonte e copie todas as pessoas, com o papel de cada uma. Se for o batismo de um neto, compare as duas avós: a fonte pode estar presa à avó paterna com o nome da avó materna, ou ao contrário.
3. Data que não combina com os seus papéis? Faça o mesmo: procure entre as fontes da pessoa, da mãe e do pai um registro com o dia que não bate. Veja o lugar e os pais. Pode ser um homônimo de outro lugar.
4. Em `familysearch.org/pt/tree/person/changelog/CÓDIGO`, com o código desta ficha, que aparece no endereço dela, veja o dia de cada troca e, quando alguém escreveu, o motivo. Nome trocado puxa outros erros: alguém pode ter tirado os pais certos porque "o sobrenome não combina".
5. Guarde o papel que prova o nome certo e anote, com o dia, cada troca. Corrigir nome, pais ou fonte dos outros pede o seu sim. Muitas vezes o melhor é [escrever para quem fez](#escrever-para-quem-fez).

Exemplo inventado: a ficha de Rita Curió, mulher de Bento Jatobá, aparece como "Ana Ipê". Uma das fontes é o batismo do neto Simão Jatobá: avós paternos, Bento Jatobá e Rita Curió; avós maternos, Tomé Sabiá e Ana Ipê. O nome da outra avó foi parar na ficha da Rita. Meses depois, outra pessoa tirou os pais Curió e pôs os pais que achou na ficha da Ana Ipê.

Testado em 31/12/2026, em uma ficha com 22 fontes: o nome estranho era o da outra avó, no batismo de um neto, e uma data que não batia era a de um homônimo batizado longe dali, num índice preso à mesma ficha. O histórico mostrou o dia de cada troca e os pais que foram tirados. *Engana:* se a única fonte da pessoa é um índice, ele também pode ter trocado as avós. Abra a imagem, ou ache outro neto. E uma mulher pode ter dois sobrenomes de verdade, o de solteira e o de um casamento anterior.

## Ao juntar dois arquivos GEDCOM, confira as fontes pelo evento

Uma fonte pode continuar na lista de documentos e perder a ligação com o nascimento que ela comprova. Para descobrir se isso aconteceu, abra o nascimento na árvore que saiu da união e veja se consegue chegar aos dois documentos por ali.

1. Guarde os originais e trabalhe com cópias. No [GED Merge](https://gedmerge.com/), em **Merge**, abra a sua em **Main GEDCOM file** e a outra em **Incoming GEDCOM, CSV or spreadsheet**. O programa roda no seu navegador e diz que não envia o arquivo. Deixe desligados o mapa e as buscas on-line: eles mandam nomes de lugares para fora.
2. Compare pais, cônjuge e datas antes de usar **Confirm**. Se ainda houver dúvida sobre a pessoa, deixe o par para depois.
3. Se as duas notas e as duas fontes servirem, escolha **B** (*Keep both*) em **Notes** e também em **Source** dentro de **Birth**. São escolhas separadas.
4. Use **Save GEDCOM** e **Download GEDCOM**. Salve como outro arquivo. Abra o resultado numa árvore vazia e confira as notas na pessoa e as duas referências no nascimento.

**Exemplo inventado.** Na primeira árvore, o nascimento de Rita Curió cita o registro civil. Na segunda, cita um batismo que informa o dia do nascimento. Depois da união, abra o nascimento de Rita e siga cada referência até o respectivo documento.

**Teste de 29/12/2026.** Em dois arquivos fictícios com homônimos, o [programa nesta versão](https://github.com/rodoslovje/ged-merge/tree/1224d5595a46ec39620f860cc84a62b6e3efeff5) sugeriu o par com os mesmos pais. Sem escolher os campos, a nota recebida ficou de fora e só a primeira fonte continuou ligada ao nascimento. Com as duas escolhas acima, ficaram as duas notas e as duas referências. O teste usou as funções do programa. Os nomes dos botões foram conferidos no código da interface em inglês. Dica de [viniciusfoscaches](https://github.com/viniciusfoscaches), no [PR 237](https://github.com/jotage0410/genealogia-brasil/pull/237).

## Siga o rastro de quem fez a ficha
Achou na árvore coletiva uma ficha de falecido que pode ser da sua família? Quem a fez costuma ter subido também os pais, os irmãos e, às vezes, **a fonte que você nem sabia que existia**. Serve quando o índice dá zero e a ficha é a única pista.

1. Abra a ficha e espere carregar tudo. Lida depressa, ela parece vazia.
2. Em **Fontes**, abra cada uma. Anote o título, o dia e quem anexou. Interessa o livro ou a lista de onde saiu, e não só o nome.
3. Em **Recordações**, veja fotos, papéis e histórias.
4. Em **Últimas alterações**, veja quem criou a ficha e o que foi alterado. Um nome trocado ou uma união desfeita conta muito.
5. Vá aos **pais, irmãos, cônjuge e filhos** ligados a ela e repita os passos 2 a 4. Anote quem aparece de novo como autor.
6. **Veja as outras cargas da mesma pessoa.** Quem é da família costuma subir a família inteira, em poucos dias. Nas fichas vizinhas, procure o mesmo autor e **datas próximas**: irmãos, tios e sogros postos na mesma semana costumam ser do mesmo ramo, mesmo sem ligação entre si. Anote o que cada carga trouxe de fonte e de foto.
7. Registro achado na busca com o sinal de "anexado"? Abra a ficha a que ele está ligado: é por ali que se entra na árvore do outro.
8. Achou uma fonte nova? Volte a ela e leia **as páginas vizinhas**, atrás dos seus.
9. Ficou sem resposta? Escreva a quem fez, como está logo abaixo.

**Exemplo inventado:** a busca por Bento Jatobá na Vila do Cedro dá zero. Existe uma ficha de Simão Jatobá, feita por um desconhecido, com a nota "41 anos na lista de eleitores de 1890". Ninguém sabia dessa lista. Aberto o volume, Bento está duas linhas abaixo, com o nome do pai.

**Cuidados:**

- É olhar, e não mexer: não edite, não anexe e não junte fichas nesse passeio.
- Leia o que a pessoa publicou sobre **falecidos**. Não pesquise quem ela é, não entre em ficha de vivo e não guarde o e-mail dela.
- Não gaste tempo na ficha que a sua própria família fez: ela costuma repetir o que você já sabe.

**Quando engana:** ficha sem fonte é opinião, e árvore grande copia de outra árvore grande. Três fichas iguais da mesma pessoa valem uma. O que sobe de nível é o papel que você leu, e não a ficha.

Testado em 31/12/2026 e 01/01/2027, em Minas: a nota de uma ficha alheia levou a uma lista de eleitores de 1895 que não vinha em nenhuma busca nossa por nome. Muitas outras fichas não tinham fonte nenhuma e ficaram só como pista.

## Escrever para quem fez
Pode ser um primo com foto, certidão e história. Modelo em `modelos/MENSAGEM.md`. Quem manda lê e aprova o texto. Sem citar gente viva e sem pesquisar quem é a pessoa da conta.

### O correio do FamilySearch virou chat
Serve para mandar a mensagem, e para ler a que um parente mandou. O endereço antigo, `familysearch.org/messaging/mailbox`, agora abre um [artigo que apresenta o chat](https://www.familysearch.org/en/blog/new-familysearch-chat). As conversas ficam num painel, em qualquer página do site.

1. Entre na conta e abra qualquer ficha da árvore.
2. No alto da página, clique no ícone **Chat**. As conversas estão em **Privado**, com a data da última mensagem.
3. Abra a conversa. Mensagem comprida aparece cortada: clique em **Mais** e leia até o fim.
4. Escreva a resposta fora dali, num arquivo, e só cole quando quem assina aprovar. **A tecla Enter envia**: quem digita direto manda a mensagem pela metade.
5. Confira o texto no campo e clique na seta. A mensagem entra na conversa com "Agora há pouco".

O campo aceita até 5.000 letras. Foto entra em .jpg, .png ou .gif, até 5 MB, e o site avisa que pode levar 15 minutos para revisar.

Exemplo inventado: a lista mostra "Curió1234". Ao abrir, a mensagem é assinada por Rita Curió, de Portugal, que pergunta por Bento Jatobá.

*Engana* porque a lista mostra o nome da conta, que pode não ser o da pessoa: confira pelo texto antes de responder. Testado em 02/01/2027: li uma mensagem e respondi com 1.901 letras, que chegaram inteiras. Não testei começar uma conversa nova nem mandar foto. Dica de [rodrigoleonessa](https://github.com/rodrigoleonessa).
