# Ferramentas

Python 3.9 ou mais novo, sem instalar nada. No Windows, troque `python3` por `py`. O Claude roda sozinho quando precisa.

| Script | Para quê |
|---|---|
| `grafias.py` | Lista as grafias antigas de um sobrenome, buscas com curinga e a expressão para achar todas |
| `pdf_texto.py` | Tira o texto de um PDF (todo ou com `--de`/`--ate`) ou de uma foto avulsa. Com `--ocr`, lê PDF que é foto (e `--sem-cortar` evita partir páginas largas ao meio) |
| `nomes.py` | A lista de nomes da família: monta, anota formas novas e diz **quem dela aparece** em um papel, livro ou índice |
| `arquivos.py` | Dá nome e pasta aos papéis, faz o índice, acha repetidos e mostra os papéis de cada pessoa |
| `copia.py` | Cópia de segurança de `minha-familia/`, que o git ignora: um `.zip` com data, fora do repositório e conferido na hora |
| `buscas.py` | O diário de buscas: diz se alguém já passou por um livro e até que página |
| `provas.py` | Em que papel está escrito cada passo de filho para pai ou mãe, com as cópias contadas uma vez só: o que já pode subir de nível, o que falta conferir e **quanto vale o caminho até um antepassado** |
| `faltam.py` | Que papel falta de cada pessoa (nascimento, casamento, óbito), o que já foi procurado e **por qual começar** |
| `links.py` | O **endereço pronto** de cada busca, para o papel que falta de cada pessoa: pelo nome, só pelos pais, pelo cônjuge, na folha inteira. `--pagina` faz uma página com um botão por busca. Ainda sem árvore? `--nome` |
| `buscar_texto.py` | Procura uma palavra, frase ou expressão em livros e índices já em texto (`.txt`, `.md`, `.tsv`, `.csv`) |
| `lugar.py` | De que município era um lugar em certo ano, com que nome, e onde procurar o papel. Aceita nome antigo e vila de hoje |
| `datas.py` | Lê a data escrita por extenso, com grafia de época ("dezaseis de 8bro de mil oitocentos e secenta"), e o que depende do dia do papel ("a cinco do corrente"). Confere o ano pelo dia da semana, acha o nascimento pela idade, dá o dia das festas da igreja e converte data francesa, japonesa e russa |
| `indice_apeb.py` | Junta em uma linha cada processo do índice de inventários da Bahia. Base para outros arquivos |
| `matricula.py` | Lê os 32 números da certidão, diz livro, folha e termo, confere os dois dígitos verificadores e dá o endereço da ficha do cartório no CNJ |
| `processo.py` | Monta e confere o número novo de um processo antigo |
| `parentesco.py` | Lê o grau da dispensa de casamento ("terceiro atingente ao segundo") e diz em que geração está o antepassado comum dos noivos |
| `gedcom.py` | Importa arquivo `.ged` para `nomes.csv` e `arvore/dados/`, e exporta a árvore para GEDCOM 5.5.1 (com `--sem-vivos`) |
| `comparar.py` | Põe a sua árvore ao lado de outra (a do primo, a do MyHeritage): quem é a mesma pessoa, o que só a outra tem e onde as duas discordam |
| `auditar.py` | Confere contas impossíveis, datas divergentes (régua de 5 anos), implexos e passos fracos na árvore |
| `lancar.py` | O que a pesquisa já achou e **ainda não foi para o FamilySearch**: quem tem novidade, o que entra e com que certeza. `ficha "NOME"` dá o texto de cada campo, `pagina` faz disso uma página com botão de copiar, e `feito` anota no diário o que entrou. Dado que mudou depois volta para a fila. Nada é enviado sozinho |
| [`arvore/`](arvore/README.md) | Monta a página da árvore em HTML, com suporte a implexo (`mesmo_que`) e impressão em PDF |
| [`site/`](site/README.md) | Monta o site da família em um arquivo só: árvore de casais, ficha de cada pessoa, mapa, linha do tempo, papéis e o que falta. Serve desde a lista de nomes |
| `novidades.py` | Diz o que você descobriu e ainda não está aqui, e se escapou nome da sua família no texto que vai mandar |
| `confere.py` | Procura dado pessoal, link ou âncora quebrada e roteiro sem descrição antes de publicar aqui |
| `verificar_links.py` | Confere se os links externos em `fontes/` e `metodos/` ainda abrem, separando erro real de bloqueio a robôs |

## Um livro em PDF, do começo ao fim

```bash
python3 ferramentas/pdf_texto.py minha-familia/livros/livro.pdf minha-familia/livros/livro.txt
```

```bash
python3 ferramentas/nomes.py texto minha-familia/livros/livro.txt
```

Passa a família inteira pelo livro, com grafias e abreviações antigas, não só o ramo que levou até ele. Um livro de 200 páginas leva poucos segundos. Índice em tabela (`.tsv` ou `.csv`) é lido linha por linha.

Para uma palavra ou frase:

```bash
python3 ferramentas/buscar_texto.py minha-familia/livros/livro.txt "Vila do Ipê" --grafias
```

O `--ocr` usa o leitor do próprio Mac (precisa das ferramentas de desenvolvedor da Apple). Com `--rapido` sai em segundos, mas erra mais; com `--sem-cortar` não divide páginas deitadas ao meio. Em outros sistemas, instale o [OCRmyPDF](https://ocrmypdf.readthedocs.io) (para PDF) ou o `tesseract` (para fotos avulsas) com o idioma português. Para PDFs grandes, use `--de` e `--ate` para ler só o trecho que interessa.

Achou? Abra a imagem da página. A leitura automática troca letra e data.
