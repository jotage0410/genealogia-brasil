# Ler documento antigo

## O que cada registro costuma trazer

| Registro | Traz | Repare |
|---|---|---|
| **Batismo** | criança, pais, padrinhos, padre, data | idade da criança ("com vinte e três dias") dá o nascimento; "tio paterno" ao lado do padrinho |
| **Casamento** | noivos, pais dos dois, testemunhas | viuvez e nome do cônjuge morto; dispensa de parentesco; de onde é cada um |
| **Óbito de igreja** | idade, estado civil, causa, enterro | pais só às vezes; "encomendado" é a bênção do corpo |
| **Nascimento civil** | criança, pais, quatro avós, declarante | é o papel que mais rende |
| **Óbito civil** | idade, profissão, pais, filhos, bens, declarante | os filhos citados são uma lista de irmãos |
| **Inventário** | morto, viúva, filhos com idade, genros, bens, dívidas | a lista de herdeiros prova a família inteira ([em que folha ela está](08-inventarios-e-escrituras.md#em-que-folha-está-cada-coisa)) |
| **Escritura** | partes, assunto, preço, testemunhas | "de herança de seu pai" conta a filiação |

## Abreviações e palavras

| No papel | Quer dizer |
|---|---|
| leg.ª, leg.º | legítima, legítimo (pais casados) |
| filho natural | pais não casados |
| exposto, engeitado | criança deixada na casa de alguém |
| innocente, párvulo | criança pequena |
| D. | Dona |
| PP. | padrinhos |
| R.mo P.e | Reverendíssimo Padre |
| m.mo, d.o, s.a | mesmo, dito, sua |
| fregª, freg.ª | freguesia |
| f.ª, f.º | filha, filho |
| 7br.º ou 7bre, 8br.º ou 8bre, 9br.º ou 9bre, 10bre, Xbr.º ou Xbre | setembro, outubro, novembro e, nas duas últimas, dezembro (não julho, agosto...). "3 de 8bre" é 3 de outubro. Dica de [Takasss](https://github.com/Takasss), na issue [402](https://github.com/jotage0410/genealogia-brasil/issues/402). |
| digo | correção: vale o que vem depois |
| a rogo de | assinou no lugar de quem não sabia escrever |
| carneiro (em óbito) | gaveta de sepultura, quase nunca sobrenome |
| pardo, crioulo, preto, cabra, branco | palavras do escrivão, não da pessoa. Transcreva entre aspas |
| forro, liberto, coartado | quem saiu da escravidão, ou estava pagando por isso |

## Parentesco na dispensa de casamento
- "Segundo grau igual": primos-irmãos.
- "Terceiro grau igual": filhos de primos-irmãos.
- "Segundo e terceiro": desigual. Um dos noivos está uma geração mais longe do antepassado comum.

Trocar um pelo outro transforma um irmão em filho. Desenhe antes de concluir.

**O processo pode provar o que o livro da igreja não diz.** Serve quando a avó troca de sobrenome em cada papel ou o casamento antigo não traz o sobrenome da família.
1. Procure o processo de qualquer neto ou bisneto do casal, não só o do seu antepassado. A árvore de cima é a mesma.
2. Leia do começo ao fim: pedido, testemunhas, árvore e cópias dos assentos.
3. Compare cada cópia com o livro original. A cópia ajuda a ler tinta apagada.
4. Separe o que é assento copiado do que a testemunha "ouviu dizer aos antigos". O segundo é memória: vale como provável até achar o assento.

**O grau diz em que geração procurar.** "Terceiro grau atingente ao segundo" põe o casal em comum entre os 8 bisavós de um e os 4 avós do outro. O script lê a frase do papel e compara com a sua árvore:

```bash
python3 ferramentas/parentesco.py papel "no 3.º gráo attingente ao 2.º" --casal "Bento Jatobá"
python3 ferramentas/parentesco.py casais
```

O primeiro diz se o antepassado comum já está na árvore. Se não está, mostra quem pode ser irmão de quem, e de quem falta achar os pais. O segundo passa a árvore inteira: quem casou com parente, e em que casamento transcrito há um grau que ninguém seguiu.

**Exemplo inventado.** No casamento de Bento Jatobá e Rita Curió, de 1875: "dispensados no segundo gráo de consanguinidade". São primos-irmãos, então o pai ou a mãe dele era irmão do pai ou da mãe dela. O pai de Bento é Manoel Jatobá, e a mãe de Rita é Anna Jathobá. O casamento de Anna diz que ela é filha de Simão Jatobá e Thereza Sabiá, os pais de Manoel. Pronto: são os avós dos dois, e Rita ganhou uma geração.

**Nem toda dispensa é de sangue**, e as outras também abrem caminho:

| No papel | Quer dizer | Onde procurar |
|---|---|---|
| afinidade, primeiro grau | um era viúvo de um irmão ou irmã do outro | o primeiro casamento e o óbito do cônjuge |
| afinidade ilícita | um teve relação, fora do casamento, com parente do outro | o processo, e batismo de filho natural |
| cognação espiritual | um batizou ou foi padrinho do outro, ou de um filho do outro | os batismos, pelos padrinhos |
| pública honestidade | casamento contratado antes com parente próximo do outro | proclamas e processos dos anos de antes |

**Até que grau era preciso pedir licença** mudou com o tempo. Não achou dispensa? Veja se naquela data ela ainda existia:

| Casamento | Sangue | Afinidade |
|---|---|---|
| até 18/05/1918 | até o quarto grau | até o quarto, e a ilícita até o segundo ([Constituições da Bahia, de 1707](https://archive.org/details/constituicoenspr00cath), livro 1, título 67, páginas 124 a 126) |
| de 19/05/1918 a 26/11/1983 | até o terceiro | até o segundo ([Código de 1917](https://press.vatican.va/archive/aas/documents/AAS-09-II-1917-ocr.pdf), cânones 1076 e 1077) |
| de 27/11/1983 em diante | até primos-irmãos | só sogros, genros e enteados ([Código de 1983](https://www.vatican.va/archive/cod-iuris-canonici/portuguese/codex-iuris-canonici_po.pdf), cânones 1091 e 1092) |

*Engana* porque a Igreja e a lei contam diferente. Até 1983 a Igreja contava só o lado mais comprido (cânone 96 do Código de 1917): primos-irmãos são segundo grau. A lei soma os dois lados ([Código Civil](https://www.planalto.gov.br/ccivil_03/leis/2002/l10406compilada.htm), artigo 1.594): os mesmos primos são quarto grau. No inventário e no cartório, o grau é o da lei. E no cartório primo casa sem licença desde o [Decreto 181, de 1890](https://www.planalto.gov.br/ccivil_03/decreto/1851-1899/d181.htm), artigo 7º: a dispensa está no casamento da igreja. Textos lidos em 30/12/2026.

## Como ler
1. Veja o livro: lugar, ano, o que é. O título no site pode estar errado. A página diz a paróquia dela.
2. Leia dois ou três assentos vizinhos para aprender a letra e a fórmula do padre.
3. Amplie em faixas de quatro ou cinco linhas. Tinta clara: cinza e mais contraste.
4. Transcreva com a grafia do papel. O que falta vai entre colchetes: `[...]`.
5. Mancha no meio do sobrenome: anote só o que se vê. Só depois compare com outros papéis.
6. Leia até as assinaturas. As correções vêm no fim.
7. Confira o ano pelos vizinhos da folha. O padre também erra.

A máquina troca "sessenta" por "setenta". Toda data que pesa numa conclusão se lê na foto.

**A transcrição automática pode pular o "digo".** O escrivão errava um nome, escrevia "digo" e corrigia na mesma linha, sem riscar nada. A máquina copia o nome errado e perde a correção, ou põe a madrinha no lugar da mãe. Antes de descartar uma página porque "os pais são outros", procure o "digo" na imagem.

Exemplo inventado: a transcrição diz "filha de Simão Curió e de Clara Sabiá", e a página é descartada. Na imagem está "filha de Simão Curió e de Clara Sabiá, digo, de Bento Jatobá e de Rita Curió". Clara era a madrinha.

*Engana* porque o "digo" também corrige data, idade e lugar: leia o que vem logo antes e logo depois. Testado em 26/12/2026, num batismo do começo do século 20: a transcrição do FamilySearch dava os pais errados, nós descartamos a página por causa disso, e a imagem mostrou a correção. Dica de [viniciusdsandrade](https://github.com/viniciusdsandrade), no [PR 305](https://github.com/jotage0410/genealogia-brasil/pull/305).

## Quando há dois livros do mesmo ato

Uma cópia enviada a outra repartição pode resumir o registro. Se faltar o nome do pai, procure o livro da própria igreja. Os números dos assentos podem mudar de uma versão para outra.

Exemplo na Ucrânia, na igreja luterana de Santa Maria de Elisavetgrad, hoje Kropyvnytskyi. O Arquivo Regional de Kirovohrad guarda os livros no fundo 834, inventário 1.

1. Escolha [nascimentos de 1858 a 1888](http://archium.krop.archives.gov.ua/file-viewer/4816), [casamentos de 1859 a 1889](http://archium.krop.archives.gov.ua/file-viewer/4817) ou [óbitos de 1859 a 1891](http://archium.krop.archives.gov.ua/file-viewer/4818).
2. Em **Всі зображення** (todas as imagens), escolha uma imagem e procure o ano. O número da imagem conta também capas e folhas em branco.
3. Compare data, nomes do casal e lugar. No batismo, confira também os padrinhos. Anote em separado o número e a folha de cada versão.

Exemplo inventado. A cópia do casamento de Bento Jatobá e Rita Curió só dá as idades. No livro da igreja, o mesmo casal, na mesma data, tem o pai do noivo identificado. Cite o livro local para essa filiação. A cópia vem do mesmo ato e não é uma segunda testemunha.

Em 27/12/2026, os três livros abriram grátis, sem cadastro, por HTTP. A comparação mostrou um casamento com o pai no livro local e um batismo com numeração diferente nas duas versões. Os intervalos são os do catálogo e podem ter lacunas. Dica de [carloshbcabral](https://github.com/carloshbcabral), no [PR 38](https://github.com/jotage0410/genealogia-brasil/pull/38).

## Ano borrado: confira pelo dia da semana
Serve quando o ano está manchado, ou quando a cópia datilografada e o manuscrito discordam. Só funciona se o papel diz o dia da semana.

1. Anote o dia, o mês e o dia da semana: "segunda feira, doze de fevereiro".
2. Liste os anos possíveis: o da cópia, o que a letra parece dizer e os vizinhos.
3. Calcule o dia da semana em cada ano: `python3 -c "import datetime; print(datetime.date(1787, 2, 12).weekday())"`. O 0 é segunda e o 6 é domingo.
4. Fica o ano que bate. Depois confira pelos vizinhos da folha.

Exemplo inventado: o casamento de Bento Jatobá e Rita Curió foi numa segunda, 12 de fevereiro. A cópia diz 1789, e a letra pode ser 1787. Em 1789 o dia 12 caiu numa quinta. Em 1787, numa segunda. O ano é 1787.

*Engana* de três jeitos:
- **O mesmo dia volta.** 12 de fevereiro também foi segunda em 1781 e em 1798. A conta escolhe entre anos próximos, não acha o ano sozinha.
- **O escrivão errava.** Nenhum ano bateu? Releia o dia e o mês. Não invente um ano.
- **O calendário era outro.** A conta vale para Brasil, Portugal e Espanha depois de outubro de 1582. A Inglaterra só mudou em 1752 e a Rússia, em 1918.

Dica de [gustafonciuu](https://github.com/gustafonciuu), na [issue 20](https://github.com/jotage0410/genealogia-brasil/issues/20), testada em duas datas do mesmo casal. Nós refizemos a conta do exemplo.

## Tabelas
Nunca confie no texto automático de uma tabela: ele lê por coluna e embaralha as linhas. Abra a imagem.

## Áudio de parente
Transcreva e separe o que a pessoa viu, o que ouviu contar e o que acha. Depois compare com os papéis.
