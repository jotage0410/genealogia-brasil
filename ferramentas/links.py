#!/usr/bin/env python3
"""O endereço pronto de cada busca, para o papel que falta de cada pessoa.

O faltam.py diz que papel falta. Este diz onde clicar: monta o endereço da busca com o nome, os pais, o ano e o lugar já
preenchidos, do jeito que os guias ensinam, e diz para que serve cada um.

  python3 ferramentas/links.py                          os cinco papéis que mais ajudam agora
  python3 ferramentas/links.py --pessoa "Bento Jatobá"  o que falta de uma pessoa, e se alguém já fez a ficha dela
  python3 ferramentas/links.py --pagina                 uma página com um botão para cada busca
  python3 ferramentas/links.py --nome "Bento Jatobá" --nasceu 1880 --lugar "Vila do Ipê, Bahia" --mae "Rita Curió"

O último serve antes de existir árvore. Só monta o endereço: não acessa a internet. Quem abre é a pessoa, uma busca por
vez, com a conta dela. Gente viva, ou que pode estar viva, não entra, nem como pai, mãe ou cônjuge.
"""
import argparse
import datetime
import json
import re
import sys
from pathlib import Path
from types import SimpleNamespace
from urllib.parse import quote

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
sys.path.insert(0, str(AQUI / "arvore"))
import arquivos  # noqa: E402
import buscas  # noqa: E402
import faltam  # noqa: E402
import gedcom  # noqa: E402
import grafias  # noqa: E402
import monta  # noqa: E402
import nomes  # noqa: E402

CASA = AQUI.parent / "minha-familia"
# Os campos do FamilySearch estão em metodos/03-familysearch-buscar.md e em
# https://developers.familysearch.org/main/docs/query-terms (lido em 30/12/2026). O site avisa que endereço de busca pode mudar:
# https://developers.familysearch.org/main/docs/linking-to-familysearch-pages. Mudou? O conserto é só aqui
REGISTROS = "https://www.familysearch.org/pt/search/record/results"
FOLHA = "https://www.familysearch.org/pt/search/full-text/results"
ARVORE = "https://www.familysearch.org/pt/search/tree/results"
CEMITERIOS = "2137269"  # a coleção "Brasil, Registros de Cemitérios, 1799-2024"
# Os de fora estão em metodos/11-imigrantes.md e fontes/sao-paulo.md
ANTENATI = "https://antenati.cultura.gov.it/search-registry/"
DIGITARQ = "https://digitarq.arquivos.pt/search"
HOSPEDARIA = "https://www.museudaimigracao.org.br/acervo/registro-de-matricula"
SITES = {REGISTROS: "FamilySearch, registros", FOLHA: "FamilySearch, texto completo", ARVORE: "FamilySearch, árvore",
         ANTENATI: "Portale Antenati", DIGITARQ: "Digitarq", HOSPEDARIA: "Museu da Imigração"}
NO_ANTENATI = {"nascimento": "Nati", "casamento": "Matrimoni", "óbito": "Morti"}
CHEGOU = re.compile(r"\b(?:cheg|desembarc|imigr)", re.I)
# No meio do nome, isto ainda é prenome: "Maria da Conceição Jatobá", "João Batista Jatobá"
DEVOCAO = set("conceicao dores carmo gloria graca gracas rosario socorro penha luz lourdes fatima cassia aparecida anjos neves nazare piedade assuncao natividade ascensao encarnacao "
              "purificacao pilar remedios prazeres merces livramento amparo ajuda guia saude soledade sacramento trindade ceu batista baptista xavier evangelista nepomuceno".split())
DUAS_PALAVRAS = re.compile(r"espirito santo|sant[ao] \w+|sao \w+")
# "Pai desconhecido", "Não informado" e "Mãe de Bento" não são nome de ninguém
NINGUEM = re.compile(r"(?:(?:pai|mae|avo|nome|pessoa) )?(?:desconhecid|ignorad|incert|nao (?:sabid|informad|declarad|identificad)|sem nome|n\.? ?n\.?$).*"
                     r"|(?:pai|mae|avo|mulher|esposa|marido|viuv[ao]|filh[ao]|irma[o]?) d[aeo]s? .*")
MAXIMO = 5  # com mais que isso, ninguém abre nenhum
DICAS = ["Abra uma por vez, com a sua conta do FamilySearch aberta, e espere a página carregar.",
         "Deu zero, ou pediu o sobrenome? Recarregue a mesma página: muitas vezes os resultados vêm na segunda vez. Ainda zero? Tire o lugar: há registro guardado só como \"Brasil\"."]


# ---------- as partes do endereço ----------

def endereco(site, campos):
    return site + "?" + "&".join(f"{k}={quote(str(v), safe='')}" for k, v in campos.items() if v)


def limpa(nome):
    """O nome sem o comentário do lado: "Rita Curió (a viúva)" vira "Rita Curió", e "Pai desconhecido" vira nada."""
    nome = " ".join(re.sub(r"\(.*?\)|,.*|[\"?]", " ", str(nome or "")).split())
    return "" if NINGUEM.fullmatch(nomes.limpo(nome)) else nome


def separa(nome):
    """("José Bento", "Curió") de "José Bento de Souza Curió": o que vai em cada campo.

    O sobrenome é obrigatório na busca, e o do meio some de um papel para outro. Por isso só vai o último."""
    p = limpa(nome).split()
    while len(p) > 2 and nomes.limpo(p[-1]) in gedcom.SUFIXOS_NOME:
        p.pop()
    while len(p) > 1 and nomes.limpo(p[0]).strip(".") in nomes.TITULOS | nomes.PARTICULAS:
        p.pop(0)
    if len(p) < 2:
        return " ".join(p), ""
    corte = len(p) - (2 if len(p) > 2 and DUAS_PALAVRAS.fullmatch(nomes.limpo(" ".join(p[-2:]))) else 1)
    prenome = p[:1]
    for i in range(1, corte):
        w = nomes.limpo(p[i])
        if not (w in nomes.GRUPO or w in DEVOCAO or w in nomes.PARTICULAS and i + 1 < corte and nomes.limpo(p[i + 1]) in DEVOCAO):
            break  # daqui em diante é sobrenome
        prenome.append(p[i])
    return " ".join(prenome), " ".join(p[corte:])


def curinga(sobrenome):
    """"Menezes" vira "Mene*" e "Silva" vira "S?lva": o sinal fica onde o índice mais erra. Sem letra duvidosa, sai a vogal do fim."""
    p = grafias.pedacos(sobrenome)
    base, r = [x for x, _ in p], [x for x, _ in p]

    def junta(x):
        return re.sub(r"[?*]*\*[?*]*", "*", "".join(x))
    for i in range(len(p) - 1, 0, -1):  # do fim para o começo: é no fim que o nome mais muda
        trocas = p[i][1]
        if trocas and grafias.peso(base[i]) == 0:
            novo = [*r[:i], "?" * len(base[i]) if all(len(t) == len(base[i]) for t in trocas) else "*", *r[i + 1:]]
            certas, sinais = len(re.sub(r"[?*]", "", "".join(novo))), len(re.findall(r"[?*]+", junta(novo)))
            r = novo if certas >= (3 if sinais == 1 else 5) else r
    if r == base:
        r = [re.sub(r"[aeiou]+$", "*", "".join(r))]
    r = junta(r)
    return r.capitalize() if re.search(r"[?*]", r) and len(re.sub(r"[?*]", "", r)) >= 3 else ""


def campos(nome, de=""):
    """{q.motherGivenName, q.motherSurname} da mãe, por exemplo. Sem `de`, é a própria pessoa."""
    prenome, sobrenome = separa(nome)
    return {f"q.{de}GivenName": prenome, f"q.{de}Surname": sobrenome} if de else {"q.givenName": prenome, "q.surname": sobrenome}


def anos(fato, de, ate):
    """O índice erra o ano por pouco: com o ano certo, dois para cada lado."""
    folga = 2 if de == ate else 0
    return {f"q.{fato}LikeDate.from": de - folga, f"q.{fato}LikeDate.to": ate + folga} if de else {}


def folha(onde, frase, palavra, porque):
    """No texto completo valem uma frase e uma palavra. Com três obrigatórias, quase sempre dá erro."""
    return (f"Folha inteira (\"{frase}\"" + (f" e {palavra}" if palavra else "") + ")", porque,
            endereco(FOLHA, {"q.text": f'+"{frase}"' + (f" +{palavra}" if palavra else ""), "q.anyPlace": onde, "count": 100}))


def pelos_pais(c, pai, mae, quando, rotulo, porque):
    """Os filhos do casal, sem dizer o nome de nenhum. Às vezes o site só aceita com um sobrenome: por isso a saída vai escrita."""
    dos_pais = {**campos(pai, "father"), **campos(mae, "mother")}
    if separa(pai)[1]:
        dos_pais.pop("q.motherSurname")  # é o que mais muda, e um sobrenome basta
    return (rotulo, f"{porque}. Deu erro mesmo recarregando? Ponha {separa(pai)[1] or separa(mae)[1]} também no sobrenome da pessoa",
            endereco(REGISTROS, {**dos_pais, **quando, **({"q.birthLikePlace": c.lugar} if c.lugar else c.pais)}))


# ---------- uma receita para cada papel ----------

def nascimento(c):
    quando, onde = anos("birth", c.de, c.ate), {"q.birthLikePlace": c.lugar} if c.lugar else c.pais
    (prenome, sobrenome), pai, mae, r = separa(c.quem), separa(c.pai), separa(c.mae), []
    if sobrenome:
        r.append(("Pelo nome", "" if c.lugar else "no Brasil todo, porque falta o lugar", endereco(REGISTROS, {**campos(c.quem), **quando, **onde})))
    r += [(f"Pelo outro nome ({x})", "", endereco(REGISTROS, {**campos(x), **quando, **onde})) for x in c.outros[:1] if separa(x)[1]]
    if pai[1] or mae[1]:
        # irmão nascido há menos de 110 anos pode estar vivo: aí fica só o ano da própria pessoa
        dos_irmaos = anos("birth", c.de - 12, min(c.ate + 12, c.limite)) if c.de and c.ate <= c.limite else quando
        r.append(pelos_pais(c, c.pai, c.mae, dos_irmaos, "Só pelos pais", "traz os irmãos, e a criança que o índice deixou sem sobrenome"))
    if curinga(sobrenome):
        r.append((f"Com curinga no sobrenome ({curinga(sobrenome)})", "pega a letra que o índice trocou",
                  endereco(REGISTROS, {"q.givenName": prenome.split()[0], "q.surname": curinga(sobrenome), **quando, **onde})))
    if pai[1]:
        r.append(folha(c.estado, limpa(c.pai), mae[1] or mae[0], "no batismo antigo a criança só tem o primeiro nome, e quem aparece por extenso é o pai"))
    elif mae[1]:
        r.append(folha(c.estado, limpa(c.mae), "", "no batismo antigo a criança só tem o primeiro nome, e quem aparece por extenso é a mãe"))
    elif sobrenome:  # quem veio de fora casou e teve os filhos aqui
        r.append(folha("" if c.fora else c.estado, limpa(c.quem), "", "o casamento e os papéis dos filhos também dizem os pais"))
    return r


def casamento(c):
    quando, onde = anos("marriage", c.de, c.ate), {"q.marriageLikePlace": c.lugar} if c.lugar else c.pais
    noivo, noiva, sogra, r = separa(c.noivo), separa(c.noiva), separa(c.mae_da_noiva), []
    for titular, par, rotulo, porque in ((c.noivo, c.noiva, "Pelo noivo", ""),
                                         (c.noiva, c.noivo, "Pela noiva", "às vezes o índice só guardou um dos dois como titular")):
        if separa(titular)[1]:
            r.append((rotulo, porque, endereco(REGISTROS, {**campos(titular), **campos(par, "spouse"), **quando, **onde})))
    if noivo[1]:
        porque = ("o noivo e o sobrenome de solteira da mãe da noiva, que o assento costuma trazer" if sogra[1]
                  else "os dois na mesma folha" if noiva[0] else "o nome dele por extenso")
        r.append(folha(c.estado, limpa(c.noivo), sogra[1] or noiva[1] or noiva[0], porque))
    if c.de and c.de < c.limite and noivo[1] and noiva[0]:
        r.append(pelos_pais(c, c.noivo, c.noiva, anos("birth", c.de, min(c.ate + 25, c.limite)), "Pelos filhos do casal", "o batismo deles diz a paróquia e, muitas vezes, os avós"))
    return r


def obito(c):
    quando, onde = anos("death", c.de, c.ate), {"q.deathLikePlace": c.lugar} if c.lugar else c.pais
    (prenome, sobrenome), par, r = separa(c.quem), separa(c.par), []
    no_estado = {"q.anyPlace": c.estado} if c.estado else c.pais
    if sobrenome:
        r.append(("Pelo nome", "" if c.lugar else "no Brasil todo, porque falta o lugar", endereco(REGISTROS, {**campos(c.quem), **quando, **onde})))
    if c.mulher and par[1] and nomes.limpo(par[1]) != nomes.limpo(sobrenome):
        r.append((f"Com o sobrenome do marido ({prenome} {par[1]})", "casada, ela costuma estar assim",
                  endereco(REGISTROS, {"q.givenName": prenome, "q.surname": par[1], "q.spouseGivenName": par[0], **quando, **onde})))
    parentes = (("Pelo marido" if c.mulher else "Pela mulher", c.par), ("Pelo filho", c.filho), ("Pela filha", c.filha))
    for rotulo, parente in [x for x in parentes if separa(x[1])[1]][:1]:
        r.append((f"{rotulo} ({limpa(parente)})", "acha o papel em que o índice errou o nome de quem morreu",
                  endereco(REGISTROS, {**campos(parente), **no_estado})))
    if sobrenome and c.brasil and (c.ate or 1900) >= 1900:
        r.append(("Cemitérios do Brasil", "o sepultamento traz o dia. Ano e idade podem estar trocados",
                  endereco(REGISTROS, {**campos(c.quem), **quando, "q.deathLikePlace": c.lugar, "f.collectionId": CEMITERIOS})))
    if sobrenome:
        r.append(folha(c.estado, limpa(c.quem), par[1] or par[0], "traz também inventário e escritura"))
    do_pai, da_mae = separa(c.pai)[0], separa(c.mae)[0]
    if sobrenome and (do_pai or da_mae) and (c.ate or 1900) >= 1889:  # antes do cartório, óbito de adulto quase nunca diz os pais
        r.append(("Pelo sobrenome e pelos pais", "o índice às vezes põe o nome do pai ou da mãe no lugar do de quem morreu",
                  endereco(REGISTROS, {"q.surname": sobrenome, "q.fatherGivenName": do_pai, "q.motherGivenName": da_mae, **no_estado})))
    return r


def de_fora(c):
    """O papel de quem nasceu em Portugal ou na Itália está lá, e a chegada está aqui."""
    r = []
    if c.fora == "italia" and c.cidade:
        cidade, ano = c.cidade.split(",")[0], c.de if c.de == c.ate else ""
        r.append((f"Livros de {c.fato} de {cidade}" + (f", {ano}" if ano else ""), "no Portale Antenati, grátis e sem conta",
                  endereco(ANTENATI, {"localita": cidade, "tipologia": NO_ANTENATI[c.fato], "anno": ano})))
    do_pai = c.pai if separa(c.pai)[1] else c.quem
    if c.fora == "portugal" and c.fato == "nascimento" and separa(do_pai)[1]:
        sobrenomes = limpa(do_pai).partition(separa(do_pai)[0])[2].strip()
        quando = {"dateInitial": f"{c.de - 5}-01-01", "dateFinal": f"{c.ate + 5}-12-31"} if c.de else {}
        r.append(("Batismo no Digitarq", f"pelo sobrenome {'do pai' if do_pai == c.pai else 'da família'}, sem o nome da criança",
                  endereco(DIGITARQ, {"query": f'"{sobrenomes}"', **quando})))
    if c.fora == "portugal" and c.fato == "nascimento" and separa(c.quem)[1]:
        quando = {"dateInitial": f"{c.de}-01-01", "dateFinal": f"{c.ate + 70}-12-31"} if c.de else {}
        r.append(("Passaporte no Digitarq", "pode dizer os pais, a aldeia e quem foi junto",
                  endereco(DIGITARQ, {"query": " ".join(filter(None, ["passaporte", limpa(c.quem), c.cidade])), **quando})))
    if c.fora and c.fato == "nascimento" and c.em_sao_paulo and separa(c.quem)[1]:
        sobrenome = re.sub(r"[aeiouáéíóúâêôãõ]+$", "", separa(c.quem)[1])  # a vogal do fim muda de uma língua para outra
        r.append(("Hospedaria de São Paulo", "a família que veio junto, com idade, navio e destino",
                  endereco(HOSPEDARIA, {"sobrenome": sobrenome, "chegada": c.chegou if 1881 <= (c.chegou or 0) <= 1958 else ""})))
    return r


RECEITAS = {"nascimento": nascimento, "casamento": casamento, "óbito": obito}


def links(c):
    """[(rótulo, para que serve, endereço)], do mais certeiro para o mais aberto."""
    return (de_fora(c) + RECEITAS[c.fato](c))[:MAXIMO]


def ficha(c):
    """Alguém já fez a ficha? Na árvore coletiva muita ficha não tem lugar: por isso ele não entra."""
    r = []
    if separa(c.quem)[1]:
        r.append(("Pelo nome", "", endereco(ARVORE, {**campos(c.quem), **anos("birth", c.de, c.ate)})))
    pais = {**campos(c.pai, "father"), **campos(c.mae, "mother")} if separa(c.pai)[1] or separa(c.mae)[1] else {}
    parentes = pais or (campos(c.par, "spouse") if separa(c.par)[1] else {})
    if parentes:
        r.append(("Só pelos parentes", "acha a ficha com o nome escrito de outro jeito", endereco(ARVORE, parentes)))
    return r


def da_ficha(c, tem_codigo=False):
    """(título, situação, caso, buscas), como nos papéis. Quem já tem código pode ter outra ficha, repetida."""
    titulo = f"Há outra ficha de {limpa(c.quem)}, repetida?" if tem_codigo else f"Alguém já fez a ficha de {limpa(c.quem)}?"
    c = SimpleNamespace(**{**vars(c), "fato": "ficha na árvore coletiva"})
    return titulo, "Só é a mesma pessoa com dois dados raros que combinem. Nome igual não basta.", c, ficha(c)


# ---------- de onde vêm os nomes ----------

def caso(fato, hoje, lugar=None, **mais):
    """Tudo o que uma receita pode usar. O que ninguém sabe fica vazio."""
    lugar = lugar or {"nome": "", "regiao": ""}
    # de "talvez em Campinas ou Santos" vale o primeiro palpite: a busca também olha o estado
    cidade, regiao, uf = re.sub(r"^talvez em | ou .*", "", lugar["nome"]), lugar["regiao"], faltam.no_brasil(lugar)
    if uf and len(regiao) == 2:
        regiao = faltam.UFS[regiao.lower()].replace("-", " ").title()
    brasil = ["Brasil"] if uf and "brasil" not in nomes.limpo(regiao) else []
    fora = "" if uf is not None else next((x for x in ("italia", "portugal") if x in arquivos.apelido(regiao)), "outro")
    vazio = dict.fromkeys("quem pai mae par filho filha noivo noiva mae_da_noiva chegou de ate".split(), "")
    return SimpleNamespace(**{**vazio, "outros": [], "mulher": False, "em_sao_paulo": False, **mais}, fato=fato, limite=hoje - nomes.VIVO,
                           cidade=cidade, lugar=", ".join(filter(None, [cidade, regiao, *brasil])), estado=", ".join([regiao, *brasil]) if regiao else "",
                           brasil=uf is not None, fora=fora, pais={} if cidade or regiao else {"f.recordCountry": "Brazil"})


def da_arvore(a, pos, fato):
    """O caso de uma pessoa da árvore. De gente viva, nem o nome."""
    def nome(q):
        d = a.dono(q)
        return str(a.p[d].get("nome") or "") if q > 0 and d in a.p and d not in a.vivas and not a.e_fora(q) else ""

    def lugares(q):
        p = a.p.get(a.dono(q)) if nome(q) else None
        return [x.get("lugar") for x in (p.get("nasc"), p.get("morte"), *faltam.fatos_da_ficha(p)) if isinstance(x, dict)] if p else []

    def mulher(q):
        return a.p.get(a.dono(q), {}).get("sexo") == "F" or q > 1 and q % 2 == 1
    de, ate, _, lugar = faltam.janela(a, pos, fato)
    ele, ela = (pos & ~1, pos | 1) if pos > 1 else (0, 0)
    chegou = next((monta.ano_de(f.get("ano")) for f in faltam.fatos_da_ficha(a.p[pos]) if CHEGOU.search(str(f.get("texto") or ""))), "")
    return caso(fato, a.hoje, lugar, de=de, ate=ate, chegou=chegou or "", quem=nome(pos), outros=a.nomes(pos)[1:], mulher=mulher(pos),
                pai=nome(2 * pos), mae=nome(2 * pos + 1), par=nome(pos ^ 1), **{"filha" if mulher(pos >> 1) else "filho": nome(pos >> 1)},
                noivo=nome(ele), noiva=nome(ela), mae_da_noiva=nome(2 * ela + 1),
                em_sao_paulo=any(s and faltam.no_brasil(a.lugar(s)) == "sao-paulo" for q in (pos, pos ^ 1) for s in lugares(q)))


def solta(o, hoje):
    """Os casos de quem ainda não está em árvore nenhuma, só com o que a pessoa contou."""
    nasceu, casou, morreu = (buscas.periodo(x) or (None, None) for x in (o.nasceu, o.casou, o.morreu))
    if not morreu[0] and (nasceu[1] or hoje) > hoje - nomes.VIVO:
        sys.exit("Só entra quem já morreu. Diga o ano, com --morreu, ou um --nasceu de mais de 110 anos atrás.")
    onde = re.sub(r"(?i)(,.*),\s*bra[sz]il\s*$", r"\1", o.lugar)  # o FamilySearch põe o país depois do estado
    cidade, _, regiao = onde.rpartition(",") if "," in onde else (onde, "", "")
    lugar = {"nome": cidade.strip(), "regiao": regiao.strip()}
    if not casou[0] and nasceu[0]:
        casou = nasceu[0] + 14, nasceu[1] + 50
    if not morreu[0] and nasceu[0]:
        morreu = nasceu[0], min(nasceu[1] + 100, hoje)
    dela = {"quem": o.nome, "pai": o.pai, "mae": o.mae, "par": o.conjuge, "mulher": o.mulher, "mae_da_noiva": o.mae if o.mulher else "",
            "noivo": o.conjuge if o.mulher else o.nome, "noiva": o.nome if o.mulher else o.conjuge}
    for fato, (de, ate) in (("nascimento", nasceu), ("casamento", casou), ("óbito", morreu)):
        if fato != "casamento" or o.conjuge or o.casou:
            yield caso(fato, hoje, lugar, de=de or "", ate=ate or "", **dela)


# ---------- o que a pessoa lê ----------

def onde_foi(url):
    """O nome do site, como vai no diário de buscas."""
    if CEMITERIOS in url:
        return "FamilySearch, cemitérios"
    return next(nome for site, nome in SITES.items() if url.startswith(site))


def procurei(c):
    return f"{limpa(c.quem) or limpa(c.noivo or c.noiva)}, {c.fato}"


def dos_anos(c):
    return "" if not c.de else str(c.de) if c.de == c.ate else f"{c.de}-{c.ate}"


def anota(c, url):
    """O comando do diário. Sem ele, o faltam.py continua dizendo que ninguém procurou."""
    def entre_aspas(x):  # nome de arquivo GEDCOM alheio não vira comando
        return '"' + " ".join(re.sub(r'["`$\\]', "", x).split()) + '"'
    return " ".join(filter(None, ["python3 ferramentas/buscas.py anotar --onde", entre_aspas(onde_foi(url)), c.cidade and f"--lugar {entre_aspas(c.cidade)}",
                                  c.de and f"--anos {dos_anos(c)}", f"--procurei {entre_aspas(procurei(c))}", '--como busca --resultado "não achei"']))


def lista(achados):
    r = []
    for letra, (rotulo, porque, url) in zip("abcde", achados):
        r += [f"   {letra}) {rotulo}" + (f": {porque}" if porque else ""), f"      {url}"]
    return r


def mostra(blocos, fichas=(), sem=0):
    """O texto do terminal. blocos e fichas: (título, situação, caso, buscas); sem: papéis que não dão busca."""
    r = []
    for titulo, situacao, _, achados in fichas:
        r += [titulo, f"   {situacao}", *lista(achados), ""]
    for n, (titulo, situacao, _, achados) in enumerate(blocos, 1):
        r += [f"{n}. {titulo}", *([f"   {situacao}"] if situacao else []), *lista(achados), ""]
    if sem:
        r += [f"{sem} {'papel ficou' if sem == 1 else 'papéis ficaram'} sem endereço: o site pede um sobrenome, e não há o da pessoa, nem o dos pais, nem o do cônjuge.", ""]
    if not blocos:
        return r if sem else [*r, "Não falta nenhum papel."]
    return [*r, *DICAS, f"Procurou? Anote, achando ou não: {anota(blocos[0][2], blocos[0][3][0][2])}"]


def pagina(familia, blocos, fichas, total):
    """A mesma lista, com um botão para cada busca. "<" fechado, para um texto da família nunca fechar o bloco de dados."""
    def cartoes(blocos):
        return [{"titulo": titulo, "situacao": situacao, "procurei": procurei(c), "lugar": c.cidade, "anos": dos_anos(c),
                 "buscas": [{"rotulo": rotulo, "porque": porque, "url": url, "onde": onde_foi(url)} for rotulo, porque, url in achados]}
                for titulo, situacao, c, achados in blocos]
    dados = json.dumps({"familia": familia, "total": total, "dicas": " ".join(DICAS), "fichas": cartoes(fichas), "papeis": cartoes(blocos)},
                       ensure_ascii=False).replace("<", "\\u003c")
    return (AQUI / "links.html").read_text("utf-8").replace("/*DADOS*/", dados)


# ---------- a entrada ----------

def com_arvore(o, hoje, da_casa):
    """O que o faltam.py diz que falta, na ordem dele: (família, fichas, papéis, quantos papéis)."""
    if not (o.dados / "pessoas.json").is_file():
        sys.exit(f"Não achei {o.dados / 'pessoas.json'}. Sem árvore, diga quem é: python3 ferramentas/links.py --nome \"NOME\" --nasceu ANO --lugar \"CIDADE, ESTADO\"")
    a, fichas = faltam.Arvore(o.dados, hoje), []
    r = faltam.da_arvore(o.dados, arquivos.ler(CASA) if da_casa else [], buscas.ler(buscas.DIARIO) if da_casa else [], hoje)
    itens = r["papeis"]
    if o.pessoa:
        quem = [p["pos"] for p in r["pessoas"] if faltam.tem_nome([p["nome"]], o.pessoa) or faltam.tem_nome([o.pessoa], p["nome"])]
        if not quem:
            sys.exit(f"\"{o.pessoa}\" não está entre as pessoas que já morreram desta família.")
        itens = [i for i in itens if i["pos"] in quem or i["fato"] == "casamento" and i["pos"] ^ 1 in quem]
        fichas = [da_ficha(da_arvore(a, q, "nascimento"), bool(a.p[q].get("id"))) for q in quem]

    def papel(i):
        titulo = f"{i['titulo']} ({', '.join(x for x in (faltam.quando(i), i['lugar']) if x)})"
        return titulo, f"{i['frase'][:1].upper()}{i['frase'][1:]}.", da_arvore(a, i["pos"], i["fato"])
    return r["titulo"], fichas, map(papel, itens), len(itens)


def sem_arvore(o, hoje):
    """O mesmo, para uma pessoa só."""
    casos, nome, papeis = list(solta(o, hoje)), limpa(o.nome), []
    for c in casos:
        fato, detalhe = "Nascimento ou batismo" if c.fato == "nascimento" else c.fato.capitalize(), ", ".join(filter(None, [dos_anos(c), c.cidade]))
        papeis.append((f"{fato} de {nome}" + (f" ({detalhe})" if detalhe else ""), "", c))
    return "Sua família", [da_ficha(casos[0])], papeis, len(papeis)


def main(argv=None, hoje=None):
    hoje = hoje or datetime.date.today().year
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--dados", type=Path, default=CASA / "arvore" / "dados", help="pasta com pessoas.json")
    ap.add_argument("--pessoa", help="só o que falta de uma pessoa da árvore")
    ap.add_argument("--quantos", type=int, help="quantos papéis mostrar (5, ou 40 na página)")
    ap.add_argument("--pagina", action="store_true", help="grava uma página com um botão para cada busca")
    ap.add_argument("--saida", type=Path, help="onde gravar a página (minha-familia/links.html)")
    s = ap.add_argument_group("sem árvore")
    s.add_argument("--nome", help="uma pessoa que já morreu e ainda não está na árvore")
    for x, ajuda in (("nasceu", "ano, ou 1880-1885"), ("casou", "ano"), ("morreu", "ano"), ("lugar", "\"Vila do Ipê, Bahia\""),
                     ("pai", "só se já morreu"), ("mae", "só se já morreu"), ("conjuge", "só se já morreu")):
        s.add_argument("--" + x, default="", help=ajuda)
    s.add_argument("--mulher", action="store_true", help="procura também com o sobrenome do marido")
    o = ap.parse_args(argv)
    da_casa = o.dados.resolve() == (CASA / "arvore" / "dados").resolve()
    titulo, fichas, papeis, total = sem_arvore(o, hoje) if o.nome else com_arvore(o, hoje, da_casa)
    quantos, blocos, sem = max(o.quantos or (999 if o.pessoa or o.nome else 40 if o.pagina else 5), 1), [], 0
    for nome, situacao, c in papeis:
        if len(blocos) == quantos:
            break
        achados = links(c)
        sem += not achados
        blocos += [(nome, situacao, c, achados)] if achados else []
    fichas = [x for x in fichas if x[3]]
    if not o.pagina:
        print("\n".join(mostra(blocos, fichas, sem)))
        return
    if not o.saida and not da_casa:
        sys.exit("Estes dados não são de minha-familia/: diga onde gravar a página, com --saida.")
    saida = o.saida or CASA / "links.html"
    saida.write_text(pagina(titulo, blocos, fichas, total), "utf-8")
    print(f"Página pronta: {saida}. Abra no navegador. Ela é da família: não publique.")


if __name__ == "__main__":
    from saida import acentos
    acentos()
    main()
