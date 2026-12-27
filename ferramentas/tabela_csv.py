"""Leitura e escrita de planilhas CSV usadas pelas ferramentas.

O Excel e o Numbers às vezes trocam ponto e vírgula por vírgula e UTF-8 por
Windows-1252 ao salvar. Este módulo lê qualquer um dos dois jeitos e protege
células que começam com =, +, - ou @ para não virarem fórmula na planilha.
"""
import contextlib
import csv
import io
import os
import sys
import tempfile
from pathlib import Path

FORMULAS = tuple("=+-@")


def detectar(caminho, obrigatorias):
    """Devolve (texto, separador, formato, colunas) de um CSV existente."""
    dados = Path(caminho).read_bytes()
    try:
        texto, formato = dados.decode("utf-8-sig"), "utf-8"
    except UnicodeDecodeError:
        texto, formato = dados.decode("cp1252", errors="replace"), "cp1252"
    cabecalho = texto.split("\n", 1)[0].rstrip("\r").replace('"', "").strip()
    obrig = set(obrigatorias)
    for sinal in ";,\t":
        colunas = [c.strip() for c in cabecalho.split(sinal)]
        if obrig <= set(colunas):
            return texto, sinal, formato, colunas
    return None


def ler(caminho, colunas, obrigatorias, chave):
    """Lê um CSV para lista de dicionários, aceitando ; , ou tab e UTF-8 ou cp1252."""
    p = Path(caminho)
    if not p.exists():
        return []
    achado = detectar(p, obrigatorias)
    if achado is None:
        sys.exit(f"Não entendi o cabeçalho de {p}. A primeira linha precisa ser: {';'.join(colunas)}")
    texto, sinal, _, _ = achado
    saida = []
    for bruto in csv.DictReader(io.StringIO(texto, newline=""), delimiter=sinal):
        bruto.pop(None, None)
        item = {}
        for c in colunas:
            item[c] = (bruto.get(c) or "").strip()
        for c, v in bruto.items():
            if c not in item:
                item[c] = (v or "").strip()
        if item.get(chave):
            saida.append(item)
    return saida


def proteger(valor):
    """Põe espaço na frente de =, +, - ou @ para a planilha não ler como conta."""
    texto = str(valor or "")
    return " " + texto if texto[:1] in FORMULAS else texto


def em_texto(valores, sinal=";"):
    buf = io.StringIO()
    csv.writer(buf, delimiter=sinal, lineterminator="\n").writerow([proteger(v) for v in valores])
    return buf.getvalue()


def gravar(caminho, linhas, colunas, sinal=";"):
    """Grava a planilha inteira em arquivo temporário único e troca de uma vez."""
    p = Path(caminho)
    p.parent.mkdir(parents=True, exist_ok=True)
    todas = list(colunas) + sorted({c for x in linhas for c in x if c not in colunas})
    fd, tmp_nome = tempfile.mkstemp(dir=str(p.parent), prefix=p.name + ".", suffix=".novo")
    try:
        with os.fdopen(fd, "w", encoding="utf-8-sig", newline="") as f:
            w = csv.writer(f, delimiter=sinal, lineterminator="\n")
            w.writerow(todas)
            for x in linhas:
                w.writerow([proteger(x.get(c, "")) for c in todas])
        os.replace(tmp_nome, p)
    except Exception:
        try:
            os.unlink(tmp_nome)
        except OSError:
            pass
        raise


@contextlib.contextmanager
def trava(caminho):
    """Evita que dois times gravem no mesmo CSV no mesmo instante."""
    cadeado = Path(caminho).with_name(Path(caminho).name + ".lock")
    cadeado.parent.mkdir(parents=True, exist_ok=True)
    with open(cadeado, "a+", encoding="utf-8") as f:
        bloqueou = False
        try:
            if os.name == "nt":
                import msvcrt
                f.seek(0)
                msvcrt.locking(f.fileno(), msvcrt.LK_LOCK, 1)
                bloqueou = True
            else:
                import fcntl
                fcntl.flock(f.fileno(), fcntl.LOCK_EX)
                bloqueou = True
        except OSError:
            pass
        try:
            yield
        finally:
            if bloqueou:
                try:
                    if os.name == "nt":
                        import msvcrt
                        f.seek(0)
                        msvcrt.locking(f.fileno(), msvcrt.LK_UNLCK, 1)
                    else:
                        import fcntl
                        fcntl.flock(f.fileno(), fcntl.LOCK_UN)
                except OSError:
                    pass
