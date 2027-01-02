"""lancar.py: o que falta levar para o FamilySearch. As famílias são inventadas."""
import contextlib
import io
import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "ferramentas"))
import arquivos  # noqa: E402
import faltam  # noqa: E402
import lancar  # noqa: E402

EXEMPLO = RAIZ / "exemplo" / "arvore" / "dados"
LUGARES = [{"slug": "ipe", "nome": "Vila do Ipê", "regiao": "Bahia"}, {"slug": "porto", "nome": "Porto", "regiao": "Portugal"}]
CODIGO = "ABCD" + "-123"  # inventado, e montado aqui para o confere.py não tomar por ficha de verdade


def ficha(pos, nome, nasc=None, morte=None, nivel="provado", **mais):
    return {"pos": pos, "nome": nome, "nivel": nivel, **({"nasc": nasc} if nasc else {}), **({"morte": morte} if morte else {}), **mais}


def papel(slug, tipo, titulo, ano, *papeis, **mais):
    return {"slug": slug, "tipo": tipo, "titulo": titulo, "ano": ano, "papeis": [{"pos": pos, "papel": o_que} for pos, o_que in papeis], **mais}


BENTO = ficha(2, "Bento Jatobá", {"ano": 1880, "texto": "12/05/1880", "lugar": "ipe"}, {"ano": 1950, "texto": "03/08/1950", "lugar": "ipe"})
CLARA = ficha(1, "Clara Jatobá", {"ano": 1948}, vivo=True)
BATISMO = papel("batismo-bento", "batismo", "Batismo de Bento Jatobá", 1880, (2, "batizado"), (4, "pai do batizado"), data="20/05/1880", lugar="ipe", lido="foto", link="https://exemplo.org/livro-3")


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.casa = Path(self.tmp.name)
        self.dados, self.diario = self.casa / "dados", self.casa / "LANCAMENTOS.md"
        self.dados.mkdir()
        faz = mock.patch.object(faltam, "HOJE", 2026)
        faz.start()
        self.addCleanup(faz.stop)

    def grava(self, *pessoas, documentos=()):
        for nome, conteudo in (("pessoas", {"pessoas": pessoas}), ("documentos", {"documentos": documentos}), ("lugares", {"lugares": LUGARES})):
            (self.dados / f"{nome}.json").write_text(json.dumps(conteudo, ensure_ascii=False), "utf-8")

    def fila(self, *pessoas, documentos=(), diario=""):
        self.grava(*pessoas, documentos=documentos)
        return lancar.Fila(self.dados, diario, hoje=2026)

    def roda(self, *args):
        saida = io.StringIO()
        with contextlib.redirect_stdout(saida):
            lancar.main([*args, "--dados", str(self.dados), "--diario", str(self.diario)])
        return saida.getvalue()

    def itens(self, fila, pos):
        return {i["codigo"]: i for i in fila.pessoas[pos]}


class Datas(unittest.TestCase):
    def test_por_extenso(self):
        for texto, ano, quer in (("12/05/1880", 1880, "12 de maio de 1880"), ("01/03/1880, em casa", 1880, "1º de março de 1880"), ("1880", None, "1880"), ("", 1880, "1880"),
                                 ("antes de 1907", 1906, "antes de 1907"), ("por volta de 1873", 1873, "por volta de 1873"), ("", None, ""),
                                 ("1880 ou 1885", 1880, "entre 1880 e 1885"), ("década de 1880", 1880, "entre 1880 e 1889"), ("a partir de 1880", 1880, "depois de 1880")):
            with self.subTest(texto=texto):
                self.assertEqual(lancar.data(texto, ano), quer)


class NaFila(Base):
    def test_exemplo(self):
        f = lancar.Fila(EXEMPLO, hoje=2026)
        self.assertEqual((len(f.pessoas), len(f.a.vivas), f.pistas), (20, 3, 1))
        tudo = json.dumps(f.pessoas, ensure_ascii=False)
        for p in json.loads((EXEMPLO / "pessoas.json").read_text("utf-8"))["pessoas"]:
            if p.get("vivo") is True:
                self.assertNotIn(p["nome"], tudo)

    def test_dado_com_papel_e_provado_e_sem_papel_e_provavel(self):
        i = self.itens(self.fila(CLARA, BENTO, documentos=[BATISMO]), 2)
        self.assertEqual((i["D1"]["titulo"], i["D1"]["grupo"], dict(i["D1"]["campos"])["Data"]), ("Nascimento de Bento Jatobá", "A", "12 de maio de 1880"))
        self.assertIn("Batismo de Bento Jatobá", dict(i["D1"]["campos"])["Motivo"])
        self.assertEqual(dict(i["D1"]["campos"])["Local"], "Vila do Ipê, Bahia, Brasil")
        self.assertEqual((i["D2"]["titulo"], i["D2"]["grupo"]), ("Falecimento de Bento Jatobá", "B"))
        self.assertIn("ainda sem papel", dict(i["D2"]["campos"])["Motivo"])

    def test_o_papel_vira_fonte_na_ficha_de_cada_citado(self):
        f = self.fila(CLARA, BENTO, ficha(4, "Tomé Jatobá", {"ano": 1850}, {"ano": 1910}), documentos=[BATISMO])
        dele, do_pai = (dict(next(i for i in f.pessoas[q] if i["tipo"] == "fonte")["campos"]) for q in (2, 4))
        self.assertEqual(dele["Título"], "Batismo de Bento Jatobá, Vila do Ipê, 20/05/1880")
        self.assertEqual((dele["Marcar"], do_pai["Marcar"]), ("nome, sexo e batismo", "nome"))
        self.assertIn("Lido na imagem do original.", dele["Citação"])
        self.assertIn("Tomé Jatobá aparece como pai do batizado.", do_pai["Citação"])

    def test_pessoa_viva_nao_aparece(self):
        nasc = papel("nasc-clara", "nascimento", "Nascimento de Clara Jatobá", 1948, (1, "registrada"), (2, "pai"), data="02/02/1948")
        obito = papel("obito-bento", "óbito", "Óbito de Bento Jatobá", 1950, (2, "falecido"), (1, "filha"), data="04/08/1950", link="https://exemplo.org/obito", transcricao="Deixa a filha Clara Jatobá")
        bento = {**BENTO, "historia": ["Bento ensinou a filha Clara Jatobá a ler."], "fatos": [{"ano": 1949, "texto": "Muda para o Porto com Clara Jatobá", "lugar": "porto"}]}
        f = self.fila(CLARA, bento, documentos=[nasc, obito])
        tudo = json.dumps(f.pessoas, ensure_ascii=False)
        self.assertNotIn("Clara", tudo)
        fontes = [i for i in f.pessoas[2] if i["tipo"] == "fonte"]
        self.assertEqual([i["titulo"] for i in fontes], ["Fonte: Óbito de Bento Jatobá, 04/08/1950"])  # o registro dela não entra
        self.assertNotIn("Endereço", dict(fontes[0]["campos"]))
        self.assertIn("gente viva", fontes[0]["dica"])
        self.assertEqual(f.escondidos, 1)

    def test_parente_vivo_de_qualquer_arquivo_nao_aparece(self):
        """O primo de parentes.json, quem foi anotado na página, o outro pai de um meio-irmão, e os apelidos deles."""
        clara = {**CLARA, "irmaos": [{"nome": "Davi Jatobá", "vivo": True, "lado": "mae", "outros_nomes": ["Vivi Jatobá"], "outro_lado": [{"pos": 2, "nome": "Hugo Cedro", "vivo": True}, {"pos": 4, "nome": "Abel Cedro", "anos": "1825 a 1890"}]}]}
        for arquivo, l in (("parentes", [{"slug": "ivo", "nome": "Ivo Peroba", "vivo": True, "outros_nomes": ["Vovô Pitanga"], "filho_de": ["p2", "?"]}, {"slug": "elza", "nome": "Elza Umbu", "anos": "1820 a 1890", "casou_com": ["p2"]}]),
                           ("anotados-tia", [{"slug": "lia", "nome": "Lia Mangaba", "vivo": True, "casou_com": ["ivo"]}])):
            (self.dados / f"{arquivo}.json").write_text(json.dumps({"parentes": l}, ensure_ascii=False), "utf-8")
        nomes = ("Davi Jatobá", "Vivi Jatobá", "Hugo Cedro", "Ivo Peroba", "Vovô Pitanga", "Lia Mangaba")
        fila = self.fila(clara, {**BENTO, "historia": [f"Bento ensinou {n} a ler." for n in (*nomes, "Abel Cedro", "Elza Umbu")]})
        tudo = json.dumps(fila.pessoas, ensure_ascii=False, default=str)
        for n in nomes:
            self.assertNotIn(n, tudo)
            self.assertNotIn(n, fila.esconde.texto(f"Bento ensinou {n} a ler."))
        for n in ("Abel Cedro", "Elza Umbu"):  # já morreram: o nome fica
            self.assertIn(n, fila.esconde.texto(f"Bento ensinou {n} a ler."))

    def test_quem_so_aparece_num_papel_recente_tambem_pode_estar_vivo(self):
        def fontes(ano, *outros):
            d = papel("x", outros[0], f"{outros[0].title()} de Otília Cambuci e Bento Jatobá", ano, (2, outros[1]))
            d["papeis"].append({"nome": "Otília Cambuci", "papel": outros[2]})
            return [dict(i["campos"]) for i in self.fila(CLARA, BENTO, documentos=[d]).pessoas[2] if i["tipo"] == "fonte"]
        self.assertEqual(fontes(1940, "nascimento", "pai", "registrada"), [])  # ela pode estar viva: o registro é dela
        self.assertEqual(fontes(1940, "casamento", "pai da noiva", "noiva"), [])
        self.assertEqual(fontes(1940, "casamento", "noivo", "noiva")[0]["Título"], "Casamento de outra pessoa e Bento Jatobá, 1940")  # ele morreu, e o casamento também é dele
        self.assertIn("Otília Cambuci", fontes(1905, "casamento", "noivo", "noiva")[0]["Título"])
        self.assertIn("Otília Cambuci", fontes(1940, "óbito", "declarante", "falecida")[0]["Título"])

    def test_papel_novo_vai_sem_a_transcricao(self):
        def citacao(ano):
            f = self.fila(CLARA, BENTO, documentos=[papel("x", "batismo", "Papel", ano, (2, "batizado"), transcricao="Aos doze dias")])
            return dict(next(i for i in f.pessoas[2] if i["tipo"] == "fonte")["campos"])["Citação"]
        self.assertIn("Aos doze dias", citacao(1880))
        self.assertNotIn("Aos doze dias", citacao(1930))

    def test_pista_nao_entra_nem_quem_esta_acima_dela(self):
        f = self.fila(CLARA, BENTO, ficha(4, "Tomé Jatobá", nivel="pista", morte={"ano": 1910}), ficha(8, "Zeferino Jatobá", morte={"ano": 1880}))
        self.assertEqual((sorted(f.pessoas), f.pistas), ([2], 2))

    def test_provavel_leva_alerta(self):
        tome = ficha(4, "Tomé Jatobá", nivel="provavel", morte={"ano": 1910}, passo={"por_que": "Mesma vila.", "contra": "Há outro Tomé.", "falta": "O casamento."})
        i = self.itens(self.fila(CLARA, BENTO, tome), 4)
        self.assertEqual({x["grupo"] for x in i.values()}, {"B"})
        self.assertIn("Pesa contra: Há outro Tomé. Falta: O casamento.", dict(i["A"]["campos"])["Texto"])

    def test_o_que_e_do_filho_nao_vira_evento_do_pai(self):
        fatos = [{"ano": 1901, "texto": "Batiza o filho Tomé"}, {"ano": 1880, "texto": "Nasce na Vila do Ipê"}, {"ano": 1880, "data": "20/05/1880", "texto": "É batizado na igreja"},
                 {"ano": 1900, "texto": "Casa com Rita Curió"}, {"ano": 1920, "texto": "Nomeado guarda da estação"}]
        f = self.fila(CLARA, {**BENTO, "fatos": fatos})
        self.assertEqual([i["titulo"] for i in f.pessoas[2] if i["tipo"] == "evento"], ["Casamento com Rita Curió", "Ocupação: Nomeado guarda da estação"])
        self.assertEqual([i["titulo"] for i in f.pessoas[2] if i["letra"] == "D"], ["Nascimento de Bento Jatobá", "Falecimento de Bento Jatobá", "Batismo de Bento Jatobá"])

    def test_ligacao_pelo_codigo_e_ficha_que_ja_existe(self):
        rosa = ficha(5, "Rosa Curió", morte={"ano": 1920}, sexo="F")
        i = self.itens(self.fila(CLARA, {**BENTO, "id": CODIGO}, rosa), 5)
        self.assertEqual((i["P"]["titulo"], i["L"]["titulo"], dict(i["L"]["campos"])["Por número de ID"]), ("Ficha de Rosa Curió", "Ligar como mãe de Bento Jatobá", CODIGO))
        com_codigo = self.itens(self.fila(CLARA, {**BENTO, "id": CODIGO}, {**rosa, "id": "EFGH" + "-456"}), 5)
        self.assertNotIn("P", com_codigo)
        self.assertNotIn("L", com_codigo)

    def test_diario_tira_da_fila_sem_mudar_o_codigo_dos_outros(self):
        linha = "| 1 | 28/12/2026 | Bento Jatobá, sem código | Nascimento de Bento Jatobá | vazio | batismo |"
        f = self.fila(CLARA, BENTO, documentos=[BATISMO], diario="# Diário\n\n| # | Dia | Ficha | Mudança | Antes | Fonte |\n|---|---|---|---|---|---|\n" + linha + "\n")
        self.assertEqual([i["codigo"] for i in f.pessoas[2] if i["feito"]], ["D1"])
        self.assertIn("D2", [i["codigo"] for i in f.faltam(2)])

    def test_xara_no_diario_so_vale_com_os_anos(self):
        filho, pai = {**BENTO, "anos": "1880 a 1950"}, ficha(4, "Bento Jatobá", {"ano": 1850, "texto": "1850"}, {"ano": 1910}, anos="1850 a 1910")
        def feitos(quem):
            f = self.fila(CLARA, filho, pai, diario=f"| 1 | 28/12/2026 | {quem} | Nascimento de Bento Jatobá | vazio | batismo |")
            return [q for q in (2, 4) if any(i["feito"] for i in f.pessoas[q])]
        self.assertEqual(feitos("Bento Jatobá, 1850 a 1910 (sem código)"), [4])
        self.assertEqual(feitos("Bento Jatobá"), [])

    def test_o_que_a_pessoa_le(self):
        self.grava(CLARA, BENTO, documentos=[BATISMO])
        saida = self.roda()
        self.assertIn("1 pessoa tem novidade para o FamilySearch", saida)
        self.assertIn("Bento Jatobá (sem código): ficha nova, 1 ligação, 2 dados, 1 fonte", saida)
        self.assertIn("Ficou de fora: 1 pessoa viva.", saida)
        self.assertIn("Nada foi enviado", saida)

    def test_sem_arvore_diz_o_que_fazer(self):
        with self.assertRaisesRegex(SystemExit, "Monte a árvore antes"):
            self.roda()


class TextoPronto(Base):
    def test_campo_por_campo(self):
        self.grava(CLARA, {**BENTO, "historia": ["Bento nasceu na vila.", "Foi guarda da estação."]}, documentos=[BATISMO])
        saida = self.roda("ficha", "Bento Jatobá")
        for trecho in ("Bento Jatobá (sem código)", "(roteiro ja-existe)", "[D1] Nascimento de Bento Jatobá (provado)", "    Data: 12 de maio de 1880", "    Local: Vila do Ipê, Bahia, Brasil",
                       "    Endereço: https://exemplo.org/livro-3", "    Texto:\n      Bento nasceu na vila.\n      Foi guarda da estação.", "Nada foi enviado"):
            self.assertIn(trecho, saida)

    def test_ficha_que_ja_existe_leva_o_endereco(self):
        self.grava(CLARA, {**BENTO, "id": CODIGO.lower()})
        self.assertIn("https://www.familysearch.org/pt/tree/person/details/" + CODIGO, self.roda("ficha", CODIGO))
        self.grava(CLARA, {**BENTO, "id": "@I12@"})  # veio de um GEDCOM: não é código do site
        self.assertIn("sem código", self.roda("ficha", "Bento"))

    def test_acha_pelo_nome_escrito_de_outro_jeito(self):
        f = self.fila(CLARA, {**BENTO, "outros_nomes": ["Bento do Ipê"]}, ficha(4, "Tomé Jatobá", morte={"ano": 1910}))
        for texto in ("bento jatobá", "Bento Jathobá", "Bento do Ipê", "Bento", "2"):
            with self.subTest(texto=texto):
                self.assertEqual(f.acha(texto), 2)

    def test_xara_e_quem_nao_esta_na_fila(self):
        f = self.fila(CLARA, BENTO, ficha(4, "Bento Jatobá", morte={"ano": 1910}, anos="1850 a 1910"))
        with self.assertRaisesRegex(SystemExit, "Há 2 pessoas assim(.|\\n)*4  Bento Jatobá, 1850 a 1910"):
            f.acha("Bento Jatobá")
        with self.assertRaisesRegex(SystemExit, "não está na fila"):
            f.acha("Clara Jatobá")  # está viva


class PapeisGuardados(Base):
    """O papel que está em arquivos.csv e ninguém pôs na árvore."""

    def fontes(self, *pessoas, documentos=(), pos=2, **campos):
        linha = {**dict.fromkeys(arquivos.COLUNAS, ""), "arquivo": "evidencias/x.jpg", "ano": "1880", "tipo": "batismo", "pessoas": "Bento Jathobá|Tomé Jatobá", "lugar": "Vila do Ipê", "lido": "imagem", **campos}
        self.grava(CLARA, *(pessoas or (BENTO, ficha(4, "Tomé Jatobá", {"ano": 1850}, {"ano": 1910}))), documentos=documentos)
        self.indice = lancar.Fila(self.dados, hoje=2026, indice=[linha])
        return [i for i in self.indice.pessoas[pos] if i["tipo"] == "fonte"]

    def test_vira_fonte_na_ficha_de_cada_um(self):
        dele, do_pai = self.fontes()[0], self.fontes(pos=4)[0]
        self.assertEqual(dele["titulo"], "Fonte: Batismo de Bento Jathobá, Vila do Ipê, 1880")  # como está no papel, e acha com a grafia antiga
        self.assertEqual((dict(dele["campos"])["Marcar"], dict(do_pai["campos"])["Marcar"]), ("nome, sexo e batismo", "nome"))
        self.assertIn("Confira se é mesmo desta pessoa", dele["dica"])
        self.assertIn("Batismo de Bento Jathobá", dict(next(i for i in self.indice.pessoas[2] if i["codigo"] == "D1")["campos"])["Motivo"])

    def test_papel_que_ja_esta_na_arvore_nao_repete(self):
        self.assertEqual(len(self.fontes(BENTO, documentos=[{**BATISMO, "foto": "x.jpg"}])), 1)
        self.assertEqual(len(self.fontes(BENTO, documentos=[BATISMO], link=BATISMO["link"])), 1)

    def test_foto_livro_e_papel_de_outro_tempo_ficam_de_fora(self):
        for campos in ({"tipo": "foto"}, {"tipo": "índice"}, {"ano": "1790"}, {"ano": "2015"}, {"pessoas": "Rita Curió"}):
            with self.subTest(campos=campos):
                self.assertEqual(self.fontes(**campos), [])

    def test_xara_fica_como_provavel(self):
        avo = ficha(4, "Bento Jatobá", {"ano": 1850}, {"ano": 1910})
        i = self.fontes(BENTO, avo, ano="1900", tipo="escritura")[0]
        self.assertEqual(i["grupo"], "B")
        self.assertIn("veja de quem é o papel", i["dica"])

    def test_registro_de_gente_viva_nao_entra(self):
        self.assertEqual(self.fontes(ano="1948", pessoas="Clara Jatobá|Bento Jatobá"), [])
        self.assertEqual(self.fontes(ano="1945", pessoas="Otília Jatobá|Bento Jatobá"), [])  # não está na árvore e pode estar viva
        i = self.fontes(ano="1950", tipo="óbito", pessoas="Bento Jatobá|Clara Jatobá", resumo="Deixa a filha Clara.")[0]
        self.assertNotIn("Clara", json.dumps(i, ensure_ascii=False))

    def test_o_indice_sai_da_pasta_da_familia(self):
        self.dados = self.casa / "arvore" / "dados"
        self.dados.mkdir(parents=True)
        self.grava(CLARA, BENTO)
        arquivos.gravar(self.casa, [{"arquivo": "evidencias/x.jpg", "ano": "c1880", "tipo": "batismo", "pessoas": "Bento Jatobá", "lido": "índice"}])
        saida = self.roda("ficha", "Bento")
        self.assertIn("[F1] Fonte: Batismo de Bento Jatobá, cerca de 1880 (provado)", saida)
        self.assertIn("Visto só no índice ou no resumo, sem abrir a imagem.", saida)


class NoDiario(Base):
    def linhas(self):
        return [x for x in self.diario.read_text("utf-8").splitlines() if x[:3].strip("| ").isdigit()]

    def test_ficha_nova_do_comeco_ao_fim(self):
        self.grava(CLARA, BENTO, documentos=[BATISMO])
        with self.assertRaisesRegex(SystemExit, "Diga o código"):
            self.roda("feito", "Bento", "P")
        self.assertFalse(self.diario.exists())
        saida = self.roda("feito", "Bento", "P", "D1", "--codigo", CODIGO.lower(), "--dia", "28/12/2026")
        self.assertIn("Anotei 2 linhas em LANCAMENTOS.md. De Bento Jatobá faltam 3.", saida)
        self.assertIn('Ponha "id"', saida)
        self.assertEqual(self.linhas(), [f"| 1 | 28/12/2026 | Bento Jatobá ({CODIGO}) | Ficha de Bento Jatobá | não existia |  |",
                                         f"| 2 | 28/12/2026 | Bento Jatobá ({CODIGO}) | Nascimento de Bento Jatobá: 12 de maio de 1880, Vila do Ipê, Bahia, Brasil | vazio | Batismo de Bento Jatobá, Vila do Ipê, 20/05/1880. |"])
        self.assertIn("## Uniões", self.diario.read_text("utf-8"))  # veio de modelos/, com o resto das tabelas
        self.assertIn(CODIGO, self.roda("ficha", "Bento"))  # o código sai do diário
        self.grava(CLARA, {**BENTO, "id": CODIGO}, documentos=[BATISMO])
        self.assertIn("Ligar como pai", self.roda("ficha", "Bento"))  # anotar o código na árvore não apaga a ligação que falta
        self.assertIn("está completa", self.roda("feito", "Bento", "tudo"))
        self.assertEqual([x.split("|")[1].strip() for x in self.linhas()], ["1", "2", "3", "4", "5"])
        self.assertIn("0 pessoas têm novidade", self.roda())

    def test_comentario_no_nome_faz_parte_dele(self):
        for nome in ("Rita Curió (a viúva)", "Rita Curió, a viúva"):
            with self.subTest(nome=nome):
                self.diario.unlink(missing_ok=True)
                viuva = ficha(3, nome, {"ano": 1880, "texto": "12/05/1880"}, {"ano": 1950}, anos="1880 a 1950")
                xara = ficha(5, "Rita Curió", {"ano": 1850, "texto": "1850"}, {"ano": 1910}, anos="1850 a 1910")
                self.grava(CLARA, BENTO, viuva, xara)
                self.roda("feito", nome, "P", "D1", "--codigo", CODIGO)
                f = lancar.Fila(self.dados, self.diario.read_text("utf-8"), hoje=2026)
                self.assertEqual([i["codigo"] for i in f.pessoas[3] if i["feito"]], ["P", "D1"])
                self.assertEqual((f.codigo(3), f.codigo(5)), (CODIGO, ""))  # a linha da viúva não é da outra Rita

    def test_ficha_que_outro_parente_ja_tinha_feito(self):
        self.grava(CLARA, BENTO)
        self.roda("feito", "Bento", "P", "--ja-estava", "--codigo", CODIGO)
        self.assertIn(CODIGO, self.roda("ficha", "Bento"))
        with self.assertRaisesRegex(SystemExit, "O que havia antes em D1"):  # não é ficha vazia: pode haver data lá
            self.roda("feito", "Bento", "D1")
        self.grava(CLARA, {**BENTO, "id": CODIGO})
        self.assertIn("Ligar como pai", self.roda("ficha", "Bento"))

    def test_ficha_que_ja_existia_exige_o_valor_de_antes(self):
        self.grava(CLARA, {**BENTO, "id": CODIGO}, documentos=[BATISMO])
        with self.assertRaisesRegex(SystemExit, "O que havia antes em D1. Repita com --antes"):
            self.roda("feito", "Bento", "D1", "F1")
        self.assertFalse(self.diario.exists())
        self.roda("feito", "Bento", "D1", "F1", "--antes", "cerca de 1879 | sem lugar")
        self.assertIn("| cerca de 1879 / sem lugar |", self.linhas()[0])  # a barra quebraria a tabela
        self.assertIn("| sem esta fonte |", self.linhas()[1])

    def test_dado_que_mudou_volta_para_a_fila(self):
        velho = {**BENTO, "id": CODIGO, "nasc": {"ano": 1879, "texto": "por volta de 1879"}, "historia": ["Bento foi guarda."]}
        self.grava(CLARA, velho)
        self.roda("feito", "Bento", "D1", "H", "--antes", "vazio")
        self.assertNotIn("Mudou", self.roda())
        self.assertNotIn("[D1]", self.roda("ficha", "Bento"))
        self.grava(CLARA, {**velho, "nasc": BENTO["nasc"], "historia": ["Bento foi guarda da estação."]}, documentos=[BATISMO])  # acharam o batismo
        saida = self.roda()
        self.assertIn('  Nascimento de Bento Jatobá: no site "por volta de 1879", agora "12 de maio de 1880, Vila do Ipê, Bahia, Brasil"', saida)
        self.assertIn("  Breve história de Bento Jatobá\n", saida)
        for recado in ('Mudou. No site está "por volta de 1879", segundo o diário.', "Mudou. O texto que está no site é mais antigo que este."):
            self.assertIn(recado, self.roda("ficha", "Bento"))
        self.roda("feito", "Bento", "D1", "H")  # o valor de antes sai do diário
        self.assertIn("| por volta de 1879 |", self.linhas()[2])
        self.assertNotIn("Mudou", self.roda())

    def test_linha_escrita_a_mao_sem_o_valor_continua_valendo(self):
        i = self.fila(CLARA, BENTO, diario="| 1 | 28/12/2026 | Bento Jatobá | Nascimento de Bento Jatobá | vazio | livro |").pessoas[2]
        self.assertEqual([(x["feito"], x["mudou"]) for x in i if x["codigo"] == "D1"], [(True, "")])

    def test_ja_estava_sai_da_fila(self):
        self.grava(CLARA, {**BENTO, "id": CODIGO})
        self.roda("feito", "Bento", "d2", "--ja-estava")
        self.assertIn("já estava assim", self.linhas()[0])
        self.assertNotIn("[D2]", self.roda("ficha", "Bento"))

    def test_diario_que_a_pessoa_ja_tinha(self):
        self.grava(CLARA, {**BENTO, "id": CODIGO})
        antigo = "\ufeff# Meu diário\n\nNão apague.\n\n| # | Dia | Ficha | Mudança | Antes | Fonte |\n|---|---|---|---|---|---|\n| 7 | 01/12/2026 | Rita Curió | Nome | vazio | livro |\n\n## Uniões\n| Dia | Ficou |\n|---|---|\n"
        self.diario.write_text(antigo, "utf-8")
        self.roda("feito", "Bento", "D1", "--antes", "vazio")
        novo = self.diario.read_text("utf-8")
        self.assertEqual([x.split("|")[1].strip() for x in self.linhas()], ["7", "8"])
        self.assertLess(novo.index("| 8 |"), novo.index("## Uniões"))
        self.assertIn("Não apague.", novo)
        self.diario.write_text("Anotações soltas, sem tabela.\n", "utf-8")
        self.roda("feito", "Bento", "D1", "--antes", "vazio")
        self.assertTrue(self.diario.read_text("utf-8").startswith("Anotações soltas, sem tabela.\n\n| # | Dia |"))

    def test_sem_arvore_nao_cria_pasta(self):
        self.diario = self.casa / "minha-familia" / "LANCAMENTOS.md"
        with self.assertRaisesRegex(SystemExit, "Monte a árvore antes"):
            self.roda("feito", "Bento", "D1")
        self.assertFalse(self.diario.parent.exists())

    def test_pedido_errado_nao_escreve_nada(self):
        self.grava(CLARA, {**BENTO, "id": CODIGO})
        for args, recado in ((("Bento", "D9"), "não há D9. Há: "), (("Clara", "D1"), "não está na fila"), (("Bento", "D1", "--antes", "x", "--codigo", "12"), "não parece um código")):
            with self.subTest(args=args), self.assertRaisesRegex(SystemExit, recado):
                self.roda("feito", *args)
        self.assertFalse(self.diario.exists())


class Pagina(Base):
    def dados_da(self, fila):
        texto = lancar.pagina(fila)
        return json.loads(texto.split('id="dados">')[1].split("</script>")[0])

    def test_so_o_que_esta_na_fila(self):
        d = self.dados_da(lancar.Fila(EXEMPLO, hoje=2026))
        self.assertEqual(len(d["pessoas"]), 20)
        for p in json.loads((EXEMPLO / "pessoas.json").read_text("utf-8"))["pessoas"]:
            if p.get("vivo") is True:
                self.assertNotIn(p["nome"], json.dumps(d, ensure_ascii=False))
        self.assertIn("Ficou de fora: 3 pessoas vivas, 1 pista.", d["resumo"])
        self.assertNotIn("roteiro", json.dumps(d, ensure_ascii=False))  # quem lê a página não conhece os roteiros

    def test_quando_a_pagina_pergunta_o_que_havia_antes(self):
        def antes(**mais):
            return {i["codigo"]: i["antes"] for i in self.dados_da(self.fila(CLARA, {**BENTO, **mais}, documentos=[BATISMO]))["pessoas"][0]["itens"]}
        self.assertEqual(set(antes().values()), {False})  # a ficha é nova: não havia nada
        self.assertEqual({c for c, x in antes(id=CODIGO).items() if x}, {"D1", "D2"})

    def test_texto_da_familia_nao_vira_codigo(self):
        ruim = "</script><script>alert(1)</script>"
        f = self.fila(CLARA, {**BENTO, "historia": [ruim]})
        self.assertNotIn(ruim, lancar.pagina(f))
        self.assertIn(ruim, json.dumps(self.dados_da(f)["pessoas"], ensure_ascii=False))

    def test_onde_grava(self):
        self.grava(CLARA, BENTO)
        with self.assertRaisesRegex(SystemExit, "--saida"):
            self.roda("pagina")
        self.assertIn("Página pronta", self.roda("pagina", "--saida", str(self.casa / "lancar.html")))
        self.assertIn("Bento Jatobá", (self.casa / "lancar.html").read_text("utf-8"))


if __name__ == "__main__":
    unittest.main()
