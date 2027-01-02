import contextlib
import io
import json
import re
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "ferramentas"))
import arquivos  # noqa: E402
import buscar_texto  # noqa: E402
import grafias  # noqa: E402
import nomes  # noqa: E402

DADOS = RAIZ / "exemplo" / "arvore" / "dados"


def roda(modulo, *args):
    saida, velho = io.StringIO(), sys.argv
    sys.argv = ["x", *map(str, args)]
    try:
        with contextlib.redirect_stdout(saida):
            modulo.main()
    except SystemExit as e:
        saida.write(str(e.code or ""))
    finally:
        sys.argv = velho
    return saida.getvalue()


class Base(unittest.TestCase):
    def setUp(self):
        self.pasta = tempfile.TemporaryDirectory()
        self.casa = Path(self.pasta.name) / "minha-familia"
        self.casa.mkdir()
        self.lista = self.casa / "nomes.csv"
        self.addCleanup(self.pasta.cleanup)

    def nomes(self, *args):
        return roda(nomes, *args, "--lista", self.lista)


class Lista(Base):
    def test_montar_nao_poe_vivo_nem_repete(self):
        self.nomes("montar", DADOS)
        antes = self.lista.read_text("utf-8-sig")
        for vivo in ("Marina", "Renato", "Lúcia"):
            self.assertNotIn(vivo, antes)
        self.assertIn("Olívia Embuia", antes)
        self.assertIn("Sílvia Andiroba", antes, "sobrinha falecida em irmaos[].filhos deve entrar")
        self.assertNotIn("Marcos Andiroba", antes, "sobrinho vivo em irmaos[].filhos não deve entrar")
        self.nomes("montar", DADOS)
        self.assertEqual(antes, self.lista.read_text("utf-8-sig"))

    def test_montar_le_arquivo_com_marca_de_utf8(self):
        dados = self.casa / "dados"
        dados.mkdir()
        (dados / "pessoas.json").write_text(json.dumps({"pessoas": [
            {"pos": 1, "nome": "Clara Sabiá", "vivo": True},
            {"pos": 4, "nome": "Bento Jatobá", "anos": "1700 a 1760", "nivel": "provado", "nasc": {"ano": 1700, "lugar": "ipe"}},
        ]}, ensure_ascii=False), "utf-8-sig")  # o PowerShell 5.1 e o Bloco de Notas gravam assim
        (dados / "lugares.json").write_text(json.dumps({"lugares": [{"slug": "ipe", "nome": "Vila do Ipê"}]}, ensure_ascii=False), "utf-8-sig")
        self.nomes("montar", dados)
        achados = {x["nome"]: x["lugares"] for x in nomes.ler(self.lista)}
        self.assertEqual(achados, {"Bento Jatobá": "Vila do Ipê"})

    def test_excel_virgula_cp1252_e_formula_em_nomes(self):
        self.nomes("anotar", "Bento Jatobá", "--quem", "=nota")
        cru = self.lista.read_text("utf-8-sig")
        self.assertIn("; =nota;", cru)
        virg = cru.replace(";", ",")
        self.lista.write_bytes(virg.encode("cp1252"))
        self.assertEqual(nomes.ler(self.lista)[0]["nome"], "Bento Jatobá")

    def test_sobrenome_de_casada_ignora_sufixo_filho(self):
        self.nomes("anotar", "Rita Curió", "--sexo", "F", "--conjuge", "Bento Jatobá Filho")
        p = nomes.Pessoa(nomes.ler(self.lista)[0])
        self.assertIn(["rita", "jatoba"], p.formas)
        self.assertNotIn(["rita", "filho"], p.formas)

    def test_montar_poe_a_mae_descoberta_depois_sem_repetir_a_pessoa(self):
        dados = self.casa / "dados"
        dados.mkdir()
        bento = {"pos": 8, "nome": "Bento Jatobá", "sexo": "M", "anos": "1850 a 1910", "irmaos": [{"nome": "Tomé Jatobá", "sexo": "M", "anos": "1853 a 1920"}]}
        pai, mae = {"pos": 16, "nome": "Simão Jatobá", "sexo": "M", "anos": "1820 a 1890"}, {"pos": 17, "nome": "Rita Curió", "sexo": "F", "anos": "1828 a 1899"}
        for gente in ([bento, pai], [bento, pai, mae], [bento, pai, mae]):
            (dados / "pessoas.json").write_text(json.dumps({"pessoas": gente}, ensure_ascii=False), "utf-8")
            self.nomes("montar", dados)
        filhos = [(x["nome"], x["pais"]) for x in nomes.ler(self.lista) if "Jatobá" in x["nome"] and x["pais"]]
        self.assertEqual(filhos, [("Bento Jatobá", "Simão Jatobá|Rita Curió"), ("Tomé Jatobá", "Simão Jatobá|Rita Curió")])
        self.assertNotIn("mais de uma", self.nomes("anotar", "Tomé Jatobá", "--forma", "Thomé Jatobá"))

    def test_os_pais_dizem_se_e_a_mesma_pessoa(self):
        linha = nomes.linha
        for a, b, quer, fica in (("Simão Jatobá", "Simão Jatobá|Rita Curió", True, "Simão Jatobá|Rita Curió"), ("Simão Jatobá|Rita Curió", "Rita Curió", True, "Simão Jatobá|Rita Curió"),
                                 ("Rita Curió|Simão Jatobá", "Simão Jatobá|Rita Curió", True, "Rita Curió|Simão Jatobá"), ("", "Simão Jatobá", True, "Simão Jatobá"),
                                 ("Simão Jatobá|Rita Curió", "Simão Jatobá|Clara Ipê", False, "Simão Jatobá|Rita Curió"), ("Simão Jatobá", "Tomé Imbuia", False, "Simão Jatobá")):
            with self.subTest(a=a, b=b):
                velha, nova = linha("Bento Jatobá", pais=a), linha("Bento Jatobá", pais=b)
                self.assertEqual(nomes.mesma(velha, nova), quer)
                nomes.completar(velha, nova)
                self.assertEqual(velha["pais"], fica)

    def test_montar_guarda_o_que_a_pessoa_escreveu(self):
        self.nomes("montar", DADOS)
        self.nomes("anotar", "Firmina Bem-te-vi", "--forma", "Firmina Bentevy")
        self.nomes("anotar", "Tomé Imbuia", "--tipo", "ligado", "--quem", "testemunha em 1871")
        self.nomes("montar", DADOS)
        depois = self.lista.read_text("utf-8-sig")
        self.assertIn("Firmina Bentevy", depois)
        self.assertIn("testemunha em 1871", depois)

    def test_completar_nascimento_com_obito_ja_anotado(self):
        self.nomes("anotar", "Rita Curió", "--morreu", "2010")
        self.nomes("anotar", "Rita Curió", "--nasceu", "1930")
        pessoa, = nomes.ler(self.lista)
        self.assertEqual((pessoa["nasceu"], pessoa["morreu"]), ("1930", "2010"))

    def test_obito_nao_vale_para_homonimo_ou_nascimento_posterior(self):
        self.nomes("anotar", "Rita Curió", "--morreu", "2010")
        antes = self.lista.read_bytes()
        self.assertIn("não entra", self.nomes("anotar", "Rita Curió", "--novo", "--nasceu", "1930"))
        self.assertIn("não entra", self.nomes("anotar", "Rita Curió", "--nasceu", "2012"))
        self.assertEqual(self.lista.read_bytes(), antes)

    def test_vivo_nao_entra_por_anotar(self):
        self.assertIn("não entra", self.nomes("anotar", "Bento Curió", "--nasceu", str(nomes.HOJE - 40)))
        self.assertFalse(self.lista.exists())

    def test_vivo_nao_entra_por_anotar_com_data_em_duvida(self):
        recente = nomes.HOJE - 40
        for nasceu in (f"entre 1900 e {recente}", f"1900 ou {recente}", f"c{recente}", f"depois de {recente}"):
            self.assertIn("não entra", self.nomes("anotar", "Bento Curió", "--nasceu", nasceu), nasceu)
        self.assertFalse(self.lista.exists())
        self.assertIn("Entrou", self.nomes("anotar", "Rita Curió", "--nasceu", "entre 1880 e 1890"))
        self.assertIn("Entrou", self.nomes("anotar", "Simão Jatobá", "--nasceu", "c1870"))
        self.assertIn("Entrou", self.nomes("anotar", "Olívia Imbuia", "--nasceu", f"entre 1900 e {recente}", "--morreu", "c1990"))

    def test_c_antes_do_ano_e_mais_ou_menos(self):
        for texto, ano in (("c1870", 1870), ("C1870", 1870), ("c. 1870", 1870), ("1870", 1870), ("12/05/1870", 1870), ("entre c1870 e 1880", 1870), ("sem-ano", None), ("c18701", None), ("abc1870", None), ("", None)):
            self.assertEqual(nomes.ano_de(texto), ano, texto)
        bento = nomes.Pessoa(nomes.linha("Bento Jatobá", nasceu="c1880", morreu="c1930"))
        self.assertFalse(bento.no_ano(1790)[0])
        self.assertIn("já tinha morrido em 1940", bento.no_ano(1940)[1])

    def test_pai_e_filho_com_o_mesmo_nome(self):
        self.nomes("anotar", "Bento Jatobá", "--nasceu", "1840")
        self.nomes("anotar", "Bento Jatobá", "--nasceu", "1870", "--novo")
        self.assertEqual(len(nomes.ler(self.lista)), 2)
        self.assertIn("mais de uma", self.nomes("anotar", "Bento Jatobá", "--forma", "Bento Jatubá"))

    def test_avisa_datas_diferentes_sem_substituir(self):
        self.nomes("anotar", "Bento Jatobá", "--nasceu", "1810", "--morreu", "1880")
        aviso = self.nomes("anotar", "Bento Jatobá", "--nasceu", "1811", "--morreu", "1881")
        for valor in ("1810", "1811", "1880", "1881"):
            self.assertIn(valor, aviso)
        self.assertNotIn("Nada novo", aviso)
        pessoa, = nomes.ler(self.lista)
        self.assertEqual((pessoa["nasceu"], pessoa["morreu"]), ("1810", "1880"))
        self.assertIn("Nada novo", self.nomes("anotar", "Bento Jatobá", "--morreu", "1880"))

    def test_avisa_data_mesmo_ao_completar_outro_campo(self):
        self.nomes("anotar", "Rita Curió", "--morreu", "1870")
        aviso = self.nomes("anotar", "Rita Curió", "--morreu", "1871", "--lugar", "Vila Ipê")
        self.assertIn("1871", aviso)
        pessoa, = nomes.ler(self.lista)
        self.assertEqual((pessoa["morreu"], pessoa["lugares"]), ("1870", "Vila Ipê"))

    def test_anotar_concorrente_nao_perde_nomes(self):
        script = RAIZ / "ferramentas" / "nomes.py"
        procs = [
            subprocess.Popen(
                [sys.executable, str(script), "anotar", f"Pessoa{i} Jatobá", "--nasceu", "1850", "--lista", str(self.lista)],
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True,
            )
            for i in range(8)
        ]
        for p in procs:
            _, err = p.communicate(timeout=20)
            self.assertEqual(p.returncode, 0, err)
        gravados = {x["nome"] for x in nomes.ler(self.lista)}
        self.assertEqual(len(gravados), 8)

    def test_sobrinho_antigo_sem_data_entra_e_mesmo_que_invalido_nao_some(self):
        dados = self.casa / "dados"
        dados.mkdir()
        (dados / "pessoas.json").write_text(json.dumps({"pessoas": [
            {"pos": 1, "nome": "Clara Sabiá", "vivo": True},
            {"pos": 4, "nome": "Avô Jequitibá", "anos": "1900 a 1970", "nivel": "certo",
             "irmaos": [{"nome": "Tio Recente", "anos": "1905 a 1980", "filhos": [{"nome": "Primo Sem Data"}]}]},
            {"pos": 16, "nome": "Bento Jatobá", "anos": "1700 a 1760", "nivel": "provado",
             "irmaos": [{"nome": "Tio Antigo", "filhos": [{"nome": "Sobrinho Antigo"}]}]},
            {"pos": 17, "nome": "Rita Curió", "anos": "1705 a 1770", "nivel": "provado", "mesmo_que": 999},
        ]}, ensure_ascii=False), "utf-8")
        self.nomes("montar", dados)
        presentes = {x["nome"] for x in nomes.ler(self.lista)}
        self.assertIn("Sobrinho Antigo", presentes)
        self.assertNotIn("Primo Sem Data", presentes)
        self.assertIn("Rita Curió", presentes)

    def test_da_arvore_protege_vivo_por_implexo_e_nao_descarta_ciclo(self):
        dados = self.casa / "dados_imp"
        dados.mkdir()
        (dados / "familia.json").write_text(json.dumps({"fora": [7]}), "utf-8")
        (dados / "pessoas.json").write_text(json.dumps({"pessoas": [
            {"pos": 1, "nome": "Clara Sabiá", "vivo": True},
            {"pos": 5, "nome": "Vanda Ipê", "mesmo_que": 10},
            {"pos": 6, "nome": "Jurema Sabiá", "vivo": True, "mesmo_que": 9},
            {"pos": 7, "nome": "Leda Aroeira", "vivo": True},
            {"pos": 9, "nome": "Jurema Sabiá"},
            {"pos": 10, "nome": "Vanda Ipê"},
            {"pos": 12, "nome": "Leda Aroeira", "mesmo_que": 7},
            {"pos": 16, "nome": "Ciclo Um Jatobá", "anos": "1800 a 1870", "mesmo_que": 18},
            {"pos": 18, "nome": "Ciclo Dois Curió", "anos": "1805 a 1875", "mesmo_que": 16},
        ]}, ensure_ascii=False), "utf-8")
        self.nomes("montar", dados)
        presentes = {x["nome"] for x in nomes.ler(self.lista)}
        for vivo in ("Clara Sabiá", "Jurema Sabiá", "Vanda Ipê", "Leda Aroeira"):
            self.assertNotIn(vivo, presentes)
        self.assertIn("Ciclo Um Jatobá", presentes)
        self.assertIn("Ciclo Dois Curió", presentes)

    def test_da_arvore_protege_vivo_que_aponta_nos_dois_sentidos(self):
        dados = self.casa / "dados_volta"
        dados.mkdir()
        (dados / "pessoas.json").write_text(json.dumps({"pessoas": [
            {"pos": 1, "nome": "Clara Sabiá", "vivo": True},
            {"pos": 4, "nome": "Bento Jatobá", "sexo": "M", "anos": "1900 a 1970", "pares": [{"nome": "Dora Imbuia", "anos": "nasceu em 1950"}]},
            {"pos": 5, "nome": "Vanda Ipê", "vivo": True, "mesmo_que": 9},
            {"pos": 9, "nome": "Vanda Ipê", "anos": "1890 a 1960", "mesmo_que": 5},
        ]}, ensure_ascii=False), "utf-8")
        self.nomes("montar", dados)
        texto = self.lista.read_text("utf-8")
        self.assertIn("Bento Jatobá", texto)
        self.assertNotIn("Vanda Ipê", texto)
        self.assertNotIn("Dora Imbuia", texto)  # nasceu em 1950 e ninguém disse que morreu

    def test_da_arvore_le_data_escrita_como_texto_ou_como_ano(self):
        dados = self.casa / "dados_texto"
        dados.mkdir()
        (dados / "pessoas.json").write_text(json.dumps({"pessoas": [
            {"pos": 1, "nome": "Clara Sabiá", "vivo": True},
            {"pos": 4, "nome": "Bento Jatobá", "sexo": "M", "nasc": "12/05/1850", "morte": "Já morreu", "irmaos": [
                {"nome": "Tomé Jatobá", "nasc": 1855, "morte": "1901"},
                {"nome": "Olívia Jatobá", "nasc": "entre 1900 e 1950"},
                {"nome": "Nadir Jatobá", "morte": {"texto": "não se sabe se já morreu"}},
            ]},
        ]}, ensure_ascii=False), "utf-8")
        self.nomes("montar", dados)
        lista = {x["nome"]: (x["nasceu"], x["morreu"]) for x in nomes.ler(self.lista)}
        self.assertEqual(lista, {"Bento Jatobá": ("1850", ""), "Tomé Jatobá": ("1855", "1901")})  # as outras duas podem estar vivas

    def test_da_arvore_protege_parente_que_pode_ter_nascido_ha_pouco(self):
        dados = self.casa / "dados_faixa"
        dados.mkdir()
        (dados / "pessoas.json").write_text(json.dumps({"pessoas": [
            {"pos": 1, "nome": "Clara Sabiá", "vivo": True},
            {"pos": 2, "nome": "Renato Jatobá", "sexo": "M", "anos": "1920 a 2001", "irmaos": [
                {"nome": "Olívia Jatobá", "anos": "nasceu entre 1900 e 1950"},
                {"nome": "Nadir Jatobá", "nasc": {"ano": 1900, "texto": "depois de 1900"}},
                {"nome": "Gaspar Jatobá", "anos": "nasceu entre 1880 e 1890"},
            ]},
        ]}, ensure_ascii=False), "utf-8")
        self.nomes("montar", dados)
        presentes = {x["nome"] for x in nomes.ler(self.lista)}
        self.assertEqual({"Renato Jatobá", "Gaspar Jatobá"} & presentes, {"Renato Jatobá", "Gaspar Jatobá"})
        self.assertFalse({"Olívia Jatobá", "Nadir Jatobá"} & presentes)

    def test_anos_do_resumo(self):
        for texto, esperado in {
            "1901 a 1980": (1901, 1980), "cerca de 1901 a 1980": (1901, 1980), "nasceu em 1901": (1901, None),
            "morreu em 1950": (None, 1950), "batizado em 1890": (1890, None), "citado em 1900": (None, None),
            "1901, morreu bebê": (1901, 1901), "nasceu em 1850, casou em 1875": (1850, None),
            "citada de 1860 a 1870": (None, None), "batizada em 1868, morreu em 1940": (1868, 1940), "": (None, None),
            "nasceu em Morretes em 1950": (1950, None), "nasceu em 1950 no Morro do Chapéu": (1950, None),
            "nasceu em Morrinhos em 1890, morreu em 1940": (1890, 1940),
        }.items():
            self.assertEqual(nomes.anos_do_resumo(texto), esperado, texto)

    def pares(self, *linhas):
        return [(a["nome"], b["nome"], c) for a, b, c in nomes.repetidas([nomes.linha(n, **x) for n, x in linhas])]

    def test_repetidos_acha_outra_grafia_e_diz_o_que_combina(self):
        r = self.pares(("Manoel Jathobá", {"nasceu": "1880", "pais": "Simão Jatobá|Ana Ipê"}), ("Manuel Jatobá", {"nasceu": "c1882", "pais": "Simam Jatobá"}), ("Rita Curió", {"nasceu": "1880"}))
        self.assertEqual(r, [("Manoel Jathobá", "Manuel Jatobá", ["nascimento", "pais"])])

    def test_repetidos_separa_quem_nao_pode_ser(self):
        bento = ("Bento Jatobá", {"nasceu": "1880", "pais": "Simão Jatobá", "sexo": "M"})
        for outro in ({"nasceu": "1910"}, {"nasceu": "1881", "pais": "Tomé Curió"}, {"nasceu": "1880", "tipo": "não é"}, {"nasceu": "1880", "sexo": "F"}):
            self.assertEqual(self.pares(bento, ("Bento Jatobá", outro)), [], outro)
        self.assertEqual(self.pares(("Bento Jatobá", {"nasceu": "1880", "onde": "posição 4"}), ("Bento Jatobá", {"nasceu": "1881", "onde": "posição 12"})), [])
        self.assertEqual(self.pares(("Maria da Silva", {}), ("Maria Silva", {})), [], "nome que meio Brasil tem, sem data")
        self.assertEqual(self.pares(("Bento Jatobá", {}), ("Bento Jathobá", {})), [("Bento Jatobá", "Bento Jathobá", [])])

    def test_repetidos_nao_mostra_quem_pode_estar_vivo(self):
        self.assertEqual(self.pares(("Bento Jatobá", {"nasceu": "1990"}), ("Bento Jathobá", {"nasceu": "1990"})), [])

    def test_repetidos_na_linha_de_comando(self):
        nomes.gravar([nomes.linha("Bento Jatobá", nasceu="1880"), nomes.linha("Bento Jathobá", nasceu="1881"), nomes.linha("Rita Curió")], self.lista)
        antes = self.lista.read_bytes()
        s = self.nomes("repetidos")
        self.assertIn("PODEM SER A MESMA PESSOA: 1", s)
        self.assertIn("combina: nascimento", s)
        self.assertEqual(self.lista.read_bytes(), antes, "só mostra, não muda a lista")


class AnoDoPapel(unittest.TestCase):
    def no_ano(self, ano, **datas):
        return nomes.Pessoa(nomes.linha("Bento Jatobá", **datas)).no_ano(ano)

    def test_nascimento_com_limite(self):
        self.assertEqual(self.no_ano(1870, nasceu="antes de 1880"), (True, ""))
        for nasceu in ("1880", "12/05/1880", "depois de 1880", "entre 1880 e 1890", "cerca de 1880"):
            self.assertFalse(self.no_ano(1870, nasceu=nasceu)[0], nasceu)

    def test_morte_com_limite(self):
        for morreu in ("depois de 1900", "após 1900", "entre 1900 e 1910", "1900 ou 1910", "década de 1900"):
            self.assertEqual(self.no_ano(1908, morreu=morreu), (True, ""), morreu)
        for morreu in ("1900", "antes de 1900", "entre 1900 e 1910", "1900 ou 1910", "década de 1900"):
            self.assertIn("já tinha morrido em 1915", self.no_ano(1915, morreu=morreu)[1], morreu)


class Letras(unittest.TestCase):
    def test_letra_que_nao_e_acento_nao_parte_a_palavra(self):
        for escrito, chave in (("Bento Weiß", ["bento", "weiss"]), ("Łucja Jatobał", ["lucja", "jatobal"]), ("Stanisław Curió", ["stanislaw", "curio"]), ("Søren Ipê", ["soren", "ipe"]), ("Bento Weiſs", ["bento", "weiss"])):
            self.assertEqual(nomes.palavras(escrito), chave, escrito)

    def test_toda_letra_da_tabela_vira_letra_simples(self):
        for letra in map(chr, nomes.LETRAS):
            self.assertRegex(nomes.sem_acento(letra), r"^[A-Za-z]{1,2}$", letra)

    def test_busca_em_livro_acha_as_duas_escritas(self):
        for busca, livro in (("Weiss", "Bento Weiß, colono"), ("Weiß", "Bento Weiss, colono"), ("Lucja", "Łucja Jatobá"), ("Søren", "Soren Curió")):
            texto = buscar_texto.limpar(livro)
            self.assertRegex(texto, nomes.expressao(busca), busca)

    def test_letra_com_acento_em_cima_tambem_vale(self):
        for escrito in ("H\u01ffst", "Ho\u0338\u0301st", "H\u00f8\u0301st"):  # a mesma letra, escrita de três jeitos no arquivo
            self.assertEqual(nomes.palavras(escrito), ["host"], ascii(escrito))
            self.assertEqual(buscar_texto.limpar(escrito), "host", ascii(escrito))
            self.assertEqual(grafias.limpo(escrito), "host", ascii(escrito))

    def test_expressao_regular_le_a_letra_como_esta_no_livro(self):
        for busca, texto, acha in ((r"\bWei[ßs]\b", "Bento Weiß", True), (r"\bWei\u00df\b", "Bento Weiß", True), (r"\bWei[^ß]+\b", "Bento Weiß", False), (r"(?<=Wei[ß])mann", "Bento Weißmann", True), (r"\b[æ-ø]gir\b", "Bento Ægir", True), (r"\bWei(ß|ss)\b", "Bento Weiss", True), (r"\bJatob[áã]\b", "Bento Jatobá", True)):
            achados = buscar_texto.procurar(texto, {busca: re.compile(buscar_texto.limpar_regex(busca), re.I)}, regex=[busca])
            self.assertEqual(bool(achados[busca]), acha, (busca, texto))

    def test_sobrenome_de_duas_palavras_junto_ou_separado(self):
        for junto, escritos in (
            ("vilasboas", ("Villas Boas", "Vilas-Boas", "Villasboas", "VILLAS BOAS", "Villas\nBôas")), ("casanova", ("Casa Nova", "Casanova", "Caza Nova")),
            ("castelobranco", ("Castello Branco", "Castellobranco")), ("montenegro", ("Monte Negro", "Montenegro")), ("cortereal", ("Côrte Real", "Corte-Real")),
            ("bonfim", ("Bom Fim", "Bomfim")), ("dorta", ("d'Orta", "D'Orta", "Dorta")), ("dutra", ("d'Utra", "Dutra")), ("dantas", ("d'Antas", "Dantas")),
        ):
            for escrito in escritos:
                (_, sobrenome) = nomes.palavras("Bento " + escrito)
                self.assertTrue(nomes.Leitor({sobrenome}).formas(junto), escrito)
        for outro in ("mora na casa nova", "teve boa morte"):  # sem maiúscula não é sobrenome
            self.assertEqual(nomes.sem_acento(outro), outro)

    def test_mesmo_termo_como_nome_e_como_expressao(self):
        with tempfile.TemporaryDirectory() as pasta:
            livro = Path(pasta) / "livro.txt"
            livro.write_text("Bento Weiß, colono", "utf-8")
            r = subprocess.run([sys.executable, str(RAIZ / "ferramentas" / "buscar_texto.py"), str(livro), "Weiss", "--regex", "Weiss", "--regex", "Wei[ß]"], capture_output=True, text=True, encoding="utf-8")
        self.assertEqual(r.returncode, 0, r.stderr)
        for linha in ("  Weiss: 1", "  Weiss (expressão): 0", "  Wei[ß]: 1"):
            self.assertIn(linha, r.stdout.splitlines())

    def test_a_expressao_do_grafias_acha_as_duas_escritas(self):
        for nome, livros in (("Weiß", ("Weiß", "Weiss", "Veiß")), ("Łucja", ("Łucja", "Lucja")), ("Søren", ("Søren", "Soren")), ("Ægir", ("Ægir", "Aegir"))):
            for livro in livros:
                for trocar in (True, False):
                    self.assertRegex(buscar_texto.limpar(livro, trocar), f"^{grafias.expressao(nome)}$", (nome, livro, trocar))

    def test_curinga_guarda_tambem_a_letra_do_livro(self):
        self.assertIn("łuc?a", grafias.curingas("Łucja"))
        self.assertIn("luc?a", grafias.curingas("Łucja"))
        self.assertEqual(len(grafias.curingas("Menezes")), len(set(grafias.curingas("Menezes"))))

    def test_o_que_ja_funcionava_continua(self):
        for escrito, chave in (("Rita Müller", ["rita", "muller"]), ("Tomé Jatobá", ["tome", "jatoba"]), ("Simão d'Ipê", ["simao", "ipe"])):
            self.assertEqual(nomes.palavras(escrito), chave, escrito)


class LivroGrande(unittest.TestCase):
    """Com muitas palavras, o Leitor só compara as que começam com uma letra possível: nenhuma grafia pode se perder."""

    def test_a_primeira_letra_cobre_toda_grafia(self):
        todos = {p for g in nomes.PRENOMES for p in g if p.isalpha()} | nomes.COMUNS | {"elena", "helena", "hyacintha", "queiroz", "zuniga", "wanderley", "yates"}
        for nome in sorted(todos):
            fora = {v for v in nomes.variantes(nome, duas=True) if v[0] not in nomes.iniciais(nome)}
            self.assertEqual(fora, set(), nome)

    def test_grafia_que_troca_a_primeira_letra(self):
        leitor = nomes.Leitor({"elena", "helena", "pharia", "faria", "guerino", "xaria", "xequitiba"} | {f"termo{i}" for i in range(300)})
        for nome, grafia in (("elena", "helena"), ("helena", "elena"), ("faria", "pharia"), ("querino", "guerino")):
            self.assertEqual(leitor.formas(nome).get(grafia), 1, nome)
        self.assertNotIn("xaria", leitor.formas("faria"))
        self.assertEqual(leitor.formas("jequitiba"), {"xequitiba": 2}, "letra trocada no começo continua sendo pista")


class Aparece(Base):
    def setUp(self):
        super().setUp()
        self.nomes("montar", DADOS)

    def partes(self, texto, *args, nome="papel.txt"):
        p = self.casa / nome
        p.write_text(texto, "utf-8")
        saida, partes, atual = self.nomes("texto", p, *args), {}, ""
        for linha in saida.split("\n"):
            if linha[:1].isupper():
                atual = linha.split(",")[0].split(" (")[0]
            partes[atual] = partes.get(atual, "") + linha + "\n"
        return partes

    def test_avisa_quem_nao_foi_procurado(self):
        p = self.partes("recebi em matrimonio a Gaspar Jatubá e Carolina de tal, filha de Thomé Cambuci. Testemunhas M.el\nJiquitibá, casado, e o Alferes Raul Jatobá.", "--procurava", "Gaspar Jatobá", nome="1901_casamento_x.txt")
        self.assertIn("Gaspar Jatobá", p["QUEM VOCÊ PROCURAVA"])
        self.assertIn("Manuel Jequitibá", p["APARECEU SEM VOCÊ PROCURAR"])
        self.assertIn("Carolina Cambuci", p["APARECEU SEM VOCÊ PROCURAR"])
        self.assertIn("Thome Cambuci", p["SOBRENOME DA FAMÍLIA"])
        self.assertIn("Raul Jatobá", p["JÁ VISTO"])
        self.assertNotIn("Raul Jatobá", p["APARECEU SEM VOCÊ PROCURAR"])

    def test_filho_de_nao_vira_nome(self):
        p = self.partes("Gaspar, filho de Bento Aroeira, e Manuel, morador com Simão Jatobá.")
        self.assertNotIn("Gaspar Jatobá,", p.get("QUEM DA LISTA APARECE", ""))
        self.assertNotIn("Manuel Jequitibá,", p.get("QUEM DA LISTA APARECE", ""))

    def test_nome_de_casada_e_indice_invertido(self):
        self.assertIn("Firmina Bem-te-vi", self.partes("faleceu Firmina Jequitibá, viuva")["QUEM DA LISTA APARECE"])
        self.assertIn("Benedita Jatobá", self.partes("Jatobá, Benedicta, 1920")["QUEM DA LISTA APARECE"])

    def test_sobrenome_abreviado(self):
        gente = {"Simão Magalhães": "Mag.es", "Ana Nogueira": "Nogr.ª", "Gaspar Medeiros": "Med.os",
                 "Clara Vasconcelos": "Vasc.los", "Bento Carvalho": "Carv.º", "Tomé Guimarães": "Guim.es"}
        for nome, papel in gente.items():
            primeiro = nome.split()[0]
            pessoa = nomes.Pessoa(nomes.linha(nome))
            achados, _ = nomes.procurar([(1, f"Testemunhas {primeiro} de {papel} e outros.")], [pessoa])
            self.assertEqual([a["escrito"] for a in achados[id(pessoa)]], [nomes.sem_acento(f"{primeiro} de {papel}")], nome)
        # letra que não existe no nome, fim diferente ou começo curto demais: não é
        for papel in ("Nogt.ª", "Nogr.º", "No.ª"):
            self.assertFalse(nomes.abrevia(nomes.limpo(papel), "nogueira"), papel)

    def test_abreviacao_em_minuscula_nao_e_sobrenome(self):
        for nome, texto in (("Rita Moraes", "Madrinha Rita Curió mor.es nesta villa."), ("Bento Natal", "Bento Jatobá nat.al do Cedro."),
                            ("Bento Moraes", "Gaspar e Rita mor.es, Bento Jatobá e outros.")):
            pessoa = nomes.Pessoa(nomes.linha(nome))
            self.assertEqual(nomes.procurar([(1, texto)], [pessoa])[0][id(pessoa)], [], nome)

    def test_abreviacao_de_sobrenome_comum_nao_vira_o_raro(self):
        leitor = nomes.Leitor({"ferr.a"})
        self.assertEqual((leitor.formas("ferreira"), leitor.formas("ferrara")), ({"ferr.a": 1}, {"ferr.a": 2}))

    def test_ano(self):
        self.assertIn("Olívia Imbuia", self.partes("a madrinha Olivia Embuia", "--ano", "1880")["O ANO NÃO DEIXA"])
        self.assertIn("era criança", self.partes("a madrinha Olivia Embuia", "--ano", "1905")["QUEM DA LISTA APARECE"])
        # sem o ano do papel, vale o que está escrito na página
        p = self.partes("inventario de 1790, herdeira Olivia Embuia")
        self.assertNotIn("QUEM DA LISTA APARECE", p)
        self.assertIn("Olivia Embuia", p["SOBRENOME DA FAMÍLIA"])  # pode ser uma antepassada

    def test_tabela_diz_a_linha(self):
        self.assertIn("linha 2", self.partes("nome\tano\nGASPAR JATOBA\t1920\n", nome="indice.tsv")["QUEM DA LISTA APARECE"])

    def test_indice_salvo_pelo_excel(self):
        indice = self.casa / "indice.csv"
        for formato in ("utf-8-sig", "cp1252"):
            indice.write_bytes("nome;ano\r\nGaspar Jatobá;1920\r\n".encode(formato))
            saida = self.nomes("texto", indice)
            self.assertIn("QUEM DA LISTA APARECE", saida, formato)
            self.assertIn("linha 2", saida, formato)

    def test_nome_novo_nos_papeis_antigos(self):
        (self.casa / "velho.txt").write_text("testemunha Tomé Imbuia", "utf-8")
        self.nomes("anotar", "Tomé Imbuia")
        self.assertIn("velho.txt", self.nomes("texto", self.casa, "--so", "Tomé Imbuia"))

    def test_quem(self):
        self.assertIn("Pode ser:\n  Manuel Jequitibá", self.nomes("quem", "M.el Gequitibá", "--ano", "1900"))
        self.assertIn("outro primeiro nome", self.nomes("quem", "Tomé Cambuci"))
        self.assertIn("Ninguém parecido", self.nomes("quem", "Honório Gameleira"))

    def test_formas(self):
        s = self.nomes("formas", "Manuel Jequitibá")
        for x in ("M.el", "Gequitiba", "Inácio Jequitibá"):
            self.assertIn(x, s)

    def test_formas_antes_e_depois_do_casamento(self):
        for nome, par, tem, nao in (("Rita Curió", "Bento da Costa Jatobá", ("Rita Jatobá, Rita Curió Jatobá",), ("Como solteira",)),
                                    ("Olívia Imbuia do Ipê", "Zeferino Angico do Ipê", ("Olívia do Ipê", "Como solteira:       Olívia Imbuia "), ("Ipê do Ipê",)),
                                    ("Nair Ipê", "Raul Umbu Filho", ("Nair Umbu, Nair Ipê Umbu",), ("Nair Filho",)),
                                    ("Dalva da Silva", "Raul da Silva", (), ("Como casada", "Como solteira"))):
            self.nomes("anotar", nome, "--sexo", "F", "--conjuge", par)
            s = self.nomes("formas", nome)
            for x in tem:
                self.assertIn(x, s, nome)
            for x in nao:
                self.assertNotIn(x, s, nome)

    def test_nome_de_casada_guardado_com_a_palavra_ao_lado(self):
        self.nomes("anotar", "Rita Curió", "--sexo", "F", "--forma", "Rita Curió Jatobá (de casada)")
        self.assertIn("Rita Curió", self.partes("compareceu Rita Curió Jatobá").get("QUEM DA LISTA APARECE", ""))
        self.assertIn("Já visto como:       Rita Curió Jatobá (de casada)", self.nomes("formas", "Rita Curió"))

    def test_prenome_com_grafia_antiga(self):
        for hoje, antiga in (("Inês", "Ignez"), ("Madalena", "Magdalena"), ("Raquel", "Rachel"), ("Escolástica", "Escholastica"), ("Bárbara", "Barbora"),
                             ("Ezequiel", "Ezechiel"), ("Petronilha", "Petronilla"), ("Hermenegildo", "Ermenegildo"), ("Ildefonso", "Idelfonso")):
            self.nomes("anotar", f"{hoje} Gameleira")
            self.assertIn(f"{hoje} Gameleira", self.partes(f"compareceu {antiga} Gameleira").get("QUEM DA LISTA APARECE", ""), antiga)

    def test_joao_nao_e_joana(self):
        self.nomes("anotar", "Joana Gameleira")
        self.assertNotIn("Joana Gameleira", self.partes("compareceu João Gameleira").get("QUEM DA LISTA APARECE", ""))

    def test_benedito_abreviado_e_benedita_separados(self):
        self.nomes("anotar", "Benedito Gameleira")
        for antiga in ("Bened.º", "Bened.to", "Benedicto"):
            self.assertIn("Benedito Gameleira", self.partes(f"compareceu {antiga} Gameleira").get("QUEM DA LISTA APARECE", ""), antiga)
        self.assertNotIn("Benedito Gameleira", self.partes("compareceu Bened.ª Gameleira").get("QUEM DA LISTA APARECE", ""))


class Arquivos(Base):
    def arquivos(self, *args):
        return roda(arquivos, *args, "--casa", self.casa)

    def setUp(self):
        super().setUp()
        self.entrada = self.casa / "entrada"
        self.entrada.mkdir()
        self.foto = self.entrada / "IMG_1.jpg"
        self.foto.write_bytes(b"um")
        self.foto.with_suffix(".txt").write_text("Bento", "utf-8")

    def guarda(self, arquivo, ano="1871"):
        return self.arquivos("guardar", arquivo, "--ano", ano, "--tipo", "casamento", "--de", "Bento Jatobá", "--de", "Rita Curió", "--resumo", "Casam")

    def test_guarda_com_texto_e_indice(self):
        self.guarda(self.foto)
        novo = self.casa / "evidencias" / "1871_casamento_bento-jatoba.jpg"
        self.assertEqual(novo.read_bytes(), b"um")
        self.assertTrue(novo.with_suffix(".txt").exists())
        self.assertFalse(self.foto.exists())
        self.assertIn("1871_casamento", self.arquivos("achar", "Ritta Curio"))
        self.assertIn("Tudo no lugar", self.arquivos("ver"))

    def test_nunca_escreve_por_cima(self):
        self.guarda(self.foto)
        outra = self.entrada / "IMG_2.jpg"
        outra.write_bytes(b"dois")
        self.guarda(outra)
        self.assertEqual((self.casa / "evidencias" / "1871_casamento_bento-jatoba.jpg").read_bytes(), b"um")
        self.assertEqual((self.casa / "evidencias" / "1871_casamento_bento-jatoba_2.jpg").read_bytes(), b"dois")

    def test_foto_e_pdf_nao_dividem_o_texto(self):
        self.foto.with_suffix(".txt").unlink()
        self.guarda(self.foto)
        pdf = self.entrada / "certidao.pdf"
        pdf.write_bytes(b"dois")
        pdf.with_suffix(".txt").write_text("Rita", "utf-8")
        self.guarda(pdf)
        da_foto = self.casa / "evidencias" / "1871_casamento_bento-jatoba.txt"
        self.assertFalse(da_foto.exists(), "o texto do PDF não é o da foto")
        self.assertEqual((self.casa / "evidencias" / "1871_casamento_bento-jatoba_2.txt").read_text("utf-8"), "Rita")
        self.assertIn("SEM TEXTO AO LADO: a busca de nomes não enxerga: 1", self.arquivos("ver"))
        # A transcrição guardada depois continua indo para o lado da foto
        leitura = self.entrada / "leitura.txt"
        leitura.write_text("Bento", "utf-8")
        self.guarda(leitura)
        self.assertEqual(da_foto.read_text("utf-8"), "Bento")
        self.assertNotIn("SEM TEXTO AO LADO", self.arquivos("ver"))

    def test_repetido_fica_onde_esta(self):
        self.guarda(self.foto)
        copia = self.entrada / "IMG_1 (1).jpg"
        copia.write_bytes(b"um")
        self.assertIn("já está guardado", self.guarda(copia))
        self.assertTrue(copia.exists())
        self.assertIn("REPETIDOS", self.arquivos("ver"))
        # Mesmo se tentar guardar em outra pasta (fotos vs evidencias), barra duplicata
        self.assertIn("já está guardado", self.arquivos("guardar", copia, "--ano", "1871", "--tipo", "foto", "--de", "Bento Jatobá"))

    def test_de_fora_so_copia(self):
        fora = Path(self.pasta.name) / "baixado.jpg"
        fora.write_bytes(b"tres")
        self.assertIn("Copiei", self.guarda(fora))
        self.assertTrue(fora.exists())

    def test_avisa_quando_o_nome_antigo_esta_citado(self):
        self.guarda(self.foto)
        (self.casa / "proposta.md").write_text("veja 1871_casamento_bento-jatoba.jpg", "utf-8")
        self.assertIn("proposta.md", self.guarda(self.casa / "evidencias" / "1871_casamento_bento-jatoba.jpg", "1872"))

    def test_ano_errado(self):
        self.assertIn("quatro números", self.guarda(self.foto, "71"))
        self.assertTrue(self.foto.exists())

    def test_achar_por_lugar_anos_e_tipo(self):
        arquivos.gravar(self.casa, [{"arquivo": f"evidencias/{i}.jpg", "ano": ano, "tipo": tipo, "pessoas": quem, "lugar": lugar} for i, (ano, tipo, quem, lugar) in enumerate((
            ("1871", "casamento", "Bento Jatobá|Rita Curió", "Vila do Ipê, BA"), ("c1885", "batismo", "Simão Jatobá", "Cedro"), ("sem-ano", "Batismo", "Ana Ipê", "Vila do Ipê"), ("1880-1890", "livro", "", "Vila do Ipê")))])
        self.assertIn("3 papel(is): vila do ipe.", self.arquivos("achar", "--lugar", "vila do ipe"))
        s = self.arquivos("achar", "--anos", "1884-1886")
        self.assertIn("2 papel(is): 1884-1886.", s)
        self.assertIn("Fora da conta: 1 sem ano", s)
        self.assertIn("2 papel(is): batismo.", self.arquivos("achar", "--tipo", "batismo"))
        s = self.arquivos("achar", "Bento Jathobá", "--anos", "1871")
        self.assertIn("1 papel(is) de Bento Jathobá, 1871.", s)
        self.assertIn("Nenhum papel de Bento Jatobá, 1900 no índice. Procure também", self.arquivos("achar", "Bento Jatobá", "--anos", "1900"))

    def test_achar_sem_pedir_nada_ou_com_ano_errado(self):
        self.assertIn("Diga um nome", self.arquivos("achar"))
        self.assertIn("quatro números", self.arquivos("achar", "--anos", "71"))


if __name__ == "__main__":
    unittest.main()
