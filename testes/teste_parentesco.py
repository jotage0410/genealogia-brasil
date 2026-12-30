"""parentesco.py: o que o grau do papel quer dizer. As famílias são inventadas."""
import contextlib
import io
import json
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

    def test_grau_da_lei_na_arvore(self):
        saida = roda("papel", "quarto grau civil", "--casal", "Bento", "--dados", self.ged("A+B>\nC+D>A\nE+F>C H\nG+H>B"))
        self.assertIn("se for segundo grau igual na conta da Igreja\n  Já está na árvore", saida)
        self.assertIn("se for terceiro grau atingente ao primeiro na conta da Igreja\n  A árvore mostra outro parentesco", saida)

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


class OsCasais(ComArvore):
    def dados(self, documentos=(), **mais):
        """Bento (2) e Rita (3) são netos de Simão e Thereza: o avô dela (12) é o mesmo que o dele (8)."""
        gente = [(1, "Olívia Jatobá", "F", None, None), (2, "Bento Jatobá", "M", 1850, 1910), (3, "Rita Curió", "F", 1855, 1920), (4, "Manoel Jatobá", "M", 1820, 1890), (5, "Clara Ipê", "F", 1825, 1880),
                 (6, "Gaspar Curió", "M", 1822, 1899), (7, "Anna Jatobá", "F", 1828, 1900), (8, "Simão Jatobá", "M", 1790, 1860), (9, "Thereza Sabiá", "F", 1795, 1870)]
        pessoas = [{"pos": p, "nome": n, "sexo": s, "nivel": "provado", **({"nasc": {"ano": x}, "morte": {"ano": y}} if x else {"morte": {"texto": "Já morreu"}})} for p, n, s, x, y in gente]
        pessoas += [{"pos": 14, "nome": "Simão Jatobá", "sexo": "M", "nivel": "provado", "mesmo_que": 8}, {"pos": 15, "nome": "Thereza Sabiá", "sexo": "F", "nivel": "provado", "mesmo_que": 9}]
        pessoas[1].update(mais)
        for nome, conteudo in (("pessoas", {"pessoas": pessoas}), ("documentos", {"documentos": list(documentos)}), ("lugares", {"lugares": []}), ("familia", {})):
            (self.pasta / f"{nome}.json").write_text(json.dumps(conteudo, ensure_ascii=False), "utf-8")
        return str(self.pasta)

    def papel(self, noivo, noiva, texto):
        return {"slug": f"casamento-{noivo}", "titulo": f"Casamento {noivo}", "tipo": "casamento", "transcricao": texto, "papeis": [{"pos": noivo, "papel": "o noivo"}, {"pos": noiva, "papel": "a noiva"}, {"pos": 8, "papel": "testemunha"}]}

    def test_pela_arvore(self):
        saida = roda("casais", "--dados", self.dados())
        self.assertIn("PARENTES, PELA ÁRVORE: 1", saida)
        self.assertIn("Segundo grau igual, por Simão Jatobá e Thereza Sabiá. Hoje se diz: primos-irmãos.", saida)
        self.assertIn("Procure o processo de dispensa no bispado", saida)
        self.assertNotIn("PELO PAPEL", saida)

    def test_o_papel_em_casa(self):
        saida = roda("casais", "--dados", self.dados([self.papel(2, 3, "receberam-se em matrimonio Bento Jatobá e Rita Curió, sem impedimento algum")]))
        self.assertIn("Casamento 2 está em casa e não fala de dispensa. Releia a imagem até o fim.", saida)
        saida = roda("casais", "--dados", self.dados([self.papel(2, 3, "dispensados no 2.º gráo de consanguinidade")]))
        self.assertIn("O papel diz o mesmo: Casamento 2.", saida)
        self.assertNotIn("PELO PAPEL", saida)
        self.assertNotIn("PELO PAPEL", roda("casais", "--dados", self.dados([self.papel(2, 3, "declararam ser parentes em quarto grau civil")])))

    def test_o_papel_diz_e_a_arvore_nao_mostra(self):
        saida = roda("casais", "--dados", self.dados([self.papel(8, 9, "dispensados no terceiro gráo attingente ao segundo"), self.papel(4, 5, "dispensados no primeiro gráo de affinidade licita")]))
        self.assertIn("PARENTES, PELO PAPEL, E A ÁRVORE AINDA NÃO MOSTRA: 2", saida)
        self.assertIn('parentesco.py papel "terceiro grau atingente ao segundo" --casal "Simão Jatobá"', saida)
        self.assertIn("o cônjuge morto era irmão ou irmã do outro. (Casamento 4)", saida)

    def test_a_regra_mudou_com_o_tempo(self):
        for m, n, ano, pedia in ((4, 4, 1880, True), (4, 4, 1930, False), (3, 3, 1930, True), (3, 3, 1990, False), (2, 2, 1990, True), (3, 1, 1990, True)):
            self.assertEqual(parentesco.pedia_dispensa(m, n, ano), pedia, (m, n, ano))
        self.assertIn("Em 1990 esse grau já não pedia dispensa", self.no_ano(1990))
        self.assertIn("Procure o processo", self.no_ano(1880))

    def no_ano(self, ano):  # ele é neto, e ela, bisneta, de Simão e Thereza
        texto = ged(GENTE + "I|Tomé /Curió/|M|1795|1860", "A+B>\nC+D>A\nG+H>B\nE+F>C I\nI+>G")
        (self.pasta / "b.ged").write_text(texto.replace("1 WIFE @B@", f"1 WIFE @B@\n1 MARR\n2 DATE {ano}"), "utf-8")
        return roda("casais", "--dados", str(self.pasta / "b.ged"))

    def test_ninguem(self):
        self.assertIn("Nenhum mostra parentesco", roda("casais", "--dados", str(EXEMPLO)))


class Entre(ComArvore):
    def entre(self, um, outro, dados=None):
        return roda("entre", um, outro, "--dados", dados or self.ged("A+B>\nC+D>A\nE+F>C H\nG+H>B"))

    def test_primos_tio_e_antepassado(self):
        self.assertEqual(self.entre("Bento Jatobá", "Rita Curió").splitlines(), [
            "Bento Jatobá e Rita Curió: primos-irmãos, por Simão Jatobá e Thereza Sabiá.", "  Bento Jatobá > Manoel Jatobá > Simão Jatobá", "  Rita Curió > Anna Jathobá > Simão Jatobá",
            "  Na conta da Igreja até 1983: segundo grau igual. Na da lei: 4º grau."])
        for um, outro, frase in (("Bento", "Anna", "Anna Jathobá é tia de Bento Jatobá, por Simão Jatobá e Thereza Sabiá."), ("Anna", "Bento", "Anna Jathobá é tia de Bento Jatobá, por Simão Jatobá e Thereza Sabiá."),
                                 ("Rita", "Thereza", "Thereza Sabiá é avó de Rita Curió."), ("Manuel", "Ana", "Manoel Jatobá é irmão de Anna Jathobá, por Simão Jatobá e Thereza Sabiá.")):
            self.assertEqual(self.entre(um, outro).splitlines()[0], frase)

    def test_por_casamento(self):
        self.assertEqual(self.entre("Gaspar", "Manoel"), "Gaspar Curió casou com Anna Jathobá. Anna Jathobá é irmã de Manoel Jatobá.\n")
        self.assertEqual(self.entre("Gaspar", "Anna"), "Gaspar Curió e Anna Jathobá são marido e mulher.\n")
        self.assertIn("Não achei parentesco", self.entre("Gaspar", "Clara", self.ged("A+B>\nC+D>A\nG+H>B")))

    def test_eu(self):
        saida = roda("entre", "eu", "Inácio Jequitibá", "--dados", str(EXEMPLO))
        self.assertEqual(saida, "Inácio Jequitibá é seu tataravô.\n  você > pessoa viva > Otávio Jequitibá > Joaquim Jequitibá > Manuel Jequitibá > Inácio Jequitibá\n")
        self.assertIn("Alípio Jequitibá é seu tio-bisavô", roda("entre", "Alípio Jequitibá", "eu", "--dados", str(EXEMPLO)))
        with self.assertRaisesRegex(SystemExit, "só vale na pasta de dados"):
            self.entre("eu", "Bento")

    def test_por_dois_lados(self):
        saida = roda("entre", "eu", "Simão Jatobá", "--dados", OsCasais.dados(self))
        self.assertEqual(saida.splitlines(), ["Simão Jatobá é seu bisavô.", "  você > Bento Jatobá > Manoel Jatobá > Simão Jatobá", "  você > Rita Curió > Anna Jatobá > Simão Jatobá", "", "São parentes por 2 lados."])

    def test_dois_com_o_mesmo_nome(self):
        dados = self.ged("A+B>K\nC+D>A", GENTE + "K|Bento /Jatobá/|M|1880|1950")
        with self.assertRaisesRegex(SystemExit, r"Há 2 pessoas com esse nome: Bento Jatobá \(1850 a 1910\); Bento Jatobá \(1880 a 1950\)"):
            self.entre("Bento Jatobá", "Manoel", dados)
        self.assertIn("Manoel Jatobá é avô de Bento Jatobá", self.entre("Bento Jatobá 1880", "Manoel", dados))


if __name__ == "__main__":
    unittest.main()
