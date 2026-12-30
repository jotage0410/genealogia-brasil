#!/usr/bin/env python3
"""O que a pesquisa já achou e ainda falta levar para o FamilySearch.

  python3 ferramentas/lancar.py                  a fila: quem tem novidade, o que entra e com que certeza
  python3 ferramentas/lancar.py fila --quantos 50
  python3 ferramentas/lancar.py ficha "NOME"     o texto de cada campo de uma pessoa, pronto para copiar e colar
  python3 ferramentas/lancar.py pagina           uma página com botão de copiar em cada campo, para a pessoa lançar ela mesma
  python3 ferramentas/lancar.py feito "NOME" D1 F1 --antes "1850"      anota no diário o que entrou, com o valor de antes
  python3 ferramentas/lancar.py feito "NOME" tudo --codigo CÓDIGO      a ficha era nova: guarda o código que o site deu
  python3 ferramentas/lancar.py feito "NOME" P --ja-estava --codigo CÓDIGO      outro parente já tinha feito a ficha

Lê a árvore (minha-familia/arvore/dados/) e o índice de papéis (minha-familia/arquivos.csv). Só escreve no diário,
minha-familia/LANCAMENTOS.md, e na página, minha-familia/lancar.html. Não acessa a internet e não escreve no site: quem
lança é a pessoa, ou o Claude depois do sim dela (roteiro lancar).

Gente viva, ou que pode estar viva, não entra, nem dentro dos textos. Pista também não: ela não vai para a árvore.
"""
import argparse
import datetime
import hashlib
import json
import os
import re
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
sys.path.insert(0, str(AQUI / "arvore"))
import arquivos  # noqa: E402
import faltam  # noqa: E402
import gedcom  # noqa: E402
import monta  # noqa: E402
import nomes  # noqa: E402
import tabela_csv  # noqa: E402

CASA = AQUI.parent / "minha-familia"
MODELO = AQUI.parent / "modelos" / "LANCAMENTOS.md"
FICHA = "https://www.familysearch.org/pt/tree/person/details/"
CODIGO = re.compile(r"[A-Z0-9]{4}-[A-Z0-9]{2,4}")
GRUPOS = {"A": "provado", "B": "provável, entra com alerta"}
LIDO = {"foto": "Lido na imagem do original.", "jornal": "Lido no jornal.", "transcricao": "Lido na transcrição, sem conferir na imagem.",
        "resumo": "Visto só no índice ou no resumo, sem abrir a imagem.", "livro": "Lido em livro."}
# O que cada papel prova de quem é o dono dele. Dos outros citados, só o nome
MARCAR = {"nascimento": "nome, sexo e nascimento", "batismo": "nome, sexo e batismo", "casamento": "nome. O casamento se marca no quadro do casal", "óbito": "nome e falecimento"}
EVENTOS = [("Imigração", re.compile(r"\b(?:cheg|desembarc|embarc|emigr|imigr)", re.I)), ("Residência", re.compile(r"\b(?:mora|muda|vai para|volta para|vive em)", re.I)),
           ("Ocupação", re.compile(r"\b(?:nomead|trabalh|empreg|abre|profiss|of[íi]cio|contratad|aposent)", re.I))]
NASCE, BATIZA, MORRE = (re.compile(x, re.I) for x in (r"(?:nasce|nasceu)\b", r"(?:é |foi )?batizad", r"(?:morre|morreu|falece|faleceu)\b"))
DO_FILHO = re.compile(r"(?:batiza|registra|enterra|perde|casa a)\b.*\b(?:filh|net)[oa]", re.I)  # é da vida do filho, e não um evento dela
ORDEM = "PLNDFEAH"
# O que havia antes, quando não há dúvida. Data, nome, alerta e história podem estar escritos: aí é preciso olhar
JA_ESTAVA = "já estava assim"
ANTES = {"P": "não existia", "L": "sem ligação", "F": "sem esta fonte", "E": "sem este evento"}
# Em arquivos.csv: o que não é registro de ninguém, e o papel de quem vem primeiro na linha
SEM_FONTE = {"foto", "retrato", "audio", "conversa", "livro", "indice"}
DONO = {"nascimento": ("registrado", "registrada"), "casamento": ("noivo", "noiva"), "óbito": ("falecido", "falecida")}
COLUNAS = ["#", "Dia", "Ficha", "Mudança", "Antes", "Fonte"]
O_PLURAL = {"dado": "dados", "fonte": "fontes", "evento": "eventos", "ligação": "ligações"}


def data(texto, ano=None):
    """"12/11/1899, em Juiz de Fora" vira "12 de novembro de 1899": por extenso, ninguém troca o dia pelo mês."""
    # "antes de 1907" com o ano 1906 ao lado continua "antes de 1907": o ano solto só vale se o texto não tiver nenhum
    _, exata, frase = gedcom.parse_data_ged(gedcom.para_data_ged(texto=texto, ano=None if monta.ano_de(str(texto or "")) else ano))
    if exata and exata.count("/") == 2:
        d, m, a = exata.split("/")
        return f"{int(d)}{'º' if d == '01' else ''} de {gedcom.MESES_PT[int(m)]} de {a}"
    return frase


class Fila:
    """O que cada falecido da árvore tem para levar. `pessoas` é {posição: [itens]}, com o que já foi e o que falta."""

    def __init__(self, pasta, diario="", hoje=None, indice=()):
        self.hoje, self.escondidos = hoje or faltam.HOJE, 0
        self.a, self.trocas = faltam.Arvore(pasta, self.hoje), 0
        self.a.docs += self._do_indice(indice)
        self.esconde = self._esconde(pasta)
        self.soltos = self._soltos()
        # quase nenhum texto cita gente viva: só passa pela conta comprida o que tem o primeiro nome de alguém
        self.primeiros = re.compile("|".join(sorted({re.escape(nomes.limpo(v).split()[0]) for v in self.esconde.vivos if v.split()})) or r"(?!)")
        self.ja_limpos = {}
        self.docs = {d["slug"]: d for d in self.a.docs if d.get("slug") and not self._de_gente_viva(d)}
        self.citam_vivos = {s for s, d in self.docs.items() if self._vivos_no_papel(d)}
        self.papeis = self._papeis()
        self.pistas = sum(self._pista(q) for q in self.a.mortos())
        levam = [q for q in self.a.mortos() if not self._pista(q)]
        self.xaras = [nomes.limpo(self.a.nome(q)) for q in levam]
        self.linhas = {q: [x for x in lancados(diario) if self._e_dela(x["Ficha"], q)] for q in levam}
        self.pessoas = {q: self._itens(q) for q in levam}
        for q, itens in self.pessoas.items():
            for i in itens:
                # vale a linha mais nova. Se o que está lá não é o que a pesquisa sabe hoje, o item volta para a fila
                la = next((x["Mudança"][len(celula(i["titulo"])) + 2:].strip() for x in reversed(self.linhas[q]) if o_mesmo(x["Mudança"], i)), None)
                i["mudou"] = la if la and nomes.limpo(la) != nomes.limpo(valor(i)) else ""
                i["feito"] = la is not None and not i["mudou"]

    # ---------- quem não pode aparecer ----------

    def _esconde(self, pasta):
        """Tira de qualquer texto o nome de quem está vivo, com a mesma regra da página sem vivos."""
        a, vivos, mortos = self.a, {}, set()

        def anota(x):
            if x["vivo"]:
                vivos[str(x["nome"])] = x.get("sexo")
            else:
                mortos.add(str(x["nome"]))
            for k in monta.DENTRO:
                for y in monta.lista(x.get(k)):
                    anota(y)

        for p in monta.fichas(monta.le(Path(pasta), "pessoas.json", "pessoas", []), "pessoas", "pessoas.json", []):
            pos = p.get("pos")
            if not isinstance(pos, int) or isinstance(pos, bool) or pos < 1 or not p.get("nome"):
                continue
            dela = [str(p["nome"]), *map(str, monta.lista(p.get("outros_nomes")))]
            if p.get("vivo") is True or (a.dono(pos) in a.vivas if pos in a.p else monta.parece_viva(p, a.docs, self.hoje)):
                vivos.update(dict.fromkeys(dela, p.get("sexo")))
            else:
                mortos.update(dela)
            for campo in monta.DE_LADO:  # vale também o ramo que a família deixou de fora
                for x in monta.fichas_de(p, campo):
                    anota(monta.parente(x, monta.ger(pos), self.hoje, [], vivos))
        de_lado, falecidos = monta.quem_vive(pasta, self.hoje)  # e os de parentes.json e anotados.json
        vivos = {**de_lado, **vivos}
        mortos |= falecidos
        return monta.Esconde(vivos, mortos, {str(x[k]) for x in a.lugares.values() for k in ("nome", "regiao") if x.get(k)})

    def _solto(self, d, x):
        """O nome de quem só aparece no papel, sem estar na árvore, e pode estar vivo. Criança nasceu no ano dele; os outros já eram grandes."""
        nome, papel, ano = str(x.get("nome") or ""), str(x.get("papel") or ""), monta.ano_de(d.get("ano"))
        if not nome or isinstance(x.get("pos"), int) or nome in self.esconde.mortos or faltam.FATOS["óbito"][1].match(papel):
            return ""
        nasceu = ano and (ano if faltam.FATOS["nascimento"][1].match(papel) else ano - 14)
        return nome if not nasceu or nasceu > self.hoje - nomes.VIVO else ""

    def _soltos(self):
        achados = {self._solto(d, x) for d in self.a.docs for x in monta.lista(d.get("papeis")) if isinstance(x, dict)} - {""}
        return re.compile(r"(?<!\w)(?:" + "|".join(re.escape(x) for x in sorted(achados, key=len, reverse=True)) + r")(?!\w)", re.I) if achados else None

    def _vivos_no_papel(self, d):
        """[(o que é nesse papel, está na árvore?)] de cada pessoa viva, ou que pode estar."""
        return [(str(x.get("papel") or ""), na_arvore) for x in monta.lista(d.get("papeis")) if isinstance(x, dict)
                for na_arvore in [isinstance(x.get("pos"), int) and self.a.dono(x["pos"]) in self.a.vivas] if na_arvore or self._solto(d, x)]

    def _de_gente_viva(self, d):
        """O nascimento ou o casamento de quem está vivo não vira fonte na ficha do pai, que é pública. O casamento de um falecido
        com alguém que não está na árvore entra na ficha dele, e o nome do outro some."""
        def dono(papel, *fatos):
            return any(faltam.FATOS[f][1].match(papel) for f in fatos)
        de_falecido = any(isinstance(x, dict) and isinstance(x.get("pos"), int) and self.a.dono(x["pos"]) not in self.a.vivas and dono(str(x.get("papel") or ""), "casamento") for x in monta.lista(d.get("papeis")))
        return any(dono(papel, "nascimento") or dono(papel, "casamento") and (na_arvore or not de_falecido) for papel, na_arvore in self._vivos_no_papel(d))

    def _pista(self, pos):
        """Ela é uma pista, ou está acima de uma?"""
        return any((self.a.p.get(self.a.dono(pos >> i)) or {}).get("nivel") == "pista" for i in range(pos.bit_length()))

    def limpo(self, texto):
        texto = " ".join(str(texto or "").split())
        if texto not in self.ja_limpos:
            limpo, n = self.soltos.subn("outra pessoa", texto) if self.soltos else (texto, 0)
            antes = self.esconde.trocas
            limpo = self.esconde.texto(limpo) if self.primeiros.search(nomes.limpo(limpo)) else limpo
            self.ja_limpos[texto] = limpo, n + self.esconde.trocas - antes
        limpo, n = self.ja_limpos[texto]
        self.trocas += n
        return limpo

    # ---------- os papéis que estão guardados, mas não na árvore ----------

    def _do_indice(self, linhas):
        """As linhas de arquivos.csv no formato dos documentos da árvore. Quem é da família sai pelo nome e pelo ano."""
        ja = {Path(str(d["foto"])).name for d in self.a.docs if d.get("foto")} | {str(d["link"]) for d in self.a.docs if d.get("link")}
        r, por_som = [], {}
        for q in self.a.p:
            for som in {faltam.sons(n)[0] for n in self.a.nomes(q) if faltam.sons(n)} if self.a.dono(q) == q else ():
                por_som.setdefault(som, set()).add(q)
        for x in linhas:
            citados, tipo = nomes.partes(x["pessoas"]), x["tipo"].strip()
            if arquivos.apelido(tipo) in SEM_FONTE or not citados or Path(x["arquivo"]).name in ja or x["link"] in ja:
                continue
            ano = re.search(r"\d{4}", x["ano"])
            ano, fato = int(ano.group()) if ano else None, next((f for f, (do_tipo, _) in faltam.FATOS.items() if do_tipo.search(tipo) and "certid" not in tipo.lower()), "")
            donos, papeis, xara = citados[:2 if fato == "casamento" else 1], [], False
            for nome in citados:
                dela = [q for q in sorted(set().union(*(por_som.get(s, ()) for s in faltam.sons(nome)))) if faltam.tem_nome(self.a.nomes(q), nome) and self._cabe(q, ano)]
                xara = xara or len(dela) > 1
                for q in dela or [None]:
                    papel = DONO[fato][q is not None and self.a.p[q].get("sexo") == "F"] if fato and nome in donos else ""
                    papeis.append({"papel": papel, **({"pos": q} if q else {"nome": nome})})
            nome_do_papel = "Notícia de jornal com" if "jornal" in tipo.lower() else f"{tipo[:1].upper()}{tipo[1:]} de"
            lido = "foto" if "imagem" in x["lido"].lower() else "transcricao" if "transcri" in x["lido"].lower() else "livro" if "livro" in x["lido"].lower() else "resumo"
            r.append({"slug": f"arquivo {x['arquivo']}", "titulo": ", ".join(filter(None, [f"{nome_do_papel} {' e '.join(donos)}", x["lugar"], ("cerca de " if x["ano"].startswith("c") else "") + str(ano or "")])),
                      "ano": ano, "tipo": tipo, "lido": lido, "link": x["link"], "papeis": papeis, "transcricao": x["resumo"], "do_indice": "xará" if xara else "sim"})
        return r

    def _cabe(self, pos, ano):
        """O papel é do tempo desta pessoa? Depois da morte ela ainda aparece no inventário e no casamento dos filhos."""
        p = self.a.p[pos]
        nasceu, morreu = faltam.ano(p.get("nasc"), p.get("anos"))[0], faltam.ano(p.get("morte"), p.get("anos"), morte=True)[0]
        return not ano or (not nasceu or nasceu - 1 <= ano) and ano <= (morreu + 60 if morreu else (nasceu or ano) + 150)

    # ---------- os itens ----------

    def quem(self, pos):
        anos, codigo = self.a.p[pos].get("anos"), self.codigo(pos)
        return self.a.nome(pos) + (f", {anos}" if anos else "") + f" ({codigo or 'sem código'})"

    def _na_arvore(self, pos):
        """O código do site que está em pessoas.json."""
        r = str((self.a.p.get(pos) or {}).get("id") or "").strip().upper()
        return r if CODIGO.fullmatch(r) else ""

    def codigo(self, pos):
        """O código do site: o da árvore ou, para ficha criada agora, o que ficou no diário."""
        do_diario = (CODIGO.search(x["Ficha"].rpartition("(")[2]) for x in reversed(self.linhas.get(pos, [])))
        return self._na_arvore(pos) or next((m.group() for m in do_diario if m), "")

    def _e_dela(self, celula, pos):
        """A linha do diário é desta pessoa? Vale o código. Sem ele, o nome, e também os anos quando há xará."""
        if self._na_arvore(pos) and self._na_arvore(pos) in celula.upper():
            return True
        nome, _, anos = celula.partition(" (")[0].partition(",")
        dela = nomes.limpo(self.a.nome(pos))
        return nomes.limpo(nome) == dela and (self.xaras.count(dela) == 1 or bool(anos.strip()) and nomes.limpo(anos) == nomes.limpo(str(self.a.p[pos].get("anos") or "")))

    def _entrou(self, pos):
        """A linha do diário que diz como a ficha entrou: criada agora, ou achada pronta. Aí a ligação ainda pode faltar, mesmo já havendo código."""
        return next((x for x in self.linhas.get(pos, []) if nomes.limpo(x["Mudança"]) == nomes.limpo(f"Ficha de {self.a.nome(pos)}")), None)

    def _criada(self, pos):
        """A ficha foi criada por aqui, vazia? Na que outro parente fez, os campos podem estar escritos."""
        x = self._entrou(pos)
        return bool(x) and x["Antes"] != JA_ESTAVA

    def acha(self, texto):
        """A posição de quem a pessoa pediu: pelo nome, por parte dele, pelo código do site ou pelo número da posição."""
        texto = str(texto).strip()
        quem = [q for q in self.pessoas if texto.isdigit() and int(texto) == q or self.codigo(q) and texto.upper() == self.codigo(q)]
        quem = quem or [q for q in self.pessoas if nomes.limpo(texto) in map(nomes.limpo, self.a.nomes(q))]
        quem = quem or [q for q in self.pessoas if faltam.tem_nome([texto], " ".join(self.a.nomes(q))) or faltam.tem_nome(self.a.nomes(q), texto)]
        if len(quem) == 1:
            return quem[0]
        if quem:
            sys.exit(f"Há {len(quem)} pessoas assim. Repita com o número no lugar do nome:\n" + "\n".join(f"  {q}  {self.quem(q)}" for q in quem))
        sys.exit(f"\"{texto}\" não está na fila. Só entra quem já morreu e está na árvore: gente viva e pista ficam de fora.")

    def lugar(self, slug):
        x = self.a.lugar(slug)
        return ", ".join(filter(None, [x["nome"], x["regiao"], "Brasil" if faltam.no_brasil(x) else ""])) if x else ""

    def _papeis(self):
        """{posição: [(documento, o que a pessoa é nele, de que fato ele é o registro dela ou "")]}, do mais antigo para o mais novo."""
        r = {}
        for d in sorted(self.docs.values(), key=lambda d: monta.ano_de(d.get("ano")) or 9999):
            tipo, vistos = str(d.get("tipo") or ""), set()
            for x in monta.lista(d.get("papeis")):
                pos = self.a.dono(x["pos"]) if isinstance(x, dict) and isinstance(x.get("pos"), int) else None
                if pos and pos not in vistos:
                    vistos.add(pos)
                    papel = str(x.get("papel") or "")
                    fato = next((f for f, (do_tipo, titular) in faltam.FATOS.items() if do_tipo.search(tipo) and titular.match(papel)), "")
                    r.setdefault(pos, []).append((d, papel, "batismo" if fato == "nascimento" and "batis" in tipo.lower() else fato))
        return r

    def _titulo(self, d):
        partes = [self.limpo(d.get("titulo") or d["slug"])]
        for x in ((self.a.lugar(d.get("lugar")) or {}).get("nome"), d.get("data") or d.get("ano")):
            if x and str(x) not in partes[0]:
                partes.append(str(x))
        return ", ".join(partes)

    def _porque(self, slugs):
        """O motivo de um dado: os papéis que o dizem."""
        citados = [self._titulo(self.docs[s]) for s in slugs if s in self.docs]
        return "Está em: " + "; ".join(citados) + "." if citados else "Informação da família, ainda sem papel."

    def _itens(self, pos):
        p, papeis = self.a.p[pos], self.papeis.get(pos, [])
        nome, grupo = self.a.nome(pos), self.grupo(pos)
        passo = p.get("passo") if isinstance(p.get("passo"), dict) else {}
        r = []

        def item(letra, tipo, titulo, campos, dica="", grupo_dele=grupo):
            r.append({"letra": letra, "tipo": tipo, "titulo": titulo, "campos": [(k, v) for k, v in campos if v], "dica": dica, "grupo": max(grupo, grupo_dele)})

        def dado(tipo, bloco, fatos_do_papel):
            bloco = bloco if isinstance(bloco, dict) else {"texto": bloco}
            quando, onde = data(bloco.get("texto"), monta.ano_de(bloco.get("ano"))), self.lugar(bloco.get("lugar"))
            if quando or onde:
                donos = [d["slug"] for d, _, fato in papeis if fato in fatos_do_papel and d.get("do_indice") != "xará"] + [s for s in monta.lista(bloco.get("docs")) if s in self.docs]
                item("D", "dado", f"{tipo} de {nome}", [("Data", quando), ("Local", onde), ("Motivo", self._porque(dict.fromkeys(donos)))],
                     "Escolha a data e o lugar na lista que o site abre embaixo do campo. Sem isso, não grava.", grupo if donos else "B")

        if not self._na_arvore(pos) or self._entrou(pos):
            item("P", "ficha nova", f"Ficha de {nome}", [("Nome", nome), ("Sexo", {"M": "masculino", "F": "feminino"}.get(p.get("sexo"), ""))],
                 "Procure antes se já existe (roteiro ja-existe). Só crie se não houver.")
        filho = self.a.dono(pos >> 1)
        if pos > 1 and filho in self.a.p and (not (self._na_arvore(pos) and self._na_arvore(filho)) or self._entrou(pos) or self._entrou(filho)):
            vivo = filho in self.a.vivas
            parentesco = "mãe" if pos % 2 else "pai"
            item("L", "ligação", f"Ligar como {parentesco} de {'uma pessoa viva' if vivo else self.a.nome(filho)}",
                 [("Por número de ID", "" if vivo else self.codigo(filho)), ("Motivo", self.limpo(" ".join(str(passo.get(k) or "") for k in ("por_que", "contra"))))],
                 "Faça pela ficha dessa pessoa, na conta de quem a criou." if vivo else "" if self.codigo(filho) else f"Lance antes a ficha de {self.a.nome(filho)}.")
        if monta.lista(p.get("outros_nomes")):
            item("N", "dado", f"Outros nomes de {nome}", [("Nome alternativo", "; ".join(map(str, monta.lista(p["outros_nomes"]))))])

        so_batismo = BATIZA.match(str((p.get("nasc") or {}).get("texto") if isinstance(p.get("nasc"), dict) else p.get("nasc") or ""))
        dado("Batismo" if so_batismo else "Nascimento", p.get("nasc"), ("batismo",) if so_batismo else ("nascimento", "batismo"))
        dado("Falecimento", p.get("morte"), ("óbito",))

        for d, papel, fato in papeis:
            ano, lido = monta.ano_de(d.get("ano")), LIDO.get(nomes.limpo(d.get("lido")), "")
            # papel com menos de 110 anos pode citar gente viva que não está na árvore: a transcrição não vai
            trecho = self.limpo(d.get("transcricao")) if ano and ano <= self.hoje - nomes.VIVO else ""
            como = re.sub(r"^[oa]s? ", "", self.limpo(papel), flags=re.I)
            endereco, cita_vivo = str(d.get("link") or ""), d["slug"] in self.citam_vivos
            if cita_vivo and "familysearch.org" not in endereco:
                endereco = ""
            item("F", "fonte", f"Fonte: {self._titulo(d)}", [
                ("Título", self._titulo(d)), ("Data do evento", data(d.get("data"), ano)), ("Endereço", endereco),
                ("Citação", " ".join(filter(None, [f"{self._titulo(d)}.", f"{nome} aparece como {como}." if como else "", lido, (f"Resumo: {trecho}" if d.get("do_indice") else f'Diz o papel: "{trecho}"') if trecho else ""]))),
                ("Motivo", f"O papel cita {nome}" + (f" como {como}." if como else ".") + (" A ligação dessa pessoa com a família ainda é provável." if grupo == "B" else "")), ("Marcar", MARCAR.get(fato, "nome"))],
                 " ".join(filter(None, [{"xará": "Há mais de uma pessoa da família com esse nome e desse tempo: veja de quem é o papel.", "sim": "Este papel está guardado, mas ainda não está na árvore. Confira se é mesmo desta pessoa."}.get(d.get("do_indice")),
                                       "O papel cita gente viva: não ponha a foto nem a transcrição." if cita_vivo else ""])), "B" if d.get("do_indice") == "xará" else grupo)

        for f in faltam.fatos_da_ficha(p):
            texto, antes = str(f.get("texto") or "").strip(), self.trocas
            slugs = [str(s) for s in monta.lista(f.get("docs"))]
            limpo = self.limpo(texto)
            if NASCE.match(texto) or MORRE.match(texto) or DO_FILHO.match(texto) or so_batismo and BATIZA.match(texto):
                continue  # já está nos dados, ou é de outra ficha
            if self.trocas > antes or any(s not in self.docs and any(d.get("slug") == s for d in self.a.docs) for s in slugs):
                self.escondidos += 1  # cita gente viva, ou vem do registro de uma
                continue
            quando = data(f.get("data"), monta.ano_de(f.get("ano")))
            if BATIZA.match(texto):
                dado("Batismo", {"texto": f.get("data"), "ano": f.get("ano"), "lugar": f.get("lugar"), "docs": slugs}, ())
                continue
            casou = faltam.CASOU.search(texto)
            tipo = "Casamento" if casou else next((t for t, rx in EVENTOS if rx.search(texto)), "Outro evento")
            item("E", "evento", re.sub(r"^(?:se )?cas\w+(?:-se)? ", "Casamento ", limpo, flags=re.I) if casou else f"{tipo}: {limpo}", [("Tipo", "" if casou else tipo), ("Data", quando), ("Local", self.lugar(f.get("lugar"))), ("Descrição", "" if casou else limpo), ("Motivo", self._porque(slugs))],
                 "Entra no quadro do casal, em Cônjuges e filhos." if casou else "", grupo if any(s in self.docs for s in slugs) else "B")

        if grupo == "B":
            falta = f"Falta: {passo['falta']}" if passo.get("falta") else ""
            contra = f"Pesa contra: {passo['contra']}" if passo.get("contra") else ""
            item("A", "alerta", f"Alerta na ficha de {nome}", [("Texto", self.limpo(" ".join(filter(None, [
                "Ligação provável, ainda sem prova direta." if p.get("nivel") == "provavel" else "Vem da memória da família, ainda sem papel.", passo.get("por_que"), contra, falta]))))])
        historia = [self.limpo(x) for x in monta.lista(p.get("historia")) if x]
        if historia:
            item("H", "história", f"Breve história de {nome}", [("Texto", "\n\n".join([*historia, *([f"Fontes: {'; '.join(self._titulo(d) for d, _, _ in papeis)}."] if papeis else [])]))],
                 "Qualquer pessoa lê. Mostre o texto à família antes.")
        r.sort(key=lambda i: ORDEM.index(i["letra"]))
        # O código de cada item é fixo: lançar um não muda o número dos outros
        for letra in {i["letra"] for i in r}:
            dela = [i for i in r if i["letra"] == letra]
            for n, i in enumerate(dela, 1):
                i["codigo"] = letra if len(dela) == 1 and letra not in "DEF" else f"{letra}{n}"
        return r

    def grupo(self, pos):
        return "A" if self.a.p[pos].get("nivel") in ("provado", "certo") else "B"

    def faltam(self, pos):
        return [i for i in self.pessoas[pos] if not i["feito"]]

    def pede_antes(self, pos, i):
        """É preciso olhar o que havia no campo? Em ficha criada agora, ou no que o diário já sabe, não."""
        return not (i["mudou"] or i["letra"] in ANTES or self._criada(pos) or not self.codigo(pos))


# ---------- o diário ----------

def celula(texto):
    return " ".join(str(texto or "").replace("|", "/").split())


def lancados(diario):
    """As linhas da tabela de LANCAMENTOS.md, da mais velha para a mais nova."""
    r = []
    for linha in str(diario or "").splitlines():
        celulas = [x.strip() for x in linha.strip().strip("|").split("|")]
        if linha.strip().startswith("|") and len(celulas) >= 4 and celulas[0].isdigit():
            r.append(dict(zip(COLUNAS, [*celulas, "", ""])))
    return r


def valor(i):
    """O que entrou no site, curto o bastante para caber no diário. De texto comprido vai só a marca, que muda se ele mudar."""
    if i["letra"] in "AH":
        return "versão " + hashlib.sha256(celula(" ".join(v for _, v in i["campos"])).encode("utf-8")).hexdigest()[:6]
    return celula(", ".join(v for k, v in i["campos"] if k in ("Data", "Local", "Nome alternativo")))


def o_mesmo(mudanca, i):
    mudanca, titulo = nomes.limpo(mudanca), nomes.limpo(celula(i["titulo"]))
    return mudanca == titulo or mudanca.startswith(titulo + ": ")


def com_linhas(diario, novas):
    """O texto do diário com as linhas novas no fim da tabela, e a tabela criada se não houver."""
    linhas = diario.rstrip().splitlines()
    topo = next((n for n, x in enumerate(linhas) if re.match(r"\|\s*#\s*\|\s*Dia\s*\|\s*Ficha\s*\|\s*Mudan", x, re.I)), None)
    if topo is None:
        linhas += ["", f"| {' | '.join(COLUNAS)} |", "|---" * len(COLUNAS) + "|"]
        topo = len(linhas) - 2
    fim = topo
    while fim < len(linhas) and linhas[fim].lstrip().startswith("|"):
        fim += 1
    numero = max([int(x["#"]) for x in lancados(diario)], default=0)
    linhas[fim:fim] = [f"| {numero + n} | {' | '.join(celula(x) for x in campos)} |" for n, campos in enumerate(novas, 1)]
    return "\n".join(linhas) + "\n"


# ---------- o que a pessoa lê ----------

def conta_itens(itens):
    n = {}
    for i in itens:
        n[i["tipo"]] = n.get(i["tipo"], 0) + 1
    return ", ".join(tipo if tipo in ("ficha nova", "alerta", "história") else f"{q} {tipo if q == 1 else O_PLURAL[tipo]}" for tipo, q in n.items())


def mostra_fila(fila, quantos):
    com = [q for q in fila.pessoas if fila.faltam(q)]
    ja = sum(i["feito"] for itens in fila.pessoas.values() for i in itens)
    if not fila.pessoas:
        return ["Ninguém para levar ainda: a árvore só tem gente viva ou pista."]
    r = [f"{len(com)} {'pessoa tem' if len(com) == 1 else 'pessoas têm'} novidade para o FamilySearch. {ja} {'item já está' if ja == 1 else 'itens já estão'} no diário."]
    mudou = [(q, i) for q in com for i in fila.faltam(q) if i["mudou"]]
    if mudou:
        r.append("\nMudou depois de lançado. Corrija primeiro, porque o site está com o dado velho:")
        r += [f"  {i['titulo']}" + ("" if i["letra"] in "AH" else f": no site \"{i['mudou']}\", agora \"{valor(i)}\"") for _, i in mudou[:quantos]]
        if len(mudou) > quantos:
            r.append(f"  e mais {len(mudou) - quantos} (use --quantos)")
    # de baixo para cima: a ficha nova precisa se ligar à do filho
    for grupo, nome in GRUPOS.items():
        dele = [q for q in com if fila.grupo(q) == grupo]
        if dele:
            r.append(f"\n{grupo}. {nome[0].upper() + nome[1:]}")
            r += [f"  {fila.quem(q)}: {conta_itens(fila.faltam(q))}" for q in dele[:quantos]]
            if len(dele) > quantos:
                r.append(f"  e mais {len(dele) - quantos} (use --quantos)")
    if fora_da_fila(fila):
        r.append(f"\n{fora_da_fila(fila)}")
    if com:
        r.append(f"\nO texto pronto de uma pessoa: python3 ferramentas/lancar.py ficha \"{fila.a.nome(com[0])}\"")
    return r + ["", "Nada foi enviado. Mostre a lista e espere o sim."]


def mostra_ficha(fila, pos):
    itens = fila.faltam(pos)
    r = [fila.quem(pos), FICHA + fila.codigo(pos) if fila.codigo(pos) else "Ainda sem código do site. Antes de criar, veja se outro parente já fez a ficha (roteiro ja-existe)."]
    ja = len(fila.pessoas[pos]) - len(itens)
    if ja:
        r.append(f"{ja} {'item já está' if ja == 1 else 'itens já estão'} no diário e não {'aparece' if ja == 1 else 'aparecem'} aqui.")
    for i in itens:
        r.append(f"\n[{i['codigo']}] {i['titulo']} ({GRUPOS[i['grupo']]})")
        if i["mudou"]:
            r.append(f"    Mudou. {o_que_mudou(i)}")
        for rotulo, texto in i["campos"]:
            linhas = [x for x in texto.splitlines() if x]
            r += [f"    {rotulo}: {texto}"] if len(linhas) == 1 else [f"    {rotulo}:", *(f"      {x}" for x in linhas)]
        if i["dica"]:
            r.append(f"    Atenção: {i['dica']}")
    if itens:
        r.append(f"\nEntrou no site? Anote: python3 ferramentas/lancar.py feito \"{fila.a.nome(pos)}\" {itens[0]['codigo']} --antes \"o que havia\"")
    return r + ["", "Nada foi enviado. Só entra no site o que a pessoa aprovar." if itens else "Não falta nada: tudo desta ficha já está no diário."]


def fora_da_fila(fila):
    r = [f"{len(fila.a.vivas)} {'pessoa viva' if len(fila.a.vivas) == 1 else 'pessoas vivas'}"] if fila.a.vivas else []
    r += [f"{fila.pistas} {'pista' if fila.pistas == 1 else 'pistas'}"] if fila.pistas else []
    r += [f"{fila.escondidos} {'fato que cita' if fila.escondidos == 1 else 'fatos que citam'} gente viva"] if fila.escondidos else []
    return f"Ficou de fora: {', '.join(r)}." if r else ""


def o_que_mudou(i):
    if not i["mudou"]:
        return ""
    return ("O texto que está no site é mais antigo que este." if i["letra"] in "AH" else f"No site está \"{i['mudou']}\", segundo o diário.") + " Troque pelo que segue."


def pagina(fila):
    """O que a página mostra. Só entra o que a fila já filtrou: nem gente viva, nem pista."""
    gente = [{"pos": q, "nome": fila.a.nome(q), "anos": str(fila.a.p[q].get("anos") or ""), "sexo": fila.a.p[q].get("sexo") if fila.a.p[q].get("sexo") in ("M", "F") else "", "codigo": fila.codigo(q), "grupo": fila.grupo(q),
              "itens": [{"codigo": i["codigo"], "titulo": i["titulo"], "grupo": i["grupo"], "campos": i["campos"], "dica": re.sub(r" \(roteiro [\w-]+\)", "", i["dica"]), "mudou": o_que_mudou(i), "antes": fila.pede_antes(q, i)} for i in fila.faltam(q)]} for q in fila.pessoas if fila.faltam(q)]
    resumo = f"{len(gente)} {'pessoa tem' if len(gente) == 1 else 'pessoas têm'} novidade. Copie cada campo, cole no site e marque o que entrou. Esta página não envia nada. {fora_da_fila(fila)}"
    # "<" fechado, para um texto da família nunca fechar o bloco de dados
    dados = json.dumps({"ficha": FICHA, "resumo": resumo.strip(), "pessoas": gente}, ensure_ascii=False).replace("<", "\\u003c")
    return (AQUI / "lancar.html").read_text("utf-8").replace("/*DADOS*/", dados)


def precisa_da_arvore(o):
    if not (o.dados / "pessoas.json").is_file():
        sys.exit(f"Não achei {o.dados / 'pessoas.json'}. Monte a árvore antes: ferramentas/arvore/README.md")


def abre(o):
    precisa_da_arvore(o)
    return Fila(o.dados, o.diario.read_text("utf-8-sig") if o.diario.is_file() else "", indice=arquivos.ler(o.dados.resolve().parent.parent))


def cmd_fila(o):
    print("\n".join(mostra_fila(abre(o), max(o.quantos, 1))))


def cmd_ficha(o):
    fila = abre(o)
    print("\n".join(mostra_ficha(fila, fila.acha(o.nome))))


def cmd_pagina(o):
    if not o.saida and CASA.resolve() not in o.dados.resolve().parents:
        sys.exit("Estes dados não são de minha-familia/: diga onde gravar a página, com --saida.")
    saida = o.saida or CASA / "lancar.html"
    saida.write_text(pagina(abre(o)), "utf-8")
    print(f"Página pronta: {saida}. Abra no navegador. Ela é da família: não publique.")


def cmd_feito(o):
    novo = o.codigo.strip().upper()
    if novo and not CODIGO.fullmatch(novo):
        sys.exit(f"\"{o.codigo}\" não parece um código do site: são quatro letras ou números, um traço e mais dois a quatro.")
    precisa_da_arvore(o)
    with tabela_csv.trava(o.diario):
        fila = abre(o)
        pos = fila.acha(o.nome)
        pedidos = [x.upper() for x in o.itens]
        faltam_dela = {i["codigo"]: i for i in fila.faltam(pos)}
        sobra = [x for x in pedidos if x not in faltam_dela and x != "TUDO"]
        if sobra:
            sys.exit(f"Na fila de {fila.a.nome(pos)} não há {', '.join(sobra)}. Há: {', '.join(faltam_dela) or 'nada, está tudo no diário'}.")
        itens = [i for c, i in faltam_dela.items() if c in pedidos or "TUDO" in pedidos]
        if not itens:
            sys.exit(f"Não falta nada de {fila.a.nome(pos)}: está tudo no diário.")
        era_nova = "P" in {i["codigo"] for i in itens}
        antes = {i["codigo"]: JA_ESTAVA if o.ja_estava else i["mudou"] or ANTES.get(i["letra"]) or o.antes or ("vazio" if era_nova or fila._criada(pos) else "") for i in itens}
        sem = [c for c, x in antes.items() if not x]
        if sem:
            sys.exit(f"O que havia antes em {', '.join(sem)}? Repita com --antes \"o valor\", ou --antes vazio. É isso que permite desfazer.")
        if era_nova and not novo:
            sys.exit("Diga o código que o site deu à ficha, com --codigo.")
        quem = fila.quem(pos) if not novo else fila.quem(pos).rpartition(" (")[0] + f" ({novo})"
        linhas = []
        for i in itens:
            campos = dict(i["campos"])
            fonte = campos.get("Título") or re.sub(r"^Está em: ", "", campos.get("Motivo", ""))
            linhas.append((o.dia, quem, i["titulo"] + (f": {valor(i)}" if valor(i) else ""), antes[i["codigo"]], fonte))
        diario = o.diario if o.diario.is_file() else MODELO
        tmp = o.diario.with_name(o.diario.name + ".novo")
        with open(tmp, "w", encoding="utf-8", newline="\n") as f:
            f.write(com_linhas(diario.read_text("utf-8-sig"), linhas))
        os.replace(tmp, o.diario)
        resta = len(fila.faltam(pos)) - len(itens)
    print(f"Anotei {len(itens)} {'linha' if len(itens) == 1 else 'linhas'} em {o.diario.name}. " + (f"De {fila.a.nome(pos)} {'falta' if resta == 1 else 'faltam'} {resta}." if resta else f"A ficha de {fila.a.nome(pos)} está completa."))
    if novo and not fila._na_arvore(pos):
        print(f"Ponha \"id\": \"{novo}\" na posição {pos} de pessoas.json: a página da árvore passa a abrir a ficha.")
    print("Reabra a ficha no site e veja se cada item ficou.")


def main(argv=None):
    argv = list(sys.argv[1:] if argv is None else argv)
    if not argv or argv[0].startswith("--") and argv[0] != "--help":
        argv.insert(0, "fila")
    comum = argparse.ArgumentParser(add_help=False)
    comum.add_argument("--dados", type=Path, default=CASA / "arvore" / "dados", help="pasta com pessoas.json")
    comum.add_argument("--diario", type=Path, default=CASA / "LANCAMENTOS.md", help="o diário de lançamentos")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(required=True, metavar="o que fazer")
    p = sub.add_parser("fila", parents=[comum], help="quem tem novidade para levar")
    p.add_argument("--quantos", type=int, default=15, help="quantas pessoas mostrar em cada grupo (15)")
    p.set_defaults(faz=cmd_fila)
    p = sub.add_parser("ficha", parents=[comum], help="o texto de cada campo de uma pessoa, pronto para colar")
    p.add_argument("nome", help="o nome, o código do site ou o número da posição")
    p.set_defaults(faz=cmd_ficha)
    p = sub.add_parser("pagina", parents=[comum], help="monta a página com botão de copiar")
    p.add_argument("--saida", type=Path, help="onde gravar (minha-familia/lancar.html)")
    p.set_defaults(faz=cmd_pagina)
    p = sub.add_parser("feito", parents=[comum], help="anota no diário o que entrou no site")
    p.add_argument("nome", help="o nome, o código do site ou o número da posição")
    p.add_argument("itens", nargs="+", help="os códigos da ficha, como D1 F1, ou tudo")
    p.add_argument("--antes", default="", help="o que havia no campo, para poder desfazer. Campo vazio? Escreva vazio")
    p.add_argument("--ja-estava", action="store_true", help="outro parente já tinha posto: sai da fila sem contar como mudança sua")
    p.add_argument("--codigo", default="", help="o código que o site deu para a ficha nova")
    p.add_argument("--dia", default=f"{datetime.date.today():%d/%m/%Y}", help="o dia do lançamento (hoje)")
    p.set_defaults(faz=cmd_feito)
    o = ap.parse_args(argv)
    o.faz(o)


if __name__ == "__main__":
    from saida import acentos
    acentos()
    main()
