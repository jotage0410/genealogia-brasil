"""faltam.py: que papel falta de cada pessoa. As famílias são inventadas."""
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
import buscas  # noqa: E402
import faltam  # noqa: E402
import nomes  # noqa: E402
import tabela_csv  # noqa: E402

EXEMPLO = RAIZ / "exemplo" / "arvore" / "dados"
LUGARES = [{"slug": "ipe", "nome": "Vila do Ipê", "regiao": "Bahia"}, {"slug": "porto", "nome": "Porto", "regiao": "Portugal"}]


def ficha(pos, nome, nasc=None, morte=None, nivel="provado", lugar="ipe", **mais):
    return {"pos": pos, "nome": nome, "nivel": nivel, **({"nasc": {"ano": nasc, "lugar": lugar}} if nasc else {}), **({"morte": {"ano": morte, "lugar": lugar}} if morte else {}), **mais}


def busca(**campos):
    return {**dict.fromkeys(buscas.COLUNAS, ""), "dia": "2026-12-01", "onde": "FamilySearch, filme 004700000", "como": "imagem", "li": "tudo", **campos}


def papel(**campos):
    return {**dict.fromkeys(arquivos.COLUNAS, ""), **campos}


def roda(*args):
    saida = io.StringIO()
    with contextlib.redirect_stdout(saida):
        faltam.main(list(args))
    return saida.getvalue()


class Faltam(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.dados = Path(self.tmp.name)

    def le(self, pessoas, documentos=(), indice=(), diario=(), **familia):
        for nome, conteudo in (("pessoas", {"pessoas": pessoas}), ("documentos", {"documentos": list(documentos)}), ("lugares", {"lugares": LUGARES}), ("familia", familia)):
            (self.dados / f"{nome}.json").write_text(json.dumps(conteudo, ensure_ascii=False), "utf-8")
        return faltam.da_arvore(self.dados, indice, diario, hoje=2026)

    def item(self, r, pos, fato):
        return next((i for i in r["papeis"] if (i["pos"], i["fato"]) == (pos, fato)), None)

    def bento(self, **mais):
        return [ficha(1, "Clara Jatobá", vivo=True), ficha(2, "Bento Jatobá", 1901, 1970, **mais)]

    def test_exemplo(self):
        r = faltam.da_arvore(EXEMPLO, hoje=2026)
        self.assertEqual((len(r["pessoas"]), r["vivos"]), (21, 3))
        self.assertEqual(r["papeis"][0]["titulo"], "Registro de nascimento de Nestor Sabiá")
        self.assertEqual(r["papeis"][0]["situacao"], "indice")  # só há o resumo do batismo
        gaspar = self.item(r, 18, "casamento")
        self.assertNotEqual(gaspar["de"], 1926, "1926 é o casamento da filha, em que ele foi testemunha")

    def test_papel_de_quem_esta_em_dois_ramos_conta_nas_duas_posicoes(self):
        """O papel cita a segunda posição de quem está em dois ramos, e vale para a primeira."""
        gente = [{"pos": 1, "nome": "Zelda Ximbica", "vivo": True}, ficha(2, "Tomé Jatobá", 1900, 1970), ficha(3, "Rita Curió", 1905, 1980), ficha(4, "Bento Jatobá", 1870, 1930), ficha(6, "Bento Jatobá", 1870, 1930, mesmo_que=4)]
        docs = [{"slug": "b", "titulo": "Batismo de Bento", "tipo": "batismo", "ano": 1870, "lido": "foto", "papeis": [{"pos": 6, "papel": "o batizado"}, "solto", {"pos": None}]}]
        r = self.le(gente, docs)
        self.assertEqual({p["pos"]: p["papeis"].get("nascimento") for p in r["pessoas"]}, {2: "nunca", 3: "nunca", 4: "tem"})

    def test_gente_viva_nao_aparece_nem_a_que_pode_estar_viva(self):
        r = self.le([ficha(1, "Clara Jatobá", vivo=True), ficha(2, "Tomé Jatobá", 1950), ficha(3, "Rita Curió", 1930, 1990), ficha(4, "Bento Jatobá", 1901, 1970)])
        texto = json.dumps(r, ensure_ascii=False)
        self.assertEqual(r["vivos"], 2)
        for nome in ("Clara", "Tomé", "1950"):
            self.assertNotIn(nome, texto)
        self.assertIsNone(self.item(r, 3, "casamento"), "o marido dela pode estar vivo")
        self.assertIsNone(self.item(self.le([*self.bento(), ficha(4, "Tomé Jatobá", 1920, 1990), ficha(5, "Ana Ipê", 1925, vivo=True)]), 4, "casamento"), "a mulher dele está viva")
        self.assertNotIn("filho", self.item(r, 4, "casamento")["como"], "a data do filho vivo não pode sair na conta")
        irmaos = [{"nome": "Davi Jatobá", "anos": "nasceu em 1921"}, {"nome": "Elza Jatobá", "anos": "1923 a 1999"}]
        r = self.le([ficha(1, "Clara Jatobá", vivo=True), ficha(2, "Bento Jatobá", 1925, 1970, irmaos=irmaos), ficha(4, "Tomé Jatobá", 1890, 1960)])
        self.assertEqual(self.item(r, 4, "casamento")["ate"], 1924)  # conta com Elza, que morreu. Davi pode estar vivo e não entra

    def test_papel_que_segura_mais_gente_vem_primeiro(self):
        r = self.le([*self.bento(), ficha(3, "Rita Curió", 1903, 1980), ficha(4, "Tomé Jatobá", 1870, 1930, nivel="provavel"), ficha(5, "Ana Ipê", 1875, 1940),
                     ficha(8, "Caetano Jatobá", 1840, 1900), ficha(16, "Ciro Jatobá", 1800, 1870), ficha(6, "João Curió", 1870, 1920, nivel="provavel"), ficha(7, "Rosa Sabiá", 1875, 1930)])
        primeiro = r["papeis"][0]
        self.assertEqual((primeiro["pos"], primeiro["fato"]), (2, "nascimento"))
        self.assertEqual((primeiro["peso"], self.item(r, 3, "nascimento")["peso"]), (7, 6))  # Tomé segura dois acima, e João ninguém; mas do lado dela faltam mais nomes
        self.assertIn("Tomé Jatobá (provável, com 2 acima)", " ".join(primeiro["porque"]))
        self.assertEqual(self.item(r, 8, "nascimento")["antes"], "Tomé Jatobá")  # antes de subir por Caetano, confirme Tomé

    def test_batismo_em_casa_ainda_deixa_o_registro_civil_que_diz_os_avos(self):
        batismo = {"slug": "b", "titulo": "Batismo de Bento", "tipo": "batismo", "ano": 1901, "lido": "foto", "papeis": [{"pos": 2, "papel": "o batizado"}, {"pos": 4, "papel": "pai"}]}
        r = self.le([*self.bento(), ficha(4, "Tomé Jatobá", 1870, 1930)], [batismo])
        i = self.item(r, 2, "nascimento")
        self.assertTrue(i["extra"])
        self.assertIn("os avós", i["frase"])
        self.assertEqual(r["pessoas"][0]["papeis"]["nascimento"], "tem")
        self.assertEqual(self.item(r, 4, "nascimento")["situacao"], "nunca", "o batismo do filho não é o papel do pai")

    def test_so_resumo_nao_conta_como_lido(self):
        obito = {"slug": "o", "titulo": "Óbito de Bento", "tipo": "óbito", "ano": 1970, "lido": "resumo", "papeis": [{"pos": 2, "papel": "o falecido"}]}
        self.assertEqual(self.item(self.le(self.bento(), [obito]), 2, "óbito")["situacao"], "indice")
        self.assertIsNone(self.item(self.le(self.bento(), [{**obito, "lido": "foto"}]), 2, "óbito"))
        nascimento = {"slug": "n", "titulo": "Registro", "tipo": "nascimento", "ano": 1901, "lido": "foto"}
        for papel in ("o registrado", "quem nasceu", "quem foi batizado"):
            self.assertIsNone(self.item(self.le(self.bento(), [{**nascimento, "papeis": [{"pos": 2, "papel": papel}]}]), 2, "nascimento"), papel)
        self.assertIsNotNone(self.item(self.le(self.bento(), [{**nascimento, "papeis": [{"pos": 2, "papel": "quem registrou"}]}]), 2, "nascimento"), "quem registrou só declarou")
        for papel in ("quem morreu", "quem já faleceu", "o finado"):
            self.assertIsNone(self.item(self.le(self.bento(), [{**obito, "lido": "foto", "papeis": [{"pos": 2, "papel": papel}]}]), 2, "óbito"), papel)

    def test_o_diario_muda_a_situacao(self):
        casos = {"zero": busca(procurei="batismo de Bento Jatobá", anos="1900-1902", resultado="não achei"),
                 "metade": busca(procurei="Bento Jathobá", anos="1901", li="imagens 1 a 30", falta="31 a 50", resultado="não achei"),
                 "achado": busca(procurei="nascimento de Bento Jatobá", resultado="achei, imagem 33"),
                 "nunca": busca(procurei="batismo de Rita Jatobá", anos="1901", resultado="não achei")}
        for esperado, b in casos.items():
            self.assertEqual(self.item(self.le(self.bento(), diario=[b]), 2, "nascimento")["situacao"], esperado, b["procurei"])
        self.assertEqual(self.item(self.le(self.bento(), diario=[busca(procurei="Bento Jatobá", anos="1840-1850", resultado="não achei")]), 2, "nascimento")["situacao"], "nunca", "outros anos")
        self.assertEqual(self.item(self.le(self.bento(), diario=[busca(procurei="óbito de Bento Jatobá", resultado="erro, fora do ar")]), 2, "óbito")["situacao"], "metade")

    def test_frase_que_o_guia_manda_anotar_nao_e_achado(self):
        for resultado, falta, quer in (("não está no livro", "", "zero"), ("não localizado", "", "zero"), ("não foi encontrado", "", "zero"), ("não deu para ver", "abril a agosto de 1901", "metade")):
            i = self.item(self.le(self.bento(), diario=[busca(procurei="batismo de Bento Jatobá", anos="1900-1902", falta=falta, resultado=resultado)]), 2, "nascimento")
            self.assertEqual(i["situacao"], quer, i["frase"])

    def janela(self, fato, *pessoas, pos=2):
        i = self.item(self.le([ficha(1, "Clara Jatobá", vivo=True), *pessoas]), pos, fato)
        return i["de"], i["ate"], faltam.quando(i)

    def test_data_com_limite_nao_vira_folga_de_cinco_anos(self):
        def bento(nasc, morte, **mais):
            return {"pos": 2, "nome": "Bento Jatobá", "nivel": "provado", "nasc": nasc, "morte": morte, **mais}
        for texto, ano, quer in (("entre 1860 e 1895", 1895, (1860, 1895, "entre 1860 e 1895, pela data da ficha")), ("antes de 1880", 1880, (1830, 1880, "entre 1830 e 1880, a ficha só diz até quando")),
                                 ("depois de 1880", 1880, (1880, 1930, "entre 1880 e 1930, a ficha só diz desde quando")), ("por volta de 1880", 1880, (1875, 1885, "por volta de 1880")), ("1880", 1880, (1880, 1880, "1880"))):
            with self.subTest(nascimento=texto):
                self.assertEqual(self.janela("nascimento", bento({"ano": ano, "texto": texto}, {"ano": 1950})), quer)
        for texto, ano, quer in (("entre 1910 e 1930", 1930, (1910, 1930)), ("antes de 1921", 1921, (1850, 1921)), ("depois de 1880", 1880, (1880, 1950)), ("por volta de 1921", 1921, (1916, 1926)), ("1921", 1921, (1921, 1921))):
            with self.subTest(morte=texto):
                self.assertEqual(self.janela("óbito", bento({"ano": 1850}, {"ano": ano, "texto": texto}))[:2], quer)
        igreja = self.item(self.le([ficha(1, "Clara Jatobá", vivo=True), bento({"ano": 1895, "texto": "entre 1860 e 1895"}, {"ano": 1950})]), 2, "nascimento")
        self.assertIn("igreja (batismo) e, de 1889 em diante, cartório", igreja["onde"])
        self.assertEqual(self.janela("nascimento", {"pos": 2, "nome": "Bento Jatobá", "nivel": "provado", "anos": "antes de 1880, morreu em 1921"})[:2], (1830, 1880), "a data também pode vir só no resumo")

    def test_o_filho_mais_velho_fecha_o_lado_aberto(self):
        def avo(nasc, morte):
            return ficha(2, "Tomé Jatobá", 1900, 1970), {"pos": 4, "nome": "Bento Jatobá", "nivel": "provado", "nasc": nasc, "morte": morte}
        self.assertEqual(self.janela("nascimento", *avo({"ano": 1880, "texto": "antes de 1880"}, {"ano": 1950}), pos=4)[:2], (1850, 1880))
        self.assertEqual(self.janela("nascimento", *avo({"ano": 1860, "texto": "depois de 1860"}, {"ano": 1950}), pos=4)[:2], (1860, 1885))
        self.assertEqual(self.janela("óbito", *avo({"ano": 1860}, {"ano": 1921, "texto": "antes de 1921"}), pos=4)[:2], (1900, 1921))
        # "antes de 1895" não prova que ele só fez 14 anos em 1909
        self.assertEqual(self.janela("casamento", *avo({"ano": 1895, "texto": "antes de 1895"}, {"ano": 1950}), pos=4)[:2], (1880, 1901))
        self.assertEqual(self.janela("casamento", *avo({"ano": 1895, "texto": "entre 1870 e 1895"}, {"ano": 1950}), pos=4)[:2], (1884, 1901))

    def test_casamento_com_limite_abre_o_periodo(self):
        for data, quer in (("antes de 1899", (1879, 1899)), ("entre 1890 e 1899", (1890, 1899)), ("depois de 12/05/1899", (1899, 1919)), ("por volta de 1899", (1894, 1904)),
                           ("12/05/1899", (1899, 1899)), (None, (1899, 1899))):
            with self.subTest(data=data):
                casa = ficha(2, "Bento Jatobá", 1870, 1950, fatos=[{"ano": 1899, "data": data, "texto": "Casa com Rita Curió."}])
                self.assertEqual(self.janela("casamento", casa)[:2], quer)

    def test_achado_de_outra_pessoa_da_mesma_linha_nao_vale(self):
        for procurei, resultado, quer in (("batismos: Bento Jatobá; Rita Curió", "achei Rita Curió, imagem 12", "metade"), ("batismos: Bento Jatobá, Rita Curió, Tomé Umbu", "achei o de Rita Curió", "metade"),
                                          ("batismos: Bento Jatobá; Rita Curió", "achei Bento Jathobá, imagem 12", "achado"), ("batismos: Bento Jatobá; Rita Curió", "não achei", "zero"),
                                          ("batismo de Bento Jatobá", "achei, imagem 12", "achado"), ("batismo de Bento Jatobá, filho de Simão Jatobá e Rita Curió", "achei, imagem 12", "achado")):
            with self.subTest(procurei=procurei, resultado=resultado):
                i = self.item(self.le(self.bento(), diario=[busca(procurei=procurei, anos="1900-1902", resultado=resultado)]), 2, "nascimento")
                self.assertEqual(i["situacao"], quer, i["frase"])
                self.assertEqual("Confira se esta foi achada" in i["frase"], quer == "metade")

    def test_grafias_da_mesma_pessoa_nao_sao_varias_pessoas(self):
        for procurei, quer in (("batismos: Bento Jatobá; Bento Jathobá", "achado"), ("Bento Jatobá, Bento Jatubá, Bento Jatobbá", "achado"), ("batismos: Bento Jatobá; Bento Jathobá; Rita Curió", "metade")):
            i = self.item(self.le(self.bento(), diario=[busca(procurei=procurei, anos="1900-1902", resultado="achei, imagem 12")]), 2, "nascimento")
            self.assertEqual(i["situacao"], quer, procurei)
        casal = [ficha(1, "Clara Jatobá", vivo=True), ficha(2, "Bento Jatobá", 1901, 1970), ficha(3, "Rita Curió", 1905, 1980)]
        r = self.le(casal, diario=[busca(procurei="casamentos: Bento Jatobá; Rita Curió", resultado="achei, imagem 4")])
        self.assertEqual(self.item(r, 2, "casamento")["situacao"], "achado", "os dois noivos")

    def test_casamento_vale_pelo_nome_de_um_dos_dois(self):
        casal = [ficha(1, "Clara Jatobá", vivo=True), ficha(2, "Bento Jatobá", 1901, 1970), ficha(3, "Rita Curió", 1905, 1980)]
        for resultado, quer in (("achei o de Rita Curió, imagem 4", "achado"), ("achei o de Tomé Umbu", "metade")):
            r = self.le(casal, diario=[busca(procurei="casamentos: Bento Jatobá; Tomé Umbu", resultado=resultado)])
            self.assertEqual(self.item(r, 2, "casamento")["situacao"], quer, resultado)

    def test_busca_com_curinga_e_anotacao_refeita(self):
        velha, nova = busca(procurei="batismo de Bento Jatob*", anos="1901", falta="31 a 50", resultado="não achei"), busca(dia="2026-12-05", procurei="batismo de Bento Jatob*", anos="1901", resultado="não achei")
        self.assertEqual(self.item(self.le(self.bento(), diario=[velha]), 2, "nascimento")["situacao"], "metade")
        self.assertEqual(self.item(self.le(self.bento(), diario=[velha, nova]), 2, "nascimento")["situacao"], "zero")  # a linha nova fecha a velha

    def test_ja_procurado_sem_achar_vai_para_o_fim(self):
        r = self.le([*self.bento(), ficha(3, "Rita Curió", 1903, 1980)], diario=[busca(procurei="batismo de Bento Jatobá", anos="1901", resultado="não achei")])
        self.assertEqual((r["papeis"][-1]["pos"], r["papeis"][-1]["situacao"]), (2, "zero"))

    def test_indice_de_papeis_so_vale_para_o_dono(self):
        linha = papel(arquivo="1901_batismo_bento-jatoba.jpg", ano="1901", tipo="batismo", pessoas="Bento Jathobá|Tomé Jatobá", lido="imagem")
        r = self.le([*self.bento(), ficha(4, "Tomé Jatobá", 1870, 1930)], indice=[linha])
        self.assertEqual([p["papeis"]["nascimento"] for p in r["pessoas"]], ["tem", "nunca"])
        viuva = papel(arquivo="1970_obito_rita-curio.jpg", ano="1970", tipo="obito", pessoas="Rita Curió|Bento Jatobá", lido="imagem")
        self.assertEqual(self.le(self.bento(), indice=[viuva])["pessoas"][0]["papeis"]["óbito"], "nunca", "ele só é citado no óbito dela")
        homonimo = papel(arquivo="1850_batismo_bento-jatoba.jpg", ano="1850", tipo="batismo", pessoas="Bento Jatobá", lido="imagem")
        self.assertEqual(self.le(self.bento(), indice=[homonimo])["pessoas"][0]["papeis"]["nascimento"], "nunca")  # 51 anos antes: é outro Bento
        certidao = papel(arquivo="1970_certidao_bento-jatoba.jpg", ano="1970", tipo="certidao", pessoas="Bento Jatobá", lido="imagem")
        self.assertEqual(self.le(self.bento(), indice=[certidao])["pessoas"][0]["papeis"], {"nascimento": "nunca", "casamento": "nunca", "óbito": "tem"})  # ele morreu em 1970

    def test_igreja_cartorio_e_outro_pais(self):
        onde = lambda **p: self.item(self.le([ficha(1, "Clara Jatobá", vivo=True), ficha(2, "Bento Jatobá", **p)]), 2, "nascimento")
        antigo, novo, fora = onde(nasc=1860, morte=1930), onde(nasc=1901, morte=1970), onde(nasc=1890, morte=1970, lugar="porto")
        self.assertTrue(antigo["onde"].startswith("igreja (batismo). Guia: fontes/bahia.md"))
        self.assertTrue(novo["onde"].startswith("cartório (nascimento) e igreja"))
        self.assertIn("Portugal", fora["onde"])
        self.assertEqual([x["titulo"].split(" de ")[0] for x in (antigo, novo, fora)], ["Batismo", "Registro", "Nascimento ou batismo"])
        self.assertEqual((novo["peso"], antigo["peso"], fora["peso"]), (6, 2, 2))  # só o registro civil do Brasil promete os quatro avós
        self.assertEqual([faltam.no_brasil({"regiao": r}) for r in ("SP", "Bahia, Brasil", "Brasil", "", "Portugal")], ["sao-paulo", "bahia", "", "", None])
        # o apelido do estado, como sai da lista de nomes, também é Brasil
        for apelido in set(faltam.UFS.values()):
            self.assertEqual(faltam.no_brasil({"regiao": apelido}), apelido)

    def test_posicao_fora_e_pessoa_em_dois_lugares(self):
        r = self.le([*self.bento(), ficha(5, "Ana Ipê", 1875, 1940), ficha(3, "Rita Curió", 1903, 1980), {"pos": 7, "nome": "Ana Ipê", "mesmo_que": 5}], fora=[4])
        self.assertEqual([p["nome"] for p in r["pessoas"]].count("Ana Ipê"), 1)
        self.assertIsNone(self.item(r, 5, "casamento"), "o par está marcado para não pesquisar")
        self.assertNotIn(4, [p["pos"] for p in r["pessoas"]])
        self.assertEqual(self.item(r, 2, "nascimento")["porque"], ["pode dizer 2 nomes que faltam"])  # os pais de Ana; os do pai, marcado, não contam

    def test_avos_de_quem_aparece_em_dois_lugares_sao_os_mesmos(self):
        """Rita (3) e a mãe dela, que é a mesma Ana da posição 5. Os pais de Ana estão em 10 e 11, não em 14 e 15."""
        r = self.le([*self.bento(), ficha(3, "Rita Curió", 1903, 1980), ficha(5, "Ana Ipê", 1875, 1940), ficha(6, "João Curió", 1870, 1920), {"pos": 7, "nome": "Ana Ipê", "mesmo_que": 5},
                     ficha(10, "Ciro Ipê", 1840, 1900), ficha(11, "Rosa Sabiá", 1845, 1910), ficha(12, "Davi Curió", 1840, 1900), ficha(13, "Elza Angico", 1845, 1910)])
        self.assertEqual((self.item(r, 3, "nascimento")["peso"], self.item(r, 3, "nascimento")["porque"]), (0, []))  # pais e avós dela já têm nome e prova

    def test_casamento_aparece_quando_par_de_posicao_par_tem_mesmo_que(self):
        r = self.le([*self.bento(), ficha(3, "Rita Curió", 1903, 1980), ficha(4, "Tomé Jatobá", 1875, 1935),
                     ficha(5, "Ana Ipê", 1878, 1940), ficha(6, "João Curió", 1850, 1915), ficha(7, "Rosa Sabiá", 1855, 1920),
                     {"pos": 8, "nome": "João Curió", "mesmo_que": 6}, ficha(9, "Elza Angico", 1852, 1920)])
        item = self.item(r, 9, "casamento")
        self.assertIsNotNone(item)
        self.assertEqual(item["titulo"], "Casamento de Elza Angico com João Curió")
        elza = next(p for p in r["pessoas"] if p["pos"] == 9)
        self.assertEqual(elza["papeis"]["casamento"], "nunca")
        self.assertIn("casamento   0 de 4 em casa", "\n".join(faltam.resumo(r)))

    def test_lista_de_nomes_casamento_so_com_os_dois_mortos(self):
        bento, rita = nomes.linha("Bento Jatobá", nasceu="1870", morreu="1930", conjuge="Rita Curió"), nomes.linha("Rita Curió", nasceu="1880", conjuge="Bento Jatobá")
        titulos = lambda *linhas: [i["titulo"] for i in faltam.da_lista(linhas, hoje=2026)["papeis"] if i["fato"] == "casamento"]
        self.assertEqual(titulos(bento, rita), ["Casamento de Bento Jatobá com Rita Curió"])  # um papel só para os dois
        self.assertEqual(titulos(bento, {**rita, "nasceu": "1960"}), [], "ela pode estar viva")

    def test_resumo_da_lista_de_nomes_com_casal_falecido(self):
        bento = nomes.linha("Bento Jatobá", nasceu="1870", morreu="1930", conjuge="Rita Curió")
        rita = nomes.linha("Rita Curió", nasceu="1880", conjuge="Bento Jatobá")
        texto = "\n".join(faltam.resumo(faltam.da_lista((bento, rita), hoje=2026)))
        self.assertIn("casamento   0 de 1 em casa", texto)
        casamento = papel(arquivo="1898_casamento_bento-jatoba.jpg", ano="1898", tipo="casamento", pessoas="Bento Jatobá|Rita Curió", lido="imagem")
        texto_com_papel = "\n".join(faltam.resumo(faltam.da_lista((bento, rita), indice=[casamento], hoje=2026)))
        self.assertIn("casamento   1 de 1 em casa", texto_com_papel)

    def test_ano_mais_ou_menos_na_lista_e_no_indice(self):
        r = faltam.da_lista([nomes.linha("Rita Curió", nasceu="c1880"), nomes.linha("Tomé Vivo", nasceu="c1960")], hoje=2026)
        self.assertEqual(([p["nome"] for p in r["pessoas"]], r["vivos"], r["sem_data"]), (["Rita Curió"], 1, 0))
        batismo = {"arquivo": "batismo.jpg", "tipo": "batismo", "pessoas": "Rita Curió", "ano": "c1870", "lido": "imagem"}
        acha = lambda ano: len(faltam.do_indice(["Rita Curió"], "nascimento", [batismo], ano, ano))
        self.assertEqual((acha(1872), acha(1905)), (1, 0), "o batismo de c1870 não é de quem nasceu em 1905")

    def test_sem_arvore_usa_a_lista_de_nomes(self):
        linhas = [nomes.linha("Bento Jatobá", nasceu="1870", morreu="1930", lugares="Vila do Ipê, BA", pais="Tomé Jatobá e Ana Ipê"), nomes.linha("Rita Curió", nasceu="1880"),
                  nomes.linha("Tomé Vivo", nasceu="1960"), nomes.linha("Sem Data"), nomes.linha("Padre Ciro", nasceu="1850", morreu="1900", tipo="ligado")]
        r = faltam.da_lista(linhas, hoje=2026)
        self.assertEqual(([p["nome"] for p in r["pessoas"]], r["vivos"], r["sem_data"]), (["Bento Jatobá", "Rita Curió"], 1, 1))
        self.assertIn("Rita Curió", r["papeis"][0]["titulo"])  # dela não se sabe os pais
        self.assertIn("fontes/bahia.md", next(i for i in r["papeis"] if "Bento" in i["titulo"])["onde"])

    def test_comando(self):
        self.assertIn("Comece por estes", roda("--dados", str(EXEMPLO)))
        self.assertIn("Joaquim Jequitibá (1899 a 1968): nascimento em casa; casamento em casa; óbito falta", roda("--dados", str(EXEMPLO), "--todos"))
        self.assertIn("1 pessoa que já morreu", roda("--dados", str(EXEMPLO), "--pessoa", "Joaquim Jequitibá"))
        self.assertEqual(json.loads(roda("--dados", str(EXEMPLO), "--json"))["titulo"], "Família Jequitibá")
        for args in (["--dados", str(self.dados / "nada")], ["--dados", str(EXEMPLO), "--pessoa", "Clara Sabiá"]):  # Clara está viva
            with self.assertRaises(SystemExit) as c:
                roda(*args)
            self.assertIsInstance(c.exception.code, str)

    def test_a_pasta_da_familia_inteira(self):
        casa = self.dados / "minha-familia"
        casa.mkdir()
        nomes.gravar([nomes.linha("Bento Jatobá", nasceu="1870", morreu="1930")], casa / "nomes.csv")
        with mock.patch.object(faltam, "CASA", casa), mock.patch.object(buscas, "DIARIO", casa / "buscas.csv"), mock.patch.object(nomes, "LISTA", casa / "nomes.csv"), \
                mock.patch.object(nomes.ler, "__defaults__", (casa / "nomes.csv",)):
            s = roda("--dados", str(casa / "arvore" / "dados"))
        self.assertIn("Óbito de Bento Jatobá", s)
        self.assertEqual([x.name for x in casa.iterdir()], ["nomes.csv"], "o script não escreve nada")

    def planilha(self, *args):
        destino = self.dados / "falta.csv"
        s = roda("--dados", str(self.dados), "--planilha", str(destino), *args)
        return s, tabela_csv.ler(destino, faltam.PLANILHA, ("titulo",), "titulo")

    def test_planilha_tem_um_papel_por_linha_e_ninguem_vivo(self):
        r = self.le([ficha(1, "Zelda Ximbica", vivo=True), ficha(2, "Bento Jatobá", 1901, 1970)])
        s, linhas = self.planilha()
        self.assertIn(f"Gravei {len(r['papeis'])} papéis", s)
        self.assertEqual([x["titulo"] for x in linhas], [i["titulo"] for i in r["papeis"]])
        self.assertIn("1901", linhas[0]["quando"] + linhas[1]["quando"])
        self.assertNotIn("Ximbica", (self.dados / "falta.csv").read_text("utf-8-sig"))

    def test_planilha_guarda_o_que_a_familia_escreveu(self):
        self.le(self.bento())
        _, linhas = self.planilha()
        obito = next(x for x in linhas if x["titulo"].startswith("Óbito"))
        obito.update(quem="prima Rita", telefone="na agenda")
        nascimento = next(x for x in linhas if "nascimento" in x["titulo"])
        nascimento["anotacao"] = "pedi no cartório"
        tabela_csv.gravar(self.dados / "falta.csv", linhas, faltam.PLANILHA)
        # o registro de nascimento chegou: sai da lista, e a anotação dele não se perde
        self.le(self.bento(), documentos=[{"slug": "n", "titulo": "Registro", "tipo": "nascimento", "ano": 1901, "lido": "imagem", "papeis": [{"pos": 2, "papel": "o registrado"}]}])
        s, linhas = self.planilha()
        self.assertIn("ficaram 1 que não faltam mais", s)
        obito = next(x for x in linhas if x["titulo"].startswith("Óbito"))
        self.assertEqual((obito["quem"], obito["telefone"]), ("prima Rita", "na agenda"))
        self.assertEqual((linhas[-1]["anotacao"], linhas[-1]["situacao"]), ("pedi no cartório", "não falta mais, ou mudou de nome"))
        self.assertEqual(len(self.planilha()[1]), len(linhas), "rodar de novo não duplica")

    def test_planilha_nao_troca_pai_e_filho_de_mesmo_nome(self):
        casa = [ficha(1, "Zelda Ximbica", vivo=True), ficha(2, "Bento Jatobá", 1880, 1950), ficha(4, "Bento Jatobá", 1850, 1910)]
        self.le(casa)
        _, linhas = self.planilha()
        obitos = [x for x in linhas if x["titulo"].startswith("Óbito")]
        self.assertEqual(len(obitos), 2)
        for x in obitos:
            x["anotacao"] = x["quando"]
        tabela_csv.gravar(self.dados / "falta.csv", linhas, faltam.PLANILHA)
        # chegou o óbito do filho: o do pai continua com a anotação do pai
        self.le(casa, documentos=[{"slug": "o", "titulo": "Óbito", "tipo": "óbito", "ano": 1950, "lido": "imagem", "papeis": [{"pos": 2, "papel": "o falecido"}]}])
        _, linhas = self.planilha()
        fica = [x for x in linhas if x["titulo"].startswith("Óbito") and not x["situacao"].startswith("não falta mais")]
        self.assertEqual([x["anotacao"] for x in fica], [x["quando"] for x in fica])
        self.assertEqual(len(fica), 1)

    def test_planilha_nao_escreve_por_cima_de_outra(self):
        self.le(self.bento())
        outra = self.dados / "falta.csv"
        outra.write_text("nome;telefone\nBento;1\n", "utf-8")
        with self.assertRaises(SystemExit):
            self.planilha()
        self.assertIn("telefone", outra.read_text("utf-8"))
        for args in (("--planilha",), ("--planilha", "x.txt"), ("--planilha", str(outra), "--pessoa", "Bento")):
            with self.assertRaises(SystemExit), contextlib.redirect_stderr(io.StringIO()):
                roda("--dados", str(self.dados), *args)


if __name__ == "__main__":
    unittest.main()
