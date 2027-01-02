# Espírito Santo

Quem testou e quando: [maissaber-dev](https://github.com/maissaber-dev), em 29/12/2026. Guia curto: por enquanto, os donos de terra de 1920, o registro civil no FamilySearch, os cartórios de três lugares do norte e o catálogo dos livros de cartório do Arquivo Público.

## Pela internet

| Fonte | O que tem e que anos cobre | Como usar | Controle |
|---|---|---|---|
| [Recenseamento de 1920, donos de terra](https://ape.es.gov.br/recenseamento), no Arquivo Público do Espírito Santo | Nome do dono e da propriedade ou do lugar, no dia 01/09/1920. **São 31 PDFs, um por município**, cobrindo o estado inteiro: 20.941 propriedades nos 31 municípios de então | Grátis, sem login. **Os PDFs já trazem camada de texto**: não precisa de OCR. Veja o passo a passo abaixo | em 01/01/2027, texto tirado de oito PDFs com `pdftotext`, sem OCR; a leitura conferida com 71 sobrenomes italianos |
| [Projeto Imigrantes](https://imigrantes.es.gov.br/) | Famílias de imigrantes | Veja o [passo a passo](../metodos/11-imigrantes.md#espírito-santo-a-ficha-diz-a-comuna-e-o-zero-pode-ser-falso) | está no guia de imigrantes |
| FamilySearch, coleção "Brazil, Espirito Santo, Civil Registration, 1850-2020" | Registros de cartório com busca por nome. O site dizia ter mais de 5,2 milhões | Pede login. Na [busca de registros](https://www.familysearch.org/pt/search/record/results), ponha o nome e o lugar "Espírito Santo, Brasil", e confira o nome da coleção no resultado | em 29/12/2026 a busca pelo estado trouxe registros; uma busca de casamento de 1959 a 1964 deu zero. Dica de [armand1m](https://github.com/armand1m). |
| [Catálogo de Registros Civis do Arquivo Público](https://ape.es.gov.br/media/PDF/Acervo/Fundos_Publicos/catalogo_registros-civis.pdf), na página de [fundos públicos](https://ape.es.gov.br/fundos-documentais-publicos) | Lista das caixas de nascimento, casamento e óbito guardadas lá, por cidade e distrito. Nas três cidades testadas, os anos vão de 1929 a 1975, com buracos | Grátis, sem login. PDF de 22 páginas com texto pesquisável. Lista livros, não pessoas: veja o [passo a passo](#livro-de-cartório-com-cadeado-ache-a-caixa-e-peça-ao-arquivo-público) | em 31/12/2026 busquei São Mateus, Linhares e Colatina; numa caixa de São Mateus, cidade, anos e número batem com o FamilySearch. Dica de [armand1m](https://github.com/armand1m). |
| [Endereços dos cartórios](https://www.tjes.jus.br/corregedoria/relacao-dos-servicos-notariais-e-registrais/), lista da Corregedoria do Tribunal de Justiça | Os cartórios de hoje, por comarca: o que cada um faz, endereço, telefone e e-mail. Versão de 16/01/2026 | Grátis, sem login. PDF com texto pesquisável. Veja o [passo a passo](#contatos-dos-cartórios-do-espírito-santo) | lido em 01/01/2027: 60 comarcas, e a busca por palavra funciona no PDF |
| [Biblioteca do Arquivo Público](https://ape.es.gov.br/acervo-biblioteca-maria-stella-de-novaes), catálogo em PDF, e a [biblioteca digital](https://biblioteca.ape.es.gov.br/) | Livros sobre famílias, lugares e a imigração do século 19 em diante, que não aparecem na busca de registro civil. Na digital há obras para ler na tela | Grátis, sem código. Procure o sobrenome no PDF, na parte dos livros, e depois o nome do córrego, do bairro ou do distrito. Repita na digital. Livro só em papel se lê na sala, em Vitória: escreva antes para `faleconosco@ape.es.gov.br`. Exemplo inventado: "Curió" dá zero, e o nome do córrego onde a família morou traz um livro sobre o lugar | testado em 31/12/2026: um sobrenome trouxe vários livros no PDF e zero na digital. *Engana:* ao copiar o texto do PDF, autor e título podem sair desalinhados. Dica de [pedropuppim](https://github.com/pedropuppim), na issue [1124](https://github.com/jotage0410/genealogia-brasil/issues/1124) |
| [Dicionário Histórico Fotográfico Capixaba](https://dicionariofotograficocapixaba.blogspot.com/), blog | Fotógrafos do estado, dos séculos 19 e 20. Serve se um antepassado foi retratista | Grátis. Procure o sobrenome na busca do blog | testado em 31/12/2026: uma página trazia nascimento, morte e casamento. *Engana:* usa também depoimento de família; confira as datas em documento |

## Donos de terra de 1920: passo a passo
Serve para saber em que lugar a família tinha terra e para achar possíveis irmãos, vizinhos na lista.

**São 31 arquivos, não um.** A página [Recenseamento 1920](https://ape.es.gov.br/recenseamento) lista um PDF por município, de Afonso Cláudio a Vitória. O endereço segue o padrão `https://ape.es.gov.br/media/PDF/Recenseamento/Recenseamento_1920_NOME.pdf`, com `NOME` sem acento e com underline: `Sao_Pedro_Itabapoana`, `Cach_Itapemirim`, `Sao_Jose_Calcado`, `Ponte_Itabapoana`, `Afonso_Claudio`, `Victoria`.

1. Baixe os PDFs dos municípios que interessam.
2. Tire o texto, em qualquer sistema: `pdftotext ARQUIVO.pdf saida.txt`. **Não precisa de OCR**: os arquivos já têm camada de texto. (Se o seu leitor de PDF faz Ctrl+F, também serve.)
3. Procure o sobrenome com várias grafias: letra dobrada, letra simples, final trocado.
4. **Teste o zero antes de acreditar nele.** Procure no mesmo texto dois ou três sobrenomes da mesma origem que você sabe que existiam na região. Se eles aparecem, a leitura está funcionando.
5. Abra a página na imagem e confira o nome e o lugar. O sinal » quer dizer "o mesmo lugar da linha de cima".
6. Compare os prenomes com os filhos da ficha do Projeto Imigrantes.

Exemplo inventado: a ficha do imigrante traz Pietro Curiolli, com os filhos Carlo e Dante. Na lista de 1920, procure também "Curioli". Se os três nomes aparecem no mesmo município, é uma boa pista de que a família ficou ali. Deu zero nos três? Antes de concluir, procure no mesmo arquivo `Bini`, `Rigoni` e `Sabatini`: se esses aparecem, a leitura funciona, e o zero pesa mais. Ainda não prova: a máquina pode ter errado justo aquele nome.

Testado em 01/01/2027 em oito municípios (São Pedro do Itabapoana, Cachoeiro do Itapemirim, Itapemirim, Ponte do Itabapoana, São José do Calçado, São João de Muqui, Alegre e Rio Novo). O de São Pedro do Itabapoana tem 726 propriedades e 594 nomes legíveis; o de Cachoeiro, 1.476 propriedades. No teste da leitura vieram 71 sobrenomes italianos, entre eles Capisconi, Bini, Rigoni, Bernardi, Sabatini, Capettini, Mascini, Pelicioni e Macini.

## Norte do estado: cartórios de Mantenópolis, Barra de São Francisco e Cotaxé
Serve para achar os pais, e às vezes os avós, de quem casou ou morreu na divisa com Minas. Os livros de nascimento têm muitos registros tardios de adultos, com pais, avós e estado de origem. Estão no FamilySearch, com conta grátis.

**São livros de 1937 a 1967, e citam gente viva.** Quem nasceu há menos de 110 anos e não tem óbito conta como vivo: não se pesquisa nem se copia. Use para óbitos e para adultos registrados tarde.

| Lugar | Filme | O que é | Anos | Imagens |
|---|---|---|---|---|
| Mantenópolis | 106323606 | óbitos, em 4 itens | fevereiro de 1959 a janeiro de 1967 | 706 |
| Mantenópolis | 106323491 | nascimentos | 1954 a 1958 | 39 |
| Mantenópolis | 106324400 | nascimentos e casamentos, fora de ordem | 1954 a 1966 | 15 |
| Barra de São Francisco | 106236892 | casamentos e óbitos | 1937 a 1948 | 707 |
| Barra de São Francisco | 106236907 | óbitos | 1946 a 1949, com o filme seguinte | 707 |
| Barra de São Francisco | 106236908 | óbitos | 1946 a 1949, com o filme anterior | 321 |
| Barra de São Francisco | 106323459 | casamentos e óbitos | casamentos de 1948 a 1950, óbitos de 1949 a 1956 | 401 |
| Barra de São Francisco | 106217408 | casamentos e óbitos | 1950 a 1953 | 361 |
| Barra de São Francisco | 106236879 | óbitos | 1953 a 1961 | 198 no item listado |
| Barra de São Francisco, distrito de Paulista | 106185288 | nascimentos | 1950 a 1955 | 74 |
| Cotaxé (escolha Ecoporanga) | 106236882 | nascimentos, em 5 itens | fevereiro de 1953 a dezembro de 1956 | 117 listadas, de 201 no rolo |

1. Em [Imagens](https://www.familysearch.org/pt/records/images/), digite a cidade e clique na sugestão da lista.
2. Para buscar por dentro do livro, use o texto completo só com o número do filme: `https://www.familysearch.org/pt/search/full-text/results?q.text=Jatobá&q.groupName=106236892`. Troque o sobrenome e o número.
3. Abra a imagem e leia. Os casamentos trazem os pais dos noivos.

Exemplo inventado: Bento Jatobá morreu em Mantenópolis em 1961. No filme 106323606, o óbito dele diz os pais e de que cidade de Minas ele veio.

*Engana:*
- **O lugar mudou de dono.** Mantenópolis só virou [distrito em 1948](https://cidades.ibge.gov.br/brasil/es/mantenopolis/historico): antes, procure em Barra de São Francisco. Barra de São Francisco é [distrito desde 1935 e município desde 1943](https://cidades.ibge.gov.br/brasil/es/barra-de-sao-francisco/historico): antes, procure em São Mateus.
- Cotaxé aparece sob duas cidades. Parte do filme 106236879, catalogado em Barra de São Francisco, foi assinada em Cotaxé.
- A leitura automática erra muito nome, e há páginas com cadeado: [o zero vale só para as abertas](../metodos/03-familysearch-buscar.md#livro-que-parece-aberto).

Testado em 31/12/2026: as três listas apareceram. "Maria", buscada dentro de sete dos filmes, trouxe resultado em todos, de 13 a 504. Nem todas as imagens foram abertas. Dica de [beniciot](https://github.com/beniciot), na issue [1255](https://github.com/jotage0410/genealogia-brasil/issues/1255).

## Livro de cartório com cadeado: ache a caixa e peça ao Arquivo Público
Serve quando o FamilySearch mostra que o livro existe, mas a imagem está restrita, ou para saber se o livro está no Arquivo antes de escrever.

1. No FamilySearch, abra o livro e veja o campo **Volume**. Ele pode trazer o fundo e a caixa, como `Fundo RC.SMAT.38 - Caixa 863`.
2. Abra o [catálogo](https://ape.es.gov.br/media/PDF/Acervo/Fundos_Publicos/catalogo_registros-civis.pdf) e busque a cidade. Procure também o distrito e a cidade da qual ele fazia parte.
3. Anote o código de referência, a caixa e os anos.
4. Peça pelo [Fale Conosco](https://ape.es.gov.br/fale-conosco) ou por `faleconosco@ape.es.gov.br`. Diga nome, data aproximada, código e caixa. Pergunte o preço antes de qualquer cópia.

O site diz que responde às mensagens em cinco dias úteis e que avalia cada pedido pelas regras de proteção de dados. Na [tabela de 2026](https://ape.es.gov.br/Media/PDF/Servi%C3%A7os/TABELA_DE_PRAZOS_E_VALORES_DOS_SERVI%C3%87OS_REALIZADOS_PELO_ARQUIVO_P%C3%9ABLICO_DO_ESTADO_DO_ESP%C3%8DRITO_SANTO_2026-1.pdf), lida em 31/12/2026, a imagem digital de documento de texto custa R$ 2,72 e a transcrição de inteiro teor, R$ 59,23.

Exemplo inventado: Bento Jatobá casou em São Mateus por volta de 1958. O catálogo traz "CASAMENTOS - São Mateus 1953 - 1963", código `BR ESAPEES RC.SMAT.38`, caixa 863. É isso que vai no pedido.

Não testado: a resposta do Arquivo ao pedido.

## Contatos dos cartórios do Espírito Santo
Serve para saber a quem escrever antes de pedir uma busca ou uma certidão, quando a cidade tem mais de um cartório.

1. Abra a [relação da Corregedoria](https://www.tjes.jus.br/corregedoria/relacao-dos-servicos-notariais-e-registrais/) e clique em **Endereços – Serviços Notariais e Registrais**. É um PDF.
2. Procure com Ctrl+F por `Comarca de` e o nome da cidade.
3. Em cada cartório, leia a linha **Atribuições**. Nascimento, casamento e óbito ficam onde está escrito "Registro Civil das Pessoas Naturais".
4. Veja no nome se ele é da sede, de uma zona ou de um distrito, e copie o telefone e o e-mail.

Exemplo inventado: a família só sabe que Bento Jatobá morreu em Vila Velha. A lista mostra cinco cartórios de registro civil ali: sede, Ibes, Argolas, Barra do Jucu e São Torquato. Sem o bairro, a pergunta vai para os cinco.

*Engana:*
- A lista é por **comarca**, que pode juntar municípios. O cartório de Sooretama está em "Comarca de Linhares". Não achou a cidade? Procure o nome dela no PDF inteiro.
- **O e-mail pode estar desatualizado, mesmo sem voltar com erro.** Leia a resposta automática: um dos cartórios só avisou, por ela, que pedidos de busca e certidão vão para outro endereço. Só mande de novo se o endereço indicado for do mesmo cartório, e com o seu sim.
- Mostra só o contato de hoje. Não diz desde que ano há livros, nem quem ficou com os de cartório fechado: para isso, veja a [Justiça Aberta](nacional.md#justiça-aberta-para-onde-foi-o-livro-do-cartório-que-fechou).

Testado em 01/01/2027, na versão de 16/01/2026: a busca por palavra funciona no PDF, e os contatos de quatro comarcas estavam lá. Escrevemos para cartórios de várias comarcas da lista. No mesmo dia, nenhum e-mail voltou com erro, e uma resposta automática mandou os pedidos para outro endereço. Ainda não havia resposta de gente.

## Cuidados daqui
- **Só aparece quem era dono de terra.** Empregado, meeiro e gente da cidade ficam de fora. A lista não traz pais nem idade: nome igual é pista, não prova.
- **A leitura automática separa as colunas.** O nome sai longe do lugar. Junte os dois só olhando a imagem.
- **A camada de texto é OCR antigo.** Ela erra nas maiúsculas do cabeçalho ("REOENSEAMENTO", "ESTA 1)0 DO ESPII~ITO SANTO") e sai bem melhor nos nomes próprios. Ainda assim, teste o zero como no passo 4.
- **Dois nomes de arquivo enganam.** `Recenseamento_1920_Espirito_Santo.pdf` e `Recenseamento_1920_Esp_Santo_Rio_Pardo.pdf` são municípios que existiam em 1920, não o estado inteiro. E `Itapemirim` e `Cach_Itapemirim` são dois municípios diferentes.

- **Do fim dos anos 1950 em diante, o zero no FamilySearch vale pouco.** O nome da coleção vai até 2020, mas isso não quer dizer que todo ano está no índice. Numa busca de casamento de 1959 a 1964 não veio nada. Exemplo inventado: Bento Jatobá casou em 1961 e não aparece. Antes de concluir que casou em outro estado, pergunte ao cartório da cidade. Testado com um casal só, em 29/12/2026.
- **O catálogo do Arquivo Público não tem nome de pessoa.** Buscar um parente ali, ou no [AtoM do Arquivo](http://atom.ape.es.gov.br), e não achar não quer dizer nada: os livros de cartório não estão descritos por nome.
- **No texto copiado do catálogo, algumas linhas se soltam do número da caixa.** Confira na página do PDF antes de anotar.

## Falta escrever
- Os outros municípios, os livros de igreja e os cartórios. É do Espírito Santo? Uma linha já ajuda.

---
Não ponha nome de família, código de ficha nem imagem de documento.
