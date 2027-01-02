"""links.py: o endereço pronto de cada busca. As famílias são inventadas."""
import contextlib
import io
import json
import re
import shlex
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock
from urllib.parse import parse_qs, urlsplit

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "ferramentas"))
import buscas  # noqa: E402
import faltam  # noqa: E402
import links  # noqa: E402
import nomes  # noqa: E402

EXEMPLO = RAIZ / "exemplo" / "arvore" / "dados"
LUGARES = [{"slug": "ipe", "nome": "Vila do Ipê", "regiao": "Bahia"}, {"slug": "santos", "nome": "Santos", "regiao": "SP"},
           {"slug": "guimaraes", "nome": "Guimarães", "regiao": "Portugal"}, {"slug": "vicenza", "nome": "Vicenza", "regiao": "Vêneto, Itália"}, {"slug": "vigo", "nome": "Vigo", "regiao": "Espanha"}]


def ficha(pos, nome, nasc=None, morte=None, **mais):
    return {"pos": pos, "nome": nome, "nivel": "provado", **({"nasc": nasc} if nasc else {}), **({"morte": morte} if morte else {}), **mais}


BENTO = ficha(2, "Bento Jatobá", {"ano": 1880, "texto": "12/05/1880", "lugar": "ipe"}, {"ano": 1950, "texto": "03/08/1950", "lugar": "ipe"})
RITA = ficha(3, "Rita Curió", {"ano": 1884, "texto": "1884", "lugar": "ipe"}, {"ano": 1960, "texto": "1960", "lugar": "ipe"})
AVOS = [ficha(4, "Simão Jatobá", {"ano": 1850}), ficha(5, "Ana Sabiá", {"ano": 1855}), ficha(6, "Tomé Curió", {"ano": 1851}), ficha(7, "Joana Ipê", {"ano": 1859})]


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.dados = Path(self.tmp.name) / "dados"
        self.dados.mkdir()

    def grava(self, *pessoas, documentos=()):
        for nome, conteudo in (("pessoas", {"pessoas": pessoas}), ("documentos", {"documentos": documentos}), ("lugares", {"lugares": LUGARES})):
            (self.dados / f"{nome}.json").write_text(json.dumps(conteudo, ensure_ascii=False), "utf-8")

    def buscas(self, pos, fato, *pessoas):
        """{rótulo: {campo: valor}} do papel de uma pessoa. O endereço vai em "site"."""
        self.grava(*pessoas)
        c = links.da_arvore(faltam.Arvore(self.dados, 2026), pos, fato)
        r = {}
        for rotulo, _, url in links.links(c):
            u = urlsplit(url)
            r[re.sub(r" \(.*", "", rotulo)] = {**{k: v[0] for k, v in parse_qs(u.query).items()}, "site": f"{u.netloc}{u.path}"}
        return r

    def roda(self, *args, hoje=2026):
        saida = io.StringIO()
        with contextlib.redirect_stdout(saida):
            links.main([*args, *(() if "--dados" in args else ("--dados", str(self.dados)))], hoje=hoje)
        return saida.getvalue()


class Pedacos(unittest.TestCase):
    def test_endereco(self):
        self.assertEqual(links.endereco("https://exemplo.org/busca", {"q.givenName": "Simão", "q.surname": "Jat?b*", "vazio": "", "q.text": '+"Rita Curió" +Ipê'}),
                         "https://exemplo.org/busca?q.givenName=Sim%C3%A3o&q.surname=Jat%3Fb%2A&q.text=%2B%22Rita%20Curi%C3%B3%22%20%2BIp%C3%AA")

    def test_prenome_e_sobrenome(self):
        for nome, quer in (("Bento Jatobá", ("Bento", "Jatobá")), ("José Bento de Souza Curió", ("José Bento", "Curió")), ("Maria da Conceição Jatobá", ("Maria da Conceição", "Jatobá")),
                           ("Rita da Conceição", ("Rita", "Conceição")), ("João Batista Jatobá", ("João Batista", "Jatobá")), ("Bento Pereira Lima", ("Bento", "Lima")), ("Rita Curió Jatobá do Cedro", ("Rita", "Cedro")),
                           ("Bento Jatobá Filho", ("Bento", "Jatobá")), ("D. Rita Curió (a viúva)", ("Rita", "Curió")), ("Maria do Espírito Santo", ("Maria", "Espírito Santo")),
                           ("Rita", ("Rita", "")), ("Pai desconhecido", ("", "")), ("N. N.", ("", "")), ("Não informado", ("", "")), ("Mãe de Bento Jatobá", ("", "")), ("", ("", "")), (None, ("", ""))):
            with self.subTest(nome=nome):
                self.assertEqual(links.separa(nome), quer)

    def test_curinga(self):
        for nome, quer in (("Menezes", "Mene*"), ("Souza", "Sou*a"), ("Silva", "S?lva"), ("Moraes", "Mor*"), ("Nunes", "Nun??"), ("Reis", "Rei*"), ("Jatobá", "Jatob*"), ("Ipê", ""), ("Luz", ""), ("", "")):
            with self.subTest(nome=nome):
                self.assertEqual(links.curinga(nome), quer)

    def test_o_curinga_acha_o_nome_certo_e_as_trocas_comuns(self):
        for nome, outras in (("Menezes", ("menezes", "meneses", "menezez")), ("Queiroz", ("queiroz", "queiros")), ("Gonçalves", ("goncalves", "gonsalves", "gonçalvez")), ("Curió", ("curio", "curyo"))):
            padrao = re.compile(re.escape(links.curinga(nome).lower()).replace(r"\*", ".*").replace(r"\?", "."))
            for x in outras:
                with self.subTest(nome=nome, x=x):
                    self.assertTrue(padrao.fullmatch(nomes.limpo(x)))


class Receitas(Base):
    def test_nascimento(self):
        b = self.buscas(2, "nascimento", ficha(1, "Clara Jatobá", {"ano": 1948}, vivo=True), BENTO, *AVOS)
        self.assertEqual(b["Pelo nome"], {"q.givenName": "Bento", "q.surname": "Jatobá", "q.birthLikeDate.from": "1878", "q.birthLikeDate.to": "1882", "q.birthLikePlace": "Vila do Ipê, Bahia, Brasil", "site": "www.familysearch.org/pt/search/record/results"})
        self.assertEqual({k: v for k, v in b["Só pelos pais"].items() if "ather" in k or "other" in k or "Date" in k},
                         {"q.fatherGivenName": "Simão", "q.fatherSurname": "Jatobá", "q.motherGivenName": "Ana", "q.birthLikeDate.from": "1868", "q.birthLikeDate.to": "1892"})
        self.assertNotIn("q.givenName", b["Só pelos pais"])
        self.assertEqual(b["Com curinga no sobrenome"]["q.surname"], "Jatob*")
        self.assertEqual(b["Folha inteira"], {"q.text": '+"Simão Jatobá" +Sabiá', "q.anyPlace": "Bahia, Brasil", "count": "100", "site": "www.familysearch.org/pt/search/full-text/results"})

    def test_sem_lugar_vai_no_brasil_todo(self):
        b = self.buscas(4, "nascimento", *AVOS)
        self.assertEqual(b["Pelo nome"]["f.recordCountry"], "Brazil")
        self.assertNotIn("q.birthLikePlace", b["Pelo nome"])

    def test_so_pelos_pais_diz_a_saida_quando_o_site_da_erro(self):
        self.grava(BENTO, *AVOS)
        porque = {r: p for r, p, _ in links.links(links.da_arvore(faltam.Arvore(self.dados, 2026), 2, "nascimento"))}
        self.assertIn("Ponha Jatobá também no sobrenome da pessoa", porque["Só pelos pais"])

    def test_o_outro_nome_tambem_e_procurado(self):
        self.assertEqual(self.buscas(2, "nascimento", {**BENTO, "outros_nomes": ["Benedito Jatobá"]})["Pelo outro nome"]["q.givenName"], "Benedito")

    def test_casamento_dos_dois_lados_e_pela_mae_da_noiva(self):
        for pos in (2, 3):
            b = self.buscas(pos, "casamento", ficha(1, "Clara Jatobá", {"ano": 1910}, {"ano": 1990}), BENTO, RITA, *AVOS)
            self.assertEqual((b["Pelo noivo"]["q.givenName"], b["Pelo noivo"]["q.spouseSurname"]), ("Bento", "Curió"))
            self.assertEqual((b["Pela noiva"]["q.givenName"], b["Pela noiva"]["q.spouseGivenName"]), ("Rita", "Bento"))
            self.assertEqual(b["Folha inteira"]["q.text"], '+"Bento Jatobá" +Ipê')  # a mãe da noiva é Joana Ipê
            self.assertEqual((b["Pelos filhos do casal"]["q.fatherSurname"], b["Pelos filhos do casal"]["q.motherGivenName"]), ("Jatobá", "Rita"))

    def test_obito_de_mulher_com_o_nome_de_casada_e_pelo_marido(self):
        b = self.buscas(3, "óbito", BENTO, RITA)
        self.assertEqual((b["Com o sobrenome do marido"]["q.givenName"], b["Com o sobrenome do marido"]["q.surname"]), ("Rita", "Jatobá"))
        self.assertEqual({k: b["Pelo marido"][k] for k in ("q.givenName", "q.surname", "q.anyPlace")}, {"q.givenName": "Bento", "q.surname": "Jatobá", "q.anyPlace": "Bahia, Brasil"})
        self.assertNotIn("q.deathLikeDate.from", b["Pelo marido"])  # o ano também pode estar errado
        self.assertEqual(b["Cemitérios do Brasil"]["f.collectionId"], "2137269")
        self.assertNotIn("Com o sobrenome do marido", self.buscas(2, "óbito", BENTO, RITA))

    def test_obito_que_o_indice_pos_no_nome_do_pai_ou_da_mae(self):
        b = self.buscas(2, "óbito", BENTO, RITA, *AVOS)["Pelo sobrenome e pelos pais"]
        self.assertEqual({k: v for k, v in b.items() if k != "site"}, {"q.surname": "Jatobá", "q.fatherGivenName": "Simão", "q.motherGivenName": "Ana", "q.anyPlace": "Bahia, Brasil"})
        antigo = ficha(2, "Bento Jatobá", {"ano": 1810}, {"ano": 1870, "texto": "1870", "lugar": "ipe"})
        self.assertNotIn("Pelo sobrenome e pelos pais", self.buscas(2, "óbito", antigo, *AVOS))

    def test_sem_conjuge_o_obito_sai_pelo_filho(self):
        b = self.buscas(4, "óbito", BENTO, AVOS[0])
        self.assertEqual(b["Pelo filho"]["q.givenName"], "Bento")
        self.assertIn("Pela filha", self.buscas(6, "óbito", RITA, AVOS[2]))

    def test_quem_nasceu_na_italia(self):
        b = self.buscas(2, "nascimento", ficha(2, "Luca Jatobello", {"ano": 1871, "texto": "03/02/1871", "lugar": "vicenza"}, {"ano": 1930, "lugar": "santos"}, fatos=[{"ano": 1895, "texto": "Chega ao Brasil", "lugar": "santos"}]))
        self.assertEqual(b["Livros de nascimento de Vicenza, 1871"], {"localita": "Vicenza", "tipologia": "Nati", "anno": "1871", "site": "antenati.cultura.gov.it/search-registry/"})
        self.assertEqual(b["Hospedaria de São Paulo"], {"sobrenome": "Jatobell", "chegada": "1895", "site": "www.museudaimigracao.org.br/acervo/registro-de-matricula"})
        b = self.buscas(2, "nascimento", ficha(2, "Luca Jatobello", {"ano": 1871, "texto": "por volta de 1871", "lugar": "vicenza"}, {"ano": 1930, "lugar": "ipe"}))
        self.assertNotIn("anno", b["Livros de nascimento de Vicenza"])  # ano incerto: a lista inteira
        self.assertNotIn("Hospedaria de São Paulo", b)  # nada dele em São Paulo

    def test_quem_nasceu_em_portugal(self):
        b = self.buscas(2, "nascimento", ficha(2, "Bento Jatobá do Cedro", {"ano": 1880, "texto": "1880", "lugar": "guimaraes"}, {"ano": 1950}), ficha(4, "Simão Jatobá do Cedro", {"ano": 1850}))
        self.assertEqual(b["Batismo no Digitarq"], {"query": '"Jatobá do Cedro"', "dateInitial": "1875-01-01", "dateFinal": "1885-12-31", "site": "digitarq.arquivos.pt/search"})
        self.assertEqual(b["Passaporte no Digitarq"]["query"], "passaporte Bento Jatobá do Cedro Guimarães")
        self.assertEqual(b["Pelo nome"]["q.birthLikePlace"], "Guimarães, Portugal")

    def test_portugal_sem_nome_nenhum(self):
        self.assertEqual(self.buscas(2, "nascimento", ficha(2, "", {"ano": 1880, "lugar": "guimaraes"}, {"ano": 1950})), {})

    def test_de_outro_pais_nao_inventa_site(self):
        b = self.buscas(2, "nascimento", ficha(2, "Bento Jatobá", {"ano": 1880, "lugar": "vigo"}, {"ano": 1950, "lugar": "ipe"}))
        self.assertEqual({x["site"].split("/")[0] for x in b.values()}, {"www.familysearch.org"})
        self.assertNotIn("Cemitérios do Brasil", self.buscas(2, "óbito", ficha(2, "Bento Jatobá", {"ano": 1880}, {"ano": 1950, "lugar": "vigo"})))

    def test_sigla_do_estado_vira_nome(self):
        self.assertEqual(self.buscas(2, "óbito", ficha(2, "Bento Jatobá", {"ano": 1880}, {"ano": 1950, "lugar": "santos"}))["Pelo nome"]["q.deathLikePlace"], "Santos, Sao Paulo, Brasil")

    def test_no_maximo_cinco(self):
        self.grava()
        for i in faltam.da_arvore(EXEMPLO, hoje=2026)["papeis"]:
            self.assertLessEqual(len(links.links(links.da_arvore(faltam.Arvore(EXEMPLO, 2026), i["pos"], i["fato"]))), 5)


class GenteViva(Base):
    def test_ninguem_vivo_em_nenhum_endereco(self):
        vivos = [p["nome"] for p in json.loads((EXEMPLO / "pessoas.json").read_text("utf-8"))["pessoas"] if p.get("vivo") is True]
        self.assertEqual(len(vivos), 3)
        texto = self.roda("--dados", str(EXEMPLO), "--quantos", "500")
        for nome in vivos:
            self.assertNotIn(nome, texto)
            self.assertNotIn(links.quote(nome), texto)

    def test_viuva_viva_nao_entra_no_obito_do_marido(self):
        b = self.buscas(2, "óbito", ficha(1, "Clara Jatobá", {"ano": 1970}, vivo=True), ficha(2, "Bento Jatobá", {"ano": 1938}, {"ano": 2001}), ficha(3, "Rita Curió", {"ano": 1940}, vivo=True))
        self.assertNotIn("Pela mulher", b)
        self.assertEqual(b["Folha inteira"]["q.text"], '+"Bento Jatobá"')
        self.assertNotIn("Rita", str(b))
        self.assertNotIn("Clara", str(b))

    def test_irmaos_que_podem_estar_vivos_ficam_fora_dos_anos(self):
        casa = [ficha(1, "Clara Jatobá", {"ano": 1960}, vivo=True), *AVOS[:2]]
        for nasceu, de, ate in ((1935, "1933", "1937"), (1910, "1898", "1916")):
            b = self.buscas(2, "nascimento", ficha(2, "Bento Jatobá", {"ano": nasceu, "texto": str(nasceu)}, {"ano": 1990}), *casa)["Só pelos pais"]
            self.assertEqual((b["q.birthLikeDate.from"], b["q.birthLikeDate.to"]), (de, ate))

    def test_filhos_do_casal_so_ate_110_anos_atras(self):
        casa = [ficha(1, "Clara Jatobá", {"ano": 1940}, vivo=True), ficha(2, "Bento Jatobá", {"ano": 1900}, {"ano": 1980}), ficha(3, "Rita Curió", {"ano": 1905}, {"ano": 1985})]
        self.assertNotIn("Pelos filhos do casal", self.buscas(2, "casamento", *casa))


class SemArvore(Base):
    def test_so_com_o_que_a_pessoa_contou(self):
        t = self.roda("--nome", "Rita Curió", "--mulher", "--nasceu", "1880", "--lugar", "Vila do Ipê, Bahia", "--mae", "Ana Sabiá", "--conjuge", "Bento Jatobá")
        self.assertIn("1. Nascimento ou batismo de Rita Curió (1880, Vila do Ipê)", t)
        self.assertIn("Com o sobrenome do marido (Rita Jatobá)", t)
        self.assertIn('Folha inteira ("Bento Jatobá" e Sabiá)', t)
        self.assertIn("Alguém já fez a ficha de Rita Curió?", t)

    def test_pais_no_fim_do_lugar_nao_tira_o_estado(self):
        def com(lugar):
            return self.roda("--nome", "Rita Curió", "--nasceu", "1880", "--lugar", lugar)
        for lugar in ("Vila do Ipê, Bahia, Brasil", "Vila do Ipê, BA, Brazil", "Vila do Ipê, Bahia,brasil "):
            self.assertEqual(com(lugar), com("Vila do Ipê, Bahia"), lugar)
        self.assertIn("q.anyPlace=Bahia%2C%20Brasil", com("Vila do Ipê, Bahia, Brasil"))
        self.assertIn("q.birthLikePlace=Bahia%2C%20Brasil", com("Bahia, Brasil"))
        self.assertIn("q.birthLikePlace=Vicenza%2C%20V%C3%AAneto%2C%20It%C3%A1lia", com("Vicenza, Vêneto, Itália"))

    def test_gente_viva_nao_entra(self):
        for args in (("--nasceu", "1950"), (), ("--nasceu", "1917")):
            with self.subTest(args=args), self.assertRaisesRegex(SystemExit, "Só entra quem já morreu"):
                self.roda("--nome", "Rita Curió", *args)
        self.assertIn("Rita", self.roda("--nome", "Rita Curió", "--nasceu", "1950", "--morreu", "2001"))
        self.assertIn("Rita", self.roda("--nome", "Rita Curió", "--nasceu", "1916"))

    def test_sem_sobrenome_diz_o_motivo(self):
        t = self.roda("--nome", "Rita", "--morreu", "1920")
        self.assertIn("2 papéis ficaram sem endereço: o site pede um sobrenome", t)
        self.assertNotIn("http", t)

    def test_sem_arvore_e_sem_nome_ensina(self):
        with self.assertRaisesRegex(SystemExit, "--nome"):
            self.roda()


class NaTela(Base):
    def test_pessoa(self):
        self.grava(BENTO, RITA, *AVOS)
        t = self.roda("--pessoa", "Rita Curió")
        self.assertIn("Alguém já fez a ficha de Rita Curió?", t)
        self.assertIn("tree/results?q.givenName=Rita&q.surname=Curi%C3%B3&q.birthLikeDate.from=1882&q.birthLikeDate.to=1886\n", t)
        self.assertIn("Casamento de Bento Jatobá com Rita Curió", t)  # o casamento é dos dois
        self.assertNotIn("Batismo de Bento", t)
        with self.assertRaisesRegex(SystemExit, "não está entre as pessoas que já morreram"):
            self.roda("--pessoa", "Fulano Araucária")

    def test_quem_ja_tem_codigo_procura_a_repetida(self):
        self.grava({**BENTO, "id": "ABCD" + "-123"})  # inventado, e montado aqui para o confere.py não tomar por ficha de verdade
        t = self.roda("--pessoa", "Bento Jatobá")
        self.assertIn("Há outra ficha de Bento Jatobá, repetida?", t)
        self.assertNotIn("Alguém já fez", t)

    def test_quantos(self):
        self.grava(BENTO, RITA, *AVOS)
        self.assertEqual(len(re.findall(r"^\d+\. ", self.roda(), re.M)), 5)
        self.assertEqual(len(re.findall(r"^\d+\. ", self.roda("--quantos", "2"), re.M)), 2)

    def test_o_comando_do_diario_serve_e_o_faltam_passa_a_saber(self):
        self.grava(BENTO)
        comando = self.roda().splitlines()[-1].split("não: ")[1]
        self.assertTrue(comando.startswith("python3 ferramentas/buscas.py anotar"))
        diario = Path(self.tmp.name) / "buscas.csv"
        with mock.patch.object(sys, "argv", ["buscas.py", "--diario", str(diario), *shlex.split(comando)[2:]]), contextlib.redirect_stdout(io.StringIO()):
            buscas.main()
        situacoes = {i["titulo"]: i["situacao"] for i in faltam.da_arvore(self.dados, diario=buscas.ler(diario), hoje=2026)["papeis"]}
        self.assertEqual(situacoes, {"Casamento de Bento Jatobá": "metade", "Batismo de Bento Jatobá": "nunca", "Óbito de Bento Jatobá": "nunca"})  # "metade": o zero ainda pede um teste


    def test_nome_de_arquivo_alheio_nao_vira_comando(self):
        self.grava({**BENTO, "nome": 'Bento `ls` $HOME \\ "Jatobá'})
        comando = self.roda().splitlines()[-1].split("não: ")[1]
        self.assertFalse(re.search(r"[`$\\]", comando), comando)
        self.assertIn("--procurei \"Bento ls HOME Jatobá, casamento\"", comando)


class Pagina(Base):
    def dados_da(self, texto):
        return json.loads(texto.split('id="dados">')[1].split("</script>")[0])

    def test_mesmas_buscas_do_texto(self):
        saida = Path(self.tmp.name) / "links.html"
        self.assertIn("Página pronta", self.roda("--dados", str(EXEMPLO), "--pagina", "--quantos", "7", "--saida", str(saida)))
        d = self.dados_da(saida.read_text("utf-8"))
        self.assertEqual(len(d["papeis"]), 7)
        self.assertGreater(d["total"], 7)
        texto = self.roda("--dados", str(EXEMPLO), "--quantos", "7")
        self.assertEqual([b["url"] for p in d["papeis"] for b in p["buscas"]], re.findall(r"^      (https\S+)$", texto, re.M))
        self.assertEqual(d["papeis"][0]["buscas"][0]["onde"], "FamilySearch, registros")

    def test_a_busca_da_ficha_tambem_vai(self):
        saida = Path(self.tmp.name) / "links.html"
        self.roda("--nome", "Rita Curió", "--nasceu", "1880", "--pagina", "--saida", str(saida))
        d = self.dados_da(saida.read_text("utf-8"))
        self.assertEqual((d["fichas"][0]["titulo"], d["fichas"][0]["procurei"], d["fichas"][0]["buscas"][0]["onde"]),
                         ("Alguém já fez a ficha de Rita Curió?", "Rita Curió, ficha na árvore coletiva", "FamilySearch, árvore"))
        self.assertEqual((len(d["papeis"]), d["total"], d["papeis"][0]["procurei"]), (2, 2, "Rita Curió, nascimento"))  # a ficha não conta como papel que falta

    def test_texto_da_familia_nao_vira_codigo(self):
        ruim = "Bento </script><script>alert(1)</script> Jatobá"
        self.grava({**BENTO, "nome": ruim})
        saida = Path(self.tmp.name) / "links.html"
        self.roda("--pagina", "--saida", str(saida))
        self.assertNotIn("<script>alert", saida.read_text("utf-8"))
        self.assertIn(ruim, self.dados_da(saida.read_text("utf-8"))["papeis"][0]["titulo"])

    def test_onde_grava(self):
        self.grava(BENTO)
        with self.assertRaisesRegex(SystemExit, "--saida"):
            self.roda("--pagina")


if __name__ == "__main__":
    unittest.main()
