# Certidões e cartório

## Quando começou
O registro civil passou a valer em todo o país em **1º de janeiro de 1889** ([Decreto 10.044, de 1888](https://www2.camara.leg.br/legin/fed/decret/1824-1899/decreto-10044-22-setembro-1888-542833-publicacaooriginal-52347-pe.html)). Algumas cidades têm livros antes disso, por causa do [regulamento de 1874](https://legis.senado.leg.br/norma/566340/publicacao/15778226). Antes, o papel é o da igreja.

Muita gente nasceu e só foi registrada décadas depois. Registro tardio erra mais: veja a data em que foi feito e quem declarou.

## Breve relato ou inteiro teor
- **Breve relato** é o resumo que vem na segunda via.
- **Inteiro teor** copia tudo o que está no livro, inclusive quem declarou e o que foi anotado depois. É a que serve para genealogia.

Quando um avô não bate entre dois irmãos, peça o inteiro teor dos dois antes de mexer na árvore.

## O que o escrivão era obrigado a escrever
A lei dizia, item por item, o que entrava no livro. Serve para duas coisas: saber **que papel pedir** para achar um nome, e desconfiar quando falta algo que tinha de estar ali.

**Nascimento**

| Desde | Além do nome e da data, o livro tinha de trazer |
|---|---|
| 1º/01/1889 | de onde eram os pais, **o lugar onde eles casaram**, os quatro avós e se já tinha havido irmão com o mesmo nome, vivo ou morto ([Decreto 9.886, de 1888](https://www2.camara.leg.br/legin/fed/decret/1824-1899/decreto-9886-7-marco-1888-542304-publicacaooriginal-50566-pe.html), art. 58) |
| 1º/05/1929 | o mesmo, e também o **cartório** onde os pais casaram ([Decreto 18.542, de 1928](https://www.planalto.gov.br/ccivil_03/decreto/1910-1929/d18542.htm), art. 68) |

Não acha o casamento dos bisavós? O nascimento de qualquer filho deles deve dizer em que cidade foi.

**Casamento**

| Desde | O livro tinha de trazer |
|---|---|
| 24/05/1890 | idade, naturalidade e residência dos noivos, os pais deles, o parentesco entre os noivos e **os filhos que o casal já tinha, com a idade de cada um** ([Decreto 181, de 1890](https://www.planalto.gov.br/ccivil_03/decreto/1851-1899/d181.htm), art. 29) |
| 1º/01/1917 | a data de nascimento dos noivos, **a data de nascimento ou de morte dos pais**, o cônjuge anterior e quando aquele casamento acabou ([Código Civil de 1916](https://www.planalto.gov.br/ccivil_03/leis/l3071.htm), art. 195) |
| 1º/05/1929 | o mesmo, o nome que a mulher passou a usar e **os filhos legitimados pelo casamento, com a idade** (Decreto 18.542, art. 81) |

O casal casou só na igreja e foi ao cartório anos depois? Esse registro civil pode listar os filhos todos de uma vez.

**Óbito**

| Desde | O livro tinha de trazer |
|---|---|
| 1º/01/1889 | de onde era o morto, o cônjuge (vivo ou já morto), os pais e de onde eram, se havia testamento e **os filhos: quantos, nome e idade** (Decreto 9.886, art. 77) |
| 1º/05/1929 | o mesmo, **o cartório do casamento** e se deixou bens e herdeiros menores, sinal de que pode haver inventário (Decreto 18.542, art. 91) |

As regras seguintes, o [Decreto 4.857, de 1939](https://www.planalto.gov.br/ccivil_03/decreto/1930-1949/d4857.htm), e a [Lei 6.015, de 1973](https://www.planalto.gov.br/ccivil_03/leis/l6015compilada.htm), mantiveram esses itens.

Exemplo inventado: Bento Jatobá morreu em 1936, em Cedro. O óbito cita o casamento "no cartório de Vila do Ipê" e cinco filhos, com idade. Dali saem a certidão de casamento e o ano em que cada filho nasceu.

*Engana* porque a lei mandava, mas quem falava era o declarante: vizinho não sabe os avós, e o escrivão deixava em branco ou punha "ignorado". O pai de filho nascido fora do casamento civil podia ficar de fora. E a certidão comum corta quase tudo isso: peça o **inteiro teor**. Lemos as leis nos sites oficiais em 29/12/2026 e comparamos com papéis de uma pesquisa: num nascimento e num óbito do século 20 estavam lá os avós, os filhos e a cidade do casamento; noutro óbito, a certidão comum dizia só "deixou filhos". Dica de [viniciusdsandrade](https://github.com/viniciusdsandrade), no [PR 306](https://github.com/jotage0410/genealogia-brasil/pull/306).

## Quem pode pedir
Regra nacional: [Provimento 149/2023 do CNJ](https://atos.cnj.jus.br/atos/detalhar/5243), artigos 113 a 119, lido em 26/12/2026.

| Certidão | Regra |
|---|---|
| Breve relato, qualquer uma | Qualquer pessoa, sem dizer por quê |
| Óbito, inclusive inteiro teor | Qualquer pessoa, sem requerimento |
| Nascimento e casamento em inteiro teor | Requerimento assinado, com motivo, parentesco e se a pessoa é falecida |
| Inteiro teor com dado sensível, de pessoa falecida | Parente em linha reta (filho, neto, bisneto) pede sem juiz |
| Inteiro teor com dado sensível, pedido por terceiro | Precisa de autorização do juiz |

A assinatura do requerimento pode ser pelo gov.br. Modelo em `modelos/PEDIDO-CERTIDAO.md`.

## Onde pedir
- [registrocivil.org.br](https://www.registrocivil.org.br): portal oficial, com pagamento na hora.
- No próprio cartório. A lista fica no [Portal da Transparência](https://transparencia.registrocivil.org.br/cartorios).
- O preço muda por estado e por ano. Veja a tabela do tribunal de justiça antes.

Quem pede e paga é a pessoa. O Claude deixa o texto pronto.

## A matrícula diz onde está o livro
A certidão nova traz 32 números. Eles são o endereço do registro:

| Posição | O que é |
|---|---|
| 1 a 6 | cartório (código nacional) |
| 7 e 8 | acervo: 01 é próprio, outros são de cartório incorporado |
| 9 e 10 | 55, registro civil |
| 11 a 14 | ano do registro |
| 15 | tipo: 1 nascimento, 2 casamento, 3 religioso com efeito civil, 4 óbito, 5 natimorto, 6 proclamas, 7 outros |
| 16 a 20 | livro |
| 21 a 23 | folha |
| 24 a 30 | termo |
| 31 e 32 | dígito verificador |

```bash
python3 ferramentas/matricula.py "000000 01 55 1935 1 00012 034 0000567 17"
```

Cuidado: matrícula de pessoa viva é dado pessoal. Não ponha em lugar público.

## Certidão que dá outro avô
Quando a certidão de um irmão traz um avô diferente, não troque a árvore na hora. Compare os sobrenomes: se o "avô" tem o sobrenome de solteira da avó, pode ser o pai dela. Aí o papel trocou o avô pelo bisavô.

## Edital de casamento
Quem ia casar no cartório tinha o nome publicado. O edital dá idade, profissão, bairro e os pais dos dois. Serve muito para gente do século 20, quando o livro ainda está fechado. Ele anuncia, não prova que casou: procure a mulher com o sobrenome de casada.

## Processo de casamento: os papéis que os noivos entregaram
Antes de casar, os noivos entregavam documentos. A certidão é só o resumo. O processo, chamado de **habilitação**, pode ter o batismo ou o nascimento de cada um, a autorização dos pais e declarações da própria pessoa.

**No cartório.** Certidão feita sob o Código Civil de 1916 costuma dizer "foram apresentados os documentos a que se refere o art. 180", com os números. Cada número é um papel ([Lei 3.071, de 1916](https://www2.camara.leg.br/legin/fed/lei/1910-1919/lei-3071-1-janeiro-1916-397989-publicacaooriginal-1-pl.html), lida em 27/12/2026):

| Número | O que foi entregue |
|---|---|
| 1 | certidão de idade ou prova equivalente |
| 2 | declaração de estado, domicílio e residência dos noivos e dos pais, "se forem conhecidos" |
| 3 | **autorização de quem respondia pelo noivo**, ou ordem do juiz no lugar dela |
| 4 | declaração de duas testemunhas |
| 5 | óbito do cônjuge anterior, ou anulação do outro casamento |

Apareceu o 3? O processo deve dizer quem autorizou: pai, mãe ou tutor. Peça ao cartório a **cópia integral do processo de habilitação**, e não só a certidão.

**Na igreja.** O casal casou no religioso muitos anos depois do civil? Peça à paróquia o **processo de habilitação matrimonial**, com todas as folhas. Procure ali a certidão de batismo de cada um. Se o batismo não foi achado, procure a certidão negativa: o padre pode ter anotado o que a pessoa contou.

Exemplo inventado: Rita Curió casou em 1931, com 17 anos, e morava com uma tia. A certidão cita "1, 2, 3 e 4", então o processo deve ter a autorização. Bento Jatobá casou no civil em 1928 e na igreja em 1961, e o processo da paróquia traz o batismo dele, com livro, folha e padrinhos.

*Engana* porque o escrivão podia escrever os números por costume, e o cartório pode não ter guardado o processo. Na igreja, a certidão de batismo costuma ser cópia: a data pode não bater com o registro civil.

O que testamos, em 27/12/2026: lemos os números numa certidão de 1955 e comparamos com a lei. O pedido ao cartório **ainda não foi feito**. O processo da igreja foi lido inteiro num caso dos anos 1990: 8 páginas, com o batismo de um, a negativa do outro e a certidão civil completa. Dica de [rodrigoleonessa](https://github.com/rodrigoleonessa), no [PR 65](https://github.com/jotage0410/genealogia-brasil/pull/65).
