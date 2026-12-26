---
name: contribuir
description: Manda para o repositório público os métodos, arquivos, livros, jornais e fontes novas que esta pesquisa descobriu. Junta, compara com a lista, tira dado de família, mostra o texto e, com o sim, abre o pull request. Use em "manda isso para o repositório", "contribuir", "abre um PR com o que a gente achou", e ofereça no fim de toda rodada que descobriu algo novo.
argument-hint: "[o que mandar, ou vazio para tudo o que é novo]"
---

# Mandar o que você descobriu

O que mandar: $ARGUMENTS

A lista cresce com o que cada família descobre. O que sai daqui é o **caminho**, nunca a família.

## 1. Junte
1. Leia `minha-familia/PARA-O-REPOSITORIO.md` e `minha-familia/FONTES-NOVAS.md`, a parte "Dicas" das propostas e o que foi feito nesta conversa.
2. Fonte, livro, jornal, índice ou método que serviu e não está em `fontes/` nem em `metodos/` ganha ficha em `PARA-O-REPOSITORIO.md`. Entra também o que **não** serviu, com o motivo, e endereço que mudou.
3. Rode:

```bash
python3 ferramentas/novidades.py
```

Ele diz o que falta preencher, o que já existe no repositório e se escapou nome da família.

## 2. Limpe
- Sem nome, sobrenome, código de ficha, link de registro, foto, matrícula, endereço de casa, nem história que só uma família tem. Vale para morto também.
- Página ou folha onde está o seu parente não entra. Entra o livro.
- Exemplo é inventado, com árvore e passarinho: Bento Jatobá, Rita Curió.
- Diga a verdade sobre o teste: pesquisei, só vi trecho, só li que existe.

## 3. Ponha no lugar certo

| Novidade | Onde entra |
|---|---|
| Arquivo ou base de um estado | `fontes/ESTADO.md`. Não existe? Copie `fontes/MODELO-ESTADO.md` e ligue em `fontes/estados.md` |
| Fonte do país todo | `fontes/nacional.md` |
| Livro, tese, almanaque, jornal, índice | `fontes/lista.md`, na seção dele ou em "Acrescentadas por quem usa" |
| Jeito novo de procurar | `metodos/01-caminhos.md`, no fim, com o próximo número |
| Jeito novo de ler, provar ou organizar | o guia do assunto, em `metodos/` |
| Comando ou script melhor | `.claude/skills/` ou `ferramentas/`, com teste |

Já existe? Complete a linha. Não repita.

## 4. Peça o sim
Mostre à pessoa, em uma tela: o que vai, onde entra e o texto exato. Diga que é público, que fica no histórico, e que sai com o nome da conta dela do GitHub. Pergunte: **posso mandar?**

Sem o sim, fica guardado como **nova** e você não insiste nesta conversa.

## 5. Abra o pull request
Trabalhe em uma cópia limpa, fora da pasta da pesquisa. Assim nada de `minha-familia/` vai junto.

1. Confira se há `git` e `gh`, e se a conta está aberta (`gh auth status`). O login é a pessoa que faz.
2. `gh repo fork jotage0410/genealogia-brasil --clone`, em uma pasta nova. Quem mantém o projeto clona direto.
3. Crie um ramo e faça só as mudanças aprovadas. Um assunto por pull request.
4. Use no commit o e-mail privado do GitHub (`NUMERO+USUARIO@users.noreply.github.com`), só nessa cópia.
5. Confira, nesta ordem:

```bash
python3 ferramentas/confere.py
```

```bash
python3 -m unittest discover -s testes -p "teste_*.py"
```

E, da pasta da pesquisa, passe os arquivos mudados pela lista da família: `python3 ferramentas/novidades.py texto CAMINHO-DA-COPIA/fontes/lista.md`.

6. `gh pr create`, com o modelo preenchido: o que muda, como testou, o dia.
7. Dê o link à pessoa e marque: `python3 ferramentas/novidades.py mandada "TÍTULO" --link LINK`.

**Sem conta, sem git ou só na conversa?** Entregue o texto pronto para ela colar em uma [issue](https://github.com/jotage0410/genealogia-brasil/issues/new/choose), e diga qual formulário usar. Também vale.

Quem mantém o projeto aprova. Pode demorar uns dias.
