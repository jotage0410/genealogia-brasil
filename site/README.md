# O site das famílias

É opcional. A pesquisa continua em `minha-familia/`, no computador. O site serve para quem quer cadastrar e ver a árvore pelo navegador, junto com os parentes, com senha.

**Dois convites:** em Convidados, o link abre uma família que já existe. Em Famílias, "Convidar outra família" deixa a pessoa cadastrar a dela: ela só enxerga essa. Quem administra o site vê todas.

**O que dá para cadastrar:** pessoas, documentos com foto, lugares do mapa e histórias. A árvore é a [mesma página do kit](../ferramentas/arvore/README.md), desenhada na hora com o que está no banco.

**Explicar com IA, se quiser:** em Configurações, quem administra põe a chave dele da Anthropic, OpenAI, Google Gemini ou DeepSeek e escolhe o modelo. A IA lê só o que está cadastrado naquela família. Nome, data e foto de gente viva são tirados antes; se um nome sobrar no texto, o pedido não sai. O provedor cobra pelo uso.

## Antes de ligar

O site guarda dado de gente viva em um banco na internet, que é seu. Pense em três coisas:

- **Quem administra vê todas as famílias.** Avise quem você convidar.
- **Avise os parentes vivos** que vão aparecer, e apague quem pedir para sair.
- **Vai ligar a IA?** Leia o que o provedor faz com os dados.

## Ligar, uma vez só

Precisa de uma conta no [Supabase](https://supabase.com), que guarda os dados, e de um lugar que rode Python. Os passos usam a [Vercel](https://vercel.com). Veja nos dois sites o que o plano grátis cobre hoje.

1. **Tabelas.** No SQL Editor do Supabase, rode [banco/tabelas.sql](banco/tabelas.sql) inteiro. Tudo fica no schema `genealogia`, que não deve ser exposto na API.
2. **Usuário do banco.** Rode [banco/acesso.sql](banco/acesso.sql) com uma senha longa sua, só com letras e números. O resultado é o seu link, que começa com `/convite/`. Não salve o arquivo com a senha.
3. **Pasta.** `python3 site/publicar.py PASTA`, com uma pasta nova, fora do repositório. Só vai o que está na lista do script. Dentro dela, `vercel link`.
4. **Endereço do banco.** No projeto da Vercel, em Settings, Environment Variables, crie `GENEALOGIA_SITE_DATABASE_URL`, marcada como *Sensitive*. É o endereço do *Session pooler* do Supabase, com a porta 5432 trocada por 6543, o usuário `postgres` trocado por `genealogia_site` e a senha do passo 2.
5. **Publicar.** Na mesma pasta, `vercel deploy --prod`.
6. **Sua conta.** Abra o endereço do site com o link do passo 2 no fim. Vale 7 dias.

Esqueceu a senha? Rode `select genealogia.link_do_dono();` no SQL Editor. Convidado esqueceu a dele? Em Convidados, crie um link de senha.

Trocou a senha do banco? Cadastre de novo as chaves de IA: elas são cifradas com um segredo que sai dessa senha. Para separar as duas coisas, crie antes a variável `GENEALOGIA_COFRE`, com um texto longo qualquer.

## Como é por dentro

| Arquivo | O que faz |
|---|---|
| `app.py` | As páginas, a sessão e os cabeçalhos de segurança |
| `fichas.py` | Do formulário para a ficha. O que o formulário não mostra continua na ficha |
| `ia.py` | Cofre das chaves, os quatro provedores e o que a IA pode ler |
| `publicar.py` | Junta a pasta que vai para a internet |
| `banco/` | As tabelas, as funções e o usuário do banco |

O site entra no banco com um usuário que só chama as funções `web_`. É o banco que confere, em cada uma, se a sessão pode mexer naquela família.

As fotos ficam no banco, com até 3 MB cada e 300 MB por família.

**O que ainda não faz:** trazer para o site a árvore que já está em `minha-familia/`, nem levar a do site para lá. Tios, primos e outros parentes de `parentes.json` também não entram: o site guarda os antepassados e, na ficha de cada um, os irmãos e casamentos. Na pessoa de onde a árvore parte, também os filhos.

## Testar

```sh
pip install -r site/requirements.txt
python3 -m unittest discover -s testes -p "teste_site.py"
```

Liga um Postgres temporário no computador, com famílias inventadas. Não usa banco de verdade nem a internet. Sem o Postgres ou as dependências, esses testes são pulados.
