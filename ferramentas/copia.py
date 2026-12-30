#!/usr/bin/env python3
"""Cópia de segurança da pasta da família, com o dia no nome e conferida na hora.

O git ignora minha-familia/ de propósito: ali há dado que não pode ir para a internet. Por isso mesmo, se o disco quebrar
ou um texto for apagado sem querer, não há de onde trazer. Este script guarda uma cópia fora do repositório.

  python3 ferramentas/copia.py guardar                     em Copias-da-familia, na pasta do seu usuário
  python3 ferramentas/copia.py guardar --em E:/Copias      também em outro lugar, como um pendrive. Ele lembra
  python3 ferramentas/copia.py ver                         de quando é a última, e o que mudou, entrou ou saiu depois dela
  python3 ferramentas/copia.py ver DOSSIE.md               as linhas que saíram deste texto e as que entraram, desde a cópia
  python3 ferramentas/copia.py conferir                    abre a última cópia inteira e diz se dá para voltar dela
  python3 ferramentas/copia.py voltar --so DOSSIE.md       traz o arquivo da última cópia e põe ao lado, em minha-familia/voltou/
  python3 ferramentas/copia.py voltar 20/12/2026 --so DOSSIE.md                  da última cópia daquele dia
  python3 ferramentas/copia.py voltar E:/Copias/minha-familia_2026-12-29_10h15.zip      perdeu a pasta: refaz inteira

Cada cópia é um .zip comum. Texto e planilha vão em todas. Foto, PDF e áudio pesam e não mudam: vão uma vez só, e por isso
as cópias ficam juntas na mesma pasta. Nada mudou desde a última? Ele não faz outra. Os lugares ficam em
minha-familia/copias.csv: para parar de copiar em um, apague a linha.

Nunca apaga e nunca escreve por cima. A cópia não tem senha: quem abre lê tudo, também o que é de gente viva.
"""
import argparse
import contextlib
import datetime
import difflib
import hashlib
import itertools
import json
import os
import re
import shutil
import sys
import tempfile
import unicodedata
import zipfile
import zlib
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import tabela_csv  # noqa: E402

RAIZ = Path(__file__).resolve().parent.parent
CASA = RAIZ / "minha-familia"
PADRAO = Path.home() / "Copias-da-familia"
LUGARES = "copias.csv"  # em minha-familia/. É deste computador, e não entra na cópia
DENTRO = "minha-familia/"  # a pasta, dentro do .zip
VOLTOU = "voltou"  # onde fica o que veio de uma cópia, em minha-familia/. Também não entra na próxima
PEQUENO = 100_000  # até este tamanho, em bytes, o arquivo vai em toda cópia
LIXO = {".DS_Store", "Thumbs.db", "desktop.ini"}
APERTADO = set(".jpg .jpeg .png .webp .heic .gif .mp3 .m4a .ogg .opus .aac .mp4 .mov .pdf .zip".split())  # comprimir de novo só gasta tempo
DEFEITO = (OSError, EOFError, KeyError, ValueError, RuntimeError, zipfile.BadZipFile, zlib.error)  # o que o Python diz de um .zip estragado
NUVEM = ("onedrive", "dropbox", "google drive", "googledrive", "meu drive", "my drive", "icloud", "mobile documents", "cloudstorage")
LEIA = """Cópia de segurança da pasta minha-familia, do projeto Genealogia Brasil.

Com o projeto baixado: python3 ferramentas/copia.py voltar ENDEREÇO-DESTE-ARQUIVO.zip

Sem programa nenhum: extraia todas as cópias desta pasta no mesmo lugar, da mais velha para a mais nova, e deixe a mais nova
substituir. Foto, PDF e áudio estão só na primeira cópia em que apareceram.

Aqui há dado de gente viva. Não mande este arquivo para ninguém.
"""


def agora():
    return datetime.datetime.now()


def peso(n):
    return (f"{n / 1e9:.1f} GB" if n >= 1e9 else f"{n / 1e6:.1f} MB" if n >= 1e6 else f"{n / 1e3:.0f} KB").replace(".", ",")


def tantos(n, nome="arquivo"):
    return f"{n} {nome}{'s' * (n != 1)}"


def marca(f, para=None):
    """A impressão digital do conteúdo: dois arquivos iguais dão o mesmo número, tenham o nome que tiverem. Com `para`, copia enquanto lê."""
    h = hashlib.sha256()
    for bloco in iter(lambda: f.read(1 << 20), b""):
        h.update(bloco)
        if para:
            para.write(bloco)
    return h.hexdigest()


def familia(casa):
    casa = Path(casa).resolve()
    if not casa.is_dir():
        sys.exit(f"Não achei {casa}. Perdeu a pasta? voltar traz de uma cópia.")
    return casa


def copias(pasta):
    """As cópias de um lugar, da mais velha para a mais nova. No mesmo minuto, a "_2" vem depois."""
    return sorted(Path(pasta).glob("minha-familia_*.zip"), key=lambda c: (c.name[:30], len(c.name), c.name))


def indice(copia):
    """{nome: {tamanho, hora, marca, aqui}}: o que a pasta tinha no dia. `aqui` diz se o conteúdo está nesta cópia ou em uma anterior."""
    try:
        with zipfile.ZipFile(copia) as z:
            return json.loads(z.read("copia.json"))["arquivos"]
    except (OSError, KeyError, ValueError, zipfile.BadZipFile):
        return {}


def guardados(pasta):
    """{marca: (cópia, nome)} de cada conteúdo que as cópias deste lugar têm."""
    return {x["marca"]: (c, nome) for c in copias(pasta) for nome, x in indice(c).items() if x["aqui"]}


def retrato(casa, antes):
    """({nome: {caminho, tamanho, hora, marca}}, [o que não deu para ler]) da pasta de hoje. Arquivo grande com o tamanho e a hora de `antes` não é lido de novo."""
    hoje, fora, vistas = {}, [], set()
    # pasta que não abre é dita, e não esquecida. Atalho para outro disco é seguido, uma vez só
    for pasta, pastas, nomes in os.walk(casa, followlinks=True, onerror=lambda erro: fora.append(Path(erro.filename).relative_to(casa).as_posix() + "/")):
        real = os.path.realpath(pasta)
        if real in vistas:
            pastas[:] = []
            continue
        vistas.add(real)
        pastas[:] = sorted(p for p in pastas if p != "__pycache__" and (Path(pasta), p) != (Path(casa), VOLTOU))
        for n in sorted(nomes):
            p = Path(pasta) / n
            nome = p.relative_to(casa).as_posix()
            if n in LIXO or n.endswith((".lock", ".novo", ".parte")) or nome == LUGARES:
                continue
            try:
                s, velho = p.stat(), antes.get(nome, {})
                x = {"caminho": p, "tamanho": s.st_size, "hora": int(s.st_mtime)}
                if s.st_size > PEQUENO and (velho.get("tamanho"), velho.get("hora")) == (x["tamanho"], x["hora"]):
                    x["marca"] = velho["marca"]
                else:
                    with open(p, "rb") as f:
                        x["marca"] = marca(f)
                nome.encode("utf-8")
                hoje[nome] = x
            except (OSError, UnicodeError):
                fora.append(nome)
    return hoje, fora


def lugares(casa):
    return tabela_csv.ler(casa / LUGARES, ["pasta", "ultima"], ("pasta",), "pasta")


def anota(casa, destino, dia):
    with tabela_csv.trava(casa / LUGARES):
        outros = [x for x in lugares(casa) if x["pasta"] != str(destino)]
        tabela_csv.gravar(casa / LUGARES, sorted(outros + [{"pasta": str(destino), "ultima": f"{dia:%d/%m/%Y %H:%M}"}], key=lambda x: x["pasta"]), ["pasta", "ultima"])


def novo_lugar(casa, pedido):
    destino = Path(pedido).expanduser().resolve()
    acima = (destino, *destino.parents)
    if RAIZ in acima or casa in acima or any((p / ".git").exists() for p in acima):
        sys.exit(f"{destino} fica dentro de um repositório, e a cópia poderia ir para a internet junto com ele. Escolha uma pasta de fora.")
    if not destino.parent.is_dir():
        sys.exit(f"Não achei {destino.parent}. O pendrive está ligado?")
    destino.mkdir(exist_ok=True)
    return destino


def escreve(destino, hoje, tem, dia):
    """Faz a cópia, abre de novo, compara arquivo por arquivo e só então dá o nome. Devolve (cópia, [o que sumiu antes de ser copiado])."""
    fd, parte = tempfile.mkstemp(dir=destino, prefix="copia_", suffix=".parte")
    fora = []
    try:
        with os.fdopen(fd, "w+b") as bruto:
            with zipfile.ZipFile(bruto, "w", zipfile.ZIP_DEFLATED) as z:
                z.writestr("LEIA-ME.txt", LEIA)
                for nome, x in list(hoje.items()):
                    caminho = x.pop("caminho")
                    x["aqui"] = x["tamanho"] <= PEQUENO or x["marca"] not in tem
                    if x["aqui"]:
                        try:
                            info, de = zipfile.ZipInfo.from_file(caminho, DENTRO + nome, strict_timestamps=False), open(caminho, "rb")
                        except OSError:  # mudou de nome ou de pasta neste meio-tempo
                            fora.append(nome)
                            del hoje[nome]
                            continue
                        info.compress_type = zipfile.ZIP_STORED if caminho.suffix.lower() in APERTADO else zipfile.ZIP_DEFLATED
                        with de, z.open(info, "w") as para:
                            x["marca"] = marca(de, para)
                            x["tamanho"] = de.tell()
                        tem[x["marca"]] = (None, nome)
                z.writestr("copia.json", json.dumps({"quando": f"{dia:%Y-%m-%d %H:%M}", "arquivos": hoje}, ensure_ascii=False))
            bruto.flush()
            os.fsync(bruto.fileno())
            with zipfile.ZipFile(bruto) as z:
                for nome, x in hoje.items():
                    if x["aqui"]:
                        with z.open(DENTRO + nome) as f:
                            if marca(f) != x["marca"]:
                                sys.exit(f"{nome} não ficou igual na cópia. {destino} pode estar com defeito: guarde em outro lugar, com --em. Não deixei cópia pela metade.")
        for n in itertools.count(1):
            copia = destino / f"minha-familia_{dia:%Y-%m-%d_%Hh%M}{f'_{n}' if n > 1 else ''}.zip"
            try:
                open(copia, "x").close()  # reserva o nome: dois agentes podem guardar no mesmo minuto
            except FileExistsError:
                continue
            try:
                os.replace(parte, copia)
            except OSError:
                copia.unlink()
                raise
            return copia, fora
    finally:
        if os.path.exists(parte):
            os.unlink(parte)


def guarda_em(casa, destino, inteira=False):
    antes, dia = copias(destino), agora()
    ultimo = indice(antes[-1]) if antes else {}
    hoje, fora = retrato(casa, ultimo)
    tem = {} if inteira else guardados(destino)
    if not hoje:
        sys.exit(f"{casa} está vazia. Não há o que copiar.")
    if {n: x["marca"] for n, x in hoje.items()} == {n: x["marca"] for n, x in ultimo.items()} and all(x["marca"] in tem for x in hoje.values()):
        print(f"Nada mudou desde a última cópia, {antes[-1]}. Não fiz outra.")
    else:
        falta = sum(x["tamanho"] for x in hoje.values() if x["tamanho"] <= PEQUENO or x["marca"] not in tem)
        if shutil.disk_usage(destino).free < falta * 1.05:
            sys.exit(f"Não cabe: a cópia precisa de até {peso(falta)}, e {destino} só tem {peso(shutil.disk_usage(destino).free)} livres.")
        if falta > 2e8:
            print(f"Copiando {peso(falta)} para {destino}. Pode levar alguns minutos.", flush=True)
        try:
            copia, sumiram = escreve(destino, hoje, tem, dia)
        except OSError as erro:
            sys.exit(f"Não consegui gravar em {destino}: {erro.strerror or erro}. Não deixei cópia pela metade." + (" Pendrive no formato FAT32 não aceita arquivo de mais de 4 GB." if falta > 4e9 else ""))
        fora += sumiram
        velhos = sum(not x["aqui"] for x in hoje.values())
        print(f"Cópia feita e conferida: {copia} ({peso(copia.stat().st_size)}).")
        print(f"{tantos(len(hoje))} da pasta." + (f" {tantos(velhos)} já {'estavam' if velhos != 1 else 'estava'} em uma cópia anterior deste lugar." if velhos and antes else ""))
    anota(casa, destino, dia)
    if not antes:
        print("A cópia não tem senha: quem abrir o arquivo lê tudo, também o que é de gente viva.")
        if any(x in str(destino).lower() for x in NUVEM):
            print(f"Esta pasta parece subir para a nuvem, e a cópia vai junto. Não quer? Apague a cópia e a linha dela em minha-familia/{LUGARES}, e escolha outra pasta.")
        elif os.stat(casa).st_dev == os.stat(destino).st_dev:
            print("Ela está no mesmo disco da pasta: salva de arquivo apagado sem querer, mas não de disco quebrado. Faça outra em um pendrive, com --em.")
    return fora


def cmd_guardar(o):
    casa = familia(o.casa)
    ja = lugares(casa)
    destinos = [novo_lugar(casa, o.em)] if o.em else [Path(x["pasta"]) for x in ja] or [novo_lugar(casa, PADRAO)]
    ligados = [d for d in destinos if d.is_dir()]
    for x in ja:
        if Path(x["pasta"]) in destinos and not Path(x["pasta"]).is_dir():
            print(f"Não achei {x['pasta']}. O pendrive está ligado? A última cópia de lá é de {x['ultima']}.")
    if not ligados:
        sys.exit("Não guardei nada. Para copiar em outro lugar, use --em.")
    fora, problemas = set(), []
    for d in ligados:
        try:
            fora |= set(guarda_em(casa, d, o.inteira))
        except SystemExit as erro:  # o pendrive está cheio? A cópia do outro lugar sai assim mesmo
            problemas.append(str(erro))
    if fora:
        problemas.append("Não consegui ler, e ficou fora da cópia: " + ", ".join(sorted(fora)))
    if problemas:
        sys.exit("\n".join(problemas))


def liso(texto):
    return "".join(x for x in unicodedata.normalize("NFKD", texto).lower() if not unicodedata.combining(x))


def dia_da(copia):
    """O dia e a hora que estão no nome da cópia. Trocaram o nome? Vale a data do arquivo."""
    m = re.search(r"\d{4}-\d\d-\d\d_\d\dh\d\d", copia.name)
    return datetime.datetime.strptime(m.group(), "%Y-%m-%d_%Hh%M") if m else datetime.datetime.fromtimestamp(copia.stat().st_mtime)


def escolhe(casa, pedido=None):
    """A cópia pedida: o endereço dela, um dia, ou a mais nova dos lugares conhecidos."""
    if pedido and Path(pedido).expanduser().is_file():
        return Path(pedido).expanduser().resolve()
    todas = sorted((c for x in lugares(casa) or [{"pasta": PADRAO}] for c in copias(x["pasta"])), key=dia_da)
    if pedido:
        dia = re.sub(r"^(\d\d)/(\d\d)/(\d{4})$", r"\3-\2-\1", pedido.strip())
        todas = [c for c in todas if dia in c.name]
    if not todas:
        sys.exit(f"Não achei cópia{' de ' + pedido if pedido else ''}. Se ela está em outro lugar, dê o endereço do arquivo .zip.")
    return todas[-1]


def abre_indice(qual):
    """(o que a cópia tem, "29/12/2026 às 10h15")."""
    tudo = indice(qual)
    if not tudo:
        sys.exit(f"{qual} não abre, ou não foi feita por este programa. Para não ficar sem cópia, faça outra com guardar.")
    return tudo, f"{dia_da(qual):%d/%m/%Y às %Hh%M}"


def nome_aqui(nome, windows=os.name == "nt"):
    """O Windows não aceita alguns sinais que o Mac e o Linux aceitam em nome de arquivo."""
    return re.sub(r'[<>:"|?*]', "_", nome) if windows else nome


@contextlib.contextmanager
def leitor(qual):
    """Dá uma função que abre o conteúdo de um arquivo, nesta cópia ou na anterior que o guardou."""
    onde, abertas = guardados(qual.parent), {}

    def abre(nome, x):
        copia, la = (qual, nome) if x["aqui"] else onde[x["marca"]]
        if copia not in abertas:
            abertas[copia] = zipfile.ZipFile(copia)
        return abertas[copia].open(DENTRO + la)
    try:
        yield abre
    finally:
        for z in abertas.values():
            z.close()


def traz(qual, pedidos, para):
    """Tira da cópia e compara antes de dar o nome. Devolve ([veio], [já estava lá], [não deu])."""
    veio, estava, falta, raiz = [], [], [], para.resolve()
    with leitor(qual) as abre:
        for nome, x in pedidos.items():
            destino = (raiz / nome_aqui(nome)).resolve()
            if raiz not in destino.parents:  # nome mexido, que levaria para fora da pasta
                falta.append(nome)
            elif destino.exists():
                estava.append(nome)
            else:
                parte = destino.with_name(destino.name + ".parte")
                try:
                    destino.parent.mkdir(parents=True, exist_ok=True)
                    with abre(nome, x) as f, open(parte, "wb") as g:
                        inteiro = marca(f, g) == x["marca"]
                    if inteiro:
                        with contextlib.suppress(OSError, OverflowError):  # data estranha não impede de trazer
                            os.utime(parte, (x["hora"], x["hora"]))
                        os.replace(parte, destino)
                    (veio if inteiro else falta).append(nome)
                except DEFEITO:
                    falta.append(nome)
                finally:
                    if parte.exists():
                        parte.unlink()
    return veio, estava, falta


def compara(casa, copia):
    """{mudou, entrou, saiu, trocou de nome} da pasta de hoje para a cópia."""
    antes = abre_indice(copia)[0]
    hoje, _ = retrato(casa, antes)
    entrou, saiu = [n for n in hoje if n not in antes], [n for n in antes if n not in hoje]
    nome_novo = {hoje[n]["marca"]: n for n in entrou if hoje[n]["tamanho"]}
    trocou = {n: nome_novo[antes[n]["marca"]] for n in saiu if antes[n]["marca"] in nome_novo}
    return {"mudou": [n for n in hoje if n in antes and hoje[n]["marca"] != antes[n]["marca"]],
            "saiu": [n for n in saiu if n not in trocou],
            "entrou": [n for n in entrou if n not in trocou.values()],
            "trocou de nome": [f"{a} → {b}" for a, b in trocou.items()]}


def linhas(dados):
    """As linhas de um texto, ou None se for foto, PDF ou outra coisa que não se lê."""
    if b"\0" in dados:
        return None
    try:
        return dados.decode("utf-8-sig").splitlines()
    except UnicodeDecodeError:
        return dados.decode("cp1252", errors="replace").splitlines()


def ver_texto(casa, o):
    qual = escolhe(casa, o.copia)
    tudo, dia = abre_indice(qual)
    nomes = [n for n in tudo if liso(o.arquivo) in liso(n)]
    nomes = [n for n in nomes if liso(o.arquivo) in (liso(n), liso(n.rpartition("/")[2]))] or nomes
    if len(nomes) != 1:
        sys.exit(f"Na cópia de {dia} não há arquivo com \"{o.arquivo}\" no nome." if not nomes else "Qual deles?\n  " + "\n  ".join(nomes[:20]))
    nome = nomes[0]
    try:
        with leitor(qual) as abre, abre(nome, tudo[nome]) as f:
            antes = linhas(f.read())
    except DEFEITO:
        sys.exit(f"Não consegui ler {nome} na cópia de {dia}. Rode conferir.")
    hoje = linhas((casa / nome).read_bytes()) if (casa / nome).is_file() else []
    if antes is None or hoje is None:
        sys.exit(f"{nome} não é texto. Para comparar, traga o da cópia com voltar --so e abra os dois.")
    mudou = [x for x in list(difflib.unified_diff(antes, hoje, n=0, lineterm=""))[2:] if not x.startswith("@@")]  # as duas primeiras são o cabeçalho
    sairam, entraram = sum(x[0] == "-" for x in mudou), sum(x[0] == "+" for x in mudou)
    print(f"{nome}, desde a cópia de {dia}: " + (f"{tantos(sairam, 'linha')} a menos (-) e {tantos(entraram, 'linha')} a mais (+)." if mudou else "nada mudou."))
    for x in mudou[: o.max]:
        print(f"  {x[0]} {x[1:]}")
    if len(mudou) > o.max:
        print(f"  e mais {tantos(len(mudou) - o.max, 'linha')} (use --max)")


def cmd_ver(o):
    casa = familia(o.casa)
    if o.arquivo:
        return ver_texto(casa, o)
    for x in lugares(casa):
        la = copias(x["pasta"])
        print(f"{x['pasta']}: " + (f"{len(la)} {'cópia' if len(la) == 1 else 'cópias'}, {peso(sum(c.stat().st_size for c in la))}, a última de {dia_da(la[-1]):%d/%m/%Y às %Hh%M}." if la else f"não achei. O pendrive está ligado? A última cópia de lá é de {x['ultima']}."))
    if not any(copias(x["pasta"]) for x in lugares(casa) or [{"pasta": PADRAO}]):
        sys.exit("Não há cópia ao alcance. Faça uma com guardar.")
    qual = escolhe(casa)
    dias, listas = (agora() - dia_da(qual)).days, compara(casa, qual)
    print(f"\nA mais nova tem {tantos(dias, 'dia')}." if dias else "\nA mais nova é de menos de um dia.", end=" ")
    if not any(listas.values()):
        print("Nada mudou depois dela.")
        return
    print("Depois dela:")
    for titulo, itens in listas.items():
        for n in itens[: o.max]:
            print(f"  {titulo:<7} {n}")
        if len(itens) > o.max:
            print(f"  {titulo:<7} e mais {len(itens) - o.max} (use --max)")
    if listas["saiu"]:
        print(f"Saiu sem querer? voltar --so \"{listas['saiu'][0].rpartition('/')[2]}\" traz de volta.")
    if dias >= 7:
        print("Já passou de uma semana. Guarde outra.")


def cmd_conferir(o):
    qual = escolhe(Path(o.casa).resolve(), o.copia)
    tudo, dia = abre_indice(qual)
    falta = []
    with leitor(qual) as abre:
        for nome, x in tudo.items():
            try:
                with abre(nome, x) as f:
                    if marca(f) != x["marca"]:
                        falta.append(nome)
            except DEFEITO:
                falta.append(nome)
    if falta:
        sys.exit(f"Na cópia de {dia}, {len(falta)} de {tantos(len(tudo))} não {'abrem' if len(falta) > 1 else 'abre'}. Faça outra agora, com guardar --inteira.\n  " + "\n  ".join(falta[:20]))
    print(f"A cópia de {dia} está boa: {'os ' + tantos(len(tudo)) + ' abrem e são iguais' if len(tudo) > 1 else 'o arquivo abre e é igual'} ao que foi guardado.")


def cmd_voltar(o):
    casa = Path(o.casa).resolve()
    qual = escolhe(casa, o.copia)
    tudo, dia = abre_indice(qual)
    pedidos = {n: x for n, x in tudo.items() if liso(o.so or "") in liso(n)}
    if not pedidos:
        sys.exit(f"Na cópia de {dia} não há arquivo com \"{o.so}\" no nome.")
    perdeu = not casa.is_dir() or not any(casa.iterdir())
    para = casa if perdeu else casa / VOLTOU / f"{dia_da(qual):%Y-%m-%d_%Hh%M}"
    veio, estava, falta = traz(qual, pedidos, para)
    if veio and perdeu:
        anota(casa, qual.parent, dia_da(qual))  # a lista de lugares não vai na cópia
    if veio:
        print(f"{tantos(len(veio))} da cópia de {dia}, em {para}")
        for n in veio[:10] if o.so else []:
            print(f"  {n}")
        if not perdeu:
            print(f"O que está na pasta hoje continua como estava. Compare e traga o que precisa. Depois a pasta {VOLTOU}/ pode sair: tudo segue na cópia.")
    if estava:
        print(f"{tantos(len(estava))} já estava{'m' * (len(estava) != 1)} em {para}, e não mexi.")
    if falta:
        sys.exit(f"Não consegui trazer {tantos(len(falta))}: a cópia que tinha o conteúdo foi apagada ou está com defeito.\n  " + "\n  ".join(falta[:20]))


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    comum = argparse.ArgumentParser(add_help=False)
    comum.add_argument("--casa", default=str(CASA), help="a pasta da família (padrão: minha-familia)")
    sub = ap.add_subparsers(required=True, metavar="o que fazer")
    p = sub.add_parser("guardar", parents=[comum], help="faz uma cópia da pasta da família")
    p.add_argument("--em", help="pasta de fora do repositório, como a de um pendrive. Vale também para as próximas vezes")
    p.add_argument("--inteira", action="store_true", help="foto e PDF vão de novo: para levar a outro computador, ou quando conferir achou defeito")
    p.set_defaults(faz=cmd_guardar)
    p = sub.add_parser("ver", parents=[comum], help="onde estão as cópias e o que mudou depois da última")
    p.add_argument("arquivo", nargs="?", help="um texto ou planilha: mostra o que mudou dentro dele")
    p.add_argument("--copia", help="o endereço de outra cópia, ou um dia (20/12/2026)")
    p.add_argument("--max", type=int, default=15, help="quantas linhas mostrar de cada tipo (15)")
    p.set_defaults(faz=cmd_ver)
    p = sub.add_parser("conferir", parents=[comum], help="abre a cópia inteira e compara com o que foi guardado")
    p.add_argument("copia", nargs="?", help="o endereço do .zip, ou um dia (20/12/2026). Sem nada, a cópia mais nova")
    p.set_defaults(faz=cmd_conferir)
    p = sub.add_parser("voltar", parents=[comum], help="traz de volta a pasta inteira ou um arquivo, sem escrever por cima")
    p.add_argument("copia", nargs="?", help="o endereço do .zip, ou um dia (20/12/2026). Sem nada, a cópia mais nova")
    p.add_argument("--so", help="só os arquivos com este pedaço no nome")
    p.set_defaults(faz=cmd_voltar)
    o = ap.parse_args(argv)
    o.faz(o)


if __name__ == "__main__":
    from saida import acentos
    acentos()
    main()
