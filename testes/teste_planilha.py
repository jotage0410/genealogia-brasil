"""planilha.py: a árvore a partir do Excel. As famílias são inventadas."""
import contextlib
import io
import json
import sys
import tempfile
import unittest
import zipfile
from pathlib import Path

CASA = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(CASA / "ferramentas"))
import planilha  # noqa: E402

CSV = """nome;sexo;nascimento;lugar de nascimento;casamento;morte;pai;mãe;cônjuge;obs
Zelda Ximbica;F;12/03/1990;Ipê;;;Zeno Ximbica;Zilá Ximbica;;segredo
Zeno Ximbica;M;1950;;;;Bento Jatobá;Rita Curió;;
Bento Jatobá;M;12 de março de 1890;Vila do Ipê;5/2/1912;1950?;Simão Jatobá;;Rita Curió;Tropeiro
Rita Curió;F;cerca de 1895;;;sim;Lucas Curió;Anna;;
Pedro Jatobá;M;ontem;;;;Simão Jatobá;;;
"""


class Planilha(unittest.TestCase):
    def setUp(self):
        t = tempfile.TemporaryDirectory()
        self.addCleanup(t.cleanup)
        self.pasta = Path(t.name)
        self.tabela = self.pasta / "familia.csv"
        self.tabela.write_text(CSV, "utf-8")
        self.dados = self.pasta / "dados"

    def roda(self, *args):
        s = io.StringIO()
        with contextlib.redirect_stdout(s):
            planilha.main([*map(str, args), "--dados", str(self.dados)], hoje=2026)
        return s.getvalue()

    def test_ver_nao_grava_e_mostra_a_linha(self):
        s = self.roda("ver", self.tabela)
        self.assertIn("pai: Bento Jatobá (nasceu 12/03/1890", s)
        self.assertIn("mãe: Anna", s)
        self.assertIn("Fora da linha direta: Pedro Jatobá", s)
        self.assertIn('não entendi bem a data de nascimento "ontem"', s)
        self.assertFalse(self.dados.exists())

    def test_quem_pode_estar_vivo_entra_so_com_o_nome(self):
        s = self.roda("ver", self.tabela)
        self.assertNotRegex(s, "1990|segredo")
        self.roda("montar", self.tabela)
        texto = (self.dados / "pessoas.json").read_text("utf-8")
        self.assertNotRegex(texto, "1990|segredo")

    def test_coluna_da_morte_que_diz_que_a_pessoa_vive(self):
        def ver(morte):
            self.tabela.write_text(f"nome;sexo;nascimento;lugar de nascimento;morte\nRita Curió;F;12/03/1950;Vila do Ipê;{morte}\n", "utf-8")
            return self.roda("ver", self.tabela)

        for morte in ("ainda viva", "Está vivo", "Viva!", "viva em 2024", "não morreu, estava viva em 2024", "não sei", "Não morreu", "?", "não", "-", ""):
            s = ver(morte)
            self.assertIn("Rita Curió (pode estar viva", s, morte)
            self.assertNotRegex(s, "1950|2024|não entendi", morte)
        for morte in ("sim", "faleceu jovem", "não está mais viva", "viveu até 2020", "morreu em 2020, deixou viva a irmã"):
            self.assertIn("Rita Curió (nasceu 12/03/1950", ver(morte), morte)

    def test_le_o_que_o_excel_salva(self):
        certo = planilha.ler_csv(self.tabela)
        self.assertEqual(certo[1][0], "Zelda Ximbica")
        for arquivo, texto, letras in (("unicode.txt", CSV.replace(";", "\t"), "utf-16"), ("marca.csv", CSV, "utf-8-sig"), ("windows.csv", CSV, "cp1252")):
            caminho = self.pasta / arquivo
            caminho.write_bytes(texto.replace("\n", "\r\n").encode(letras))
            self.assertEqual(planilha.ler_csv(caminho), certo, arquivo)
        self.assertIn("pai: Bento Jatobá (nasceu 12/03/1890", self.roda("ver", self.pasta / "unicode.txt"))

    def test_montar_da_a_posicao_certa(self):
        self.roda("montar", self.tabela)
        por = {p["pos"]: p for p in json.loads((self.dados / "pessoas.json").read_text("utf-8"))["pessoas"]}
        self.assertEqual([por[n]["nome"] for n in (1, 2, 3, 4, 5, 8, 10, 11)], ["Zelda Ximbica", "Zeno Ximbica", "Zilá Ximbica", "Bento Jatobá", "Rita Curió", "Simão Jatobá", "Lucas Curió", "Anna"])
        self.assertEqual(por[4]["nasc"]["ano"], 1890)

    def test_nao_grava_por_cima_de_uma_arvore(self):
        self.roda("montar", self.tabela)
        antes = (self.dados / "pessoas.json").read_bytes()
        with self.assertRaises(SystemExit):
            self.roda("montar", self.tabela)
        self.assertEqual((self.dados / "pessoas.json").read_bytes(), antes)

    def test_ano_solto_ou_dia_de_1904(self):
        self.assertEqual(planilha.data_ged("1597 ou 15/05/1904"), ("15 MAY 1904", False))
        self.assertEqual(planilha.data_ged("1880 ou 22/02/1905"), ("1880", False))

    def test_faixa_de_anos_continua_faixa(self):
        for texto in ("entre 1910 e 1920", "1910-1920", "1910 - 1920", "1910 \u2013 1920", "1910 a 1920", "De 1910 até 1920", "1910/1920", "1910 ou 1920", "1920-1910"):
            self.assertEqual(planilha.data_ged(texto), ("BET 1910 AND 1920", True), texto)
        self.assertEqual(planilha.data_ged("12/03/1910"), ("12 MAR 1910", True))
        self.tabela.write_text("nome;sexo;nascimento;lugar de nascimento;pai\nRita Curió;F;entre 1910 e 1920;Vila do Ipê;Bento Jatobá\nBento Jatobá;M;1880-1885;Vila do Ipê;\n", "utf-8")
        s = self.roda("ver", self.tabela)
        self.assertIn("Rita Curió (pode estar viva", s, "com 1920, Rita tem menos de 110 anos em 2026")
        self.assertIn("pai: Bento Jatobá (nasceu entre 1880 e 1885)", s)
        self.assertNotIn("não entendi", s)

    def test_lugar_da_planilha_entra_na_arvore(self):
        self.tabela.write_text("nome;sexo;nascimento;lugar de nascimento;morte;lugar da morte\nBento Jatobá;M;1850;Juiz de Fora, MG;1920;Vila do Ipê\n", "utf-8")
        self.roda("montar", self.tabela)
        p = json.loads((self.dados / "pessoas.json").read_text("utf-8"))["pessoas"][0]
        fichas = {x["slug"]: (x["nome"], x["regiao"], x["lat"] is not None) for x in json.loads((self.dados / "lugares.json").read_text("utf-8"))["lugares"]}
        self.assertEqual(fichas[p["nasc"]["lugar"]], ("Juiz de Fora", "Minas Gerais", True))
        self.assertEqual(fichas[p["morte"]["lugar"]], ("Vila do Ipê", "", False))

    def test_c_antes_do_ano(self):
        for texto in ("c1880", "c 1880", "c. 1880", "ca. 1880", "cerca de 1880"):
            self.assertEqual(planilha.data_ged(texto), ("ABT 1880", True), texto)

    def test_duas_avos_com_o_mesmo_nome_avisa(self):
        self.tabela.write_text("nome;sexo;nascimento;morte;pai;mãe\nBento Jatobá;M;1850;1900;Simão Jatobá;Maria de Jesus\nRita Curió;F;1855;1910;Lucas Curió;Maria de Jesus\n", "utf-8")
        self.assertIn("São duas?", self.roda("ver", self.tabela, "--raiz", "Bento Jatobá"))

    def test_decada_a_partir_de_e_talvez(self):
        for texto, quer in (("década de 1910", "BET 1910 AND 1919"), ("na década de 1910", "BET 1910 AND 1919"), ("anos 1910", "BET 1910 AND 1919"), ("a partir de 1915", "AFT 1915"),
                            ("talvez 1880", "ABT 1880"), ("1880 mais ou menos", "ABT 1880"), ("acho que 1880", "ABT 1880"), ("1880 (?)", "ABT 1880"), ("1880?", "ABT 1880"), ("antes de 1880, talvez", "BEF 1880"), ("1880", "1880")):
            self.assertEqual(planilha.data_ged(texto), (quer, True), texto)
        for nasceu in ("década de 1910", "a partir de 1915"):
            self.tabela.write_text(f"nome;sexo;nascimento;lugar de nascimento\nRita Curió;F;{nasceu};Vila do Ipê\n", "utf-8")
            self.assertIn("Rita Curió (pode estar viva", self.roda("ver", self.tabela), nasceu)

    def test_outra_raiz(self):
        self.assertTrue(self.roda("ver", self.tabela, "--raiz", "Bento Jatobá").startswith("Bento Jatobá"))
        with self.assertRaises(SystemExit):
            self.roda("ver", self.tabela, "--raiz", "Quirino")

    def test_coluna_que_nao_foi_lida_avisa(self):
        self.assertNotIn("não li", self.roda("ver", self.tabela))
        self.tabela.write_text("nome;dt. nasc.;morte;pai;obs;história;vazia;\nBento Jatobá;12/03/1850;1910;Simão Jatobá;Tropeiro;Veio de longe;;\n", "utf-8")
        s = self.roda("ver", self.tabela)
        self.assertIn("não li as colunas dt. nasc., história. ", s)
        self.assertIn("nascimento, lugar de nascimento", s)
        self.tabela.write_text("nome;nascimento;padrinhos\nBento Jatobá;1850;Lucas Curió\n", "utf-8")
        self.assertIn("não li a coluna padrinhos. ", self.roda("ver", self.tabela))

    def test_data_com_hifen(self):
        for texto in ("1880-03-12", "1880-03-12 00:00:00", "1880-03-12T00:00:00", "12-03-1880"):
            self.assertEqual(planilha.data_ged(texto), ("12 MAR 1880", True), texto)
        self.assertEqual(planilha.data_ged("03-1880"), ("MAR 1880", True))
        self.assertEqual(planilha.data_ged("cerca de 03-1880"), ("ABT MAR 1880", True))
        self.assertEqual(planilha.data_ged("1880-02-30"), ("", False), "30 de fevereiro não existe")
        self.tabela.write_text("nome;sexo;nascimento;morte\nBento Jatobá;M;1880-03-12;1950-07-01\n", "utf-8")
        s = self.roda("ver", self.tabela)
        self.assertIn("Bento Jatobá (nasceu 12/03/1880, morreu 01/07/1950)", s)
        self.assertNotIn("não entendi", s)

    def test_quem_casou_duas_vezes(self):
        def casas(casamento):
            self.tabela.write_text(f'nome;sexo;nascimento;casamento;morte;cônjuge\nBento Jatobá;M;1850;"{casamento}";1920;"Rita Curió; Ana Ipê"\n', "utf-8")
            pessoas, avisos = planilha.entender(planilha.ler_csv(self.tabela))
            _, familias, _ = planilha.gedcom.parse_gedcom(planilha.em_gedcom(pessoas)[0])
            return [(f["casamento"] or {}).get("ano") for f in familias.values()], avisos

        self.assertEqual(casas("1880; 12/05/1895"), ([1880, 1895], []))
        self.assertEqual(casas("; 1895"), ([None, 1895], []))
        self.assertEqual(casas(""), ([None, None], []))
        for casamento in ("1880", "1880; 1895; 1901"):
            anos, avisos = casas(casamento)
            self.assertEqual(anos, [None, None], casamento)
            self.assertIn("linha 2: são 2 cônjuges", avisos[0], casamento)
        self.assertIn('data de casamento "ontem", ficou em branco', casas("1880; ontem")[1][0])

    def test_o_modelo_abre_como_planilha_e_volta(self):
        x = self.pasta / "modelo.xlsx"
        self.roda("modelo", x)
        with zipfile.ZipFile(x) as z:
            self.assertIsNone(z.testzip())
            self.assertIn("xl/workbook.xml", z.namelist())
        self.assertTrue(planilha.ler_xlsx(x))
        with self.assertRaises(SystemExit):
            self.roda("modelo", x)


if __name__ == "__main__":
    unittest.main()
