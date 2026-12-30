# Espírito Santo

Quem testou e quando: [maissaber-dev](https://github.com/maissaber-dev), em 29/12/2026. Guia curto: por enquanto, os donos de terra de 1920 em Cachoeiro do Itapemirim e o registro civil no FamilySearch.

## Pela internet

| Fonte | O que tem e que anos cobre | Como usar | Controle |
|---|---|---|---|
| [Recenseamento de 1920, donos de terra de Cachoeiro do Itapemirim](https://ape.es.gov.br/Media/PDF/Recenseamento/Recenseamento_1920_Cach_Itapemirim.pdf), no Arquivo Público do Espírito Santo | Nome do dono e da propriedade ou do lugar, no dia 01/09/1920. PDF de 39 páginas | Grátis, sem login. O PDF é só imagem: veja o passo a passo abaixo | leitura automática das 39 páginas em 29/12/2026; quatro linhas conferidas na imagem: três nomes certos e um com uma letra a menos |
| [Projeto Imigrantes](https://imigrantes.es.gov.br/) | Famílias de imigrantes | Veja o [passo a passo](../metodos/11-imigrantes.md#espírito-santo-a-ficha-diz-a-comuna-e-o-zero-pode-ser-falso) | está no guia de imigrantes |
| FamilySearch, coleção "Brazil, Espirito Santo, Civil Registration, 1850-2020" | Registros de cartório com busca por nome. O site dizia ter mais de 5,2 milhões | Pede login. Na [busca de registros](https://www.familysearch.org/pt/search/record/results), ponha o nome e o lugar "Espírito Santo, Brasil", e confira o nome da coleção no resultado | em 29/12/2026 a busca pelo estado trouxe registros; uma busca de casamento de 1959 a 1964 deu zero. Dica de [armand1m](https://github.com/armand1m). |

## Donos de terra de 1920: passo a passo
Serve para saber em que lugar a família tinha terra e para achar possíveis irmãos, vizinhos na lista.

1. Baixe o PDF.
2. No Mac, tire o texto: `python3 ferramentas/pdf_texto.py ARQUIVO.pdf saida.txt --ocr --sem-cortar`.
3. Procure o sobrenome com várias grafias: letra dobrada, letra simples, final trocado.
4. Abra a página na imagem e confira o nome e o lugar. O sinal » quer dizer "o mesmo lugar da linha de cima".
5. Compare os prenomes com os filhos da ficha do Projeto Imigrantes.

Exemplo inventado: a ficha do imigrante traz Pietro Curiolli, com os filhos Carlo e Dante. Na lista de 1920, procure também "Curioli". Se os três nomes aparecem no mesmo município, é uma boa pista de que a família ficou ali.

## Cuidados daqui
- **Só aparece quem era dono de terra.** Empregado, meeiro e gente da cidade ficam de fora. A lista não traz pais nem idade: nome igual é pista, não prova.
- **A leitura automática separa as colunas.** O nome sai longe do lugar. Junte os dois só olhando a imagem.

- **Do fim dos anos 1950 em diante, o zero no FamilySearch vale pouco.** O nome da coleção vai até 2020, mas isso não quer dizer que todo ano está no índice. Numa busca de casamento de 1959 a 1964 não veio nada. Exemplo inventado: Bento Jatobá casou em 1961 e não aparece. Antes de concluir que casou em outro estado, pergunte ao cartório da cidade. Testado com um casal só, em 29/12/2026.

## Falta escrever
- Os outros municípios, os livros de igreja e os cartórios. É do Espírito Santo? Uma linha já ajuda.

---
Não ponha nome de família, código de ficha nem imagem de documento.
