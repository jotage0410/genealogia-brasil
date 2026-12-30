# Provar um parentesco ou conferir uma árvore

**Entrega:** para cada ligação entre filho e pai ou mãe, o registro que a sustenta, ou a palavra "não provado".

Uma árvore está certa até onde dá para defender cada ligação. Depois do primeiro elo sem prova, o resto é pista. Dezoito elos com 95% de certeza cada dão só cerca de 40% de chance de todos estarem certos.

## Passos

1. **Comece pelo elo mais próximo da pessoa** e siga para trás. Um pai errado troca toda a linha anterior.
2. **Para cada elo, peça três coisas:** qual registro afirma o parentesco, as palavras exatas e a imagem. Só árvore online, ou nenhum registro que o diga? Escreva **não provado**.
3. **Teste a força.** Testamento que cita "minha filha Maria, casada com João" e batismo com os pais dizem diretamente. Um homem do nome certo no lugar certo não prova: podia haver três.
4. **Procure o que contradiz** e escreva como explica. Omitir o registro que não encaixa é como palpite se veste de prova.
   Na dúvida entre dois rótulos, use o mais fraco. Se nenhum registro liga as duas pessoas e a ligação depende de nome e lugar iguais, comece em **possível**; suba para **provável** só com indícios independentes entre si e depois de tratar os homônimos.
5. **Confira se o registro diz isso mesmo.** São os enganos mais comuns:

   | O registro diz | Prova | Não prova |
   |---|---|---|
   | "viúva de João" | casamento | que é mãe dos filhos dele |
   | "herança de João" | que herdou | parentesco, sem a palavra "pai", "filho"... |
   | "filho de José", num livro de terras | o pai daquele João | que esse João é o seu |
   | livro ou artigo afirma, sem citar documento | que o autor afirma | o parentesco: **pista** |
   | livro ou artigo cita e descreve o documento | até **provável** | nada além disso, até ver o documento |

   Vários textos do mesmo autor, ou que se copiam, contam como um. Reler a mesma imagem não cria segunda fonte. Óbito declarado décadas depois é fraco para os pais do morto: se for a única fonte, no máximo **provável**.
6. **Escreva o caso em um parágrafo:** o que acredito, o que usei, o que não encaixa e por que ainda acredito.
7. **Marque os elos fracos** também na árvore online, porque outros copiam.

**Falta a fonte no arquivo não é o mesmo que falta a prova.** Procure o registro nas pastas antes de rebaixar. Se foi lido um dia e a imagem não está guardada, escreva "imagem não salva, não conferida".

Várias árvores iguais não confirmam nada: costumam copiar o mesmo erro. Campo vazio deve continuar vazio até haver registro.

## Árvore recebida pronta ou feita por IA

O perigo é o "padrão Anjou": muitas citações reais e, no meio, uma inventada. Pegue o primeiro elo duvidoso e verifique:

- Quais buscas foram feitas, palavra por palavra? Alguma já tinha o nome do pai antes de qualquer registro mencioná-lo? Isso é concluir primeiro e procurar depois.
- O que apareceu em contrário? O que não foi possível acessar?
- A página citada existe e diz aquilo? Abra uma a uma.

Você não enxerga buscas feitas por outra ferramenta. Peça o histórico; não o reconstrua.

**Pare quando** o elo tiver rótulo e motivo. Um caso bem feito por vez vale mais que revisar dezenove gerações.

**Modelo:** `assets/modelos/caso-de-parentesco.md`
**Árvore grande?** Comece pelo elo fraco que sustenta mais gente: `gedcom.py auditar`, desta skill, o aponta. Um documento ali vale mais que dez no topo.

**Depois:** pode ser outra pessoa com o mesmo nome → `resolver-identidade.md`. Falta registro → `brasil.md` ou `proximo-passo.md`.

**Aprofundar no site (em inglês):** [is-my-family-tree-correct](https://chroniclemakers.com/is-my-family-tree-correct/) (exemplo completo), [family-tree-horror-stories](https://chroniclemakers.com/family-tree-horror-stories/) (oito erros reais), [before-you-share-ai-family-tree](https://chroniclemakers.com/before-you-share-ai-family-tree/) (prompt para interrogar o agente), [revolutionary-war-ancestor-death-date-error](https://chroniclemakers.com/revolutionary-war-ancestor-death-date-error/) (erro de 20 anos copiado).
