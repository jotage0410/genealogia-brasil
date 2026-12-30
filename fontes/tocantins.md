# Tocantins

Quem testou e quando: [t1zzo](https://github.com/t1zzo), em 29/12/2026. Guia curto: donos de terra de 1920, batismos de Porto Nacional, um jornal de Pium e papéis que ficaram em Goiás.

O Tocantins só nasceu em [1988](https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm#adctart13). Antes era o norte de Goiás, e muito papel daqui está em Goiânia. Por isso, veja também o [guia de Goiás](goias.md).

## Pela internet

| Fonte | O que tem e que anos cobre | Como usar | Controle |
|---|---|---|---|
| Recenseamento de 1920, donos de terra de Goiás, no [Internet Archive](https://archive.org/details/recenseamento1920go) ou no [IBGE](https://biblioteca.ibge.gov.br/visualizacao/livros/liv16371.pdf) | 3.245 propriedades daqui: nome do dono e do sítio | Grátis, sem login. Vá direto à [página do seu município](#donos-de-terra-de-1920-a-página-de-cada-município) | de 20 nomes de uma página, a busca achou 16 no Internet Archive e 12 no IBGE |
| [*Ecos do Tocantins*](https://hemeroteca.ihgg.org/publicacao.asp?PUB_IDEN=106), jornal de Pium | 101 edições, de 1956 a 1961: aniversários, editais da Justiça, comércio e política da região | Grátis, sem login. [Abra pela data](#o-jornal-de-pium-abra-pela-data), não pela busca | abri três edições e li as notas |
| [Tribunal de Justiça de Goiás](https://atom.tjgo.jus.br) | 5 inventários de Arraias e de Palma (hoje Paranã), de 1855 a 1915. A ficha já resume: viúva, filhos com a idade, bens | Grátis, sem login. Procure pelo nome da vila. A cópia digital se pede ao tribunal | "Arraias" voltou 3 inventários, e "Palma", 3. Um é o mesmo |
| [Dissertação de Atilio Lúcio Malta](https://repositorio.bc.ufg.br/tede/bitstreams/195827e4-7622-4ba5-a5cd-7a98213252e5/download), da UFG, de 2025 | Lista de 37 pessoas escravizadas de Porto Imperial (hoje Porto Nacional): nome, cor, idade, estado civil, filiação e profissão | Grátis. A lista está nas páginas 51 e 52, e as famílias, nas páginas 61 e 62 | li a lista e contei os nomes |
| FamilySearch | Livros de cartório e de igreja | Conta grátis | falta testar |

## Donos de terra de 1920: a página de cada município
No Internet Archive, ponha o número da página no fim do endereço: `https://archive.org/details/recenseamento1920go/page/19` abre a página 19. No PDF do IBGE, tire 1 desse número.

| Município em 1920 | Páginas | Propriedades |
|---|---|---|
| Arraias ("Arrayas") | 19 a 24 | 271 |
| Tocantinópolis ("Bôa Vista do Tocantins") | 30 a 41 | 611 |
| Conceição do Tocantins ("Conceição") | 83 a 87 | 219 |
| Araguacema ("Couto Magalhães") | 98 a 101 | 132 |
| Natividade | 171 a 175 | 231 |
| Paranã ("Palma") | 175 a 180 | 266 |
| Pedro Afonso ("Pedro Affonso") | 189 a 198 | 553 |
| Peixe | 199 a 201 | 136 |
| Porto Nacional | 206 a 208 | 121 |
| Dianópolis ("São José do Duro") | 274 a 280 | 313 |
| Taguatinga | 288 a 295 | 392 |

**A sua cidade não está aí?** Ela era parte de outra. Gurupi e a área de Palmas, por exemplo, estão em Porto Nacional, e Araguaína, em Tocantinópolis. O `ferramentas/lugar.py` responde: `python3 ferramentas/lugar.py "Gurupi, TO" --ano 1920`. Só com Conceição ele se engana: diz que era parte de Dianópolis, mas em 1920 ela era município e tem lista própria.

Exemplo inventado: a família de Rita Curió diz que veio "da Palma". Abra a página 175 e leia até a 180, procurando Curió. Achou o sítio? O nome dele ajuda a separar dois Curiós.

*Engana* porque o livro só tem o dono, sem idade nem pais. Quem morava na terra dos outros não aparece.

## O jornal de Pium: abra pela data
Serve para data de aniversário, casamento, viagem e processo na Justiça, em Pium, Porto Nacional, Cristalândia, Gurupi, Miracema e Araguacema.

1. Abra o [*Ecos do Tocantins*](https://hemeroteca.ihgg.org/publicacao.asp?PUB_IDEN=106), escolha o ano e clique em um dia do calendário.
2. Clique em "Abrir / Baixar PDF".
3. Procure o sobrenome com Ctrl+F. Depois folheie: são poucas páginas, e os aniversários ficam numa coluna só deles.

Exemplo inventado: Bento Jatobá fazia anos em 12 de agosto. Abra as edições do começo de agosto, de cada ano, e leia a lista "Aniversariam".

*Engana* porque a busca do site quase não enxerga este jornal. "Pium" está no cabeçalho, e a busca só trouxe 4 das 101 edições. A de 10/08/1957 traz "Araguacema" duas vezes e não veio na busca por essa palavra. Muita gente citada ali pode estar viva: use só com a sua família.

## Arraias, Campos Belos, Paranã e Aurora: onde o papel ficou em cada ano
O papel fica no município da época. Quem procura pelo nome de hoje recebe um zero falso. Antes de 1988, ponha Goiás no estado. As datas são das fichas do IBGE, lidas em 29/12/2026; os livros ainda não foram abertos.

| Lugar | Onde procurar |
|---|---|
| Cana Brava e Novo Alegre | Em [Arraias](https://biblioteca.ibge.gov.br/biblioteca-catalogo.html?id=33840&view=detalhes): só viraram distrito em 1965, e Novo Alegre é município desde 1991 |
| [Campos Belos](https://biblioteca.ibge.gov.br/biblioteca-catalogo.html?id=33449&view=detalhes), que ficou em Goiás | Até 1906, Arraias; de 1906 a 1936, Chapéu; de 1936 a 1947, Arraias; de 1947 a 1953, Chapéu, depois Monte Alegre de Goiás; de 1954 em diante, Campos Belos |
| [Paranã](https://biblioteca.ibge.gov.br/biblioteca-catalogo.html?id=33902&view=detalhes) | São João da Palma desde 1814, Palma desde 1857, e Paranã só em 31/12/1943 |
| [Aurora do Tocantins](https://biblioteca.ibge.gov.br/biblioteca-catalogo.html?id=33842&view=detalhes) | Antes de 1855, São Domingos e Arraias. De 1855 a 1963, [Taguatinga](https://biblioteca.ibge.gov.br/biblioteca-catalogo.html?id=33929&view=detalhes), menos de 1863 a 1868, que é Arraias. O distrito se chamou Bonfim da Aurora, Aurora e, de 1943 a 1963, Manhã. De 1964 a 1989, Aurora do Norte |

Arraias aparece também como **Arrayas** e **Arraial**.

**Igreja.** A paróquia de Campos Belos só existe desde [09/05/1963](https://dioceseportonacional.org.br/cinquentenario-da-paroquia-n-sra-da-conceicao-campos-belos-2/). Antes, padres de Arraias atendiam a capela, então procure nos livros de [Nossa Senhora dos Remédios, em Arraias](https://dioceseportonacional.org.br/paroquia-de-nossa-senhora-dos-remedios/): Praça da Matriz, 23, CEP 77330-000. Veja antes o catálogo do FamilySearch, nos dois lugares. O telefone da página é de 2013 e pode ter mudado.

**Cartório.** O de [Arraias](https://justicaaberta.cnj.jus.br/produtividade-serventia-extrajudicial/129114) foi criado em 1890, e o de [Campos Belos](https://justicaaberta.cnj.jus.br/produtividade-serventia-extrajudicial/026591), em 1950. O contato do dia está nessas fichas do CNJ. O pedido é pago, no cartório ou no [Registro Civil](https://www.registrocivil.org.br).

**Notícia recente.** O blog [Dinomar Miranda](https://dinomarmiranda.com) tem notas de falecimento e festas de Campos Belos e Arraias, de 2013 em diante. A busca é `https://dinomarmiranda.com/?s=NOME`. É pista, e muita gente citada está viva: essa não se pesquisa.

Exemplo inventado: Rita Curió nasceu em Campos Belos em 1940. O nascimento se procura em Arraias, e o batismo também, porque a paróquia de Campos Belos ainda não existia.

*Engana* porque há outras cidades chamadas Palma, Cana Brava e Taguatinga: confira o estado. Quem morreu em hospital de Goiânia ou de Brasília foi registrado lá. Dicas de [flaviohlm](https://github.com/flaviohlm), nas issues [515](https://github.com/jotage0410/genealogia-brasil/issues/515), [516](https://github.com/jotage0410/genealogia-brasil/issues/516), [517](https://github.com/jotage0410/genealogia-brasil/issues/517), [519](https://github.com/jotage0410/genealogia-brasil/issues/519), [523](https://github.com/jotage0410/genealogia-brasil/issues/523), [526](https://github.com/jotage0410/genealogia-brasil/issues/526), [527](https://github.com/jotage0410/genealogia-brasil/issues/527) e [528](https://github.com/jotage0410/genealogia-brasil/issues/528).

## Presencial
- **Goiânia, Arquivo Histórico Estadual de Goiás:** tem caixas separadas por município. Só de Tocantinópolis são cinco, de 1837 a 1899, segundo a [tese de Regina Padovan](https://files.cercomp.ufg.br/weby/up/6/o/Tese_Regina_Padovan.pdf) (páginas 214 e 215). Peça a caixa pelo nome de hoje e pelo antigo. Não conferimos endereço nem horário: ligue antes.
- **Palmas, Tribunal de Justiça do Tocantins:** guarda [137 documentos do século 19](https://www.tjmg.jus.br/portal-tjmg/noticias/comitiva-do-tjto-visita-laboratorio-de-conservacao-do-tjmg-8ACC815995CB200F0195D3DBEF8A64E6-00.htm), das comarcas de Paranã e de Porto Nacional. Em março de 2025, o tribunal queria pôr tudo na internet. Não achei essa página: pergunte ao tribunal.
- **Natividade, Cartório Cível do Fórum:** a [tese de Watila Bonfim](https://repositorio.unb.br/bitstream/10482/54016/1/WatilaMislaFernandesBonfim_TESE.pdf), da UnB, achou ali 88 inventários e 30 testamentos de 1797 a 1850, em caixas por ano. Veja primeiro se a tese já cita o seu. Exemplo inventado: o inventário de Bento Jatobá, de 1810, lista a mulher, os filhos e os bens. *Engana:* parte dos papéis se perdeu. Só li a tese, em 29/12/2026, e não testei o pedido. Dica de [flaviohlm](https://github.com/flaviohlm), na issue [518](https://github.com/jotage0410/genealogia-brasil/issues/518).

## Igreja
- **Porto Nacional, Catedral de Nossa Senhora das Mercês:** tem batismos e casamentos desde 1812, de Porto Nacional e de Monte do Carmo. Os livros de óbito se perderam, e parte do resto está ilegível, segundo [Maiara Muniz](https://congressohistoriaeconomica.fflch.usp.br/sites/congressohistoriaeconomica.fflch.usp.br/files/inline-files/%23-X-congresso-2019-anais-eletronicos-Maiara-Muniz.pdf), que leu os livros para a USP. Só de crianças escravizadas, ela contou 187 batismos até 1870. Não está na internet: peça à paróquia ou à [diocese](https://dioceseportonacional.org.br).
- **Batismo que não aparece:** a diocese de Cristalândia [avisou aos padres](https://diocesedecristalandia.org.br/wp-content/uploads/2025/02/Of-12-2025-Livro-Tombro-e-outros-Registros-Paroquiais-1.pdf), em 03/02/2025, que há sacramentos de décadas passadas sem registro. Não achar ali não prova que não houve batismo.

## Cuidados daqui
- **Muita cidade mudou de nome.** As datas são do IBGE, na página de história de cada cidade, [como esta](https://cidades.ibge.gov.br/brasil/to/porto-nacional/historico):
  - Porto Imperial virou Porto Nacional em 1890.
  - São José do Duro virou Dianópolis em 1938.
  - Boa Vista do Tocantins virou Tocantinópolis em 1943.
  - Palma, antes São João da Palma, virou Paranã em 1943.
  - Conceição do Norte foi parte de Dianópolis de 1938 a 1963 e virou Conceição do Tocantins em 1989.
- **Couto Magalhães são dois.** O de 1920 mudou de sede em 1931 e hoje é Araguacema. O de hoje voltou a ser município em 1963.
- **"São José do Tocantins" não é daqui.** É o nome antigo de Niquelândia, em Goiás.
- **"Taguatinga" também não é a do Distrito Federal.** Em papel antigo, é "Santa Maria de Taguatinga", no sudeste do Tocantins.

## Não serviu
- **Catálogo dos papéis de Porto Nacional, da UFT:** a [notícia de 2011](https://conexaoto.com.br/2011/10/03/projeto-da-uft-cataloga-acervos-historicos-de-porto-nacional) fala da diocese e do museu, mas o endereço do catálogo não existe mais.
- **"Porto Nacional" no Tribunal de Justiça de Goiás:** voltou 30 resultados. Os que olhei são diários da Justiça de 2011 e 2012, não processos antigos.
- **Donos de fábrica de 1920:** o [volume de Goiás](https://archive.org/details/recensev1mento1924acr) tem 16 nomes (páginas 180 a 183), nenhum daqui.

## Falta escrever
- FamilySearch, cartórios e as cúrias de Porto Nacional, Tocantinópolis e Miracema.
- *Norte de Goyaz*, jornal de Porto Nacional do começo do século 20. Alguém sabe onde ler?

É daqui? Uma linha já ajuda.

---
Não ponha nome de família, código de ficha nem imagem de documento.
