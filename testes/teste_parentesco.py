"""parentesco.py: o que o grau do papel quer dizer. As famílias são inventadas."""
import contextlib
import io
import sys
import tempfile
import unittest
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "ferramentas"))
import parentesco  # noqa: E402


EXEMPLO = RAIZ / "exemplo" / "arvore" / "dados"


def roda(*args):
    saida = io.StringIO()
    with contextlib.redirect_stdout(saida):
        parentesco.main(list(args), hoje=2026)
    return saida.getvalue()


def ged(pessoas, familias):
    """Um .ged a partir de linhas curtas: "id|Nome /Sobrenome/|sexo|nasceu|morreu" e "pai+mãe>filhos"."""
    saida = ["0 HEAD", "1 CHAR UTF-8"]
    for x in pessoas.strip().splitlines():
        i, nome, sexo, nasc, morte = (x.strip().split("|") + [""] * 5)[:5]
        saida += [f"0 @{i}@ INDI", f"1 NAME {nome}", f"1 SEX {sexo}"] + ["1 BIRT", f"2 DATE {nasc}"] * bool(nasc) + (["1 DEAT", f"2 DATE {morte}"] if morte else ["1 DEAT Y"])
    for n, x in enumerate(familias.strip().splitlines()):
        casal, _, filhos = x.strip().partition(">")
        h, _, w = casal.partition("+")
        saida += [f"0 @F{n}@ FAM"] + [f"1 HUSB @{h}@"] * bool(h) + [f"1 WIFE @{w}@"] * bool(w) + [f"1 CHIL @{c}@" for c in filhos.split()]
    return "\n".join([*saida, "0 TRLR"]) + "\n"


GENTE = """
A|Bento /Jatobá/|M|1850|1910
B|Rita /Curió/|F|1855|1920
C|Manoel /Jatobá/|M|1820|1890
D|Clara /Ipê/|F|1825|1880
E|Simão /Jatobá/|M|1790|1860
F|Thereza /Sabiá/|F|1795|1870
G|Gaspar /Curió/|M|1822|1899
H|Anna /Jathobá/|F|1830|1900
"""


class ComArvore(unittest.TestCase):
    def setUp(self):
        t = tempfile.TemporaryDirectory()
        self.addCleanup(t.cleanup)
        self.pasta = Path(t.name)

    def ged(self, familias, gente=GENTE):
        (self.pasta / "a.ged").write_text(ged(gente, familias), "utf-8")
        return str(self.pasta / "a.ged")


class OPapel(unittest.TestCase):
    def le(self, texto):
        return [(x["tipo"], x["graus"], x["vezes"]) for x in parentesco.le_graus(texto)]

    def test_igual_e_desigual(self):
        for texto, graus in (("no segundo grau de consanguinidade", (2, 2)), ("em 2.º gráo igual de consanguinidade lateral", (2, 2)), ("3.º gráo attingente ao 2.º de consanguinidade", (3, 2)),
                             ("segundo grau de consanguinidade atingente ao primeiro", (2, 1)), ("no 3ro grao mixto do 4to", (4, 3)), ("terceiro com quarto grau", (4, 3)),
                             ("IV grau de sanguinidade", (4, 4)), ("no impedimento de consanguinidade em terceiro grau", (3, 3))):
            self.assertEqual(self.le(texto), [("sangue", graus, 1)], texto)

    def test_mais_de_um_no_mesmo_papel(self):
        self.assertEqual(self.le("no segundo gráo de consanguinidade e primeiro de affinidade licita"), [("sangue", (2, 2), 1), ("afinidade", (1, 1), 1)])
        self.assertEqual(self.le("por afinidade em primeiro grau e por consanguinidade em terceiro"), [("afinidade", (1, 1), 1), ("sangue", (3, 3), 1)])
        self.assertEqual(self.le("nos graus de consanguinidade em que se achão ligados: terceiro grao attingente ao segundo simples, terceiro igual simples, quarto grau attingente ao terceiro duplicado"),
                         [("sangue", (3, 2), 1), ("sangue", (3, 3), 1), ("sangue", (4, 3), 2)])
        self.assertEqual(self.le("em segundo, terceiro e quarto graus"), [("sangue", (2, 2), 1), ("sangue", (3, 3), 1), ("sangue", (4, 4), 1)])
        self.assertEqual(self.le("em terceiro grau por duas vezes"), [("sangue", (3, 3), 2)])

    def test_segundo_e_terceiro_pode_ser_um_desigual_ou_dois(self):
        self.assertEqual(self.le("em segundo e terceiro grau de consanguinidade"), [("sangue", (3, 2), 1)])
        self.assertIn("Pode ser também dois parentescos, um de segundo e outro de terceiro grau", roda("papel", "em segundo e terceiro grau"))
        self.assertNotIn("dois parentescos", roda("papel", "em terceiro grau atingente ao segundo"))

    def test_o_que_nao_e_grau(self):
        for texto in ("aos 2 de maio, segundo o Concilio, sem impedimento algum", "em segundo lugar o noivo", ""):
            self.assertEqual(self.le(texto), [], texto)
        self.assertEqual(self.le("aos 2 de maio de 1875, segundo o Concilio, dispensados no 3.º gr. mixto com o 4.º, com 2 testemunhas"), [("sangue", (4, 3), 1)])
        with self.assertRaisesRegex(SystemExit, "Não achei nenhum grau"):
            roda("papel", "sem impedimento algum")

    def test_o_que_quer_dizer(self):
        saida = roda("papel", "terceiro grau atingente ao segundo")
        self.assertIn("Um é bisneto e o outro é neto do mesmo casal", saida)
        self.assertIn("um é primo-irmão do pai ou da mãe do outro", saida)
        self.assertIn("entre os 8 bisavós de um e os 4 avós do outro", saida)
        self.assertIn("Na conta da lei: quinto grau", saida)
        self.assertIn("filhos de primos-irmãos", roda("papel", "terceiro grau igual"))
        self.assertIn("tio e sobrinha", roda("papel", "segundo grau atingente ao primeiro"))
        self.assertIn("Confira a leitura na foto", roda("papel", "quinto grau"))

    def test_os_outros_impedimentos(self):
        self.assertIn("o cônjuge morto era irmão ou irmã do outro", roda("papel", "primeiro grau de affinidade licita"))
        self.assertIn("fora do casamento, com alguém que era irmão ou irmã do outro", roda("papel", "primeiro grau de affinidade por copula illicita"))
        self.assertIn("Veja os padrinhos", roda("papel", "por cognação espiritual"))
        self.assertIn("contratado casamento", roda("papel", "impedimento de publica honestidade"))

    def test_a_conta_da_lei(self):
        saida = roda("papel", "parentes em quarto grau civil")
        self.assertIn("- primos-irmãos (na conta da Igreja, segundo grau igual)", saida)
        self.assertIn("- um é irmão ou irmã do avô ou da avó do outro (na conta da Igreja, terceiro grau atingente ao primeiro)", saida)


class OPapelEAArvore(ComArvore):
    def test_quem_pode_ser_irmao_de_quem(self):
        dados = self.ged("A+B>\nC+D>A\nE+F>C\nG+H>B")
        saida = roda("papel", "segundo grau de consanguinidade", "--casal", "Rita Curió", "--dados", dados)
        self.assertIn("NA ÁRVORE, Bento Jatobá e Rita Curió", saida)
        self.assertIn("Podem ser irmãos: Manoel Jatobá (pai de Bento Jatobá) e Anna Jathobá (mãe de Rita Curió). Motivo: o sobrenome é o mesmo.", saida)
        self.assertIn("Na árvore, Manoel Jatobá é filho de Simão Jatobá e Thereza Sabiá. Procure os pais de Anna Jathobá, no batismo ou no casamento.", saida)
        self.assertIn("Falta o pai ou a mãe de: Clara Ipê (mãe de Bento Jatobá); Gaspar Curió (pai de Rita Curió).", saida)

    def test_desigual_olha_os_dois_lados(self):
        dados = self.ged("A+B>\nC+D>A\nE+F>C\nG+H>B")
        saida = roda("papel", "terceiro grau atingente ao segundo", "--casal", "Bento Jatobá", "--dados", dados)
        self.assertIn("Se Bento Jatobá for bisneto, e Rita Curió, neta:", saida)
        self.assertIn("Se Rita Curió for bisneta, e Bento Jatobá, neto:", saida)
        self.assertIn("2 dos 4 avós de Bento Jatobá ainda não estão na árvore", saida)

    def test_o_antepassado_ja_esta_la(self):
        dados = self.ged("A+B>\nC+D>A\nE+F>C H\nG+H>B")
        saida = roda("papel", "2.º gráo", "--casal", "Bento", "--dados", dados)
        self.assertIn("Já está na árvore: os dois descendem de Simão Jatobá e Thereza Sabiá. O papel e a árvore combinam.", saida)
        self.assertIn("Falta achar o outro", roda("papel", "2.º gráo duplicado", "--casal", "Bento", "--dados", dados))
        self.assertIn("A árvore mostra outro parentesco: segundo grau igual, por Simão Jatobá e Thereza Sabiá", roda("papel", "terceiro grau", "--casal", "Bento", "--dados", dados))
        self.assertIn("combinam", roda("papel", "em segundo e terceiro grau", "--casal", "Bento", "--dados", dados))  # podem ser dois parentescos, e um está lá

    def test_pais_de_mesmo_nome_e_pais_diferentes(self):
        gente = GENTE + "I|Simão /Jatobá/|M||\nJ|Rosa /Gameleira/|F||\nK|Tomé /Jatobá/|M||"
        self.assertIn("Motivo: o pai dos dois se chama Simão Jatobá", roda("papel", "segundo grau", "--casal", "Bento", "--dados", self.ged("A+B>\nC+D>A\nE+F>C\nG+H>B\nI+>H", gente)))
        self.assertNotIn("Podem ser irmãos", roda("papel", "segundo grau", "--casal", "Bento", "--dados", self.ged("A+B>\nC+D>A\nE+F>C\nG+H>B\nK+J>H", gente)))

    def test_nome_que_nao_serve(self):
        dados = self.ged("A+B>\nC+D>A")
        for nome, erro in (("Olívia", "Não achei Olívia"), ("Simão", "sem o marido ou a mulher")):
            with self.assertRaisesRegex(SystemExit, erro):
                roda("papel", "segundo grau", "--casal", nome, "--dados", dados)
        with self.assertRaisesRegex(SystemExit, "Não achei a árvore"):
            roda("papel", "segundo grau", "--casal", "Bento", "--dados", str(self.pasta / "nada"))

    def test_gente_viva_fica_de_fora(self):
        saida = roda("papel", "segundo grau", "--casal", "Joaquim Jequitibá", "--dados", str(EXEMPLO))
        self.assertIn("NA ÁRVORE, Joaquim Jequitibá e Benedita Jatobá", saida)
        with self.assertRaisesRegex(SystemExit, "entre os falecidos"):
            roda("papel", "segundo grau", "--casal", "Renato Jequitibá", "--dados", str(EXEMPLO))


if __name__ == "__main__":
    unittest.main()
