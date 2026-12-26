# Lista de nomes e arquivos em ordem

O Claude cuida disto sozinho, enquanto vocês conversam.

## Por que ter a lista
Boa parte dos achados vem sem querer. Você procura o casamento de um e acha a tia de outro como madrinha. Baixa um livro por causa de um ramo e lá está o inventário de um antepassado de outro. Quem tem a lista na mão percebe. Quem só tem o nome que procurava passa reto.

Vale para gente e vale para IA: o Claude que abre o papel hoje não lembra dos nomes que outro Claude leu ontem. A lista é a memória dos dois.

## O que vai em cada linha de `nomes.csv`

| Coluna | O que é |
|---|---|
| nome | como você chama a pessoa |
| outras_formas | como o nome **apareceu de verdade** nos papéis, separado por `\|` |
| sexo, nasceu, morreu | F ou M, e os anos. O script usa para dizer "o ano não deixa" |
| lugares | onde viveu, separado por `\|` |
| pais, conjuge | nomes, separados por `\|`. É o que separa a pessoa do homônimo |
| ramo, quem_e | de que lado é, e quem é: "bisavó", "madrinha do Gaspar" |
| tipo | `família`, `ligado` (padrinho, vizinho, padre) ou `não é` (homônimo descartado) |
| onde | onde está a ficha ou a prova |

Vivos não entram. A lista vai para cada agente e cada busca.

## Um nome tem muitas caras
- **Grafia**: Teresa, Thereza, Theresa. O escrivão escrevia de ouvido.
- **Abreviação**: M.el (Manoel), Ant.º (Antônio), Fran.co (Francisco), Joaq.m (Joaquim), M.ª (Maria), J.e (José).
- **De casada**: o sobrenome do marido no fim, ou no lugar do dela.
- **Devoção**: "Maria de Jesus" num papel, "Maria da Conceição" no outro. Mesma mulher.
- **Só o primeiro nome**: mãe no batismo, escravizado no inventário, criança.
- **Sobrenome que muda** entre irmãos, ou que o filho pega do avô ou do padrinho.
- **Tradução**: Giovanni, João. Giuseppe, José.
- **Apelido**: ninguém no cartório conhece "Sinhá". A família conhece.
- **Erro de leitura**: a máquina e até nós lemos o sobrenome comum no lugar do raro.

`nomes.py` conhece as grafias, as abreviações e as traduções. Devoção, apelido e sobrenome trocado, só você sabe: ponha em `outras_formas`.

## Apareceu alguém: é da família?
Do mais forte para o mais fraco:
1. nome e cônjuge, ou nome e pais, no mesmo papel;
2. nome e sobrenome raro, no lugar e na época certos;
3. sobrenome raro com primeiro nome desconhecido: candidato a irmão, tio ou primo;
4. nome e sobrenome comuns: quase nada. Procure o segundo dado.

Depois faça a conta da idade. Madrinha de um ano de idade é outra pessoa com o mesmo nome.

Anote em `ACHADOS-DE-PASSAGEM.md` e volte ao que estava fazendo. O que não vira nota na hora se perde.

## A lista anda para trás também
Entrou nome novo? Passe nos papéis que você já leu. O "Tomé" que assinou de testemunha há três semanas pode ser o cunhado que você acabou de descobrir.

## Arquivos

```
minha-familia/
  entrada/        o que chegou e ninguém leu
  evidencias/     documentos lidos, imagem e texto
  livros/         PDFs grandes e o texto deles
  fotos/          retratos e lugares
  audios/         conversas com parentes
  propostas/      uma por ramo
  nomes.csv       a lista de nomes
  arquivos.csv    o índice dos papéis
```

- **Nome:** `ANO_o-que-e_de-quem.jpg`. Em ordem de nome, a pasta vira linha do tempo.
- **Imagem e texto andam juntos**, com o mesmo nome. A imagem prova, o texto se procura.
- **Tudo entra pelo índice**, com todas as pessoas do papel, não só a principal.
- **Nada se apaga.** Repetido vai para a lista, e quem decide é a pessoa.
- **Guarde de onde veio**: link, livro, folha, ou quem mandou e quando.
