"""Junta em uma pasta só o que o site precisa para ir à Vercel.

  python3 site/publicar.py PASTA     monta a pasta
  cd PASTA && vercel deploy --prod   publica

Só entra o que está na lista abaixo: a pasta minha-familia nunca vai junto.
"""
import json
import shutil
import sys
from pathlib import Path

SITE = Path(__file__).resolve().parent
RAIZ = SITE.parent
ARVORE = RAIZ / 'ferramentas' / 'arvore'
EXEMPLO = RAIZ / 'exemplo' / 'arvore'
sys.path.insert(0, str(ARVORE))
import monta as arvore  # noqa: E402

CONFIG = {
    '$schema': 'https://openapi.vercel.sh/vercel.json',
    'regions': ['iad1'],  # leste dos Estados Unidos. Banco em São Paulo? Use gru1
    'functions': {'api/index.py': {'maxDuration': 60, 'includeFiles': 'site/**'}},
    'rewrites': [{'source': '/(.*)', 'destination': '/api/index'}],
    'headers': [{'source': '/(.*)', 'headers': [{'key': 'X-Content-Type-Options', 'value': 'nosniff'}, {'key': 'X-Robots-Tag', 'value': 'noindex, nofollow'}]}],
}
ENTRADA = '''import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'site'))
from app import app  # noqa: E402,F401
'''


def monta(destino):
    d = Path(destino).resolve()
    if d == RAIZ or RAIZ in d.parents:
        sys.exit('Escolha uma pasta fora do repositório.')
    if d.exists() and any(x.name not in ('.vercel', '.gitignore', 'api', 'site', 'public', 'vercel.json', 'requirements.txt', '.python-version') for x in d.iterdir()):
        sys.exit(f'{d} tem outras coisas dentro. Escolha uma pasta vazia.')
    for x in ('api', 'site', 'public'):
        if (d / x).exists():
            shutil.rmtree(d / x)
    lista = {f'site/{n}': SITE / n for n in ('app.py', 'fichas.py', 'ia.py')}
    lista |= {f'site/templates/{f.name}': f for f in (SITE / 'templates').glob('*.html')}
    lista |= {f'public/static/{f.name}': f for f in (SITE / 'static').iterdir() if f.suffix in ('.css', '.js')}
    lista |= {f'site/arvore/{n}': ARVORE / n for n in ('monta.py', 'modelo.html', 'estilo.css')}
    lista |= {f'site/arvore/{p}/{f.name}': f for p in ('css', 'js') for f in (ARVORE / p).glob(f'*.{p}')}
    lista['requirements.txt'] = SITE / 'requirements.txt'
    for para, de in lista.items():
        (d / para).parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(de, d / para)
    (d / 'public' / 'exemplo.html').write_text(arvore.monta(EXEMPLO / 'dados', EXEMPLO / 'fotos')[0], 'utf-8')
    (d / 'api').mkdir(exist_ok=True)
    (d / 'api' / 'index.py').write_text(ENTRADA, 'utf-8')
    (d / 'vercel.json').write_text(json.dumps({**CONFIG, 'cleanUrls': True}, indent=2) + '\n', 'utf-8')
    (d / '.python-version').write_text('3.12\n', 'utf-8')
    return sorted(lista)


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    print(f'{len(monta(sys.argv[1]))} arquivos em {sys.argv[1]}')
