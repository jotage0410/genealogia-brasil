"""datas.py: as datas de um papel antigo. Os papéis são inventados."""
import contextlib
import datetime
import io
import sys
import tempfile
import unittest
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "ferramentas"))
import datas  # noqa: E402


def roda(*args):
    saida = io.StringIO()
    with contextlib.redirect_stdout(saida):
        datas.main(list(args))
    return saida.getvalue()


def dia(texto):
    d, m, a = map(int, texto.split("/"))
    return datetime.date(a, m, d)


class PorExtenso(unittest.TestCase):
    def so_uma(self, texto):
        achadas = datas.ler(texto)
        self.assertEqual(len(achadas), 1, (texto, achadas))
        return achadas[0]

    def test_grafias_de_epoca(self):
        for texto, quer in (("Aos vinte e tres dias do mez de 8bro de mil oitocentos e setenta e dous", "23/10/1872"),
                            ("Aos trinta e hum de Janr.º de mil oito centos secenta e nove", "31/01/1869"),
                            ("a dez e nove de Xbro de mil setec.tos e outenta e sinco", "19/12/1785"),
                            ("aos dezaseis de 7br.º de mil settecentos, e noventa e septe", "16/09/1797"),
                            ("em 1.º de Fevr.º de 1:872", "01/02/1872"),
                            ("aos quatorze de Mayo do anno do Nascimento de Nosso Senhor Jesus Christo de mil oitocentos e oitenta", "14/05/1880"),
                            ("aos primeiro dia do mez de Junho de mil novecentos e cinco", "01/06/1905"),
                            ("vinte e quatro de dezembro de dois mil e quatro", "24/12/2004"),
                            ("aos dous de Abr.l de mil oito-\ncentos e tres", "02/04/1803"),
                            ("12 dez. 1880", "12/12/1880"), ("aos dez de dez.bro de 1880", "10/12/1880")):
            with self.subTest(texto=texto):
                x = self.so_uma(texto)
                self.assertEqual((x["de"], x["ate"], x["como"]), (dia(quer), dia(quer), ""))

    def test_sessenta_e_setenta_nao_se_misturam(self):
        for palavra, ano in (("sessenta", 1860), ("secenta", 1860), ("setenta", 1870), ("septenta", 1870)):
            self.assertEqual(self.so_uma(f"aos dois de maio de mil oitocentos e {palavra}")["de"].year, ano)

    def test_todo_numero_por_extenso(self):
        unidades = ["", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez", "onze", "doze", "treze", "catorze", "quinze", "dezesseis", "dezessete", "dezoito", "dezenove"]
        dezenas = ["", "", "vinte", "trinta", "quarenta", "cinquenta", "sessenta", "setenta", "oitenta", "noventa"]
        centos = {15: "quinhentos", 16: "seiscentos", 17: "setecentos", 18: "oitocentos", 19: "novecentos"}
        for ano in range(1500, 2000):
            resto = ano % 100
            fim = [unidades[resto]] if resto < 20 else [dezenas[resto // 10], unidades[resto % 10]]
            texto = " e ".join(filter(None, [f"mil {centos[ano // 100]}", *fim]))
            self.assertEqual(self.so_uma(f"aos dois de maio de {texto}")["de"].year, ano, texto)

    def test_o_ano_pode_vir_antes(self):
        self.assertEqual(self.so_uma("No anno de mil setecentos e noventa e nove, aos dezaseis de Março baptizei")["de"], dia("16/03/1799"))

    def test_a_conta_para_na_virgula(self):
        self.assertEqual(self.so_uma("aos doze de setembro de mil oitocentos e oitenta, uma menina")["de"], dia("12/09/1880"))

    def test_o_que_falta_ou_nao_existe_e_dito(self):
        self.assertIn("não existe. Releia o dia", datas.mostra(self.so_uma("trinta e um de fevereiro de 1880")))
        self.assertEqual(datas.mostra(self.so_uma("aos cinco de maio baptizei")), "5 de maio, sem o ano")
        self.assertEqual(datas.mostra(self.so_uma("em março de 1880")), "entre 01/03/1880 e 31/03/1880 (sem o dia)")
        self.assertEqual(self.so_uma("em dezembro de 1880")["ate"], dia("31/12/1880"))

    def test_nome_de_gente_nao_e_mes(self):
        self.assertEqual(datas.ler("Marco Jatobá, filho de Augusto Curió e de Maria dos Reis, casou com Setembrina"), [])

    def test_texto_inteiro_na_ordem_e_arquivo(self):
        texto = "Aos 12/05/1880 baptizei a Bento. Em 3-6-1881, aos vinte de julho de 1882 e aos dois de agosto de 1883."
        self.assertEqual([x["de"].year for x in datas.ler(texto)], [1880, 1881, 1882, 1883])
        with tempfile.TemporaryDirectory() as pasta:
            arquivo = Path(pasta) / "papel.txt"
            arquivo.write_text("\ufeffAos vinte e tres de 8bro de 1872", "utf-8")
            self.assertEqual(roda("ler", str(arquivo)), '23/10/1872, quarta-feira\n    "vinte e tres de 8bro de 1872"\n')

    def test_sem_data(self):
        with self.assertRaisesRegex(SystemExit, "Não achei data"):
            roda("ler", "Bento Jatobá e Rita Curió")


class PelaDataDoPapel(unittest.TestCase):
    """O que o texto diz em relação ao dia em que foi escrito."""

    def segunda(self, resto, papel="Aos vinte de maio de mil oitocentos e oitenta baptizei a Bento, "):
        achadas = datas.ler(papel + resto)
        self.assertEqual(len(achadas), 2, (resto, achadas))
        return achadas[1]

    def test_do_corrente_e_do_mez_passado(self):
        for resto, quer in (("nascido a cinco do corrente", "05/05/1880"), ("nascido aos cinco do corrente mez e anno", "05/05/1880"), ("nascido a cinco deste mez", "05/05/1880"), ("nascido a cinco do dito, filho", "05/05/1880"),
                            ("nascido a vinte e oito do mez proximo passado", "28/04/1880"), ("nascido a 28 do proximo findo", "28/04/1880"), ("nascido aos dez de abril do mesmo anno", "10/04/1880"),
                            ("nascido a dez de abril", "10/04/1880"), ("nascido a vinte e oito de dezembro", "28/12/1879")):
            with self.subTest(resto=resto):
                self.assertEqual(self.segunda(resto)["de"], dia(quer))
        self.assertEqual(self.segunda("nascido a trinta do mez passado", "Aos dois de janeiro de 1880 baptizei a Bento, ")["de"], dia("30/12/1879"))
        self.assertIn("não existe", datas.mostra(self.segunda("nascido a trinta e um do mez passado")))

    def test_idade_vira_nascimento(self):
        for resto, de, ate in (("de idade de dous mezes", "21/02/1880", "20/03/1880"), ("com quinze dias de nascido", "05/05/1880", "06/05/1880"), ("de um anno e tres mezes", "21/01/1879", "20/02/1879"),
                               ("de trinta annos", "21/05/1849", "20/05/1850"), ("nascido ha uma semana", "13/05/1880", "14/05/1880")):
            with self.subTest(resto=resto):
                x = self.segunda(resto)
                self.assertEqual((x["de"], x["ate"], x["como"]), (dia(de), dia(ate), "nascimento, pela idade"))

    def test_obito_de_hontem(self):
        achadas = datas.ler("Aos 02/03/1880 compareceu Tomé Jatobá e declarou que hontem falleceu Rita Curió, com sessenta annos de idade")
        self.assertEqual([datas.mostra(x) for x in achadas], ["02/03/1880, terça-feira", "01/03/1880, segunda-feira (pela data do papel)", "entre 03/03/1819 e 02/03/1820 (nascimento, pela idade)"])
        self.assertEqual(datas.ler("Aos 02/03/1880 falleceu ante-hontem")[1]["de"], dia("29/02/1880"))

    def test_o_que_nao_e_data_nem_idade(self):
        self.assertEqual(len(datas.ler("Aos vinte de maio de 1880, na villa que hoje se diz cidade, casados ha dez annos, os cinco filhos do dito casal")), 1)
        # o escrivão às vezes escreve "de 1872 annos", e isto é o ano
        self.assertEqual([x["como"] for x in datas.ler("Aos vinte de maio de 1880, e mais o assento de 1872 annos")], [""])

    def test_papel_que_so_diz_do_dito_anno(self):
        self.assertIn("05/05/1880", roda("ler", "Aos cinco de maio do dito anno baptizei", "--do-papel", "20/05/1880"))
        self.assertIn("sem o ano", roda("ler", "Aos cinco de maio do dito anno baptizei"))
        with self.assertRaisesRegex(SystemExit, "Não entendi"):
            roda("ler", "a cinco do corrente", "--do-papel", "1880")


class PelaIdade(unittest.TestCase):
    def test_a_janela_e_exata(self):
        """Quem faz 45 anos no dia do papel nasceu no fim da janela; quem faz 46 no dia seguinte, no começo."""
        for idade in range(0, 101):
            de, ate = datas.nasceu(dia("12/05/1870"), dia("12/05/1870"), idade)
            tem = [1870 - x.year - ((5, 12) < (x.month, x.day)) for x in (de, ate)]
            self.assertEqual(tem, [idade, idade])
            fora = [1870 - x.year - ((5, 12) < (x.month, x.day)) for x in (de - datetime.timedelta(1), ate + datetime.timedelta(1))]
            self.assertEqual(fora, [idade + 1, idade - 1])

    def test_um_papel(self):
        saida = roda("idade", "12/05/1870:45")
        self.assertIn("12/05/1870, com 45 anos: nasceu entre 13/05/1824 e 12/05/1825. Idade redonda", saida)
        self.assertIn("de 1819 a 1830", saida)  # adulto: cinco anos de folga
        self.assertNotIn("média", saida)

    def test_papeis_que_combinam_e_que_nao(self):
        saida = roda("idade", "12/05/1870:45", "1890:66")
        self.assertIn("Todos cabem entre 13/05/1824 e 31/12/1824.", saida)
        saida = roda("idade", "12/05/1870:45", "1882:60")
        self.assertIn("Não há dia que sirva para todos: cerca de um ano separa o papel de 1882 do de 12/05/1870.", saida)
        self.assertIn("o de 12/05/1870", saida.split("média")[1])

    def test_crianca_erra_pouco(self):
        saida = roda("idade", "20/05/1880:2 meses", "1910:28")
        self.assertIn("20/05/1880, com 2 meses: nasceu entre 21/02/1880 e 20/03/1880.", saida)
        self.assertIn("Para procurar o batismo: de 1879 a 1881.", saida)

    def test_pedido_errado(self):
        for pedido in ("1870", "1870:velho", "ontem:45", "0000:45", "1870:999"):
            with self.subTest(pedido=pedido), self.assertRaisesRegex(SystemExit, "Não entendi"):
                roda("idade", pedido)


class DiaDaSemana(unittest.TestCase):
    def test_o_exemplo_do_guia(self):
        """metodos/06-leitura-de-documentos.md: 12 de fevereiro foi segunda em 1787, 1781 e 1798, e quinta em 1789."""
        self.assertIn("12/02/1787 foi segunda-feira.", roda("semana", "12/02/1787"))
        self.assertIn("12/02/1789 foi quinta-feira. Não foi segunda-feira", roda("semana", "segunda", "12/02/1789"))
        self.assertIn("12/02 foi segunda-feira em: 1781, 1787, 1798.", roda("semana", "segunda", "12/02", "--de", "1780", "--ate", "1800"))
        self.assertIn("1781, 1787, 1798", roda("semana", "segunda feira, doze de fevereiro", "--de", "1780", "--ate", "1800"))

    def test_o_ler_avisa_quando_nao_bate(self):
        x = datas.ler("em huma segunda feira, doze de fevereiro de mil setecentos e oitenta e nove, se receberão Bento e Rita")[0]
        self.assertIn("mas o papel diz segunda-feira", x["como"])
        self.assertIn("1787", x["como"])
        for certo in ("segunda feira, doze de fevereiro de 1787", "2.ª feira, doze de fevereiro de 1787", "doze de fevereiro de 1787, segunda-feira"):
            self.assertEqual(datas.ler(certo)[0]["como"], "")
        self.assertEqual(datas.ler("Domingos Jatobá, aos doze de fevereiro de 1789")[0]["como"], "")  # Domingos é nome
        self.assertEqual(datas.ler("a segunda filha, aos doze de fevereiro de 1789")[0]["como"], "")

    def test_calendario_antigo(self):
        self.assertEqual(datas.juliano(4, 10, 1582), dia("14/10/1582"))
        self.assertEqual(datas.dia_da_semana(dia("04/10/1582")), "quinta-feira")  # e o dia seguinte foi sexta, 15
        self.assertEqual(datas.dia_da_semana(dia("15/10/1582")), "sexta-feira")

    def test_pedido_incompleto(self):
        for args in (("doze",), ("12/02",), ("segunda", "31/02"), ("segunda", "12/02", "--de", "1900", "--ate", "1800")):
            with self.subTest(args=args), self.assertRaises(SystemExit):
                roda("semana", *args)


class Festas(unittest.TestCase):
    def test_pascoas_conhecidas(self):
        """Dos extremos, 22 de março (1818) e 25 de abril (1886 e 1943), às de hoje."""
        for quer in ("10/04/1583", "22/03/1818", "31/03/1850", "25/04/1886", "15/04/1900", "23/03/1913", "25/04/1943", "23/04/2000", "31/03/2024", "20/04/2025", "05/04/2026"):
            self.assertEqual(datas.pascoa(dia(quer).year), dia(quer))
        self.assertEqual({datas.dia_da_semana(datas.pascoa(a)) for a in range(1450, 2100)}, {"domingo"})

    def test_a_carta_de_caminha(self):
        """Ela conta que os sinais de terra vieram na "terça-feira das Oitavas de Páscoa, que foram 21 dias de Abril", em 1500."""
        self.assertEqual(datas.dia_da_semana(dia("21/04/1500")), "terça-feira")
        self.assertEqual(datas.pascoa(1500), dia("19/04/1500"))

    def test_o_nome_como_a_pessoa_escreve(self):
        for nome, quer in (("domingo de Ramos", "24/03/1850"), ("Paschoa", "31/03/1850"), ("Espírito Santo", "19/05/1850"), ("quarta feira de cinza", "13/02/1850"), ("Assumpção de Nossa Senhora", "15/08/1850"),
                           ("véspera de São João", "23/06/1850"), ("N. Sra. da Conceição", "08/12/1850"), ("Corpus Christi", "30/05/1850"), ("advento", "01/12/1850")):
            with self.subTest(nome=nome):
                self.assertIn(quer, roda("festa", nome, "1850"))
        for nome in ("carnaval", "Nossa Senhora", "São Bento"):
            with self.subTest(nome=nome), self.assertRaises(SystemExit):
                roda("festa", nome, "1850")

    def test_que_ano_e_este(self):
        self.assertIn("31/03: 1839, 1850, 1861, 1872.", roda("festa", "domingo de Páscoa", "31/03", "--de", "1800", "--ate", "1900"))
        self.assertIn("nenhum ano", roda("festa", "Páscoa", "31/05"))

    def test_o_ano_inteiro_em_ordem(self):
        linhas = roda("festa", "1850").splitlines()
        self.assertEqual(len(linhas), len(datas.MOVEIS) + len(datas.FIXAS) + 1)
        self.assertEqual(linhas, sorted(linhas, key=lambda x: (x[3:5], x[:2])))
        for a in range(1700, 1950):  # o Advento começa entre 27/11 e 3/12, sempre num domingo
            d = datas.festas(a)[datas.ADVENTO]
            self.assertTrue(d.weekday() == 6 and (11, 27) <= (d.month, d.day) <= (12, 3), d)


class OutrosCalendarios(unittest.TestCase):
    def test_revolucao_francesa(self):
        """Dias que estão em qualquer livro de história: 9 de termidor, 18 de brumário, a coroação e o último dia do calendário."""
        for texto, quer in (("1er vendémiaire an I", "22/09/1792"), ("9 thermidor an II", "27/07/1794"), ("13 vendémiaire an IV", "05/10/1795"), ("18 brumaire an VIII", "09/11/1799"), ("11 frimaire an XIII", "02/12/1804"), ("10 nivôse an XIV", "31/12/1805"),
                            ("le trois floréal an onze", "23/04/1803"), ("vingt-cinquième jour du mois de germinal an six", "14/04/1798"), ("vingt et un messidor an dix", "10/07/1802"), ("3 fiorile anno XI", "23/04/1803"), ("l'an onze, le trois floréal", "23/04/1803"),
                            ("sixième jour complémentaire an III", "22/09/1795")):
            with self.subTest(texto=texto):
                self.assertEqual(datas.da_revolucao(texto.replace("1er", "1")), dia(quer))
        for ruim in ("31 floréal an 11", "3 floréal an 20", "sixième jour complémentaire an IV", "floréal"):
            with self.subTest(ruim=ruim), self.assertRaises(SystemExit):
                datas.da_revolucao(ruim)

    def test_ano_japones(self):
        for texto, quer in (("Showa 5", (1930, None, None)), ("Shōwa 5", (1930, None, None)), ("明治三十七年五月十二日", (1904, 5, 12)), ("明治参拾七年五月拾弐日", (1904, 5, 12)), ("大正元年", (1912, None, None)), ("昭和廿一年十月卅日", (1946, 10, 30)),
                            ("Meiji 41/6/18", (1908, 6, 18)), ("明治４１年６月１８日", (1908, 6, 18)), ("嘉永五年", (1852, None, None))):
            with self.subTest(texto=texto):
                self.assertEqual(datas.do_japao(texto), quer)
        self.assertIn("12/05/1904, quinta-feira", roda("converte", "明治三十七年五月十二日"))
        self.assertIn("não batem com os nossos", roda("converte", "明治二年三月五日"))
        self.assertIn("dois nomes", roda("converte", "Meiji", "45"))
        with self.assertRaisesRegex(SystemExit, "Meiji foi até o ano 45"):
            roda("converte", "Meiji 50")

    def test_juliano(self):
        """A Revolução de Outubro: 25 de outubro de 1917 lá, 7 de novembro aqui. A diferença era de 12 dias no século 19 e de 11 no 18."""
        for antigo, novo in (("25/10/1917", "07/11/1917"), ("12/05/1880", "24/05/1880"), ("12/05/1780", "23/05/1780"), ("29/02/1880", "12/03/1880")):
            self.assertIn(f"é {novo} no nosso", roda("converte", antigo, "--juliano"))
        with self.assertRaisesRegex(SystemExit, "Não reconheci o calendário"):
            roda("converte", "12/05/1880")


if __name__ == "__main__":
    unittest.main()
