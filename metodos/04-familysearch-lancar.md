# FamilySearch: lançar com prova

A árvore é uma só para todo mundo. O que você muda, muda para todos.

## Vivos e falecidos
- Ficha de pessoa viva só aparece para quem criou. Por isso a mãe pode existir duas vezes: na conta dela e na sua.
- Falecido é público. Se o avô já faleceu e um parente criou a ficha, ligue pelo código em vez de criar outra.
- Nunca marque vivo como falecido para a ficha aparecer.
- **Para uma tia entrar:** ela cria a conta dela, põe a si mesma e liga o pai ou a mãe falecidos pelo código da ficha. A linha para cima aparece pronta.

## Ligar um falecido como pai ou mãe
1. Ficha do filho, Detalhes, "Acrescentar pai ou mãe", "Por número de ID".
2. Confira nome, datas e pais na tela, depois confirme.
3. Se já havia o outro genitor sozinho, ficam dois quadros. Junte com "Acrescentar o cônjuge" no quadro dele, com o mesmo código.
4. Sobrou vínculo repetido? Remova pelo lápis do quadro repetido.
5. **Tradução perigosa:** "Excluir pessoa" ali é só o vínculo ("Remove Person"). Na dúvida, troque `/pt/` por `/en/` no endereço e releia.

## Subir um ramo inteiro, de uma vez
Serve quando você tem casamentos antigos que dizem os pais e os avós dos noivos, e a ficha da árvore coletiva para num casal sem pais. Em Portugal, no século 18, quatro casamentos de uma aldeia podem dar trinta pessoas. Faça antes a lista de quem vai entrar, com o papel de cada ligação: o Claude só lança depois do seu sim.

1. **Antes de criar, abra a ficha de cada ponta** e veja "Pais e irmãos". Muitas vezes outra pessoa já subiu o ramo, com outra grafia.
2. Suba um casal por vez: primeiro o pai, em "Acrescentar pai ou mãe", depois a mãe, em "Acrescentar o cônjuge", no quadro dele.
3. **Leia todas as sugestões do site**, e não só a primeira: aldeia, época e cônjuge. Nome igual em outro distrito não é ele.
4. **A sugestão pode ser alguém que você criou há dois minutos.** Em aldeia pequena, sogra e nora têm o mesmo nome, e os maridos também. Confira o código antes de clicar em "Acrescentar correspondência".
5. O casal já existe, porque é avô por dois lados? Use "Por número de ID" com o código do marido e escolha **Selecionar casal**: os dois entram juntos.
6. No casamento, escreva no motivo o arquivo, o livro, a imagem e o link. Há dois casais com os mesmos nomes? Diga isso ali, para ninguém unificar por engano.
7. No fim, abra a árvore a partir do casal de baixo e confira linha por linha.

**Exemplo inventado:** Bento Jatobá e Rita Curió casam em 1730. Os pais dele também se chamam Bento Jatobá e Rita Curió. Ao criar a sogra, o site sugere a nora. É outra pessoa: crie nova e avise no motivo do casamento.

**Quando engana:** o site também sugere um casal da mesma aldeia e da época certa que não é o seu. Abra as fichas dos filhos: se a família deles vivia longe e nenhuma fonte liga os dois lugares, não junte. Anote a pista para depois.

*Testado* em 31/12/2026, em Portugal: 32 pessoas de um ramo, com quatro casamentos lidos na imagem.

## Família de criação: padrasto, madrasta, avó que criou
Serve para montar também a árvore de quem criou a pessoa, sem misturar com os pais de sangue, e para entender o filho de outro casamento que aparece na casa.

**Nas suas anotações.** Duas linhas separadas, cada uma com o nome certo. No [dossiê](../modelos/DOSSIE.md) há um quadro só para isso. Na [árvore em HTML](../ferramentas/arvore/README.md), a posição de pai e a de mãe são dos pais de sangue. Quem criou não tem lugar próprio no desenho: escreva na `nota` da pessoa. Se ele teve filhos com a mãe, entra em `pares` dela. Quer a árvore inteira dele? Monte outra pasta de dados, partindo dele.

**Na árvore coletiva.** O filho pode ter mais de um casal de pais, e cada ligação diz de que tipo é. Quem já morreu, só com o seu sim:
1. Ligue o padrasto como pai, sem tirar o pai de sangue. O site supõe que toda ligação nova é "Biológico".
2. Na ficha do filho, aba Detalhes, em "Pais e irmãos", clique no lápis ao lado do nome **dele**.
3. Embaixo do nome do padrasto, troque o tipo. A [ajuda do site, em inglês](https://www.familysearch.org/en/help/helpcenter/article/how-do-i-specify-biological-step-adopted-and-foster-relationships-in-family-tree), lista cinco: biológico, adotivo, guarda, criação e padrasto ou madrasta. Escreva o motivo e salve.

**Onde o papel mostra a criação:**

| Papel | O que ver |
|---|---|
| Segundo casamento do viúvo ou da viúva | quem passou a morar na casa, e desde quando |
| Óbito | a lista de filhos: some a idade de cada um e compare com a data do casamento |
| Inventário e tutela | quem ficou com os menores. Veja [em que folha está](08-inventarios-e-escrituras.md#em-que-folha-está-cada-coisa) |
| Testamento | "a quem criei", "meu enteado", "meu afilhado" |
| Nascimento e batismo | os pais de sangue. É por ele que se tira a dúvida |

Adoção com papel é outro caminho: veja [filho adotivo](07-certidoes.md#filho-adotivo-onde-está-o-papel-em-cada-época).

Exemplo inventado: Rita Curió foi criada pelo padrasto, Simão Jatobá, e quer as duas árvores. O pai dela continua como pai. Simão aparece como padrasto, e os antepassados dele ficam numa árvore à parte.

*Engana* porque o papel quase nunca escreve "criado por". O óbito do padrasto pode chamar de "filho" quem era enteado, e aí parece filho de sangue. **Padrasto, madrasta e meio-irmãos costumam estar vivos:** nesse caso ficam só na sua anotação, sem pesquisa.

Duas famílias assim já foram montadas nas anotações, por quem deu a ideia. **A troca do tipo no site não foi testada:** os passos vêm da ajuda do FamilySearch, vista pela busca em 30/12/2026, e o nome do botão pode mudar. Ideia de [almeidafb](https://github.com/almeidafb), na [issue 678](https://github.com/jotage0410/genealogia-brasil/issues/678).

## Começar uma família que ainda não se liga a ninguém
Serve quando um documento prova um casal e os filhos, mas nenhum deles está ligado à sua linha.

1. Procure antes se já existem.
2. No menu da árvore, abra **Recentes** e, no fim da caixa, **Acrescentar pessoa não conectada**.
3. Preencha e olhe as sugestões antes de criar.
4. A partir dessa ficha, acrescente o cônjuge e os filhos.
5. Ao conferir, abra os grupos **Filhos (n)**: eles podem vir recolhidos, mostrando só a contagem. Confira o **nome junto do código** antes de anexar fonte.

Exemplo inventado: um inventário dá Bento Jatobá, a viúva Rita e três filhos. Crie Bento como pessoa não conectada, depois Rita como cônjuge, depois os filhos.

Testado em 28/12/2026. O grupo recolhido fez uma fonte parar na ficha do irmão; o conserto foi abrir a fonte e usar **Desanexar**, com o motivo. Dica de [virgiliojr94](https://github.com/virgiliojr94), no [PR 190](https://github.com/jotage0410/genealogia-brasil/pull/190).

## Fontes
- Uma para cada papel. Título: "Batismo de Fulano, cidade, 12/05/1880". Link do registro. Na citação: livro, folha, e o que o papel diz daquela pessoa.
- Marque o que ela prova. Sem o marcador, o dado continua com "0 fonte".
- Anexe também aos outros citados: pais, cônjuge.
- Papel lido só no índice entra com esse aviso.
- **A data da fonte só grava se você escolher a sugestão.** Sem data, a lista de fontes e a linha do tempo desarrumam. No campo “Data do evento”, digite a data, clique na sugestão que aparece embaixo e só então em “Salvar”; depois confira a coluna “Data” na aba Fontes. Exemplo inventado: na fonte de Bento Jatobá, digite “1850” e clique na sugestão “1850”. Salvar direto parece dar certo, mas a data não fica. Testado em várias fontes, em 28/12/2026. Dica de [uaijoaopaulo](https://github.com/uaijoaopaulo), no [PR 126](https://github.com/jotage0410/genealogia-brasil/pull/126).
- **No modo navegador, releia o campo antes de salvar.** O texto posto por script pode aparecer na tela e voltar vazio, por causa do próprio formulário ou de extensão de correção, como o Grammarly.
  1. Preencha o campo e leia o valor de novo.
  2. Sumiu? Ponha o foco no campo, selecione tudo e insira com `document.execCommand('insertText', false, texto)`.
  3. Leia outra vez, salve e reabra a ficha para ver se o texto ficou.

  Exemplo inventado: o motivo "Batismo de Rita Curió, 1850" some do campo; com o passo 2, fica. *Engana:* `execCommand` é antigo e um navegador novo pode deixar de aceitar; não testei fora do Chrome. Testado em 29/12/2026, criando fontes e anotações, com as fichas reabertas depois. Dica de [marcosteixeira](https://github.com/marcosteixeira).

### Papel de outro site: a fonte com link, sem subir a imagem
Serve quando a prova está no site de um arquivo, e não no FamilySearch, e o arquivo não deixa claro se a foto pode ser republicada. Quem abrir a ficha confere o papel na origem.

1. Na ficha, aba Fontes, "Acrescentar fonte", "Acrescentar nova fonte".
2. Ponha a data do evento e um título com o que é, de quem, onde e quando.
3. Em "URL da página da internet", cole o link do livro no site do arquivo.
4. Na citação, escreva o arquivo, o livro, o código, a folha e o **número da imagem**. O link costuma abrir o livro na capa, e não na página.
5. Nas anotações, copie o trecho que interessa e diga como leu: na imagem, no índice ou no resumo do arquivo.
6. No motivo, diga o que o papel prova sobre **aquela** pessoa. Depois marque a fonte nos dados que ela prova.

Exemplo inventado: batismo de Rita Curió, 02/02/1740. O link abre o livro, a citação diz "imagem 15, folha 14", as anotações trazem o trecho com os pais e os avós, e o motivo diz "o batismo nomeia os pais".

*Engana* quando o arquivo muda de endereço: o link quebra, e só a citação completa salva. E o link abre o papel inteiro: se ele cita gente viva, não repita o nome dela na fonte. Testado em 30/12/2026, com dezenas de fontes de um arquivo de Portugal, que entraram na hora. No mesmo dia, parte das imagens de livro enviadas às Recordações foi restrita pelo site, sem dizer a regra. Dica de [fornalhacriativa](https://github.com/fornalhacriativa).

### A foto enviada ficou restrita: como perceber e o que fazer
Serve para não perder o papel que você subiu como fonte ou recordação. O FamilySearch confere cada arquivo pelas [regras de envio](https://www.familysearch.org/pt/legal/familysearch-upload-guidelines-and-policies) e pode restringir um deles sem dizer o motivo.

1. **Antes de enviar**, guarde o original fora do site.
2. Na fonte, escreva também a transcrição e a referência do arquivo. Esse texto continua lá, mesmo se a imagem cair.
3. **Umas horas depois**, abra a fonte e a galeria de recordações e veja se algum item diz "Restrito". Olhar só a lista de fontes da ficha não basta: ela parece normal.
4. Ficou restrito? Chega um e-mail. Para contestar, é você quem responde a ele, em até 30 dias. Diga o que é o papel, de que arquivo público veio e que o antepassado já morreu. Passado o prazo, o site apaga a imagem.

Exemplo inventado: o processo de naturalização de Bento Jatobá, em PDF, entra como fonte. Na ficha está tudo certo, mas ao abrir a fonte aparece "Restrito". A transcrição continua lá, e a pessoa responde ao e-mail.

*Engana* porque um arquivo passa e outro parecido não: não sabemos a regra. Testado em 29/12/2026, com cinco envios: quatro foram liberados em menos de uma hora, e um PDF de processo de naturalização ficou restrito, sem o motivo. Contestamos, e em 01/01/2027 ainda não havia resposta. Dica de [rodrigoleonessa](https://github.com/rodrigoleonessa).

### Uma fonte para a família inteira
Lista de navio, de hospedaria ou de censo nomeia a família toda. Criar a mesma fonte em cada ficha espalha cópias, e um conserto depois teria de ser feito em todas. Crie uma vez e anexe a cada pessoa:

1. Na ficha de um deles, aba Fontes, "Acrescentar fonte", "Acrescentar nova fonte". Preencha e deixe marcado "Acrescentar a fonte à minha caixa de fontes".
2. Abra a caixa de fontes, em `familysearch.org/pt/tree/sources/`. Na linha da fonte, toque em "Anexar".
3. Escolha "Pelo número de ID", cole o código da outra pessoa e toque em "Procurar".
4. **Confira o nome e as datas que o site mostra.** Escreva o motivo, com o que o papel diz daquela pessoa, e toque em "Anexar".
5. Repita os passos 2 a 4 para cada um.

Exemplo: a lista da hospedaria traz Bento Jatobá, a mulher Rita Curió e quatro filhos. Uma fonte, seis fichas. No motivo de cada uma vai a linha dela: "Rita, mulher, 36 anos".

Testado em 27/12/2026, com uma página de hospedaria e dez pessoas. **Quando engana:** código colado errado anexa à pessoa errada, por isso o passo 4. E a fonte não marca nenhum dado: o evento de chegada continua com "0 fonte" até você marcar em cada ficha. Dica de [almeidafb](https://github.com/almeidafb), no [PR 57](https://github.com/jotage0410/genealogia-brasil/pull/57).

### O site pode anexar os pais junto
Serve para não ligar um documento à ficha errada sem perceber.

1. Na tela de anexar, clique em **Anexar** só na linha da pessoa e salve.
2. Antes de sair, olhe as linhas de pai, mãe e cônjuge: ficaram verdes, com **Desanexar**? O site anexou junto.
3. Não era para anexar? Clique em **Desanexar** e confira, na caixa que abre, o nome e o código antes de confirmar: a ordem dos botões muda depois de cada retirada.
4. Reabra a aba Fontes de cada ficha.

Exemplo inventado: o óbito de Bento Jatobá dá o pai como "Pedro Ipê", e a ficha dele tem como pai "Paulo Ipê". Ao anexar Bento, o óbito aparece também na ficha de Paulo Ipê, como se fossem o mesmo.

Testado em 29/12/2026, em um registro civil: os dois pais foram anexados junto; desanexar resolveu. *Engana* porque a tela diz só "Registro anexado", e o motivo das fontes anexadas junto fica "Não especificada". Dica de [virgiliojr94](https://github.com/virgiliojr94), no [PR 629](https://github.com/jotage0410/genealogia-brasil/pull/629).

### Antes de anexar: o papel já está na ficha?
Serve para não anexar em dobro e para achar os pais e avós citados no papel que ficaram sem ele. O título da fonte não basta, porque o mesmo registro pode ter títulos diferentes.

1. Abra `familysearch.org/pt/tree/person/sources/CÓDIGO-DA-FICHA` e ligue "Visualização detalhada". Cada fonte passa a mostrar a data e o endereço.
2. Compare o endereço. O seu tem `3:1`, que é a imagem, e o da ficha tem `1:1`, que é o índice? Eles nunca serão iguais, mesmo sendo o mesmo papel. Compare então o **dia** do registro e o nome que vem depois de "in entry for", na citação.
3. Repita na ficha de cada pessoa citada no papel. O índice costuma ligar só o noivo e a noiva, ou a criança e os pais.

Exemplo inventado: o batismo de Rosa Jatobá, de 1883, está na ficha dela e na dos pais. Nas dos quatro avós, citados no mesmo termo, não está.

Testado em 87 fichas, em 29/12/2026. **Quando engana:** no mesmo ano pode haver o registro de um irmão. O índice às vezes erra o dia. Fonte sem data pede abrir o registro para comparar. Dica de [bruschu](https://github.com/bruschu), no [PR 233](https://github.com/jotage0410/genealogia-brasil/pull/233).

### O que falta na ficha: o "índice de qualidade"
Embaixo do nome, a ficha tem uma etiqueta: "Índice de qualidade", com "Médio" ou "Alta". Ela serve para achar dado sem prova e para completar a ficha sem adivinhar.

1. Clique na etiqueta. Abrem quatro partes: integridade dos dados, marcação da fonte, consistência da fonte e dados sem conflitos.
2. Abra cada uma. O site diz o que falta: "está faltando o local do casamento", "não há fontes marcadas para o falecimento".
3. Volte aos papéis que já estão na ficha e preencha só o que eles dizem. O óbito costuma dar o lugar da morte e o cemitério, e muita gente não põe isso.
4. Marque a fonte em cada dado: "Marcar fontes", "Selecionar a fonte", a caixinha, "Salvar". O dado é novo? Salve o dado primeiro e marque depois. Marcada antes, a fonte não fica.
5. O nome escrito de outro jeito, num papel lido, entra como nome alternativo.

Exemplo inventado: a ficha de Rita Curió tem 7 fontes e nota "Médio". Faltam o lugar do casamento, o lugar da morte e o enterro, e os três estão nos papéis já anexados.

*Engana* porque a nota mede ficha preenchida, e não ficha certa: uma ficha com os pais errados também chega a "Alta". Papel de família que ninguém leu conta ponto do mesmo jeito, então escreva na fonte que ele não foi lido. O site também reclama de grafia diferente quando a pessoa é a mesma. Testado em 29/12/2026, em duas fichas: as duas foram de "Médio" para "Alta". Dica de [rodrigoleonessa](https://github.com/rodrigoleonessa).

## Datas, nomes e lugares
- Todo dado leva **motivo**: o que o papel mostra e o que é dedução.
- "Antes de", "por volta de" e "entre" só valem se você escolher a opção que aparece na lista. Confira na ficha depois.
- Freguesia não é cidade. Uma freguesia pode ter o mesmo santo de um município distante.
- Lugar sem prova pode ser apagado sozinho, mantendo "Falecido(a)".
- O nome principal da mulher é o de solteira. O de casada entra como outro nome.
- Título militar ou religioso tem campo próprio.

## Eventos e história
- Cada cargo, posto, casa, viagem e aposentadoria com data e lugar. Cargo entra como "Ocupação".
- "Breve história de vida": dois ou três parágrafos e as fontes. Qualquer pessoa lê.
- Não entram: nome de gente viva, acusação, lembrança dolorosa sem o ok da família.

## Antes de trocar um dado, leia o motivo antigo
Uma ficha pode mostrar "0 fontes" e ter um papel por trás: quem pôs o nome às vezes colou o endereço da imagem só no campo do motivo.

1. Clique no lápis ao lado do dado e leia o campo do motivo ("Reason This Information Is Correct", com o site em inglês).
2. Há um endereço ali? Abra e leia.
3. Cancele, sem salvar, e só depois decida.
4. Vai trocar? Copie o endereço antigo para o motivo novo, para ele não se perder.

O campo está vazio? O motivo pode estar no [histórico da ficha](03-familysearch-buscar.md#ficha-sem-fonte-nenhuma-leia-o-histórico-dela).

Exemplo inventado: a ficha diz "Rita Curió", sem fontes, e você acha que é "Rita Sabiá". No motivo está o link do registro civil, e lá se lê Curió.

*Engana:* se a imagem é restrita, você não leu o papel. Anote que ele existe e espere. Testado em 29/12/2026: duas fichas com "0 fontes" tinham no motivo a imagem de um registro civil, a favor do nome antigo.

## Soltar pais errados, sem apagar ninguém
Serve para ficha com pais impossíveis, como mãe mais nova que o filho. Só a ligação sai: as fichas dos pais continuam na árvore. A ficha é de todos, então mostre antes à pessoa o que vai mudar e espere o sim dela.

1. Leia as fontes e as notas do filho e dos pais. Anote no diário o código dos pais que vai soltar: é o que permite desfazer.
2. Abra a ficha do filho com `/en/` no endereço, porque os nomes dos botões abaixo são os do site em inglês.
3. Em **Parents and Siblings**, clique no lápis ao lado do nome do filho.
4. Embaixo, clique em **Delete Relationship**.
5. Marque a caixa que diz que você leu as fontes e as notas, e clique em **Delete**.
6. Abre uma **segunda janela**: escreva o motivo e confirme de novo.
7. Recarregue a página. Os pais sumiram da ficha do filho, e as fichas deles continuam.

Exemplo inventado: Bento Jatobá, nascido em 1702, tem como mãe Rita Curió, nascida em 1719. A nota dela fala de um papel de 1840: é outra Rita, de um século depois.

*Engana* quem para na primeira janela: sem o motivo na segunda, nada muda. Pai com data estranha também pode ser o certo, com a data errada: solte só quando um papel mostra que é outra pessoa. Testado em 01/01/2027, no site em inglês: os alertas de data da ficha caíram de 3 para 1.

### Alguém tirou os pais certos: o "Restaurar" não resolve
Serve quando a ficha tinha os pais certos e outra conta tirou a ligação. Em "Últimas alterações", a linha do parentesco excluído aparece na ficha do filho e na do pai só como referência, sem o botão de restaurar.

1. Leia o motivo que a outra pessoa escreveu. Ela pode ter razão: confira o papel antes.
2. Com o sim da pessoa, ligue de novo pelo caminho normal: ficha do filho, "Acrescentar pai ou mãe", "Por número de ID". O pai já tem a mulher na árvore? Escolha **o casal** ("Select Couple"), e a mãe vem junto.
3. O site não pede o motivo nessa hora. Abra o lápis dos pais, ache "Reason This Information Is Correct", que é o motivo de a informação estar certa, e escreva que papel prova. Sem isso, quem tirou uma vez pode tirar outra.
4. A fonte também foi tirada? Essa, sim, volta pelo "Restaurar" ("Restore"), em "Últimas alterações".

Exemplo inventado: Bento Jatobá ficou sem pais em fevereiro, com o motivo "duplicado". O registro de nascimento dele diz o pai e os quatro avós. Ligue Bento ao casal pelo número, escreva o registro no motivo e restaure a fonte.

*Engana:* o "Restaurar" ao lado de uma nota repõe a nota, também a de quem tirou os pais. Leia a linha inteira antes de tocar. Testado em 31/12/2026, no site em inglês, em dois irmãos: as duas ligações voltaram, com o motivo escrito. Dica de [rarf](https://github.com/rarf).

## Alertas
"Provável" vira anotação de alerta na ficha, com o que falta para provar. Pista boa sem prova vira alerta na ficha do último antepassado provado. Quem chegar depois não toma por certo.

## Diário
Uma linha por mudança salva: número, dia, ficha, mudança, **valor de antes**, fonte. É o que permite desfazer. "Últimas alterações" no site também mostra quem mudou e deixa restaurar.

### O que a pesquisa achou e ainda não está lá
`python3 ferramentas/lancar.py` compara a árvore e os papéis guardados com o diário e diz, pessoa por pessoa, o que falta levar. Não entra no site: só prepara.

1. `lancar.py` mostra a fila, com o provado separado do provável.
2. `lancar.py ficha "Bento Jatobá"` dá o texto de cada campo: título da fonte, citação, data por extenso, lugar, motivo e o que marcar. Quem prefere fazer sozinho usa `lancar.py pagina`, que tem um botão de copiar em cada campo.
3. Entrou no site? `lancar.py feito "Bento Jatobá" D1 F1 --antes "por volta de 1850"` escreve a linha no diário.

Serve também depois. O nascimento de Bento entrou como "por volta de 1850" e hoje apareceu o batismo, com o dia? O item volta para o começo da fila, com o que está no site e o que deve ficar.

*Engana* porque ele só sabe o que está no diário. O que outro parente já pôs na ficha aparece como se faltasse: abra a ficha antes e tire da fila com `--ja-estava`. Papel guardado entra pelo nome e pela época, e pode ser de um homônimo.

### A peneira: o que já pode ajudar outras famílias
A ficha com papel lido ajuda parente que você nem conhece. A ficha errada também se espalha. `python3 ferramentas/verificar.py` só dá alguém como pronto depois de três portas:

1. **A conta.** Já morreu, o parentesco está escrito em papel lido, as datas fecham, nada discorda e nada pesa contra.
2. **A releitura às cegas.** `verificar.py reler "Bento Jatobá"` dá as perguntas, sem as respostas. Outra pessoa, ou um agente que não viu a pesquisa, lê a imagem, e `verificar.py leu` diz se bateu.
3. **A procura.** Alguém já olhou se outro parente fez a ficha.

Depois vem o seu sim, e só então o lançamento. Mudou uma data ou o papel? A verificação perde a validade.

*Engana* porque homônimo pode passar pelas três: o papel foi bem lido, e é de outro Bento. Antes do sim, compare lugar, cônjuge e idade.

## Conferência
Reabra as fichas no fim, com nome, datas e número de fontes, e compare com o diário. "Ver parentesco" mostra o caminho inteiro até você: é o jeito mais rápido de saber se a linha está ligada.
