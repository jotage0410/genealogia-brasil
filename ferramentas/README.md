# Ferramentas

Python 3.9 ou mais novo, sem instalar nada (a única exceção está marcada na tabela). No Windows, troque `python3` por `py`. O Claude roda sozinho quando precisa.

**Windows, se não houver Python ainda.** O `python` que já vem no menu Iniciar costuma ser só um atalho para a Microsoft Store, e não roda nada. Instale de verdade com `winget install --id Python.Python.3.13 --source winget --scope user`. O `--source winget` não é enfeite: em alguns computadores a loja da Microsoft falha com `0x8a15005e: O certificado do servidor não correspondeu a nenhum dos valores esperados`, por causa de antivírus ou proxy, e o comando morre antes de instalar. Com `--source winget` ele passa. O `--scope user` instala sem pedir administrador. Testado em 31/12/2026, num Windows 11 Home. Dica de [ferrazrafael2003-art](https://github.com/ferrazrafael2003-art).

| Script | Para quê |
|---|---|
| `grafias.py` | Lista as grafias antigas de um sobrenome, buscas com curinga e a expressão para achar todas. Com `--mal-lido`, o que a **máquina pode ter lido errado**: Curió vira "Cuno", Sabiá vira "Labia" |
| `caminhos.py` | Procura nos guias com as suas palavras: "morte sem data" acha o que está escrito como "óbito". Mostra o caminho, o arquivo e a linha. Serve também para ver se uma ideia nova já está aqui |
| `pdf_texto.py` | Tira o texto de um PDF (todo ou com `--de`/`--ate`) ou de uma foto avulsa. Com `--ocr`, lê PDF que é foto (e `--sem-cortar` evita partir páginas largas ao meio) |
| `abreviaturas.py` | Escreve por extenso as abreviaturas do escrivão: "M.el f.o leg.mo" vira "M[anu]el f[ilh]o leg[íti]mo", com o completado entre colchetes |
| `desinclinar.html` | Põe em pé a letra muito inclinada. Abra no navegador, escolha a foto e mexa até dar para ler. Salva uma cópia, sem internet |
| `tinta_que_atravessa.py` | Separa a tinta da página da tinta que atravessou do outro lado da folha, usando a foto vizinha. **Único que precisa de dois pacotes**, `opencv-python-headless` e `numpy`; o começo do arquivo diz como rodar |
| `nomes.py` | A lista de nomes da família: monta, anota formas novas e diz **quem dela aparece** em um papel, livro ou índice |
| `circulo.py` | **Quem anda em volta da família**: padrinho, testemunha e vizinho que se repetem nos papéis, mesmo com outra grafia ou só na transcrição, e ainda não têm lugar na árvore. Costumam ser tios e cunhados |
| `arquivos.py` | Dá nome e pasta aos papéis, faz o índice, acha repetidos e mostra os papéis de cada pessoa |
| `perguntas.py` | A mensagem pronta para o parente mais velho, com as perguntas que mais ajudam a sua árvore agora. Não entrega a resposta e não envia nada |
| `copia.py` | Cópia de segurança de `minha-familia/`, que o git ignora: um `.zip` com data, fora do repositório e conferido na hora |
| `juntar.py` | Junta a pesquisa do primo com a sua: nomes, buscas feitas e papéis que você não tem. Primeiro só mostra, campo por campo; com `--fazer`, junta. O seu nunca é trocado, e nome igual sozinho não junta ninguém |
| `buscas.py` | O diário de buscas: diz se alguém já passou por um livro e até que página |
| `proximo.py` | **E agora?** As poucas coisas que mais destravam a árvore, em ordem: o que já se resolve com os papéis de casa e a busca que decide mais gente, com o motivo, o endereço e o que procurar no mesmo livro. Junta `provas.py`, `faltam.py`, `buscas.py` e `links.py` |
| `provas.py` | Em que papel está escrito cada passo de filho para pai ou mãe, com as cópias contadas uma vez só: o que já pode subir de nível, o que falta conferir e **quanto vale o caminho até um antepassado** |
| `linha.py` | A **linha direta** até um antepassado, para quem vai juntar certidão: que papel há de cada pessoa, onde falta gente e onde o nome está escrito de outro jeito. `--tabela` faz a lista para guardar |
| `faltam.py` | Que papel falta de cada pessoa (nascimento, casamento, óbito), o que já foi procurado e **por qual começar** |
| `janela.py` | Em que **anos procurar** o nascimento e a morte de quem não tem data, com todas as pistas da árvore cruzadas |
| `mudancas.py` | Entre que anos cada um **mudou de cidade ou chegou ao Brasil**, pelo último papel de lá e pelo primeiro daqui |
| `descendentes.py` | Todos os descendentes de um antepassado, numerados por geração: a lista para a reunião da família |
| `links.py` | O **endereço pronto** de cada busca, para o papel que falta de cada pessoa: pelo nome, só pelos pais, pelo cônjuge, na folha inteira. `--pagina` faz uma página com um botão por busca. Ainda sem árvore? `--nome` |
| `pedido.py` | O **e-mail pronto** para perguntar ao cartório ou à igreja que registros eles têm, com o que falta na árvore, separado por cidade. Você põe o seu nome e manda |
| `buscar_texto.py` | Procura uma palavra, frase ou expressão em livros e índices já em texto (`.txt`, `.md`, `.tsv`, `.csv`) |
| `naquele_ano.py` | Quem da família estava vivo em um ano, com que idade e onde. Para saber **quem pode estar em uma lista** de eleitores, moradores ou passageiros |
| `lugar.py` | De que município era um lugar em certo ano, com que nome, e onde procurar o papel. Aceita nome antigo e vila de hoje |
| `viagem.py` | Vai à cidade dos avós? O que pedir no cartório e na igreja e o que ver no cemitério, em uma folha |
| `datas.py` | Lê a data escrita por extenso, com grafia de época ("dezaseis de 8bro de mil oitocentos e secenta"), e o que depende do dia do papel ("a cinco do corrente"). Confere o ano pelo dia da semana, acha o nascimento pela idade, dá o dia das festas da igreja e converte data francesa, japonesa e russa |
| `medidas.py` | Alqueire, légua, braça e contos de réis em medida de hoje, conforme o estado. Soma os bens da lista e confere o total |
| `indice_apeb.py` | Junta em uma linha cada processo do índice de inventários da Bahia. Base para outros arquivos |
| `familias.py` | Junta os batismos de uma tabela por casal, mesmo com grafia diferente, e avisa quando devem ser dois casais de nome igual |
| `matricula.py` | Lê os 32 números da certidão, diz livro, folha e termo, confere os dois dígitos verificadores e dá o endereço da ficha do cartório no CNJ |
| `partilha.py` | Pelo total do inventário e pela parte de um filho, diz **quantos herdeiros havia** e se falta algum na sua lista |
| `processo.py` | Monta e confere o número novo de um processo antigo |
| `filhos.py` | Os buracos entre os irmãos de cada casal, e em que anos procurar o filho que pode estar faltando |
| `traduz.py` | O nome de batismo em italiano, alemão, polonês, ucraniano, espanhol, francês e latim, e o caminho de volta |
| `orfaos.py` | Quem perdeu o pai ou a mãe antes dos 21 anos: de quem procurar inventário e tutela, em que ano e onde |
| `parentesco.py` | Lê o grau da dispensa de casamento ("terceiro atingente ao segundo") e diz em que geração está o antepassado comum dos noivos |
| `gedcom.py` | Importa arquivo `.ged` para `nomes.csv` e `arvore/dados/`, e exporta a árvore para GEDCOM 5.5.1 (com `--sem-vivos`). `verificar` relê o arquivo exportado e acusa restos de gente viva em notas, fontes e outros textos |
| `sobrenomes.py` | Os sobrenomes da árvore, com as grafias já vistas, e **quem é o mais antigo de cada um**: é onde a busca continua |
| `mapa_kml.py` | Leva os lugares da família para o Google Earth ou o My Maps, em um arquivo `.kml`. Com `--sem-nomes`, só a conta |
| `comparar.py` | Põe a sua árvore ao lado de outra (a do primo, a do MyHeritage): quem é a mesma pessoa, o que só a outra tem e onde as duas discordam |
| `mesma.py` | É a mesma pessoa? Põe dois registros lado a lado e diz o que bate, o que pesa contra e que papel resolve. Compara duas pessoas da árvore, uma da árvore com um papel que você achou, ou dois papéis. Sem nome nenhum, lista quem tem nome repetido na árvore. Nunca junta ninguém |
| `auditar.py` | Confere contas impossíveis, datas divergentes (régua de 5 anos), implexos e passos fracos na árvore. Lembra também os papéis antigos lidos na foto que ficaram sem a foto |
| `geracoes.py` | Quanto da árvore já se sabe, geração por geração, e **em quem cada linha para** |
| `lancar.py` | O que a pesquisa já achou e **ainda não foi para o FamilySearch**: quem tem novidade, o que entra e com que certeza. `ficha "NOME"` dá o texto de cada campo, `pagina` faz disso uma página com botão de copiar, e `feito` anota no diário o que entrou. Dado que mudou depois volta para a fila. Nada é enviado sozinho |
| `verificar.py` | **A peneira antes do FamilySearch.** Quem está firme para ajudar também outras famílias, e quem ainda não pode ir, com o motivo. Pede uma segunda leitura da imagem às cegas e confere se bateu. Não envia nada |
| [`arvore/`](arvore/README.md) | Monta a página da árvore em HTML, com suporte a implexo (`mesmo_que`) e impressão em PDF |
| `aniversarios.py` | As datas da família nos próximos dias (nascimento, casamento, morte) e quantos anos fazem. `--agenda` grava um arquivo para o Google, o iPhone ou o Outlook |
| `novidades.py` | Diz o que você descobriu e ainda não está aqui, e se escapou nome da sua família no texto que vai mandar |
| `conversa.py` | Acha as lembranças da família na conversa exportada do WhatsApp, com os áudios e as fotos que vieram logo depois. Só grava a lista que você já viu. Se é o Claude que roda, as mensagens mostradas entram na conversa com ele |
| `quem_e.py` | As fotos sem nome de `fotos/` viram uma página: a avó toca no rosto, diz quem é, e a resposta volta para a sua pasta. Mostra quais fotos entraram, para tirar as de gente viva antes de mandar. Não funciona no iPhone |
| `confere.py` | Procura dado pessoal, link ou âncora quebrada e roteiro sem descrição antes de publicar aqui |
| `planilha.py` | Começa a árvore por uma planilha do Excel ou `.csv`, uma linha por pessoa. Também cria o modelo em branco |
| `verificar_links.py` | Confere se os links externos em `fontes/` e `metodos/` ainda abrem, separando erro real de bloqueio a robôs |
| `livro.py` | Faz da árvore um livro em A4 para imprimir ou salvar em PDF: capa, gerações, histórias, papéis e índice de nomes. Ficou pesado para mandar? `--fotos-max 1100` põe fotos menores |

## Um livro em PDF, do começo ao fim

```bash
python3 ferramentas/pdf_texto.py minha-familia/livros/livro.pdf minha-familia/livros/livro.txt
```

```bash
python3 ferramentas/nomes.py texto minha-familia/livros/livro.txt
```

Passa a família inteira pelo livro, com grafias e abreviações antigas, não só o ramo que levou até ele. Um livro de 200 páginas leva poucos segundos. Índice em tabela (`.tsv` ou `.csv`) é lido linha por linha.

Se o texto é de assentos de batismo, casamento ou óbito, este separa **quem é quem** em cada um (pais, avós, padrinhos, noivos) e diz o que não achou:

```bash
python3 ferramentas/assento.py minha-familia/livros/livro.txt --csv minha-familia/livros/livro.csv
```

Para uma palavra ou frase:

```bash
python3 ferramentas/buscar_texto.py minha-familia/livros/livro.txt "Vila do Ipê" --grafias
```

O `--ocr` usa o leitor do próprio Mac (precisa das ferramentas de desenvolvedor da Apple). Com `--rapido` sai em segundos, mas erra mais; com `--sem-cortar` não divide páginas deitadas ao meio. No Windows 10 e 11, usa o leitor do próprio Windows, também sem instalar nada: se os acentos saírem errados, adicione Português (Brasil) em Configurações, Hora e idioma, Idioma. No Linux, instale o [OCRmyPDF](https://ocrmypdf.readthedocs.io) (para PDF) ou o `tesseract` (para fotos avulsas) com o idioma português. Para PDFs grandes, use `--de` e `--ate` para ler só o trecho que interessa.

**No Windows, PDF que já tem texto pede um programa a mais.** Para PDF que já tem texto, o `pdf_texto.py` chama o `pdftotext`, do pacote poppler. No Linux e no Mac ele se instala com um comando; **no Windows não vem nada**, e a saída sugerida é baixar um zip solto, descompactar e mexer no PATH na mão. Enquanto isso não muda no script, o caminho curto é a biblioteca `pypdf`:

```bash
py -m pip install pypdf
```

Depois, o Claude lê o PDF com ela. Funciona em qualquer sistema, sem programa de fora, e dá conta de volume grande: testado em 31/12/2026 com um diário oficial de 1955, de 961 páginas e 109 MB. Ela só lê PDF que **já tem texto**; PDF que é foto pura continua precisando do `--ocr`. Dica de [ferrazrafael2003-art](https://github.com/ferrazrafael2003-art).

Achou? Abra a imagem da página. A leitura automática troca letra e data.

## Já usa o Gramps? Leve a árvore para cá

O [Gramps](https://gramps-project.org) é um programa grátis de genealogia, que guarda a árvore no seu computador. Quem já o usa não precisa digitar tudo de novo: o arquivo GEDCOM dele entra no `gedcom.py`.

1. No Gramps, faça antes uma cópia de segurança da árvore.
2. Exporte a árvore no formato GEDCOM, pelo menu do programa. Ou, com o Gramps fechado, pelo terminal:

```sh
gramps -O "NOME DA ÁRVORE" -e familia.ged
```

3. Veja o que veio, sem gravar nada:

```sh
python3 ferramentas/gedcom.py ver familia.ged
```

4. Importe. Troque `@I0001@` pelo código da pessoa em quem a árvore começa, que o comando anterior mostra:

```sh
python3 ferramentas/gedcom.py importar familia.ged --para-nomes minha-familia/nomes.csv --para-arvore minha-familia/arvore/dados --raiz @I0001@
```

5. Compare a contagem de pessoas com a do Gramps.

Exemplo inventado: a árvore de Bento Jatobá, Rita Curió e do filho Simão saiu do Gramps com três pessoas, e as três entraram em `nomes.csv`, com pais, cônjuge e lugares.

*Engana* a data aproximada. "Depois de 1940" entrou em `nomes.csv` como 1940, e "entre 1874 e 1876", como 1876: o problema está na [issue 1359](https://github.com/jotage0410/genealogia-brasil/issues/1359). Confira essas datas no Gramps, que continua sendo o original. Fotos e documentos não vão no `.ged`. O `.ged` tem os dados de todo mundo, também dos vivos: guarde em `minha-familia/` e não mande a ninguém.

Testado em 01/01/2027 com o Gramps 6.0.8, no Windows, e uma família inventada de três pessoas: a exportação e a importação foram pelo terminal. O caminho de volta, do kit para o Gramps, não foi testado. Dica de [julioy1](https://github.com/julioy1).

### O mapa do Gramps está vazio? Faltam as coordenadas

O Gramps não descobre onde fica um lugar pelo nome. A vista **Geografia** só desenha o ponto de um lugar que tem **latitude** e **longitude** preenchidas. Lugar escrito e ligado ao evento não basta.

1. No [OpenStreetMap](https://www.openstreetmap.org), procure a cidade, só pelo nome e o estado.
2. Copie os dois números do ponto da cidade.
3. No Gramps, abra **Lugares**, dê dois cliques no lugar, preencha **Latitude** e **Longitude** e salve.
4. Volte à **Geografia**.

Exemplo inventado: "Vila do Ipê, SP" está em três eventos e não aparece. Depois das coordenadas, o ponto é um só para os três.

*Engana* a busca pelo nome de um município: o resultado pode ser o **meio do território**, a muitos quilômetros da cidade. Escolha o ponto marcado como cidade ou vila. Lugar com nome antigo ou repetido no estado pode cair no lugar errado: sem certeza de qual é, deixe em branco e anote a dúvida numa nota do lugar.

Testado em 02/01/2027 com o Gramps 6.0.8, no Windows: uma árvore com dezenas de lugares e nenhuma coordenada, que foram preenchidas por programa. Os passos à mão e a tela do mapa não foram testados. Dica de [julioy1](https://github.com/julioy1).

## Conferir um GEDCOM antes de mostrar

`exportar ... --sem-vivos` troca o nome de quem está vivo por "Pessoa viva" e tira os dados dele. Antes de mandar o arquivo a alguém, releia o que saiu:

```sh
python3 ferramentas/gedcom.py verificar minha-familia/publica.ged --dados minha-familia/arvore/dados
```

Se o arquivo veio de um `.ged` completo, e não da pasta da árvore, use `--original familia.ged`. Os nomes de quem está vivo saem de lá, pela regra dos 110 anos.

O que ele acusa, com a linha e o registro:
- o nome de quem está vivo em `NOTE`, `TEXT`, `PAGE`, `TITL`, `SOUR` e outros textos, com ou sem acento;
- o nome de quem está vivo citado no nome de outro registro;
- o registro de quem está vivo que ainda traz o nome, ou data, lugar, nota ou fonte;
- o ponteiro para um registro que não está no arquivo.

Ele sai com erro se achou alguma coisa. Sem nada, ainda vale ler as notas: apelido que não está na árvore, e pista como "a neta que é médica", escapam da busca por nome. Primeiro nome que serve para gente viva e falecida vira aviso, para você conferir.

Testado em 30/12/2026 com a árvore de exemplo e com uma árvore inventada: a versão `--sem-vivos` do exemplo passou limpa, e a versão com os nomes acusou os nomes de quem está vivo.
## Um livro só em imagem, sem índice

Abra uma imagem perto do começo e outra perto do fim, leia a data de cada uma e pergunte qual abrir agora:

```bash
python3 ferramentas/pagina.py 12/11/1899 --imagens 312 5=03/02/1895 290=20/07/1903
```

Leia a data da imagem que ele mandou, acrescente no fim e rode de novo. Em geral, três ou quatro imagens bastam. Ele avisa quando as datas voltam para trás: o livro pode estar [fora de ordem](../metodos/01-caminhos.md).
