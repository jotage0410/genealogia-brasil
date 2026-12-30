"""comparar.py: a sua árvore ao lado de outra. As famílias são inventadas."""
import contextlib
import io
import sys
import tempfile
import unittest
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "ferramentas"))
import comparar  # noqa: E402

EXEMPLO = RAIZ / "exemplo" / "arvore" / "dados"


def ged(pessoas, familias):
    """Um .ged a partir de linhas curtas: "id|Nome /Sobrenome/|sexo|nasceu|onde|morreu|onde" e "pai+mãe>filhos|casamento"."""
    saida = ["0 HEAD", "1 CHAR UTF-8"]
    for x in pessoas.strip().splitlines():
        i, nome, sexo, nasc, onde, morte, la = (x.strip().split("|") + [""] * 7)[:7]
        saida += [f"0 @{i}@ INDI", f"1 NAME {nome}", f"1 SEX {sexo}"]
        for tag, quando, lugar in (("BIRT", nasc, onde), ("DEAT", morte, la)):
            tag, quando = quando.split(":") if ":" in quando else (tag, quando)
            if quando or lugar:
                saida += [f"1 {tag}" + " Y" * (quando == "Y")] + [f"2 DATE {quando}"] * (quando not in ("", "Y")) + [f"2 PLAC {lugar}"] * bool(lugar)
    for n, x in enumerate(familias.strip().splitlines()):
        casal, _, resto = x.strip().partition(">")
        (h, _, w), (filhos, _, casou) = casal.partition("+"), resto.partition("|")
        saida += [f"0 @F{n}@ FAM"] + [f"1 HUSB @{h}@"] * bool(h) + [f"1 WIFE @{w}@"] * bool(w) + [f"1 CHIL @{c}@" for c in filhos.split()] + ["1 MARR", f"2 DATE {casou}"] * bool(casou)
    return "\n".join([*saida, "0 TRLR"]) + "\n"


MINHA = """
A1|Bento /Jatobá/|M|12 MAY 1850|Vila do Ipê, Bahia, Brasil|3 JAN 1910|Cedro
A2|Rita /Curió/|F|1855||1920|
A3|Tomé /Jatobá/|M|1880||1950|
A4|Olívia /Jatobá/|F|1883||1960|
A6|Manoel /Curió/|M|1825||Y|
A7|Clara /Ipê/|F|ABT 1830||Y|
A8|Maria Rita /Jatobá/|F|1885||1950|
A9|Bento /Jatobá/|M|1905||1980|
""", "A1+A2>A3 A4 A8|1875\nA6+A7>A2\nA3+>A9"
PRIMO = """
I1|Bento /Jathobá/|M|1850||4 JAN 1910|Cedro, Bahia
I2|Rita /Jatobá/|F|3 FEB 1855|Cedro|1920|
I3|Tomé /Jatobá/|M|2 MAR 1880|Vila do Ipê|1950|
I10|Simão /Jatobá/|M|1820||1891|
I11|Thereza /Sabiá/|F|1828||1899|
I12|Zeferino /Jatobá/|M|1790||1850|
I6|Manuel /Curió/|M|1825||1899|
I7|Firmina /Gameleira/|F|1832||1901|
I8|Maria Clara /Jatobá/|F|1887||1951|
I9|Bento /Jatobá/|M|1905||1980|
I20|Alípio /Jatobá/|M|1995|||
""", "I1+I2>I3 I8|FEB 1875\nI10+I11>I1\nI12+>I10\nI6+I7>I2\nI3+>I9\nI9+>I20"


class ComArquivos(unittest.TestCase):
    def setUp(self):
        t = tempfile.TemporaryDirectory()
        self.addCleanup(t.cleanup)
        self.pasta = Path(t.name)

    def grava(self, nome, pessoas, familias):
        (self.pasta / nome).write_text(ged(pessoas, familias), "utf-8")
        return str(self.pasta / nome)

    def roda(self, outra, *args, com=None):
        saida = io.StringIO()
        with contextlib.redirect_stdout(saida):
            comparar.main([outra, "--com", com or self.grava("minha.ged", *MINHA), *args], hoje=2026)
        return saida.getvalue()

    def pares(self, a, b):
        a, b = (comparar.Arvore(self.grava(f"{n}.ged", *x), 2026) for n, x in (("a", a), ("b", b)))
        pares, talvez = comparar.casa(a, b)
        return {x.strip("@"): y.strip("@") for x, (y, _) in pares.items()}, {(x.strip("@"), y.strip("@")) for x, y, _, _ in talvez}


class OPrimo(ComArquivos):
    def test_o_que_so_a_outra_tem_e_onde_discordam(self):
        saida = self.roda(self.grava("primo.ged", *PRIMO))
        self.assertIn("Na sua, 8 falecidos. Na outra, 10 falecidos (e 1 que pode estar vivo, sem nome aqui). As mesmas pessoas: 5.", saida)
        so_a_outra, discordam = saida.split("SÓ A OUTRA TEM")[1].split("AS DUAS DISCORDAM")
        self.assertEqual(so_a_outra.split("\n")[1:6], [
            "  Bento Jatobá (1850 a 1910)", "      o pai: Simão Jatobá (1820 a 1891), e mais 1 acima", "      a mãe: Thereza Sabiá (1828 a 1899)",
            "      casamento com Rita Curió: fevereiro de 1875 (na sua, 1875)", "      outra forma do nome: Bento Jathobá"])
        self.assertIn("nascimento: 03/02/1855 (na sua, 1855)", so_a_outra)
        self.assertIn("filha: Maria Clara Jatobá", so_a_outra)
        self.assertEqual(so_a_outra.count("Maria Clara"), 1)  # aparece no pai, e não de novo na mãe
        self.assertIn("a mãe: na sua, Clara Ipê (1830 a ?); na outra, Firmina Gameleira (1832 a 1901)", discordam)
        self.assertIn("morte: na sua, 03/01/1910; na outra, 04/01/1910", discordam)
        self.assertNotIn("lugar", discordam)  # "Cedro" e "Cedro, Bahia" são o mesmo
        self.assertIn("Dá para retribuir", saida)
        self.assertIn("é pista", saida)
        self.assertNotIn("Alípio", saida)

    def test_uma_pessoa(self):
        primo = self.grava("primo.ged", *PRIMO)
        saida = self.roda(primo, "--pessoa", "Manuel Curió")
        self.assertIn("na outra, Manuel Curió (1825 a 1899). Combina: pai de Rita Curió", saida)
        self.assertNotIn("Thereza", saida)
        self.assertIn("não achei na outra", self.roda(primo, "--pessoa", "Olívia"))
        with self.assertRaisesRegex(SystemExit, "Não achei Gaspar"):
            self.roda(primo, "--pessoa", "Gaspar")
        self.assertIn("QUEM É QUEM: 5", self.roda(primo, "--pares"))
        self.assertIn("e mais 1 pessoa (use --max)", self.roda(primo, "--max", "3"))

    def test_arquivo_errado(self):
        with self.assertRaisesRegex(SystemExit, "Não achei"):
            self.roda(str(self.pasta / "nada.ged"))
        (self.pasta / "vazio.ged").write_text("isto não é um GEDCOM", "utf-8")
        with self.assertRaisesRegex(SystemExit, "não tem ninguém"):
            self.roda(str(self.pasta / "vazio.ged"))


class AListaDeNomes(ComArquivos):
    def test_o_exemplo_em_lista_bate_com_o_exemplo_em_arvore(self):
        lista = self.pasta / "nomes.csv"
        comparar.nomes.gravar(comparar.nomes.da_arvore(EXEMPLO)[0], lista)
        saida = self.roda(str(EXEMPLO), com=str(lista))
        self.assertRegex(saida, r"Na outra, (\d+) falecidos.* As mesmas pessoas: \1\.")  # a lista tem também os sobrinhos
        self.assertNotIn("DISCORDAM", saida)
        for vivo in ("Marina", "Renato", "Lúcia"):
            self.assertNotIn(vivo, saida)

    def test_pai_e_filho_de_mesmo_nome_e_conjuge_que_so_tem_nome(self):
        lista, linha = self.pasta / "nomes.csv", comparar.nomes.linha
        comparar.nomes.gravar([linha("Bento Jatobá", sexo="M", nasceu="1820", morreu="1890"), linha("Bento Jatobá", sexo="M", nasceu="c1850", morreu="1910", pais="Bento Jatobá|Clara Ipê", conjuge="Rita Curió"),
                               linha("Tomé Jatobá", sexo="M", nasceu="1905", pais="Bento Jatobá"), linha("Outro Bento", tipo="não é")], lista)
        a = comparar.Arvore(lista, 2026)
        self.assertEqual([p["nome"] for p in a.p.values()], ["Bento Jatobá", "Bento Jatobá", "Tomé Jatobá", "Clara Ipê", "Rita Curió"])
        self.assertEqual((a.p["@L1@"]["pai"], a.p[a.p["@L1@"]["mae"]]["nome"]), ("@L0@", "Clara Ipê"))
        self.assertEqual(a.p["@L2@"]["pai"], "@L1@")  # o de 1820 teria 85 anos
        self.assertEqual(a.p[a.p["@L1@"]["conjuges"][-1]]["nome"], "Rita Curió")
        self.assertIn("volta", a.p["@L1@"]["nasc"]["texto"])


class DuasVersoes(ComArquivos):
    def test_o_que_entrou_mudou_e_saiu(self):
        pessoas, familias = MINHA
        depois = (pessoas.replace("Olívia /Jatobá/", "Clemência /Jatobá/").replace("|1920|", "|3 MAR 1920|").replace("A8|Maria Rita /Jatobá/|F|1885||1950|", "A5|Simão /Jatobá/|M|1820||1891|").replace("|Cedro\n", "|\n").replace("|1980|", "|1982|"),
                  "A1+A2>A3 A4|1875\nA6+A7>A2\nA3+>A9\nA5+>A1")
        saida = self.roda(self.grava("antes.ged", *MINHA), "--versao", com=self.grava("agora.ged", *depois))
        self.assertIn("GENTE QUE ENTROU: 1\n  Simão Jatobá (1820 a 1891), pai de Bento Jatobá (1850 a 1910)", saida)
        self.assertIn("GENTE QUE SAIU: 1\n  Maria Rita Jatobá (1885 a 1950), filha de Bento Jatobá (1850 a 1910)", saida)
        self.assertIn("morte: 03/03/1920 (antes, 1920)", saida)
        self.assertIn("morte: antes, 1980; agora, 1982", saida)
        self.assertIn("o nome: antes, Olívia Jatobá; agora, Clemência Jatobá", saida)  # o número no arquivo é o mesmo
        self.assertIn("SAIU", saida)
        self.assertIn("lugar da morte: Cedro", saida.split("SAIU")[-1])
        self.assertNotIn("na sua", saida)

    def test_nada_mudou(self):
        self.assertIn("Nada mudou.", self.roda(self.grava("antes.ged", *MINHA), "--versao"))

    def test_numero_trocado_nao_engana(self):
        """O programa renumerou todo mundo: aí o número não vale, e quem decide é o nome com as datas."""
        pessoas, familias = MINHA
        gira = {f"A{n}": f"A{n % 9 + 1}" for n in range(1, 10)}
        novo = [__import__("re").sub(r"A\d", lambda m: gira[m.group()], x) for x in (pessoas, familias)]
        self.assertIn("Nada mudou.", self.roda(self.grava("antes.ged", *MINHA), "--versao", com=self.grava("agora.ged", *novo)))


class OExemplo(ComArquivos):
    def test_a_mesma_arvore_nao_tem_novidade_e_ninguem_vivo_aparece(self):
        comparar.gedcom.exportar(EXEMPLO, self.pasta / "exemplo.ged", hoje=2026)
        self.assertIn("Marina", (self.pasta / "exemplo.ged").read_text("utf-8"))
        saida = self.roda(str(self.pasta / "exemplo.ged"), "--pares", "--max", "99", com=str(EXEMPLO))
        self.assertRegex(saida, r"Na sua, (\d+) falecidos .* As mesmas pessoas: \1\.")
        self.assertNotIn("SÓ A OUTRA", saida)
        self.assertNotIn("DISCORDAM", saida)
        for vivo in ("Marina", "Renato", "Lúcia"):
            self.assertNotIn(vivo, saida)


class QuemEQuem(ComArquivos):
    def test_nome_igual_nao_basta(self):
        self.assertEqual(self.pares(("A|Bento /Jatobá/|M|1850||1910|", ""), ("B|Bento /Jatobá/|M|||1960|", "")), ({}, set()))
        self.assertEqual(self.pares(("A|Bento /Jatobá/|M|1850||1910|", ""), ("B|Bento /Jatobá/|M|1851|||", "")), ({}, {("A", "B")}))  # só o ano: talvez
        self.assertEqual(self.pares(("A|Bento /Jatobá/|M|1850||1910|", ""), ("B|Bento /Jathobá/|M|1851||1910|", "")), ({"A": "B"}, set()))
        self.assertEqual(self.pares(("A|Bento /Jatobá/|M|12 MAY 1850||Y|", ""), ("B|Bento /Jatobá/|M|12 MAY 1850||Y|", "")), ({"A": "B"}, set()))

    def test_pai_e_filho_de_mesmo_nome(self):
        a = "A1|Bento /Jatobá/|M|1820||1890|\nA2|Bento /Jatobá/|M|1850||1910|", "A1+>A2"
        b = "B2|Bento /Jatobá/|M|1850||1910|\nB1|Bento /Jatobá/|M|1820||1890|", "B1+>B2"
        self.assertEqual(self.pares(a, b), ({"A1": "B1", "A2": "B2"}, set()))

    def test_o_irmao_que_ganhou_o_nome_do_que_morreu(self):
        pais = "P|Simão /Jatobá/|M|1820||1890|\nM|Clara /Ipê/|F|1828||1899|\n"
        a, b = (pais + "X|Bento /Jatobá/|M|1850||Y|", "P+M>X"), (pais + "Y|Bento /Jatobá/|M|1853||Y|", "P+M>Y")
        pares, talvez = self.pares(a, b)
        self.assertEqual(pares, {"P": "P", "M": "M"})
        self.assertEqual(talvez, {("X", "Y")})

    def test_nomes_compostos(self):
        c = comparar.chave
        self.assertEqual(comparar.bate([c("Maria Rita Curió")], [c("Maria Clara Curió")]), 0)
        self.assertEqual(comparar.bate([c("Maria da Conceição")], [c("Maria do Rosário")]), 0)
        self.assertEqual(comparar.bate([c("Maria Rita Curió")], [c("Rita Curió")]), 2)
        self.assertEqual(comparar.bate([c("Rita Maria de Jesus")], [c("Rita Curió")]), 1)
        self.assertEqual(comparar.bate([c("Bento Jatobá Filho")], [c("Bento Jathobá")]), 3)
        self.assertEqual(comparar.bate([c("Bento Jatobá Ipê")], [c("Bento Jatobá Curió")]), 2)
        self.assertEqual(comparar.bate([c("Bento Jatobá")], [c("Bento Curió")]), 0)

    def test_nome_de_casada(self):
        """Num lado ela tem o sobrenome de solteira, no outro o do marido: quem liga é o casal."""
        a = "H|Bento /Jatobá/|M|1850||1910|\nW|Rita /Curió/|F|||1920|", "H+W>"
        b = "H|Bento /Jatobá/|M|1850||1910|\nW|Rita /Jatobá/|F|||1921|", "H+W>"
        self.assertEqual(self.pares(a, b)[0], {"H": "H", "W": "W"})
        c = "H|Bento /Jatobá/|M|1850||1910|\nW|Rita /Sabiá/|F|||1921|", "H+W>"
        self.assertEqual(self.pares(a, c)[0], {"H": "H"})

    def test_o_codigo_decide(self):
        codigo, outro = "ABCD" + "-123", "WXYZ" + "-9Q8"  # inventados
        a = self.grava("a.ged", "A1|Bento /Jatobá/|M|1850||1910|\nA2|Rita /Curió/|F|1855||1920|\nA3|Tomé /Ipê/|M|1840||1900|", "A1+A2>")
        b = self.grava("b.ged", "B1|Benedito /Sabiá/|M|1862||Y|\nB2|Rita /Curió/|F|1855||1920|\nB3|Bento /Jatobá/|M|1850||1910|", "B3+B2>")
        for arq, quem, c, campo in ((a, "A1", codigo, "_FSFTID"), (b, "B1", codigo, "_FID"), (a, "A2", codigo[::-1], "REFN"), (b, "B2", outro, "REFN")):
            p = Path(arq)
            p.write_text(p.read_text("utf-8").replace(f"0 @{quem}@ INDI\n", f"0 @{quem}@ INDI\n1 {campo} {c}\n"), "utf-8")
        saida = self.roda(b, "--pares", com=a)
        self.assertIn("na outra, Benedito Sabiá (1862 a ?). Combina: código do FamilySearch", saida)
        self.assertIn("o nome: na sua, Bento Jatobá; na outra, Benedito Sabiá", saida)
        self.assertNotIn("outra forma do nome", saida)

    def test_codigo_diferente_e_aviso_de_uniao(self):
        x, y = "ABCD" + "-123", "WXYZ" + "-9Q8"
        a, b = (self.grava(n, "A|Bento /Jatobá/|M|1850||1910|", "") for n in ("a.ged", "b.ged"))
        for arq, c in ((a, x), (b, y)):
            Path(arq).write_text(Path(arq).read_text("utf-8").replace("@A@ INDI\n", f"@A@ INDI\n1 _FSFTID {c}\n"), "utf-8")
        self.assertIn(f"código do FamilySearch: na sua, {x}; na outra, {y}. Uma das fichas pode ter sido unida", self.roda(b, com=a))

    def test_a_outra_tem_a_pessoa_duas_vezes(self):
        a = "A|Bento /Jatobá/|M|1850||1910|", ""
        b = "B|Bento /Jatobá/|M|1850||1910|\nC|Bento /Jatobá/|M|1850||1910|", ""
        self.assertEqual(self.pares(a, b), ({}, {("A", "B"), ("A", "C")}))


class Contas(ComArquivos):
    def ev(self, tag, texto):
        a, d, t = comparar.gedcom.parse_data_ged(texto)
        return {"tag": tag, "ano": a, "data": d, "texto": t}

    def test_datas(self):
        for p, q, quer in (("1850", "1850", "igual"), ("1850", "12 MAY 1850", "mais"), ("12 MAY 1850", "MAY 1850", "menos"), ("MAY 1850", "12 MAY 1850", "mais"),
                           ("12 MAY 1850", "13 MAY 1850", "não"), ("12 MAY 1850", "JUN 1850", "não"), ("1850", "1851", "não"), ("ABT 1850", "1853", "mais"),
                           ("1853", "ABT 1850", "menos"), ("ABT 1850", "ABT 1852", "igual"), ("ABT 1850", "1860", "não"), ("", "1850", "mais"), ("1850", "", "menos"), ("", "", "igual")):
            with self.subTest(p=p, q=q):
                self.assertEqual(comparar.mesma_data(self.ev("BIRT", p), self.ev("BIRT", q)), quer)

    def test_lugares(self):
        for p, q, quer in (("Cedro", "Cedro, Bahia", True), ("São José, Vila do Ipê, Bahia", "Vila do Ipê, Bahia, Brasil", True), ("Cedro, Bahia", "Vila do Ipê, Bahia", False), ("Brasil", "Cedro", True), ("", "Cedro", True)):
            with self.subTest(p=p, q=q):
                self.assertEqual(comparar.mesmo_lugar(p, q), quer)

    def test_batismo_de_um_lado_e_nascimento_do_outro_nao_e_briga(self):
        a = self.grava("a.ged", "A|Bento /Jatobá/|M|12 MAY 1850||3 JAN 1910|", "")
        saida = self.roda(self.grava("b.ged", "B|Bento /Jatobá/|M|CHR:20 MAY 1850||BURI:4 JAN 1910|", ""), com=a)
        self.assertNotIn("DISCORDAM", saida)
        self.assertIn("nascimento: 20/05/1850 (batismo) (na sua, 12/05/1850)", saida)


if __name__ == "__main__":
    unittest.main()
