# Árvore da família em uma página só

Este programa junta os seus dados em um arquivo HTML. O arquivo abre em qualquer navegador, sem internet e sem instalar nada.

A página tem cinco jeitos de ver a família:

- **Família**: uma pessoa por vez, com os pais, os irmãos, os casamentos e os filhos dela. Um toque em alguém põe essa pessoa no meio. Outro toque abre a ficha. É onde os parentes de lado aparecem inteiros, e é por aqui que a página começa no celular.
- **Leque**: a pessoa de onde a árvore parte fica no meio, e os antepassados abrem em volta. No computador, a página começa por aqui. Na ficha de alguém, **Ver o leque a partir daqui** abre o leque nessa pessoa.
- **Árvore**: caixas ligadas por linhas, com os casais juntos, os irmãos e os outros casamentos. O número em cima de um cartão diz quanta gente há naquele ramo: toque nele para abrir.
- **Datas**: uma linha para cada vida. Escolha um ano e veja quem estava vivo, ou use **Tocar os anos** e veja a família passar no tempo. A chave **Parentes** põe tios e primos junto.
- **Mapa**: onde cada pessoa nasceu e viveu. **Tocar os anos** também funciona aqui, no mesmo ano das Datas.

Quando você troca de vista, cada pessoa voa para o lugar novo dela. Tem também histórias, documentos, ano a ano, dúvidas e resumo.

A busca acha por nome, por parentesco ("bisavó", "vó Dalva"), por papel e por lugar. Letra trocada não atrapalha: "Manoel" acha Manuel.

No computador, a tecla Ctrl (ou ⌘) com K abre a busca, as setas andam de pessoa em pessoa e Esc fecha. O **Voltar** do celular e do navegador fecha o que está aberto, uma coisa por vez, antes de sair da página.

## Monte o exemplo

Você precisa do Python 3.9 ou mais novo. Na pasta principal do repositório:

```sh
python3 ferramentas/arvore/monta.py exemplo/arvore/dados
```

O arquivo sai em `exemplo/arvore/arvore.html`. Abra com dois cliques. A família do exemplo é inventada.

**Windows sem Python?** O PowerShell, que já vem nele, também monta a página: peça ao Claude um `monta.ps1` que repita o `monta.py`. Escreva o script sem acento, porque o PowerShell 5.1 lê acento errado. Marque nos dados quem está vivo: esse script não descobre sozinho. Para mandar a parentes, ele tem de parar com erro se o nome de alguém vivo sobrar no arquivo. Testado em 29/12/2026, com uma árvore de 15 pessoas; o script pronto não está aqui. Dica de [ummatias](https://github.com/ummatias), na issue [571](https://github.com/jotage0410/genealogia-brasil/issues/571).

## Monte a sua família

1. Crie a pasta `minha-familia/arvore/dados`. O git ignora tudo o que está em `minha-familia`.
2. Ponha nela o arquivo `pessoas.json`. Os outros arquivos são opcionais.
3. Se tiver fotos dos documentos, ponha numa pasta `fotos`, ao lado de `dados`.
4. Rode:

```sh
python3 ferramentas/arvore/monta.py minha-familia/arvore/dados
```

Você também pode dizer os três caminhos, nesta ordem: dados, fotos e arquivo de saída.

```sh
python3 ferramentas/arvore/monta.py minha-familia/arvore/dados minha-familia/arvore/fotos minha-familia/arvore/arvore.html
```

O programa nunca muda os seus dados. O que estiver fora do formato é pulado, e um aviso aparece na tela. Leia os avisos.

## Quem está vivo

A página protege quem está vivo:

- Marque a pessoa com `"vivo": true`.
- De quem está vivo, só entram na página o nome, o sexo e o lugar na família: de quem é filho, com quem casou, quem são os irmãos e os filhos. Datas, lugares, fatos e textos ficam de fora. A data do casamento também, mesmo que o outro já tenha morrido.
- O papel dessa pessoa nos documentos também sai, com um aviso. O documento fica.
- O registro de nascimento ou de batismo dela fica só como prova de quem são os pais. A data, o lugar, a foto, o link e o texto saem.
- Se não há notícia da morte e a pessoa pode ter nascido há menos de 110 anos, o programa protege do mesmo jeito e avisa. A página diz "sem notícia da morte", e não que está viva. A conta olha as datas dela e também as dos pais e dos filhos: quem teve um filho em 1890 não está vivo. Data aberta não prova a morte: "entre 1930 e 1990" conta pelo ano mais novo, e "depois de 1950" não diz até quando. Uma faixa de anos na `nota`, como "prefeito de 1973 a 1976", também não: para isso, use `anos` ou `morte`. Se ela já morreu e você não sabe a data, escreva `"morte": {"texto": "Já morreu"}`.
- O mesmo vale para irmãos, tios, primos e qualquer parente, em todos os arquivos.

A chave **Esconder vivos**, no menu **Como mostrar** (o botão com três pontos), tira os nomes da tela e das imagens, e com eles as fotos de papel que podem citar um vivo. A escolha fica guardada no aparelho. Mas os nomes continuam dentro do arquivo, e quem recebe o arquivo vê todos. Para mandar a página a alguém, use a opção abaixo.

### Versão com os dados dos vivos

```sh
python3 ferramentas/arvore/monta.py minha-familia/arvore/dados --com-vivos
```

É o contrário de `--sem-vivos`, e só para um caso: a página que fica no computador de casa, para a própria família ver. A ficha de quem está vivo entra inteira, com datas, lugares, fatos, história e papéis. Sem esta opção, da geração dos pais aparece só o nome.

Quem está vivo continua marcado como vivo. A chave **Esconder vivos** tira da tela o nome e também os dados. As imagens de **Compartilhar** nunca levam a data nem o lugar de quem está vivo. `--com-vivos` e `--sem-vivos` juntos dão erro.

**Nunca ponha um arquivo feito assim em site aberto nem mande para fora da família.** Ele tem data e lugar de nascimento de gente viva. O programa avisa isso no fim da montagem, mas não tem como impedir. Para mandar a alguém, use `--sem-vivos`. Escrito por [armand1m](https://github.com/armand1m), no [PR 579](https://github.com/jotage0410/genealogia-brasil/pull/579).

### Versão sem os nomes dos vivos

```sh
python3 ferramentas/arvore/monta.py minha-familia/arvore/dados --sem-vivos
```

Nesta versão, o nome de quem está vivo vira "Pessoa viva" dentro do próprio arquivo. A troca vale também para histórias, fatos, documentos e parentes de lado. O registro de nascimento ou de batismo de quem está vivo não entra. As fotos e os links de outros documentos que citam gente viva também não. Foto de papel com menos de 110 anos e sem `transcricao` conta como se citasse, porque o programa não lê a imagem: escreva o que está nela, e ela volta. O nome de quem já morreu fica, mesmo parecido com o de um vivo, e papel de mais de 110 anos fica como é. Se algum nome sobrar, o programa para e não grava nada.

Antes de mandar o arquivo a alguém, confira o que o programa não sabe ver:

- apelidos que não estão em `outros_nomes`;
- pistas no texto, como "a neta que é médica em tal cidade";
- fatos dos pais com a data de um filho vivo, como "Registra o filho no cartório";
- nomes de vivos escritos dentro da foto de um documento que você não ligou a eles;
- o primeiro nome sozinho, quando um vivo e um falecido têm o mesmo. O programa avisa quais são.

### Como mandar para a família

- **Uma imagem** resolve quase sempre. Toque em **Compartilhar**: ela já sai sem o nome de quem está vivo.
- **A página inteira** vai como arquivo, na versão sem os nomes. No computador, ela abre com dois cliques. No Android, quem recebe toca no arquivo e escolhe um navegador.
- **No iPhone e no iPad**, o toque no arquivo abre só uma prévia, e nela a página não funciona: aparece um aviso com o que fazer. Mande uma imagem, ou peça para abrir em um computador.

## Como mostrar

O botão com três pontos abre o menu **Como mostrar**. O que você escolhe fica guardado no aparelho, menos **Pistas**, que volta ao começo quando a página abre de novo.

- **Quem aparece**: a família inteira, só o lado do pai, só o lado da mãe ou a família de um meio-irmão. Veja [Família inteira ou um lado só](#família-inteira-ou-um-lado-só).
- **Pistas**: mostra ou esconde quem ainda é só possibilidade.
- **Irmãos**: na Árvore, põe os irmãos de cada antepassado.
- **Esconder vivos**: tira da tela e das imagens o nome de quem está vivo.
- **Legenda**: diz o que cada desenho quer dizer, com o nome de cada bandeira.
- **Lugar de origem**: a bandeira do estado ou do país de cada um, como **Bandeirinha**, como **Bolinha** ou **Desligada**.
- **Aparência**: **Automática** segue o computador ou o celular. **Clara** e **Escura** mudam só esta página.

Na Árvore, **Abrir tudo** abre de uma vez todos os ramos e todos os parentes de lado, e se afasta para mostrar a árvore toda. **Fechar tudo** desfaz.

### De onde vem a bandeira

A página olha o nascimento, o batismo, os irmãos, o casamento e os filhos, e fica com a primeira resposta. A bandeira cheia é certa: está no nascimento, a nota diz "Nasceu em", ou você escreveu. A mais clara, com o aro tracejado, é a mais provável. A ficha conta como se chegou nela. Quando os sinais brigam, fica sem bandeira. Se a página errar, escreva o campo `origem` na ficha da pessoa. Quem está vivo fica sem bandeira.

## Pôr parente pela página

O botão **+** no alto (no celular, **Mais** e **Pôr parente**) põe um parente na árvore sem mexer em arquivo nenhum. A página pergunta de quem ele é parente, o nome e se está vivo. De quem está vivo, ela só guarda o nome, o sexo e a família. Quem é posto no lugar de um "?" ocupa esse lugar no leque e na árvore.

- A anotação fica **só naquele aparelho**. A ficha dela tem **Editar**, **Apagar** e **Mandar**.
- **Anotados aqui** mostra a lista. **Copiar para mandar** faz uma mensagem para colar na conversa, e **Baixar o arquivo** salva o `anotados.json` com todos: os anotados neste aparelho e os que já estavam na página.
- Quem recebe a mensagem abre a mesma página, vai em **Anotados aqui** e **Trazer uma lista**, e cola. Antes de pôr, a página mostra quem é novo e o que foi corrigido. Se alguém da lista parece já estar na árvore, ela pergunta se é a mesma pessoa.
- Com **Esconder vivos** ligado, a lista que tem gente viva não sai: ela levaria os nomes.
- Para pôr na árvore de vez, junte o arquivo à pasta `dados` e monte de novo. Veja o [anotados.json](#anotadosjson).

A versão feita com `--sem-vivos` não deixa anotar. Com um lado só à mostra, também não: volte para a família inteira.

## Os números da árvore

Cada pessoa tem uma posição. A pessoa de onde a árvore parte é a 1. O pai de alguém é o número dela vezes 2. A mãe é vezes 2, mais 1.

| Posição | Quem é |
| --- | --- |
| 1 | a pessoa de onde a árvore parte |
| 2 e 3 | pai e mãe |
| 4 e 5 | pai e mãe do pai |
| 6 e 7 | pai e mãe da mãe |
| 8 a 15 | bisavós |

## Os níveis de certeza

| Nível | Quando usar |
| --- | --- |
| `provado` | um registro lido diz o parentesco |
| `certo` | a família conhece a pessoa, mesmo sem papel guardado |
| `provavel` | tudo encaixa, mas nenhum registro diz com todas as letras |
| `familia` | a família conta, e ainda falta registro |
| `pista` | é só uma possibilidade, e não conta como antepassado |

## Os arquivos

### pessoas.json

É o único obrigatório. Só `pos` e `nome` não podem faltar em cada pessoa. Aqui ficam a pessoa 1 e os antepassados dela. Para tios, primos, sobrinhos e filhos, veja também o [parentes.json](#parentesjson).

```json
{
  "pessoas": [
    { "pos": 1, "nome": "Marina Sabiá Jequitibá", "sexo": "F", "vivo": true },
    {
      "pos": 8,
      "nome": "Joaquim Jequitibá",
      "sexo": "M",
      "vivo": false,
      "titulo": null,
      "outros_nomes": ["Joaquim Jiquitibá"],
      "id": null,
      "nasc": { "texto": "12/11/1899, em Juiz de Fora", "ano": 1899, "lugar": "juiz-de-fora" },
      "morte": { "texto": "08/07/1968, em São Paulo", "ano": 1968, "lugar": "sao-paulo" },
      "anos": "1899 a 1968",
      "nivel": "provado",
      "passo": {
        "filho_pos": 4,
        "por_que": "O registro de casamento do filho diz o nome do pai.",
        "contra": null,
        "falta": "O registro de óbito.",
        "docs": ["casamento-1956-otavio-e-dalva"]
      },
      "historia": ["Um parágrafo.", "Outro parágrafo."],
      "fatos": [
        { "ano": 1926, "data": "06/02/1926", "texto": "Casa com Benedita Jatobá.", "lugar": "campinas", "docs": ["casamento-1926-joaquim-e-benedita"] }
      ],
      "irmaos": [
        { "nome": "Alípio Jequitibá", "sexo": "M", "anos": "1896 a 1950", "nivel": "provado" }
      ],
      "pares": [],
      "irmaos_e_filhos": [],
      "duvidas": ["Uma pergunta que ainda está aberta."],
      "alerta": null
    }
  ],
  "descartados": [
    { "nome": "Raul Jatobá", "papel": "pai de Gaspar", "situacao": "nome trocado", "motivo": "O índice trocou uma letra.", "docs": [] }
  ]
}
```

O que cada campo quer dizer:

- `titulo`: vem antes do nome, como "Padre" ou "Capitão".
- `id`: o código da pessoa no FamilySearch, se houver. Vira um link na ficha.
- `lugar` e `docs`: usam o `slug` do lugar e do documento. Slug é um apelido curto, sem espaço e sem acento.
- `anos`: o resumo que aparece embaixo do nome. Formas que a página entende: `1901 a 1980`, `cerca de 1901 a 1980`, `nasceu em 1901`, `morreu em 1950`, `batizado em 1890`, `batizado em 1868, morreu em 1940`, `citado em 1900`, `1901, morreu bebê`. A data tem dúvida? Escreva a dúvida: `cerca de 1901`, `morreu antes de 1950`, `nasceu em 1901, morreu antes de 1950`, `cerca de 1901, morreu por volta de 1950`.
- `nasc` e `morte`: o `texto` vale como está. "Antes de 1921", "entre 1910 e 1921" e "depois de 1915" são limites: as Datas mostram até onde se sabe, e não uma morte certa. O lugar do nascimento mudou de país? Escolha o país em `nasc.pais`: `"pais": "Polônia"`, o de hoje, ou `"pais": "Alemanha"`, se a família prefere o da época.
- `origem`: de que estado ou país a pessoa é, para a bandeira. Só precisa quando a página não acerta sozinha: ela já olha o nascimento, o batismo, os irmãos, o casamento e os filhos. Escreva `"origem": "Portugal"` ou, se for palpite, `"origem": { "lugar": "Vicenza, Itália", "provavel": true, "porque": "A família conta." }`. Vale também para irmãos, tios e quem está em parentes.json. Quem está vivo fica sem bandeira.
- `passo`: a prova da ligação entre a pessoa e o filho ou a filha. `por_que` diz como se sabe. `contra` diz o que pesa contra. `falta` diz o que procurar.
- `fatos`: escreva no presente e comece pelo verbo, como "Nasce em", "É batizado em", "Casa com", "Mora em", "Vai para", "Morre em". As Datas e o Mapa usam essas palavras.
- `irmaos`: os irmãos da pessoa. Campos: `nome`, `sexo`, `vivo`, `anos`, `nasc`, `morte`, `nivel`, `nota`, `pares`, `filhos` e, em meio-irmão, [`outro_lado`](#família-inteira-ou-um-lado-só). Meio-irmão leva `"lado": "pai"` ou `"lado": "mae"`. Em `par`, ponha o nome da outra mãe ou do outro pai, igual ao que está em `pares`.
- `pares`: outras pessoas com quem o antepassado casou ou teve filhos. Campos: `nome`, `sexo`, `anos`, `casamento`, `nivel`, `por_que`, `contra`, `falta`, `historia` e `filhos`. Na pessoa 1, `conjuge` é outro jeito de escrever `pares`.
- `filhos`: os filhos da pessoa. Na 1, é a geração de baixo. Num antepassado, são os que não estão na linha direta.
- `casamento`: o ano, uma frase ou os dois: `{ "ano": 1926, "texto": "Casa em Campinas." }`. Se faltar, a página usa o fato que começa com "Casa com". Quem casou mais de uma vez diz com quem foi: `"com": "Eulália Pitanga"`.
- `irmaos_e_filhos`: um jeito rápido de anotar filhos e irmãos, em texto. Campos: `nome`, `relacao` e `nota`. Veja [Quem aparece em mais de um lugar](#quem-aparece-em-mais-de-um-lugar).
- `alerta`: um recado curto que aparece no alto da ficha.
- `mesmo_que`: número da posição canônica quando a mesma pessoa aparece em dois ramos (implexo, como casamento entre primos). A ascendência fica na posição canônica, sem precisar duplicar os pais nem as gerações acima, e cada posição mantém a prova do seu próprio `passo`. Se os dois galhos já vieram preenchidos sem `mesmo_que`, o `monta.py` também reconhece sozinho quem é a mesma pessoa falecida (pelo mesmo código `id`, ou pelo mesmo nome completo com datas compatíveis e mesmo cônjuge ou pais) e deixa um atalho no lugar da cópia. Ele avisa quem juntou. Sem data dos dois lados, nome igual não basta. Juntou quem não devia? Use `pessoas_distintas`, no `familia.json`.
- `descartados`: quem já foi procurado e não era da família. Evita refazer a mesma busca.

#### Tios, primos e sobrinhos dentro da ficha

`pares`, `filhos`, `irmaos`, `nasc`, `morte` e `casamento` valem dentro de qualquer parente, em qualquer profundidade. Este é um irmão que casou duas vezes e tem netos:

```json
{
  "nome": "Hélio Jequitibá", "sexo": "M", "anos": "1937 a 2010",
  "pares": [
    { "nome": "Aurora Guabiroba", "sexo": "F", "anos": "1939 a 1971", "casamento": 1960 },
    { "nome": "Celina Mangaba", "sexo": "F", "anos": "1945 a 2016", "casamento": 1974 }
  ],
  "filhos": [
    { "nome": "Ivo Guabiroba Jequitibá", "sexo": "M", "anos": "1962 a 2020", "par": "Aurora Guabiroba", "filhos": [{ "nome": "Mirela Jequitibá", "sexo": "F", "vivo": true }] },
    { "nome": "Saulo Mangaba Jequitibá", "sexo": "M", "vivo": true, "par": "Celina Mangaba" }
  ]
}
```

O filho diz em `par` quem é a outra mãe ou o outro pai. Com um casamento só, não precisa. Se o filho não é desse casamento, escreva `"par": "?"`.

### parentes.json

Opcional. É o lugar de quem não é antepassado: os filhos da pessoa 1, tios, primos, sobrinhos, cunhados e a família de quem casou com alguém. Cada um diz a quem se liga.

```json
{
  "parentes": [
    { "slug": "silvino-cabreuva", "nome": "Silvino Cabreúva", "sexo": "M", "anos": "1920 a 1985",
      "casou_com": [{ "com": "p6>Ondina Sabiá", "ano": 1948 }] },
    { "slug": "jonas-cabreuva", "nome": "Jonas Cabreúva", "sexo": "M", "anos": "1950 a 2008",
      "filho_de": ["silvino-cabreuva", "p6>Ondina Sabiá"] },
    { "slug": "sofia-andiroba", "nome": "Sofia Andiroba", "sexo": "F", "vivo": true,
      "filho_de": ["p4>Zulmira>Marcos", "?"] }
  ]
}
```

Há três jeitos de apontar para alguém:

| Escreva | Quem é |
| --- | --- |
| `"p4"` | quem está na posição 4 |
| `"p4>Zulmira"` | a Zulmira que é irmã, par, filho ou filha de quem está na posição 4 |
| `"silvino-cabreuva"` | quem tem esse `slug`, neste arquivo |

O sinal `>` pode se repetir: `"p4>Zulmira>Marcos"` é o Marcos, filho dela. Basta o primeiro nome, se só um serve. Se não achar ninguém, ou se achar dois, o programa não escolhe: ele avisa e mostra quem está ali.

Os campos:

- `filho_de`: o pai e a mãe. Se você só sabe um, escreva `"?"` no lugar do outro. Se disser um só e ele tiver um casamento só, a pessoa entra como filha do casal, com um aviso.
- `casou_com`: com quem casou. Campos: `com`, `ano`, `texto`, `lugar` e `ordem` (1 para o primeiro casamento). Só `com` é obrigatório. Se o marido ou a mulher ainda não está na árvore, ponha o nome em `com`: `{ "com": "Elza Umbu", "sexo": "F", "ano": 1951 }`. Ela entra junto.
- `irmao_de`: para quando ainda não se sabe os pais. Serve para o irmão de quem entrou por casamento.
- `mesmo_que`: a mesma pessoa já está em outro lugar da árvore, como em casamento entre primos.
- `nome`, `sexo`, `vivo`, `anos`, `nasc`, `morte`, `origem`, `nivel`, `por_que`, `nota`, `docs`, `pares` e `filhos`: como no pessoas.json. Só `nome` é obrigatório. Sem `slug`, vale o nome em letra pequena, com hífen no lugar do espaço.

### anotados.json

Opcional. Tem o mesmo formato do parentes.json. É o arquivo que a página salva com as pessoas anotadas nela. Ponha na pasta `dados` e monte de novo: elas entram na página, marcadas como novas. Recebeu de mais de um parente? Guarde um arquivo de cada um, com nome que comece por `anotados`, como `anotados-tia.json`. O programa junta todos e diz quantas pessoas vieram de cada um. Depois de conferir, passe cada uma para o parentes.json. Se a mesma estiver nos dois, vale o parentes.json.

A página escreve nele mais estas coisas:

- `contou`: quem contou, com as palavras de quem anotou. Aparece na ficha. Com `--sem-vivos`, não entra no arquivo: quem contou quase sempre está vivo.
- `anotado`: o dia em que a pessoa foi anotada.
- `mudado`: a hora da última correção. Se a mesma ficha vier em dois arquivos, vale a corrigida por último.
- `ordem`, em `casou_com`: qual foi aquele casamento, quando a pessoa tem mais de um. `"?"` é "não se sabe", e aí a página não numera nenhum.
- fichas com `slug` que começa com `liga-`: não são gente nova. Elas dizem que alguém que já estava na árvore é filho da pessoa anotada. Não apague: sem elas, o pai ou a mãe anotados ficam soltos.

#### Quem aparece em mais de um lugar

O mesmo filho pode estar em `irmaos` de um antepassado e em `irmaos_e_filhos` do pai e da mãe, escrito um pouco diferente. A página mostra uma pessoa só. O programa junta quando o nome, os pais, o sexo e o ano combinam:

- "Isolina" e "Izolina" são o mesmo nome. "Izolina (ou Isolina)" vale pelos dois.
- "Fulgêncio" é o "Fulgêncio Jequitibá", se só houver um Fulgêncio entre os filhos.
- "Maria" e "Maria José" podem ser duas irmãs. Sem outra pista, ele não junta e avisa.
- Um tio e um sobrinho com o mesmo nome continuam dois, porque os pais são outros.

Em `irmaos_e_filhos`, a `relacao` pode ser "filha", "filho, provável", "filho, com Eulália Pitanga", "irmão" ou "filhos", com vários nomes separados por vírgula e "e". Quem falta na árvore entra. Quem não dá para situar, como "Outros filhos", fica só na ficha. No fim, o programa mostra a conta.

### documentos.json

```json
{
  "documentos": [
    {
      "slug": "batismo-1899-joaquim",
      "titulo": "Batismo de Joaquim Jequitibá",
      "data": "24/12/1899",
      "ano": 1899,
      "tipo": "batismo",
      "lugar": "juiz-de-fora",
      "foto": null,
      "link": null,
      "transcricao": "O que está escrito no papel, com a escrita da época.",
      "explicacao": "O que o papel quer dizer, em palavras de hoje.",
      "papeis": [
        { "pos": 8, "papel": "o batizado" },
        { "nome": "Alípio Pau-Brasil", "papel": "padrinho" }
      ],
      "lido": "foto"
    }
  ]
}
```

- `foto`: o nome do arquivo na pasta de fotos (JPG, PNG ou WebP), ou `null`. A página funciona sem foto nenhuma.
- `papeis`: quem aparece no documento. Use `pos` para quem está na árvore e `nome` para os outros.
- `lido`: como o papel foi lido. Vale `foto` (a imagem do original), `resumo` (o índice de um site), `transcricao` ou `jornal`.
- `tipo`: por exemplo batismo, casamento, óbito, nascimento, certidão, inventário, testamento, jornal, imigração, passaporte, carta, escritura.

### lugares.json

```json
{
  "lugares": [
    { "slug": "juiz-de-fora", "nome": "Juiz de Fora", "regiao": "Minas Gerais", "lat": -21.7609, "lon": -43.3502, "nota": null }
  ]
}
```

- `regiao`: o estado, no Brasil, ou o país, fora dele. É por ela que o mapa junta as cidades.
- `lat` e `lon`: a posição no mapa. Sul e oeste levam sinal de menos.
- `nota`: se tiver a palavra "aproximado", o mapa mostra o lugar com um círculo tracejado.

### historias.json

Opcional. Sem ele, a aba Histórias não aparece.

```json
{
  "historias": [
    {
      "slug": "a-viagem-de-lucas",
      "titulo": "A viagem de Lucas Aroeira",
      "resumo": "Uma frase sobre a história.",
      "anos": "1908 a 1927",
      "lugar": "Vicenza e Caxias do Sul",
      "quem": [[14, "o menino"], [28, "o pai"]],
      "liga": [14, 28],
      "blocos": [
        { "t": "cap", "data": "1908", "tit": "O navio" },
        { "t": "p", "x": ["Um parágrafo com um [[chegada-1908-familia-aroeira|link para um papel]]."] }
      ],
      "firme": ["O que está provado."],
      "lado": ["O que é só versão ou lembrança."],
      "falta": ["O que falta achar."],
      "fontes": ["De onde veio."]
    }
  ]
}
```

O botão "Copiar o texto" leva a história inteira como texto, com negrito e itálico do WhatsApp, o que ainda não é certo e as fontes. Os links viram texto comum e as fotos ficam de fora. Com "Esconder vivos" ligado, o texto copiado também sai sem os nomes.

`quem` diz quem aparece no alto da história. `liga` diz em que fichas ela aparece.

Tipos de bloco:

| `t` | O que é | Campos |
| --- | --- | --- |
| `cap` | começo de uma parte | `data`, `sub`, `tit` |
| `p` | parágrafos | `x` (lista) |
| `cita` | trecho de um papel | `x` (lista), `de`, `doc` |
| `saiba` | explicação à parte | `tit`, `x` (lista) |
| `papel` | fotos de documentos | `docs` (lista) |
| `linha` | linha do tempo | `nomes` (lista), `l` com `data`, `h` (número do nome na lista), `x`, `como`, `duv`, `fraco` |
| `candidatos` | pessoas que podem ser a mesma | `l` com `n` (nome), `f` (frase), `x` (texto), `v` (conclusão) |
| `conta` | uma lista de valores | `tit`, `l` com pares `["texto", "valor"]`, `f` (frases) |

### familia.json

Opcional. Sem ele, valem os padrões.

```json
{
  "titulo": "Família Jequitibá",
  "ramos": { "4": { "nome": "Jequitibá e Jatobá" } },
  "fora": [10],
  "nomes_curtos": { "17": "Firmina" },
  "outra_arvore": { "arquivo": "arvore-de-sangue.html", "nome": "Família de sangue" }
}
```

- `titulo`: o nome da página. O padrão é "Nossa família".
- `ramos`: o nome de cada um dos quatro lados, nas posições 4, 5, 6 e 7. O padrão é o sobrenome. Para as avós vale o do pai delas, porque o nome costuma ser o de casada. Se dois lados ficam com o mesmo nome, os dois ganham a explicação, como "Aroeira (avó, mãe da mãe)".
- `fora`: posições que a família pediu para não pesquisar. Elas ficam em branco, e quem viria acima delas também não entra.
- `nomes_curtos`: um nome menor, para quando o espaço é pouco.
- `mesma_pessoa`: lista de grupos de posições (como `[[176, 180]]`) que são a mesma pessoa falecida, quando ainda faltam dados para o `monta.py` perceber sozinho.
- `pessoas_distintas`: lista de pares de posições (como `[[89, 353]]`) de homônimos que não devem ser juntados.
- `lados`: o título de quando a página mostra um lado só. Veja abaixo.
- `outra_arvore`: um botão no alto que abre outra página da mesma pasta. Veja abaixo.

#### Família inteira ou um lado só

No menu **Como mostrar**, a escolha **Quem aparece** tem **Família inteira**, **Só o lado do pai** e **Só o lado da mãe**. Ela aparece sozinha, quando o pai ou a mãe da posição 1 tem pelo menos um dos pais na árvore. A escolha fica guardada no aparelho, e o botão ao lado do título volta para a família inteira.

No lado da mãe, por exemplo:

- ela passa a ser a pessoa de baixo, e os graus (pais, avós, bisavós) são contados a partir dela;
- os filhos dela ficam embaixo, cada um com o pai que tem. Meio-irmão que é só do lado do pai fica de fora;
- do lado do pai, só ele aparece, como par dela: ninguém mais, nem na árvore, nem nas datas, nem no mapa, nem nos documentos;
- se a mesma pessoa está nos dois lados (casamento entre primos), ela fica, com quem está acima dela;
- ficam as histórias que têm alguém deste lado em `quem` ou em `liga`, com os papéis que elas citam. Uma história que junta os dois lados aparece nos dois, com o texto inteiro.

**A família de um meio-irmão.** Quem está na posição 1 tem um irmão só por parte de mãe (ou só de pai)? Ponha na ficha dele, em `irmaos`, o outro lado dele: o pai e os avós que não são da posição 1. Cada um leva a posição que teria na árvore do irmão (2 é o pai dele, 3 a mãe, 4 e 5 os pais do pai, e assim por diante). A escolha ganha a opção **Família de (nome do irmão)**: ele embaixo, o lado em comum como já estava, e o outro lado dele ao lado.

```json
{ "nome": "Davi Sabiá Cedro", "sexo": "M", "vivo": true, "lado": "mae", "par": "Hugo Cedro",
  "outro_lado": [
    { "pos": 2, "nome": "Hugo Cedro", "sexo": "M", "vivo": true },
    { "pos": 4, "nome": "Abel Cedro", "sexo": "M", "anos": "1925 a 1990", "nota": "Era ferreiro." },
    { "pos": 5, "nome": "Rute Peroba", "sexo": "F", "anos": "1930 a 2001" }
  ] }
```

Em `outro_lado` cabem `pos`, `nome`, `sexo`, `vivo`, `anos`, `nasc`, `morte`, `nivel`, `por_que` e `nota`. É uma ficha curta, sem papéis: entra como memória da família. De quem está vivo ficam só o nome e o sexo.

O título vira "Título: lado da mãe". Para escolher outro, ponha no `familia.json`:

```json
"lados": { "pai": "Família Jequitibá", "mae": "Família Aroeira" }
```

#### Quem tem dois casais de pais

Foi criado por um casal e nasceu de outro? Faça duas páginas, uma para cada família, com um botão que leva de uma para a outra.

1. Copie a pasta `dados` com outro nome, como `dados-de-sangue`.
2. Na cópia, troque os pais dessa pessoa e todos acima deles. O pai fica na posição 2N e a mãe na 2N+1. Confira os documentos e as histórias: cada lado tem as próprias provas.
3. No `familia.json` de cada pasta, ponha em `outra_arvore` o nome do arquivo da outra página.
4. Monte as duas na mesma pasta:

```sh
python3 ferramentas/arvore/monta.py minha-familia/arvore/dados minha-familia/arvore/fotos minha-familia/arvore/arvore.html
python3 ferramentas/arvore/monta.py minha-familia/arvore/dados-de-sangue minha-familia/arvore/fotos minha-familia/arvore/arvore-de-sangue.html
```

Exemplo inventado: Rita Curió nasceu de Serafina Imbuia e foi criada por Bento e Joana Jatobá. Uma página sobe pelos Jatobá, a outra pelos Imbuia.

Com `--sem-vivos`, o botão procura o arquivo com `-sem-vivos` no fim, como `arvore-de-sangue-sem-vivos.html`. Assim a página sem os nomes nunca leva para a que tem. Para o botão funcionar, mande os dois arquivos juntos. Antes de mostrar a alguém, pergunte à família: essa história pode ainda não ter sido contada.

Ideia de [rodrigoleonessa](https://github.com/rodrigoleonessa), na [issue 68](https://github.com/jotage0410/genealogia-brasil/issues/68).

## Tamanho do arquivo

As fotos vão dentro da página. Se o arquivo passar de 15 MB, o programa encolhe as mais pesadas, só até caber, e diz quantas foram. As leves e os seus arquivos ficam como estão. Para isso ele usa o que estiver instalado no computador: `sips` (no macOS), `magick` ou `convert` (ImageMagick) ou `ffmpeg`. Se nada disso existir, ou se mesmo assim não couber, ele grava a página, diz o tamanho dela e mostra quais são as maiores fotos.

## Compartilhar e salvar como imagem

O botão **Compartilhar**, no alto da página, faz uma imagem pronta para mandar. A ficha de cada pessoa e o documento aberto também têm um. A janela já abre no que está na tela. Há seis modelos:

- **O leque**: a família inteira em cores, sem o nome de cada um.
- **De onde viemos**: as bandeiras, da que tem mais gente para a que tem menos.
- **Uma pessoa**: o nome, os anos, uma frase da história e o caminho dela até hoje.
- **Esta história** e **Este documento**: quando há um aberto. O documento vai com a foto, se ela não cita gente viva.
- **A vista de agora**: o que está na tela.

Escolha o formato (**Status**, **Quadrado** ou **Deitado**) e a aparência (**Clara** ou **Escura**). **A vista de agora** tem também **Tela**, do tamanho da tela e grande o bastante para imprimir.

**Sem nome de quem está vivo** vem ligado toda vez que a janela abre. Desligar é uma escolha de cada vez, e com **Esconder vivos** ligado na página ele não desliga. O nome do arquivo ganha `sem-vivos`.

A imagem é feita no próprio navegador, sem internet. Quando o navegador não deixa mandar direto para o WhatsApp, use **Salvar imagem** e mande pelo aplicativo.

## Impressão e PDF

Para imprimir a vista que está na tela, abra **Compartilhar** e escolha **Imprimir a vista**, ou use o imprimir do navegador. Ela sai deitada, do maior tamanho que couber na folha. A Família pode passar para a segunda folha, para a letra não ficar miúda. Há também um botão de imprimir na ficha da pessoa, no documento aberto e nas abas Histórias, Dúvidas e Resumo, que saem em pé. O papel sai sempre claro. Para um caderno em PDF, escolha "Salvar como PDF" na janela de impressão.

## Testes

```sh
python3 ferramentas/arvore/teste_monta.py
```

Se houver Node no computador, ele também confere quem é parente de quem na página (`js/1b-familia.js`).

O recorte de um lado só e o lugar dos primos têm testes que só precisam do Node:

```sh
node --test ferramentas/arvore/testes/testa_recorte.mjs ferramentas/arvore/testes/testa_sobrinhos.mjs
```

O teste da página abre um navegador de verdade e precisa do Node e do Playwright:

```sh
npm install playwright
npx playwright install chromium
node ferramentas/arvore/testes/testa.mjs
```

Se o Playwright estiver em outra pasta, use `PLAYWRIGHT_DIR` para dizer onde está a pasta `node_modules`. Para usar um Chrome que você já tem, use `CHROME_PATH`. Com `--telas PASTA`, o teste guarda fotos das telas. Com `--so exemplo-celular-vivos`, roda uma parte só. Para testar uma página sua, diga o caminho dela. Se aparecer só "Script error.", rode com `--http`: a página abre por um endereço do próprio computador, e o erro vem com o nome e a linha.

## O mapa

O contorno dos países, as divisas e os estados vêm do [Natural Earth](https://www.naturalearthdata.com), que é de domínio público. Obrigado a quem faz esse trabalho.

O desenho já está pronto em `js/1a-geo.js`. Só precisa refazer se quiser mudar o detalhe do mapa. O programa é `ferramentas/geo.mjs`, e o começo dele diz quais arquivos baixar.
