"""tinta_que_atravessa.py: separar as duas escritas de uma folha. Sem opencv e numpy, só confere a ajuda."""
import contextlib
import io
import os
import sys
import tempfile
import unittest
from pathlib import Path

CASA = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(CASA / "ferramentas"))
import tinta_que_atravessa as t  # noqa: E402

SEM = "precisa de opencv e numpy"


def folha(texto, semente):
    """Uma página inventada, com linhas de letra de mão."""
    np, cv2 = t.np, t.cv2
    sorte = np.random.default_rng(semente)
    p = np.zeros((1500, 1100), np.uint8)
    for n, y in enumerate(range(120, 1420, 75)):
        palavras = list(sorte.permutation(texto.split()))
        cv2.putText(p, " ".join(palavras[:5]), (70 + 9 * (n % 4), y), cv2.FONT_HERSHEY_SCRIPT_SIMPLEX, 1.7, 255, 4)
    return p.astype(np.float32) / 255


def fotos():
    """As fotos dos dois lados da mesma folha: cada uma mostra a tinta dela e a do outro lado, um pouco mais fraca."""
    np, cv2 = t.np, t.cv2
    frente = folha("Bento Jatoba filho legitimo de Rita Curio natural desta freguesia", 1)
    verso = folha("Ana Sabia viuva que ficou do alferes Gaspar Imbuia morador", 2)
    def foto(de_ca, de_la, giro):
        v = 205 * (1 - np.clip(.95 * de_ca + .7 * cv2.GaussianBlur(de_la, (0, 0), 1), 0, 1)) + 15
        v = cv2.copyMakeBorder(v, 60, 60, 80, 80, cv2.BORDER_CONSTANT, value=220)
        m = cv2.getRotationMatrix2D((v.shape[1] / 2, v.shape[0] / 2), giro, 1)
        return cv2.warpAffine(v, m, v.shape[::-1], borderValue=220).astype(np.uint8)
    return frente, verso, foto(frente, cv2.flip(verso, 1), 0), foto(verso, cv2.flip(frente, 1), 1.5)


class Tinta(unittest.TestCase):
    @unittest.skipIf(t.cv2 is None, SEM)
    def teste_separa_os_dois_lados(self):
        frente, verso, a, b = fotos()
        tinta, lado, nota = t.separa(a[60:-60, 80:-80], b)
        self.assertGreater(nota, .5)
        de_la = t.cv2.flip(verso, 1)
        so_ca, so_la = (frente > .5) & (de_la < .1), (de_la > .5) & (frente < .1)
        self.assertGreater(lado[so_ca].mean(), .75)
        self.assertLess(lado[so_la].mean(), .25)

    @unittest.skipIf(t.cv2 is None, SEM)
    def teste_folha_errada_tem_nota_baixa(self):
        _, _, a, _ = fotos()
        outra = 220 - 200 * folha("Simao Canario Luzia Cedro escrivao deste termo de Pitanga", 9)
        *_, nota = t.separa(a[60:-60, 80:-80], outra.astype(t.np.uint8))
        self.assertLess(nota, .5)

    @unittest.skipIf(t.cv2 is None, SEM)
    def teste_pela_linha_de_comando(self):
        _, _, a, b = fotos()
        with tempfile.TemporaryDirectory() as d:
            nomes = [os.path.join(d, n) for n in ("página.png", "verso.png", "saída.png")]
            for n, im in zip(nomes, (a, b)):
                t.cv2.imencode(".png", im)[1].tofile(n)
            fala = io.StringIO()
            with contextlib.redirect_stdout(fala):
                t.main([nomes[0], nomes[1], "80,60,1180,1560", nomes[2], "1,5"])
            self.assertIn("Encaixe", fala.getvalue())
            self.assertNotIn("Nota", fala.getvalue())
            self.assertEqual(t.abre(nomes[2]).shape, (2250, 1650))

    def teste_sem_argumento_mostra_como_usar(self):
        with self.assertRaises(SystemExit) as e:
            t.main([])
        self.assertIn("SAIDA.png", str(e.exception))

    @unittest.skipIf(t.cv2 is None, SEM)
    def teste_erros_dizem_o_que_fazer(self):
        with self.assertRaises(SystemExit) as e:
            t.main(["a.jpg", "b.jpg", "1250x300", "c.png"])
        self.assertIn("quatro números", str(e.exception))
        with self.assertRaises(SystemExit) as e:
            t.main(["nao-existe.jpg", "b.jpg", "0,0,900,900", "c.png"])
        self.assertIn("Não achei", str(e.exception))


if __name__ == "__main__":
    unittest.main()
