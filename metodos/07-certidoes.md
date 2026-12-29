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

## Filho adotivo: onde está o papel, em cada época
"Foi criado por outra família" muitas vezes nunca virou papel. Quando virou, o lugar depende do ano:

| Quando | Como se adotava | Onde procurar |
|---|---|---|
| 1828 a 1916 | O juiz de primeira instância confirmava a adoção ([lei de 22/09/1828](https://www2.camara.leg.br/legin/fed/lei_sn/1824-1899/lei-38218-22-setembro-1828-566210-publicacaooriginal-89826-pl.html), art. 2º) | Processos da comarca, no fórum ou no arquivo público |
| 1917 a 1990 | Por **escritura pública** ([Código Civil de 1916](https://www.planalto.gov.br/ccivil_03/leis/l3071.htm), art. 375) | Livros de notas do tabelião. E na margem do nascimento, desde o [regulamento de 1928](https://www.planalto.gov.br/ccivil_03/decreto/1910-1929/d18542.htm), art. 110 |
| 1965 em diante, para criança | Também por sentença, em segredo ([Lei 4.655](https://www.planalto.gov.br/ccivil_03/leis/1950-1969/l4655.htm)). Desde o [ECA](https://www.planalto.gov.br/ccivil_03/leis/l8069.htm), de 1990, só assim | Não há o que procurar: o registro antigo é cancelado, e a certidão não conta |

**Adotado que já morreu, de 1917 a 1990:**
1. Peça o nascimento em breve relato, que qualquer pessoa pode pedir. A adoção por escritura tem de aparecer nas observações ([Provimento 149 do CNJ](https://atos.cnj.jus.br/atos/detalhar/5243), art. 115).
2. Apareceu? Peça o inteiro teor. A anotação da margem tem de descrever a escritura ([Lei 6.015](https://www.planalto.gov.br/ccivil_03/leis/l6015compilada.htm), art. 99): anote o cartório, o livro, a folha e a data.
3. Peça a escritura ao cartório de notas. Quem tinha a guarda da criança precisava concordar (art. 372 do Código Civil). Pode ser a mãe, o pai ou o tutor.
4. Não há anotação, mas a família conta? Procure a escritura pelo nome de quem adotou. Até 1957 só podia adotar quem tinha mais de 50 anos e nenhum filho legítimo (art. 368): isso corta muitos casais e muitos anos.

Exemplo inventado: Rita Curió, nascida em 1921 na Vila do Ipê, foi criada pelos Jatobá. No nascimento há uma anotação de 1940: escritura de adoção no cartório de notas de Cedro. A escritura dá o nome da mãe, que concordou.

*Engana:* o sobrenome. Desde 1957 o adotado podia ficar com o dos pais de sangue, somar o novo ou usar só o novo ([Lei 3.133](https://www.planalto.gov.br/ccivil_03/leis/1950-1969/L3133.htm), art. 2º). Na árvore, guarde os dois casais e diga qual é qual: a adoção por escritura não apagava o parentesco de sangue (art. 378).

**A pessoa adotada ainda vive?** Só ela pede. Depois dos 18 anos tem direito de ver o processo (ECA, art. 48). Na adoção por sentença, o cartório só mostra a origem com ordem do juiz. Não procure por fora, e não conte a quem pode não saber.

Testado em 29/12/2026: li cada lei no site oficial. Ainda não pedi uma escritura dessas. Dica de [viniciusdsandrade](https://github.com/viniciusdsandrade), no [PR 325](https://github.com/jotage0410/genealogia-brasil/pull/325).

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
