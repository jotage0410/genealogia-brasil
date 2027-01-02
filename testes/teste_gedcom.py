import contextlib
import io
import json
import re
import sys
import tempfile
import unittest
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "ferramentas"))
import gedcom  # noqa: E402
import nomes  # noqa: E402

EXEMPLO = RAIZ / "exemplo" / "arvore" / "dados"
HOJE = 2026

GED_EXEMPLO = """0 HEAD
1 GEDC
2 VERS 5.5.1
1 CHAR UTF-8
0 @I1@ INDI
1 NAME Clara /Sabiá/
1 SEX F
1 BIRT
2 DATE 10 MAY 1995
2 PLAC São Paulo, Brasil
1 FAMC @F1@
0 @I2@ INDI
1 NAME Otávio /Jequitibá/
1 SEX M
1 BIRT
2 DATE 14 MAR 1931
2 PLAC São Paulo, Brasil
1 DEAT
2 DATE 02 AUG 2004
2 PLAC São Paulo, Brasil
1 FAMC @F2@
1 FAMS @F1@
0 @I3@ INDI
1 NAME Dalva /Ipê/
1 SEX F
1 BIRT
2 DATE ABT 1935
1 DEAT
2 DATE 11 DEC 2011
1 FAMC @F3@
1 FAMS @F1@
0 @I4@ INDI
1 NAME Bento /Jatobá/
1 NAME Bento /Jatubá/
1 SEX M
1 BIRT
2 DATE BEF 1900
2 PLAC Campinas, São Paulo
1 DEAT
2 DATE 1965
1 SOUR @S1@
1 NOTE Era carpinteiro.
2 CONT Morou na vila antiga.
1 FAMS @F2@
1 FAMS @F3@
0 @I5@ INDI
1 NAME Hélio /Jequitibá/
1 SEX M
1 BIRT
2 DATE 1937
1 DEAT
2 DATE 2010
1 FAMC @F2@
0 @S1@ SOUR
1 TITL Casamento de Bento Jatobá
1 NOTE Livro 2, folha 15.
0 @F1@ FAM
1 HUSB @I2@
1 WIFE @I3@
1 CHIL @I1@
1 MARR
2 DATE 19 MAY 1956
2 PLAC Curitiba, Paraná
0 @F2@ FAM
1 HUSB @I4@
1 CHIL @I2@
1 CHIL @I5@
0 @F3@ FAM
1 HUSB @I4@
1 CHIL @I3@
0 TRLR
"""


class Gedcom(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.pasta = Path(self.tmp.name)

    def test_parse_datas(self):
        self.assertEqual(gedcom.parse_data_ged("12 NOV 1899"), (1899, "12/11/1899", "12/11/1899"))
        self.assertEqual(gedcom.parse_data_ged("ABT 1901"), (1901, None, "por volta de 1901"))
        self.assertEqual(gedcom.parse_data_ged("BEF 1890"), (1890, None, "antes de 1890"))
        self.assertEqual(gedcom.parse_data_ged("BET 1880 AND 1885"), (1885, None, "entre 1880 e 1885"))
        self.assertEqual(gedcom.para_data_ged("06/02/1926"), "6 FEB 1926")
        self.assertEqual(gedcom.para_data_ged(None, 1901, "por volta de 1901"), "ABT 1901")
        # Não fabrica data exata quando o texto cita outro ano (ex.: batismo no ano seguinte)
        self.assertEqual(gedcom.para_data_ged(None, 1870, "Nasceu em 1870, batizado em 03/02/1871"), "1870")
        self.assertEqual(gedcom.para_data_ged(None, 1871, "Batizado em 03/02/1871"), "3 FEB 1871")
        # Data estruturada exata não vira aproximada por causa de "depois de" no texto do fato
        self.assertEqual(gedcom.para_data_ged("12/05/1880", 1880, "Casa com Ana Jatobá depois de enviuvar"), "12 MAY 1880")
        self.assertEqual(gedcom.para_data_ged(None, 1880, "Casa com Ana Jatobá depois de enviuvar"), "1880")
        self.assertEqual(gedcom.para_data_ged(None, 1880, "Morreu antes de 12/05/1880"), "BEF 12 MAY 1880")
        self.assertEqual(gedcom.para_data_ged(None, 1901, "por volta de maio de 1901"), "ABT MAY 1901")
        self.assertEqual(gedcom.para_data_ged(None, 1850, "antes de 12 de março de 1850"), "BEF 12 MAR 1850")
        self.assertEqual(gedcom.para_data_ged(None, 1850, "c. 1850"), "ABT 1850")
        self.assertEqual(gedcom._anos_para_ged("nascido em 12/03/1850"), ("12 MAR 1850", "", False))
        self.assertEqual(gedcom._anos_para_ged("1850\u20131910"), ("1850", "1910", False))

    def test_data_por_extenso_nao_perde_dia_nem_mes(self):
        for texto, espera in [("12 de março de 1890", "12 MAR 1890"), ("1º de Março de 1890", "1 MAR 1890"),
                              ("março de 1890", "MAR 1890"), ("nasceu em marco de 1890, na Vila do Ipê", "MAR 1890")]:
            self.assertEqual(gedcom.para_data_ged(None, 1890, texto), espera, texto)
        self.assertEqual(gedcom.para_data_ged(None, 1890, "citado em março de 1892"), "1890")
        for ged in ("MAR 1890", "ABT MAR 1890", "BEF MAR 1890", "AFT MAR 1890"):
            ano, _, texto = gedcom.parse_data_ged(ged)
            self.assertEqual(gedcom.para_data_ged(None, ano, texto), ged)

    def test_data_por_extenso_no_resumo_do_irmao(self):
        for texto, espera in [
            ("nasceu em março de 1890", ("MAR 1890", "", False)),
            ("nasceu em 1º de março de 1890, morreu antes de maio de 1950", ("1 MAR 1890", "BEF MAY 1950", False)),
            ("morreu em 12 de maio de 1950", ("", "12 MAY 1950", False)),
        ]:
            self.assertEqual(gedcom._anos_para_ged(texto), espera, texto)

    def test_ou_decada_e_a_partir_de_nao_viram_data_certa(self):
        for texto, ano, espera in (
            ("1880 ou 1885", 1880, "BET 1880 AND 1885"),
            ("1885 ou 1880, em Campinas", 1880, "BET 1880 AND 1885"),
            ("12/05/1880 ou 12/05/1885", 1880, "BET 1880 AND 1885"),
            ("década de 1880", 1880, "BET 1880 AND 1889"),
            ("nasceu na década de 1880", None, "BET 1880 AND 1889"),
            ("foi sepultado em 1920 ou 1925", 1920, "BET 1920 AND 1925"),
            ("a partir de 1880", 1880, "AFT 1880"),
            # o começo do texto é que diz a data, e o ano da ficha manda
            ("12/05/1880, registrado em 1890 ou 1891", 1880, "12 MAY 1880"),
            ("1880 ou 1885", 1900, "1900"),
            ("1880", 1880, "1880"),
        ):
            with self.subTest(texto=texto, ano=ano):
                self.assertEqual(gedcom.para_data_ged(None, ano, texto), espera)
        self.assertEqual(gedcom.para_data_ged("12/05/1880", 1880, "1880 ou 1885"), "12 MAY 1880")  # a data do campo próprio é exata
        for texto, espera in (("nasceu em 1880 ou 1885, morreu em 1950", ("BET 1880 AND 1885", "1950", False)),
                              ("nasceu em 1880, morreu em 1950 ou 1952", ("1880", "BET 1950 AND 1952", False)),
                              ("1880 a 1950", ("1880", "1950", False))):
            with self.subTest(texto=texto):
                self.assertEqual(gedcom._anos_para_ged(texto), espera)

    def test_importar_protege_vivos_e_marca_implexo(self):
        arq = self.pasta / "fam.ged"
        arq.write_text(GED_EXEMPLO, "utf-8")
        csv_out = self.pasta / "nomes.csv"
        arv_out = self.pasta / "arvore"
        r = gedcom.importar(arq, para_nomes=csv_out, para_arvore=arv_out, raiz_id="@I1@", hoje=HOJE)
        self.assertEqual(r["vivos"], 1)
        self.assertEqual(r["implexos"], 1)

        # Clara (nascida em 1995, sem óbito) não entra em nomes.csv
        lista = nomes.ler(csv_out)
        nomes_csv = {x["nome"] for x in lista}
        self.assertNotIn("Clara Sabiá", nomes_csv)
        self.assertIn("Bento Jatobá", nomes_csv)
        bento = next(x for x in lista if x["nome"] == "Bento Jatobá")
        self.assertIn("Bento Jatubá", bento["outras_formas"])

        # Na árvore, Clara entra só com vivo=True, e Bento aparece em pos 4 e pos 6 (mesmo_que=4)
        dados = json.loads((arv_out / "pessoas.json").read_text("utf-8"))["pessoas"]
        por_pos = {p["pos"]: p for p in dados}
        self.assertTrue(por_pos[1]["vivo"])
        self.assertEqual(set(por_pos[1]), {"pos", "nome", "sexo", "vivo"})
        self.assertEqual(por_pos[4]["nome"], "Bento Jatobá")
        self.assertEqual(por_pos[6]["mesmo_que"], 4)
        self.assertIn("Hélio Jequitibá", [x["nome"] for x in por_pos[2]["irmaos"]])

        # O lugar do casamento vai junto, para o marido e para a mulher, e a data volta inteira na exportação
        self.assertIn("Casa com Dalva Ipê em Curitiba, Paraná.", [f["texto"] for f in por_pos[2]["fatos"]])
        self.assertIn("Casa com Otávio Jequitibá em Curitiba, Paraná.", [f["texto"] for f in por_pos[3]["fatos"]])
        gedcom.exportar(arv_out, self.pasta / "volta.ged", hoje=HOJE)
        self.assertIn("1 MARR\n2 DATE 19 MAY 1956", (self.pasta / "volta.ged").read_text("utf-8"))

        docs = json.loads((arv_out / "documentos.json").read_text("utf-8"))["documentos"]
        self.assertEqual(len(docs), 1)
        self.assertIn("Casamento de Bento Jatobá", docs[0]["titulo"])

    def test_exportar_exemplo_e_sem_vivos(self):
        normal = self.pasta / "exemplo.ged"
        r1 = gedcom.exportar(EXEMPLO, normal, sem_vivos=False, hoje=HOJE)
        self.assertGreater(r1["pessoas"], 10)
        self.assertGreater(r1["familias"], 5)
        txt1 = normal.read_text("utf-8")
        self.assertTrue(txt1.startswith("0 HEAD\n"))
        self.assertTrue(txt1.rstrip().endswith("0 TRLR"))
        self.assertIn("Otávio /Jequitibá/", txt1)
        self.assertIn("Nível de prova do passo:", txt1)
        # Posição 10 está em familia.json["fora"]
        self.assertNotIn("@I10@", txt1)

        pub = self.pasta / "publica.ged"
        gedcom.exportar(EXEMPLO, pub, sem_vivos=True, hoje=HOJE)
        txt2 = pub.read_text("utf-8")
        for vivo in ("Marina", "Renato", "Lúcia", "Marcos"):
            self.assertNotIn(vivo, txt2)
        self.assertIn("Pessoa /viva/", txt2)
        self.assertIn("Otávio /Jequitibá/", txt2)

    def test_exportar_implexo_sem_duplicar_indi(self):
        dados = self.pasta / "imp"
        dados.mkdir()
        (dados / "pessoas.json").write_text(json.dumps({"pessoas": [
            {"pos": 1, "nome": "Clara Sabiá", "vivo": True},
            {"pos": 2, "nome": "Pai Sabiá", "anos": "1900 a 1970", "nivel": "certo"},
            {"pos": 3, "nome": "Mãe Sabiá", "anos": "1902 a 1980", "nivel": "certo"},
            {"pos": 4, "nome": "Bento Jatobá", "sexo": "M", "anos": "1870 a 1940", "nivel": "provado"},
            {"pos": 5, "nome": "Rita Curió", "sexo": "F", "anos": "1874 a 1950", "nivel": "provado"},
            {"pos": 6, "nome": "Bento Jatobá", "mesmo_que": 4, "nivel": "provavel"},
            {"pos": 7, "nome": "Ana Imbuia", "sexo": "F", "anos": "1878 a 1960", "nivel": "provado"},
        ]}, ensure_ascii=False), "utf-8")
        saida = self.pasta / "imp.ged"
        gedcom.exportar(dados, saida, hoje=HOJE)
        txt = saida.read_text("utf-8")
        self.assertEqual(txt.count("Bento /Jatobá/"), 1)
        self.assertNotIn("0 @I6@ INDI", txt)
        self.assertEqual(txt.count("1 HUSB @I4@"), 2)

    def test_data_em_duvida_continua_em_duvida_no_resumo(self):
        def evento(tag, ged):
            ano, _, texto = gedcom.parse_data_ged(ged)
            return {"tag": tag, "ano": ano, "texto": texto} if ged else None

        for nasc, morte, resumo, volta in (
            ("1859", "1921", "1859 a 1921", ("1859", "1921")),
            ("1859", "", "nasceu em 1859", ("1859", "")),
            ("ABT 1859", "", "cerca de 1859", ("ABT 1859", "")),
            ("ABT 1859", "1921", "cerca de 1859 a 1921", ("ABT 1859", "1921")),
            ("", "BEF 1921", "morreu antes de 1921", ("", "BEF 1921")),
            ("1859", "BEF 1921", "nasceu em 1859, morreu antes de 1921", ("1859", "BEF 1921")),
            ("ABT 1859", "BEF 1921", "cerca de 1859, morreu antes de 1921", ("ABT 1859", "BEF 1921")),
            ("ABT 1859", "ABT 1921", "cerca de 1859, morreu por volta de 1921", ("ABT 1859", "ABT 1921")),
            # antes de 12 de novembro de 1921 ainda pode ser em 1921
            ("1859", "BEF 12 NOV 1921", "nasceu em 1859, morreu antes de 1922", ("1859", "BEF 1922")),
            ("BEF 1870", "1921", "nasceu antes de 1870, morreu em 1921", ("BEF 1870", "1921")),
            ("BEF 12 NOV 1870", "", "nasceu antes de 1871", ("BEF 1871", "")),
            ("AFT 1870", "1921", "nasceu depois de 1870, morreu em 1921", ("AFT 1870", "1921")),
            ("1859", "AFT 1915", "nasceu em 1859, morreu depois de 1915", ("1859", "AFT 1915")),
            # depois de 12 de novembro de 1915 ainda pode ser em 1915
            ("ABT 1859", "AFT 12 NOV 1915", "cerca de 1859, morreu depois de 1914", ("ABT 1859", "AFT 1914")),
            ("BET 1880 AND 1885", "", "nasceu entre 1880 e 1885", ("BET 1880 AND 1885", "")),
            ("BET 1880 AND 1885", "BET 1910 AND 1920", "nasceu entre 1880 e 1885, morreu entre 1910 e 1920", ("BET 1880 AND 1885", "BET 1910 AND 1920")),
        ):
            pessoa = {"sexo": "M", "nasc": evento("BIRT", nasc), "morte": evento("DEAT", morte)}
            self.assertEqual(gedcom._anos_resumo(pessoa), resumo)
            self.assertEqual(gedcom._anos_para_ged(resumo), (*volta, False), resumo)
        batizada = {"sexo": "F", "nasc": evento("CHR", "ABT 1859"), "morte": evento("DEAT", "BEF 1921")}
        self.assertEqual(gedcom._anos_resumo(batizada), "batizada por volta de 1859, morreu antes de 1921")
        batizado = {"sexo": "M", "nasc": evento("CHR", "AFT 1859"), "morte": evento("DEAT", "1921")}
        self.assertEqual(gedcom._anos_resumo(batizado), "batizado depois de 1859, morreu em 1921")

    def test_decodificar_ansel(self):
        bruto = b"0 HEAD\n1 CHAR ANSEL\n0 @I1@ INDI\n1 NAME Jo\xe4ao /Curi\xe2o/\n0 TRLR\n"
        txt = gedcom.decodificar_gedcom(bruto)
        self.assertIn("Jo\u00e3o", txt)
        self.assertIn("Curi\u00f3", txt)

    def test_importar_nao_sobrescreve_sem_flag_e_faz_backup_com_substituir(self):
        arq_com_fonte = self.pasta / "com.ged"
        arq_com_fonte.write_text(GED_EXEMPLO, "utf-8")
        arv = self.pasta / "arvore"
        gedcom.importar(arq_com_fonte, para_arvore=arv, raiz_id="@I1@", hoje=HOJE)
        self.assertTrue((arv / "documentos.json").exists())

        ged_sem_fonte = "0 HEAD\n0 @I1@ INDI\n1 NAME Bento /Jatobá/\n1 BIRT\n2 DATE 1850\n1 DEAT\n2 DATE 1920\n0 TRLR\n"
        arq_novo = self.pasta / "novo.ged"
        arq_novo.write_text(ged_sem_fonte, "utf-8")
        # Sem --substituir, recusa sobrescrever pessoas.json
        with self.assertRaises(ValueError):
            gedcom.importar(arq_novo, para_arvore=arv, raiz_id="@I1@", hoje=HOJE)
        self.assertEqual(json.loads((arv / "pessoas.json").read_text("utf-8"))["pessoas"][0]["nome"], "Clara Sabiá")

        # Com --substituir, cria backup datado (inclusive familia.json e historias.json), limpa arquivos antigos
        # e nunca sobrescreve backup anterior no mesmo segundo.
        (arv / "familia.json").write_text(json.dumps({"titulo": "Família Antiga", "fora": [3]}), "utf-8")
        (arv / "historias.json").write_text(json.dumps({"historias": [{"slug": "h1", "titulo": "Velha"}]}), "utf-8")
        r = gedcom.importar(arq_novo, para_arvore=arv, raiz_id="@I1@", substituir=True, hoje=HOJE)
        self.assertTrue(r["backup"])
        self.assertTrue((Path(r["backup"]) / "pessoas.json").exists())
        self.assertTrue((Path(r["backup"]) / "documentos.json").exists())
        self.assertTrue((Path(r["backup"]) / "familia.json").exists())
        self.assertTrue((Path(r["backup"]) / "historias.json").exists())
        self.assertFalse((arv / "familia.json").exists())
        self.assertFalse((arv / "historias.json").exists())
        self.assertEqual(json.loads((arv / "pessoas.json").read_text("utf-8"))["pessoas"][0]["nome"], "Bento Jatobá")
        self.assertEqual(json.loads((arv / "documentos.json").read_text("utf-8"))["documentos"], [])
        r2 = gedcom.importar(arq_novo, para_arvore=arv, raiz_id="@I1@", substituir=True, hoje=HOJE)
        self.assertNotEqual(r["backup"], r2["backup"])
        self.assertTrue(Path(r["backup"]).exists())
        self.assertTrue(Path(r2["backup"]).exists())

    def test_importar_trata_bet_deat_n_e_casamento_recente_como_vivos(self):
        ged = """0 HEAD
0 @I1@ INDI
1 NAME Beto /Jatobá/
1 BIRT
2 DATE BET 1900 AND 1950
0 @I2@ INDI
1 NAME Nadir /Curió/
1 BIRT
2 DATE 1950
1 DEAT N
0 @I3@ INDI
1 NAME Vazio /Ipê/
1 BIRT
2 DATE 1950
1 DEAT
0 @I4@ INDI
1 NAME Finado /Aroeira/
1 BIRT
2 DATE 1950
1 DEAT Y
0 @I5@ INDI
1 NAME CasadoNoventa /Sabiá/
1 FAMS @F1@
0 @I6@ INDI
1 NAME CasadoCem /Sabiá/
1 FAMS @F2@
0 @F1@ FAM
1 HUSB @I5@
1 MARR
2 DATE 1934
0 @F2@ FAM
1 HUSB @I6@
1 MARR
2 DATE 1924
0 TRLR
"""
        arq = self.pasta / "vivos.ged"
        arq.write_text(ged, "utf-8")
        csv_out = self.pasta / "nomes.csv"
        gedcom.importar(arq, para_nomes=csv_out, hoje=HOJE)
        presentes = {x["nome"] for x in nomes.ler(csv_out)}
        self.assertNotIn("Beto Jatobá", presentes)
        self.assertNotIn("Nadir Curió", presentes)
        self.assertNotIn("Vazio Ipê", presentes)
        self.assertNotIn("CasadoNoventa Sabiá", presentes)
        self.assertIn("Finado Aroeira", presentes)
        self.assertIn("CasadoCem Sabiá", presentes)

    def test_faixa_de_anos_fora_do_padrao_vale_o_ano_final(self):
        for ged in ("1910-1920", "1910 - 1920", "1910\u20131920", "BET 1910-1920", "ABT 1910-1920"):
            with self.subTest(ged=ged):
                ano, data, texto = gedcom.parse_data_ged(ged)
                self.assertEqual((ano, data, texto), (1920, None, "entre 1910 e 1920"))
                self.assertEqual(gedcom.para_data_ged(None, ano, texto), "BET 1910 AND 1920")
        arq, csv_out = self.pasta / "faixa.ged", self.pasta / "nomes.csv"
        arq.write_text("0 HEAD\n0 @I1@ INDI\n1 NAME Rita /Curió/\n1 BIRT\n2 DATE 1910-1920\n0 @I2@ INDI\n1 NAME Bento /Jatobá/\n1 BIRT\n2 DATE 1850-1860\n0 TRLR\n", "utf-8")
        gedcom.importar(arq, para_nomes=csv_out, hoje=HOJE)
        self.assertEqual({x["nome"] for x in nomes.ler(csv_out)}, {"Bento Jatobá"})  # Rita pode ter nascido em 1920

    def test_prefixo_da_data_fora_do_padrao_continua_duvida(self):
        for ged, certo in (
            ("Abt. 1850", (1850, None, "por volta de 1850")),
            ("circa 1850", (1850, None, "por volta de 1850")),
            ("c. 1850", (1850, None, "por volta de 1850")),
            ("Bef. 12 MAY 1850", (1850, None, "antes de 12/05/1850")),
            ("before 1850", (1850, None, "antes de 1850")),
            ("Aft. 1910", (1910, None, "depois de 1910")),
            ("after MAY 1910", (1910, None, "depois de maio de 1910")),
            ("depois de 1910", (1910, None, "depois de 1910")),
            ("Bet. 1910-1930", (1930, None, "entre 1910 e 1930")),
            ("Between 1910 and 1930", (1930, None, "entre 1910 e 1930")),
            ("entre 1910 e 1930", (1930, None, "entre 1910 e 1930")),
            # no padrão, e sem dúvida nenhuma, continua igual
            ("BET 12 MAY 1910 AND 3 JUN 1930", (1930, None, "entre 1910 e 1930")),
            ("CAL 1850", (1850, None, "por volta de 1850")),
            ("12 MAY 1850", (1850, "12/05/1850", "12/05/1850")),
        ):
            with self.subTest(ged=ged):
                self.assertEqual(gedcom.parse_data_ged(ged), certo)
        for data in ("Aft. 1910", "after 1910", "Between 1910 and 1930", "depois de 1910"):
            with self.subTest(data=data):
                arq, csv_out = self.pasta / "prefixo.ged", self.pasta / "prefixo.csv"
                csv_out.unlink(missing_ok=True)
                arq.write_text(f"0 HEAD\n0 @I1@ INDI\n1 NAME Rita /Curió/\n1 BIRT\n2 DATE {data}\n0 @I2@ INDI\n1 NAME Bento /Jatobá/\n1 BIRT\n2 DATE Bef. 1850\n0 TRLR\n", "utf-8")
                gedcom.importar(arq, para_nomes=csv_out, hoje=HOJE)
                self.assertEqual({x["nome"] for x in nomes.ler(csv_out)}, {"Bento Jatobá"})  # Rita pode ter nascido em 1925

    def test_importar_olha_netos_de_quem_nao_tem_data(self):
        ged = """0 HEAD
0 @I1@ INDI
1 NAME AvoAntiga /Curió/
1 FAMS @F1@
0 @I2@ INDI
1 NAME Simão /Jatobá/
1 FAMC @F1@
1 FAMS @F2@
0 @I3@ INDI
1 NAME Bento /Jatobá/
1 BIRT
2 DATE 1899
1 FAMC @F2@
0 @I4@ INDI
1 NAME AvoRecente /Ipê/
1 FAMS @F3@
0 @I5@ INDI
1 NAME Otávio /Ipê/
1 FAMC @F3@
1 FAMS @F4@
0 @I6@ INDI
1 NAME Marina /Ipê/
1 BIRT
2 DATE 1940
1 FAMC @F4@
0 @I7@ INDI
1 NAME Laço /Imbuia/
1 FAMC @F5@
1 FAMS @F5@
0 @F1@ FAM
1 WIFE @I1@
1 CHIL @I2@
0 @F2@ FAM
1 HUSB @I2@
1 CHIL @I3@
0 @F3@ FAM
1 WIFE @I4@
1 CHIL @I5@
0 @F4@ FAM
1 HUSB @I5@
1 CHIL @I6@
0 @F5@ FAM
1 HUSB @I7@
1 CHIL @I7@
0 TRLR
"""
        arq = self.pasta / "netos.ged"
        arq.write_text(ged, "utf-8")
        csv_out = self.pasta / "nomes.csv"
        gedcom.importar(arq, para_nomes=csv_out, hoje=HOJE)
        presentes = {x["nome"] for x in nomes.ler(csv_out)}
        self.assertIn("AvoAntiga Curió", presentes)
        # Neto de 1940 não basta: na dúvida, viva. E um laço no arquivo não trava a leitura
        self.assertNotIn("AvoRecente Ipê", presentes)
        self.assertNotIn("Laço Imbuia", presentes)

    def test_importar_conta_obito_antigo_de_filho_sem_nascimento(self):
        ged = """0 HEAD
0 @I1@ INDI
1 NAME PaiDeMorto /Sabiá/
1 FAMS @F1@
0 @I2@ INDI
1 NAME Inácio /Sabiá/
1 DEAT
2 DATE BEF 1912
1 FAMC @F1@
0 @I3@ INDI
1 NAME PaiSemTeto /Aroeira/
1 FAMS @F2@
0 @I4@ INDI
1 NAME Gaspar /Aroeira/
1 DEAT
2 DATE AFT 1900
1 FAMC @F2@
0 @F1@ FAM
1 HUSB @I1@
1 CHIL @I2@
0 @F2@ FAM
1 HUSB @I3@
1 CHIL @I4@
0 TRLR
"""
        arq = self.pasta / "filho_morto.ged"
        arq.write_text(ged, "utf-8")
        csv_out = self.pasta / "nomes.csv"
        gedcom.importar(arq, para_nomes=csv_out, hoje=HOJE)
        presentes = {x["nome"] for x in nomes.ler(csv_out)}
        self.assertIn("PaiDeMorto Sabiá", presentes)
        # "Depois de 1900" não tem teto: o filho pode ter morrido há pouco
        self.assertNotIn("PaiSemTeto Aroeira", presentes)

    def test_exportar_anos_reserva_casamento_correto_irmaos_e_sufixo(self):
        self.assertEqual(gedcom._nome_ged("Bento Curió Filho"), "Bento /Curió/ Filho")
        self.assertEqual(gedcom._nome_ged("João da Silva Júnior"), "João /da Silva/ Júnior")
        dados = self.pasta / "dados"
        dados.mkdir()
        (dados / "pessoas.json").write_text(json.dumps({"pessoas": [
            {"pos": 1, "nome": "Clara Sabiá", "vivo": True},
            {"pos": 2, "nome": "Pai Sabiá", "anos": "1900 a 1980", "nivel": "certo",
             "irmaos": [
                 {"nome": "Citado Sabiá", "sexo": "M", "anos": "citado em 1905"},
                 {"nome": "Aprox Sabiá", "sexo": "M", "anos": "cerca de 1903"},
             ]},
            {"pos": 3, "nome": "Mãe Sabiá", "anos": "1905 a 1985", "nivel": "certo"},
            {"pos": 4, "nome": "Bento Jatobá", "sexo": "M", "anos": "1870 a 1940", "nivel": "provado",
             "fatos": [
                 {"ano": 1890, "texto": "Casa com Rita Curió."},
                 {"ano": 1905, "texto": "Casa com Ana Imbuia."},
             ]},
            {"pos": 5, "nome": "Rita Curió", "sexo": "F", "anos": "1872 a 1900", "nivel": "provado"},
            {"pos": 6, "nome": "Bento Jatobá", "mesmo_que": 4, "nivel": "provado"},
            {"pos": 7, "nome": "Ana Imbuia", "sexo": "F", "anos": "1880 a 1950", "nivel": "provado"},
        ]}, ensure_ascii=False), "utf-8")
        saida = self.pasta / "out.ged"
        gedcom.exportar(dados, saida, hoje=HOJE)
        txt = saida.read_text("utf-8")
        # M4: Pai Sabiá só tinha anos="1900 a 1980" -> gera BIRT 1900 e DEAT 1980
        bloco_pai = txt.split("0 @I2@ INDI")[1].split("\n0 @")[0]
        self.assertIn("1 BIRT\n2 DATE 1900", bloco_pai)
        self.assertIn("1 DEAT\n2 DATE 1980", bloco_pai)
        # M3 irmãos: "citado em 1905" não vira BIRT 1905; "cerca de 1903" vira ABT 1903
        self.assertNotIn("Citado /Sabiá/\n1 SEX M\n1 BIRT", txt)
        self.assertIn("Aprox /Sabiá/\n1 SEX M\n1 BIRT\n2 DATE ABT 1903", txt)
        # M3 casamento: FAM com Rita pega 1890, FAM com Ana pega 1905
        fams = [b for b in txt.split("\n0 @F") if "1 HUSB @I4@" in b]
        fam_rita = next(b for b in fams if "1 WIFE @I5@" in b)
        fam_ana = next(b for b in fams if "1 WIFE @I7@" in b)
        self.assertIn("1 MARR\n2 DATE 1890", fam_rita)
        self.assertIn("1 MARR\n2 DATE 1905", fam_ana)

    def test_homonimos_na_nota_que_cita_vivo(self):
        gente = {"1": ("Rita Curió", "Rita Ipê Jatobá", "Clara Bem-te-vi"), "2": ("Rita Curió da Mata", "Rita Ipê", "Rita Curió")}
        cita = gedcom._cita_vivo({i: {"nome": n, "outros_nomes": outros} for i, (n, *outros) in gente.items()}, {"1"})
        for texto in ("Rita Curió da Mata", "Rita Curió", "Rita Ipê", "Rita de outra família", "fala só de Rita"):
            self.assertFalse(cita(texto), texto)
        for texto in ("Rita Ipê Jatobá", "Rita Curió e Clara", "rita de curio", "Rita Ipê, e depois Rita Jatobá"):
            self.assertTrue(cita(texto), texto)

    def test_exportar_primo_e_tio_nao_viram_filhos_do_casal(self):
        dados = self.pasta / "dados"
        dados.mkdir()
        (dados / "pessoas.json").write_text(json.dumps({"pessoas": [
            {"pos": 1, "nome": "Clara Sabiá", "vivo": True, "irmaos": [{"nome": "Ciro Ipê", "anos": "1900 a 1960", "rel": "tio da Clara"}]},
            {"pos": 2, "nome": "Bento Jatobá", "anos": "1880 a 1950", "nivel": "certo", "irmaos": [
                {"nome": "Tomé Jatobá", "sexo": "M", "anos": "1890 a 1960", "rel": "caçula"},
                {"nome": "Olívia Jatobá", "sexo": "F", "anos": "1885 a 1950", "rel": "irmã, casou com o primo"},
                {"nome": "Gaspar Imbuia", "sexo": "M", "anos": "1882 a 1940", "rel": "primo"},
                {"nome": "Davi Curió", "sexo": "M", "vivo": True, "rel": "cunhado"},
            ]},
            {"pos": 4, "nome": "Joaquim Jatobá", "anos": "1850 a 1920", "nivel": "certo"},
        ]}, ensure_ascii=False), "utf-8")
        saida = self.pasta / "out.ged"
        self.assertEqual(gedcom.exportar(dados, saida, hoje=HOJE)["pessoas"], 8)
        pessoas, familias, _ = gedcom.parse_gedcom(saida.read_text("utf-8"))
        por_nome = {p["nome"]: p for p in pessoas.values()}
        filhos = {pessoas[c]["nome"] for f in familias.values() for c in f["chil"]}
        self.assertEqual(filhos, {"Clara Sabiá", "Bento Jatobá", "Tomé Jatobá", "Olívia Jatobá"})
        self.assertEqual(por_nome["Gaspar Imbuia"]["notas"], ["Parentesco com Bento Jatobá: primo"])
        self.assertEqual((por_nome["Gaspar Imbuia"]["famc"], por_nome["Gaspar Imbuia"]["morte"]["ano"]), ([], 1940))
        # sem os vivos, a nota não conta de quem é o parentesco
        gedcom.exportar(dados, saida, sem_vivos=True, hoje=HOJE)
        texto = saida.read_text("utf-8")
        self.assertIn("NOTE Parentesco com Pessoa viva: tio", texto)
        self.assertNotRegex(texto, "Clara|Davi")
        self.assertEqual(gedcom.verificar(saida, dados=dados, hoje=HOJE)["problemas"], [])

    def test_raiz_no_empate_e_a_primeira_do_arquivo(self):
        def raiz(*datas):
            ged = "0 HEAD\n" + "".join(f"0 @I{i}@ INDI\n1 NAME Rita{i} /Curió/\n1 BIRT\n2 DATE {d}\n" for i, d in enumerate(datas, 1)) + "0 TRLR\n"
            return gedcom._escolher_raiz(*gedcom.parse_gedcom(ged)[:2])
        self.assertEqual(raiz("", "", ""), "@I1@")
        self.assertEqual(raiz("1990", "2001", "2001"), "@I2@")

    def test_cli_importar_diz_de_quem_a_arvore_parte(self):
        arq = self.pasta / "raiz.ged"
        arq.write_text("0 HEAD\n0 @I1@ INDI\n1 NAME Clara /Sabiá/\n1 BIRT\n2 DATE 1980\n"
                       "0 @I2@ INDI\n1 NAME Breno /Sabiá/\n1 BIRT\n2 DATE 1999\n0 TRLR\n", "utf-8")
        arv = str(self.pasta / "arv_raiz")

        def roda(*extra):
            buf = io.StringIO()
            with contextlib.redirect_stdout(buf):
                gedcom.main(["importar", str(arq), "--para-arvore", arv, *extra])
            return buf.getvalue()
        saida = roda()
        self.assertIn("a árvore parte de Breno Sabiá (@I2@). Escolhi", saida)
        self.assertIn("--raiz", saida)
        saida = roda("--substituir", "--raiz", "@I1@")
        self.assertIn("a árvore parte de Clara Sabiá (@I1@).", saida)
        self.assertNotIn("Escolhi", saida)

    def test_cli_exportar_imprime_avisos_de_privacidade(self):
        dados = self.pasta / "homonimo"
        dados.mkdir()
        (dados / "pessoas.json").write_text(json.dumps({"pessoas": [
            {"pos": 1, "nome": "Renato Sabiá", "sexo": "M", "vivo": True},
            {"pos": 2, "nome": "Renato Jatobá", "sexo": "M", "anos": "1880 a 1950", "nivel": "certo",
             "historia": ["Renato comprou a fazenda em 1920."]},
        ]}, ensure_ascii=False), "utf-8")
        saida = self.pasta / "hom.ged"
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            gedcom.main(["exportar", str(dados), str(saida), "--sem-vivos"])
        self.assertIn("aviso:", buf.getvalue())
        self.assertIn("primeiro nome", buf.getvalue())

    def test_notas_referencia_e_quebra_conc_preservam_espacos(self):
        ged = """0 HEAD
0 @I1@ INDI
1 NAME Bento /Jatobá/
1 BIRT
2 DATE 1850
1 DEAT
2 DATE 1920
1 NOTE @N1@
1 SNOTE @N2@
0 @N1@ NOTE Primeira parte
1 CONC  com espaco preservado
1 CONT Segunda linha.
0 @N2@ SNOTE Nota compartilhada.
0 TRLR
"""
        arq = self.pasta / "notas.ged"
        arq.write_text(ged, "utf-8")
        arv = self.pasta / "arv_notas"
        gedcom.importar(arq, para_arvore=arv, raiz_id="@I1@", hoje=HOJE)
        hist = json.loads((arv / "pessoas.json").read_text("utf-8"))["pessoas"][0]["historia"]
        self.assertNotIn("@N1@", " ".join(hist))
        self.assertIn("Primeira parte com espaco preservado\nSegunda linha.", hist)
        self.assertIn("Nota compartilhada.", hist)

        # Exporta nota longa (>200 chars com espaços) e relê sem colar palavras
        texto_longo = " ".join(f"palavra{i}" for i in range(45))
        linhas = gedcom._ged_linhas(1, "NOTE", texto_longo)
        ged_rt = "0 HEAD\n0 @I1@ INDI\n1 NAME Bento /Jatobá/\n" + "\n".join(linhas) + "\n0 TRLR\n"
        indis, _, _ = gedcom.parse_gedcom(ged_rt)
        self.assertEqual(indis["@I1@"]["notas"][0], texto_longo)

    def test_importar_evento_vazio_nao_esconde_chr_buri_e_aft_nao_mata(self):
        ged = """0 HEAD
0 @I1@ INDI
1 NAME Batizado /Jatobá/
1 BIRT
2 PLAC São Paulo, Brasil
1 CHR
2 DATE 1850
0 @I2@ INDI
1 NAME Sepultado /Curió/
1 BIRT
2 DATE 1950
1 DEAT
1 BURI
2 DATE 1995
0 @I3@ INDI
1 NAME Depois /Ipê/
1 BIRT
2 DATE AFT 1900
0 @I4@ INDI
1 NAME Desde /Ipê/
1 BIRT
2 DATE FROM 1900
0 TRLR
"""
        arq = self.pasta / "eventos.ged"
        arq.write_text(ged, "utf-8")
        csv_out = self.pasta / "nomes.csv"
        arv_out = self.pasta / "arv_ev"
        gedcom.importar(arq, para_nomes=csv_out, para_arvore=arv_out, raiz_id="@I1@", hoje=HOJE)
        por_nome = {x["nome"]: x for x in nomes.ler(csv_out)}
        self.assertIn("Batizado Jatobá", por_nome)
        self.assertEqual(por_nome["Batizado Jatobá"]["nasceu"], "1850")
        # Não transfere o lugar de BIRT sem data para o fato de CHR (não inventa "É batizado em São Paulo")
        ficha_bat = json.loads((arv_out / "pessoas.json").read_text("utf-8"))["pessoas"][0]
        self.assertNotIn("São Paulo", " ".join(f["texto"] for f in ficha_bat["fatos"]))
        self.assertIn("Sepultado Curió", por_nome)
        self.assertEqual(por_nome["Sepultado Curió"]["morreu"], "1995")
        self.assertNotIn("Depois Ipê", por_nome)
        self.assertNotIn("Desde Ipê", por_nome)

        # Raiz inválida não grava nomes.csv pela metade
        csv_vazio = self.pasta / "nao_grava.csv"
        with self.assertRaises(ValueError):
            gedcom.importar(arq, para_nomes=csv_vazio, para_arvore=self.pasta / "arv_erro", raiz_id="@I999@", hoje=HOJE)
        self.assertFalse(csv_vazio.exists())

    def test_exportar_casamento_exige_sobrenome_batizado_nasceu_morreu_e_canonica_orfa(self):
        dados = self.pasta / "marias"
        dados.mkdir()
        (dados / "pessoas.json").write_text(json.dumps({"pessoas": [
            {"pos": 1, "nome": "Clara Sabiá", "vivo": True},
            {"pos": 2, "nome": "Pai Sabiá", "anos": "nasceu em 1850 e morreu em 1910", "nivel": "certo",
             "irmaos": [{"nome": "Batiz Sabiá", "sexo": "M", "anos": "batizado em 1890"}]},
            {"pos": 3, "nome": "Mãe Sabiá", "anos": "batizada em 1855", "morte": "Já morreu", "nivel": "certo"},
            {"pos": 4, "nome": "João Jatobá", "sexo": "M", "anos": "1825 a 1900", "nivel": "provado",
             "fatos": [
                 {"ano": 1870, "data": "01/02/1870", "texto": "Casa com Maria Imbuia."},
                 {"ano": 1885, "data": "05/06/1885", "texto": "Casa com Maria Jatobá."},
             ]},
            {"pos": 5, "nome": "Maria Imbuia", "sexo": "F", "anos": "1830 a 1880", "nivel": "provado"},
            {"pos": 6, "nome": "João Jatobá", "mesmo_que": 4, "nivel": "provado"},
            {"pos": 7, "nome": "Maria Jatobá", "sexo": "F", "anos": "1840 a 1910", "nivel": "provado"},
            # Canônica 12 está acima do ponteiro 6 (órfã), e pos 14 (pai de 7) aponta para 12: não pode gerar @I14@ ausente
            {"pos": 12, "nome": "Órfão Acima", "anos": "1790 a 1860", "nivel": "familia"},
            {"pos": 14, "nome": "Órfão Acima", "anos": "1790 a 1860", "mesmo_que": 12, "nivel": "familia"},
        ]}, ensure_ascii=False), "utf-8")
        saida = self.pasta / "marias.ged"
        gedcom.exportar(dados, saida, hoje=HOJE)
        txt = saida.read_text("utf-8")
        # Pai Sabiá: nasceu em 1850 e morreu em 1910 -> BIRT e DEAT
        bloco_pai = txt.split("0 @I2@ INDI")[1].split("\n0 @")[0]
        self.assertIn("1 BIRT\n2 DATE 1850", bloco_pai)
        self.assertIn("1 DEAT\n2 DATE 1910", bloco_pai)
        # Batizado/batizada em 'anos' -> CHR
        self.assertIn("Batiz /Sabiá/\n1 SEX M\n1 CHR\n2 DATE 1890", txt)
        bloco_mae = txt.split("0 @I3@ INDI")[1].split("\n0 @")[0]
        self.assertIn("1 CHR\n2 DATE 1855", bloco_mae)
        # Casamentos de duas Marias distintos pelo sobrenome
        fams = [b for b in txt.split("\n0 @F") if "1 HUSB @I4@" in b]
        fam_imbuia = next(b for b in fams if "1 WIFE @I5@" in b)
        fam_jatoba = next(b for b in fams if "1 WIFE @I7@" in b)
        self.assertIn("1 MARR\n2 DATE 1 FEB 1870", fam_imbuia)
        self.assertIn("1 MARR\n2 DATE 5 JUN 1885", fam_jatoba)
        # Toda referência @I...@ em FAM existe como INDI (inclusive @I14@)
        indis_definidos = set(re.findall(r"(?m)^0 (@I\w+@) INDI$", txt))
        refs_fam = set(re.findall(r"(?m)^1 (?:HUSB|WIFE|CHIL) (@I\w+@)$", txt))
        self.assertIn("@I14@", refs_fam)
        self.assertTrue(refs_fam.issubset(indis_definidos), refs_fam - indis_definidos)

        # Dois fatos de casamento ambíguos para a mesma esposa não gravam data errada
        dados_amb = self.pasta / "amb"
        dados_amb.mkdir()
        (dados_amb / "pessoas.json").write_text(json.dumps({"pessoas": [
            {"pos": 1, "nome": "Clara Sabiá", "vivo": True},
            {"pos": 2, "nome": "João Jatobá", "anos": "1825 a 1900", "nivel": "provado",
             "fatos": [
                 {"ano": 1870, "texto": "Casa com Maria Jatobá."},
                 {"ano": 1885, "texto": "Casa com Maria Jatobá."},
             ]},
            {"pos": 3, "nome": "Maria Jatobá", "anos": "1830 a 1905", "nivel": "provado"},
        ]}, ensure_ascii=False), "utf-8")
        gedcom.exportar(dados_amb, self.pasta / "amb.ged", hoje=HOJE)
        self.assertNotIn("1 MARR", (self.pasta / "amb.ged").read_text("utf-8"))

        # Pai falecido com casamento anterior + mãe viva: nunca atribui MARR à mãe viva (normal nem --sem-vivos)
        dados_viva = self.pasta / "mae_viva"
        dados_viva.mkdir()
        (dados_viva / "pessoas.json").write_text(json.dumps({"pessoas": [
            {"pos": 1, "nome": "Clara Sabiá", "vivo": True},
            {"pos": 2, "nome": "João Jatobá", "anos": "1920 a 1990", "nivel": "certo",
             "fatos": [{"ano": 1950, "data": "10/05/1950", "texto": "Casa com Rita Curió."}]},
            {"pos": 3, "nome": "Olívia Imbuia", "sexo": "F", "vivo": True},
        ]}, ensure_ascii=False), "utf-8")
        for sem in (False, True):
            out_v = self.pasta / f"mae_viva_{sem}.ged"
            gedcom.exportar(dados_viva, out_v, sem_vivos=sem, hoje=HOJE)
            self.assertNotIn("1 MARR", out_v.read_text("utf-8"))


GED_VIVOS = """0 HEAD
0 @I1@ INDI
1 NAME Clara /Sabiá/
1 SEX F
1 FAMC @F1@
0 @I2@ INDI
1 NAME Otávio /Sabiá/
1 SEX M
1 CHR
2 DATE 20 SEP 1868
1 BURI
2 DATE 3 MAR 1940
2 PLAC Vila do Ipê
1 NOTE Morava com a neta Marina Imbuia, nascida em 12/05/1985, na rua do Cedro 40.
1 NOTE Era ferreiro na Vila do Ipê.
1 NOTE Quem conta é a Marina.
1 NOTE O pai se chamava Bento Jatobá.
1 SOUR @S1@
1 SOUR @S2@
1 FAMS @F1@
0 @I3@ INDI
1 NAME Rita /Curió/
1 SEX F
1 DEAT Y
1 FAMS @F1@
0 @I4@ INDI
1 NAME Marina /Imbuia/
1 SEX F
1 BIRT
2 DATE 12 MAY 1985
0 @I5@ INDI
1 NAME Bento /Jatobá/ Neto
1 SEX M
1 BIRT
2 DATE 1990
0 @I6@ INDI
1 NAME Bento /Jatobá/
1 SEX M
1 DEAT
2 DATE 1901
0 @F1@ FAM
1 HUSB @I2@
1 WIFE @I3@
1 CHIL @I1@
0 @S1@ SOUR
1 TITL Certidão de nascimento de Marina Imbuia
0 @S2@ SOUR
1 TITL Livro de batismos
1 NOTE Achado por Bento Jatobá Neto.
0 TRLR
"""


class Privacidade(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.pasta = Path(self.tmp.name)

    def importa(self, ged, **kw):
        arq = self.pasta / "x.ged"
        arq.write_bytes(ged if isinstance(ged, bytes) else ged.encode("utf-8"))
        return gedcom.importar(arq, hoje=HOJE, **kw)

    def test_nota_que_cita_vivo_fora_da_linha_direta_nao_vaza(self):
        dados = self.pasta / "arvore" / "dados"
        r = self.importa(GED_VIVOS, para_arvore=dados, raiz_id="@I1@")
        self.assertEqual(r["textos_retirados"], 4)
        gravado = "".join(a.read_text("utf-8") for a in dados.glob("*.json"))
        gedcom.exportar(dados, self.pasta / "p.ged", sem_vivos=True, hoje=HOJE)
        publico = (self.pasta / "p.ged").read_text("utf-8")
        pagina = gedcom.monta.monta(dados, self.pasta, sem_vivos=True, hoje=HOJE)[0]
        for texto in (gravado, publico, pagina):
            for segredo in ("Marina", "12/05/1985", "rua do Cedro", "Jatobá Neto"):
                self.assertNotIn(segredo, texto)
            # o que não fala de gente viva continua
            self.assertIn("Era ferreiro", texto)
            self.assertIn("O pai se chamava Bento Jatobá", texto)

    def test_filho_sem_data_de_quem_morreu_ha_mais_de_110_anos(self):
        def filho_de(morte_do_pai, nascimento=""):
            return self.importa(
                "0 HEAD\n0 @I1@ INDI\n1 NAME Gaspar /Sabiá/\n1 DEAT\n2 DATE " + morte_do_pai + "\n1 FAMS @F1@\n"
                "0 @I2@ INDI\n1 NAME Rita /Sabiá/\n" + nascimento + "1 FAMC @F1@\n"
                "0 @F1@ FAM\n1 HUSB @I1@\n1 CHIL @I2@\n0 TRLR\n")["vivos"]
        self.assertEqual(filho_de("1868"), 0)
        self.assertEqual(filho_de("BEF 1915"), 0)
        # Filho póstumo de 1916 pode ter nascido em 1917: ainda não passou dos 110 em 2026
        self.assertEqual(filho_de("1916"), 1)
        # Sem teto na morte, ou com nascimento recente no arquivo: na dúvida, viva
        self.assertEqual(filho_de("AFT 1868"), 1)
        self.assertEqual(filho_de("1868", "1 BIRT\n2 DATE 1950\n"), 1)

    def test_batismo_e_enterro_nao_viram_nascimento_e_morte(self):
        dados = self.pasta / "arvore" / "dados"
        self.importa(GED_VIVOS, para_arvore=dados, raiz_id="@I1@")
        ficha = next(p for p in json.loads((dados / "pessoas.json").read_text("utf-8"))["pessoas"] if p["pos"] == 2)
        self.assertEqual(ficha["nasc"]["texto"], "batizado em 20/09/1868")
        self.assertEqual(ficha["morte"]["texto"], "foi sepultado em 03/03/1940, em Vila do Ipê")
        self.assertEqual(ficha["anos"], "batizado em 1868, morreu em 1940")
        gedcom.exportar(dados, self.pasta / "v.ged", hoje=HOJE)
        bloco = (self.pasta / "v.ged").read_text("utf-8").split("0 @I2@ INDI")[1].split("\n0 @")[0]
        self.assertIn("1 CHR\n2 DATE 20 SEP 1868", bloco)
        self.assertNotIn("1 BIRT", bloco)
        self.assertIn("1 DEAT Y\n1 BURI\n2 DATE 3 MAR 1940", bloco)

    def test_xaras_com_codigos_diferentes_sao_duas_linhas(self):
        ged = "0 HEAD\n" + "".join(f"0 @I{i}@ INDI\n1 NAME Maria /Jatobá/\n1 SEX F\n1 DEAT Y\n" for i in (1, 2)) + "0 TRLR\n"
        csv = self.pasta / "nomes.csv"
        self.importa(ged, para_nomes=csv)
        self.assertEqual([x["onde"] for x in nomes.ler(csv)], ["GEDCOM @I1@", "GEDCOM @I2@"])
        self.importa(ged, para_nomes=csv)  # de novo: não dobra
        self.assertEqual(len(nomes.ler(csv)), 2)

    def test_importar_de_novo_com_a_mae_nao_repete_o_filho(self):
        gente = "0 HEAD\n" + "".join(f"0 @I{i}@ INDI\n1 NAME {n}\n1 DEAT Y\n{liga}\n" for i, n, liga in ((1, "Simão /Jatobá/", "1 FAMS @F1@"), (2, "Rita /Curió/", "1 FAMS @F1@"), (3, "Tomé /Jatobá/", "1 FAMC @F1@")))
        csv = self.pasta / "nomes.csv"
        for mae in ("", "1 WIFE @I2@\n"):
            self.importa(f"{gente}0 @F1@ FAM\n1 HUSB @I1@\n{mae}1 CHIL @I3@\n0 TRLR\n", para_nomes=csv)
        self.assertEqual([x["pais"] for x in nomes.ler(csv) if x["nome"] == "Tomé Jatobá"], ["Simão Jatobá|Rita Curió"])

    def test_le_utf16(self):
        csv = self.pasta / "nomes.csv"
        self.importa("0 HEAD\n0 @I1@ INDI\n1 NAME Inácio /Curió/\n1 DEAT Y\n0 TRLR\n".encode("utf-16"), para_nomes=csv)
        self.assertEqual(nomes.ler(csv)[0]["nome"], "Inácio Curió")

    def test_importar_morte_com_limite_nao_gera_fato_morre(self):
        ged = """0 HEAD
0 @I1@ INDI
1 NAME Simão /Jatobá/
1 SEX M
1 DEAT
2 DATE BEF 1921
1 FAMC @F1@
0 @I2@ INDI
1 NAME Bento /Jatobá/
1 SEX M
1 BURI
2 DATE BET 1910 AND 1920
1 FAMC @F2@
1 FAMS @F1@
0 @I3@ INDI
1 NAME Rita /Curió/
1 SEX F
1 DEAT
2 DATE AFT 1915
1 FAMS @F1@
0 @I4@ INDI
1 NAME Gaspar /Jatobá/
1 SEX M
1 DEAT
2 DATE 1921
1 FAMS @F2@
0 @F1@ FAM
1 HUSB @I2@
1 WIFE @I3@
1 CHIL @I1@
0 @F2@ FAM
1 HUSB @I4@
1 CHIL @I2@
0 TRLR
"""
        dados = self.pasta / "arvore" / "dados"
        self.importa(ged, para_arvore=dados, raiz_id="@I1@")
        por_pos = {p["pos"]: p for p in json.loads((dados / "pessoas.json").read_text("utf-8"))["pessoas"]}
        self.assertEqual(por_pos[1]["morte"]["texto"], "antes de 1921")
        self.assertEqual(por_pos[1]["fatos"], [])
        self.assertEqual(por_pos[2]["morte"]["texto"], "foi sepultado entre 1910 e 1920")
        self.assertEqual(por_pos[2]["fatos"], [])
        self.assertEqual(por_pos[3]["morte"]["texto"], "depois de 1915")
        self.assertEqual(por_pos[3]["fatos"], [])
        self.assertEqual(por_pos[4]["morte"]["texto"], "1921")
        self.assertEqual([f["texto"] for f in por_pos[4]["fatos"]], ["Morre."])

    def test_importar_nascimento_com_limite_nao_gera_fato_nasce(self):
        def ficha(tag, data):
            ged = f"0 HEAD\n0 @I1@ INDI\n1 NAME Simão /Jatobá/\n1 SEX M\n1 {tag}\n2 DATE {data}\n1 DEAT\n2 DATE 1920\n0 TRLR\n"
            dados = self.pasta / "arvore" / "dados"
            self.importa(ged, para_arvore=dados, raiz_id="@I1@", substituir=True)
            p = json.loads((dados / "pessoas.json").read_text("utf-8"))["pessoas"][0]
            return p["nasc"]["texto"], [f["texto"] for f in p["fatos"]]
        self.assertEqual(ficha("BIRT", "BEF 1870"), ("antes de 1870", ["Morre."]))
        self.assertEqual(ficha("BIRT", "BET 1880 AND 1885"), ("entre 1880 e 1885", ["Morre."]))
        self.assertEqual(ficha("CHR", "AFT 1870"), ("batizado depois de 1870", ["Morre."]))
        self.assertEqual(ficha("BIRT", "1870"), ("1870", ["Nasce.", "Morre."]))
        self.assertEqual(ficha("BIRT", "ABT 1870"), ("por volta de 1870", ["Nasce.", "Morre."]))

    def test_casamento_com_limite_guarda_a_duvida_e_volta_igual(self):
        for data, duvida in (("BEF 1880", "antes de 1880"), ("AFT 12 MAY 1880", "depois de 12/05/1880"), ("BET 1870 AND 1880", "entre 1870 e 1880"), ("ABT 1880", "por volta de 1880"), ("1880", None), ("12 MAY 1880", "12/05/1880")):
            for lugar in ("", "Vila do Ipê"):
                with self.subTest(data=data, lugar=lugar):
                    plac = f"2 PLAC {lugar}\n" if lugar else ""
                    ged = (f"0 HEAD\n0 @I1@ INDI\n1 NAME Simão /Jatobá/\n1 SEX M\n1 DEAT\n2 DATE 1950\n1 FAMC @F1@\n0 @I2@ INDI\n1 NAME Bento /Jatobá/\n1 SEX M\n1 DEAT\n2 DATE 1910\n1 FAMS @F1@\n"
                           f"0 @I3@ INDI\n1 NAME Rita /Curió/\n1 SEX F\n1 DEAT\n2 DATE 1915\n1 FAMS @F1@\n0 @F1@ FAM\n1 HUSB @I2@\n1 WIFE @I3@\n1 CHIL @I1@\n1 MARR\n2 DATE {data}\n{plac}0 TRLR\n")
                    dados, volta = self.pasta / "arvore" / "dados", self.pasta / "volta.ged"
                    self.importa(ged, para_arvore=dados, raiz_id="@I1@", substituir=True)
                    bento = next(p for p in json.loads((dados / "pessoas.json").read_text("utf-8"))["pessoas"] if p["pos"] == 2)
                    casa = next(f for f in bento["fatos"] if f["texto"].startswith("Casa com"))
                    na_frase = f" {duvida}{',' if lugar else ''}" if duvida and " " in duvida else ""
                    self.assertEqual((casa["ano"], casa["data"], casa["texto"]), (1880, duvida, f"Casa com Rita Curió{na_frase}{' em ' + lugar if lugar else ''}."))
                    gedcom.exportar(dados, volta, hoje=HOJE)
                    self.assertIn(f"1 MARR\n2 DATE {data}\n", volta.read_text("utf-8"))

    FAMILIA_COM_LUGARES = """0 HEAD
0 @I1@ INDI
1 NAME Clara /Jatobá/
1 BIRT
2 DATE 1995
2 PLAC Curitiba, Paraná, Brasil
1 FAMC @F1@
0 @I2@ INDI
1 NAME Bento /Jatobá/
1 SEX M
1 BIRT
2 DATE ABT 1850
2 PLAC Juiz de Fora, Minas Gerais, Brasil
1 DEAT
2 DATE 1920
2 PLAC Campinas, SP
1 FAMS @F1@
0 @I3@ INDI
1 NAME Rita /Curió/
1 SEX F
1 BIRT
2 DATE 1860
2 PLAC Vicenza, Vêneto, Itália
1 DEAT
2 DATE 1930
2 PLAC Vila do Ipê
1 FAMS @F1@
0 @F1@ FAM
1 HUSB @I2@
1 WIFE @I3@
1 CHIL @I1@
1 MARR
2 DATE 1891
2 PLAC Campinas, São Paulo, Brazil
0 TRLR
"""

    def test_lugar_entra_na_arvore_e_volta_na_exportacao(self):
        dados, volta = self.pasta / "arvore" / "dados", self.pasta / "volta.ged"
        r = self.importa(self.FAMILIA_COM_LUGARES, para_arvore=dados, raiz_id="@I1@")
        texto = (dados / "lugares.json").read_text("utf-8")
        fichas = {x["slug"]: x for x in json.loads(texto)["lugares"]}
        _, bento, rita = json.loads((dados / "pessoas.json").read_text("utf-8"))["pessoas"]
        onde = lambda x: (fichas[x["lugar"]]["nome"], fichas[x["lugar"]]["regiao"], fichas[x["lugar"]]["lat"] is not None)
        self.assertEqual(onde(bento["nasc"]), ("Juiz de Fora", "Minas Gerais", True))
        self.assertEqual(onde(bento["morte"]), ("Campinas", "São Paulo", True))
        self.assertEqual(onde(rita["nasc"]), ("Vicenza, Vêneto", "Itália", False))
        self.assertEqual(onde(rita["morte"]), ("Vila do Ipê", "", False))
        # o fato leva o mesmo lugar, e "Campinas, SP" e "Campinas, São Paulo, Brazil" são uma ficha só
        self.assertEqual([f["lugar"] for f in bento["fatos"]], [bento["nasc"]["lugar"], bento["morte"]["lugar"], bento["morte"]["lugar"]])
        self.assertEqual(len(fichas), 4)
        self.assertEqual(len(r["lugares_novos"]), 4)
        self.assertNotIn("Curitiba", texto)  # Clara está viva
        avisos = "\n".join(gedcom.exportar(dados, volta, hoje=HOJE)["avisos"])
        self.assertIn("ficam fora do Mapa (2): Vicenza, Vêneto; Vila do Ipê", avisos)
        self.assertNotIn("lugar sem ficha", avisos)
        ged = volta.read_text("utf-8")
        for linhas in ("2 DATE ABT 1850\n2 PLAC Juiz de Fora, Minas Gerais\n", "2 DATE 1920\n2 PLAC Campinas, São Paulo\n", "2 DATE 1860\n2 PLAC Vicenza, Vêneto, Itália\n",
                       "2 DATE 1930\n2 PLAC Vila do Ipê\n", "1 MARR\n2 DATE 1891\n2 PLAC Campinas, São Paulo\n"):
            self.assertIn(linhas, ged)

    def test_ficha_do_lugar(self):
        for texto, espera in (
            ("Juiz de Fora, Minas Gerais, Brasil", ("Juiz de Fora", "Minas Gerais", True)),
            ("Juiz de Fora,,MG,Brazil", ("Juiz de Fora", "Minas Gerais", True)),
            ("Sarandira, Juiz de Fora, Minas Gerais, Brasil", ("Sarandira, Juiz de Fora", "Minas Gerais", True)),
            ("São Paulo, São Paulo, Brasil", ("São Paulo", "São Paulo", True)),
            ("Vila do Ipê, Bahia", ("Vila do Ipê", "Bahia", False)),  # não está na tabela
            # sem o estado não há posição: a tabela tem Ipê no Rio Grande do Sul e mais de um Cedro
            ("Vila do Ipê", ("Vila do Ipê", "", False)),
            ("Cedro, Brasil", ("Cedro", "Brasil", False)),
            ("São Paulo", ("São Paulo", "", False)),
            ("Lisboa, Portugal", ("Lisboa", "Portugal", False)),
            ("Paraná, Argentina", ("Paraná", "Argentina", False)),
            ("Rovigo, RO, Italia", ("Rovigo, RO", "Italia", False)),
            ("Paris, França", ("Paris", "França", False)),
            ("Franca", ("Franca", "", False)),
            # só o estado ou o país não diz a cidade
            *((x, None) for x in ("Bahia, Brasil", "Minas Gerais", "MG", "Brasil", "Brazil", "Itália", "?", ", ,", "")),
        ):
            with self.subTest(texto=texto):
                f = gedcom._ficha_do_lugar(texto)
                self.assertEqual(f and (f["nome"], f["regiao"], f["lat"] is not None and f["lon"] is not None), espera)
        self.assertIn("aproximado", gedcom._ficha_do_lugar("Fazenda do Curió, Juiz de Fora, MG")["nota"])

    def test_lugares_que_a_pessoa_ja_tinha_ficam_como_estao(self):
        dados = self.pasta / "arvore" / "dados"
        dados.mkdir(parents=True)
        minha = {"slug": "jf", "nome": "Juiz de Fora", "regiao": "MG", "lat": -21.5, "lon": -43.5, "nota": "a matriz"}
        (dados / "lugares.json").write_text(json.dumps({"lugares": [minha], "fonte": "caderno"}), "utf-8")
        self.importa(self.FAMILIA_COM_LUGARES, para_arvore=dados, raiz_id="@I1@")
        d = json.loads((dados / "lugares.json").read_text("utf-8"))
        self.assertEqual((d["lugares"][0], d["fonte"], len(d["lugares"])), (minha, "caderno", 4))
        self.assertEqual(json.loads((dados / "pessoas.json").read_text("utf-8"))["pessoas"][1]["nasc"]["lugar"], "jf")
        # de novo, com tudo já lá: nada repete
        r = self.importa(self.FAMILIA_COM_LUGARES, para_arvore=dados, raiz_id="@I1@", substituir=True)
        self.assertEqual((r["lugares_novos"], json.loads((dados / "lugares.json").read_text("utf-8"))), ([], d))

    def test_lugares_json_quebrado_para_antes_de_gravar(self):
        dados = self.pasta / "arvore" / "dados"
        dados.mkdir(parents=True)
        (dados / "lugares.json").write_text('{"lugares": [', "utf-8")
        with self.assertRaisesRegex(ValueError, "lugares.json"):
            self.importa(self.FAMILIA_COM_LUGARES, para_arvore=dados, para_nomes=self.pasta / "nomes.csv", raiz_id="@I1@")
        self.assertEqual([x.name for x in dados.iterdir()], ["lugares.json"])
        self.assertFalse((self.pasta / "nomes.csv").exists())


class TesteVerificarVivos(unittest.TestCase):
    """Árvore inventada: Bento Jatobá e Rita Curió já morreram; a filha deles, Serena Jatobá, está viva."""

    ORIGINAL = """0 HEAD
1 GEDC
2 VERS 5.5.1
1 CHAR UTF-8
0 @I1@ INDI
1 NAME Serena /Jatobá/
1 SEX F
1 BIRT
2 DATE 1990
1 FAMC @F1@
0 @I2@ INDI
1 NAME Bento /Jatobá/
1 SEX M
1 BIRT
2 DATE 1950
1 DEAT
2 DATE 2010
1 FAMS @F1@
0 @I3@ INDI
1 NAME Rita /Curió/
1 SEX F
1 BIRT
2 DATE 1955
1 DEAT
2 DATE 2015
1 FAMS @F1@
0 @F1@ FAM
1 HUSB @I2@
1 WIFE @I3@
1 CHIL @I1@
0 @S1@ SOUR
1 TITL Óbito de Bento Jatobá
0 TRLR
"""

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.pasta = Path(self.tmp.name)
        self.original = self.pasta / "original.ged"
        self.original.write_text(self.ORIGINAL, "utf-8")

    def tearDown(self):
        self.tmp.cleanup()

    def grava(self, texto):
        arq = self.pasta / "saida.ged"
        arq.write_text(texto, "utf-8")
        return arq

    def confere(self, texto):
        return gedcom.verificar(self.grava(texto), original=self.original, hoje=HOJE)

    def test_arquivo_limpo_passa(self):
        limpo = self.ORIGINAL.replace("1 NAME Serena /Jatobá/", "1 NAME Pessoa /viva/").replace("1 BIRT\n2 DATE 1990\n", "")
        r = self.confere(limpo)
        self.assertEqual(r["problemas"], [])
        self.assertEqual(r["vivos"], 1)

    def test_nome_em_nota_fonte_pagina_e_texto(self):
        sujo = self.ORIGINAL.replace("1 NAME Serena /Jatobá/", "1 NAME Pessoa /viva/").replace("1 BIRT\n2 DATE 1990\n", "")
        sujo = sujo.replace("1 DEAT\n2 DATE 2010\n", "1 DEAT\n2 DATE 2010\n1 NOTE A filha Serena guardou a certidão.\n2 CONT Ela mora longe.\n")
        sujo = sujo.replace("1 TITL Óbito de Bento Jatobá", "1 TITL Óbito de Bento Jatobá\n1 TEXT Cópia feita por serena jatoba\n2 PAGE caderno de Serena")
        r = self.confere(sujo)
        onde = {(p["registro"], p["tag"]) for p in r["problemas"]}
        self.assertIn(("@I2@ INDI", "NOTE"), onde)
        self.assertIn(("@S1@ SOUR", "TEXT"), onde)
        self.assertIn(("@S1@ SOUR", "PAGE"), onde)

    def test_nome_de_vivo_no_proprio_registro_e_dados_dele(self):
        r = self.confere(self.ORIGINAL)
        achados = [p["achado"] for p in r["problemas"] if p["registro"] == "@I1@ INDI"]
        self.assertIn("nome de quem está vivo no próprio registro", achados)
        self.assertIn("dado de quem está vivo", achados)

    def test_nome_de_falecido_parecido_nao_acusa(self):
        limpo = self.ORIGINAL.replace("1 NAME Serena /Jatobá/", "1 NAME Pessoa /viva/").replace("1 BIRT\n2 DATE 1990\n", "")
        limpo = limpo.replace("1 TITL Óbito de Bento Jatobá", "1 TITL Óbito de Bento Jatobá\n1 NOTE Rita Curió era a mulher dele.")
        self.assertEqual(self.confere(limpo)["problemas"], [])

    def test_ponteiro_quebrado(self):
        limpo = self.ORIGINAL.replace("1 NAME Serena /Jatobá/", "1 NAME Pessoa /viva/").replace("1 BIRT\n2 DATE 1990\n", "")
        limpo = limpo.replace("1 TITL Óbito de Bento Jatobá", "1 TITL Óbito de Bento Jatobá\n1 SOUR @S9@")
        r = self.confere(limpo)
        self.assertTrue(any("ponteiro" in p["achado"] for p in r["problemas"]))

    def test_pela_pasta_de_dados_do_exemplo(self):
        pub = self.pasta / "publica.ged"
        gedcom.exportar(EXEMPLO, pub, sem_vivos=True, hoje=HOJE)
        self.assertEqual(gedcom.verificar(pub, dados=EXEMPLO, hoje=HOJE)["problemas"], [])
        normal = self.pasta / "normal.ged"
        gedcom.exportar(EXEMPLO, normal, sem_vivos=False, hoje=HOJE)
        self.assertTrue(gedcom.verificar(normal, dados=EXEMPLO, hoje=HOJE)["problemas"])

    def test_linha_de_comando(self):
        pub = self.pasta / "publica.ged"
        gedcom.exportar(EXEMPLO, pub, sem_vivos=True, hoje=HOJE)
        saida = io.StringIO()
        with contextlib.redirect_stdout(saida):
            gedcom.main(["verificar", str(pub), "--dados", str(EXEMPLO)])
        self.assertIn("Nenhum resto", saida.getvalue())
        with self.assertRaises(SystemExit):
            with contextlib.redirect_stderr(io.StringIO()):
                gedcom.main(["verificar", str(pub)])


class Ver(unittest.TestCase):
    VER = """0 HEAD
0 @I1@ INDI
1 NAME Zelda /Ximbica/
1 BIRT
2 DATE 7 MAR 1987
2 PLAC Cedro
1 FAMC @F1@
0 @I2@ INDI
1 NAME Bento /Jathobá/
1 SEX M
1 BIRT
2 DATE 1901
1 DEAT
2 DATE 1970
1 FAMC @F2@
1 FAMS @F1@
0 @I3@ INDI
1 NAME Simão /Jatobá/
1 DEAT Y
1 FAMS @F2@
0 @F1@ FAM
1 HUSB @I2@
1 CHIL @I1@
0 @F2@ FAM
1 HUSB @I3@
1 CHIL @I2@
0 TRLR
"""

    def ver(self, *args):
        saida = io.StringIO()
        with tempfile.TemporaryDirectory() as t:
            ged = Path(t) / "familia.ged"
            ged.write_text(self.VER, "utf-8")
            with contextlib.redirect_stdout(saida):
                gedcom.main(["ver", str(ged), *args])
            self.assertEqual([x.name for x in Path(t).iterdir()], ["familia.ged"], "ver não grava nada")
        return saida.getvalue()

    def test_ver_resume_e_da_o_codigo_sem_a_data_de_gente_viva(self):
        s = self.ver()
        self.assertIn("Pessoas: 3. Podem estar vivas: 1. Famílias: 2. Fontes: 0.", s)
        self.assertIn("de 1901 a 1970", s)
        self.assertIn('--raiz "@I1@"', s)
        self.assertIn("@I1@  Zelda Ximbica (pode estar viva", s)
        for dado in ("1987", "Cedro"):
            self.assertNotIn(dado, s + self.ver("--nome", "Zelda"))
        self.assertNotIn("Pais", self.ver("--nome", "Zelda"))

    def test_nome_de_casada_vai_e_volta_com_o_tipo(self):
        with tempfile.TemporaryDirectory() as pasta:
            dados = Path(pasta) / "dados"
            dados.mkdir()
            gente = [{"pos": 1, "nome": "Otávio Jatobá", "sexo": "M", "anos": "1900 a 1960"}, {"pos": 3, "nome": "Rita Curió", "sexo": "F", "anos": "1870 a 1940", "outros_nomes": ["Rita Curió Jatobá (de casada, desde 1890)", "Ritta Curió"]}]
            (dados / "pessoas.json").write_text(json.dumps({"pessoas": gente}), "utf-8")
            texto = gedcom.exportar(dados, Path(pasta) / "a.ged", hoje=HOJE) and (Path(pasta) / "a.ged").read_text("utf-8")
        self.assertIn("1 NAME Rita Curió /Jatobá/\n2 TYPE married\n1 NAME Ritta /Curió/\n", texto)
        pessoas, _, _ = gedcom.parse_gedcom(texto)
        self.assertEqual(next(p for p in pessoas.values() if p["nome"] == "Rita Curió")["outros_nomes"], ["Rita Curió Jatobá (de casada)", "Ritta Curió"])

    def test_ver_acha_pelo_nome_com_outra_grafia(self):
        self.assertIn("@I2@  Bento Jathobá, 1901 a 1970. Pais: Simão Jatobá", self.ver("--nome", "Bento Jatobá"))
        self.assertIn("2 com esse nome", self.ver("--nome", "jatoba"))
        self.assertIn("Para ver: --max 2", self.ver("--nome", "jatoba", "--max", "1"))
        self.assertIn("Ninguém", self.ver("--nome", "Curió"))


if __name__ == "__main__":
    unittest.main()
