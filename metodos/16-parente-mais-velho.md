# O parente mais velho: perguntar e cruzar

O arquivo só responde sobre um nome que você já tem. Quem dá o nome é a avó, a tia, o primo mais velho. Na pesquisa que deu origem a este kit, foi o passo que mais fez a árvore crescer. Faça primeiro, e faça logo.

## Como foi com a gente
Duas parentes mais velhas responderam poucas perguntas, por mensagem. Cada frase virou uma busca:

- Lembraram de uma irmã da bisavó que ninguém tinha posto na árvore. Vieram filhas, netos e uma bisneta.
- Falaram de um tio com uma profissão pouco comum. Com o nome e a profissão, apareceram o óbito dele, com os pais, e notas em jornal.
- Falaram de um primo que teve cargo na cidade, com o nome do pai dele. Apareceu o casamento desse pai, com os avós. O parentesco ainda espera um papel, e está anotado assim.
- Quando uma lembrança contradisse a outra, as duas ficaram escritas, com o dia.

## Quem procurar
O mais velho de cada lado da família. Se não há mais avó nem tia: primo do pai ou da mãe, viúva de tio, comadre, vizinho antigo. Pergunte também quem guarda as fotos: nem sempre é quem lembra.

## Como perguntar
- Três a cinco perguntas por vez. Volte outro dia: a lembrança costuma vir na manhã seguinte.
- Pergunta aberta. O nome que você já tem fica para o fim.
- Peça o caminho: "primo por parte de quem? Filho de quem?".
- Mostre uma foto ou a árvore e pergunte quem falta.
- Pergunte a mais de uma pessoa, em separado.
- Áudio é melhor que texto. Peça licença para guardar.
- Já tem árvore? `python3 ferramentas/perguntas.py --para "tia Zilda"` escreve a mensagem com o que falta nela. Leia e mude antes de mandar.
- Não lembrar também é resposta. Assunto que dói, deixe quieto.

## Três perguntas para fazer logo
A resposta muda o cartório, o ano ou o sobrenome da busca. Quem sabe pode não contar, por achar que você já sabe.

1. **"Alguém foi registrado depois de grande, ou com outra data?"** O registro sai do ano certo, e às vezes sai também da cidade.
2. **"Alguém foi criado por outra família?"** Os pais que a família conta podem não ser os do papel. Pergunte com jeito, e só sobre quem já morreu.
3. **"Alguém mudou de nome ou de sobrenome?"** Por casamento, por erro do cartório, por apelido que virou nome, para juntar com o do irmão.

Pergunte antes da primeira busca, ou assim que ela der zero no lugar e no ano em que devia achar. Se a resposta for "não sei", anote também: assim ninguém pergunta de novo.

Exemplo inventado: ninguém achava o nascimento de Simão Jatobá na Vila do Ipê, em 1907. A sobrinha contou que ele "se registrou para casar". O casamento foi em Cedro, em 1939. O nascimento pode estar em Cedro, nesse ano ou um pouco antes. Dica de [viniciusdsandrade](https://github.com/viniciusdsandrade), no [PR 328](https://github.com/jotage0410/genealogia-brasil/pull/328).

## Peça o papel pelo nome: certificado de reservista
Quando se pede "algum documento", as pessoas pensam em certidão. O **certificado de reservista**, de quem passou pelo alistamento militar, costuma ficar esquecido na gaveta. Ele pode trazer foto, dia e lugar de nascimento e o **nome do pai e da mãe**. Serve quando não se acha nascimento, casamento nem óbito.

1. Peça assim: "alguém guardou o certificado de reservista ou a carteira de trabalho dele?".
2. Peça foto de tudo: frente, verso e as partes dobradas. A data de emissão, a profissão e o endereço podem ter ficado fora da primeira foto.
3. Compare os pais com os óbitos dos irmãos, e a data com o registro de nascimento.
4. Anote quem guardava o papel. Isso ajuda a mostrar que é da pessoa certa, e não de alguém de mesmo nome.

Exemplo inventado: ninguém achava os pais de Zeca Sabiá. O certificado dele, da classe de 1920, diz "filho de Bento Sabiá e de Rita Jatobá". O óbito de um irmão dá o mesmo casal.

*Engana* de dois jeitos. A data pode diferir da do registro civil. E o nome da mãe pode vir em outra forma. Testado em 30/12/2026 com um certificado de 3ª categoria. Dica de [bruschu](https://github.com/bruschu).

## Cruzar cada lembrança com um papel

| Se ele disser | Procure | O que o papel pode dar |
|---|---|---|
| "A irmã da vó se chamava..." | Nascimento e casamento, com os mesmos pais | A irmandade, e os avós |
| "Era primo da minha mãe" | Casamento dos pais do primo | Os avós em comum |
| "Foi prefeito, vereador, delegado" | Lista de prefeitos, jornal, diário oficial, Boletim Eleitoral | Nome inteiro, datas, partido, colegas |
| "Era militar, piloto, marinheiro" | Almanaque militar, diário oficial, jornal | Datas, lugar, pais no óbito |
| "Era professora, funcionária" | Diário oficial, relatório da província, almanaque | Nomeação, escola, aposentadoria |
| "Era padre" | Dicionário do clero, processo de ordenação na cúria | Pais, avós e de onde vieram |
| "Tinha uma loja, uma fazenda" | Almanaque, inventário, escritura, recenseamento rural de 1920 | Sócio, herdeiros, vizinhos |
| "Veio de outro estado, de outro país" | Lista de passageiros, passaporte, naturalização | Idade, origem, companheiros de viagem |
| "Morreu novo" | Óbito, na igreja e no cartório, dez anos para cada lado | Pais, idade, causa, quem declarou |
| "Casou duas vezes" | Os dois casamentos. O segundo cita o cônjuge morto | Pais, e a data-limite da primeira morte |
| "Todo mundo chamava de Nenê" | Irmãos com os mesmos pais, um por um | O nome de verdade |
| "O sobrenome era outro" | Batismo dos filhos mais velhos, nas grafias antigas | A forma original |
| "Foi registrado depois de grande" | Nascimento no cartório de onde a pessoa morava, perto do ano do casamento, do título de eleitor ou do serviço militar | O registro que não estava no ano certo |
| "Foi criado pela madrinha" | Batismo, com os pais de sangue. Testamento e inventário de quem criou | Os dois casais, cada um no seu papel |

Cada resultado volta para o lado da frase: **confirmado**, **não bate** ou **sem papel ainda**.

## O valor da lembrança
- É pista forte, não prova. Sem papel, a ligação entra como "memória da família".
- Confira sempre a data e o grau de parentesco. Apelido, profissão e lugar são ótimos para começar a busca.
- Duas pessoas disseram o mesmo sem combinar? Fica mais forte.
- Lembrança e papel discordam? Guarde os dois. Pode ser outra pessoa com o mesmo nome.
- De gente viva, guarde só o que a família quis contar. Ninguém vivo vira alvo de busca.

## Porta fechada: quem não sabe e quem não quer falar
Serve para não cansar nem magoar um parente com a mesma pergunta, e para a pesquisa não parar quando ele não pode responder.

1. Ponha cada pergunta na tabela "Situação de cada pergunta", de `minha-familia/PERGUNTAS.md`, com o dia.
2. Ao lado, escreva **quem mais pode saber**. Uma segunda pessoa basta.
3. Respondeu "não sei", não quis falar ou ficou desconfortável? Mude a situação na hora, **na tabela**. Aviso solto no meio das notas ninguém acha depois.
4. Antes de sugerir outra pergunta, olhe três coisas: o que já foi conversado com essa pessoa, as portas fechadas e se a pergunta pode doer. Vale também para quem seria consultado por meio de outro parente.
5. Porta fechada? Vá à segunda pessoa, ou ao papel que responde a mesma coisa.

Exemplo inventado: a pergunta "quem eram os pais de Simão Jatobá?" foi para tia Zilda, que não sabe. Na tabela fica "não sabe", com o dia, e ao lado "primo Caetano". Um mês depois, ninguém volta à tia Zilda: a pergunta vai para Caetano.

*Engana* de dois jeitos. "Agora não posso" não é porta fechada: fica como "feita". E quem não sabe uma coisa pode saber outra: a porta é da pergunta, e não da pessoa, a não ser que ela peça para não falar do assunto. Visto em dezembro de 2026, numa pesquisa: uma pergunta quase foi para um parente que não podia responder. A família já tinha avisado, mas o aviso estava nas notas, e não na tabela.

## Conte de volta
Leve o achado para quem lembrou, com a foto do documento. É justo, e puxa a próxima lembrança.

Uma data também puxa conversa: "hoje faz 100 anos que a vó nasceu". `python3 ferramentas/aniversarios.py` mostra as dos próximos dias.
