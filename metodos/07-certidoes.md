# Certidões e cartório

## Quando começou
O registro civil passou a valer em todo o país em **1º de janeiro de 1889** ([Decreto 10.044, de 1888](https://www2.camara.leg.br/legin/fed/decret/1824-1899/decreto-10044-22-setembro-1888-542833-publicacaooriginal-52347-pe.html)). Algumas cidades têm livros antes disso, por causa do [regulamento de 1874](https://legis.senado.leg.br/norma/566340/publicacao/15778226). Antes, o papel é o da igreja.

Muita gente nasceu e só foi registrada décadas depois. Registro tardio erra mais: veja a data em que foi feito e quem declarou.

## Breve relato ou inteiro teor
- **Breve relato** é o resumo que vem na segunda via.
- **Inteiro teor** copia tudo o que está no livro, inclusive quem declarou e o que foi anotado depois. É a que serve para genealogia.

Quando um avô não bate entre dois irmãos, peça o inteiro teor dos dois antes de mexer na árvore.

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

## Pai em branco no nascimento
Só a mãe no papel, ou "filho ilegítimo", não quer dizer que ninguém sabia quem era o pai. Muitas vezes era a regra do cartório:

- **O pai tinha de ir lá.** Filho de casal sem casamento civil: o nome do pai só entrava se ele fosse ao cartório, ou mandasse procurador, e assinasse. Vale desde 1889 ([Decreto 9.886, de 1888](https://www2.camara.leg.br/legin/fed/decret/1824-1899/decreto-9886-7-marco-1888-542304-publicacaooriginal-50566-pe.html), art. 61; [Decreto 18.542, de 1928](https://www.planalto.gov.br/ccivil_03/decreto/1910-1929/d18542.htm), e [Decreto 4.857, de 1939](https://www.planalto.gov.br/ccivil_03/decreto/1930-1949/d4857.htm), art. 73).
- **Casar só na igreja não contava.** Desde 24/05/1890, só o casamento civil valia para o Estado ([Decreto 181, de 1890](https://www.planalto.gov.br/ccivil_03/decreto/1851-1899/d181.htm), art. 108). O casal casado pelo padre podia ter todos os filhos como "ilegítimos" no cartório. Desde a [Constituição de 1934](https://www.planalto.gov.br/ccivil_03/constituicao/constituicao34.htm), art. 146, o casamento na igreja pode valer no civil, se for levado ao registro.
- **Pai casado com outra mulher.** De 1917 em diante a lei proibia reconhecer esse filho ([Código Civil de 1916](https://www.planalto.gov.br/ccivil_03/leis/l3071.htm), art. 358). A [Lei 883, de 1949](https://www.planalto.gov.br/ccivil_03/leis/1930-1949/l0883.htm), permitiu o reconhecimento depois que o outro casamento acabasse. Em família de homem separado, o nome pode nunca ter ido para o papel.

**O que fazer:**
1. Procure o **batismo** da mesma criança. O padre que casou o casal punha os dois nomes.
2. Procure o casamento **na igreja**, antes do primeiro filho, e o **civil**, até o fim da vida do casal.
3. Peça o **inteiro teor** do nascimento. O reconhecimento feito anos depois fica anotado na margem.
4. Veja o casamento e o óbito desse filho. Ali o pai pode aparecer.

Exemplo inventado: Clara Sabiá nasceu em 1907, e o cartório de Cedro só anotou a mãe, Rita Curió. No batismo, dois meses depois, está "filha legítima de Bento Jatobá e Rita Curió". O casal só tinha casado na igreja.

*Engana* porque às vezes o pai era mesmo desconhecido, ou não quis assinar. Não escreva um nome por palpite: sem papel, fica como **pista**. As leis foram lidas nos sites oficiais em 29/12/2026. O passo a passo é o que a regra permite esperar: **não testamos** num caso real. Dica de [viniciusdsandrade](https://github.com/viniciusdsandrade), no [PR 307](https://github.com/jotage0410/genealogia-brasil/pull/307).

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
