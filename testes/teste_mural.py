"""mural.py: as histórias em uma página que abre direto pelos achados."""
import contextlib
import io
import json
import re
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

CASA = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(CASA / "ferramentas"))
import mural  # noqa: E402

EXEMPLO = CASA / "exemplo" / "arvore"


class MuralDaFamilia(unittest.TestCase):
    def setUp(self):
        t = tempfile.TemporaryDirectory()
        self.addCleanup(t.cleanup)
        self.pasta = Path(t.name)
        self.dados = self.pasta / "dados"
        shutil.copytree(EXEMPLO / "dados", self.dados)
        self.vivos = [p["nome"] for p in json.loads((self.dados / "pessoas.json").read_text("utf-8"))["pessoas"] if p.get("vivo")]

    def historias(self, *l):
        (self.dados / "historias.json").write_text(json.dumps({"historias": l}, ensure_ascii=False), "utf-8")

    def conto(self, slug, **k):
        return {"slug": slug, "titulo": slug, "blocos": [{"t": "p", "x": ["Um parágrafo."]}], "fontes": ["Batismo de 1868"], **k}

    def roda(self, *args):
        saida = self.pasta / "mural.html"
        with contextlib.redirect_stdout(io.StringIO()):
            mural.main(["--dados", str(self.dados), "--fotos", str(EXEMPLO / "fotos"), "--saida", str(saida), *args], 2026)
        return saida.read_text("utf-8")

    def test_exemplo_monta_e_nao_busca_nada_fora(self):
        s = self.roda("--titulo", "Os Jatobá do Ipê")
        for x in ("Os Jatobá do Ipê", "A viagem de Lucas Aroeira", 'id="h0"', 'href="#h0"', "O que falta achar"):
            self.assertIn(x, s)
        self.assertNotRegex(s, r'<(?:script|img|link)[^>]+(?:src|href)="https?:|@import|url\(["\']?https?:')

    def test_letra_grande_e_o_destaque_ou_o_primeiro_ano(self):
        self.historias(self.conto("a", destaque="88 anos", anos="1840 a 1928"), self.conto("b", anos="cerca de 1796 a 1798"), self.conto("c"))
        grandes = re.findall(r'class="grande">([^<]*)', self.roda())
        self.assertEqual(grandes, ["88 anos", "1796"])

    def test_papel_so_citado_entra_com_a_foto(self):
        doc = next(d for d in json.loads((self.dados / "documentos.json").read_text("utf-8"))["documentos"] if d.get("foto") == "1868_batismo_manuel-jequitiba.png")
        self.historias(self.conto("a", blocos=[{"t": "p", "x": [f"Está no [[{doc['slug']}|batismo]]."]}]), self.conto("b", blocos=[{"t": "papel", "docs": [doc["slug"]]}]))
        partes = self.roda().split("<dialog ")[1:]
        self.assertEqual([p.count("<img ") for p in partes], [1, 1])  # cada história leva o seu, uma vez só

    def test_botoes_por_lado_so_quando_ha_mais_de_um(self):
        self.historias(self.conto("a", quem=[[8, "o pai"]]), self.conto("b", liga=[16]))
        self.assertNotIn('class="filtro"', self.roda())
        self.historias(self.conto("a", quem=[[8, "o pai"]]), self.conto("b", liga=[14]))
        s = self.roda()
        self.assertIn('data-r="4">Jequitibá e Jatobá<', s)
        self.assertIn('data-r="7"', s)

    def test_sem_vivos_nao_tem_o_nome_deles(self):
        self.assertTrue(self.vivos)
        v = self.vivos[0]
        self.historias(self.conto("a", destaque=v, resumo=f"{v} guardou o papel.", lado=[f"{v} conta."]))
        self.assertIn(v, self.roda())
        s = self.roda("--sem-vivos")
        for nome in self.vivos:
            self.assertNotIn(nome, s)

    def test_texto_sai_escapado(self):
        self.historias(self.conto("a", titulo="<script>x</script>", destaque="<i>1</i>", resumo='"><b>y</b>'))
        s = self.roda()
        for x in ("<script>x", "<i>1</i>", "<b>y</b>"):
            self.assertNotIn(x, s)

    def test_sem_historia_explica_o_que_fazer(self):
        self.historias()
        with self.assertRaises(SystemExit) as e:
            self.roda()
        self.assertIn("historias.json", str(e.exception))

    def test_nao_muda_os_dados(self):
        antes = {p.name: p.read_bytes() for p in self.dados.iterdir()}
        self.roda()
        self.assertEqual(antes, {p.name: p.read_bytes() for p in self.dados.iterdir()})


if __name__ == "__main__":
    unittest.main()
