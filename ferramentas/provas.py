#!/usr/bin/env python3
"""Que papel sustenta cada passo de filho para pai ou mãe.

A nota é do passo (metodos/02-prova.md). O script abre um por um e mostra em que papel guardado está escrito quem é filho
de quem, como ele foi lido e quantos são diferentes de verdade: o índice e a imagem do mesmo batismo contam uma vez.

  python3 ferramentas/provas.py                          o que pode subir de nível, o que falta conferir, o que tem um papel só
  python3 ferramentas/provas.py --pessoa "Bento Jatobá"  os papéis dos passos de uma pessoa: para o filho e para os pais
  python3 ferramentas/provas.py --ate "Simão Jatobá"     o caminho inteiro até um antepassado, e o passo que segura tudo
  python3 ferramentas/provas.py --dados exemplo/arvore/dados

Lê minha-familia/arvore/dados/, arquivos.csv e buscas.csv. Não muda nenhum arquivo e não acessa a internet. De gente viva,
nem o nome. Quem decide o nível é você, com a imagem aberta: o script não sabe se o papel é de um homônimo.
"""
import argparse
import datetime
import itertools
import json
import re
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
sys.path.insert(0, str(AQUI / "arvore"))
import arquivos  # noqa: E402
import auditar  # noqa: E402
import buscas  # noqa: E402
import faltam  # noqa: E402
import monta  # noqa: E402
import nomes  # noqa: E402

CASA = AQUI.parent / "minha-familia"
CASAL = "noiv|nubent|contraent|espos|conjug|marid"
# O que a pessoa é no papel, pelo começo do que está em "papeis". Vale a primeira que bater: "filha batizada" é a dona do papel
CLASSES = (
    ("pais", r"(?:pai|mae)s?\b"), ("avos", r"avos?\b"), ("filho", r"filh[oa]s?\b(?! (?:batizad|registrad|nascid))"), ("casal", CASAL),
    ("dono", "quem (?:(?:ja )?(?:morreu|faleceu)|nasceu|foi (?:batizad|registrad|enterrad|sepultad))|finad|batizad|registrad|nascid|recem|bebe|crianc|menin|menor|filh|falecid|defunt|mort|enterrad|sepultad|inventariad|testador|chefe|cabeca"),
    ("outro", r"padr|madr|testemunh|declarant|quem|escriv|vigari|viuv|mulher|companheir|irma|ti[oa]s?\b|sobrinh|net[oa]s?\b|bisnet|prim[oa]s?\b|genr|nora|sogr|cunhad|entead|agregad"
              r"|tutor|curador|procurador|inventariant|herdeir|vizinh|don[oa]\b|proprietari|senhor|escrav|medic|juiz|citad|afilhad"),
)
FATOS = (("batismo", "batis|batiz"), ("nascimento", "nasc|registrad"), ("casamento", f"casam|matrim|{CASAL}"), ("óbito", "obito|falec|defunt|enterr|sepult"))
# O que deixa a frase do papel mais fraca: "mãe, só com o primeiro nome", "pai?", "pai adotivo"
RESSALVA = re.compile(r"\bso (?:com|o|a)\b|primeiro nome|talvez|provavel|duvid|\?|ilegivel|rasgad|apagad|sem sobrenome|parece|pode ser|supost|adotiv|criacao")
SEM_NOME = re.compile(r"incognit|ignorad|desconhecid|ilegivel|\bnao (?:diz|declar|const|inform|sab)")
TRANSCRITO = "lido na transcrição"
FORCA = {"provado": 3, "certo": 3, "provavel": 2, "familia": 1, "pista": 0}
NIVEL = {"provado": "provado", "certo": "certo", "provavel": "provável", "familia": "memória da família", "pista": "pista"}


# ---------- o papel ----------

def classe(papel):
    """O que a pessoa é no papel: pais, avos, filho, casal, dono ("o batizado", "o falecido") ou outro. "" quando não dá para saber."""
    partes = [re.sub(r"^[oa]s? ", "", x.strip()) for x in re.split(r"[,;()/]|\be\b", nomes.limpo(str(papel or "")))]
    achadas = [next((nome for nome, comeco in CLASSES if re.match(comeco, x)), "") for x in partes]
    return next((x for x in achadas if x not in ("", "outro")), "outro" if "outro" in achadas else "")


def mulher(x):
    """Vale a palavra do papel. Quando ela não diz ("cônjuge", "chefe da família"), vale a posição na árvore."""
    t = x["papel"].lower()
    dita = re.search(r"\b(?:(m[ãa]e|avó|noiva|esposa)|pai|avô|noivo|esposo|marido)\b", t)
    return bool(dita[1]) if dita else x["quem"] % 2 == 1 if (x["quem"] or 1) > 1 else bool(re.match(r"a |\w+a\b", t))


def leitura(d):
    """(como o papel foi lido, serve de prova?). O índice e o resumo dizem onde olhar, e não provam."""
    t = nomes.limpo(str(d.get("lido") or ""))
    if not t or t.startswith("nao") or faltam.SO_INDICE.search(t):
        return ("sem dizer como foi lido" if not t else "ainda não lido" if t.startswith("nao") else "só o índice ou o resumo"), False
    return next((frase for rx, frase in (("foto|imagem|original", "lido na imagem"), ("transcri", TRANSCRITO), ("jornal", "lido no jornal")) if re.search(rx, t)), f"lido: {t}"), True


def palavras(texto):
    return re.findall(r"[^\W\d_]+", nomes.limpo(texto))


def mesmo_nome(nome, nomes_dela):
    """O primeiro nome soa igual ao de algum dos nomes dela?"""
    return any(faltam.sons(nome)[:1] == faltam.sons(n)[:1] for n in nomes_dela)


def mesmo_papel(x, y):
    """O índice e a imagem do mesmo batismo são um papel só. Duas cópias da mesma certidão também."""
    de_outro = x["donos"] and y["donos"] and not x["donos"] & y["donos"]
    if x["doc"] == y["doc"] or x["link"] and x["link"] == y["link"] and not de_outro:
        return True
    if not x["fato"] or x["fato"] != y["fato"] or not x["donos"] & y["donos"] or len(x["donos"]) == len(y["donos"]) and x["donos"] != y["donos"]:
        return False
    if x["fato"] in ("batismo", "nascimento"):  # só se nasce uma vez
        return True
    imagens = x["imagem"] and y["imagem"]
    if imagens and x["dia"] and y["dia"]:  # o casamento da igreja e o do cartório são dois papéis
        return x["dia"] == y["dia"]
    return not x["ano"] or not y["ano"] or abs(x["ano"] - y["ano"]) <= (0 if imagens else 2)  # o índice erra a data


def separa(achados):
    """Junta as cópias. Cada item que sobra é um papel diferente, com a melhor leitura na frente."""
    grupos = []
    for x in sorted(achados, key=lambda x: (not x["imagem"], not x["dia"])):  # o que tem data vem antes: um índice sem ela não junta dois casamentos
        dele = next((g for g in grupos if any(mesmo_papel(x, y) for y in g)), None)
        if dele:
            dele.append(x)
        else:
            grupos.append([x])
    r = []
    for g in grupos:
        melhor = min(g, key=lambda x: (not x["firme"], not x["imagem"]))
        r.append({**{k: melhor[k] for k in ("titulo", "diz", "lido", "firme", "imagem", "ressalva")}, "copias": len({x["doc"] for x in g}) - 1})
    return sorted(r, key=lambda x: (not x["firme"], not x["imagem"]))


# ---------- a árvore ----------

def esconde(pasta, a):
    """A regra da página (monta.Esconde): o nome de quem pode estar vivo vira "uma pessoa viva" em qualquer texto."""
    vivos, mortos = {}, set()

    def anota(x, vivo):
        for n in (str(n) for n in (x.get("nome"), *monta.lista(x.get("outros_nomes"))) if n):
            if not SEM_NOME.search(nomes.limpo(n)):
                vivos.setdefault(n, x.get("sexo")) if vivo else mortos.add(n)

    def parentes(y):
        anota(y, y["vivo"])
        for z in (z for k in monta.DENTRO for z in monta.lista(y.get(k))):
            parentes(z)

    for x in monta.fichas(monta.le(Path(pasta), "pessoas.json", "pessoas", []), "pessoas", "", []):
        q = x["pos"] if isinstance(x.get("pos"), int) and not isinstance(x["pos"], bool) and x["pos"] > 0 else 1
        # o ramo que a família deixou de fora também conta
        anota(x, a.dono(q) in a.vivas if a.p.get(q, {}).get("nome") == x.get("nome") else x.get("vivo") is True or monta.parece_viva_grupo([{**x, "pos": q}], a.docs, a.hoje))
        for y in (y for k in monta.DE_LADO for y in monta.fichas_de(x, k)):
            parentes(monta.parente(y, monta.ger(q), a.hoje, [], vivos))
    de_lado, falecidos = monta.quem_vive(pasta, a.hoje)  # e os de parentes.json e anotados.json
    for n, sexo in de_lado.items():
        anota({"nome": n, "sexo": sexo}, True)
    mortos |= falecidos
    for d in a.docs:  # quem só aparece no papel: vale a data dele
        ano = monta.ano_de(d.get("ano"))
        for x in donos(d):
            if not x["quem"]:
                anota(x, "bito" not in str(d.get("tipo")) and not (ano and ano <= a.hoje - nomes.VIVO))
    lugares = {str(v) for x in a.lugares.values() for v in (x.get("nome"), x.get("regiao")) if v}
    return monta.Esconde({n: s for n, s in vivos.items() if n not in mortos}, mortos, lugares)


def donos(d):
    """De quem é o papel: o batizado, os noivos, o falecido."""
    return next((r for r in ([x for x in d["papeis"] if x["classe"] == k] for k in ("dono", "casal", "")) if r), [])


class Provas:
    """A árvore, com o que cada papel guardado diz de quem é filho de quem."""

    def __init__(self, pasta, hoje, indice=(), diario=()):
        self.a = a = faltam.Arvore(pasta, hoje)
        for d in a.docs:
            d["papeis"] = [{**x, "papel": str(x.get("papel") or ""), "nome": str(x.get("nome") or ""), "classe": classe(x.get("papel")), "quem": self.quem(x.get("pos"))}
                           for x in monta.lista(d.get("papeis")) if isinstance(x, dict)]
        self.esconde = esconde(pasta, a)
        self.vivos = {p[0] for p in map(palavras, self.esconde.vivos) if p}
        self.ligados, self.citam, self.lugares, self.acima, self.ajudam = {}, {}, {}, {}, {}
        self.descartados = [str(x["nome"]) for x in monta.fichas(monta.le(Path(pasta), "pessoas.json", "pessoas", []), "descartados", "", []) if x.get("nome")]
        self.por_slug = {d["slug"]: d for d in a.docs if isinstance(d.get("slug"), str)}
        for d in a.docs:
            for x in d["papeis"]:
                self.citam.setdefault(x["quem"], {})[id(d)] = d
            for y, x in self.filiacoes(d):
                if x["quem"] or x["nome"] and not SEM_NOME.search(nomes.limpo(x["nome"])):  # "pai incógnito" não é ninguém
                    self.ligados.setdefault(y["quem"], []).append((d, y, x))
        for q in sorted(a.p):
            self.lugares.setdefault(a.dono(q), []).append(q)
            while q > 1:
                q >>= 1
                self.acima[q] = self.acima.get(q, 0) + 1
        self.papeis = faltam.da_arvore(pasta, indice, diario, hoje)["papeis"]
        for i in self.papeis:  # já vem do que mais ajuda para o que menos ajuda
            lugar = faltam.janela(a, i["pos"], i["fato"])[3]
            for q in faltam.nomeados(a, i["pos"], i["fato"], i["de"], i["ate"], lugar, i["extra"]):
                if q != i["pos"] ^ 1:  # o casamento diz de quem os noivos são filhos, e não que filhos tiveram
                    self.ajudam.setdefault(q, []).append(f"{i['titulo']} ({', '.join(x for x in (faltam.quando(i), i['lugar']) if x)})")

    # ----- o que está escrito

    def quem(self, pos):
        return self.a.dono(pos) if isinstance(pos, int) and not isinstance(pos, bool) and pos > 0 else None

    def nomes(self, x):
        return self.a.nomes(x["quem"]) if x["quem"] in self.a.p else [x["nome"]]

    def filiacoes(self, d):
        """[(filho, pai ou mãe)] que o papel diz. Estarem os dois no mesmo papel não basta."""
        por, r = {k: [x for x in d["papeis"] if x["classe"] == k] for k in ("pais", "avos", "filho", "casal", "dono", "")}, []
        for x in por["pais"]:
            de = re.search(r"\b(?:pai|m[ãa]e) d([aeo])s? (\w+)", x["papel"], re.I)
            if de and de[2][0].isupper():  # "pai de Gaspar"
                deles = [y for y in d["papeis"] if y is not x and mesmo_nome(de[2], self.nomes(y))]
            elif de and classe(de[2]) == "casal":  # "pai da noiva" é pai dela, e não do noivo
                deles = [y for y in por["casal"] if mulher(y) == (de[1].lower() == "a")]
            elif de and classe(de[2]) == "outro":  # "pai da madrinha"
                deles = []
            else:
                deles = por["dono"] or (por["casal"] if len(por["casal"]) == 1 else []) or por["filho"] or por[""]
            r += [(y, x) for y in deles]
        for x in por["avos"]:  # o registro de nascimento diz os quatro
            lado = re.search("matern|patern", nomes.limpo(x["papel"]))
            deles = [y for y in por["pais"] if lado and mulher(y) == (lado[0] == "matern")]
            de = re.search(r"\bd[ao] (noiv[ao])\b", nomes.limpo(x["papel"]))
            if de:  # no casamento há dois pais: "avô paterno da noiva" é pai do pai dela, e não do pai do noivo
                deles = [y for y in deles if re.search(rf"\bd[ao] {de[1]}\b", nomes.limpo(y["papel"]))]
            r += [(y, x) for y in deles if len(deles) == 1]
        cabeca = por["dono"] or ([] if por["pais"] else por[""])  # "o falecido" e "filha", "chefe da família" e "filho"
        return r + [(y, x) for x in cabeca for y in por["filho"] if len(cabeca) == 1]

    # ----- o que se pode mostrar

    def sem_vivo(self, texto):
        t = str(texto or "")
        return self.esconde.texto(t) if self.vivos & set(palavras(t)) else t

    def titulo(self, d):
        """O nome do papel, com o ano e sem nome de gente viva. O dono dele pode ser o neto que tem o nome do avô."""
        t, ano = str(d.get("titulo") or d.get("slug") or "papel sem título"), monta.ano_de(d.get("ano"))
        t = "Papel de uma pessoa viva" if any(x["quem"] in self.a.vivas for x in donos(d)) else self.sem_vivo(t)
        return t if not ano or str(ano) in t else f"{t} ({ano})"

    def escrito(self, c, d, x):
        """O nome que o papel dá ao pai ou à mãe de c. "" quando ainda pode ser gente viva: sem óbito e com menos de 110 anos."""
        if x["quem"] in self.a.p:
            return "" if x["quem"] in self.a.vivas else self.a.nome(x["quem"])
        nasceu, mais_ou_menos = faltam.ano(self.a.p[c].get("nasc"), self.a.p[c].get("anos"))
        anos = [monta.ano_de(d.get("ano")), nasceu and nasceu - 12 + 5 * mais_ou_menos]
        return x["nome"] if "falecid" in nomes.limpo(x["papel"]) or any(n and n <= self.a.hoje - nomes.VIVO for n in anos) else ""

    # ----- os passos

    def passos(self):
        """As posições dos passos entre gente que já morreu."""
        a = self.a
        return [q for q in sorted(a.p) if q > 1 and q >> 1 in a.p and a.dono(q) not in a.vivas and a.dono(q >> 1) not in a.vivas]

    def e_ela(self, q, x):
        """(o papel fala da pessoa que está na árvore?, ressalva)"""
        dela = self.a.nomes(q)
        if x["quem"] or not self.a.p[q].get("nome") or faltam.tem_nome(dela, x["nome"]):
            return x["quem"] in (q, None), ""
        return mesmo_nome(x["nome"], dela), f"lá está escrito {x['nome']}"  # "Maria de Jesus" e "Maria Curió" podem ser a mesma

    def descartado(self, x):
        """A família já viu que este nome era engano: ele não volta."""
        return not x["quem"] and any(faltam.tem_nome([n], x["nome"]) for n in self.descartados)

    def achado(self, d, y, x, ressalva):
        """Um papel que diz o passo, com o que serve para saber se é cópia de outro."""
        (lido, imagem), dele = leitura(d), donos(d)
        tipo, link = nomes.limpo(str(d.get("tipo") or "")), str(d.get("link") or "").rstrip("/")
        if "certid" in tipo:  # não diz de quê: quem diz é o dono do papel
            tipo = " ".join(nomes.limpo(o["papel"]) for o in dele)
        ressalva = ressalva or next((t for t in (x["papel"], y["papel"]) if RESSALVA.search(nomes.limpo(t))), "")
        return {"doc": id(d), "titulo": self.titulo(d), "diz": self.sem_vivo(x["papel"]), "lido": lido, "imagem": imagem, "ressalva": ressalva, "firme": imagem and not ressalva,
                "link": link.split("?")[0] if "ark:/" in link else link, "fato": next((fato for fato, rx in FATOS if re.search(rx, tipo)), ""),
                "donos": {o["quem"] or nomes.limpo(o["nome"]) for o in dele}, "dia": auditar.data_exata(d.get("data")), "ano": monta.ano_de(d.get("ano"))}

    def passo(self, q):
        """O que os papéis guardados dizem do passo de q para o filho."""
        a, c, dele, p = self.a, self.a.dono(q >> 1), self.a.dono(q), self.a.p[q]
        dizem, discorda, vistos = [], [], set()
        for d, y, x in self.ligados.get(c, []):
            if mulher(x) == (q % 2 == 1):
                vistos.add(id(d))
                e_ela, ressalva = self.e_ela(dele, x)
                if e_ela:
                    dizem.append(self.achado(d, y, x, ressalva))
                elif not self.descartado(x):
                    discorda.append(f"{self.titulo(d)}, {leitura(d)[0]}: \"{self.sem_vivo(x['papel'])}\" é {self.escrito(c, d, x) or 'outra pessoa'}")
        prova = p.get("passo") if isinstance(p.get("passo"), dict) else {}
        os_dois = {k: d for k, d in self.citam.get(c, {}).items() if k in self.citam.get(dele, {})}
        os_dois.update({id(d): d for d in (self.por_slug.get(str(s)) for s in monta.lista(prova.get("docs"))) if d})
        return {"pos": q, "nome": a.nome(dele), "parente": "mãe" if q % 2 else "pai", "filho": a.nome(c), "nivel": p.get("nivel") if p.get("nivel") in FORCA else "familia",
                "papeis": separa(dizem), "discorda": discorda, "nao_dizem": [self.titulo(d) for k, d in os_dois.items() if k not in vistos], "acima": self.acima.get(dele, 0),
                **{k: self.sem_vivo(prova.get(k)) for k in ("por_que", "contra", "falta")}, "ajudam": self.ajudam.get(q, [])[:2]}

    def fora_da_arvore(self):
        """Pai ou mãe que já está em um papel guardado e ainda não está na árvore."""
        r = []
        for c in self.a.mortos():
            for g in (2 * c, 2 * c + 1):
                if not self.a.e_fora(g) and not (self.a.p.get(g) or {}).get("nome"):
                    d, x = next(((d, x) for d, _, x in self.ligados.get(c, []) if x["nome"] and mulher(x) == (g % 2 == 1) and not self.descartado(x)), (None, None))
                    if d:
                        r.append({"pos": g, "imagem": leitura(d)[1], "parente": "mãe" if g % 2 else "pai", "filho": self.a.nome(c), "nome": self.escrito(c, d, x), "titulo": self.titulo(d), "lido": leitura(d)[0]})
        return r

    def caminhos(self, d, vistos=()):
        """As posições de cada passo, da raiz até a pessoa. Com casamento entre parentes há mais de um caminho."""
        lugares = self.lugares.get(d, [d])
        if 1 in lugares:
            yield []
        for q in lugares:
            c = self.a.dono(q >> 1) if q > 1 else d
            if c not in (*vistos, d):
                for antes in self.caminhos(c, (*vistos, d)):
                    yield [*antes, q]


# ---------- o que a pessoa lê ----------

def situacao(p):
    """Quando o nível diz uma coisa e os papéis dizem outra. "" quando está tudo de acordo."""
    firmes = [x for x in p["papeis"] if x["firme"]]
    if p["discorda"]:
        return "discorda"
    if FORCA[p["nivel"]] < 3:
        return "sobe" if firmes else "abre" if any(not x["imagem"] and not x["ressalva"] for x in p["papeis"]) else ""
    if p["nivel"] == "certo":  # a família conhece a pessoa, mesmo sem papel
        return ""
    return "confere" if not firmes else "abre_imagem" if all(x["lido"] == TRANSCRITO for x in firmes) else "um" if len(p["papeis"]) == 1 else ""


def fala(p):
    return f"{p['nome']}, {p['parente']} de {p['filho']}"


def os_papeis(p):
    r = []
    for x in p["papeis"]:
        extra = ([x["ressalva"]] if x["ressalva"] not in ("", x["diz"]) else []) + ([f"mais {x['copias']} {'cópia' if x['copias'] == 1 else 'cópias'} do mesmo papel"] if x["copias"] else [])
        r.append(f"     {x['titulo']}, {x['lido']}: \"{x['diz']}\"" + (f" ({'; '.join(extra)})" if extra else ""))
    r += [f"     Discorda: {x}" for x in p["discorda"]]
    return r or [f"     {x}: não está escrito nele que um é filho do outro." for x in p["nao_dizem"]] or ["     Nenhum papel guardado diz isso."]


def notas(p, *quais):
    provado = FORCA[p["nivel"]] == 3 and any(x["firme"] for x in p["papeis"])
    rotulos = {"por_que": "A ficha diz", "contra": "Pesa contra", "falta": "Falta", "ajudam": "Outro papel que pode dizer" if provado else "Papel que pode resolver"}
    return [f"     {rotulos[k]}: {'; '.join(p[k]) if isinstance(p[k], list) else p[k]}" for k in quais if p[k]]


def resumo(titulo, passos, novos, quantos):
    if not passos:
        return [f"{titulo}: ainda não há dois antepassados que já morreram, um filho do outro."]
    n, provam = len(passos), [p for p in passos if any(x["firme"] for x in p["papeis"])]
    outros = sum(bool(p["papeis"]) for p in passos) - len(provam)
    r = [f"{titulo}: {n} {'passo' if n == 1 else 'passos'} de filho para pai ou mãe, entre gente que já morreu.",
         f"  {len(provam)} com papel lido que diz isso, {sum(len(p['papeis']) > 1 for p in provam)} deles com mais de um papel diferente; {outros} só com índice, resumo ou ressalva; "
         f"{n - len(provam) - outros} sem papel que diga."]

    def lista(cabeca, itens, depois=""):
        if itens:
            r.extend(["", f"{cabeca}: {len(itens)}", *(linha for i in itens[:quantos] for linha in i)])
            r.extend([f"  e mais {len(itens) - quantos}. Para ver: --quantos {len(itens)}"] if len(itens) > quantos else [])
            r.extend([depois] if depois else [])
    grupos = {x: sorted((p for p in passos if situacao(p) == x), key=lambda p: (-p["acima"], p["pos"])) for x in ("discorda", "sobe", "abre", "confere", "abre_imagem", "um")}
    lista("JÁ ESTÁ NO PAPEL, E AINDA NÃO ESTÁ NA ÁRVORE",
          [[f"  {x['parente']} de {x['filho']}: {x['nome'] or 'o nome está lá, e pode ser de gente viva'}. {x['titulo']}, {x['lido']}."] for x in novos])
    lista("OS PAPÉIS DISCORDAM", [[f"  {fala(p)}", *os_papeis(p)] for p in grupos["discorda"]])
    lista("O PAPEL ESTÁ EM CASA, E O NÍVEL PODE SUBIR", [[f"  {fala(p)}: está como {NIVEL[p['nivel']]}.", *os_papeis(p), *notas(p, "contra")] for p in grupos["sobe"]])
    lista("FALTA SÓ ABRIR A IMAGEM", [[f"  {fala(p)}: está como {NIVEL[p['nivel']]}.", *os_papeis(p), *notas(p, "contra")] for p in grupos["abre"]])
    lista("ESTÁ COMO PROVADO, E NENHUM PAPEL LIDO DIZ ISSO", [[f"  {fala(p)}", *os_papeis(p), *notas(p, "por_que")] for p in grupos["confere"]],
          "  O papel diz, e só falta anotar? Complete \"papeis\" em documentos.json: ferramentas/arvore/README.md")
    lista("PROVADO, MAS LIDO SÓ NA TRANSCRIÇÃO", [[f"  {fala(p)}", *os_papeis(p)] for p in grupos["abre_imagem"]],
          "  Abra a imagem e confira o nome. Foi a máquina que transcreveu? Troque \"lido\" por \"transcrição automática\", que não conta como prova.")
    lista("PROVADO, COM UM PAPEL SÓ. Já vale; um segundo protege quem está acima",
          [[f"  {fala(p)}" + (f" ({p['acima']} acima)" if p["acima"] else ""), *os_papeis(p), *notas({**p, "ajudam": p["ajudam"][:1]}, "ajudam")] for p in grupos["um"]])
    return [*r, "", "Quem decide é você, com a imagem aberta. O script não sabe se o papel é de um homônimo."]


def caminho(prov, posicoes):
    """(quanto vale, linhas). O caminho vale o que vale o passo mais fraco."""
    a, r, vale, mortos = prov.a, [], [], set(prov.passos())
    for n, q in enumerate(posicoes, 1):
        if q not in a.p:
            vale.append((-1, 0, n, None))
            r.append(f"  {n}. Falta uma pessoa aqui: a posição {q} não está na árvore.")
        elif q not in mortos:
            nivel = a.p[q].get("nivel") if a.p[q].get("nivel") in FORCA else "certo"
            vale.append((FORCA[nivel], 9, n, None))
            r.append(f"  {n}. Passo de gente viva: {NIVEL[nivel]}. Quem sabe é a família.")
        else:
            p = prov.passo(q)
            vale.append((FORCA[p["nivel"]], sum(x["firme"] for x in p["papeis"]), n, p))
            r += [f"  {n}. {fala(p)}: {NIVEL[p['nivel']]}.", *os_papeis(p)]
    forca, firmes, n, p = min(vale, key=lambda x: x[:3])
    nota = {2: "provável", 1: "memória da família", 0: "pista"}.get(forca, "nada ainda, porque falta gente no meio")
    nota = "Todos estão provados ou certos." if forca == 3 else f"O caminho vale o que vale o passo mais fraco: {nota}."
    r = [f"{len(posicoes)} {'passo' if len(posicoes) == 1 else 'passos'}. {nota}", *r]
    return (forca, firmes), r + ([f"  {'O passo com menos papel' if forca == 3 else 'O passo que segura tudo'} é o {n}, {fala(p)}.", *notas(p, "contra", "falta", "ajudam")] if p else [])


def main(argv=None, hoje=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--dados", type=Path, default=CASA / "arvore" / "dados", help="pasta com pessoas.json")
    ap.add_argument("--quantos", type=int, default=8, help="quantos mostrar em cada lista (8)")
    modo = ap.add_mutually_exclusive_group()
    modo.add_argument("--pessoa", help="os papéis dos passos de uma pessoa")
    modo.add_argument("--ate", help="o caminho inteiro até um antepassado")
    modo.add_argument("--json", action="store_true", help="imprime todos os passos em JSON")
    o = ap.parse_args(argv)
    if not (o.dados / "pessoas.json").is_file():
        sys.exit(f"Não achei {o.dados / 'pessoas.json'}. Este script lê a árvore: veja ferramentas/arvore/README.md")
    da_casa = o.dados.resolve() == (CASA / "arvore" / "dados").resolve()
    prov = Provas(o.dados, hoje or datetime.date.today().year, *((arquivos.ler(CASA), buscas.ler(buscas.DIARIO)) if da_casa else ()))
    a, nome, partes, quantos = prov.a, o.pessoa or o.ate, [], max(o.quantos, 1)
    if not nome:
        passos = [prov.passo(q) for q in prov.passos()]
        print(json.dumps({"passos": [{**p, "situacao": situacao(p)} for p in passos], "fora_da_arvore": prov.fora_da_arvore()}, ensure_ascii=False, indent=1) if o.json
              else "\n".join(resumo(a.titulo, passos, prov.fora_da_arvore(), quantos)))
        return
    quem = [q for q in a.mortos() if q > 1 and faltam.tem_nome([nome], " ".join(a.nomes(q)))]
    if not quem:
        sys.exit(f"\"{nome}\" não está entre os antepassados que já morreram desta família.")
    mortos = set(prov.passos())
    for d in quem:
        if o.ate:
            todos = sorted((caminho(prov, x) for x in itertools.islice(prov.caminhos(d), 50) if x), key=lambda x: x[0], reverse=True)
            dois_ramos = ["Está em mais de um ramo. Basta um caminho ficar de pé; o melhor vem primeiro."] if len(todos) > 1 else []
            partes.append([f"ATÉ {a.nome(d)}" + (f" ({a.p[d]['anos']})" if a.p[d].get("anos") else ""), *dois_ramos])
            partes += [linhas for _, linhas in todos[:quantos]]
        else:
            for p in map(prov.passo, [q for q in (*prov.lugares[d], 2 * d, 2 * d + 1) if q in mortos]):
                resolvido = FORCA[p["nivel"]] == 3 and not situacao(p)
                partes.append([f"{fala(p)}: {NIVEL[p['nivel']]}.", *os_papeis(p), *notas(p, "por_que", "contra", "falta", *([] if resolvido else ["ajudam"]))])
    print("\n\n".join("\n".join(x) for x in partes) or "Os passos desta pessoa são de gente viva: quem sabe é a família.")


if __name__ == "__main__":
    from saida import acentos
    acentos()
    main()
