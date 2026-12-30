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

**Vai criar um filho?** Antes, abra a ficha do pai e a da mãe, aba **Detalhes**, parte **Outros parentescos**. Às vezes o filho já existe, ligado só como "Parente", e não aparece entre os filhos. Abra essa ficha e compare cônjuge e datas com o registro. Bateu? Ligue por **Acrescentar Filho(a)**, aba **Por Número de ID**, em vez de criar outra. Exemplo inventado: o casamento diz que Rita Curió é filha de Bento Jatobá; há uma "Rita Curió" como parente dele, com o marido certo. *Engana* porque "Parente" também guarda sobrinhos, afilhados e homônimos: só ligue com um registro que diga a filiação. Testado em 29/12/2026, um caso. Dica de [uaijoaopaulo](https://github.com/uaijoaopaulo), no [PR 241](https://github.com/jotage0410/genealogia-brasil/pull/241).

**Vai criar uma pessoa nova, ou pagar uma certidão?** Antes, compare o código da imagem, o número do termo e a data com os que você já tem. O índice e a leitura automática podem dar dois nomes ao mesmo registro. Bateu tudo? É uma pessoa só, lida de dois jeitos. Fique com o nome que se lê na imagem e guarde o outro como forma do nome. Exemplo inventado: a lista tem duas irmãs, Olívia e Otília Jatobá. As duas casaram em 12 de maio de 1921, no termo 48, na imagem 120. É uma só, e a certidão também. *Engana* porque uma imagem pode ter vários registros, e irmãs podiam casar no mesmo dia: quem separa é o número do termo. Testado em dezembro de 2026: aconteceu duas vezes na nossa pesquisa, com dois agentes lendo o mesmo registro, e numa delas quase pedimos duas certidões. Dica de [viniciusdsandrade](https://github.com/viniciusdsandrade), no [PR 362](https://github.com/jotage0410/genealogia-brasil/pull/362).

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

## Ao juntar dois arquivos GEDCOM, confira as fontes pelo evento

Uma fonte pode continuar na lista de documentos e perder a ligação com o nascimento que ela comprova. Para descobrir se isso aconteceu, abra o nascimento na árvore que saiu da união e veja se consegue chegar aos dois documentos por ali.

1. Guarde os originais e trabalhe com cópias. No [GED Merge](https://gedmerge.com/), em **Merge**, abra a sua em **Main GEDCOM file** e a outra em **Incoming GEDCOM, CSV or spreadsheet**. O programa roda no seu navegador e diz que não envia o arquivo. Deixe desligados o mapa e as buscas on-line: eles mandam nomes de lugares para fora.
2. Compare pais, cônjuge e datas antes de usar **Confirm**. Se ainda houver dúvida sobre a pessoa, deixe o par para depois.
3. Se as duas notas e as duas fontes servirem, escolha **B** (*Keep both*) em **Notes** e também em **Source** dentro de **Birth**. São escolhas separadas.
4. Use **Save GEDCOM** e **Download GEDCOM**. Salve como outro arquivo. Abra o resultado numa árvore vazia e confira as notas na pessoa e as duas referências no nascimento.

**Exemplo inventado.** Na primeira árvore, o nascimento de Rita Curió cita o registro civil. Na segunda, cita um batismo que informa o dia do nascimento. Depois da união, abra o nascimento de Rita e siga cada referência até o respectivo documento.

**Teste de 29/12/2026.** Em dois arquivos fictícios com homônimos, o [programa nesta versão](https://github.com/rodoslovje/ged-merge/tree/1224d5595a46ec39620f860cc84a62b6e3efeff5) sugeriu o par com os mesmos pais. Sem escolher os campos, a nota recebida ficou de fora e só a primeira fonte continuou ligada ao nascimento. Com as duas escolhas acima, ficaram as duas notas e as duas referências. O teste usou as funções do programa. Os nomes dos botões foram conferidos no código da interface em inglês. Dica de [viniciusfoscaches](https://github.com/viniciusfoscaches), no [PR 237](https://github.com/jotage0410/genealogia-brasil/pull/237).

## Escrever para quem fez
Pode ser um primo com foto, certidão e história. Modelo em `modelos/MENSAGEM.md`. Quem manda lê e aprova o texto. Sem citar gente viva e sem pesquisar quem é a pessoa da conta.
