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


if __name__ == "__main__":
    unittest.main()
