"""provas.py: que papel diz quem é filho de quem, quantos são diferentes e quanto vale o caminho. As famílias são inventadas."""
import contextlib
import io
import json
import sys
import tempfile
import unittest
from pathlib import Path

CASA = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(CASA / "ferramentas"))
import provas  # noqa: E402

HOJE = 2026


def gente(pos, nome, anos="1850 a 1910", nivel="provado", **mais):
    return {"pos": pos, "nome": nome, "anos": anos, "nivel": nivel, **mais}


def papel(titulo, tipo, papeis, lido="foto", ano=1880, **mais):
    """papeis: {"o batizado": 4, "pai": 8, "padrinho": "Alípio Pau-Brasil"}. Número é gente da árvore; texto é só o nome."""
    citados = [{"papel": k, **({"pos": v} if isinstance(v, int) else {"nome": v})} for k, v in papeis.items()]
    return {"slug": titulo.lower().replace(" ", "-"), "titulo": titulo, "tipo": tipo, "papeis": citados, "lido": lido, "ano": ano, **mais}


FAMILIA = [gente(1, "Clara Jatobá", "", vivo=True), gente(2, "Davi Jatobá", "1950", "certo", vivo=True), gente(4, "Bento Jatobá", "1880 a 1950"), gente(5, "Rita Curió", "1885 a 1960"),
           gente(8, "Simão Jatobá"), gente(9, "Joana Bem-te-vi"), gente(16, "Gaspar Jatobá", "1820 a 1890")]


class Base(unittest.TestCase):
    def setUp(self):
        t = tempfile.TemporaryDirectory()
        self.addCleanup(t.cleanup)
        self.pasta = Path(t.name)

    def grava(self, pessoas, docs=(), **pessoas_json):
        (self.pasta / "pessoas.json").write_text(json.dumps({"pessoas": pessoas, **pessoas_json}, ensure_ascii=False), "utf-8")
        (self.pasta / "documentos.json").write_text(json.dumps({"documentos": list(docs)}, ensure_ascii=False), "utf-8")
        return provas.Provas(self.pasta, HOJE)

    def roda(self, *args):
        s = io.StringIO()
        with contextlib.redirect_stdout(s):
            provas.main(["--dados", str(self.pasta), *args], hoje=HOJE)
        return s.getvalue()

    def liga(self, papeis, pessoas=FAMILIA, tipo="papel"):
        """{(filho, pai ou mãe)} que um papel com essas pessoas diz."""
        p = self.grava(pessoas, [papel("Papel", tipo, papeis)])
        return {(y["quem"], x["quem"]) for y, x in p.filiacoes(p.a.docs[0])}


class QuemOPapelLiga(Base):
    def test_o_que_cada_um_e_no_papel(self):
        for texto, certo in {"pai": "pais", "mãe, já falecida": "pais", "pai da noiva e testemunha": "pais", "testemunha e pai da noiva": "pais", "avó materna": "avos", "filha, quem declarou": "filho",
                             "quem declarou, filha": "filho", "filha batizada": "dono", "o noivo": "casal", "cônjuge": "casal", "a falecida": "dono", "chefe da família, 38 anos": "dono",
                             "quem morreu": "dono", "quem faleceu, viúva": "dono", "quem nasceu": "dono", "quem foi batizado": "dono", "quem já morreu": "dono", "o finado": "dono", "quem registrou": "outro", "quem batizou": "outro", "quem declarou": "outro", "padrinho": "outro", "viúva": "outro", "o padrasto": "outro", "dono da oficina": "outro", "o nomeado": "", None: "", 7: ""}.items():
            self.assertEqual(provas.classe(texto), certo, texto)

    def test_batismo_diz_os_pais_e_nao_os_padrinhos(self):
        self.assertEqual(self.liga({"o batizado": 4, "pai": 8, "mãe": 9, "padrinho": 16}), {(4, 8), (4, 9)})

    def test_no_casamento_o_pai_da_noiva_nao_e_pai_do_noivo(self):
        pessoas = [*FAMILIA, gente(10, "Lauro Curió")]
        self.assertEqual(self.liga({"o noivo": 4, "a noiva": 5, "pai do noivo": 8, "pai da noiva": 10}, pessoas), {(4, 8), (5, 10)})
        self.assertEqual(self.liga({"o noivo": 4, "a noiva": 5, "pai": 8}, pessoas), set(), "de qual dos dois?")

    def test_o_falecido_e_pai_da_filha_e_o_pai_dele_nao(self):
        self.assertEqual(self.liga({"o falecido": 8, "pai": 16, "viúva": 9, "filho": 4}), {(8, 16), (4, 8)})

    def test_os_pais_de_quem_morreu_nao_sao_do_viuvo(self):
        for dela in ("a falecida", "a finada", "quem morreu", "quem já faleceu"):
            self.assertEqual(self.liga({dela: 5, "o marido, que declarou": 4, "pai": 8}), {(5, 8)}, dela)

    def test_lista_de_chegada(self):
        self.assertEqual(self.liga({"chefe da família, 38 anos": 8, "mulher, 34 anos": 9, "filho, 10 anos": 4}), {(4, 8)}, "a mulher do chefe pode ser madrasta")
        self.assertEqual(self.liga({"pai": 8, "mãe": 9, "filho": 4, "passageiro": 16}), {(4, 8), (4, 9)})

    def test_pelo_nome_e_pelos_avos(self):
        self.assertEqual(self.liga({"testemunha": 4, "pai de Bento": 8, "pai de Rita": 16}), {(4, 8)})
        self.assertEqual(self.liga({"a registrada": "Alice Jatobá", "pai": 4, "mãe": 5, "avô paterno": 8, "avó paterna": 9, "avô materno": 16}), {(None, 4), (None, 5), (4, 8), (4, 9), (5, 16)})

    def test_casamento_com_os_avos_dos_dois_noivos(self):
        casal = {"o noivo": 4, "a noiva": 5, "pai do noivo": 8, "mãe do noivo": 9, "pai da noiva": 10, "mãe da noiva": 11}
        avos = {"avô paterno do noivo": 16, "avó materna do noivo": 19, "avô paterno da noiva": 20, "avó materna da noiva": 23}
        pessoas = FAMILIA + [gente(p, n) for p, n in ((10, "Tomé Curió"), (11, "Ana Sabiá"), (19, "Inês Bem-te-vi"), (20, "Lauro Curió"), (23, "Rosa Sabiá"))]
        pais = {(4, 8), (4, 9), (5, 10), (5, 11)}
        self.assertEqual(self.liga({**casal, **avos}, pessoas), pais | {(8, 16), (9, 19), (10, 20), (11, 23)})
        # sem dizer de qual dos noivos, continua sem ligar: há dois pais no papel
        self.assertEqual(self.liga({**casal, "avô paterno": 16}, pessoas), pais)
        # o pai da noiva não está no papel: o avô dela não vai para o pai do noivo
        self.assertEqual(self.liga({"o noivo": 4, "a noiva": 5, "pai do noivo": 8, "avô paterno da noiva": 20}, pessoas), {(4, 8)})

    def test_estar_no_mesmo_papel_nao_basta(self):
        for papeis in ({"testemunha": 8, "padrinho": 4}, {"o batizado": 4, "pai da madrinha": 8}, {"quem escreve": 8, "quem recebe": 4}, {"o inventariado": 16, "a inventariada": 9, "filho": 4}):
            self.assertEqual({x for x in self.liga(papeis) if x[0] == 4}, set(), papeis)


class Copias(Base):
    def papeis(self, *docs):
        return self.grava(FAMILIA, docs).passo(8)["papeis"]

    def test_indice_e_imagem_do_mesmo_batismo(self):
        dele = {"o batizado": 4, "pai": 8}
        r = self.papeis(papel("Índice do batismo", "batismo", dele, "resumo", 1881), papel("Batismo de Bento", "registro de batismo", dele))
        self.assertEqual([(x["titulo"], x["firme"], x["copias"]) for x in r], [("Batismo de Bento (1880)", True, 1)])
        self.assertEqual(len(self.papeis(papel("Livro", "batismo", dele, data="03/05/1880"), papel("Segunda via", "batismo", dele, data="04/05/1880"))), 1, "só se nasce uma vez")

    def test_igreja_e_cartorio_sao_dois(self):
        dele = {"o noivo": 4, "a noiva": 5, "pai do noivo": 8}
        r = self.papeis(papel("Casamento na igreja", "casamento", dele, data="02/05/1905", ano=1905), papel("Casamento no cartório", "certidão", dele, data="09/05/1905", ano=1905),
                        papel("Segunda via", "certidão", dele, data="09/05/1905", ano=1905))
        self.assertEqual([(x["titulo"], x["copias"]) for x in r], [("Casamento na igreja (1905)", 0), ("Casamento no cartório (1905)", 1)])
        r = self.papeis(papel("Índice", "casamento", dele, "resumo", ano=1905), papel("Casamento na igreja", "casamento", dele, data="02/05/1905", ano=1905), papel("Casamento no cartório", "certidão", dele, data="09/05/1905", ano=1905))
        self.assertEqual(len(r), 2, "o índice sem o dia não junta os dois")
        self.assertEqual(len(self.papeis(papel("Índice", "casamento", dele, "resumo", ano=1907), papel("Casamento", "casamento", dele, ano=1905))), 1, "o índice erra a data")
        self.assertEqual(len(self.papeis(papel("Um", "casamento", dele, ano=1907), papel("Outro", "casamento", dele, ano=1905))), 2)

    def test_registros_de_dois_netos_sao_dois(self):
        neto = lambda nome: papel(f"Nascimento de {nome}", "nascimento", {"o registrado": f"{nome} Jatobá", "pai": 4, "avô paterno": 8}, ano=1912, link="https://exemplo.org/a-mesma-pagina")
        self.assertEqual(len(self.papeis(neto("Noel"), neto("Ciro"))), 2)
        gemeos = papel("Nascimento dos gêmeos", "nascimento", {"o registrado": "Hugo Jatobá", "a registrada": "Íris Jatobá", "pai": 4, "avô paterno": 8}, ano=1912)
        self.assertEqual(len(self.papeis(neto("Noel"), gemeos)), 2)

    def test_dois_casamentos_nao_se_juntam(self):
        r = self.papeis(papel("Primeiro", "casamento", {"o noivo": 4, "a noiva": 5, "pai do noivo": 8}, "resumo", 1905), papel("Segundo", "casamento", {"o noivo": 4, "a noiva": "Iara Ipê", "pai do noivo": 8}, "resumo", 1906))
        self.assertEqual(len(r), 2)

    def test_mesmo_endereco_e_o_mesmo_papel(self):
        dele, ark = {"chefe da família": 8, "filho": 4}, "https://www.familysearch.org/ark:/61903/3:1:" + "ABCD" + "-123"
        self.assertEqual(len(self.papeis(papel("Lista", "lista de bordo", dele, link=ark + "?i=4"), papel("Cópia", "lista", dele, link=ark + "?i=4&cc=1"))), 1)
        self.assertEqual(len(self.papeis(papel("Lista", "lista de bordo", dele), papel("Hospedaria", "livro da hospedaria", dele))), 2)


class NivelEPapel(Base):
    BATISMO = {"o batizado": 4, "pai": 8, "mãe": 9}

    def situacoes(self, guardados, nivel, **passo):
        p = self.grava([{**x, "nivel": nivel, "passo": passo} if x["pos"] in (8, 9) else x for x in FAMILIA], guardados)
        return {q: provas.situacao(p.passo(q)) for q in (8, 9)}

    def test_o_nivel_pode_subir(self):
        self.assertEqual(self.situacoes([papel("Batismo", "batismo", self.BATISMO)], "provavel", contra="Havia outro Simão na vila."), {8: "sobe", 9: "sobe"})
        s = self.roda()
        self.assertIn("O PAPEL ESTÁ EM CASA, E O NÍVEL PODE SUBIR: 2", s)
        self.assertIn('Simão Jatobá, pai de Bento Jatobá: está como provável.\n     Batismo (1880), lido na imagem: "pai"\n     Pesa contra: Havia outro Simão na vila.', s)

    def test_so_no_indice_falta_abrir(self):
        self.assertEqual(self.situacoes([papel("Batismo", "batismo", self.BATISMO, "resumo")], "familia"), {8: "abre", 9: "abre"})
        self.assertIn("FALTA SÓ ABRIR A IMAGEM: 2", self.roda())

    def test_provado_sem_papel_que_diga(self):
        self.assertEqual(self.situacoes([papel("Batismo", "batismo", self.BATISMO, "resumo")], "provado"), {8: "confere", 9: "confere"})
        self.situacoes([papel("Carta", "carta", {"quem escreve": 8, "sobrinho": 4})], "provado", docs=["carta"], por_que="A carta fala do filho.")
        s = self.roda()
        self.assertIn("     Carta (1880): não está escrito nele que um é filho do outro.\n     A ficha diz: A carta fala do filho.", s)
        self.assertEqual(s.count("Carta (1880)"), 2, "um passo do pai e um da mãe")

    def test_como_foi_lido(self):
        for lido, certo in {"foto": ("lido na imagem", True), "transcricao": ("lido na transcrição", True), "jornal": ("lido no jornal", True), "resumo": ("só o índice ou o resumo", False), "Índice do site": ("só o índice ou o resumo", False),
                            "transcrição automática": ("só o índice ou o resumo", False), "": ("sem dizer como foi lido", False), None: ("sem dizer como foi lido", False), "não": ("ainda não lido", False), "no arquivo": ("lido: no arquivo", True)}.items():
            self.assertEqual(provas.leitura({"lido": lido}), certo)

    def test_provado_so_na_transcricao(self):
        """Continua valendo, mas com aviso próprio: ninguém sabe se a transcrição é de gente ou da máquina."""
        self.assertEqual(self.situacoes([papel("Batismo", "batismo", self.BATISMO, "transcrição")], "provado"), {8: "abre_imagem", 9: "abre_imagem"})
        s = self.roda()
        self.assertIn("PROVADO, MAS LIDO SÓ NA TRANSCRIÇÃO: 2", s)
        self.assertIn("NENHUM PAPEL LIDO DIZ ISSO: 1", s, "só o passo que não tem papel nenhum")
        casamento = papel("Casamento", "casamento", {"o noivo": 4, "a noiva": 5, "pai do noivo": 8}, ano=1905)
        self.assertEqual(self.situacoes([papel("Batismo", "batismo", self.BATISMO, "transcrição"), casamento], "provado"), {8: "", 9: "abre_imagem"})

    def test_ressalva_nao_vale_como_papel_lido(self):
        doc = papel("Batismo", "batismo", {"o batizado": 4, "pai?": 8, "mãe, só com o primeiro nome": 9})
        self.assertEqual(self.situacoes([doc], "provado"), {8: "confere", 9: "confere"})
        self.assertEqual(self.situacoes([doc], "provavel"), {8: "", 9: ""}, "abrir a imagem de novo não resolve")

    def test_um_papel_so_e_dois(self):
        casamento = papel("Casamento", "casamento", {"o noivo": 4, "a noiva": 5, "pai do noivo": 8}, ano=1905)
        self.assertEqual(self.situacoes([papel("Batismo", "batismo", self.BATISMO), casamento], "provado"), {8: "", 9: "um"})
        self.assertEqual(self.situacoes([], "certo"), {8: "", 9: ""}, "a família conhece, mesmo sem papel")

    def test_primeiro_quem_tem_mais_gente_acima(self):
        self.situacoes([papel("Batismo", "batismo", self.BATISMO)], "provado")
        s = self.roda("--quantos", "1")
        self.assertIn("  Simão Jatobá, pai de Bento Jatobá (1 acima)", s)
        self.assertNotIn("Joana Bem-te-vi", s)
        self.assertIn("e mais 1. Para ver: --quantos 2", s)


class NomesDiferentes(Base):
    def passo(self, nome, ano=1880, **mais):
        p = self.grava(FAMILIA, [papel("Batismo", "batismo", {"o batizado": 4, "mãe": nome}, ano=ano)], **mais)
        return p.passo(9)

    def test_outra_grafia_e_a_mesma_pessoa(self):
        self.assertEqual([x["firme"] for x in self.passo("Joanna Bentevi, digo, Bem-te-vy")["papeis"]], [True])

    def test_outro_sobrenome_e_ressalva(self):
        x = self.passo("Joana Maria de Jesus")["papeis"][0]
        self.assertEqual((x["firme"], x["ressalva"]), (False, "lá está escrito Joana Maria de Jesus"))
        self.assertIn('"mãe" (lá está escrito Joana Maria de Jesus)', self.roda("--pessoa", "Joana Bem-te-vi"))

    def test_outra_pessoa_discorda(self):
        p = self.passo("Iara Ipê")
        self.assertEqual((provas.situacao(p), p["discorda"]), ("discorda", ['Batismo (1880), lido na imagem: "mãe" é Iara Ipê']))
        self.assertIn("OS PAPÉIS DISCORDAM: 1", self.roda())

    def test_quem_pode_estar_vivo_fica_sem_nome(self):
        pessoas = [gente(1, "Clara Jatobá", "1990 a 2010"), gente(3, "Rosa Ipê", "1960 a 2012")]
        self.assertEqual(self.grava(pessoas, [papel("Nascimento", "nascimento", {"a registrada": 1, "mãe": "Iara Pitanga"}, ano=1990)]).passo(3)["discorda"], ['Nascimento (1990), lido na imagem: "mãe" é outra pessoa'])
        self.assertNotIn("Pitanga", self.roda() + self.roda("--json"))
        p = self.grava(FAMILIA, [papel("Batismo de 1880", "batismo", {"o batizado": 4, "pai": 2})])  # o número da posição saiu trocado
        self.assertEqual(p.passo(8)["discorda"], ['Batismo de 1880, lido na imagem: "pai" é outra pessoa'])

    def test_o_que_a_familia_ja_descartou_nao_volta(self):
        p = self.passo("Iara Ipê", descartados=[{"nome": "Iara Ipê", "papel": "mãe de Bento", "motivo": "O índice juntou dois batismos."}])
        self.assertEqual((p["discorda"], p["papeis"]), ([], []))
        p = self.passo("Joana Bem-te-vi", descartados=[{"nome": "Joana Bem-te-vi", "papel": "tia"}])
        self.assertEqual(len(p["papeis"]), 1, "o descartado é outra pessoa com o mesmo nome")
        p = self.grava(FAMILIA, [papel("Batismo", "batismo", {"o batizado": 16, "pai": "Raul Jatobá"}, ano=1820)], descartados=[{"nome": "Raul Jatobá"}])
        self.assertEqual(p.fora_da_arvore(), [])

    def test_quem_ainda_nao_tem_nome_na_arvore(self):
        p = self.grava([*FAMILIA[:4], gente(8, "")], [papel("Batismo", "batismo", {"o batizado": 4, "pai": "Raul Jatobá"})])
        self.assertEqual((len(p.passo(8)["papeis"]), p.passo(8)["discorda"], [x["nome"] for x in p.fora_da_arvore()]), (1, [], ["Raul Jatobá"]))

    def test_pai_incognito_nao_e_ninguem(self):
        for nome in ("incógnita", "não declarada", ""):
            self.assertEqual(self.passo(nome)["discorda"], [], nome)


class AindaForaDaArvore(Base):
    def test_o_nome_ja_esta_no_papel(self):
        docs = [papel("Batismo de Gaspar", "batismo", {"o batizado": 16, "pai": "Raul Jatobá", "mãe": "incógnita"}, "resumo", 1820)]
        self.grava(FAMILIA, docs)
        self.assertIn("JÁ ESTÁ NO PAPEL, E AINDA NÃO ESTÁ NA ÁRVORE: 1\n  pai de Gaspar Jatobá: Raul Jatobá. Batismo de Gaspar (1820), só o índice ou o resumo.\n", self.roda())
        self.grava([*FAMILIA, gente(32, "Raul Jatobá", "1790 a 1850")], docs)
        self.assertNotIn("JÁ ESTÁ NO PAPEL", self.roda())

    def test_ramo_de_fora_continua_de_fora(self):
        (self.pasta / "familia.json").write_text('{"fora": [32]}', "utf-8")
        self.assertEqual(self.grava(FAMILIA, [papel("Batismo", "batismo", {"o batizado": 16, "pai": "Raul Jatobá"}, ano=1820)]).fora_da_arvore(), [])

    def test_nome_que_pode_ser_de_gente_viva(self):
        for nasceu, papel_dele, certo in (("1925", "pai", "Raul Jatobá"), ("1950", "pai", ""), ("1950", "pai, já falecido", "Raul Jatobá"), ("cerca de 1927", "pai", "")):
            p = self.grava([gente(1, "Clara Jatobá", "2000", vivo=True), gente(2, "Davi Jatobá", f"{nasceu} a 2001")], [papel("Casamento", "casamento", {"o noivo": 2, papel_dele: "Raul Jatobá"}, ano=1975)])
            self.assertEqual([x["nome"] for x in p.fora_da_arvore()], [certo], (nasceu, papel_dele))


class Caminho(Base):
    BATISMO = papel("Batismo de Bento", "batismo", {"o batizado": 4, "pai": 8})

    def test_vale_o_passo_mais_fraco(self):
        self.grava([{**x, "nivel": "pista", "passo": {"falta": "O batismo de Simão."}} if x["pos"] == 16 else x for x in FAMILIA], [self.BATISMO])
        s = self.roda("--ate", "Gaspar Jatobá")
        self.assertIn("ATÉ Gaspar Jatobá (1820 a 1890)\n\n4 passos. O caminho vale o que vale o passo mais fraco: pista.\n", s)
        self.assertIn('  3. Simão Jatobá, pai de Bento Jatobá: provado.\n     Batismo de Bento (1880), lido na imagem: "pai"\n  4. Gaspar Jatobá, pai de Simão Jatobá: pista.\n     Nenhum papel guardado diz isso.\n', s)
        self.assertIn("  O passo que segura tudo é o 4, Gaspar Jatobá, pai de Simão Jatobá.\n     Falta: O batismo de Simão.\n", s)

    def test_tudo_provado_aponta_o_que_tem_menos_papel(self):
        self.grava([{**x, "nivel": None} if x["pos"] == 2 else x for x in FAMILIA], [self.BATISMO])
        s = self.roda("--ate", "Gaspar Jatobá")
        self.assertIn("4 passos. Todos estão provados ou certos.", s)
        self.assertIn("  O passo com menos papel é o 4, Gaspar Jatobá, pai de Simão Jatobá.", s)

    def test_falta_gente_no_meio(self):
        self.grava([x for x in FAMILIA if x["pos"] != 8], [])
        s = self.roda("--ate", "Gaspar Jatobá")
        self.assertIn("  3. Falta uma pessoa aqui: a posição 8 não está na árvore.", s)
        self.assertIn("mais fraco: nada ainda, porque falta gente no meio.", s)

    def test_papel_que_pode_resolver(self):
        p = self.grava(FAMILIA, [self.BATISMO])
        self.assertEqual(p.passo(8)["nao_dizem"], [])
        ajudam = p.passo(16)["ajudam"]
        self.assertTrue(ajudam and all("Simão" in x or "Bento" in x for x in ajudam), ajudam)
        self.assertNotIn("Casamento de Simão Jatobá com Joana", " ".join(p.ajudam.get(8, []) + p.ajudam.get(9, [])), "o casamento não diz que filhos os noivos tiveram")

    def test_mesma_pessoa_em_dois_ramos(self):
        self.grava([gente(1, "Clara Jatobá"), gente(2, "Davi Jatobá", nivel="pista"), gente(3, "Rosa Ipê"), gente(4, "Bento Jatobá"), gente(6, "Bento Jatobá", mesmo_que=4), gente(8, "Simão Jatobá")])
        s = self.roda("--ate", "Simão Jatobá")
        self.assertIn("Está em mais de um ramo. Basta um caminho ficar de pé; o melhor vem primeiro.", s)
        self.assertLess(s.index("Todos estão provados"), s.index("mais fraco: pista"))
        self.assertEqual(s.count("3 passos."), 2)

    def test_mesmo_que_em_roda_nao_trava(self):
        p = self.grava([gente(1, "Clara Jatobá"), gente(2, "Davi Jatobá", mesmo_que=8), gente(4, "Bento Jatobá"), gente(8, "Simão Jatobá")])
        self.assertEqual(list(p.caminhos(8)), [[2]])


class GenteViva(Base):
    def test_nenhum_modo_diz_o_nome(self):
        docs = [papel("Nascimento de Davi Jatobá", "nascimento", {"o registrado": 2, "pai": 4, "mãe": 5, "avô paterno": 8}, ano=1950), papel("Casamento", "casamento", {"o noivo": 4, "pai do noivo": 8}, ano=1905),
                papel("Festa da Clara Jatobá", "foto", {"padrinho": 4, "testemunha": 8}, ano=1990)]
        self.grava([{**x, "passo": {"por_que": "Quem contou foi Davi Jatobá.", "docs": ["festa-da-clara-jatobá"]}} if x["pos"] in (8, 9) else x for x in FAMILIA], docs)
        for args in ([], ["--json"], ["--pessoa", "Simão Jatobá"], ["--pessoa", "Joana Bem-te-vi"], ["--ate", "Gaspar Jatobá"], ["--ate", "Bento Jatobá"]):
            s = self.roda(*args)
            self.assertNotRegex(s, "Davi|Clara", args)
        self.assertIn('     Papel de uma pessoa viva (1950), lido na imagem: "avô paterno"', self.roda("--pessoa", "Simão Jatobá"))
        self.assertIn("     Festa de uma pessoa viva (1990): não está", self.roda("--pessoa", "Joana Bem-te-vi"))
        self.assertIn("A ficha diz: Quem contou foi uma pessoa viva.", self.roda("--pessoa", "Joana Bem-te-vi"))
        with self.assertRaisesRegex(SystemExit, "não está entre os antepassados que já morreram"):
            self.roda("--pessoa", "Davi Jatobá")

    def test_irmao_vivo_ramo_de_fora_e_quem_so_esta_no_papel(self):
        (self.pasta / "familia.json").write_text('{"fora": [3]}', "utf-8")
        pessoas = [{**x, "irmaos": [{"nome": "Noel Jatobá", "anos": "1920 a 1990", "filhos": [{"nome": "Íris Jatobá", "vivo": True}]}]} if x["pos"] == 4 else x for x in FAMILIA]
        avos = {"pai": 4, "mãe": 5, "avô paterno": 8}
        p = self.grava([*pessoas, gente(3, "Flora Ipê", "1955")], [papel("Nascimento de Noel", "nascimento", {"o registrado": "Noel Jatobá", **avos}, ano=1920), papel("Batismo da Íris", "batismo", {"madrinha": "Íris Jatobá", **avos}, ano=1960),
                        papel("Bodas de Flora Ipê", "foto", avos, ano=1980), papel("Nascimento de Ciro Jatobá", "nascimento", {"o registrado": "Ciro Jatobá", **avos}, ano=1925),
                        papel("Nascimento de Davi Curió", "nascimento", {"o registrado": "Davi Curió", **avos}, ano=1915)])
        self.assertEqual({x["titulo"] for x in p.passo(8)["papeis"]}, {"Nascimento de Noel (1920)", "Batismo de uma pessoa viva (1960)", "Bodas de uma pessoa viva (1980)", "Nascimento de uma pessoa viva (1925)", "Nascimento de Davi Curió (1915)"})

    def test_parente_vivo_de_outro_arquivo(self):
        for arquivo, nome in (("parentes", "Ivo Peroba"), ("anotados-tia", "Lia Mangaba")):
            (self.pasta / f"{arquivo}.json").write_text(json.dumps({"parentes": [{"nome": nome, "vivo": True, "filho_de": ["p4", "?"]}]}), "utf-8")
        p = self.grava([{**x, "irmaos": [{"nome": "Noel Jatobá", "anos": "1880 a 1950", "lado": "pai", "outro_lado": [{"pos": 3, "nome": "Rute Cedro", "vivo": True}]}]} if x["pos"] == 4 else x for x in FAMILIA])
        self.assertNotRegex(p.esconde.texto("Quem contou foram Ivo Peroba, Lia Mangaba e Rute Cedro."), "Ivo|Lia|Rute")
        self.assertIn("Noel Jatobá", p.esconde.texto("Quem contou foi Noel Jatobá."))

    def test_neto_vivo_com_o_nome_do_avo(self):
        p = self.grava([*FAMILIA[:1], gente(2, "Bento Jatobá", "1950", vivo=True), *FAMILIA[2:]], [papel("Batismo de Bento Jatobá", "batismo", {"o batizado": 4, "pai": 8})])
        self.assertEqual(p.passo(8)["papeis"][0]["titulo"], "Batismo de Bento Jatobá (1880)")


class NoExemplo(unittest.TestCase):
    DADOS = CASA / "exemplo" / "arvore" / "dados"

    def roda(self, *args):
        s = io.StringIO()
        with contextlib.redirect_stdout(s):
            provas.main(["--dados", str(self.DADOS), *args], hoje=HOJE)
        return s.getvalue()

    def test_familia_do_exemplo(self):
        antes = {f: f.read_bytes() for f in self.DADOS.iterdir() if f.is_file()}
        r = json.loads(self.roda("--json"))
        s = {x["nome"]: x["situacao"] for x in r["passos"]}
        self.assertEqual({k for k, v in s.items() if v == "sobe"}, {"Evaristo Sabiá", "Olívia Imbuia"})
        self.assertEqual({k for k, v in s.items() if v == "confere"}, {"Lucas Aroeira", "Ofélia Araucária", "Gema Ginestra"})
        self.assertEqual({k for k, v in s.items() if v == "um"}, {"Joaquim Jequitibá", "Benedita Jatobá", "Gaspar Jatobá", "Inácio Jequitibá"})
        self.assertEqual((r["fora_da_arvore"], [x for x in r["passos"] if x["discorda"]]), ([], []))
        self.roda()
        self.assertEqual({f: f.read_bytes() for f in self.DADOS.iterdir() if f.is_file()}, antes)

    def test_arvore_so_de_vivos(self):
        with tempfile.TemporaryDirectory() as t:
            (Path(t) / "pessoas.json").write_text(json.dumps({"pessoas": FAMILIA[:2]}), "utf-8")
            s = io.StringIO()
            with contextlib.redirect_stdout(s):
                provas.main(["--dados", t], hoje=HOJE)
            self.assertIn("ainda não há dois antepassados que já morreram", s.getvalue())

    def test_erros_dizem_o_que_fazer(self):
        with tempfile.TemporaryDirectory() as t, self.assertRaisesRegex(SystemExit, "ferramentas/arvore/README.md"):
            provas.main(["--dados", t])


if __name__ == "__main__":
    unittest.main()
