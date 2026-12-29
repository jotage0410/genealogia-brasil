# Achar e testar fonte nova

O FamilySearch é o começo, não o fim.

## A pergunta que abre portas
**Quem tinha motivo para escrever o nome dessa pessoa, naquele lugar e naquela época?** Vigário, tabelião, juiz, coletor de impostos, delegado, capitão do porto, mestre-escola, dono de jornal, patrão, coveiro. Cada um deixou um livro. Descubra onde o livro foi parar.

## Perguntar a quem estuda o lugar
Historiador, genealogista ou memorialista da região costuma saber que livro, acervo ou cartório guarda a resposta. Peça o **caminho até o papel**, além da história.

1. Leve uma pergunta só, com o que já está provado e o que falta.
2. Anote cada fonte indicada: título, autor, onde está.
3. **Abra cada uma.** Listar não é pesquisar. Se o livro é imagem, passe leitura de texto e comece pelo índice de nomes.
4. O que a pessoa contar entra como pista, com o nome de quem contou nas suas notas. O documento é que sobe o nível.
5. Em áudio transcrito por máquina, confira os nomes próprios com quem falou.

Exemplo inventado: Caio Sabiá, que estuda a vila, diz que Rita Curió "deve ser neta" de Bento Jatobá e indica o livro de terras. A frase fica como pista. O livro é o que se abre.

Testado em 28 e 29/12/2026, em uma pesquisa: as indicações levaram a um acervo de terras, a livros em PDF e a um museu virtual. Parte não trouxe os nomes procurados e parte é imagem, ainda sem leitura.

Quando engana: quem estuda o lugar também supõe. Pergunte "isso está em qual papel?". Dica de [virgiliojr94](https://github.com/virgiliojr94).

## Onde os livros vão parar

| Papel | Primeiro lugar | Se não estiver lá |
|---|---|---|
| Igreja | FamilySearch, cúria da diocese **da época** | paróquia, universidade |
| Cartório antigo | arquivo público do estado | o próprio cartório, projetos de fora que fotografaram |
| Justiça antiga | arquivo do estado, memorial do tribunal | fórum da comarca, universidade |
| Câmara e prefeitura | arquivo municipal | arquivo do estado |
| Governo da província | arquivo do estado | Arquivo Nacional |
| Colônia | [Projeto Resgate](https://resgate.bn.gov.br), Torre do Tombo | arquivo do estado |
| Jornal | [Hemeroteca](https://memoria.bn.gov.br/hdb/periodico.aspx) | biblioteca do estado, instituto histórico |
| Trabalho | tribunal do trabalho, sindicato | universidade |

## Buscas que funcionam
- `"arquivo público" CIDADE acervo digital`
- `"guia do acervo" OU "inventário analítico" ESTADO filetype:pdf`
- `tese história CIDADE "inventários post-mortem"`
- `"livro de notas" CIDADE digitalizado`
- `CIDADE família SOBRENOME engenho OU fazenda OU sítio tese`

**A nota de rodapé é o mapa.** O historiador que estudou a cidade já disse em que estante e caixa está. Leia as fontes no fim da tese antes da tese.

Livro sobre a cidade tem lista de prefeitos, vigários, professores, eleitores. Uma tese de economia que usou inventários traz tabela com nomes.

## Teste em cinco passos
1. **Abre?** Hoje, no endereço que você vai anotar.
2. **Cobre?** Lugar, anos, buracos.
3. **Acha?** Procure um nome que com certeza está ali. Se não voltar, a busca não presta.
4. **Pode?** Leia o `robots.txt` e os termos. Se não aceitam programa, a pessoa abre.
5. **Rende?** Passe todos os sobrenomes da árvore, com grafias.

## Livro e índice em PDF
1. Baixe na página do item. O botão falhou? Copie o endereço do link "Visualizar/Abrir".
2. Tire o texto (`ferramentas/README.md`).
3. Passe a família inteira de uma vez com `ferramentas/nomes.py texto`. Para uma frase ou expressão, `ferramentas/buscar_texto.py`.
4. PDF antigo troca acentos por símbolos e separa letras ("M A R I A"). O script já tenta juntar.
5. Achou? Abra a imagem da página antes de usar.

Um livro baixado por causa de um ramo pode ter o inventário de um antepassado de outro ramo. Já aconteceu.

## Folheto raro escondido em volume encadernado (miscelânea)
Serve para achar opúsculos, necrológios e pequenas biografias impressas em tipografias do interior no século 19 e começo do século 20 que não aparecem em buscadores externos, na Biblioteca Nacional nem na busca pelo autor, porque foram encadernados junto com outros folhetos num único volume (*miscelânea*).

1. Descubra em qual academia estadual de letras ou instituto histórico o folheto foi resenhado ou ofertado na época (por exemplo, na seção de bibliografia ou ofertas da revista da instituição).
2. Abra o catálogo on-line da biblioteca da entidade (muitas usam Biblivre 4 ou Biblivre 5, cujas fichas internas não entram nos buscadores comuns) e pesquise em **Todos os campos** ou em **Assunto** pelo **nome do biografado** (com as grafias antigas, como `Manoel` e `Manuel`), nunca só pelo autor do folheto.
3. Abra os registros que trazem a nota *"Encadernado com outras obras"* (campo `590`): a ficha principal fica apenas em nome do autor do primeiro folheto da capa, enquanto os demais títulos encadernados aparecem só como linhas secundárias no campo **Assunto** (`650`), muitas vezes com o prenome abreviado ou erro de digitação no sobrenome do autor.
4. Anote o número de tombo, a cota de estante e a posição do folheto dentro do volume para pedir digitalização ou consulta presencial.

**Exemplo inventado:** uma revista literária de 1902 cita a brochura biográfica *Gaspar Jatobá*, escrita por Silvano Chaves no interior. Buscar `"Silvano Chaves"` dá zero em todos os catálogos; buscando `"Gaspar Jatobá"` em todos os campos do Biblivre da academia estadual, aparece um livro médico de 1897 com a nota *"Encadernado com outras obras"* e, dentro do campo Assunto, `Claves, S. Gaspar Jatobá`, com cota e tombo prontos para pedir reprodução.

**O que testamos:** em 28/12/2026 procuramos um opúsculo biográfico de 1901/1902 impresso no interior do Ceará que dava zero pelo nome do autor em buscadores, no Internet Archive, na biblioteca estadual e no catálogo da [Academia Cearense de Letras](http://biblioteca.bib.br/Biblivre4/acl/); buscando pelo nome do biografado na grafia da época, localizamos o exemplar físico disponível como terceira obra encadernada num volume de 1897, onde o sobrenome do autor fora digitado com uma letra trocada no campo de assunto.

**Quando engana:** nem toda biblioteca desdobrou no campo de assunto todos os títulos encadernados numa miscelânea antiga; quando essa catalogação analítica não foi feita, vale procurar também pelos colecionadores ou sócios da mesma época que costumavam encadernar os folhetos recebidos pela instituição. Dica de [davimaciel1](https://github.com/davimaciel1), no [PR 199](https://github.com/jotage0410/genealogia-brasil/pull/199).

## Anote mesmo quando não serviu
Endereço, o que é, o que cobre, como busca, controle feito, resultado, dia. Fonte ruim anotada poupa a tarde do próximo.
