import json
import sys
import tempfile
import unittest
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "ferramentas"))
import auditar  # noqa: E402

EXEMPLO = RAIZ / "exemplo" / "arvore" / "dados"


class Auditar(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.dados = Path(self.tmp.name)

    def grava(self, **arquivos):
        for nome, conteudo in arquivos.items():
            (self.dados / f"{nome}.json").write_text(json.dumps(conteudo, ensure_ascii=False), "utf-8")

    def test_datas_irmaos(self):
        for texto in ("janeiro de 1889 a 12/05/1909", "morreu em 12/05/1909", "cerca de 1886"):
            self.assertIsNone(auditar._nascimento_irmao({"anos": texto, "nota": "Casou em 06/01/1909"}))
        for dados in ({"anos": "01/02/1880 a 1910"}, {"nota": "Nasceu em 01/02/1880."}):
            self.assertEqual(auditar._nascimento_irmao(dados), auditar.data_exata("01/02/1880"))

    def test_registros_tardios(self):
        d = {"slug": "teste", "ano": 1920, "tipo": "nascimento", "papeis": [{"pos": 2, "papel": "registrado"}]}
        for texto, alerta in [("Registro tardio. Nasceu em 01/01/1900.", False),
                              ("Registro tardio.", True), ("Nasceu em 02/01/1900.", True),
                              ("Nasceu em 01/01/1900.", False), ("O pai nasceu em 01/01/1900.", True)]:
            d.update(explicacao=texto, data="registrado em 03/01/1920")
            self.grava(pessoas={"pessoas": [{"pos": 2, "nome": "Teste", "nasc": {"texto": "01/01/1900"}}]},
                       documentos={"documentos": [d]})
            self.assertEqual(any("nascimento na ficha" in a for a in auditar.auditar(self.dados)["avisos"]), alerta, texto)

    def test_pendurados_atravessam_ficha_que_falta_e_nao_contam_pista(self):
        self.grava(pessoas={"pessoas": [
            {"pos": 1, "nome": "Clara Sabiá", "vivo": True},
            {"pos": 2, "nome": "Bento Jatobá", "nivel": "provavel"},
            {"pos": 3, "nome": "Rita Curió", "nivel": "familia"},
            {"pos": 4, "nome": "Bento Sabiá", "nivel": "pista"},
            {"pos": 8, "nome": "Tomé Jatobá", "nivel": "familia"},
            {"pos": 10, "nome": "Davi Sabiá", "nivel": "familia"},  # falta a ficha 5
        ]})
        passos = auditar.auditar(self.dados, hoje=2026)["passos_fracos"]
        self.assertEqual([(p["pos"], p["pendurados"]) for p in passos], [(2, 2), (4, 1), (3, 0), (8, 0), (10, 0)])

    def test_exemplo_sem_erros_e_com_passos_fracos(self):
        r = auditar.auditar(EXEMPLO, hoje=2026)
        self.assertEqual(r["erros"], [])
        self.assertEqual(r["avisos"], [])
        self.assertTrue(r["passos_fracos"])
        # Evaristo (12) passou a provável: o batismo de 1928 foi lido só em resumo. Por isso ele abre a lista.
        self.assertEqual(r["passos_fracos"][0]["pos"], 12)

    def test_passo_provado_com_documento_lido_so_em_resumo_gera_aviso(self):
        self.grava(
            pessoas={"pessoas": [
                {"pos": 1, "nome": "Clara Sabiá", "vivo": True},
                {"pos": 2, "nome": "Filho Inventado", "nasc": {"ano": 1900}, "nivel": "provado",
                 "passo": {"filho_pos": 1, "docs": ["batismo-inventado"]}},
                {"pos": 4, "nome": "Pai Inventado", "nasc": {"ano": 1870}, "nivel": "certo",
                 "passo": {"filho_pos": 2, "docs": ["batismo-inventado", "foto-inventada"]}},
            ]},
            documentos={"documentos": [
                {"slug": "batismo-inventado", "ano": 1900, "tipo": "batismo", "lido": "resumo", "papeis": []},
                {"slug": "foto-inventada", "ano": 1900, "tipo": "batismo", "lido": "foto", "papeis": []},
            ]},
        )
        r = auditar.auditar(self.dados, hoje=2026)
        self.assertEqual(len([a for a in r["avisos"] if "resumo ou índice" in a]), 1)
        self.assertTrue(any(a.startswith("pos 2 ") and "resumo ou índice" in a for a in r["avisos"]))
        self.assertFalse(any(a.startswith("pos 4 ") and "resumo ou índice" in a for a in r["avisos"]))

    def test_contas_impossiveis_geram_erros(self):
        self.grava(
            pessoas={"pessoas": [
                {"pos": 1, "nome": "Clara Sabiá", "vivo": True},
                {"pos": 2, "nome": "Filho Sabiá", "nasc": {"texto": "10/05/1920", "ano": 1920}, "morte": {"ano": 1910}, "nivel": "certo",
                 "fatos": [{"ano": 1915, "texto": "Casa com alguém."}],
                 "irmaos": [{"nome": "Irmão Curto", "anos": "10/08/1920 a 1990"}]},
                {"pos": 4, "nome": "Pai Novo", "nasc": {"ano": 1925}, "morte": {"ano": 1980}, "nivel": "familia"},
                {"pos": 5, "nome": "Mãe Morta Antes", "nasc": {"ano": 1880}, "morte": {"texto": "01/01/1918", "ano": 1918}, "nivel": "familia"},
            ]},
            documentos={"documentos": [
                {"slug": "batismo-ruim", "titulo": "Batismo", "tipo": "batismo", "ano": 1910, "papeis": [{"pos": 2, "papel": "o batizado"}]},
            ]},
        )
        r = auditar.auditar(self.dados, hoje=2026)
        erros = "\n".join(r["erros"])
        avisos = "\n".join(r["avisos"])
        self.assertIn("morte (1910) antes do nascimento (1920)", erros)
        self.assertIn("fato em 1915 antes do nascimento (1920)", erros)
        self.assertIn("nasceu em 1925, depois ou no mesmo ano do filho (1920)", erros)
        self.assertIn("morreu em 01/01/1918, antes do nascimento do filho (10/05/1920)", erros)
        self.assertIn("citado em batismo-ruim (1910) antes de nascer (1920)", erros)
        self.assertIn("apenas 92 dias de diferença", avisos)
        self.assertIn("difere 10 anos de batismo-ruim", avisos)

    def test_quem_nasceu_e_quem_morreu_sao_o_dono_do_papel(self):
        for papel, tipo, ano in (("quem nasceu", "nascimento", 1912), ("quem foi batizado", "batismo", 1912), ("quem morreu", "óbito", 1990), ("quem já faleceu", "óbito", 1990)):
            self.grava(pessoas={"pessoas": [{"pos": 1, "nome": "Clara Sabiá", "vivo": True}, {"pos": 2, "nome": "Bento Sabiá", "nasc": {"ano": 1900}, "morte": {"ano": 1970}, "nivel": "certo"}]},
                       documentos={"documentos": [{"slug": "papel", "titulo": "Papel", "tipo": tipo, "ano": ano, "papeis": [{"pos": 2, "papel": papel}]}]})
            self.assertTrue(any("anos de papel" in x for x in auditar.auditar(self.dados, hoje=2026)["avisos"]), papel)

    def test_mae_acima_de_55_e_pai_morto_mais_de_um_ano_antes(self):
        self.grava(pessoas={"pessoas": [
            {"pos": 1, "nome": "Clara Sabiá", "vivo": True},
            {"pos": 2, "nome": "Filho Sabiá", "nasc": {"ano": 1920}, "morte": {"ano": 1990}, "nivel": "certo"},
            {"pos": 4, "nome": "Pai Morto Cedo", "nasc": {"ano": 1870}, "morte": {"ano": 1915}, "nivel": "familia"},
            {"pos": 5, "nome": "Mãe Velha", "nasc": {"ano": 1860}, "morte": {"ano": 1930}, "nivel": "familia"},
        ]})
        r = auditar.auditar(self.dados, hoje=2026)
        self.assertTrue(any("mais de um ano antes do filho" in e for e in r["erros"]))
        self.assertTrue(any("teria 60 anos no nascimento do filho" in a for a in r["avisos"]))

    def test_papel_lido_na_foto_sem_a_foto_na_pagina(self):
        self.grava(
            pessoas={"pessoas": [{"pos": 1, "nome": "Clara Sabiá", "vivo": True}]},
            documentos={"documentos": [
                {"slug": "batismo-sem-foto", "titulo": "Batismo de Tomé Jatobá", "ano": 1880, "tipo": "batismo", "lido": "foto", "foto": None, "link": "https://exemplo.org/1", "papeis": []},
                {"slug": "obito-sem-nada", "ano": 1890, "tipo": "óbito", "lido": "foto", "papeis": []},
                {"slug": "batismo-com-foto", "ano": 1881, "tipo": "batismo", "lido": "foto", "foto": "1881.jpg", "papeis": []},
                {"slug": "recente", "ano": 1958, "tipo": "nascimento", "lido": "foto", "foto": None, "papeis": []},  # pode citar gente viva
                {"slug": "sem-ano", "tipo": "batismo", "lido": "foto", "foto": None, "papeis": []},
                {"slug": "indice", "ano": 1870, "tipo": "batismo", "lido": "resumo", "foto": None, "papeis": []},
            ]},
        )
        r = auditar.auditar(self.dados, hoje=2026)
        self.assertEqual(r["sem_foto"], [
            {"slug": "batismo-sem-foto", "titulo": "Batismo de Tomé Jatobá", "link": True},
            {"slug": "obito-sem-nada", "titulo": "obito-sem-nada", "link": False},
        ])
        self.assertEqual((r["erros"], r["avisos"]), ([], []))  # é lembrete, não erro: --estrito não reprova

    def test_implexo_invalido_e_sexo_trocado(self):
        self.grava(pessoas={"pessoas": [
            {"pos": 1, "nome": "Clara Sabiá", "vivo": True},
            {"pos": 2, "nome": "Pai", "anos": "1900 a 1970", "sexo": "M", "nivel": "certo"},
            {"pos": 3, "nome": "Mãe", "anos": "1902 a 1980", "sexo": "F", "nivel": "certo"},
            {"pos": 4, "nome": "Bento Jatobá", "anos": "1870 a 1940", "sexo": "M", "nivel": "provado"},
            {"pos": 6, "nome": "Bento Jatobá", "sexo": "F", "mesmo_que": 4, "nivel": "provavel"},
            {"pos": 7, "nome": "Invalido", "mesmo_que": 99, "nivel": "familia"},
        ]})
        r = auditar.auditar(self.dados, hoje=2026)
        erros = "\n".join(r["erros"])
        self.assertIn("sexo diferente da posição canônica 4", erros)
        self.assertIn("mesmo_que inválido (99)", erros)

    def test_antepassado_acima_de_ponteiro_gera_erro(self):
        self.grava(pessoas={"pessoas": [
            {"pos": 1, "nome": "Clara Sabiá", "vivo": True},
            {"pos": 2, "nome": "Pai", "anos": "1900 a 1970", "nivel": "certo"},
            {"pos": 3, "nome": "Mãe", "anos": "1902 a 1980", "nivel": "certo"},
            {"pos": 4, "nome": "Bento Jatobá", "anos": "1870 a 1940", "nivel": "provado"},
            {"pos": 6, "nome": "Bento Jatobá", "mesmo_que": 4, "nivel": "provavel"},
            {"pos": 12, "nome": "Avô Perdido", "anos": "1840 a 1910", "nivel": "familia"},
        ]})
        r = auditar.auditar(self.dados, hoje=2026)
        self.assertTrue(any("pos 12" in e and "acima de um ponteiro mesmo_que (posição 6)" in e for e in r["erros"]))

    def test_data_aproximada_e_nasc_sem_ano_usando_anos(self):
        self.grava(
            pessoas={"pessoas": [
                {"pos": 1, "nome": "Clara Sabiá", "vivo": True},
                {"pos": 2, "nome": "Bento Aprox", "nasc": {"ano": 1870, "texto": "por volta de 1870"}, "morte": {"ano": 1940},
                 "fatos": [{"ano": 1868, "texto": "Batizado na matriz."}], "nivel": "certo"},
                {"pos": 3, "nome": "Rita Sem Ano", "nasc": {"lugar": "vila-do-ipe"}, "anos": "1920 a 1910", "nivel": "certo"},
            ]},
            documentos={"documentos": [
                {"slug": "bat-aprox", "titulo": "Batismo", "tipo": "batismo", "ano": 1868, "papeis": [{"pos": 2, "papel": "o batizado"}]},
            ]},
        )
        r = auditar.auditar(self.dados, hoje=2026)
        self.assertFalse(any("Bento Aprox" in e for e in r["erros"]), r["erros"])
        self.assertTrue(any("Rita Sem Ano" in e and "morte (1910) antes do nascimento (1920)" in e for e in r["erros"]))


    def test_casamento_e_citacao_nao_viram_morte(self):
        self.grava(pessoas={"pessoas": [
            {"pos": 1, "nome": "Clara Sabiá", "vivo": True},
            {"pos": 2, "nome": "Bento Jatobá", "anos": "1890 a 1950", "nivel": "certo"},
            {"pos": 3, "nome": "Rita Curió", "anos": "1892 a 1960", "nivel": "certo"},
            {"pos": 4, "nome": "Simão Jatobá", "anos": "nasceu em 1850, casou em 1875", "nivel": "certo"},
            {"pos": 5, "nome": "Ana Ipê", "sexo": "F", "anos": "citada de 1860 a 1870", "nivel": "certo"},
        ]})
        r = auditar.auditar(self.dados, hoje=2026)
        self.assertEqual(r["erros"], [])

    def test_limites_antes_depois_e_entre_nao_geram_falsos_erros(self):
        self.grava(
            pessoas={"pessoas": [
                {"pos": 1, "nome": "Clara Sabiá", "vivo": True},
                {"pos": 2, "nome": "Bento Jatobá", "nasc": {"ano": 1890, "texto": "1890"}, "morte": {"ano": 1950}, "nivel": "certo"},
                {"pos": 4, "nome": "Tomé Jatobá", "nasc": {"ano": 1880, "texto": "antes de 1880"},
                 "morte": {"ano": 1880, "texto": "depois de 1880"},
                 "fatos": [{"ano": 1870, "texto": "Aparece em livro."}, {"ano": 1895, "texto": "Assina escritura."}], "nivel": "familia"},
                {"pos": 5, "nome": "Ana Ipê", "nasc": {"ano": 1895, "texto": "entre 1860 e 1895"},
                 "morte": {"ano": 1920, "texto": "antes de 1920"},
                 "fatos": [{"ano": 1885, "texto": "Batiza o filho."}], "nivel": "familia"},
                {"pos": 6, "nome": "Ciro Angico", "nasc": {"ano": 1880, "texto": "antes de 15/06/1880"},
                 "morte": {"ano": 1880, "texto": "10/03/1880"}, "nivel": "familia"},
            ]},
            documentos={"documentos": [
                {"slug": "esc-1895", "titulo": "Escritura", "tipo": "escritura", "ano": 1895,
                 "papeis": [{"pos": 4, "papel": "comprador"}]},
                {"slug": "bat-1885", "titulo": "Batismo", "tipo": "batismo", "ano": 1885,
                 "papeis": [{"pos": 5, "papel": "a mãe"}]},
                {"slug": "obt-1895", "titulo": "Óbito", "tipo": "óbito", "ano": 1895,
                 "papeis": [{"pos": 4, "papel": "o falecido"}]},
            ]},
        )
        r = auditar.auditar(self.dados, hoje=2026)
        self.assertEqual(r["erros"], [])
        self.assertEqual(r["avisos"], [])

    def test_apos_ou_e_decada_tambem_sao_limites(self):
        def limites(texto):
            return auditar._limites_data({"texto": texto})[3:]
        for texto, certo in (("após 1883", (1883, None)), ("Após 12/05/1883", (1883, None)), ("a partir de março de 1883", (1883, None)), ("1883 ou 1892", (1883, 1892)),
                             ("12/05/1883 ou 12/05/1884", (1883, 1884)), ("década de 1880", (1880, 1889)), ("fim da década de 1880, em Campinas", (1880, 1889)),
                             ("12/05/1883, registrado após 1890", (1883, 1883)), ("12/05/1883, sepultado após a missa", (1883, 1883)), ("12/05/1883, casa aberta na década de 1850", (1883, 1883))):
            self.assertEqual(limites(texto), certo, texto)
        self.assertEqual(auditar._limites_data(None, "1850, morreu após 1883", "morte")[3:], (1883, None))
        self.assertEqual(auditar._limites_data(None, "1850, morreu após 1883", "nasc")[3:], (1850, 1850))
        self.assertEqual(auditar._limites_data(None, "1860 ou 1865 a 1930", "nasc")[3:], (1860, 1865))
        for morte, erros in (("após 1883", 0), ("1883 ou 1892", 0), ("década de 1880", 0), ("1883 ou 1885", 1), ("década de 1870", 1)):
            self.grava(pessoas={"pessoas": [
                {"pos": 1, "nome": "Clara Sabiá", "vivo": True},
                {"pos": 2, "nome": "Bento Jatobá", "anos": "1889 a 1950", "nivel": "certo"},
                {"pos": 5, "nome": "Rita Curió", "nasc": {"ano": 1856}, "morte": {"texto": morte}, "nivel": "familia"},
            ]})
            self.assertEqual(len(auditar.auditar(self.dados, hoje=2026)["erros"]), erros, morte)

    def test_resumo_com_morte_depois_de_e_nasc_entre_separa_as_metades(self):
        self.grava(pessoas={"pessoas": [
            {"pos": 1, "nome": "Clara Sabiá", "vivo": True},
            {"pos": 2, "nome": "Bento Jatobá", "anos": "1890 a 1950", "nivel": "certo"},
            {"pos": 4, "nome": "Tomé Jatobá", "anos": "1850, morreu depois de 1880",
             "fatos": [{"ano": 1848, "texto": "Aparece em livro."}, {"ano": 1895, "texto": "Assina escritura."}], "nivel": "familia"},
            {"pos": 5, "nome": "Ana Ipê", "anos": "entre 1860 e 1875 a 1930",
             "fatos": [{"ano": 1868, "texto": "Casa na matriz."}, {"ano": 1932, "texto": "Mora na vila."}], "nivel": "familia"},
        ]})
        r = auditar.auditar(self.dados, hoje=2026)
        self.assertEqual(len(r["erros"]), 1)
        self.assertIn("pos 4 (Tomé Jatobá): fato em 1848 antes do nascimento (1850)", r["erros"][0])
        self.assertEqual(len(r["avisos"]), 1)
        self.assertIn("pos 5 (Ana Ipê): fato em 1932 depois da morte (1930)", r["avisos"][0])

    def test_limites_continuam_pegando_contradicoes_reais(self):
        self.grava(pessoas={"pessoas": [
            {"pos": 1, "nome": "Clara Sabiá", "vivo": True},
            {"pos": 2, "nome": "Bento Jatobá", "nasc": {"ano": 1890, "texto": "1890"}, "morte": {"ano": 1950}, "nivel": "certo"},
            {"pos": 4, "nome": "Tomé Jatobá", "nasc": {"ano": 1880, "texto": "depois de 1880"},
             "morte": {"ano": 1870, "texto": "antes de 1870"}, "nivel": "familia"},
            {"pos": 5, "nome": "Ana Ipê", "nasc": {"ano": 1860, "texto": "1860"},
             "morte": {"ano": 1880, "texto": "antes de 1880"}, "nivel": "familia"},
        ]})
        r = auditar.auditar(self.dados, hoje=2026)
        erros = "\n".join(r["erros"])
        self.assertIn("pos 4 (Tomé Jatobá): morte (1870) antes do nascimento (1880)", erros)
        self.assertIn("pos 5 (Ana Ipê, mãe de Bento Jatobá): morreu em 1880, antes do nascimento do filho (1890)", erros)

    def citada_depois(self, papel, tipo="batismo"):
        self.grava(
            pessoas={"pessoas": [
                {"pos": 1, "nome": "Clara Sabiá", "vivo": True},
                {"pos": 2, "nome": "Bento Jatobá", "anos": "1908 a 1970", "nivel": "certo"},
                {"pos": 5, "nome": "Ana Ipê", "anos": "1850 a 1883", "nivel": "familia"},
            ]},
            documentos={"documentos": [{"slug": "papel", "titulo": "Papel", "ano": 1908, "tipo": tipo, "papeis": [{"pos": 5, "papel": papel}]}]},
        )
        return [x for x in auditar.auditar(self.dados, hoje=2026)["avisos"] if "citado em" in x]

    def test_referencia_em_livro_preservada_separadamente(self):
        for tipo in ("livro", "livro de família"):
            for papel in ("filha", "pai de Ângela", "citado", "provável neta, Maria"):
                self.assertEqual(self.citada_depois(papel, tipo), [])
                self.assertEqual(len(auditar.auditar(self.dados)["referencias_postumas"]), 1)

    def test_livro_papel_ativo_ou_incerto(self):
        for papel in ("pai e testemunha", "filha, viva", "autor", "declarante", ""):
            self.assertEqual(len(self.citada_depois(papel, "livro")), 1)
        self.assertEqual(len(self.citada_depois("pai", "casamento")), 1)

    def test_avo_ja_morto_no_registro_do_neto_nao_e_contradicao(self):
        for papel in ("avó materna", "avô paterno", "Avó", "a avó materna", "avós maternos", "bisavó materna", "trisavó", "tataravó", "tetravó materna", "avo materna", "avó da noiva", "avó materna do batizando"):
            for tipo in ("batismo", "nascimento", "certidão", "casamento"):
                self.assertEqual(self.citada_depois(papel, tipo), [], (papel, tipo))

    def test_avo_que_estava_la_depois_de_morta_continua_no_aviso(self):
        for papel in ("avó materna e madrinha", "avó, testemunha", "avó materna, declarante", "avó materna, registrante", "avó materna, viva", "tia-avó"):
            self.assertEqual(len(self.citada_depois(papel)), 1, papel)

    def test_avo_em_papel_que_nao_e_registro_do_neto_continua_no_aviso(self):
        for tipo in ("escritura", "jornal", "imigração"):
            self.assertEqual(len(self.citada_depois("avó materna", tipo)), 1, tipo)

    def test_outros_papeis_depois_da_morte_continuam_no_aviso(self):
        for papel in ("mãe", "madrinha", "testemunha"):
            self.assertEqual(len(self.citada_depois(papel)), 1, papel)

    def test_pai_so_citado_na_filiacao_depois_de_morto_nao_e_contradicao(self):
        for papel in ("citado como pai", "citada como mãe", "Citada como mae", "só citada como mãe dele", "citados como pais do noivo", "citado como o pai dela"):
            for tipo in ("naturalização", "passaporte", "casamento", "jornal"):
                self.assertEqual(self.citada_depois(papel, tipo), [], (papel, tipo))

    def test_citado_que_tambem_estava_la_continua_no_aviso(self):
        for papel in ("citado como pai e testemunha", "citada como mãe, declarante", "citada como madrinha", "citada", "pai"):
            self.assertEqual(len(self.citada_depois(papel, "naturalização")), 1, papel)

    def sexos(self, *pessoas):
        self.grava(pessoas={"pessoas": [{"pos": 1, "nome": "Zelda Ximbica", "vivo": True}, *pessoas]})
        return [x for x in auditar.auditar(self.dados, hoje=2026)["avisos"] if "sexo" in x]

    def test_sexo_que_nao_combina_com_a_posicao(self):
        self.assertEqual(self.sexos({"pos": 4, "nome": "Bento Jatobá", "sexo": "M", "anos": "1880 a 1950"}, {"pos": 5, "nome": "Rita Curió", "sexo": "F", "anos": "1885 a 1960"}), [])
        r = self.sexos({"pos": 4, "nome": "Rita Curió", "sexo": "F", "anos": "1885 a 1960"}, {"pos": 5, "nome": "Bento Jatobá", "sexo": "M", "anos": "1880 a 1950"})
        self.assertEqual(len(r), 1, "o casal trocado é um aviso só")
        self.assertIn("pos 4 (Rita Curió): está na posição do pai, com sexo F; parece trocada com a posição 5 (Bento Jatobá)", r[0])
        r = self.sexos({"pos": 5, "nome": "Irineu Ipê", "sexo": "M", "anos": "1880 a 1950"})
        self.assertIn("está na posição da mãe, com sexo M; confira", r[0])

    def test_sexo_em_branco_e_gente_viva_ficam_de_fora(self):
        self.assertEqual(self.sexos({"pos": 2, "nome": "Zilá Ximbica", "sexo": "F", "vivo": True}, {"pos": 4, "nome": "Bento Jatobá", "anos": "1880 a 1950"}, {"pos": 5, "nome": "Rita Curió", "sexo": None, "anos": "1885 a 1960"}), [])
        r = self.sexos({"pos": 2, "nome": "Zilá Ximbica", "sexo": "F", "vivo": True}, {"pos": 3, "nome": "Tomé Ipê", "sexo": "M", "anos": "1935 a 1990"})
        self.assertEqual(len(r), 1)
        self.assertNotIn("Ximbica", r[0])


if __name__ == "__main__":
    unittest.main()
