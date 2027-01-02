#!/usr/bin/env python3
"""Separa a tinta desta página da tinta que atravessou do outro lado da folha.

Serve para página de livro antigo em que as duas escritas se cruzam e nenhuma se lê.
O outro lado da mesma folha está quase sempre na foto vizinha. O programa vira essa
foto no espelho, encaixa uma na outra e vê, ponto a ponto, de que lado a tinta é mais forte.

    uv run --no-project --with opencv-python-headless --with numpy \\
      python ferramentas/tinta_que_atravessa.py FOTO.jpg VERSO.jpg x0,y0,x1,y1 SAIDA.png [zoom]

FOTO        a foto com a página que você quer ler
VERSO       a foto que mostra o outro lado da MESMA folha:
            página da esquerda: a foto anterior; página da direita: a foto seguinte
x0,y0,x1,y1 o retângulo da página dentro de FOTO, em pontos, sem a borda escura
            e sem pedaço da página vizinha
zoom        aumento da saída: 1 é o tamanho da foto

Na saída: preto é tinta desta página; laranja claro é do outro lado; marrom é onde as
duas têm a mesma força e não dá para separar. O programa não inventa traço.

Precisa de opencv e numpy. Com o `uv`, como acima, nada fica instalado. Sem ele:
`python3 -m pip install opencv-python-headless numpy`. No Windows, troque `python3` por `py`.
"""
import os
import sys

try:
    import cv2
    import numpy as np
except ImportError:
    cv2 = np = None


def abre(caminho):
    """Lê a foto em cinza. Aceita acento no nome do arquivo também no Windows."""
    if not os.path.isfile(caminho):
        sys.exit(f"Não achei o arquivo {caminho}.")
    foto = cv2.imdecode(np.fromfile(caminho, np.uint8), cv2.IMREAD_GRAYSCALE)
    if foto is None:
        sys.exit(f"{caminho} não abre como foto.")
    return foto


def limpa(x):
    """Tira o tom do papel: 1 é papel, 0 é tinta."""
    x = x.astype(np.float32)
    bg = cv2.morphologyEx(cv2.GaussianBlur(x, (0, 0), 3), cv2.MORPH_CLOSE, np.ones((61, 61)))
    return np.clip(x / (cv2.GaussianBlur(bg, (0, 0), 25) + 5), 0, 1.2)


def alinha(na, nb):
    """Encaixa o verso, já no espelho, em cima da página."""
    s = 0.25
    a = cv2.GaussianBlur(cv2.resize(na, None, fx=s, fy=s), (0, 0), 1.2)
    b = cv2.GaussianBlur(cv2.resize(nb, None, fx=s, fy=s), (0, 0), 1.2)
    h, w = a.shape
    y, x = int(h * .2), int(w * .2)
    t = a[y:int(h * .78), x:int(w * .86)]
    melhor = (-1,)
    for ang in np.arange(-6, 6.1, 0.25):
        m = cv2.getRotationMatrix2D((b.shape[1] / 2, b.shape[0] / 2), ang, 1.0)
        r = cv2.warpAffine(b, m, (b.shape[1], b.shape[0]), borderValue=1)
        _, v, _, p = cv2.minMaxLoc(cv2.matchTemplate(r, t, cv2.TM_CCOEFF_NORMED))
        if v > melhor[0]:
            melhor = (v, ang, p, m)
    v, ang, p, m = melhor
    tr = np.array([[1, 0, p[0] - x], [0, 1, p[1] - y], [0, 0, 1]], float)
    g = np.linalg.inv(np.vstack([m, [0, 0, 1]])) @ tr
    g = (g / g[2, 2]).astype(np.float32)
    crit = (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 200, 1e-6)
    try:
        _, g = cv2.findTransformECC(a, b, g, cv2.MOTION_HOMOGRAPHY, crit, None, 5)
    except cv2.error:  # as duas fotos não têm nada em comum: a nota vai sair baixa
        pass
    d = np.diag([s, s, 1])
    g = (np.linalg.inv(d) @ g @ d).astype(np.float32)
    return cv2.warpPerspective(nb, g, (na.shape[1], na.shape[0]),
                               flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderValue=1)


def ajusta(na, rb):
    """Acerta o encaixe pedaço por pedaço: papel velho é ondulado."""
    h, w = na.shape
    gx, gy = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
    a = cv2.GaussianBlur(na, (0, 0), 1.5)
    for win, passo, mx in ((200, 70, 30), (160, 60, 14), (110, 40, 8), (90, 30, 5)):
        b = cv2.GaussianBlur(rb, (0, 0), 1.5)
        k = win // 2
        ys, xs = np.arange(k + mx, h - k - mx, passo), np.arange(k + mx, w - k - mx, passo)
        u, v, q = (np.zeros((len(ys), len(xs)), np.float32) for _ in range(3))
        for i, y in enumerate(ys):
            for j, x in enumerate(xs):
                t = a[y - k:y + k, x - k:x + k]
                if t.std() < .05:
                    continue
                r = b[y - k - mx:y + k + mx, x - k - mx:x + k + mx]
                _, c, _, p = cv2.minMaxLoc(cv2.matchTemplate(r, t, cv2.TM_CCOEFF_NORMED))
                u[i, j], v[i, j], q[i, j] = p[0] - mx, p[1] - mx, max(c, 0) ** 4
        n = cv2.GaussianBlur(q, (0, 0), 1) + 1e-6
        u, v = cv2.GaussianBlur(u * q, (0, 0), 1) / n, cv2.GaussianBlur(v * q, (0, 0), 1) / n
        px = ((gx - float(xs[0])) / passo).astype(np.float32)
        py = ((gy - float(ys[0])) / passo).astype(np.float32)
        u, v = (cv2.remap(z, px, py, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE) for z in (u, v))
        rb = cv2.remap(rb, (gx + u).astype(np.float32), (gy + v).astype(np.float32), cv2.INTER_LINEAR, borderValue=1)
    return rb


def nota(na, rb):
    """Quanto os traços das duas fotos coincidem, de 0 a 1. Folha errada fica perto de 0."""
    def traco(x):  # tira a mancha larga e o ritmo das linhas, que enganam
        return cv2.GaussianBlur(x, (0, 0), 2) - cv2.GaussianBlur(x, (0, 0), 8)
    a, b = traco(na)[50:-50, 50:-50], traco(rb)[50:-50, 50:-50]
    return float(np.corrcoef(a.ravel(), b.ravel())[0, 1])


def lado(na, rb):
    """De que lado é a tinta em cada ponto: 1 é desta página, 0 é do outro lado."""
    a, b = np.clip(1 - na, 0, 1), np.clip(1 - rb, 0, 1)
    tinta = np.maximum(a, b)
    r = cv2.GaussianBlur(a - b, (0, 0), 2.2) / (cv2.GaussianBlur(tinta, (0, 0), 2.2) + .05)
    r = r - np.median(r[tinta > .5])
    return tinta, np.clip(r / .2 + .5, 0, 1)


def pinta(tinta, t):
    i, t = np.clip(tinta * 1.35, 0, 1)[..., None], t[..., None]
    cor = t * np.array([.15, .05, 0]) + (1 - t) * np.array([.55, .75, 1])
    return (np.clip(1 - i + cor * i, 0, 1) * 255).astype(np.uint8)


def separa(pagina, verso):
    """pagina: o recorte a ler. verso: a foto inteira do outro lado. Devolve tinta, lado e nota."""
    na = limpa(pagina)
    rb = ajusta(na, alinha(na, limpa(cv2.flip(verso, 1))))
    return (*lado(na, rb), nota(na, rb))


def main(args):
    if len(args) not in (4, 5):
        sys.exit(__doc__)
    if cv2 is None:
        sys.exit("Falta o opencv ou o numpy. O jeito de rodar está no começo deste arquivo.")
    try:
        x0, y0, x1, y1 = map(int, args[2].split(","))
        zoom = float(args[4].replace(",", ".")) if len(args) == 5 else 1
    except ValueError:
        sys.exit("O retângulo são quatro números com vírgula, como 1250,300,2460,2150.")
    foto = abre(args[0])
    recorte = foto[max(y0, 0):y1, max(x0, 0):x1]
    if min(recorte.shape) < 400:
        sys.exit(f"O recorte ficou pequeno. A foto tem {foto.shape[1]} por {foto.shape[0]} pontos.")
    tinta, t, n = separa(recorte, abre(args[1]))
    print(f"Encaixe: {n:.2f} de 1.")
    if n < .25:
        print("Nota baixa: deve ser a folha errada, ou falta folha no livro. Não use a imagem.")
    elif n < .5:
        print("Nota fraca: a tinta atravessou pouco, ou a folha é outra. Só use se o laranja for a letra da outra foto.")
    im = cv2.resize(pinta(tinta, t), None, fx=zoom, fy=zoom, interpolation=cv2.INTER_CUBIC)
    ok, dados = cv2.imencode(os.path.splitext(args[3])[1] or ".png", im)
    if not ok:
        sys.exit("Não consegui salvar. Use .png ou .jpg no nome da saída.")
    dados.tofile(args[3])
    print("Salvei em", args[3])


if __name__ == "__main__":
    from saida import acentos
    acentos()
    main(sys.argv[1:])
