#!/usr/bin/env python3
"""Confere datas, idades, implexos e passos fracos nos dados da árvore.

Lê pessoas.json, documentos.json, lugares.json e familia.json e procura:
  - contas impossíveis (pai mais novo que o filho, mãe morta antes do parto,
    morte antes do nascimento, fato antes de nascer);
  - alertas que pedem conferência (mãe com mais de 55 anos, irmãos nascidos
    com menos de 8 meses de diferença, data na ficha que diverge mais de 5 anos
    da data no documento, sexo que não combina com a posição de pai ou de mãe);
  - problemas de implexo (mesmo_que apontando para posição inválida ou ciclo);
  - passos fracos ordenados por quantos antepassados dependem deles.

Uso:
  python3 ferramentas/auditar.py minha-familia/arvore/dados
  python3 ferramentas/auditar.py exemplo/arvore/dados --json
"""
import argparse
import datetime
import json
import re
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
sys.path.insert(0, str(AQUI / "arvore"))
import monta  # noqa: E402
import nomes  # noqa: E402

# Documento que o passo cita e que foi lido só em resumo ou índice (campo "lido" da ficha do documento).
LIDO_FRACO = {"resumo", "índice", "indice", "não lido", "nao lido"}
POS_MORTE_OK = re.compile(r"(morr|falec|óbito|obito|enterr|sepult|invent[áa]ri|testament|heran[çc]a|vi[úu]v|missa|exequi|já falec)", re.I)
# O registro do neto traz os avós mesmo já mortos, e nem sempre o papel avisa. Só o parentesco puro passa:
# "avó materna e madrinha" ou "avó, testemunha" diz que ela estava lá, e aí a data é contradição.
SO_AVO = re.compile(r"(?:[oa]s?\s+)?(?:bis|tris|tatar|tetr|pent|hex|hept|oct|non)?av[ôóo]s?(?:\s+(?:patern|matern)[oa]s?)?(?:\s+d[aeo]s?\s+(?:batiz(?:ad|and)|registr(?:ad|and)|noiv|crian[çc])\w+)?", re.I)
# "Citado como pai" diz que a pessoa só dá nome à filiação: o papel do filho adulto traz o pai já morto, seja ele qual for.
SO_CITADO = re.compile(r"(?:s[óo]\s+)?citad[oa]s?\s+como\s+(?:[oa]s?\s+)?(?:pais?|m[ãa]es?)(?:\s+(?:del[ea]s?|d[aeo]s?\s+\w+))?", re.I)
CITA_AVOS = ("nascimento", "batismo", "certidão", "certidao", "casamento")
TITULAR_NASC = re.compile(r"^(?:[oa]\s+|quem\s+(?:foi\s+)?)?(?:nasceu|registrad|batizad|nascid|rec[ée]m|beb[êe]|crian[çc]a)", re.I)
TITULAR_OBITO = re.compile(r"^(?:[oa]\s+|quem\s+(?:foi\s+|j[áa]\s+)?)?(?:morreu|faleceu|falecid|finad|defunt|mort|enterrad|sepultad)", re.I)
APROX = re.compile(r"(cerca|por volta|aprox|prov[áa]vel|antes de|depois de|entre|\?)", re.I)
ANTES_DE = re.compile(r"\bantes\s+de\b", re.I)
DEPOIS_DE = re.compile(r"\bdepois\s+de\b", re.I)
ENTRE_ANOS = re.compile(
    r"\bentre\b[^,.;]*?(?<!\d)(\d{4})(?!\d)[^,.;]*?(?:\s+(?:e|a)\s+|\s*[-\u2013]\s*)[^,.;]*?(?<!\d)(\d{4})(?!\d)",
    re.I,
)
# O ano faz parte: em "12/05/1901, registrado após 1950", a data continua sendo 1901
APOS = re.compile(r"\b(?:ap[óo]s|a\s+partir\s+de)\b[^,.;]*?(?<!\d)(\d{4})(?!\d)", re.I)
OU_ANOS = re.compile(r"(?<!\d)(\d{4})\s+ou\s+(?:\d{1,2}/){0,2}(\d{4})(?!\d)", re.I)
DECADA = re.compile(r"\bd[ée]cada\s+de\s+(\d{3}0)(?!\d)", re.I)
CL_MORTE = re.compile(r"[,;]?\s*\b(?:morr|falec|óbito|obito)", re.I)
SEP_RESUMO = re.compile(r"\s+(?:a|até|-|\u2013)\s+(?=(?:cerca|por volta|aprox|prov[áa]vel|antes de|depois de|entre|\d{4}))", re.I)


def data_exata(texto):
    """Lê DD/MM/AAAA dentro de um texto. Devolve datetime.date ou None."""
    m = re.search(r"\b(\d{1,2})/(\d{1,2})/(\d{4})\b", str(texto or ""))
    if not m:
        return None
    try:
        return datetime.date(int(m.group(3)), int(m.group(2)), int(m.group(1)))
    except ValueError:
        return None


def _nascimento_irmao(irm):
    """Não confundir casamento e óbito com a data de nascimento."""
    for campo in ("anos", "nota"):
        texto = str(irm.get(campo) or "").strip()
        prefixo = r"(?:nasceu em |nascid[oa] em )" + ("?" if campo == "anos" else "")
        m = re.match(prefixo + r"(\d{1,2}/\d{1,2}/\d{4})\b(?!\s*\?)", texto, re.I)
        if m and data_exata(m[1]):
            return data_exata(m[1])


def _registro_tardio_confere(doc, nascimento, ano):
    """Só dispensar a diferença de anos com um titular e data completa idêntica."""
    if not nascimento or nascimento.year >= ano:
        return False
    titulares = [x for x in monta.lista(doc.get("papeis")) if isinstance(x, dict)
                 and TITULAR_NASC.match(str(x.get("papel") or ""))]
    texto = str(doc.get("explicacao") or "").strip()
    m = re.match(r"(?:Registro tardio\b[^.]*\.\s*)?Nasceu em (\d{1,2}/\d{1,2}/\d{4})\b(?!\s*\?)", texto, re.I)
    marcado = re.match(r"registro tardio\b", texto, re.I) or re.match(r"registrad[oa] em\b", str(doc.get("data") or ""), re.I)
    return bool(marcado and len(titulares) == 1 and m and data_exata(m[1]) == nascimento)


def _ano_e_aprox(bloco, texto_anos="", tipo="nasc"):
    ano, aprox, dt = None, False, None
    if isinstance(bloco, dict):
        ano = monta.ano_de(bloco.get("ano")) or monta.ano_de(bloco.get("texto"))
        txt = str(bloco.get("texto") or "")
        aprox = bool(APROX.search(txt))
        dt = data_exata(txt)
    elif isinstance(bloco, (str, int)) and not isinstance(bloco, bool):
        ano = monta.ano_de(bloco)
        aprox = bool(APROX.search(str(bloco)))
        dt = data_exata(bloco)
    if ano is not None:
        return ano, aprox, dt
    t = str(texto_anos or "")
    ano = nomes.anos_do_resumo(t)[tipo == "morte"]
    return (ano, bool(APROX.search(t)), None) if ano else (None, False, None)


def _pedaco_anos(texto_anos, tipo):
    """Separa a metade de nascimento ou de morte em resumos como 'cerca de 1859, morreu antes de 1921'."""
    t = str(texto_anos or "")
    m = CL_MORTE.search(t)
    if m:
        return t[m.start():] if tipo == "morte" else t[:m.start()]
    for m in reversed(list(SEP_RESUMO.finditer(t))):
        antes = t[:m.start()]
        if not re.match(r"\s*entre\b", antes, re.I) or ENTRE_ANOS.search(antes):
            return t[m.end():] if tipo == "morte" else antes
    return t


def _limites_data(bloco, texto_anos="", tipo="nasc"):
    """Devolve (ano, aprox, dt, ano_min, ano_max) respeitando 'antes de', 'depois de', 'após', 'entre A e B', 'A ou B' e 'década de A'."""
    ano, aprox, dt = _ano_e_aprox(bloco, texto_anos, tipo)
    if ano is None:
        return None, False, None, None, None
    if isinstance(bloco, dict) and (monta.ano_de(bloco.get("ano")) or monta.ano_de(bloco.get("texto"))):
        txt = str(bloco.get("texto") or "")
    elif isinstance(bloco, (str, int)) and not isinstance(bloco, bool) and monta.ano_de(bloco):
        txt = str(bloco)
    else:
        txt = _pedaco_anos(texto_anos, tipo)
        aprox = bool(APROX.search(txt))
    m_entre = ENTRE_ANOS.search(txt)
    if m_entre:
        a1, a2 = int(m_entre.group(1)), int(m_entre.group(2))
        return ano, True, dt, min(a1, a2), max(a1, a2)
    faixas = [sorted(map(int, m.groups())) for m in OU_ANOS.finditer(txt)] + [(int(m[1]), int(m[1]) + 9) for m in DECADA.finditer(txt)]
    dita = next(((de, ate) for de, ate in faixas if de <= ano <= ate), None)
    if dita:
        return ano, True, dt, *dita
    tem_antes = bool(ANTES_DE.search(txt))
    tem_depois = bool(DEPOIS_DE.search(txt)) or any(int(m[1]) == ano for m in APOS.finditer(txt))
    if tem_antes and not tem_depois:
        return ano, True, dt, None, ano
    if tem_depois and not tem_antes:
        return ano, True, dt, ano, None
    if aprox:
        return ano, True, dt, ano - 5, ano + 5
    return ano, False, dt, ano, ano


def auditar(pasta_dados, hoje=None):
    """Retorna dicionário com erros, avisos, passos_fracos e sem_foto."""
    pasta = Path(pasta_dados)
    hoje = hoje or datetime.date.today().year
    avisos_leitura = []
    bp = monta.le(pasta, "pessoas.json", "pessoas", avisos_leitura, obrigatorio=True)
    bd = monta.le(pasta, "documentos.json", "documentos", avisos_leitura)
    bf = monta.le(pasta, "familia.json", None, avisos_leitura)

    fora = {q for q in monta.lista(bf.get("fora")) if isinstance(q, int) and q > 1}

    def e_fora(pos):
        while pos > 1:
            if pos in fora:
                return True
            pos >>= 1
        return False

    pessoas = {}
    for p in monta.fichas(bp, "pessoas", "pessoas.json", avisos_leitura):
        pos = p.get("pos")
        if isinstance(pos, int) and not isinstance(pos, bool) and pos >= 1 and not e_fora(pos):
            pessoas[pos] = p
    docs = {d["slug"]: d for d in monta.fichas(bd, "documentos", "documentos.json", avisos_leitura) if d.get("slug")}

    erros, avisos, referencias = [], [], []

    # 1. Valida implexo (mesmo_que)
    def resolve(pos):
        vistos = {pos}
        atual = pos
        while atual in pessoas and pessoas[atual].get("mesmo_que") is not None:
            alvo = pessoas[atual]["mesmo_que"]
            if not isinstance(alvo, int) or isinstance(alvo, bool) or alvo not in pessoas:
                return None
            if alvo in vistos:
                return None
            vistos.add(alvo)
            atual = alvo
        return pessoas.get(atual)

    for pos, p in sorted(pessoas.items()):
        mq = p.get("mesmo_que")
        if mq is None:
            continue
        if not isinstance(mq, int) or isinstance(mq, bool) or mq < 1 or mq == pos or mq not in pessoas:
            erros.append(f"pos {pos} ({p.get('nome', '?')}): mesmo_que inválido ({mq})")
            continue
        if resolve(pos) is None:
            erros.append(f"pos {pos} ({p.get('nome', '?')}): ciclo em mesmo_que")
            continue
        alvo = resolve(pos)
        if p.get("sexo") and alvo.get("sexo") and p["sexo"] != alvo["sexo"]:
            erros.append(f"pos {pos} ({p.get('nome', '?')}): sexo diferente da posição canônica {mq}")

    # 1b. Posição par é o pai e ímpar é a mãe: o sexo anotado do outro jeito costuma ser casal trocado na hora de digitar
    for pos, p in sorted(pessoas.items()):
        esperado = "F" if pos % 2 else "M"
        if pos == 1 or p.get("vivo") is True or (resolve(pos) or {}).get("vivo") is True or p.get("sexo") not in ("M", "F") or p["sexo"] == esperado:
            continue
        par = pessoas.get(pos ^ 1, {})
        trocados = par.get("sexo") == esperado and par.get("vivo") is not True
        if trocados and pos % 2:
            continue  # já saiu com o pai
        conserto = f"parece trocada com a posição {pos ^ 1} ({par.get('nome', '?')})" if trocados else "confira o sexo e a posição"
        avisos.append(f"pos {pos} ({p.get('nome', '?')}): está na posição {'da mãe' if pos % 2 else 'do pai'}, com sexo {p['sexo']}; {conserto}")

    ponteiros = {
        pos: p["mesmo_que"]
        for pos, p in pessoas.items()
        if isinstance(p.get("mesmo_que"), int) and not isinstance(p.get("mesmo_que"), bool) and p["mesmo_que"] in pessoas and resolve(pos) is not None
    }
    for pos in sorted(pessoas):
        anc = pos >> 1
        while anc >= 1:
            if anc in ponteiros:
                erros.append(
                    f"pos {pos} ({pessoas[pos].get('nome', '?')}): está acima de um ponteiro mesmo_que (posição {anc}); mova os pais para a posição canônica {ponteiros[anc]}"
                )
                break
            anc >>= 1

    # 2. Vida de cada pessoa
    info = {}
    for pos, p in sorted(pessoas.items()):
        canon = resolve(pos) or p
        if canon.get("vivo") is True:
            info[pos] = (None, False, None, None, None, None, False, None, None, None)
            continue
        na, na_ap, nd, n_min, n_max = _limites_data(canon.get("nasc"), canon.get("anos"), "nasc")
        ma, ma_ap, md, m_min, m_max = _limites_data(canon.get("morte"), canon.get("anos"), "morte")
        info[pos] = (na, na_ap, nd, n_min, n_max, ma, ma_ap, md, m_min, m_max)
        if p.get("mesmo_que") is not None:
            continue
        nome = p.get("nome", f"pos {pos}")
        if na and ma:
            if (n_min is not None and m_max is not None and m_max < n_min) or (not (na_ap or ma_ap) and nd and md and md < nd):
                erros.append(f"pos {pos} ({nome}): morte ({ma}) antes do nascimento ({na})")
            elif ma - na > 110:
                avisos.append(f"pos {pos} ({nome}): idade muito alta ({ma - na} anos, {na} a {ma}); confira se não misturou dois homônimos")
        if na and na > hoje:
            erros.append(f"pos {pos} ({nome}): nascimento no futuro ({na})")
        if ma and ma > hoje:
            erros.append(f"pos {pos} ({nome}): morte no futuro ({ma})")

        # Fatos da pessoa
        for f in monta.lista(p.get("fatos")):
            if not isinstance(f, dict):
                continue
            fa = monta.ano_de(f.get("ano"))
            ft = str(f.get("texto") or "")
            if not fa:
                continue
            if n_min is not None and fa < n_min:
                erros.append(f"pos {pos} ({nome}): fato em {fa} antes do nascimento ({na}): {ft[:60]}")
            if m_max is not None and fa > m_max and not POS_MORTE_OK.search(ft):
                avisos.append(f"pos {pos} ({nome}): fato em {fa} depois da morte ({ma}): {ft[:60]}")

        # Irmãos nascidos perto demais (quando há datas completas)
        datas_irmaos = []
        if nd:
            datas_irmaos.append((nd, nome))
        for irm in monta.lista(p.get("irmaos")):
            if not isinstance(irm, dict) or irm.get("lado") or irm.get("par") or irm.get("vivo"):
                continue
            d_irm = _nascimento_irmao(irm)
            if d_irm:
                datas_irmaos.append((d_irm, irm.get("nome", "irmão")))
        datas_irmaos.sort()
        for i in range(len(datas_irmaos) - 1):
            d1, n1 = datas_irmaos[i]
            d2, n2 = datas_irmaos[i + 1]
            diff = (d2 - d1).days
            if 2 <= diff < 240:
                avisos.append(f"pos {pos}: irmãos {n1} ({d1.strftime('%d/%m/%Y')}) e {n2} ({d2.strftime('%d/%m/%Y')}) com apenas {diff} dias de diferença")

    # 3. Relações filho -> pai / mãe
    for pos, p in sorted(pessoas.items()):
        if p.get("mesmo_que") is not None:
            continue
        f_na, f_na_ap, f_nd, f_n_min, f_n_max, _, _, _, _, _ = info.get(pos, (None, False, None, None, None, None, False, None, None, None))
        if not f_na:
            continue
        fnome = p.get("nome", f"pos {pos}")
        for gpos, papel in ((2 * pos, "pai"), (2 * pos + 1, "mãe")):
            if gpos not in pessoas:
                continue
            gp = resolve(gpos) or pessoas[gpos]
            if gp.get("vivo") is True:
                continue
            g_na, g_na_ap, g_nd, g_n_min, g_n_max, g_ma, g_ma_ap, g_md, g_m_min, g_m_max = info.get(gpos, (None, False, None, None, None, None, False, None, None, None))
            gnome = gp.get("nome", f"pos {gpos}")
            if g_na:
                idade = f_na - g_na
                if g_n_min is not None and f_n_max is not None:
                    idade_max = f_n_max - g_n_min
                    if idade_max <= 0:
                        erros.append(f"pos {gpos} ({gnome}, {papel} de {fnome}): nasceu em {g_na}, depois ou no mesmo ano do filho ({f_na})")
                    elif idade_max < 13:
                        erros.append(f"pos {gpos} ({gnome}, {papel} de {fnome}): teria apenas {idade} anos no nascimento do filho ({g_na} -> {f_na})")
                    elif papel == "pai" and idade_max < 15:
                        avisos.append(f"pos {gpos} ({gnome}, pai de {fnome}): teria {idade} anos no nascimento do filho ({g_na} -> {f_na})")
                if papel == "mãe" and g_n_max is not None and f_n_min is not None and f_n_min - g_n_max > 55:
                    avisos.append(f"pos {gpos} ({gnome}, mãe de {fnome}): teria {idade} anos no nascimento do filho ({g_na} -> {f_na})")
            if g_ma and g_m_max is not None and f_n_min is not None:
                if papel == "mãe":
                    if g_md and f_nd and not (f_na_ap or g_ma_ap) and g_md < f_nd:
                        erros.append(f"pos {gpos} ({gnome}, mãe de {fnome}): morreu em {g_md.strftime('%d/%m/%Y')}, antes do nascimento do filho ({f_nd.strftime('%d/%m/%Y')})")
                    elif g_m_max < f_n_min:
                        erros.append(f"pos {gpos} ({gnome}, mãe de {fnome}): morreu em {g_ma}, antes do nascimento do filho ({f_na})")
                else:
                    if g_md and f_nd and not (f_na_ap or g_ma_ap) and (f_nd - g_md).days > 310:
                        erros.append(f"pos {gpos} ({gnome}, pai de {fnome}): morreu em {g_md.strftime('%d/%m/%Y')}, mais de 10 meses antes do filho ({f_nd.strftime('%d/%m/%Y')})")
                    elif g_m_max + 1 < f_n_min:
                        erros.append(f"pos {gpos} ({gnome}, pai de {fnome}): morreu em {g_ma}, mais de um ano antes do filho ({f_na})")

    # 4. Divergência de anos entre ficha e documento (régua de 5 anos de metodos/02-prova.md)
    for slug, d in sorted(docs.items()):
        da = monta.ano_de(d.get("ano"))
        if not da:
            continue
        tipo = str(d.get("tipo") or "").lower()
        for item in monta.lista(d.get("papeis")):
            if not isinstance(item, dict) or not item.get("pos"):
                continue
            pos = item["pos"]
            if pos not in pessoas:
                continue
            p = resolve(pos) or pessoas[pos]
            if p.get("vivo") is True:
                continue
            na, na_ap, nd, n_min, n_max, ma, ma_ap, _, m_min, m_max = info.get(pos, (None, False, None, None, None, None, False, None, None, None))
            papel = str(item.get("papel") or "")
            nome = p.get("nome", f"pos {pos}")
            folga_div_n = 0 if na_ap else 5
            folga_div_m = 0 if ma_ap else 5
            if tipo in ("nascimento", "batismo", "certidão") and TITULAR_NASC.match(papel) and na and not (
                    tipo == "nascimento" and not na_ap and nd and nd.year == na and _registro_tardio_confere(d, nd, da)):
                if (n_min is not None and da < n_min - folga_div_n) or (n_max is not None and da > n_max + folga_div_n):
                    avisos.append(f"pos {pos} ({nome}): nascimento na ficha ({na}) difere {abs(da - na)} anos de {slug} ({da}); confira se não é registro tardio ou outra pessoa")
            if tipo in ("óbito", "obito") and TITULAR_OBITO.match(papel) and ma:
                if (m_min is not None and da < m_min - folga_div_m) or (m_max is not None and da > m_max + folga_div_m):
                    avisos.append(f"pos {pos} ({nome}): morte na ficha ({ma}) difere {abs(da - ma)} anos de {slug} ({da})")
            folga_n = 0 if na_ap else 1
            folga_m = 0 if ma_ap else 1
            if n_min is not None and da < n_min - folga_n:
                erros.append(f"pos {pos} ({nome}): citado em {slug} ({da}) antes de nascer ({na})")
            if m_max is not None and da > m_max + folga_m and tipo not in ("óbito", "obito", "inventário", "inventario", "testamento") and not POS_MORTE_OK.search(papel) and not SO_CITADO.fullmatch(papel.strip()) and not (tipo in CITA_AVOS and SO_AVO.fullmatch(papel.strip())):
                # Ano da publicação não implica presença. Manter papéis ativos ou ambíguos em revisão.
                retrospectiva = tipo in ("livro", "livro de família") and re.fullmatch(
                    r"(?:citado|citada|(?:provável )?(?:filh[oa]|pai|mãe|av[ôó]|net[oa]|irmã|irmão|marido|mulher)(?: de [A-ZÀ-Ý][a-zà-ÿ]+|, [A-ZÀ-Ý][a-zà-ÿ]+)?)",
                    papel.strip())
                destino = referencias if retrospectiva else avisos
                destino.append(f"pos {pos} ({nome}): citado em {slug} ({da}) como '{papel}' depois da morte ({ma})")

    # 4b. Passo marcado provado ou certo, mas apoiado só em documento lido de resumo ou índice
    for pos, p in sorted(pessoas.items()):
        if p.get("vivo") is True or p.get("nivel") not in ("provado", "certo"):
            continue
        citados = [docs[s] for s in (p.get("passo") or {}).get("docs", []) if s in docs]
        if citados and all(str(d.get("lido") or "").lower() in LIDO_FRACO for d in citados):
            avisos.append(f"pos {pos} ({p.get('nome', '?')}): nível {p['nivel']}, mas o passo se apoia só em documento lido de resumo ou índice ({', '.join(d['slug'] for d in citados)}); leia na imagem ou rebaixe para provável")

    # 5. Passos fracos ordenados por quantos antepassados dependem deles
    pendurados = dict.fromkeys(pessoas, 0)
    for pos, p in pessoas.items():
        if p.get("nivel") != "pista":
            passo = pos >> 1
            while passo:  # desce até a raiz e conta um em cada passo do caminho, mesmo com ficha faltando no meio
                if passo in pendurados:
                    pendurados[passo] += 1
                passo >>= 1

    passos_fracos = []
    for pos, p in sorted(pessoas.items()):
        if pos == 1 or p.get("vivo") is True:
            continue
        nv = p.get("nivel") or "familia"
        if nv in ("provavel", "familia", "pista"):
            passos_fracos.append({
                "pos": pos,
                "nome": p.get("nome", ""),
                "nivel": nv,
                "pendurados": pendurados[pos],
            })
    passos_fracos.sort(key=lambda x: (-x["pendurados"], monta.ger(x["pos"]), x["pos"]))

    # 6. Papel lido na foto, mas sem a foto na página: quem abre a árvore só vê a transcrição.
    # Papel de menos de 110 anos fica de fora: ele pode citar gente viva, e deixar sem a foto pode ser de propósito.
    sem_foto = [{"slug": s, "titulo": d.get("titulo") or s, "link": bool(d.get("link"))}
                for s, d in docs.items() if str(d.get("lido") or "").lower() == "foto" and not d.get("foto")
                and (monta.ano_de(d.get("ano")) or hoje) <= hoje - monta.IDADE]

    return {"erros": erros, "avisos": avisos, "referencias_postumas": referencias, "passos_fracos": passos_fracos, "sem_foto": sem_foto}


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("dados", help="pasta com pessoas.json")
    ap.add_argument("--json", action="store_true", help="imprime o resultado em JSON")
    ap.add_argument("--estrito", action="store_true", help="sai com erro também se houver avisos")
    args = ap.parse_args(argv)
    r = auditar(args.dados)
    if args.json:
        print(json.dumps(r, ensure_ascii=False, indent=2))
    else:
        if r["erros"]:
            print(f"ERROS ({len(r['erros'])}):")
            for x in r["erros"]:
                print(f"  - {x}")
        if r["referencias_postumas"]:
            print(f"\nCITADOS EM LIVRO DEPOIS DA MORTE ({len(r['referencias_postumas'])}). O ano é o do livro, e não quer dizer que a pessoa estava viva:")
            for x in r["referencias_postumas"]:
                print("  -", x)
        if r["avisos"]:
            print(f"\nAVISOS ({len(r['avisos'])}):")
            for x in r["avisos"]:
                print(f"  - {x}")
        if r["passos_fracos"]:
            print(f"\nPASSOS FRACOS PRIORITÁRIOS ({len(r['passos_fracos'])}):")
            for x in r["passos_fracos"][:10]:
                dep = f", segura {x['pendurados']} acima" if x["pendurados"] else ""
                print(f"  - pos {x['pos']} {x['nome']} [{x['nivel']}{dep}]")
        if not r["erros"] and not r["avisos"]:
            print("Nenhuma contradição cronológica encontrada.")
        if r["sem_foto"]:
            print(f"\nLIDOS NA FOTO, MAS SEM A FOTO NA PÁGINA ({len(r['sem_foto'])}):")
            for x in r["sem_foto"][:10]:
                print(f"  - {x['slug']}: {x['titulo']}{'' if x['link'] else ' (sem link também)'}")
            if len(r["sem_foto"]) > 10:
                print(f"  ... e mais {len(r['sem_foto']) - 10}")
            print('  Já tem a imagem? Ponha na pasta de fotos e escreva o nome do arquivo no campo "foto".')
    falha = bool(r["erros"]) or (args.estrito and bool(r["avisos"]))
    sys.exit(1 if falha else 0)


if __name__ == "__main__":
    from saida import acentos
    acentos()
    main()
