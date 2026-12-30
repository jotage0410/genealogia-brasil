"""copia.py: a cópia de segurança da pasta da família. As famílias são inventadas."""
import contextlib
import datetime
import io
import json
import os
import sys
import tempfile
import unittest
import zipfile
from pathlib import Path
from unittest import mock

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "ferramentas"))
import copia  # noqa: E402

FOTO = bytes(range(256)) * 800  # 200 KB: grande, vai uma vez só


class ComPasta(unittest.TestCase):
    def setUp(self):
        t = tempfile.TemporaryDirectory()
        self.addCleanup(t.cleanup)
        self.base = Path(t.name).resolve()
        self.casa, self.pen, self.dia = self.base / "minha-familia", self.base / "pen", datetime.datetime(2026, 12, 29, 10, 15)
        self.poe("DOSSIE.md", "Rita Curió nasceu na Vila do Ipê.\n")
        self.poe("evidencias/1871_casamento_bento-jatoba.jpg", FOTO)
        self.poe("evidencias/1871_casamento_bento-jatoba.txt", "Aos dez de maio\n")
        self.addCleanup(mock.patch.stopall)
        mock.patch.object(copia, "agora", lambda: self.dia).start()
        mock.patch.object(copia, "PADRAO", self.base / "Copias-da-familia").start()

    def poe(self, nome, conteudo):
        p = self.casa / nome
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_bytes(conteudo if isinstance(conteudo, bytes) else conteudo.encode("utf-8"))
        return p

    def roda(self, *args):
        saida = io.StringIO()
        with contextlib.redirect_stdout(saida):
            copia.main([args[0], "--casa", str(self.casa), *map(str, args[1:])])
        return saida.getvalue()

    def na_pasta(self):
        """O que é da família. A lista de lugares é deste computador."""
        return {p.relative_to(self.casa).as_posix(): p.read_bytes() for p in self.casa.rglob("*") if p.is_file() and not p.name.startswith("copias.csv")}

    def dentro(self, arquivo):
        with zipfile.ZipFile(arquivo) as z:
            return {n: z.read(n) for n in z.namelist()}


class Guardar(ComPasta):
    def test_a_copia_abre_e_tem_tudo(self):
        self.poe(".DS_Store", "lixo")
        self.poe("nomes.csv.lock", "")
        saida = self.roda("guardar")
        arquivo = self.base / "Copias-da-familia" / "minha-familia_2026-12-29_10h15.zip"
        self.assertIn(f"Cópia feita e conferida: {arquivo}", saida)
        self.assertIn("não tem senha", saida)
        self.assertIn("no mesmo disco", saida)
        tem = self.dentro(arquivo)
        self.assertEqual(sorted(tem), ["LEIA-ME.txt", "copia.json", "minha-familia/DOSSIE.md", "minha-familia/evidencias/1871_casamento_bento-jatoba.jpg", "minha-familia/evidencias/1871_casamento_bento-jatoba.txt"])
        self.assertEqual(tem["minha-familia/evidencias/1871_casamento_bento-jatoba.jpg"], FOTO)
        self.assertNotIn(str(self.base), tem["copia.json"].decode())  # o endereço da pasta traz o nome do usuário

    def test_foto_vai_uma_vez_e_texto_em_todas(self):
        self.roda("guardar", "--em", self.pen)
        self.poe("DOSSIE.md", "Rita Curió nasceu no Cedro.\n")
        saida = self.roda("guardar")
        self.assertIn("minha-familia_2026-12-29_10h15_2.zip", saida)
        self.assertIn("3 arquivos da pasta. 1 arquivo já estava em uma cópia anterior", saida)
        self.assertNotIn("senha", saida)  # o aviso é só na primeira
        tem = self.dentro(copia.copias(self.pen)[-1])
        self.assertIn("minha-familia/evidencias/1871_casamento_bento-jatoba.txt", tem)
        self.assertNotIn("minha-familia/evidencias/1871_casamento_bento-jatoba.jpg", tem)

    def test_nada_mudou(self):
        self.roda("guardar", "--em", self.pen)
        self.dia += datetime.timedelta(1)
        self.assertIn("Nada mudou desde a última cópia", self.roda("guardar"))
        self.assertEqual(len(copia.copias(self.pen)), 1)
        self.assertIn("30/12/2026 10:15", (self.casa / "copias.csv").read_text("utf-8-sig"))

    def test_apagaram_a_copia_que_tinha_a_foto(self):
        self.roda("guardar", "--em", self.pen)
        self.poe("DOSSIE.md", "Outro texto\n")
        self.roda("guardar")
        copia.copias(self.pen)[0].unlink()
        self.dia += datetime.timedelta(1)
        self.assertIn("Cópia feita", self.roda("guardar"))
        self.assertIn("minha-familia/evidencias/1871_casamento_bento-jatoba.jpg", self.dentro(copia.copias(self.pen)[-1]))

    def test_nunca_dentro_de_repositorio(self):
        (self.base / "outro" / ".git").mkdir(parents=True)
        for lugar in (RAIZ, RAIZ / "docs" / "copias", self.casa / "copias", self.base / "outro" / "copias"):
            with self.subTest(lugar=lugar), self.assertRaisesRegex(SystemExit, "dentro de um repositório"):
                self.roda("guardar", "--em", lugar)
            self.assertFalse((lugar / "minha-familia_2026-12-29_10h15.zip").exists())
        self.assertFalse((RAIZ / "docs" / "copias").exists())

    def test_dois_lugares_e_um_desligado(self):
        self.roda("guardar")
        self.roda("guardar", "--em", self.pen)
        self.pen.rename(self.base / "desligado")
        self.poe("DOSSIE.md", "Mais uma linha\n")
        saida = self.roda("guardar")
        self.assertIn("O pendrive está ligado? A última cópia de lá é de 29/12/2026 10:15.", saida)
        self.assertEqual(len(copia.copias(self.base / "Copias-da-familia")), 2)
        (self.base / "Copias-da-familia").rename(self.base / "desligado2")
        with self.assertRaisesRegex(SystemExit, "Não guardei nada"):
            self.roda("guardar")
        with self.assertRaisesRegex(SystemExit, "O pendrive está ligado"):
            self.roda("guardar", "--em", self.base / "nada" / "copias")

    def test_nuvem(self):
        (self.base / "OneDrive").mkdir()
        self.assertIn("parece subir para a nuvem", self.roda("guardar", "--em", self.base / "OneDrive" / "copias"))

    def test_nao_deixa_copia_pela_metade(self):
        certa, vezes = copia.marca, []

        def errada(f, para=None):
            vezes.append(1)
            return certa(f, para) if len(vezes) <= 6 else "outra"  # três para ver, três para copiar, e erra na hora de conferir
        with mock.patch.object(copia, "marca", errada), self.assertRaisesRegex(SystemExit, "não ficou igual na cópia"):
            self.roda("guardar", "--em", self.pen)
        with mock.patch.object(copia.os, "replace", side_effect=OSError(28, "No space left on device")), self.assertRaisesRegex(SystemExit, "Não consegui gravar"):
            self.roda("guardar", "--em", self.pen)
        self.assertEqual(list(self.pen.iterdir()), [])

    def test_o_que_nao_deu_para_ler_e_dito_e_o_resto_vai(self):
        certa = copia.marca

        def falha(f, para=None):
            if str(getattr(f, "name", "")).endswith(".jpg"):
                raise OSError(5, "Input/output error")
            return certa(f, para)
        with mock.patch.object(copia, "marca", falha), self.assertRaisesRegex(SystemExit, "ficou fora da cópia: evidencias/1871_casamento_bento-jatoba.jpg"):
            self.roda("guardar", "--em", self.pen)
        self.assertIn("minha-familia/DOSSIE.md", self.dentro(copia.copias(self.pen)[0]))

    def test_pasta_que_nao_abre_e_dita(self):
        andar = os.walk

        def nega(topo, onerror=None, **k):
            onerror(PermissionError(13, "Permission denied", str(self.casa / "fechada")))
            return andar(topo, onerror=onerror, **k)
        with mock.patch.object(copia.os, "walk", nega), self.assertRaisesRegex(SystemExit, "ficou fora da cópia: fechada/"):
            self.roda("guardar", "--em", self.pen)

    def test_atalho_e_seguido_uma_vez(self):
        (self.base / "outro-disco").mkdir()
        (self.base / "outro-disco" / "rita.jpg").write_bytes(FOTO[::-1])
        for nome, para in (("fotos", self.base / "outro-disco"), ("volta", self.casa)):
            if os.name == "nt":  # no Windows, só o "junction" não pede permissão de administrador
                import _winapi
                _winapi.CreateJunction(str(para), str(self.casa / nome))
            else:
                (self.casa / nome).symlink_to(para, target_is_directory=True)
        self.roda("guardar", "--em", self.pen)
        tem = [n for n in self.dentro(copia.copias(self.pen)[0]) if n.startswith("minha-familia/")]
        self.assertEqual(len(tem), 4)
        self.assertIn("minha-familia/fotos/rita.jpg", tem)

    def test_um_lugar_cheio_nao_impede_o_outro(self):
        self.roda("guardar", "--em", self.base / "a-cheio")
        self.roda("guardar", "--em", self.pen)
        self.poe("DOSSIE.md", "Mais\n")
        espaco = copia.shutil.disk_usage
        with mock.patch.object(copia.shutil, "disk_usage", lambda d: mock.Mock(free=10) if d.name == "a-cheio" else espaco(d)), self.assertRaisesRegex(SystemExit, "Não cabe: a cópia precisa de até 0 KB"):
            self.roda("guardar")
        self.assertEqual([len(copia.copias(self.base / d)) for d in ("a-cheio", "pen")], [1, 2])

    def test_mudou_no_meio_da_copia(self):
        """O que vale é o que foi copiado, não o que ele tinha visto antes."""
        ver = copia.retrato

        def e_muda(casa, antes):
            r = ver(casa, antes)
            self.poe("DOSSIE.md", "Escrito neste instante, por outro agente.\n")
            (self.casa / "evidencias" / "1871_casamento_bento-jatoba.txt").unlink()
            return r
        with mock.patch.object(copia, "retrato", e_muda), self.assertRaisesRegex(SystemExit, "ficou fora da cópia"):
            self.roda("guardar", "--em", self.pen)
        tem = self.dentro(copia.copias(self.pen)[0])
        self.assertIn("neste instante", tem["minha-familia/DOSSIE.md"].decode())
        self.assertEqual(sorted(json.loads(tem["copia.json"])["arquivos"]), ["DOSSIE.md", "evidencias/1871_casamento_bento-jatoba.jpg"])

    def test_ordem_das_copias(self):
        self.pen.mkdir()
        nomes = ["minha-familia_2026-12-29_10h15.zip"] + [f"minha-familia_2026-12-29_10h15_{n}.zip" for n in (2, 9, 10, 11)] + ["minha-familia_2026-12-29_10h16.zip"]
        for n in reversed(nomes):
            (self.pen / n).write_bytes(b"")
        self.assertEqual([c.name for c in copia.copias(self.pen)], nomes)

    def test_pasta_que_nao_existe_ou_vazia(self):
        with self.assertRaisesRegex(SystemExit, "Não achei"):
            copia.main(["guardar", "--casa", str(self.base / "nada")])
        (self.base / "vazia").mkdir()
        with self.assertRaisesRegex(SystemExit, "está vazia"):
            copia.main(["guardar", "--casa", str(self.base / "vazia"), "--em", str(self.pen)])


class Ver(ComPasta):
    def test_o_que_mudou_depois_da_copia(self):
        with self.assertRaisesRegex(SystemExit, "Não há cópia"):
            self.roda("ver")
        self.poe("entrada/IMG_2031.jpg", FOTO[::-1])
        self.roda("guardar", "--em", self.pen)
        self.assertIn("menos de um dia. Nada mudou depois dela.", self.roda("ver"))
        self.dia += datetime.timedelta(8)
        self.poe("DOSSIE.md", "Rita Curió nasceu no Cedro.\n")
        self.poe("evidencias/1880_batismo_rita-curio.txt", "Aos vinte de maio\n")
        (self.casa / "evidencias" / "1871_casamento_bento-jatoba.txt").unlink()
        (self.casa / "entrada" / "IMG_2031.jpg").rename(self.casa / "evidencias" / "1880_batismo_rita-curio.jpg")
        saida = self.roda("ver")
        self.assertIn("1 cópia, ", saida)
        self.assertIn("A mais nova tem 8 dias. Depois dela:", saida)
        self.assertEqual([x.split(None, 1) for x in saida.splitlines() if x.startswith("  ")], [
            ["mudou", "DOSSIE.md"], ["saiu", "evidencias/1871_casamento_bento-jatoba.txt"], ["entrou", "evidencias/1880_batismo_rita-curio.txt"],
            ["trocou", "de nome entrada/IMG_2031.jpg → evidencias/1880_batismo_rita-curio.jpg"]])
        self.assertIn('voltar --so "1871_casamento_bento-jatoba.txt"', saida)
        self.assertIn("Já passou de uma semana", saida)

    def test_lista_comprida_e_lugar_desligado(self):
        self.roda("guardar", "--em", self.base / "usb")
        self.roda("guardar", "--em", self.pen)
        (self.base / "usb").rename(self.base / "gaveta")
        for n in range(20):
            self.poe(f"propostas/ramo-{n:02}.md", f"ramo {n}\n")
        saida = self.roda("ver", "--max", "3")
        self.assertIn("usb: não achei. O pendrive está ligado? A última cópia de lá é de 29/12/2026 10:15.", saida)
        self.assertIn("e mais 17", saida)
        self.assertNotIn("semana", saida)

    def test_o_que_mudou_dentro_do_texto(self):
        self.poe("DOSSIE.md", "Rita Curió\n\n-- memória da tia\nNasceu na Vila do Ipê.\nCasou em 1880.\n")
        self.roda("guardar", "--em", self.pen)
        self.assertIn("nada mudou", self.roda("ver", "DOSSIE.md"))
        self.dia += datetime.timedelta(1)
        self.poe("DOSSIE.md", "Rita Curió\n\nNasceu na Vila do Ipê.\nCasou em 1881.\nTeve seis filhos.\n")
        self.assertEqual(self.roda("ver", "dossiê").splitlines(), [
            "DOSSIE.md, desde a cópia de 29/12/2026 às 10h15: 2 linhas a menos (-) e 2 linhas a mais (+).",
            "  - -- memória da tia", "  - Casou em 1880.", "  + Casou em 1881.", "  + Teve seis filhos."])
        self.roda("guardar")
        self.assertIn("nada mudou", self.roda("ver", "DOSSIE.md"))
        self.assertIn("Casou em 1880", self.roda("ver", "DOSSIE.md", "--copia", "29/12/2026"))
        (self.casa / "DOSSIE.md").unlink()
        saida = self.roda("ver", "DOSSIE.md", "--max", "1")  # apagaram o texto inteiro
        self.assertIn("5 linhas a menos (-) e 0 linhas a mais (+).", saida)
        self.assertIn("e mais 4 linhas", saida)
        with self.assertRaisesRegex(SystemExit, "não é texto"):
            self.roda("ver", "1871_casamento_bento-jatoba.jpg")
        with self.assertRaisesRegex(SystemExit, "(?s)Qual deles.*jpg.*txt"):
            self.roda("ver", "bento")
        with self.assertRaisesRegex(SystemExit, "não há arquivo"):
            self.roda("ver", "sabiá")

    def test_foto_grande_sem_mudanca_nao_e_lida_de_novo(self):
        self.roda("guardar", "--em", self.pen)
        certa, lidos = copia.marca, []

        def conta(f, para=None):
            lidos.append(Path(f.name).suffix)
            return certa(f, para)
        with mock.patch.object(copia, "marca", conta):
            self.roda("ver")
        self.assertEqual(sorted(lidos), [".md", ".txt"])


class Conferir(ComPasta):
    def test_boa_e_depois_estragada(self):
        self.roda("guardar", "--em", self.pen)
        self.poe("DOSSIE.md", "Segunda\n")
        self.dia += datetime.timedelta(1)
        self.roda("guardar")
        self.assertIn("A cópia de 30/12/2026 às 10h15 está boa: os 3 arquivos abrem e são iguais ao que foi guardado.", self.roda("conferir"))
        velha = copia.copias(self.pen)[0]
        dados = bytearray(velha.read_bytes())
        dados[dados.index(FOTO) + 1000] ^= 1
        velha.write_bytes(dados)
        with self.assertRaisesRegex(SystemExit, "(?s)1 de 3 arquivos não abre. Faça outra agora, com guardar --inteira.*bento-jatoba.jpg"):
            self.roda("conferir")
        self.assertIn("Cópia feita", self.roda("guardar", "--inteira"))
        self.assertIn("está boa", self.roda("conferir"))

    def test_a_foto_estava_em_uma_copia_que_apagaram(self):
        self.roda("guardar", "--em", self.pen)
        self.poe("DOSSIE.md", "Segunda\n")
        self.roda("guardar")
        copia.copias(self.pen)[0].unlink()
        with self.assertRaisesRegex(SystemExit, "1 de 3 arquivos não abre"):
            self.roda("conferir")
        cortada = copia.copias(self.pen)[-1]
        cortada.write_bytes(cortada.read_bytes()[:-30])  # o pendrive saiu antes da hora
        with self.assertRaisesRegex(SystemExit, "não abre, ou não foi feita por este programa"):
            self.roda("conferir")


class Voltar(ComPasta):
    def test_perdeu_a_pasta_inteira(self):
        os.utime(self.casa / "evidencias" / "1871_casamento_bento-jatoba.jpg", (1.7e9, 1.7e9))
        self.roda("guardar", "--em", self.pen)
        self.poe("DOSSIE.md", "Rita Curió nasceu no Cedro.\n")
        self.poe("fotos/repetida.jpg", FOTO)
        self.dia += datetime.timedelta(1)
        self.roda("guardar")
        antes = self.na_pasta()
        self.casa.rename(self.base / "perdida")
        saida = self.roda("voltar", copia.copias(self.pen)[-1])  # em um computador novo, só há o endereço do arquivo
        self.assertIn("4 arquivos da cópia de 30/12/2026 às 10h15", saida)
        self.assertEqual(self.na_pasta(), antes)
        self.assertIn("Nada mudou", self.roda("guardar"))  # ele já sabe onde as cópias ficam
        self.assertEqual(int((self.casa / "evidencias" / "1871_casamento_bento-jatoba.jpg").stat().st_mtime), 1_700_000_000)

    def test_um_arquivo_so_vem_ao_lado(self):
        self.roda("guardar", "--em", self.pen)
        self.poe("DOSSIE.md", "Apagaram o que eu tinha escrito.\n")
        saida = self.roda("voltar", "--so", "dossiê")
        veio = self.casa / "voltou" / "2026-12-29_10h15" / "DOSSIE.md"
        self.assertIn("1 arquivo da cópia de 29/12/2026 às 10h15", saida)
        self.assertEqual(veio.read_text("utf-8"), "Rita Curió nasceu na Vila do Ipê.\n")
        self.assertIn("Apagaram", (self.casa / "DOSSIE.md").read_text("utf-8"))
        veio.write_text("mexi aqui", "utf-8")
        self.assertIn("1 arquivo já estava em", self.roda("voltar", "--so", "dossie"))
        self.assertEqual(veio.read_text("utf-8"), "mexi aqui")
        self.roda("guardar")
        self.assertFalse([n for n in self.dentro(copia.copias(self.pen)[-1]) if "voltou" in n])

    def test_a_copia_de_um_dia(self):
        self.roda("guardar", "--em", self.pen)
        self.dia += datetime.timedelta(1)
        self.poe("DOSSIE.md", "Segundo dia\n")
        self.roda("guardar")
        self.roda("voltar", "29/12/2026", "--so", "DOSSIE")
        self.assertIn("Vila do Ipê", (self.casa / "voltou" / "2026-12-29_10h15" / "DOSSIE.md").read_text("utf-8"))
        with self.assertRaisesRegex(SystemExit, "Não achei cópia de 01/01/2020"):
            self.roda("voltar", "01/01/2020")
        with self.assertRaisesRegex(SystemExit, "não há arquivo com \"sabiá\""):
            self.roda("voltar", "--so", "sabiá")

    def test_copia_com_defeito(self):
        self.roda("guardar", "--em", self.pen)
        velha = copia.copias(self.pen)[0]
        dados = bytearray(velha.read_bytes())
        dados[dados.index(FOTO) + 1000] ^= 1  # um bit errado no meio da foto
        velha.write_bytes(dados)
        self.casa.rename(self.base / "perdida")
        with self.assertRaisesRegex(SystemExit, "(?s)Não consegui trazer 1 arquivo.*bento-jatoba.jpg"):
            self.roda("voltar", velha)
        self.assertEqual(sorted(self.na_pasta()), ["DOSSIE.md", "evidencias/1871_casamento_bento-jatoba.txt"])
        velha.write_bytes(b"isto nao e um zip")
        with self.assertRaisesRegex(SystemExit, "não abre"):
            self.roda("voltar", velha)

    def test_nada_sai_da_pasta(self):
        """Uma cópia mexida por outra pessoa não escreve fora da pasta da família."""
        ruim = self.base / "minha-familia_2026-01-01_00h00.zip"
        nomes = ["../fora-daqui.txt", "/fora-daqui.txt", "a/../../../../fora-daqui.txt", "bom.txt"] + ["..\\..\\..\\fora-daqui2.txt", "C:/fora-daqui.txt"] * (os.name == "nt")
        with zipfile.ZipFile(ruim, "w") as z:
            for n in nomes:
                z.writestr("minha-familia/" + n, "x")
            z.writestr("copia.json", json.dumps({"arquivos": {n: {"tamanho": 1, "hora": 0, "marca": copia.marca(io.BytesIO(b"x")), "aqui": True} for n in nomes}}))
        with contextlib.suppress(SystemExit):
            self.roda("voltar", ruim)
        self.assertTrue((self.casa / "voltou" / "2026-01-01_00h00" / "bom.txt").exists())
        self.assertEqual([p for p in self.base.rglob("*.txt") if self.casa not in p.parents], [])
        self.assertFalse(Path(self.base.anchor, "fora-daqui.txt").exists())

    def test_nome_que_o_windows_nao_aceita(self):
        self.assertEqual(copia.nome_aqui("fotos/Rita: 1902?.jpg", windows=True), "fotos/Rita_ 1902_.jpg")
        self.assertEqual(copia.nome_aqui("fotos/Rita: 1902?.jpg", windows=False), "fotos/Rita: 1902?.jpg")


if __name__ == "__main__":
    unittest.main()
