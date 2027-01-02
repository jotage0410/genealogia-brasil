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
- **Abreviação**: M.el (Manoel), Ant.º (Antônio), Fran.co (Francisco), Joaq.m (Joaquim), M.ª (Maria), J.e (José). E de sobrenome: Ferr.ª (Ferreira), Nogr.ª (Nogueira), Guim.es (Guimarães). Copie com o ponto e a maiúscula: é assim que o `nomes.py` reconhece o sobrenome.
- **De casada e de solteira**: o sobrenome do marido entra no fim, ou no lugar do dela. A mesma mulher está com um nome no próprio casamento e com outro no óbito e nos papéis dos filhos. Guarde os dois em `outras_formas`, com a palavra ao lado: `Rita Curió Jatobá (de casada)`. Hoje o homem também pode mudar. `nomes.py formas` mostra como ficaria o nome depois do casamento e antes dele.
- **Devoção**: "Maria de Jesus" num papel, "Maria da Conceição" no outro. Mesma mulher.
- **Só o primeiro nome**: mãe no batismo, escravizado no inventário, criança.
- **Sobrenome que muda** entre irmãos, ou que o filho pega do avô ou do padrinho.
- **Tradução**: Giovanni, João. Giuseppe, José.
- **Apelido**: ninguém no cartório conhece "Sinhá". A família conhece.
- **Erro de leitura**: a máquina e até nós lemos o sobrenome comum no lugar do raro.

`nomes.py` conhece as grafias, as abreviações e as traduções. Devoção, apelido e sobrenome trocado, só você sabe: ponha em `outras_formas`.

### O nome veio da folhinha? O santo do dia dá pista da data
Muita família escolhia o nome do filho no calendário da parede, pelo santo do dia. Serve quando falta o dia do nascimento, ou para escolher entre dois homônimos.

1. Pergunte a quem lembra, ou veja se os irmãos têm um segundo nome pouco comum: Expedito, Apolônia, Roque, Quitéria.
2. Procure o dia daquele santo no **calendário antigo**, de antes de 1969. Várias festas mudaram de dia na reforma.
3. Teste primeiro com um irmão de data já provada. Bateu? O costume valia naquela casa.
4. Use o dia do santo para escolher em que mês do livro começar.

**Exemplo inventado:** os filhos de Bento Jatobá se chamam Tomé Roque e Rita Apolônia. A certidão de Tomé diz 16 de agosto, dia de São Roque. O batismo de Rita se procura a partir de 9 de fevereiro, dia de Santa Apolônia.

*Engana:* o nome pode vir do dia do batismo, de promessa, do padrinho ou da avó. É **pista** para procurar, e nunca vira data na ficha. Testado em 30/12/2026: bateu na única pessoa com data provada que conferi.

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

## O diário de buscas
Uma lista só do que já foi procurado, por todos. Sem ela, outro agente abre o mesmo livro de novo.

- **Antes de abrir um livro**, consulte pelo lugar e pelo número do filme: `python3 ferramentas/buscas.py ver "Vila do Ipê" --anos 1880-1885` e `python3 ferramentas/buscas.py ver 4700000`. Ele aceita grafia antiga e número com ou sem zeros na frente.
- **Depois:** `python3 ferramentas/buscas.py anotar`, com o livro, os nomes, como leu e o resultado.
- **Aberto não é lido.** Abriu 50 páginas e leu 30? Anote "li 1 a 30, falta 31 a 50". Só escreva "não está no livro" se leu tudo.
- **Uma linha por livro ou por busca**, não uma por página.
- Já procuraram ali outra pessoa? O livro continua valendo para a sua.
- Já procuraram a mesma? Só volte se tiver grafia nova, se o site falhou, se a folha estava ilegível ou se faltou página. "Bento Jatobá" deu 9 ontem? Vai dar 9 hoje.
- **O site falhou? Isso não é zero.** Escreva "erro do site" no resultado, e ele fica na lista para refazer.
- **Leu o resto?** Anote de novo com o mesmo livro, nome, anos e modo. A linha nova fecha a velha.
- **Buscou no site inteiro, sem número de filme?** Ponha sempre o `--lugar`. "Bento Jatobá" na Vila do Ipê e na Vila do Cedro são duas buscas, e uma não fecha a outra.
- **O filme tem vários livros?** Diga o item em `--onde`, como "FamilySearch, filme 004700000, item 2". Cada item fecha só o dele: ler o item 2 não fecha o item 1 que ficou pela metade. A linha sem item vale para o filme inteiro e fecha também as dos itens.
- `python3 ferramentas/buscas.py faltando` mostra o que ficou pela metade, o que o site não abriu e os zeros sem teste.
- `python3 ferramentas/buscas.py placar` conta o que rendeu, por jeito de procurar e por site. Serve para decidir o próximo passo: se a imagem achou em 7 de 9 e a busca solta em 1 de 26, abra primeiro as fichas que ainda não têm imagem lida. Comece o resultado pelo que achou: linha que começa com "não achei", "nada" ou "zero" conta como zero. *Engana* com poucas buscas: menos de dez não provam nada.
- **Que fontes nunca foram abertas?** Opcional, para quando o ramo para. Pegue o guia do lugar, como `fontes/bahia.md`, e liste as fontes das tabelas cujo endereço não aparece em `buscas.csv` nem no `DOSSIE.md`. Risque as que não servem ao lugar ou à época, com o motivo, e ponha o resto na fila. Exemplo inventado: das 30 fontes do guia, 18 nunca foram abertas, e quatro cobrem Vila do Ipê. *Engana* porque conta o endereço, e não o que foi procurado: fonte aberta uma vez parece usada, mesmo que falte um sobrenome. Testado em 31/12/2026, num diário com centenas de buscas: mais da metade das fontes de um estado nunca tinha aparecido. Dica de [leoporto15](https://github.com/leoporto15), na issue [1177](https://github.com/jotage0410/genealogia-brasil/issues/1177).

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
  buscas.csv      o diário de buscas
```

- **Nome:** `ANO_o-que-e_de-quem.jpg`. Em ordem de nome, a pasta vira linha do tempo.
- **Imagem e texto andam juntos**, com o mesmo nome. A imagem prova, o texto se procura.
- **Tudo entra pelo índice**, com todas as pessoas do papel, não só a principal.
- **Nada se apaga.** Repetido vai para a lista, e quem decide é a pessoa.
- **Guarde de onde veio**: link, livro, folha, ou quem mandou e quando.

## Assunto difícil: inteiro nas notas, com cuidado fora delas
Crime, violência, escravidão, abandono, causa da morte. Serve para não perder a pista e, ao mesmo tempo, não machucar ninguém. Vale só para quem já morreu: de gente viva não se pesquisa nada disso.

1. **Nas notas, escreva tudo o que o papel diz**, com as palavras dele, no dossiê ou na proposta do ramo. Não troque por "assunto delicado" nem por "omitido": o lugar, a data, a testemunha e o parente citado estão ali.
2. **O nível mede só a prova.** Não desça a nota porque o assunto é pesado, nem suba porque a história é boa. Suspeita fica escrita como suspeita.
3. **Conte à pessoa que pesquisa**, com calma e com a fonte, sem esperar que ela pergunte.
4. **Fora das notas, quem decide é ela.** Antes de pôr na página da árvore, no livro, no FamilySearch ou numa mensagem, pergunte. Sem resposta, fica de fora.
5. **O fato continua na árvore.** Morte, casamento e filho entram sempre. O que espera o sim é a circunstância.

Exemplo inventado: um jornal de 1890 conta que Simão Jatobá foi preso em Cedro, na casa do cunhado, Gaspar Ipê. Na nota entra a notícia inteira: ela dá o cunhado e a cidade, que nenhum outro papel dava. Na página da família, Simão aparece com as datas e os filhos, e a prisão espera a decisão de quem pesquisa.

*Engana:* notícia de jornal é a versão de um lado, e o preso pode ser outro com o mesmo nome. A pasta da família também pode ser lida por outra pessoa: veja com quem ela está dividida. Visto numa pesquisa, em 2026: um assunto desses ficou como pista fraca porque ninguém o comparou com os papéis de casa. Comparado, o lugar bateu, e a pista subiu. A ligação ainda não está provada.

## Cópia de segurança

O git ignora `minha-familia/`, e é assim que tem que ser. Só que, se o disco quebrar ou um texto for apagado sem querer, não há de onde trazer. Por isso, no começo de cada rodada:

```bash
python3 ferramentas/copia.py guardar
```

- **Onde fica:** em `Copias-da-familia`, na pasta do seu usuário. Com `--em E:/Copias`, vai também para um pendrive, e ele lembra. Cópia no mesmo disco salva de arquivo apagado, mas não de disco quebrado: tenha as duas.
- **O que vai:** tudo. Texto e planilha entram em todas as cópias. Foto, PDF e áudio entram uma vez só, para a cópia do dia sair leve. Por isso não separe as cópias de uma mesma pasta.
- **Apagaram alguma coisa?** `copia.py ver` diz o que mudou, entrou ou saiu depois da última cópia. `copia.py ver DOSSIE.md` mostra as linhas que saíram do texto.
- **Trazer de volta:** `copia.py voltar --so DOSSIE.md` põe o arquivo da cópia em `minha-familia/voltou/`, ao lado do de hoje. Nada é trocado sozinho.
- **Computador novo:** baixe o projeto e rode `copia.py voltar` com o endereço do `.zip`. A pasta volta inteira.
- **De tempos em tempos,** `copia.py conferir` abre a cópia e diz se ela está boa. Pendrive velho estraga em silêncio.

*Engana* porque a cópia não tem senha. Quem abrir o arquivo lê tudo, também o que é de gente viva. Pense antes de pôr em pasta que sobe para a nuvem ou em pendrive emprestado, e nunca mande a cópia para outra pessoa. O script se recusa a gravar dentro de uma pasta com git, porque dali ela poderia ir para a internet.

## A conversa roda na nuvem?
No aplicativo e no site, o Claude pode trabalhar numa máquina da nuvem, e não no computador da pessoa. Quatro coisas mudam:

- **A máquina some.** Ela para quando fica sem uso e pode ser apagada depois. `minha-familia/` não vai para o git, então some junto, e a cópia do `copia.py` também nasce lá. No fim do dia, entregue o arquivo da cópia para a pessoa baixar.
- **Só abrem os sites liberados.** Junte os endereços que a pesquisa vai usar e peça à pessoa para liberar todos de uma vez ([como liberar](https://code.claude.com/docs/en/cloud-environments#network-access), em inglês). Os menus mudam: confira na página antes de explicar.
- **Site que recusa a nuvem:** não insista de lá. Siga no navegador da pessoa, uma página por vez, se ela quiser e se o site não proibir.
- **Várias conversas ao mesmo tempo:** cada site com conta, como o FamilySearch, fica com uma só. A conta é a mesma, e um pedido de verificação pode parar todas.

Exemplo inventado: a pesquisa dos Jatobá tem três conversas. Uma usa o FamilySearch, outra lê jornais e a terceira, diários oficiais. Testado em 30 e 31/12/2026: de nove sites liberados, seis abriram na nuvem e três só no navegador da pessoa. Dica de [leoporto15](https://github.com/leoporto15), na issue [1176](https://github.com/jotage0410/genealogia-brasil/issues/1176).
