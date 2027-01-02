---
name: arvore-html
description: Monta ou atualiza a página da árvore da família, um arquivo HTML que abre com dois cliques e sem internet, com a família de cada um, leque, árvore, datas, mapa, documentos, dúvidas e histórias, e imagens prontas para mandar. Use em "faz a árvore em html", "quero ver a árvore", "atualiza a página", "versão para mandar no grupo da família".
argument-hint: "[o que mudou, ou vazio para montar tudo]"
---

# A árvore em HTML

Pedido: $ARGUMENTS

Leia `ferramentas/arvore/README.md`: ele tem o formato de cada arquivo.

1. **Dados** em `minha-familia/arvore/dados/`: `pessoas.json`, `parentes.json`, `documentos.json`, `lugares.json`, `historias.json` e `familia.json`. Quer mostrar também o andamento da pesquisa? `pesquisa.json` abre a aba Pesquisa. Primeira vez? Copie o formato de `exemplo/arvore/dados/` e troque tudo pelo que está nas propostas e conferidos.
2. **Fotos** dos documentos em `minha-familia/arvore/fotos/`. Papel de menos de 110 anos precisa de `transcricao`: sem ela, a página não sabe se ele cita um vivo e esconde a foto junto com os nomes. Papel que você já leu e guardou em `evidencias/` não entra na página sozinho: copie a imagem para a pasta de fotos, de preferência só o pedaço do registro, e preencha `foto`. Na `explicacao`, diga onde está o original: livro, folha, termo e o código da página no site.
3. **Parentes de lado** (filhos da pessoa 1, tios, primos, sobrinhos, maridos e mulheres): irmão de antepassado vai em `irmaos`, na ficha dele. Os outros vão em `parentes.json`, apontando para quem já existe: `"p4"`, `"p4>Zulmira"` ou o `slug`. Diga sempre o pai e a mãe em `filho_de`, e `"?"` quando não se sabe. Mandaram um `anotados.json`, ou uma mensagem com a lista de quem foi anotado na página? Ponha em `dados/anotados.json` (veio de mais de um parente? um arquivo para cada, como `anotados-tia.json`), confira cada pessoa e passe para o `parentes.json`. As fichas `liga-` só ligam quem já existe: deixe junto. `contou` diz de quem veio a informação: é memória da família até haver papel.
4. Cada pessoa leva o nível do passo, por que se acredita nele, o que pesa contra e o que falta. A página mostra a dúvida, não esconde.
5. Nada inventado. Sem dado, `null`.
6. Quem está vivo leva `"vivo": true`, o nome, o sexo e a quem se liga. Mais nada. Quem já morreu, mas sem data, leva `"morte": {"texto": "Já morreu"}`: sem isso a página protege a pessoa e escreve "sem notícia da morte".
7. **Audite datas e contradições** antes de publicar:

```bash
python3 ferramentas/auditar.py minha-familia/arvore/dados
```

   No fim, ela lista os papéis de mais de 110 anos lidos na foto e que estão sem a foto nos dados. Quem abre a árvore vê só a transcrição e não tem como conferir.

   A auditoria lê os antepassados e os irmãos deles (`pessoas.json`). Quem está em `parentes.json` ou `anotados.json` fica de fora: confira essas datas à mão.

8. **Monte**:

```bash
python3 ferramentas/arvore/monta.py minha-familia/arvore/dados minha-familia/arvore/fotos minha-familia/arvore/arvore.html
```

9. Leia os avisos e corrija. Eles dizem quando um parente não achou a quem se ligar, e a conta de `irmaos_e_filhos` mostra quem ficou só na ficha. Abra no navegador e olhe as cinco vistas (Família, Leque, Árvore, Datas e Mapa), no computador e no celular. Bandeira errada em alguém? Escreva `origem` na ficha: `"Portugal"`, ou `{"lugar": "Vicenza, Itália", "provavel": true, "porque": "A família conta."}`. Quando a mesma pessoa aparecer em dois ramos (casamento entre primos), use `"mesmo_que": POSICAO` na segunda ocorrência para evitar duplicar a ascendência. Sem isso, o programa junta sozinho quem tem o mesmo nome, a mesma época e a mesma família, e avisa: confira cada junção. Alguém foi criado por um casal e nasceu de outro? Pergunte se a pessoa quer mostrar os dois lados e faça duas páginas ligadas por um botão (`outra_arvore`, no `familia.json`). Tem meio-irmão que quer ver a família dele? Ponha `outro_lado` na ficha do irmão. Se a pessoa quiser salvar em PDF ou levar no papel, use os botões "Imprimir" dentro da própria página. Quer levar para outro programa ou mandar para um primo? Rode `python3 ferramentas/gedcom.py exportar minha-familia/arvore/dados minha-familia/publica.ged --sem-vivos`. Sem o `--sem-vivos`, os nomes de quem está vivo vão junto: só para guardar em casa. Fez as duas páginas, a de quem criou e a de sangue? Exporte a pasta de quem criou com `--de-sangue PASTA-DA-OUTRA`: sai um arquivo só, e a pessoa fica com os dois casais de pais. O GEDCOM também não leva quem está em `parentes.json` e `anotados.json`: avise isso a quem vai receber.

**Quer ver também as datas dos pais e dos irmãos vivos?** Existe `--com-vivos`, só para o computador de casa. Explique o risco antes, e nunca ponha esse arquivo em site nem mande para fora da família.

**Conte a ela o que dá para fazer na página**, em duas linhas, sem lista de botões: tocar em alguém para ver a família dessa pessoa, tocar os anos para ver quem vivia em cada época, e anotar um parente que falta pelo **+** (fica só no aparelho dela até mandar a lista).

**Para mostrar no grupo da família**, a imagem de **Compartilhar** resolve quase sempre: já sai sem o nome de quem está vivo. Para mandar a árvore inteira, monte com `--sem-vivos` e outro nome de arquivo. Para mandar aos parentes de um lado só, `--lado pai` ou `--lado mae`: o arquivo não leva nada da outra família. No iPhone, o arquivo abre só como prévia e a página não funciona: ali, mande a imagem. Mesmo assim, avise: a página tem dados da família e não deve ir para site aberto.

**Reunião da família?** `python3 ferramentas/descendentes.py "NOME DO ANTEPASSADO"` lista os descendentes dele, com número por geração.
