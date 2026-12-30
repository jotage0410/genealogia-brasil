"""parentesco.py: o que o grau do papel quer dizer. As famílias são inventadas."""
import contextlib
import io
import sys
import unittest
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "ferramentas"))
import parentesco  # noqa: E402


def roda(*args):
    saida = io.StringIO()
    with contextlib.redirect_stdout(saida):
        parentesco.main(list(args))
    return saida.getvalue()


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


if __name__ == "__main__":
    unittest.main()
