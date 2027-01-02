---
name: historia
description: Transforma os achados sobre um antepassado em uma história curta e verdadeira, com fonte para cada frase, para a família ler, para a ficha do FamilySearch ou para um caderno em PDF. Use em "conta a história dele", "faz um texto para a família", "faz um caderno".
argument-hint: "[pessoa ou episódio]"
---

# Contar a história

Sobre: $ARGUMENTS

## Antes de escrever

1. Junte tudo que cita a pessoa em `minha-familia/`.
2. Leia o papel inteiro, não só a página do nome.
3. Procure o que acontecia ali na época: seca, guerra, epidemia, estrada de ferro, abolição, eleição. Só entra se tiver fonte.
4. Separe em três colunas: **firme**, **versão de um lado**, **falta achar**. Texto de adversário é ótimo para data, cargo e lugar. Para dizer quem tinha razão, não serve.

## Escreva

- Comece por uma cena que está no papel: um dia, um lugar, um gesto.
- Frases curtas. Explique a palavra antiga onde ela aparece.
- Cite uma ou duas frases do documento, com a grafia da época.
- Diga o que não se sabe. "Não achamos por que ele foi embora" é melhor que inventar.
- Escravidão: conte do ponto de vista das pessoas, com o nome delas. Se a família foi senhora de gente, diga com clareza.
- Nada de gente viva. Doença, crime e filho sem pai citado: pergunte à família antes.

## Confira

Leia cada frase contra o papel. Erros comuns: trocar quem fez a ação, dizer "foi" quando a pessoa só escreveu, dar certeza a uma dedução.

## Entregue

- **Ficha do FamilySearch**, em "Breve história de vida": dois ou três parágrafos e as fontes. Via `/lancar`. Lembre que qualquer um lê.
- **Caderno para a família**: abra a história ou a ficha na página da árvore (`/arvore-html`) e use o botão "Imprimir" (a página já formata o recorte, a transcrição na pauta e a explicação para salvar em PDF pelo navegador).
- **Livro da família inteira**, para imprimir: `python3 ferramentas/livro.py`. Leva as histórias que já estão na árvore. Para mandar para fora da família, use `--sem-vivos`.
- **Mural dos achados**, para quem não vai abrir a árvore: `python3 ferramentas/mural.py`. Cada história de `historias.json` vira um cartão grande que abre inteiro, e no fim vêm as dúvidas que a família pode responder. Fica melhor com cinco histórias ou mais. O mural segue a ordem do arquivo: ponha as duas mais fortes primeiro. Para mandar para fora da família, use `--sem-vivos`.
- **Página da árvore**: em `historias.json`, e aparece na aba Histórias (`/arvore-html`). Achou um caso curioso no caminho, como um papel rasgado ou um anúncio de jornal? Ele cabe ali em um parágrafo, com a fonte e uma pergunta para a família.
