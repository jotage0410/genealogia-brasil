# Toponímia histórica e desmembramentos

Uma das causas mais comuns de zero falso no Brasil é procurar um registro de 1905 pelo nome do município que existe hoje. Um povoado pode ter mudado de nome duas vezes, pertencido a três municípios diferentes e mudado de comarca e de diocese ao longo de um século.

Antes de concluir que o livro sumiu, monte a **árvore do lugar**.

## Por que o registro está em outra cidade

- **Município novo:** o distrito onde a família morava só se emancipou depois do evento. O registro civil ficou no cartório do município-mãe (ou num cartório distrital que só abriu anos depois).
- **Cartório dividido:** quando um cartório era partido em dois, os livros já feitos **ficavam no antigo**. Era a regra em 1928 ([Decreto 18.542](https://www.planalto.gov.br/ccivil_03/decreto/1910-1929/d18542.htm), art. 36) e continua sendo ([Lei 6.015, de 1973](https://www.planalto.gov.br/ccivil_03/leis/l6015compilada.htm), art. 27, parágrafo único). Por isso, compare duas datas: a do registro e a da abertura do cartório do distrito, que a [ficha do CNJ](https://justicaaberta.cnj.jus.br/produtividade-e-localizacao-de-serventias-extrajudiciais) mostra como "Data da criação". O registro é mais velho? Peça ao cartório de onde o distrito saiu. Exemplo inventado: Rita Curió nasceu em 1908 em Cedro, e o cartório de Cedro abriu em 1921. O livro está em Vila do Ipê, a sede. *Engana* a data do CNJ: ela é a do cartório que está ali hoje, e os livros de um cartório que fechou mudam de lugar por outro caminho. Leis lidas em 29/12/2026. Dica de [viniciusdsandrade](https://github.com/viniciusdsandrade), no [PR 315](https://github.com/jotage0410/genealogia-brasil/pull/315).
- **Comarca diferente:** inventários, testamentos e processos judiciais ficam na sede da comarca da época, que muitas vezes atendia vários municípios vizinhos.
- **Freguesia e diocese da época:** a paróquia antiga cobria dezenas de quilômetros, e os livros podem ter ido para a cúria da diocese a que a paróquia pertencia naquele ano, não a diocese atual.
- **Mudança de nome:** vilas e cidades mudaram de nome na passagem do Império para a República e na reforma toponímica de 1943 ([Decreto-Lei 5.901/1943](https://www2.camara.leg.br/legin/fed/declei/1940-1949/decreto-lei-5901-21-outubro-1943-415891-publicacaooriginal-1-pe.html), que mandou acabar com nomes repetidos no país).
- **Mudança de estado ou território:** o Paraná foi parte de São Paulo até 1853; o Tocantins era Goiás até 1988; Mato Grosso do Sul era Mato Grosso até 1977; Alagoas era Pernambuco até 1817; o Triângulo Mineiro era Goiás até 1816; e entre 1943 e 1946 existiram os territórios federais do Iguaçu e de Ponta Porã.

## O atalho: um comando

```bash
python3 ferramentas/lugar.py "Votorantim, SP" --ano 1930
```

Ele diz de que município o lugar era naquele ano, subindo de mãe em mãe (Votorantim era distrito de Sorocaba), que nome se usava e onde procurar o cartório, a igreja e o inventário. Sem o ano, conta a história inteira e lista as cidades que saíram dali. Aceita nome antigo (`"Villa Platina, MG"`, que hoje é Ituiutaba) e vila (`"Sarandira, MG"`).

- **De onde vem:** de duas fontes do IBGE. A [tabela de quem saiu de quem](https://geoftp.ibge.gov.br/organizacao_do_territorio/estrutura_territorial/evolucao_da_divisao_territorial_do_brasil/evolucao_da_divisao_territorial_do_brasil_1872_2010/municipios_genealogia_e_alteracao_de_nome_e_grafia.pdf), de 1872 a 2010, está guardada em `ferramentas/lugares/` e funciona sem internet. O texto da formação administrativa, com os distritos e o dia de cada lei, vem do site. Para o IBGE vai só o código do município, nenhum nome da família.
- **Quando engana:** povoado, fazenda e nome antigo de *distrito* não estão na tabela. Comarca e diocese ele não sabe: faça os passos 2 e 3 abaixo. Quando as duas fontes não combinam, ele avisa: procure dos dois jeitos.
- **Testado em 29/12/2026**, com 78 municípios sorteados, três por estado, que não serviram para ajustar o script. O que ele leu no texto bateu com a tabela dos censos em 899 de 920 comparações (97,7%). Em 7 municípios o texto não tinha data que desse para ler, e a resposta veio só da tabela.

## Passo a passo para montar a árvore do lugar

1. **Formação administrativa (IBGE).** Abra o portal [IBGE Cidades](https://cidades.ibge.gov.br) ou a [Biblioteca do IBGE](https://biblioteca.ibge.gov.br) (no navegador; ambos costumam recusar acesso automatizado), procure o município atual e abra a aba **História**. Anote:
   - todos os nomes antigos do lugar;
   - de qual município ele foi desmembrado, e em que ano;
   - de qual município veio esse município-mãe, até chegar antes do ano que você pesquisa.

   O site do IBGE não abriu? A *Enciclopédia dos Municípios Brasileiros*, dos anos 1950, conta a mesma história e traz fotos. Está grátis no Wikimedia Commons, um PDF por volume: [o da Bahia é o 21](https://commons.wikimedia.org/wiki/File:Enciclop%C3%A9dia_dos_Munic%C3%ADpios_Brasileiros_-_21_-_Munic%C3%ADpios_do_Estado_da_Bahia.pdf), e os outros têm nome parecido. Baixe e procure "NOME - UF". *Engana* a foto no pé da página, que pode ser do município seguinte, e uma ou outra data difere dos textos mais novos do IBGE. Testado em 28/12/2026, com três municípios da Bahia. Dica de [moreiralud](https://github.com/moreiralud), na issue [142](https://github.com/jotage0410/genealogia-brasil/issues/142).
2. **Sede da comarca.** Para inventários e escrituras, veja em que ano a comarca foi instalada. Tudo o que ocorreu antes fica na comarca anterior (ou no arquivo público do estado).
3. **Paróquia e diocese da época.** Veja a data de criação da paróquia (no site da diocese ou nos livros do FamilySearch) e confira a sucessão de dioceses em [Catholic Hierarchy](https://catholic-hierarchy.org/country/dbr.html) ou [GCatholic](https://gcatholic.org/dioceses/country/BR).
4. **Cartórios incorporados.** Se um distrito ou cartório antigo fechou, confira no Justiça Aberta do CNJ ([passo a passo](../fontes/nacional.md#justiça-aberta-para-onde-foi-o-livro-do-cartório-que-fechou)) e no [Portal da Transparência do Registro Civil](https://transparencia.registrocivil.org.br/cartorios) qual serventia ficou com o acervo.
5. **FamilySearch: Catálogo e Imagens.** Busque primeiro pelo nome do **município-mãe** e pelos **nomes antigos** do lugar. Em Imagens, use "Lugares ao redor" no painel "Refinar pesquisa" (caminho 80 de [01-caminhos.md](01-caminhos.md)).

## Exemplo inventado

A família conta que Bento Jatobá nasceu em **Vila Nova do Ipê** por volta de 1912. A busca em "Vila Nova do Ipê" dá zero. Na aba História do IBGE aparece a sequência:

- até 1898: povoado da **Freguesia de São Bento do Ribeirão**;
- 1898 a 1938: distrito de **Ipê Velho**, pertencente ao município de **Serra Azul**;
- 1938: virou município de **Vila Nova do Ipê**.

Resultado: para um nascimento de 1912, o batismo pode estar nos livros paroquiais de **São Bento do Ribeirão** ou **Serra Azul**, e o registro civil no cartório distrital de **Ipê Velho** ou na sede de **Serra Azul**. O inventário do pai, morto em 1930, está na comarca de **Serra Azul**.

## Quando engana

- **Município homônimo em outro estado:** antes da reforma de 1943 havia várias "Vila Nova", "Boa Vista", "Santa Cruz" e "São José" no país. Confira sempre o estado e as freguesias vizinhas na primeira folha do livro.
- **Lembrança usa o nome novo para evento antigo:** a certidão de óbito de 1975 diz "natural de Vila Nova do Ipê", mas em 1912 esse nome ainda não existia. O papel de época traz o nome velho.
- **Cartório distrital aberto antes da emancipação:** muitos distritos já tinham cartório próprio décadas antes de virarem município (por exemplo, cartório em 1921 e município só em 1947). Procure tanto no distrito quanto na sede do município-mãe.
