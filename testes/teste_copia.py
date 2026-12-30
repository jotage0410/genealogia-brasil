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


if __name__ == "__main__":
    unittest.main()
