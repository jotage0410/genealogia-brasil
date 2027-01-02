"""contribuidores.py: o painel de quem ajudou, que se atualiza sozinho."""
import json
import sys
import unittest
import xml.dom.minidom
from pathlib import Path

CASA = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(CASA / ".github"))
import contribuidores as c  # noqa: E402

MAO = {"trouxe": {"sabia": "Guias do Ipê"}, "tambem": ["Dica-Boa"], "fora": ["discreto"]}


def item(quem, titulo="Ipê: livros da matriz", pr=True, aceito=True, tipo="User"):
    x = {"user": {"login": quem, "type": tipo, "avatar_url": f"https://exemplo/{quem}"}, "title": titulo, "state": "closed", "state_reason": None}
    if pr:
        x["pull_request"] = {"merged_at": "2026-12-30T00:00:00Z" if aceito else None}
    else:
        x["state_reason"] = "completed" if aceito else "not_planned"
    return x


class Contribuidores(unittest.TestCase):
    def test_conta_so_o_que_foi_aceito(self):
        d = c.conta([item("sabia"), item("sabia"), item("curio"), item("curio", aceito=False), item("tico", pr=False), item("teco", pr=False, aceito=False), item(c.DONO)], MAO)
        self.assertEqual((d["aceitos"], d["pessoas"], d["resolvidas"]), (4, 3, 1))
        self.assertEqual([(x["lugar"], x["quem"], x["n"]) for x in d["topo"]], [(1, "sabia", 2), (2, "curio", 1)])
        self.assertEqual(d["gente"], ["curio", "Dica-Boa", "sabia", "tico"])

    def test_robo_dono_e_quem_pediu_nao_aparecem(self):
        d = c.conta([item("sabia"), item("Discreto"), item("ajuda[bot]", tipo="Bot"), item("claude"), item(c.DONO), {**item("x"), "user": None}], MAO)
        self.assertEqual([x["quem"] for x in d["topo"]], ["sabia"])
        self.assertEqual(d["gente"], ["Dica-Boa", "sabia"])

    def test_empate_divide_o_lugar_e_ninguem_empatado_fica_de_fora(self):
        d = c.conta([item(f"p{i:02}") for i in range(12)] + [item("sabia"), item("sabia")], MAO)
        self.assertEqual([x["lugar"] for x in d["topo"]], [1] + [2] * 12)

    def test_o_que_trouxe_vem_do_texto_ou_do_titulo(self):
        d = c.conta([item("sabia"), item("curio", "Portugal: Braga"), item("curio", "Hungria · cartas"), item("curio", "Portugal: Porto")], MAO)
        self.assertEqual({x["quem"]: x["trouxe"] for x in d["topo"]}, {"sabia": "Guias do Ipê", "curio": "Portugal, Hungria"})

    def test_titulo_estranho_nao_quebra_o_desenho_nem_a_pagina(self):
        d = c.conta([item("curio", '<script>alert("&")</script> | [x](http://y) @alguem')], MAO)
        for cor in c.CORES:
            s = c.desenho(d, cor, {}, "30/12/2026")
            xml.dom.minidom.parseString(s.encode())
            self.assertNotIn("<script", s)
        s = c.pagina(d, "30/12/2026")
        self.assertNotIn("<script", s.replace("\\<", ""))
        self.assertIn(r"\| \[x\](http://y) \@alguem", s)

    def test_le_todas_as_paginas(self):
        pedidas = []

        def resposta(url):  # o GitHub diz qual é a próxima. Pelo número da página, ele recusa depois de mil itens
            pedidas.append(url)
            return json.dumps([item("sabia")] * (100 if len(pedidas) < 3 else 7)), f"https://exemplo/depois-de-{len(pedidas)}" if len(pedidas) < 3 else None
        self.assertEqual(len(c.le_tudo(resposta)), 207)
        self.assertEqual(pedidas[1:], ["https://exemplo/depois-de-1", "https://exemplo/depois-de-2"])
        self.assertNotIn("&page=", pedidas[0])

    def test_sem_foto_fica_a_inicial(self):
        def cai(_):
            raise OSError
        self.assertIsNone(c.retrato("https://exemplo/a", cai))
        self.assertIsNone(c.retrato(None, cai))
        self.assertIsNone(c.retrato("https://exemplo/a", lambda _: b"<html>"))
        self.assertTrue(c.retrato("https://exemplo/a", lambda _: b"\x89PNG").startswith("data:image/png;base64,"))

    def test_o_robo_e_opcional_e_vem_desligado(self):
        fluxo = (CASA / ".github" / "workflows" / "contribuidores.yml").read_text("utf-8")
        self.assertIn("vars.PAINEL_DE_QUEM_AJUDOU == 'ligado' || github.event_name == 'workflow_dispatch'", fluxo)
        # desligado, o ramo não existe: o guia não pode apontar para lá e ficar com a imagem quebrada
        self.assertNotIn("/contribuidores/claro.svg", (CASA / "CONTRIBUTING.md").read_text("utf-8"))
        self.assertEqual(set(json.loads((CASA / ".github" / "contribuidores.json").read_text("utf-8"))), set(MAO))


if __name__ == "__main__":
    unittest.main()
