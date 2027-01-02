#!/usr/bin/env python3
"""Testes do monta.py. Só usa o que já vem no Python.

  python3 teste_monta.py
"""
import base64, contextlib, datetime, io, json, pathlib, re, shutil, struct, subprocess, sys, tempfile, unittest, zlib
from urllib.parse import unquote

AQUI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
sys.dont_write_bytecode = True
import monta  # noqa: E402

EXEMPLO = AQUI.parent.parent / 'exemplo' / 'arvore' / 'dados'
EXEMPLO_FOTOS = AQUI.parent.parent / 'exemplo' / 'arvore' / 'fotos'
HOJE = 2026
PNG = b'\x89PNG\r\n\x1a\n' + b'\0' * 40


NODE = shutil.which('node')
# Roda js/1b-familia.js sem navegador, com os dados de uma página montada. O que a página teria (telas, botões) vira um faz de conta.
PALCO = r'''
const fs = require('fs'), vm = require('vm'), [json, base, familia, codigo] = process.argv.slice(1).map((x, i) => i < 3 ? fs.readFileSync(x, 'utf8') : x);
const nada = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : k === 'textContent' ? '' : nada, set: () => true, apply: () => nada, construct: () => nada });
const tela = new Proxy({}, { get: (t, k) => k === 'querySelector' ? s => s === '#dados' ? { textContent: json } : nada : k === 'querySelectorAll' ? () => [] : nada });
const c = vm.createContext({ document: tela, matchMedia: () => ({ matches: false, addEventListener() {} }), getComputedStyle: () => nada, innerWidth: 1200, Event: class {} });
process.stdout.write(JSON.stringify(vm.runInContext(`${base}\n${familia}\n(() => { ${codigo} })()`, c)));
'''


def dados_de(pagina):
    return json.loads(re.search(r'<script type="application/json" id="dados">(.*?)</script>', pagina, re.S)[1])


class Base(unittest.TestCase):
    def setUp(self):
        t = tempfile.TemporaryDirectory()
        self.addCleanup(t.cleanup)
        self.pasta = pathlib.Path(t.name)
        self.dados, self.fotos = self.pasta / 'dados', self.pasta / 'fotos'
        self.fotos.mkdir()

    def grava(self, **arquivos):
        self.dados.mkdir(exist_ok=True)
        for nome, x in arquivos.items():
            (self.dados / f'{nome}.json').write_text(json.dumps(x, ensure_ascii=False), 'utf-8')

    def monta(self, sem_vivos=False, com_vivos=False):
        pagina, avisos, conta = monta.monta(self.dados, self.fotos, sem_vivos, hoje=HOJE, com_vivos=com_vivos)
        return pagina, dados_de(pagina), avisos, conta


class Pesquisa(Base):
    GENTE = [{'pos': 1, 'nome': 'Rita Curió', 'vivo': True}, {'pos': 2, 'nome': 'Bento Jatobá', 'nivel': 'certo', 'morte': {'ano': 1950}}]

    def com(self, sem_vivos=False, **p):
        self.grava(pessoas=self.GENTE, pesquisa=p)
        _, d, avisos, _ = self.monta(sem_vivos)
        return d.get('pesquisa'), [a for a in avisos if 'pesquisa.json' in a]

    def test_sem_o_arquivo_ou_vazio_a_aba_nao_vem(self):
        self.grava(pessoas=self.GENTE)
        self.assertNotIn('pesquisa', self.monta()[1])
        self.assertEqual(self.com(passos=[]), (None, []))

    def test_link_estranho_e_item_sem_titulo_saem(self):
        d, avisos = self.com(passos=[{'titulo': 'Batismo', 'link': 'javascript:alert(1)'}, {'texto': 'sem título'}], hipoteses=[{'titulo': 'Irmãos', 'grau': 'xis'}])
        self.assertEqual(d, {'passos': [{'titulo': 'Batismo'}], 'hipoteses': [{'titulo': 'Irmãos', 'grau': 'pode'}]})
        self.assertEqual(len(avisos), 2)

    def test_gente_viva(self):
        p = {'passos': [{'titulo': 'Perguntar a Rita Curio'}]}
        self.assertTrue(any('cita gente viva: Rita Curió' in a for a in self.com(**p)[1]))
        self.assertEqual(self.com(sem_vivos=True, **p)[0], None)

    def test_le_o_diario_sem_dizer_quem_procurou(self):
        self.dados = self.pasta / 'arvore' / 'dados'
        self.dados.mkdir(parents=True)
        for sep, cod in ((',', 'utf-8-sig'), (';', 'cp1252')):
            (self.pasta / 'buscas.csv').write_text(sep.join(['dia', 'procurei', 'resultado', 'quem']) + '\n' + sep.join(['2026-01-02', 'Bento Jatobá', 'não achei', 'Rita']) + '\n', cod)
            self.assertEqual(self.com(buscas=True), ({'buscas': [{'procurei': 'Bento Jatobá', 'dia': '2026-01-02', 'resultado': 'não achei'}]}, []))
        (self.pasta / 'buscas.csv').unlink()
        self.assertEqual(self.com(buscas=True), (None, ['pesquisa.json: não achei o diário, buscas.csv']))


class OutraArvore(Base):
    def link(self, v, sem_vivos=False):
        self.grava(pessoas=[{'pos': 1, 'nome': 'Rita Curió', 'nivel': 'certo', 'morte': {'ano': 1950}}], familia={'outra_arvore': v})
        _, d, avisos, _ = self.monta(sem_vivos)
        return d['familia']['outra_arvore'], [a for a in avisos if 'outra_arvore' in a]

    def test_leva_para_a_outra_pagina(self):
        v = {'arquivo': 'arvore-de-sangue.html', 'nome': 'Família de sangue'}
        self.assertEqual(self.link(v), (v, []))

    def test_sem_vivos_nunca_leva_para_a_pagina_com_nomes(self):
        for arq in ('arvore-de-sangue.html', 'arvore-de-sangue-sem-vivos.html'):
            self.assertEqual(self.link({'arquivo': arq, 'nome': 'Família de sangue'}, True)[0]['arquivo'], 'arvore-de-sangue-sem-vivos.html')

    def test_so_vale_arquivo_da_mesma_pasta(self):
        for arq in ('https://exemplo.com/a.html', '../a.html', 'pasta/a.html', 'javascript:alert(1)', '.html', '', None):
            link, avisos = self.link({'arquivo': arq, 'nome': 'Família de sangue'})
            self.assertIsNone(link, arq)
            self.assertEqual(len(avisos), 1, arq)
        self.assertIsNone(self.link('arvore.html')[0])
        self.assertEqual(self.link(None), (None, []))


class ParenteSemNivel(Base):
    def test_longe_nao_vira_certeza_da_familia(self):
        self.grava(pessoas=[{'pos': 1, 'nome': 'Rita Curió'}] + [
            {'pos': pos, 'nome': nome, 'morte': {'ano': ano}, 'irmaos': [{'nome': irmao, 'morte': {'ano': ano}}]}
            for pos, nome, ano, irmao in ((4, 'Bento Curió', 1990, 'Simão Curió'), (32, 'Tomé Curió', 1890, 'Anselmo Curió'))])
        _, d, _, _ = self.monta()
        niveis = {p['pos']: p['irmaos'][0]['nivel'] for p in d['pessoas'] if p.get('irmaos')}
        self.assertEqual(niveis, {4: 'certo', 32: 'familia'})


class MeioIrmao(Base):
    """O outro lado de um meio-irmão vai na ficha dele, em `outro_lado`. A página usa isso para mostrar a família dele."""
    def setUp(self):
        super().setUp()
        meio = {'nome': 'Davi Imbuia Cedro', 'sexo': 'M', 'vivo': True, 'lado': 'mae', 'par': 'Hugo Cedro', 'outro_lado': [
            {'pos': 2, 'nome': 'Hugo Cedro', 'sexo': 'M', 'vivo': True, 'nota': 'Mora em Pelotas.'},
            {'pos': 4, 'nome': 'Abel Cedro', 'sexo': 'M', 'anos': '1925 a 1990', 'nota': 'Era ferreiro.'},
            {'pos': 5, 'nome': 'Rute Peroba', 'sexo': 'F', 'vivo': True},
            {'nome': 'Sem posição'}, {'pos': 1, 'nome': 'Posição que não vale'}, 'texto solto']}
        self.grava(pessoas={'pessoas': [
            {'pos': 1, 'nome': 'Rita Imbuia Jatobá', 'sexo': 'F', 'vivo': True, 'irmaos': [meio]},
            {'pos': 3, 'nome': 'Joana Imbuia', 'sexo': 'F', 'vivo': True}]})

    def test_o_outro_lado_chega_na_pagina(self):
        _, d, _, _ = self.monta()
        lado = d['pessoas'][0]['irmaos'][0]['outro_lado']
        self.assertEqual([(x['pos'], x['nome'], x['vivo']) for x in lado], [(2, 'Hugo Cedro', True), (4, 'Abel Cedro', False), (5, 'Rute Peroba', True)])
        self.assertNotIn('nota', lado[0])  # de quem está vivo, só o nome e o sexo
        self.assertEqual(lado[1]['nota'], 'Era ferreiro.')

    def test_sem_vivos_tira_os_nomes_do_outro_lado(self):
        pagina, d, _, _ = self.monta(sem_vivos=True)
        lado = d['pessoas'][0]['irmaos'][0]['outro_lado']
        self.assertEqual([(x['pos'], x['nome']) for x in lado], [(2, 'Pessoa viva'), (4, 'Abel Cedro'), (5, 'Pessoa viva')])
        for nome in ('Hugo', 'Rute', 'Davi', 'Pelotas'):
            self.assertNotIn(nome, pagina)


class Exemplo(Base):
    def setUp(self):
        super().setUp()
        shutil.copytree(EXEMPLO, self.dados)
        if EXEMPLO_FOTOS.is_dir():
            for arq in EXEMPLO_FOTOS.iterdir():
                if arq.is_file():
                    shutil.copy2(arq, self.fotos / arq.name)
        self.cru = json.loads((EXEMPLO / 'pessoas.json').read_text('utf-8'))['pessoas']
        lados = json.loads((EXEMPLO / 'parentes.json').read_text('utf-8'))['parentes']
        self.vivos = [x['nome'] for p in self.cru + lados for x in monta.cada(p) if x.get('vivo')]

    def test_monta_pela_linha_de_comando(self):
        saida = self.pasta / 'pagina.html'
        with contextlib.redirect_stdout(io.StringIO()) as o:
            monta.main([str(self.dados), str(self.fotos), str(saida)])
        self.assertIn(f'Pessoas: {len(self.cru)}', o.getvalue())
        pagina = saida.read_text('utf-8')
        for resto in ('/*CSS*/', '/*JS*/', '/*DADOS*/', '/*TITULO*/'):
            self.assertNotIn(resto, pagina)
        self.assertIn('<title>Família Jequitibá', pagina)
        # links para clicar podem existir. Buscar algo na internet ao abrir, não.
        self.assertEqual(re.findall(r'src="https?://|<link[^>]+href="https?://|@import|url\(["\']?https?://|fetch\(', pagina), [])

    def test_exemplo_tem_de_tudo(self):
        _, d, _, conta = self.monta()
        self.assertEqual({p['nivel'] for p in d['pessoas']}, monta.NIVEIS)
        self.assertEqual(max(monta.ger(p['pos']) for p in d['pessoas']), 6)
        self.assertEqual(conta['documentos'], len(d['documentos']))
        for x in d['documentos']:
            self.assertTrue(x['explicacao'].startswith('Exemplo inventado.') or x['slug'].startswith('registro-'), x['slug'])
            self.assertIsNone(x['link'])

    def test_exemplo_mostra_os_parentes_de_lado(self):
        _, d, _, conta = self.monta()
        quem = {x['nome']: x for p in d['pessoas'] + d['parentes'] for x in monta.cada(p)}
        self.assertGreaterEqual(len(self.vivos), 18)
        self.assertEqual([(y['nome'], y['casamento']['ano']) for y in quem['Hélio Jequitibá']['pares']], [('Aurora Guabiroba', 1960), ('Celina Mangaba', 1974)])
        self.assertEqual([y['par'] for y in quem['Hélio Jequitibá']['filhos']], ['Aurora Guabiroba', 'Aurora Guabiroba', 'Celina Mangaba'])
        self.assertEqual(len(quem['Ivo Guabiroba Jequitibá']['filhos']), 2, 'sobrinho com filhos')
        self.assertTrue(d['pessoas'][0]['irmaos'], 'a pessoa 1 tem irmão')
        self.assertEqual(quem['Alice Jequitibá Sapucaia']['filho_de'], ['p1', 's:mateus-sapucaia'])
        self.assertEqual({k: conta['linhas'][k] for k in ('linhas', 'nomes', 'juntaram', 'entraram', 'fora')}, {'linhas': 6, 'nomes': 8, 'juntaram': 8, 'entraram': 0, 'fora': []})
        regiao = {x['slug']: x['regiao'] for x in d['lugares']}
        casais = [{regiao[p['nasc']['lugar']] for p in d['pessoas'] if p['pos'] in par} for par in ((28, 29), (18, 19))]
        self.assertEqual(casais, [{'Itália'}, {'Portugal'}])

    def test_exemplo_so_avisa_dos_vivos(self):
        _, _, avisos, _ = self.monta()
        self.assertEqual([a for a in avisos if 'pessoa viva' not in a and 'fora do Mapa' not in a], [])  # no exemplo, duas pessoas não têm lugar nos papéis

    def test_de_quem_esta_vivo_so_nome_e_sexo(self):
        _, d, avisos, conta = self.monta()
        self.assertEqual(conta['vivos'], 3)
        for p in d['pessoas']:
            if p['vivo']:
                self.assertEqual(set(p) - {'irmaos'}, {'pos', 'nome', 'sexo', 'vivo', 'nivel'})
        lugar = {'id', 'nome', 'sexo', 'vivo', 'nivel', 'par', 'par_id', 'pares', 'filhos', 'filho_de', 'irmao_de', 'casou_com'}
        lados = [x for p in d['pessoas'] + d['parentes'] for x in monta.cada(p) if x.get('vivo') and not x.get('pos')]
        self.assertEqual(len(lados), len(self.vivos) - 3)
        for x in lados:
            self.assertLessEqual(set(x), lugar, x['nome'])
            self.assertEqual([set(u) - {'com', 'ordem', 'nivel'} for u in x.get('casou_com', []) if set(u) - {'com', 'ordem', 'nivel'}], [])
        vivas = {p['pos'] for p in d['pessoas'] if p['vivo']}
        self.assertEqual([x for doc in d['documentos'] for x in doc['papeis'] if x.get('pos') in vivas], [])
        self.assertTrue(any('cita pessoa viva' in a for a in avisos))

    def test_com_vivos_poe_os_dados_de_quem_esta_vivo(self):
        """--com-vivos é o contrário de --sem-vivos: a ficha de quem está vivo entra inteira."""
        _, d, avisos, conta = self.monta(com_vivos=True)
        self.assertEqual(conta['vivos'], 3)
        vivas = [p for p in d['pessoas'] if p['vivo']]
        self.assertEqual(len(vivas), 3)
        self.assertTrue(any(set(p) - {'pos', 'nome', 'sexo', 'vivo', 'nivel'} for p in vivas),
                        'a ficha de quem está vivo tem de trazer mais que o nome')
        self.assertEqual({p['nivel'] for p in vivas if 'nivel' in p}, {'certo'}, 'quem está vivo e não tem nível é certo, como no modo comum')
        pos_vivas = {p['pos'] for p in vivas}
        self.assertTrue([x for doc in d['documentos'] for x in doc['papeis'] if x.get('pos') in pos_vivas],
                        'o papel de quem está vivo nos documentos tem de ficar')
        self.assertEqual([a for a in avisos if 'pessoa viva' in a], [],
                         'com --com-vivos não há papel tirado, logo não há aviso disso')

    def test_causa_da_morte_so_de_quem_morreu(self):
        irmaos = [{'nome': 'Nina Jequitibá', 'sexo': 'F', 'anos': '1936 a 1996', 'causa': 'Tifo'}, {'nome': 'Zeca Jequitibá', 'sexo': 'M', 'anos': 'nasceu em 1960', 'causa': 'Engano A'}]
        gente = [{'pos': 1, 'nome': 'Clara Sabiá', 'vivo': True, 'causa': 'Engano B'}, {'pos': 2, 'nome': 'Renato Jequitibá', 'nivel': 'certo', 'anos': '1940 a 2001', 'causa': ' Febre amarela ', 'irmaos': irmaos},
                 {'pos': 3, 'nome': 'Rita Curió', 'nivel': 'certo', 'anos': '1942 a 2000', 'causa': ['lista']}]
        self.grava(pessoas={'pessoas': gente}, parentes={'parentes': [{'slug': 'tome', 'nome': 'Tomé Ipê', 'sexo': 'M', 'anos': '1920 a 1980', 'causa': 'Varíola', 'casou_com': [{'com': 'p2>Nina'}]}]})
        for modo in ({}, {'com_vivos': True}, {'sem_vivos': True}):
            d = self.monta(**modo)[1]
            p = {x['pos']: x for x in d['pessoas']}
            self.assertEqual([p[q].get('causa') for q in (1, 2, 3)], [None, 'Febre amarela', None], modo)
            self.assertEqual([x.get('causa') for x in p[2]['irmaos']], ['Tifo', None], modo)
            self.assertIn('Varíola', json.dumps(d, ensure_ascii=False), modo)
            self.assertNotIn('Engano', json.dumps(d, ensure_ascii=False), modo)

    def test_espera_so_de_quem_morreu_e_so_com_quem_responde(self):
        e = [{'quem': ' Cartório de Campinas ', 'o_que': 'O óbito.', 'desde': '10/03/2026', 'outro': 'x'}, {'o_que': 'Engano A'}, 'Engano B']
        gente = [{'pos': 1, 'nome': 'Clara Sabiá', 'vivo': True, 'espera': [{'quem': 'Engano C'}]},
                 {'pos': 2, 'nome': 'Renato Jequitibá', 'nivel': 'certo', 'anos': '1940 a 2001', 'espera': e, 'irmaos': [{'nome': 'Nina Jequitibá', 'sexo': 'F', 'anos': '1936 a 1996', 'espera': e}, {'nome': 'Zeca Jequitibá', 'sexo': 'M', 'vivo': True, 'espera': [{'quem': 'Engano D'}]}]},
                 {'pos': 3, 'nome': 'Rita Curió', 'nivel': 'certo', 'anos': '1942 a 2000', 'espera': [{'quem': 'Clara Sabiá'}]}]
        self.grava(pessoas={'pessoas': gente})
        for modo in ({}, {'com_vivos': True}, {'sem_vivos': True}):
            _, d, avisos, _ = self.monta(**modo)
            p, certo = {x['pos']: x for x in d['pessoas']}, [{'quem': 'Cartório de Campinas', 'o_que': 'O óbito.', 'desde': '10/03/2026'}]
            self.assertNotIn('espera', p[1], modo)
            self.assertEqual(p[2]['espera'], certo, modo)
            self.assertEqual(p[2]['irmaos'][0]['espera'], certo, modo)
            self.assertNotIn('Engano', json.dumps(d, ensure_ascii=False), modo)
            self.assertEqual(len([a for a in avisos if '"espera" pulado' in a]), 2, modo)
        self.assertNotIn('Clara', json.dumps(p[3], ensure_ascii=False))

    def test_com_vivos_nao_muda_quem_ja_morreu(self):
        _, padrao, _, _ = self.monta()
        _, com, _, _ = self.monta(com_vivos=True)
        # na página comum sai o fato que conta quando nasceu um filho vivo, e o papel dele muda de nome. O resto tem de ser igual
        mortos = lambda d: {p['pos']: {k: v for k, v in p.items() if k not in ('fatos', 'passo', 'irmaos', 'pares', 'filhos')} for p in d['pessoas'] if not p['vivo']}
        self.assertEqual(mortos(padrao), mortos(com))
        fatos = lambda d: {p['pos']: {f['texto'] for f in p['fatos']} for p in d['pessoas'] if not p['vivo']}
        for pos, f in fatos(padrao).items():
            self.assertLessEqual(f, fatos(com)[pos])

    def test_com_vivos_e_sem_vivos_juntos_nao_vale(self):
        with self.assertRaises(SystemExit), contextlib.redirect_stdout(io.StringIO()):
            monta.main([str(self.dados), str(self.fotos), str(self.pasta / 'x.html'), '--sem-vivos', '--com-vivos'])
        with self.assertRaisesRegex(ValueError, 'sem_vivos e com_vivos'):
            monta.monta(self.dados, self.fotos, sem_vivos=True, com_vivos=True)

    def test_sem_vivos_tira_os_nomes_do_arquivo(self):
        saida = self.pasta / 'sem.html'
        with contextlib.redirect_stdout(io.StringIO()):
            monta.main([str(self.dados), str(self.fotos), str(saida), '--sem-vivos'])
        pagina = saida.read_bytes()
        for nome in self.vivos:
            self.assertNotIn(nome.encode(), pagina)
            self.assertNotIn(nome.split()[0].encode(), pagina)
        d = dados_de(pagina.decode('utf-8'))
        escrito = monta.dobra(json.dumps({**d, 'fotos': {}}, ensure_ascii=False)).lower()
        for nome in self.vivos:  # nem no endereço, como s:sofia-andiroba
            self.assertIsNone(re.search(rf'\b{monta.dobra(nome.split()[0]).lower()}\b', escrito), nome)
        self.assertTrue(d['familia']['sem_vivos'])
        self.assertEqual({p['nome'] for p in d['pessoas'] if p['vivo']}, {'Pessoa viva'})
        self.assertIn('Otávio Jequitibá', {p['nome'] for p in d['pessoas']}, 'o nome de quem morreu fica')

    def test_registro_de_nascimento_de_vivo(self):
        """O papel prova quem são os pais, e por isso fica. Quando e onde foi, não."""
        pagina, d, avisos, _ = self.monta()
        self.assertTrue(any('registro de uma pessoa viva' in a for a in avisos))
        self.assertNotIn('nascimento-1958', pagina)
        self.assertNotIn('07/10/1958', pagina)
        papel, = [x for x in d['documentos'] if x['slug'].startswith('registro-')]
        self.assertEqual((papel['titulo'], [x['pos'] for x in papel['papeis']]), ('Nascimento de Renato Jequitibá', [4, 5]))
        self.assertEqual([papel[k] for k in ('data', 'ano', 'lugar', 'foto', 'link', 'transcricao')], [None] * 6)
        self.assertEqual(next(p for p in d['pessoas'] if p['pos'] == 4)['passo']['docs'], [papel['slug']], 'a prova continua ligada')
        self.assertFalse([p['pos'] for p in d['pessoas'] if '1958' in json.dumps([p.get('fatos'), p.get('passo')])])
        _, d, avisos, _ = self.monta(True)
        self.assertFalse([x for x in d['documentos'] if x['titulo'].startswith('Nascimento de') and 'Dalva' not in x['titulo']])
        self.assertTrue(any('não entrou nesta versão' in a for a in avisos))

    def test_nascimento_de_vivo_nao_sai_por_outro_caminho(self):
        docs = json.loads((self.dados / 'documentos.json').read_text('utf-8'))['documentos']
        docs += [{'slug': 'batismo-1983', 'titulo': 'Batismo de Saulo Mangaba Jequitibá, 1983', 'tipo': 'batismo', 'ano': 1983, 'data': '05/03/1983', 'lugar': 'campinas', 'papeis': [{'nome': 'Saulo Mangaba Jequitibá', 'papel': 'o batizado'}, {'nome': 'Hélio Jequitibá', 'papel': 'pai'}]}]
        for p in self.cru:
            if p['pos'] == 4:
                p['fatos'] = [*(p.get('fatos') or []), {'ano': 1958, 'texto': 'Registra o filho.', 'docs': ['nascimento-1958-filho-de-otavio']}, {'ano': 1983, 'data': '05/03/1983', 'texto': 'Batiza um sobrinho.'}, {'ano': 1970, 'texto': 'Muda de casa.'}]
                p['historia'] = ['O filho nasceu em 07/10/1958.']
        self.grava(pessoas={'pessoas': self.cru}, documentos=docs, historias=[{'slug': 'h', 'titulo': 'H', 'blocos': [{'t': 'p', 'x': ['Veja o [[nascimento-1958-filho-de-otavio|papel]].']}, {'t': 'papel', 'docs': ['batismo-1983']}]}])
        _, d, avisos, _ = self.monta()
        self.assertEqual([x['titulo'] for x in d['documentos'] if x['slug'].startswith('registro-')], ['Nascimento de Renato Jequitibá', 'Batismo de Saulo Mangaba Jequitibá'])
        self.assertEqual([f['texto'] for f in next(p for p in d['pessoas'] if p['pos'] == 4)['fatos']][-1], 'Muda de casa.')
        self.assertNotIn('1983', json.dumps([d['documentos'], d['pessoas'], d['historias']]))
        self.assertEqual((d['historias'][0]['blocos'][0]['x'], d['historias'][0]['blocos'][1]['docs']), (['Veja o [[registro-1|papel]].'], ['registro-2']))
        self.assertTrue(any('4 Otávio' in a and 'o texto ainda diz 07/10/1958' in a for a in avisos), avisos)
        self.assertEqual([a for a in avisos if 'não existe' in a], [])

    def test_dois_ramos_com_o_mesmo_nome(self):
        """A avó costuma ter o sobrenome do marido: vale o do pai dela. Se os ramos ainda ficarem iguais, os dois se explicam."""
        def ramos(**nomes):
            self.grava(pessoas=[{**p, 'nome': nomes.get(f'p{p["pos"]}', p['nome'])} for p in self.cru], familia={})
            return [x['nome'] for x in self.monta()[1]['familia']['ramos'].values()]
        self.assertEqual(ramos(p6='Nestor Sabiá', p7='Iracema Sabiá'), ['Jequitibá', 'Ipê', 'Sabiá', 'Aroeira'])
        self.assertEqual(ramos(p6='Nestor Aroeira', p7='Iracema Aroeira'), ['Jequitibá', 'Ipê', 'Aroeira (avô, pai da mãe)', 'Aroeira (avó, mãe da mãe)'])

    def test_titulo_com_nome_de_vivo_vira_o_padrao(self):
        pessoas = {'pessoas': [{'pos': 1, 'nome': 'Clara Sabiá', 'vivo': True}, {'pos': 2, 'nome': 'Otávio Sabiá', 'anos': '1900 a 1950', 'nivel': 'certo'}]}
        for titulo, espera in (('Família de Clara Sabiá', 'Nossa família'), ('Família de Otávio Sabiá', 'Família de Otávio Sabiá')):
            self.grava(pessoas=pessoas, familia={'titulo': titulo})
            pagina, d, _, _ = self.monta(sem_vivos=True)
            self.assertEqual(d['familia']['titulo'], espera)
            self.assertIn(f'<title>{espera}</title>', pagina)
            self.assertNotIn('Clara', pagina.split('<style>')[0])

    def test_sem_vivos_guarda_as_ligacoes(self):
        _, d, _, _ = self.monta(True)
        slugs = {x['slug'] for x in d['documentos']}
        citados = [s for p in d['pessoas'] for f in p.get('fatos', []) for s in f['docs']]
        citados += re.findall(r'\[\[([\w-]+)\|', json.dumps(d['historias'], ensure_ascii=False))
        self.assertTrue(citados)
        self.assertEqual([s for s in citados if s not in slugs], [])

    def test_posicao_fora(self):
        _, d, _, _ = self.monta()
        self.assertEqual(d['familia']['fora'], [10])
        self.cru.append({'pos': 20, 'nome': 'Fulano Ipê', 'sexo': 'M', 'nivel': 'pista', 'anos': '1850 a 1900'})
        self.grava(pessoas={'pessoas': self.cru})
        pagina, _, avisos, _ = self.monta()
        self.assertNotIn('Fulano', pagina)
        self.assertTrue(any('posição 20 fora' in a for a in avisos))

    def test_sem_familia_json(self):
        (self.dados / 'familia.json').unlink()
        _, d, _, _ = self.monta()
        self.assertEqual(d['familia']['titulo'], 'Nossa família')
        self.assertEqual(d['familia']['fora'], [])
        self.assertEqual([d['familia']['ramos'][str(i)]['nome'] for i in (4, 5, 6, 7)], ['Jequitibá', 'Ipê', 'Sabiá', 'Aroeira'])


class Vivos(Base):
    """Quem não tem notícia de morte e pode estar vivo é tratado como vivo."""

    def situacao(self, **p):
        self.grava(pessoas={'pessoas': [{'pos': 1, 'nome': 'Clara Sabiá', 'vivo': True}, {'pos': 2, 'nome': 'Renato Jequitibá', 'sexo': 'M', 'nivel': 'certo', **p}]})
        _, d, avisos, _ = self.monta()
        return d['pessoas'][1]['vivo'], [a for a in avisos if 'tratada como viva' in a]

    def test_novo_e_sem_morte(self):
        for p in ({'nasc': {'ano': 1950}}, {'nasc': {'texto': 'por volta de 1950'}}, {'anos': 'nasceu em 1950'}, {}, {'nasc': {'ano': 1950}, 'morte': {'texto': 'não se sabe se já morreu'}}):
            vivo, avisos = self.situacao(**p)
            self.assertTrue(vivo, p)
            self.assertEqual(len(avisos), 1, p)

    def test_com_morte_ou_muito_antigo(self):
        for p in ({'nasc': {'ano': 1950}, 'morte': {'ano': 2001}}, {'anos': '1950 a 2001'}, {'morte': 'Já morreu'}, {'nasc': {'ano': 1950}, 'morte': {'texto': 'já falecido'}}, {'nasc': {'ano': HOJE - monta.IDADE}}):
            vivo, avisos = self.situacao(**p)
            self.assertFalse(vivo, p)
            self.assertEqual(avisos, [], p)

    def test_a_conta_olha_os_pais_e_os_filhos(self):
        """Quem teve filho em 1905 passou dos 110 anos, mesmo sem data nenhuma. E ninguém nasce muito depois de o pai morrer."""
        def vivos(**mais):
            f = [{'pos': 1, 'nome': 'Clara Sabiá', 'sexo': 'F', 'vivo': True}, {'pos': 2, 'nome': 'Renato Sabiá', 'sexo': 'M', 'nivel': 'certo', 'anos': '1935 a 1990'}, {'pos': 5, 'nome': 'Joana Curió', 'sexo': 'F', 'nivel': 'certo', 'anos': '1905 a 1988'},
                 {'pos': 10, 'nome': 'Tomé Curió', 'sexo': 'M', 'nivel': 'familia'}, {'pos': 11, 'nome': 'Rita Ipê', 'sexo': 'F', 'nivel': 'familia'}]
            self.grava(pessoas=[{**p, **mais.get(f'p{p["pos"]}', {})} for p in f], documentos=mais.get('documentos', []))
            self.d = self.monta()[1]
            return {x['nome'].split()[0]: 'nao' if not x['vivo'] else 'talvez' if x.get('sem_noticia') else 'sim' for p in self.d['pessoas'] for x in monta.cada(p)}
        papel = [{'slug': 'a', 'titulo': 'Recibo', 'ano': 1920, 'papeis': [{'pos': 10, 'papel': 'citado'}, {'pos': 11, 'papel': 'citada'}]}]
        r = vivos(documentos=papel)
        self.assertEqual((r['Tomé'], r['Rita'], r['Clara']), ('nao', 'nao', 'sim'), 'o papel de 1920 não faz de ninguém uma pessoa viva')
        self.assertEqual({p['nome']: p['nivel'] for p in self.d['pessoas']}['Tomé Curió'], 'familia')
        self.assertEqual(vivos(p10={'anos': 'citado em 1941'})['Tomé'], 'nao', '"citado em 1941" não é nascimento')
        tios = {'irmaos': [{'nome': 'Bento Curió', 'sexo': 'M', 'anos': 'casou em 1924', 'nota': 'nasceu por volta de 1899, pela idade. Casou em 14/05/1924.'}, {'nome': 'Lia Curió', 'sexo': 'F'}, {'nome': 'Nilo Curió', 'sexo': 'M', 'anos': 'citado em 1931'}]}
        r = vivos(p5=tios)
        self.assertEqual((r['Bento'], r['Lia'], r['Nilo']), ('nao', 'talvez', 'talvez'))
        r = vivos(p5=tios, p10={'morte': {'ano': 1909}})
        self.assertEqual((r['Lia'], r['Nilo']), ('nao', 'nao'), 'o pai morreu em 1909')
        for morte in ({'ano': 1909, 'texto': 'depois de 1909'}, 'foi sepultado depois de 12/05/1909', 'entre 1900 e 1930', {'ano': 1900, 'texto': 'morreu entre 1900 e 1930'}):
            for anos in (None, '1870 a 1909'):
                r = vivos(p5=tios, p10={'morte': morte, 'anos': anos})
                self.assertEqual((r['Tomé'], r['Lia'], r['Nilo']), ('nao', 'talvez', 'talvez'), f'o pai pode ter morrido bem depois: {morte}, {anos}')
        for morte in ('antes de 1909', 'entre 1900 e 1909', 'foi sepultado em 12/05/1909'):
            self.assertEqual(vivos(p5=tios, p10={'morte': morte})['Lia'], 'nao', morte)
        self.assertEqual(vivos(p5={'anos': None, 'nasc': None})['Joana'], 'talvez', 'só o filho, de 1935')
        self.assertEqual(vivos(p5={'anos': None, 'vivo': True}, p10={'vivo': True})['Tomé'], 'sim', 'o que está escrito vale mais')

    def test_data_que_vai_ate_um_ano_recente_nao_prova_que_morreu(self):
        for p in ({'nasc': {'texto': 'entre 1900 e 1950'}}, {'nasc': {'ano': 1900, 'texto': 'entre 1900 e 1950'}}, {'anos': 'nasceu entre 1900 e 1950'},
                  {'nasc': {'texto': 'batizado entre 05/1900 e 06/1950'}}, {'nasc': {'texto': 'depois de 1900'}}, {'anos': 'nasceu depois de 1950'}):
            self.assertTrue(self.situacao(**p)[0], p)
        for p in ({'nasc': {'texto': 'entre 1880 e 1890'}}, {'nasc': {'ano': 1901, 'texto': '12/05/1901, registrado depois de 1950'}}, {'anos': 'nasceu depois de 1900, morreu em 1980'}):
            self.assertFalse(self.situacao(**p)[0], p)

    def test_ou_e_decada_valem_o_ultimo_ano(self):
        for p in ({'nasc': {'texto': '1900 ou 1950'}}, {'nasc': {'ano': 1900, 'texto': '12/05/1900 ou 12/05/1950, em Campinas'}}, {'anos': 'nasceu em 1900 ou 1950'}, {'nasc': {'ano': 1910, 'texto': 'década de 1910'}}, {'anos': 'nasceu na década de 1910'}):
            self.assertTrue(self.situacao(**p)[0], p)
        for p in ({'nasc': {'texto': '1880 ou 1890'}}, {'nasc': {'ano': 1900, 'texto': 'década de 1900'}}, {'nasc': {'ano': 1901, 'texto': '12/05/1901, registrado em 1950 ou 1951'}}, {'anos': 'nasceu em 1900 ou 1950, morreu em 1980'}):
            self.assertFalse(self.situacao(**p)[0], p)

    def test_faixa_na_nota_ou_entre_nao_conta_como_morte(self):
        for p in ({'anos': 'nasceu entre 1900 a 1950'}, {'anos': 'entre 1940-1945'}):
            self.assertTrue(self.situacao(**p)[0], p)
        for p in ({'anos': 'nasceu entre 1880-1890'}, {'anos': 'nasceu entre 1940 a 1945, morreu em 2005'}):
            self.assertFalse(self.situacao(**p)[0], p)
        irmaos = [
            {'nome': 'Zeca Jequitibá', 'sexo': 'M', 'anos': 'nasceu em 1950', 'nota': 'Morou no Recife de 1975 a 1990.'},
            {'nome': 'Dora Jequitibá', 'sexo': 'F', 'anos': 'nasceu entre 1940-1945', 'nota': 'Estudou em Campinas 1960-1965.'},
            {'nome': 'Nina Jequitibá', 'sexo': 'F', 'anos': 'nasceu em 1938', 'nota': 'Já tinha morrido em 1995.'},
            {'nome': 'Alípio Jequitibá', 'sexo': 'M', 'anos': '1938 a 1990', 'nota': 'Trabalhou de 1960 a 1980.'},
        ]
        self.grava(pessoas={'pessoas': [{'pos': 1, 'nome': 'Clara Sabiá', 'vivo': True}, {'pos': 2, 'nome': 'Renato Jequitibá', 'nivel': 'certo', 'anos': '1920 a 2001', 'irmaos': irmaos}]})
        _, d, _, _ = self.monta()
        self.assertEqual([(x['vivo'], 'nota' in x) for x in d['pessoas'][1]['irmaos']], [(True, False), (True, False), (False, True), (False, True)])
        dados = json.dumps(self.monta(sem_vivos=True)[1], ensure_ascii=False)  # só os dados: o programa das bandeiras cita as capitais
        for segredo in ('Zeca', 'Dora', 'Recife', 'Campinas'):
            self.assertNotIn(segredo, dados)

    def test_fato_da_morte_de_parente_nao_e_a_da_pessoa(self):
        for texto in ('Morre o pai, Tomé.', 'Morre seu pai, Tomé.', 'Faleceu sua mãe, Rita.', 'Morre um filho.', 'Falece uma irmã, em Vila do Ipê.'):
            p = {'nasc': {'ano': 1950}, 'fatos': [{'ano': 1990, 'texto': texto}]}
            self.assertTrue(self.situacao(**p)[0], texto)
            self.assertNotIn('Renato', json.dumps(self.monta(sem_vivos=True)[1], ensure_ascii=False), texto)
        for texto in ('Morre em Vila do Ipê.', 'Morreu.', 'Falece um ano depois da mulher.', 'Morre de febre amarela.'):
            self.assertFalse(self.situacao(nasc={'ano': 1950}, fatos=[{'ano': 1990, 'texto': texto}])[0], texto)

    DE_OUTRO = ('Citada como filha no óbito do pai, em 2003.', 'Foi ela quem declarou o óbito da mãe, em 2001.', 'Tinha 7 anos quando o pai morreu.', 'Sua mãe faleceu em 2001.', 'Morreu o marido em 1999.',
                'Citada na declaração de óbito do Bento, em 2003.', 'É filha do falecido Bento.', 'Aparece no registro de óbito de sua avó.')
    DELA = ('Morreu em 2003.', 'Óbito em 2003.', 'Índice de óbito: 2003.', 'O óbito dela é de 2003.', 'Citada no óbito do pai. Morreu em 2003.', 'O pai morreu em 1990 e ela faleceu em 2003.',
            'Citada no índice de óbito de Nina Jequitibá, em 2003.', 'Foi sepultada com o marido.')

    def test_obito_de_parente_na_nota_nao_e_o_da_pessoa(self):
        for nota in self.DE_OUTRO + self.DELA:
            irma = {'nome': 'Nina Jequitibá', 'sexo': 'F', 'anos': 'nasceu em 1960', 'nota': nota}
            self.grava(pessoas={'pessoas': [{'pos': 1, 'nome': 'Clara Sabiá', 'vivo': True}, {'pos': 2, 'nome': 'Renato Jequitibá', 'nivel': 'certo', 'anos': '1940 a 2001', 'irmaos': [irma]}]})
            self.assertEqual(self.monta()[1]['pessoas'][1]['irmaos'][0]['vivo'], nota in self.DE_OUTRO, nota)
            self.assertEqual('Nina' in json.dumps(self.monta(sem_vivos=True)[1], ensure_ascii=False), nota in self.DELA, nota)

    def test_mandato_na_nota_nao_e_nascimento_e_morte(self):
        irmaos = [{'nome': 'Breno Jequitibá', 'sexo': 'M', 'nota': 'Foi prefeito de Salinas de 1973 a 1976.'}, {'nome': 'Caio Jequitibá', 'sexo': 'M', 'nota': '1973 a 1976, prefeito de Salinas'},
                  {'nome': 'Ivo Jequitibá', 'sexo': 'M', 'nota': '14/08/1936 a 09/11/1996, no Rio'}, {'nome': 'Rui Jequitibá', 'sexo': 'M', 'nota': '1936 a 1996'}]
        for campo in ('irmaos', 'irmaos_e_filhos'):
            self.grava(pessoas={'pessoas': [{'pos': 1, 'nome': 'Clara Sabiá', 'vivo': True}, {'pos': 2, 'nome': 'Renato Jequitibá', 'nivel': 'certo', 'anos': '1940 a 2001', campo: [{**x, 'relacao': 'irmão'} for x in irmaos]}]})
            _, d, _, _ = self.monta()
            self.assertEqual([x['vivo'] for x in d['pessoas'][1][campo]], [True, True, False, False], campo)

    def test_irmao_com_data_que_vai_ate_um_ano_recente(self):
        irmaos = [{'nome': f'Irmão{i} Jequitibá', 'sexo': 'M', 'anos': a, 'nota': 'Mora na rua do Cedro.'} for i, a in enumerate(
            ('nasceu entre 1900 e 1950', 'nasceu depois de 1900', 'nasceu entre 1880 e 1890'))]
        self.grava(pessoas={'pessoas': [{'pos': 1, 'nome': 'Clara Sabiá', 'vivo': True}, {'pos': 2, 'nome': 'Renato Jequitibá', 'nivel': 'certo', 'anos': '1920 a 2001', 'irmaos': irmaos}]})
        _, d, _, _ = self.monta()
        self.assertEqual([x['vivo'] for x in d['pessoas'][1]['irmaos']], [True, True, False])
        self.assertEqual(['nota' in x for x in d['pessoas'][1]['irmaos']], [False, False, True])

    def test_cidade_que_comeca_como_morreu_nao_e_noticia_de_morte(self):
        for anos in ('nasceu em Morretes em 1950', 'nasceu em 1950 no Morro do Chapéu', 'nasceu em Morrinhos, 1950'):
            self.assertTrue(self.situacao(anos=anos)[0], anos)
        irmaos = [{'nome': f'Irmão{i} Jequitibá', 'sexo': 'M', 'anos': 'nasceu em 1950', 'nota': n} for i, n in enumerate(('Mora em Morro Agudo.', 'Morreu em Morretes.'))]
        self.grava(pessoas={'pessoas': [{'pos': 1, 'nome': 'Clara Sabiá', 'vivo': True}, {'pos': 2, 'nome': 'Renato Jequitibá', 'nivel': 'certo', 'anos': '1920 a 2001', 'irmaos': irmaos}]})
        _, d, _, _ = self.monta()
        self.assertEqual([(x['vivo'], 'nota' in x) for x in d['pessoas'][1]['irmaos']], [(True, False), (False, True)])

    def test_vivo_perde_o_resto_da_ficha(self):
        self.situacao(nasc={'ano': 1950, 'lugar': 'recife'}, historia=['Mora na rua das Flores.'])
        self.assertNotIn('rua das Flores', self.monta()[0])

    def test_parentes(self):
        self.grava(pessoas={'pessoas': [{'pos': 1, 'nome': 'Clara Sabiá', 'vivo': True}, {'pos': 2, 'nome': 'Renato Jequitibá', 'nivel': 'certo', 'anos': '1940 a 2001', 'irmaos': [
            {'nome': 'Zeca Jequitibá', 'sexo': 'M', 'anos': 'nasceu em 1945', 'nota': 'Mora na rua das Flores.'}, {'nome': 'Nina Jequitibá', 'sexo': 'F', 'anos': '1938 a 1990'}]}]})
        _, d, avisos, _ = self.monta()
        zeca, nina = d['pessoas'][1]['irmaos']
        self.assertTrue(zeca['vivo'])
        self.assertFalse({'anos', 'nota'} & set(zeca))
        self.assertEqual((nina['vivo'], nina['anos']), (False, '1938 a 1990'))
        self.assertTrue(any('Zeca' in a for a in avisos))

    def familia_com_tios(self):
        self.grava(pessoas={'pessoas': [
            {'pos': 1, 'nome': 'Clara Sabiá', 'sexo': 'F', 'vivo': True, 'irmaos': [{'nome': 'Breno Sabiá', 'sexo': 'M', 'vivo': True}]},
            {'pos': 2, 'nome': 'Renato Sabiá', 'sexo': 'M', 'vivo': True, 'nasc': {'ano': 1955}, 'irmaos': [
                {'nome': 'Rita Curió', 'sexo': 'F', 'anos': 'nasceu em 1950', 'nota': 'Mora na rua do Cedro.', 'filhos': [{'nome': 'Iara Curió', 'sexo': 'F'}]},
                {'nome': 'Bento Sabiá', 'sexo': 'M', 'anos': '1948 a 1999', 'nota': 'Morava com Rita Curió.', 'lado': 'pai'}]}]})

    def test_irmaos_de_quem_esta_vivo_aparecem(self):
        self.familia_com_tios()
        pagina, d, _, _ = self.monta()
        self.assertEqual([x['nome'] for x in d['pessoas'][0]['irmaos']], ['Breno Sabiá'])
        rita, bento = d['pessoas'][1]['irmaos']
        self.assertEqual(rita, {'nome': 'Rita Curió', 'sexo': 'F', 'nivel': 'certo', 'filhos': [{'nome': 'Iara Curió', 'sexo': 'F', 'vivo': True, 'sem_noticia': True}], 'vivo': True, 'sem_noticia': True})
        self.assertEqual((bento['vivo'], bento['anos'], bento['lado']), (False, '1948 a 1999', 'pai'))
        self.assertNotIn('rua do Cedro', pagina)
        self.assertNotIn('nasc', d['pessoas'][1])

    def test_irmaos_de_quem_esta_vivo_sem_vivos_nao_vazam(self):
        self.familia_com_tios()
        _, d, _, _ = self.monta(sem_vivos=True)
        escrito = json.dumps(d, ensure_ascii=False)
        for nome in ('Clara', 'Breno', 'Renato', 'Rita', 'Curió', 'Iara', 'rua do Cedro'):
            self.assertFalse(nome in escrito, nome)
        rita, bento = d['pessoas'][1]['irmaos']
        self.assertEqual((rita['nome'], rita['filhos'][0]['nome']), (monta.ESCONDIDO, monta.ESCONDIDO))
        self.assertEqual((bento['nome'], bento['nota']), ('Bento Sabiá', 'Morava com uma pessoa viva.'))


class Casa(Base):
    """Uma família pequena, para os testes dos parentes de lado."""

    CASA = [
        {'pos': 1, 'nome': 'Clara Sabiá', 'sexo': 'F', 'vivo': True},
        {'pos': 2, 'nome': 'Renato Sabiá', 'sexo': 'M', 'anos': '1930 a 1990', 'nivel': 'certo'},
        {'pos': 3, 'nome': 'Rosa Ipê', 'sexo': 'F', 'anos': '1935 a 1999', 'nivel': 'certo'},
        {'pos': 4, 'nome': 'Bento Sabiá', 'sexo': 'M', 'anos': '1895 a 1970', 'nivel': 'provado'},
        {'pos': 5, 'nome': 'Joana Curió', 'sexo': 'F', 'anos': '1900 a 1975', 'nivel': 'provado'}]

    def casa(self, parentes=(), anotados=None, sem_vivos=False, documentos=(), **mais):
        """Monta a família acima. mais: campos novos por posição, como p2={'irmaos': [...]}."""
        self.grava(pessoas=[{**p, **mais.get(f'p{p["pos"]}', {})} for p in self.CASA], parentes={'parentes': list(parentes)}, documentos=list(documentos))
        if anotados is not None:
            self.grava(anotados={'parentes': anotados})
        self.pagina, self.d, self.avisos, self.conta = self.monta(sem_vivos)
        return {x['id']: x for x in self.d['parentes']}

    def avisou(self, *partes):
        self.assertTrue(any(all(p in a for p in partes) for a in self.avisos), f'{partes} não está em {self.avisos}')

    ZEFA = {'irmaos': [{'nome': 'Josefa Sabiá', 'sexo': 'F', 'anos': '1922 a 1980', 'pares': [{'nome': 'Tomé Angico', 'sexo': 'M', 'anos': '1920 a 1981'}], 'filhos': [{'nome': 'Lino Angico', 'sexo': 'M', 'anos': '1945 a 2001'}]}]}


class Parentes(Casa):
    """Quem não é antepassado: parentes.json, o que se escreve dentro das fichas e o campo irmaos_e_filhos."""

    def test_jeitos_de_apontar(self):
        r = self.casa([
            {'slug': 'neto', 'nome': 'Caio Angico', 'sexo': 'M', 'anos': '1970 a 2010', 'filho_de': ['p2>Josefa>Lino', '?']},
            {'slug': 'bisneto', 'nome': 'Ivo Angico', 'sexo': 'M', 'anos': '1995 a 2015', 'filho_de': ['neto', '?']},
            {'slug': 'tio', 'nome': 'Raul Sabiá', 'sexo': 'M', 'anos': '1925 a 1999', 'filho_de': [4, 'p5']},
            {'slug': 'cunhado', 'nome': 'Davi Angico', 'sexo': 'M', 'anos': '1918 a 1960', 'irmao_de': 'p2>Josepha Sabiá>Tomé'},
            {'nome': 'Vera Umbu', 'sexo': 'F', 'anos': '1926 a 1990', 'casou_com': [{'com': 'tio', 'ano': 1950, 'texto': 'Casam em Olinda.'}]},
            {'slug': 'pelo-codigo', 'nome': 'Nilo Angico', 'sexo': 'M', 'anos': '1947 a 1990', 'filho_de': ['2:0', '2:0/p0']}], p2=self.ZEFA)
        self.assertEqual([a for a in self.avisos if 'json' in a], [])
        self.assertEqual({k: x['filho_de'] for k, x in r.items()}, {'s:neto': ['2:0/0'], 's:bisneto': ['s:neto'], 's:tio': ['p4', 'p5'], 's:cunhado': [], 's:vera-umbu': [], 's:pelo-codigo': ['2:0', '2:0/p0']})
        self.assertEqual(r['s:cunhado']['irmao_de'], '2:0/p0')
        self.assertEqual(r['s:vera-umbu']['casou_com'], [{'com': 's:tio', 'ano': 1950, 'texto': 'Casam em Olinda.'}])

    def test_avisa_quando_nao_acha(self):
        r = self.casa([
            {'slug': 'a', 'nome': 'Um Angico', 'filho_de': 'p9'}, {'slug': 'b', 'nome': 'Dois Angico', 'filho_de': 'p2>Zulmira'}, {'slug': 'c', 'nome': 'Três Angico', 'filho_de': 'Lino Angico'},
            {'slug': 'd', 'nome': 'Quatro Angico', 'filho_de': 'nao-existe'}, {'slug': 'e', 'nome': 'Cinco Angico', 'filho_de': 'a'}, {'slug': 'f', 'nome': 'Seis Angico'}, {'slug': 'f', 'nome': 'Sete Angico', 'filho_de': 'p4'}, {'filho_de': 'p4'}, 'texto'], p2=self.ZEFA)
        self.assertEqual(r, {})
        self.avisou('parentes.json, a:', 'Não há ninguém na posição 9')
        self.avisou('parentes.json, b:', 'Não achei "Zulmira" ao lado de p2. Ali há: Josefa Sabiá, Rosa Ipê, Clara Sabiá')
        self.avisou('parentes.json, c:', 'Você quis dizer "p2>Josefa Sabiá>Lino Angico"?')
        self.avisou('parentes.json, d:', 'Não achei "nao-existe"', '"p4>Nome"')
        self.avisou('parentes.json, e:', 'não se liga a ninguém da árvore')
        self.avisou('dois com o slug "f"')
        self.avisou('parente sem nome')

    def test_nome_que_serve_a_dois_nao_e_escolhido(self):
        self.casa([{'slug': 'x', 'nome': 'Um Sabiá', 'filho_de': 'p2>Ana'}], p2={'irmaos': [{'nome': 'Ana Rita Sabiá', 'anos': '1921 a 1980'}, {'nome': 'Ana Paula Sabiá', 'anos': '1923 a 1980'}]})
        self.avisou('"Ana" pode ser mais de uma pessoa ao lado de p2: Ana Rita Sabiá, Ana Paula Sabiá')

    def test_filho_do_casal_ou_de_um_so(self):
        dois = {'irmaos': [{'nome': 'Josefa Sabiá', 'sexo': 'F', 'anos': '1922 a 1980', 'pares': [{'nome': 'Tomé Angico', 'anos': '1920 a 1950'}, {'nome': 'Gil Umbu', 'anos': '1921 a 1990'}]}]}
        f = lambda *de: [{'slug': 'x', 'nome': 'Lia Angico', 'anos': '1948 a 2000', 'filho_de': list(de)}]
        self.assertEqual(self.casa(f('p2>Josefa'), p2=self.ZEFA)['s:x']['filho_de'], ['2:0', '2:0/p0'])
        self.avisou('Entrou como filho do casal, com Tomé Angico', '["p2>Josefa Sabiá", "?"]')
        self.assertEqual(self.casa(f('p2>Josefa', '?'), p2=self.ZEFA)['s:x']['filho_de'], ['2:0'])
        self.assertEqual([a for a in self.avisos if 'casal' in a], [])
        self.assertEqual(self.casa(f('p2>Josefa'), p2=dois)['s:x']['filho_de'], ['2:0'])
        self.avisou('teve mais de um par')
        self.assertEqual(self.casa(f('p2>Josefa', 'p2>Josefa>Gil'), p2=dois)['s:x']['filho_de'], ['2:0', '2:0/p1'])

    def test_par_novo_so_com_o_nome(self):
        r = self.casa([{'slug': 'x', 'nome': 'Raul Sabiá', 'sexo': 'M', 'anos': '1925 a 1999', 'filho_de': [4, 5], 'casou_com': [{'com': 'Elza Umbu', 'sexo': 'F', 'anos': '1930 a 1988', 'ano': 1951}]}])
        self.assertEqual([(y['nome'], y['anos'], y['casamento']['ano']) for y in r['s:x']['pares']], [('Elza Umbu', '1930 a 1988', 1951)])

    def test_ninguem_e_antepassado_de_si_mesmo(self):
        r = self.casa([{'slug': 'a', 'nome': 'Um Sabiá', 'anos': '1900 a 1950', 'filho_de': ['p4', 'b']}, {'slug': 'b', 'nome': 'Dois Sabiá', 'anos': '1900 a 1950', 'filho_de': ['a', '?']}])
        self.assertEqual((r['s:a']['filho_de'], r['s:b']['filho_de']), (['p4', 's:b'], []))
        self.avisou('antepassada de si mesma')

    def test_mesma_pessoa_em_dois_lugares(self):
        r = self.casa([{'slug': 'x', 'nome': 'Zefa Sabiá', 'mesmo_que': 'p2>Josefa', 'casou_com': [{'com': 'Gil Umbu', 'ano': 1960, 'anos': '1921 a 1990'}]}], p2=self.ZEFA)
        self.assertEqual(r['s:x']['mesmo_que'], '2:0')
        self.casa(p2={'irmaos': [{'nome': 'Rosa Ipê', 'sexo': 'F', 'anos': '1935 a 1999', 'mesmo_que': 'p3'}]})  # os dois ramos descem do mesmo casal
        self.assertEqual(self.d['pessoas'][1]['irmaos'][0]['mesmo_que'], 'p3')
        self.casa(p2={'irmaos': [{'nome': 'Josefa Sabiá', 'anos': '1922 a 1980', 'mesmo_que': 'p4'}]})
        self.assertNotIn('mesmo_que', self.d['pessoas'][1]['irmaos'][0])
        self.avisou('"mesmo_que" não vale')

    def test_repetido_nao_junta_sozinho_mas_avisa(self):
        self.casa([{'slug': 'x', 'nome': 'Josepha Sabiá', 'sexo': 'F', 'anos': '1922 a 1980', 'filho_de': [4, 5]}], p2=self.ZEFA)
        self.avisou('mesmo nome e os mesmos pais', '"mesmo_que": "p2>Josefa Sabiá"')

    def test_pares_datas_e_casamento_dentro_de_um_parente(self):
        self.casa(p2={'irmaos': [
            {'nome': 'Josefa Sabiá', 'sexo': 'F', 'nasc': {'ano': 1922}, 'morte': '11/02/1979', 'casamento': {'com': 'Gil', 'ano': 1948, 'texto': 'Casa com Gil.'}, 'pares': [{'nome': 'Tomé Angico', 'anos': '1920 a 1945', 'casamento': 1940}, {'nome': 'Gil Umbu', 'anos': '1919 a 1990'}],
             'filhos': [{'nome': 'Lino Angico', 'anos': '1941 a 2001', 'par': 'Tomé'}, {'nome': 'Zito', 'anos': '1950 a 1951'}]},
            {'nome': 'Raul Sabiá', 'anos': '1925 a 1999', 'casamento': '1951, em Olinda'}]})
        zefa, raul = self.d['pessoas'][1]['irmaos']
        self.assertEqual((zefa['anos'], zefa['morte']), ('1922 a 1979', {'texto': '11/02/1979', 'ano': 1979, 'lugar': None}))
        self.assertEqual([y['casamento']['ano'] for y in zefa['pares']], [1940, 1948])
        self.assertEqual((zefa['filhos'][0]['par'], zefa['filhos'][0]['par_id']), ('Tomé Angico', '2:0/p0'))
        self.assertEqual((raul['casamento']['ano'], raul['casamento']['texto']), (1951, '1951, em Olinda'))
        self.avisou('o filho Zito não diz de qual casamento é')
        self.casa(p2={'irmaos': [{'nome': 'Raul Sabiá', 'anos': '1925 a 1999', 'lado': 'pai', 'par': 'Dita Umbu'}]})
        self.avisou('irmão Raul Sabiá', '"par" diz Dita Umbu', 'não está em "pares" de p4')

    # ----- irmaos_e_filhos -----

    def linhas(self, *l, irmaos=(), pares=(), mae=()):
        novos = self.casa(p2={'irmaos': list(irmaos)}, p4={'pares': list(pares), 'irmaos_e_filhos': [dict(zip(('nome', 'relacao', 'nota'), x)) for x in l]}, p5={'irmaos_e_filhos': [dict(zip(('nome', 'relacao', 'nota'), x)) for x in mae]})
        c = self.conta['linhas']
        return novos, (c['nomes'], c['juntaram'], c['entraram'], len(c['fora']))

    def test_linha_repetida_junta(self):
        irmaos = [{'nome': 'Izolina Sabiá', 'sexo': 'F', 'anos': 'cerca de 1922'}, {'nome': 'Valdomiro Sabiá', 'sexo': 'M', 'anos': '1924 a 1990'}, {'nome': 'Fulgêncio Sabiá', 'sexo': 'M', 'anos': '1926 a 1990'}, {'nome': 'Lindolfo Sabiá', 'sexo': 'M'}]
        l = [('Izolina (ou Isolina) Sabiá', 'filha, já falecida', 'nasceu por volta de 1922'), ('Waldomiro Sabiá', 'filho, já falecido', ''), ('Fulgêncio e Lindolpho', 'filhos', '')]
        novos, conta = self.linhas(*l, irmaos=irmaos, mae=l)
        self.assertEqual((novos, conta), ({}, (8, 8, 0, 0)))

    def test_linha_nova_entra_uma_vez_com_pai_e_mae(self):
        novos, conta = self.linhas(('Ivete Sabiá', 'filha, provável', 'batizada em 19/10/1895'), ('Outros filhos', 'sem nome aqui', ''), ('Zeca Umbu', 'primo', ''), mae=[('Ivete', 'filha', 'batizada em 19/10/1895')])
        self.assertEqual(conta, (4, 1, 1, 2))
        self.assertEqual((novos['4:e0']['filho_de'], novos['4:e0']['nivel'], novos['4:e0']['anos'], novos['4:e0']['sexo']), (['p4', 'p5'], 'provavel', 'batizada em 1895', 'F'))
        self.assertEqual([x.split(': ')[1] for x in self.conta['linhas']['fora']], ['Outros filhos', 'Zeca Umbu'])

    def test_linha_diz_quem_e_a_mae(self):
        novos, conta = self.linhas(('Ubirajara Umbu', 'filho, com Odete', ''), ('Otacílio', 'filho', 'com Odete. Nasceu em 1890.'), ('Noel', 'filho, com Dita', ''), pares=[{'nome': 'Odete Umbu', 'sexo': 'F', 'anos': '1870 a 1920'}])
        self.assertEqual([x['filho_de'] for x in novos.values()], [['p4', '4:p0'], ['p4', '4:p0'], ['p4']])
        self.avisou('Noel é "com Dita"')

    def test_na_duvida_nao_junta(self):
        maria = {'nome': 'Maria José Sabiá', 'sexo': 'F', 'anos': '1922 a 1980'}
        self.assertEqual(self.linhas(('Maria', 'filha', ''), irmaos=[maria])[1], (1, 0, 0, 1), 'Maria e Maria José podem ser duas')
        self.assertIn('pode ser Maria José Sabiá', self.conta['linhas']['fora'][0])
        self.assertEqual(self.linhas(('Maria', 'filha', 'nasceu em 1922'), irmaos=[maria])[1], (1, 1, 0, 0), 'com o mesmo ano é ela')
        antonio = [{'nome': 'Antonio Sabiá', 'sexo': 'M', 'anos': '1819 a 1823'}]
        self.assertEqual(self.linhas(('Antonio Sabiá', 'filho', 'batizado em 17/09/1831'), irmaos=antonio)[1], (1, 0, 1, 0), 'o nome foi dado a outro filho')
        self.assertEqual(self.linhas(('Antonio Sabiá, o segundo', 'filho', ''), irmaos=antonio)[1], (1, 0, 1, 0))
        self.assertEqual(self.linhas(('Ana Sabiá', 'filha', ''), irmaos=[{'nome': 'Ana Sabiá', 'sexo': 'F'}, {'nome': 'Anna Sabiá', 'sexo': 'F'}])[1], (1, 0, 0, 1))

    def test_tio_e_sobrinho_com_o_mesmo_nome(self):
        self.casa(p2={'irmaos': [{'nome': 'Raimundo Sabiá', 'sexo': 'M', 'anos': '1922 a 1980'}]}, p4={'irmaos': [{'nome': 'Raimundo Sabiá', 'sexo': 'M', 'anos': '1890 a 1950'}], 'irmaos_e_filhos': [{'nome': 'Raimundo Sabiá', 'relacao': 'filho'}, {'nome': 'Raimundo Sabiá', 'relacao': 'irmão'}]})
        self.assertEqual((self.d['parentes'], self.conta['parentes'], self.conta['linhas']['juntaram']), ([], 2, 2))

    def test_meio_irmao_que_a_ficha_da_mae_diz_que_e_filho(self):
        novos, _ = self.linhas(irmaos=[{'nome': 'Teodora Sabiá', 'sexo': 'F', 'lado': 'pai', 'anos': '1922 a 1980'}], mae=[('Teodora Sabiá', 'filha', '')])
        self.assertEqual(novos['2:0+'], {'id': '2:0+', 'nome': 'Teodora Sabiá', 'mesmo_que': '2:0', 'filho_de': ['p4', 'p5'], 'vivo': False, 'nivel': 'certo'})
        self.avisou('p2>Teodora Sabiá está com "lado"')

    # ----- quem está vivo -----

    def test_uma_decisao_por_pessoa(self):
        """A notícia da morte vale nos dois lugares, e o aviso de que vive também."""
        for relacao, vivo in (('filha, já falecida', False), ('filha', True)):
            self.linhas(('Izolina Sabiá', relacao, 'nasceu em 1934'), irmaos=[{'nome': 'Izolina Sabiá', 'sexo': 'F', 'anos': 'nasceu em 1934'}])
            self.assertEqual({x['vivo'] for p in self.d['pessoas'] for x in monta.cada(p) if 'Izolina' in x['nome']}, {vivo}, relacao)
        self.linhas(('Izolina Sabiá', 'filha, já falecida', ''), irmaos=[{'nome': 'Izolina Sabiá', 'sexo': 'F', 'vivo': True}])
        self.assertEqual({x['vivo'] for p in self.d['pessoas'] for x in monta.cada(p) if 'Izolina' in x['nome']}, {True}, 'na contradição, protege')

    def test_sem_noticia_de_morte_conta_como_vivo(self):
        f = lambda **x: self.casa([{'slug': 'x', 'nome': 'Raul Sabiá', 'filho_de': [4, 5], **x}])['s:x']
        for x in ({'nasc': {'ano': HOJE - 109}}, {'nasc': 'por volta de 1950'}, {'anos': 'nasceu em 1950'}, {}, {'vivo': False}, {'casou_com': [{'com': 'Elza Umbu', 'ano': 1960}]}, {'nasc': 1950, 'morte': 'não se sabe se já morreu'}):
            self.assertTrue(f(**x)['vivo'], x)
        for x in ({'nasc': {'ano': HOJE - 110}}, {'morte': 'Já morreu'}, {'nasc': 1950, 'morte': {'ano': 2000}}, {'nota': 'Já falecido.'}):
            self.assertFalse(f(**x)['vivo'], x)

    VAZA = [
        {'slug': 'iara-umbu', 'nome': 'Iara (ou Yara) Umbu', 'sexo': 'F', 'vivo': True, 'outros_nomes': ['Zizinha'], 'nasc': {'texto': '03/03/1971, em Olinda', 'ano': 1971}, 'anos': 'nasceu em 1971', 'nota': 'Mora na rua do Cedro.', 'por_que': 'Mostrou a carteira.',
         'docs': ['papel-da-iara'], 'filho_de': ['p2>Josefa', 'p2>Josefa>Tomé'], 'casou_com': [{'com': 'raul', 'ano': 1993, 'texto': 'Casa em Olinda.'}], 'relacao': 'filha', 'filhos': [{'nome': 'Caio Umbu', 'sexo': 'M', 'vivo': True, 'nasc': 1996}]},
        {'slug': 'raul', 'nome': 'Raul Pitanga', 'sexo': 'M', 'anos': '1965 a 2012', 'nota': 'Deixou a casa para Iara. Zizinha e o Caio moram lá.', 'docs': ['papel-da-iara'], 'filhos': [{'nome': 'Nilo Pitanga', 'sexo': 'M', 'anos': '1990 a 1991', 'nota': 'irmão de Caio Umbu'}]},
        {'slug': 'tio-do-caio', 'nome': 'Davi Pitanga', 'sexo': 'M', 'anos': '1960 a 2000', 'irmao_de': 'raul', 'casou_com': [{'com': 'Lia Umbu', 'vivo': True, 'ano': 1985}]}]

    def test_vivo_so_com_nome_sexo_e_lugar(self):
        r = self.casa(self.VAZA, p2=self.ZEFA, documentos=[{'slug': 'papel-da-iara', 'titulo': 'Carta'}])
        self.assertEqual({k: v for k, v in r['s:iara-umbu'].items() if k != 'filhos'}, {'id': 's:iara-umbu', 'nome': 'Iara (ou Yara) Umbu', 'sexo': 'F', 'nivel': 'certo', 'filho_de': ['2:0', '2:0/p0'], 'casou_com': [{'com': 's:raul'}], 'vivo': True})
        self.assertEqual(r['s:tio-do-caio']['pares'], [{'nome': 'Lia Umbu', 'vivo': True}])
        for t in ('1971', '1993', '1996', '1985', 'rua do Cedro', 'carteira', 'Zizinha e'):
            self.assertEqual(t in json.dumps(self.d['parentes'], ensure_ascii=False), t == 'Zizinha e', t)

    def test_sem_vivos_nao_vaza_parente_nenhum(self):
        r = self.casa(self.VAZA, sem_vivos=True, p2=self.ZEFA, p4={'fatos': [{'ano': 1960, 'texto': 'Dá a casa para a neta Yara Umbu.'}], 'irmaos_e_filhos': [{'nome': 'Vera e Otto', 'relacao': 'filhos, nascidos em 1931', 'nota': 'Vera e Otto moram em Olinda.'}]},
                      documentos=[{'slug': 'papel-da-iara', 'titulo': 'Carta de Zizinha', 'tipo': 'carta', 'link': 'https://exemplo.com/iara'}])
        escrito = monta.dobra(json.dumps(self.d, ensure_ascii=False)).lower()
        for t in ('iara', 'yara', 'zizinha', 'caio', 'lia', 'vera', 'otto', '1971', '1993', '1996', '1985', '1931', 'cedro'):
            self.assertIsNone(re.search(rf'(?<![a-z0-9]){t}(?![a-z0-9])', escrito), t)
        self.assertEqual(len(r), 5, 'as pessoas continuam no lugar, sem o nome')
        raul = next(x for x in r.values() if x['nome'] == 'Raul Pitanga')
        self.assertEqual(raul['nota'], 'Deixou a casa para uma pessoa viva. Pessoa viva e uma pessoa viva moram lá.')
        self.assertEqual([x['casou_com'] for x in r.values() if x.get('casou_com')], [[{'com': raul['id']}]])
        self.assertEqual(raul['docs'], ['papel-1'])

    CASADA = {'nome': 'Nair Umbu', 'sexo': 'F', 'vivo': True, 'outros_nomes': ['Nair Umbu Cedro (de casada, desde 1993)', 'Zizinha', 'Nair do Ipê (como a vizinha dizia)']}

    def test_vivo_fica_com_o_nome_de_casado_e_mais_nenhum(self):
        """"(de casada)" é nome, como o principal. A data e o apelido continuam de fora, no antepassado e no parente de lado."""
        r = self.casa([{'slug': 'nair', 'filho_de': [4, 5], **self.CASADA}], p3={'vivo': True, 'outros_nomes': ['Marina Curió (de solteira)', 'Mimi']})
        self.assertEqual(r['s:nair']['outros_nomes'], ['Nair Umbu Cedro (de casada)'])
        self.assertEqual(self.d['pessoas'][2]['outros_nomes'], ['Marina Curió (de solteira)'])
        for t in ('1993', 'Zizinha', 'vizinha', 'Mimi'):
            self.assertNotIn(t, json.dumps(self.d, ensure_ascii=False))

    def test_sem_vivos_esconde_o_nome_de_casado(self):
        p4 = {'outros_nomes': ['Bento Sabiá Cedro (de casado)'], 'historia': ['Morou com Nair Umbu Cedro, com Marina Curió e com a Zizinha. Assinava Bento Sabiá Cedro.']}
        self.casa([{'slug': 'nair', 'filho_de': [4, 5], **self.CASADA}], sem_vivos=True, p3={'vivo': True, 'outros_nomes': ['Marina Curió (de solteira)']}, p4=p4)
        escrito = json.dumps(self.d, ensure_ascii=False)
        for t in ('Nair', 'Marina', 'Zizinha', 'Umbu'):
            self.assertNotIn(t, escrito)
        self.assertEqual(next(p for p in self.d['pessoas'] if p['pos'] == 4)['outros_nomes'], ['Bento Sabiá Cedro (de casado)'], 'o de quem já morreu fica')
        self.assertIn('Assinava Bento Sabiá Cedro.', escrito)

    def test_sem_vivos_nao_diz_quem_contou(self):
        conta = [{'slug': 'raul', 'nome': 'Raul Sabiá', 'anos': '1925 a 1999', 'filho_de': [4, 5], 'contou': 'Tia Marlene, num almoço', 'por_que': 'Quem contou: Tia Marlene, num almoço.'}]
        self.assertEqual(self.casa(anotados=conta)['n:raul']['contou'], 'Tia Marlene, num almoço')
        r = self.casa(anotados=conta, sem_vivos=True, p4={'contou': 'Marlene'})
        self.assertEqual([x['nome'] for x in r.values()], ['Raul Sabiá'], 'a pessoa continua na árvore')
        self.assertNotIn('Marlene', json.dumps(self.d, ensure_ascii=False))

    def test_origem_escrita_a_mao(self):
        certa = {'lugar': 'Vicenza, Itália', 'provavel': True, 'porque': 'A família conta.'}
        self.casa([{'slug': 'a', 'nome': 'Davi Umbu', 'anos': '1900 a 1960', 'filho_de': ['p4', '?'], 'origem': 'Portugal'}, {'slug': 'b', 'nome': 'Nair Umbu', 'vivo': True, 'filho_de': ['p4', '?'], 'origem': 'Portugal'}],
                  p1={'origem': 'Itália'}, p4={'origem': certa}, p5={'origem': 7}, p2={'origem': '', 'irmaos': [{'nome': 'Nina Sabiá', 'anos': '1922 a 1980', 'origem': {'cidade': 'Recife'}}]})
        self.assertEqual({x['nome']: x['origem'] for x in [*self.d['pessoas'], *self.d['parentes'], *self.d['pessoas'][1]['irmaos']] if 'origem' in x}, {'Bento Sabiá': certa, 'Davi Umbu': 'Portugal'})  # de gente viva, nada
        self.avisou('5 Joana Curió', '"origem" fora do formato')
        self.avisou('Nina Sabiá', '"origem" fora do formato')

    def test_casamento_com_quem_esta_vivo_nao_tem_data(self):
        self.casa(p2={'casamento': {'ano': 1955, 'texto': 'Casa na Sé.'}})
        self.assertEqual(self.d['pessoas'][1]['casamento']['ano'], 1955)
        self.casa(p2={'casamento': {'ano': 1955, 'texto': 'Casa na Sé.'}}, p3={'vivo': True})
        self.assertNotIn('1955', json.dumps(self.d['pessoas']))

    # ----- o que foi anotado na página -----

    def test_anotados(self):
        r = self.casa([{'slug': 'raul', 'nome': 'Raul Sabiá', 'anos': '1925 a 1999', 'filho_de': [4, 5]}], [{'slug': 'raul', 'nome': 'Raul Sabiá', 'filho_de': [4, 5]}, {'slug': 'lia', 'nome': 'Lia Sabiá', 'sexo': 'F', 'vivo': True, 'filho_de': ['raul', '?']}])
        self.assertEqual([(k, x.get('novo')) for k, x in r.items()], [('s:raul', False), ('n:lia', True)])
        self.assertEqual(r['n:lia']['filho_de'], ['s:raul'])
        self.avisou('anotados.json: "raul" já está em parentes.json')

    def test_um_arquivo_de_cada_parente(self):
        """Cada um manda o seu anotados. Todos entram, e da mesma ficha vale a corrigida por último, também de quem está vivo."""
        def ficha(nome, slug, **x):
            return {'nome': nome, 'slug': slug, 'sexo': 'F', 'nivel': 'familia', 'filho_de': ['p4'], **x}
        self.grava(**{'anotados-da-tia': {'parentes': [ficha('Dora Pequi', 'dora', morte='1999', mudado='2026-12-02T10:00:00'), ficha('Lina Pequi', 'lina', vivo=True, mudado='2026-12-02T10:00:00')]}})
        r = self.casa(anotados=[ficha('Dorra Pequi', 'dora', morte='1999', anotado='2026-11-30'), ficha('Linna Pequi', 'lina', vivo=True, mudado='2026-12-01T09:00:00'), ficha('Rosa Pequi', 'rosa', morte='1970')])
        self.assertEqual({k: v['nome'] for k, v in r.items() if k.startswith('n:')}, {'n:dora': 'Dora Pequi', 'n:lina': 'Lina Pequi', 'n:rosa': 'Rosa Pequi'})
        self.assertEqual(r['n:lina']['mudado'], '2026-12-02T10:00:00')  # sem a hora, uma lista velha valeria no lugar da correção
        self.assertEqual(self.conta['anotados'], ['2 de anotados-da-tia.json', '3 de anotados.json'])


@unittest.skipUnless(NODE, 'precisa do Node')
class Familia(Casa):
    """js/1b-familia.js, com os dados que o monta.py entrega."""

    def js(self, codigo):
        (self.pasta / 'd.json').write_text(json.dumps({**self.d, 'fotos': {}}), 'utf-8')
        r = subprocess.run([NODE, '-e', PALCO, str(self.pasta / 'd.json'), str(AQUI / 'js' / '1-base.js'), str(AQUI / 'js' / '1b-familia.js'), codigo], capture_output=True, text=True, timeout=30)
        self.assertEqual(r.returncode, 0, r.stderr[-1500:])
        return json.loads(r.stdout)

    def exemplo(self, sem_vivos=False):
        shutil.copytree(EXEMPLO, self.dados)
        _, self.d, _, self.conta = self.monta(sem_vivos)

    def test_todo_mundo_tem_um_lugar_so(self):
        for sem_vivos in (False, True):
            if self.dados.exists():
                shutil.rmtree(self.dados)
            self.exemplo(sem_vivos)
            r = self.js("""const l = [...GENTE.values()], ruins = [];
              for (const n of l) {
                for (const p of n.pais) if (!filhosDe(p).includes(n.id)) ruins.push('pai ' + n.id);
                for (const u of n.unioes) { for (const f of u.filhos) if (!paisDe(f).includes(n.id)) ruins.push('filho ' + f); if (u.par && !unioesDe(u.par).some(x => x.par === n.id)) ruins.push('par ' + n.id); }
                if (gerDe(n.id) === null || !relacaoCom(n.id) && n.pos !== 1 || caminhoAte(n.id).at(-1) !== n.id || achaRef(refDe(n.id)) !== n.id) ruins.push('perdido ' + n.id);
              } return { n: l.length, ruins };""")
            self.assertEqual(r, {'n': self.conta['pessoas'] + self.conta['parentes'], 'ruins': []})

    def test_nascimento_do_filho_nao_vira_o_do_pai(self):
        """Ficha sem nascimento, com o fato "Nasce a filha": a linha do alto não pode mostrar o ano da filha como se fosse o dele."""
        self.exemplo()
        painel = (AQUI / 'js' / '5-painel.js').read_text('utf-8')
        vida = painel[painel.index('function vidaDe('):painel.index('const htmlVida')]
        r = self.js("""const datas = { leAnos: () => ({}) }, marco = (q, d) => ({ verbo: q }), diaMes = x => x, lugarNome = x => x, porSexo = (n, m) => m;
          """ + vida + """
          const f = fatos => vidaDe({ id: 'ninguem' }, { fatos }).map(x => [x.verbo, x.ano]);
          return [f([{ ano: 1743, texto: 'Nasce a filha Rita.' }, { ano: 1750, texto: 'Morre o pai, Bento.' }]), f([{ ano: 1743, texto: 'Nasce a filha Rita.' }, { ano: 1720, texto: 'Nasce em Cedro.' }, { ano: 1790, texto: 'Morre em Cedro.' }])];""")
        self.assertEqual(r, [[], [['Nasceu', 1720], ['Morreu', 1790]]])

    def test_parentesco_do_exemplo(self):
        self.exemplo()
        r = self.js("const q = n => [...GENTE.values()].find(x => x.nome === n).id; return Object.fromEntries(['Elias Sabiá Jequitibá', 'Otto Umburana Jequitibá', 'Dora Umburana', 'Caetano Jequitibá', 'Yara Cajueiro', 'Tainá Cajueiro Jequitibá', 'Zulmira Jequitibá', 'Genival Andiroba', 'Marcos Andiroba', 'Sofia Andiroba', 'Durval Guabiroba', 'Mateus Sapucaia', 'Alice Jequitibá Sapucaia', 'Alípio Jequitibá', 'Eulália Pitanga'].map(n => [n, [relacaoCom(q(n)), gerDe(q(n))]]));")
        self.assertEqual(r, {'Elias Sabiá Jequitibá': ['irmão', 0], 'Otto Umburana Jequitibá': ['sobrinho', -1], 'Dora Umburana': ['mulher do irmão', 0], 'Caetano Jequitibá': ['tio', 1], 'Yara Cajueiro': ['mulher do tio', 1], 'Tainá Cajueiro Jequitibá': ['prima', 0],
                             'Zulmira Jequitibá': ['tia-avó', 2], 'Genival Andiroba': ['marido da tia-avó', 2], 'Marcos Andiroba': ['primo do pai', 1], 'Sofia Andiroba': ['prima de segundo grau', 0], 'Durval Guabiroba': ['irmão da mulher do tio-avô', 2],
                             'Mateus Sapucaia': ['marido', 0], 'Alice Jequitibá Sapucaia': ['filha', -1], 'Alípio Jequitibá': ['tio-bisavô', 3], 'Eulália Pitanga': ['mulher do trisavô', 4]})

    def test_parentesco_entre_duas_pessoas(self):
        self.exemplo()
        pares = [('Zulmira Jequitibá', 'Marina Sabiá Jequitibá'), ('Marina Sabiá Jequitibá', 'Zulmira Jequitibá'), ('Genival Andiroba', 'Marina Sabiá Jequitibá'), ('Zulmira Jequitibá', 'Otávio Jequitibá'), ('Dalva Ipê', 'Otávio Jequitibá'), ('Dalva Ipê', 'Zulmira Jequitibá'), ('Dalva Ipê', 'Benedita Jatobá')]
        r = self.js("const id = n => [...GENTE.values()].find(x => x.nome === n).id; return " + json.dumps(pares, ensure_ascii=False) + ".map(([a, b]) => { const r = entre(id(b), id(a)); return r && [r.t, r.comum.map(nomeDe)]; });")
        casal = ['Joaquim Jequitibá', 'Benedita Jatobá']
        self.assertEqual([(x[0], sorted(x[1])) for x in r], [('tia-avó', sorted(casal)), ('sobrinha-neta', sorted(casal)), ('marido da tia-avó', []), ('irmã', sorted(casal)), ('mulher', []), ('mulher do irmão', []), ('mulher do filho', [])])

    def test_casal_que_ja_era_parente(self):
        """Da linha direta aos primos distantes, cada casal com o nome certo do parentesco."""
        p = lambda pos, mesmo=None: {'pos': pos, 'nome': f'Pessoa {pos}', 'sexo': 'F' if pos % 2 else 'M', 'anos': '1800 a 1850', 'nivel': 'certo', **({'mesmo_que': mesmo} if mesmo else {})}
        base = [p(q) for q in range(1, 8)]
        casos = {
            'nada': base,
            'irmãos': base[:5] + [p(6, 4), p(7, 5)],
            'meio-irmãos': base[:5] + [p(6, 4), p(7)],
            'primos': base + [p(8), p(9), p(12, 8), p(13, 9)],
            'primos de segundo grau': base + [p(q) for q in (8, 9, 12, 13, 16, 17)] + [p(24, 16), p(25, 17)],
            'tio e sobrinha': base + [p(12, 4), p(13, 5)],
            'tia e sobrinho': base + [p(8, 6), p(9, 7)],
            'parentes': base + [p(q) for q in (8, 9, 12, 13)] + [p(24, 8), p(25, 9)],
        }
        for certo, pessoas in casos.items():
            self.casa()
            self.d['pessoas'] = pessoas
            r = self.js("const r = eramParentes('p3', 'p2'); return r && [r.curto, r.firme, r.diz];")
            with self.subTest(certo):
                self.assertEqual(r and r[:2], None if certo == 'nada' else [certo, True])
        self.assertEqual(r[2], 'Pessoa 2 era primo do pai de Pessoa 3.')

    def test_o_caminho_vai_de_um_ao_outro(self):
        self.exemplo()
        r = self.js("""const l = [...GENTE.values()].filter(n => !n.mesmo), ruins = []; let n = 0;
          const perto = (a, b) => paisDe(a).includes(b) || paisDe(b).includes(a) || unioesDe(a).some(u => u.par === b) || irmaosDo(a).some(x => x.id === b); // irmãos sem os pais na árvore ficam lado a lado
          for (const a of l) for (const b of l) { const r = entre(a.id, b.id); if (!r) continue; n++; if (!r.t || r.via[0] !== a.id || r.via.at(-1) !== b.id || r.via.some((x, i) => i && !perto(r.via[i - 1], x))) ruins.push([a.nome, b.nome, r.t, r.via]); }
          return { n, ruins: ruins.slice(0, 5) };""")
        self.assertGreater(r['n'], 500)
        self.assertEqual(r['ruins'], [])

    def test_quem_e_irmao_pelo_rel(self):
        """A página e o monta.py leem o campo "rel" do mesmo jeito: vale o primeiro parentesco escrito."""
        rels = {None: '', '': '', 'irmã': '', 'Meio-irmão': '', 'irmão gêmeo': '', 'gêmea': '', 'caçula': '', 'a mais velha': '', 'adotiva': '', 'irmã, casou com o primo Gil': '', 'irmão a confirmar': '', 'primogênito': '',
                'primo': 'primo', 'Prima de segundo grau': 'prima', 'primo-irmão': 'primo', 'tia, irmã do pai': 'tia', 'tio-avô': 'tio', 'sobrinha': 'sobrinha', 'cunhado, irmão da mulher': 'cunhado', 'concunhada': 'concunhada', 'parente': 'parente',
                'Parente a confirmar': 'parente a confirmar', 'a confirmar': 'parente a confirmar', 'primo, falta a confirmar': 'primo'}
        self.casa()
        l = [{'rel': x} for x in rels]
        self.assertEqual([monta.outro_parente(x) for x in l], list(rels.values()), 'monta.py')
        self.assertEqual(self.js(f'return {json.dumps(l)}.map(outroParente);'), list(rels.values()), 'página')

    def test_as_datas_do_pai_nao_valem_para_o_primo(self):
        """Quem está em "irmaos" como primo não é filho de quem morreu em 1910, e sem data nenhuma ainda pode estar vivo."""
        for rel, vivo in ((None, False), ('caçula', False), ('mais velha', False), ('prima', True), ('sobrinha', True), ('parente a confirmar', True)):
            self.grava(pessoas=[*({**p, 'irmaos': [{'nome': 'Rita Umbu', 'sexo': 'F', 'rel': rel}]} if p['pos'] == 4 else p for p in self.CASA), {'pos': 8, 'nome': 'Tomé Sabiá', 'sexo': 'M', 'nivel': 'certo', 'morte': {'ano': 1910, 'texto': '1910'}}])
            d = self.monta()[1]
            self.assertEqual(next(p for p in d['pessoas'] if p['pos'] == 4)['irmaos'][0]['vivo'], vivo, rel)

    def test_o_endereco_acha_o_primo(self):
        r = self.casa([{'slug': 'neta', 'nome': 'Lia Umbu', 'sexo': 'F', 'anos': '1930 a 1990', 'filho_de': ['p4>Nilo Umbu', '?']}], p4={'irmaos': [{'nome': 'Nilo Umbu', 'sexo': 'M', 'anos': '1890 a 1950', 'rel': 'primo'}]})
        self.assertEqual(r['s:neta']['filho_de'], ['4:0'])
        self.assertEqual(self.js("return relacaoCom('s:neta');"), 'filha do primo do avô')

    def test_o_rel_nao_mostra_quem_esta_escondido(self):
        """O que a família escreveu em "rel" pode dizer o nome de gente viva, ou quando a pessoa viva nasceu."""
        irmaos = [{'nome': 'Nilo Umbu', 'sexo': 'M', 'anos': '1890 a 1950', 'rel': 'Primo da Marina Ipê'}, {'nome': 'Marina Ipê', 'sexo': 'F', 'vivo': True, 'anos': 'nasceu em 1980', 'rel': 'prima, nascida em 1980 no Recife'}]
        self.grava(pessoas=[{**p, 'irmaos': irmaos} if p['pos'] == 2 else p for p in self.CASA])
        ve = "const l = ['2:0', '2:1'].map(id => [noDe(id).deQuem.rel, relacaoCom(id), entre('p2', id).t]); "
        for com_vivos, aberto in ((False, 'prima'), (True, 'prima, nascida em 1980 no Recife')):
            self.d = self.monta(com_vivos=com_vivos)[1]
            for liga in ('', 'relacaoCom("2:0"); relacaoCom("2:1"); estado.esconder = true; '):  # a chave é ligada com a página já aberta
                r = self.js(liga + ve + 'return l;')
                nilo, marina = ('Primo de uma pessoa viva', 'prima') if liga else ('Primo da Marina Ipê', aberto)
                self.assertEqual(r[0], [nilo, nilo.replace('Primo', 'primo') + ' do pai', nilo.replace('Primo', 'primo')], (com_vivos, liga))
                self.assertEqual(r[1], [marina, marina + ' do pai', marina], (com_vivos, liga))

    def test_entre_passa_pelo_que_a_familia_escreveu(self):
        self.casa(p4={'irmaos': [{'nome': 'Nilo Umbu', 'sexo': 'M', 'anos': '1890 a 1950', 'rel': 'Primo', 'filhos': [{'nome': 'Lia Umbu', 'sexo': 'F', 'anos': '1920 a 1990'}]}, {'nome': 'Dita Curió', 'sexo': 'F', 'anos': '1885 a 1940', 'rel': 'Parente a confirmar.'}]})
        r = self.js("const q = n => [...GENTE.values()].find(x => x.nome === n).id, l = ['p1', 'p4', 'p5'], e = (a, b) => { const r = entre(a, b); return [r.t, r.via.map(nomeDe).length]; }; return { nilo: l.map(a => [e(a, q('Nilo Umbu')), e(q('Nilo Umbu'), a)]), lia: l.map(a => [e(a, q('Lia Umbu')), e(q('Lia Umbu'), a)]), dita: [e('p1', q('Dita Curió'))[0], e(q('Dita Curió'), 'p1')[0]], dois: entre(q('Dita Curió'), q('Nilo Umbu')), diz: relacaoCom(q('Lia Umbu')) };")
        self.assertEqual(r['nilo'], [[['primo do avô', 4], ['neta do primo', 4]], [['primo', 2], ['primo', 2]], [['primo do companheiro', 3], ['companheira do primo', 3]]])
        self.assertEqual(r['lia'], [[['filha do primo do avô', 5], ['neta do primo do pai', 5]], [['filha do primo', 3], ['primo do pai', 3]], [['filha do primo do companheiro', 4], ['companheira do primo do pai', 4]]])
        self.assertEqual(r['dita'], ['parente a confirmar do avô', 'neta do parente'])
        self.assertEqual([r['dois'], r['diz']], [None, 'filha do primo do avô'])

    def test_parente_a_confirmar_nao_vira_irmao(self):
        """O rel que não diz irmão nem irmã não dá pai, irmãos nem grau de tio a ninguém."""
        gente = [{'nome': 'Gil Sabiá', 'sexo': 'M', 'anos': '1890 a 1950'}, {'nome': 'Rita Curió', 'sexo': 'F', 'anos': '1888 a 1940', 'rel': 'meia-irmã', 'lado': 'pai'},
                 {'nome': 'Dita Curió', 'sexo': 'F', 'anos': '1885 a 1940', 'rel': 'Parente a confirmar', 'pares': [{'nome': 'Caio Ipê', 'sexo': 'M', 'anos': '1880 a 1930'}], 'filhos': [{'nome': 'Lia Ipê', 'sexo': 'F', 'anos': '1910 a 1980', 'par': 'Caio Ipê'}]},
                 {'nome': 'Nilo Jatobá', 'sexo': 'M', 'anos': '1887 a 1940', 'rel': 'primo-irmão', 'irmaos': [{'nome': 'Zeca Jatobá', 'sexo': 'M', 'anos': '1889 a 1941', 'rel': 'irmão gêmeo'}]}]
        for com_pai in (True, False):
            casa = [{**p, 'irmaos': gente} if p['pos'] == 4 else p for p in self.CASA if com_pai or p['pos'] < 8]
            if com_pai and not any(p['pos'] == 8 for p in casa):
                casa.append({'pos': 8, 'nome': 'Tomé Sabiá', 'sexo': 'M', 'nivel': 'certo', 'anos': '1850 a 1920'})
            self.grava(pessoas=casa)
            _, self.d, _, _ = self.monta()
            r = self.js("""const q = n => [...GENTE.values()].find(x => x.nome === n), nomes = l => l.map(x => nomeDe(x.id || x)), o = {};
              for (const n of ['Gil Sabiá', 'Rita Curió', 'Dita Curió', 'Caio Ipê', 'Lia Ipê', 'Nilo Jatobá', 'Zeca Jatobá']) o[n] = [relacaoCom(q(n).id), nomes(paisDe(q(n).id)), gerDe(q(n).id)];
              return { o, irmaos: nomes(irmaosDo('p4')), dela: irmaosDo(q('Dita Curió').id), outros: nomes(noDe('p4').outros), volta: [...GENTE.values()].filter(n => achaRef(refDe(n.id)) !== n.id || caminhoAte(n.id).at(-1) !== n.id).map(n => n.nome) };""")
            pai = ['Tomé Sabiá'] if com_pai else []
            self.assertEqual(r['o'], {'Gil Sabiá': ['tio-avô', pai, 2], 'Rita Curió': ['tia-avó', pai, 2], 'Dita Curió': ['parente a confirmar do avô', [], 2], 'Caio Ipê': ['marido da parente a confirmar do avô', [], 2],
                                      'Lia Ipê': ['filha da parente a confirmar do avô', ['Caio Ipê', 'Dita Curió'], 1], 'Nilo Jatobá': ['primo-irmão do avô', [], 2], 'Zeca Jatobá': ['irmão do primo-irmão do avô', [], 2]})
            self.assertEqual([sorted(r['irmaos']), r['dela'], r['outros'], r['volta']], [['Gil Sabiá', 'Rita Curió'], [], ['Dita Curió', 'Nilo Jatobá'], []])

    def test_casamentos_em_ordem(self):
        self.exemplo()
        r = self.js("const v = id => unioesDe(id).map(u => [u.ordem, u.par && nomeDe(u.par), u.ano, u.filhos.length]); return [v('4:1'), v('p16'), v('p4'), v('p9'), unioesDe('p4')[0].texto, irmaosDo('p8').map(x => [nomeDe(x.id), x.meio])];")
        self.assertEqual(r, [[[1, 'Aurora Guabiroba', 1960, 2], [2, 'Celina Mangaba', 1974, 1]], [[1, 'Firmina Bem-te-vi', None, 2], [2, 'Eulália Pitanga', 1908, 1]], [[1, 'Dalva Ipê', 1956, 2]], [[1, 'Joaquim Jequitibá', 1926, 3]], 'Casa com Dalva Ipê.',
                             [['Alípio Jequitibá', None], ['Noêmia Jequitibá', 'pai']]])

    def test_implexo_sem_laco(self):
        self.grava(pessoas=self.CASA + [{'pos': 6, 'nome': 'Bento Sabiá', 'mesmo_que': 4, 'nivel': 'certo', 'irmaos': [{'nome': 'Gil Sabiá', 'anos': '1890 a 1950'}]}, {'pos': 7, 'nome': 'Dita Umbu', 'sexo': 'F', 'anos': '1901 a 1980', 'nivel': 'certo'}, {'pos': 8, 'nome': 'Noé Sabiá', 'sexo': 'M', 'anos': '1860 a 1920', 'nivel': 'certo'}])
        _, self.d, _, _ = self.monta()
        r = self.js("return { filhos: filhosDe('p4'), pares: unioesDe('p6').map(u => u.par), pais: paisDe('p3'), mesmo: GENTE.get('p6').mesmo, gil: [paisDe('6:0'), relacaoCom('6:0')], rel: relacaoCom('p6'), ir: irmaosDo('p2') };")
        self.assertEqual(r, {'filhos': ['p2', 'p3'], 'pares': ['p5', 'p7'], 'pais': ['p4', 'p7'], 'mesmo': 'p4', 'gil': [['p8'], 'tio-avô ou tia-avó'], 'rel': 'avô', 'ir': [{'id': 'p3', 'meio': 'pai'}]})

    def test_anotar_na_pagina(self):
        self.casa(p2=self.ZEFA)
        ano = "const l = [{ slug: 'iara', nome: 'Iara Umbu', sexo: 'F', nasc: '1971', nota: 'Mora em Olinda.', filho_de: ['p2>Josefa Sabiá>Lino Angico', '?'] }, { slug: 'nilo', nome: 'Nilo Umbu', sexo: 'M', anos: '1965 a 2012', casou_com: [{ com: 'iara', ano: 1990 }, { com: 'Dita Ipê', sexo: 'F', morte: 'Já morreu', ano: 1985 }] }, { slug: 'solto', nome: 'Zé Solto', filho_de: ['nao-existe'] }];"
        r = self.js(ano + "const f = religa(l), a = noDe('n:iara'), t = T('A Iara ficou.'); estado.esconder = true; const e = [nomeDe('n:iara'), T('A Iara ficou.')]; const n = f.gente; return { n, perdidos: f.perdidos.map(x => x.slug), a: [a.vivo, a.nasc, a.nota, a.pais, relacaoCom('n:iara')], u: unioesDe('n:nilo').map(u => [nomeDe(u.par), u.ano]), t, e, volta: religa([]).gente };")
        self.assertEqual(r, {'n': 11, 'perdidos': ['solto'], 'a': [True, None, None, ['2:0/0'], 'filha do primo'], 'u': [['Dita Ipê', 1985], ['Pessoa viva', None]], 't': 'A Iara ficou.', 'e': ['Pessoa viva', 'Uma pessoa viva ficou.'], 'volta': 8})

    def test_quem_e_anotado_na_pagina_segue_a_regra_do_monta(self):
        """A página decide sozinha quem pode estar vivo numa lista trazida. Tem de dar o mesmo que ao montar o arquivo."""
        fichas = [('Rita', True, {'anos': 'nasceu em 1950', 'nota': 'Mora em Morretes.'}), ('Lia', True, {'anos': 'nasceu em 1950', 'nota': 'Morou no Recife de 1975 a 1990.'}), ('Dora', True, {'anos': 'nasceu entre 1940-1945'}),
                  ('Nina', True, {'nasc': 'entre 1900 e 1950'}), ('Zita', True, {'nasc': {'ano': 1900, 'texto': 'entre 1900 e 1950'}}), ('Olga', True, {'nasc': 'depois de 1900'}), ('Vera', True, {'anos': 'nasceu depois de 1950'}),
                  ('Alba', False, {'nasc': 'entre 1910 e 1915'}), ('Ema', False, {'anos': 'nasceu em 1950, morreu em 2005'}), ('Iris', False, {'nota': '14/08/1936 a 09/11/1996, no Rio'}), ('Cora', False, {'anos': '1936 a 1996'}), ('Tina', False, {'nota': 'Faleceu no Recife.'})]
        lista = [{'slug': n.lower(), 'nome': f'{n} Umbu', 'sexo': 'F', 'filho_de': ['p4', 'p5'], **x} for n, _, x in fichas]
        certo = {n: vivo for n, vivo, _ in fichas}
        r = self.casa(anotados=lista)
        self.assertEqual({n: r[f'n:{n.lower()}']['vivo'] for n in certo}, certo, 'monta.py')
        self.casa()
        r = self.js(f"religa({json.dumps(lista)}); return Object.fromEntries({json.dumps([*certo])}.map(n => [n, noDe('n:' + n.toLowerCase()).vivo]));")
        self.assertEqual(r, certo, 'página')

    def test_ou_e_decada_valem_o_ultimo_ano_na_pagina_e_no_monta(self):
        fichas = [('Nara', True, {'nasc': '1900 ou 1950'}), ('Ivone', True, {'anos': 'nasceu em 1900 ou 1950'}), ('Berta', False, {'nasc': '1880 ou 1890'}), ('Lina', False, {'nasc': {'ano': 1880, 'texto': 'década de 1880'}})]
        lista, certo = [{'slug': n.lower(), 'nome': f'{n} Umbu', 'sexo': 'F', 'filho_de': ['p4', 'p5'], **x} for n, _, x in fichas], {n: vivo for n, vivo, _ in fichas}
        r = self.casa(anotados=lista)
        self.assertEqual({n: r[f'n:{n.lower()}']['vivo'] for n in certo}, certo, 'monta.py')
        self.casa()
        r = self.js(f"religa({json.dumps(lista)}); return Object.fromEntries({json.dumps([*certo])}.map(n => [n, noDe('n:' + n.toLowerCase()).vivo]));")
        self.assertEqual(r, certo, 'página')
        self.assertEqual(self.js("return ['década de 1910', 'na década de 1910, em Campinas', '12/05/1901 ou 12/05/1903', '1901'].map(nasc => nascimentoDe({ nasc }).ano);"), [1919, 1919, 1903, 1901])
        for morte, vivo in (('1900 ou 1930', True), ('1900 ou 1910', False)):
            self.casa(p4={'anos': None, 'morte': morte}, p5={'anos': None})
            self.assertEqual(self.js("religa([{ slug: 'rita', nome: 'Rita Umbu', sexo: 'F', filho_de: ['p4', 'p5'] }]); return noDe('n:rita').vivo;"), vivo, morte)

    def test_anotado_filho_de_quem_morreu_em_data_aberta(self):
        for morte, vivo in (('depois de 1910', True), ('foi sepultado depois de 1910', True), ('entre 1900 e 1930', True), ('antes de 1910', False), ('entre 1900 e 1910', False)):
            self.casa(p4={'anos': None, 'morte': morte}, p5={'anos': None})
            self.assertEqual(self.js("religa([{ slug: 'rita', nome: 'Rita Umbu', sexo: 'F', filho_de: ['p4', 'p5'] }]); return noDe('n:rita').vivo;"), vivo, morte)

    def test_esconder_na_tela_e_igual_ao_sem_vivos(self):
        """A chave "Esconder vivos" e o --sem-vivos têm de tirar os mesmos nomes, e poupar os mesmos de gente antiga."""
        self.grava(pessoas=[{'pos': 1, 'nome': 'Joaquim Sabiá Jequitibá', 'sexo': 'M', 'vivo': True}, {'pos': 2, 'nome': 'Bento Jequitibá', 'sexo': 'M', 'nivel': 'certo', 'anos': '1930 a 1990', 'historia': ['Bento contou a Joaquim Sabiá que o avô, Joaquim Jequitibá, veio de longe.', 'A vizinha Estella Rezende era outra.', 'A Estela Sabiá guardou a carta.'],
                              'irmaos': [{'nome': 'Estela Sabiá Resende', 'sexo': 'F', 'vivo': True}]}, {'pos': 4, 'nome': 'Joaquim Jequitibá', 'sexo': 'M', 'nivel': 'certo', 'anos': '1830 a 1890', 'fatos': [{'ano': 1861, 'texto': 'É padrinho com Estela.', 'docs': ['recibo']}]}, {'pos': 5, 'nome': 'Estela Resende', 'sexo': 'F', 'nivel': 'certo', 'anos': '1840 a 1899'}],
                   documentos=[{'slug': 'recibo', 'titulo': 'Recibo de Estela', 'tipo': 'recibo', 'ano': 1861, 'transcricao': 'Pagou Joaquim Jequitibá a Joaquim de Souza, e a Estela, viúva.', 'explicacao': 'Quem copiou foi a filha de Joaquim Sabiá Jequitibá.', 'papeis': [{'pos': 4, 'papel': 'testemunha'}, {'nome': 'Joaquim de Souza', 'papel': 'quem recebeu'}]},
                               {'slug': 'carta', 'titulo': 'Carta', 'tipo': 'carta', 'ano': 1985, 'transcricao': 'Joaquim Sabiá, guarde esta carta. Mostre a Estela Sabiá Resende.', 'papeis': [{'pos': 2, 'papel': 'quem escreveu'}]}])
        textos = lambda d: [t for p in d['pessoas'] for t in (p.get('historia') or []) + [f['texto'] for f in p.get('fatos') or []]] + [d2[k] for d2 in d['documentos'] for k in ('titulo', 'transcricao', 'explicacao') if d2.get(k)]
        certos = textos(self.monta(True)[1])
        _, self.d, _, self.conta = self.monta()
        r = self.js(f'estado.esconder = true; return {json.dumps(textos(self.d))}.map(troca);')
        self.assertEqual(r, certos)
        self.assertIn('Pagou Joaquim Jequitibá a Joaquim de Souza, e a Estela, viúva.', r)
        self.assertEqual(r[:3], ['Bento contou a uma pessoa viva que o avô, Joaquim Jequitibá, veio de longe.', 'A vizinha Estella Rezende era outra.', 'Uma pessoa viva guardou a carta.'])
        self.assertNotIn('Sabiá', ' '.join(r))

    def test_gente_de_fora_com_nome_de_vivo(self):
        """O juiz Tarcísio Renato não é o Renato da família: com o nome dele na lista, o texto e a foto ficam."""
        (self.fotos / 'a.png').write_bytes(PNG)
        texto = 'O juiz Tarcísio Renato mandou lavrar. Otávio Jequitibá assinou.'
        def grava(lista, texto=texto):
            self.grava(pessoas=[{'pos': 1, 'nome': 'Renato Sabiá Jequitibá', 'sexo': 'M', 'vivo': True}, {'pos': 2, 'nome': 'Otávio Jequitibá', 'sexo': 'M', 'nivel': 'certo', 'anos': '1940 a 2001'}],
                       documentos=[{'slug': 'obito', 'titulo': 'Óbito de Otávio', 'tipo': 'óbito', 'ano': 2001, 'foto': 'a.png', 'transcricao': texto, 'papeis': [{'pos': 2, 'papel': 'o falecido'}]}], familia={'outras_pessoas': lista})
        def nas_duas():
            _, d, avisos, _ = self.monta(True)
            self.assertNotIn('outras_pessoas', d['familia'])
            _, self.d, _, self.conta = self.monta()
            papel = d['documentos'][0]
            self.assertEqual(self.js(f'estado.esconder = true; return troca({json.dumps(texto)});'), papel['transcricao'] if texto in self.d['documentos'][0]['transcricao'] else texto)
            return papel['transcricao'], bool(papel['foto']), [a for a in avisos if 'outras_pessoas' in a]
        grava([])
        self.assertEqual(nas_duas(), ('O juiz Tarcísio uma pessoa viva mandou lavrar. Otávio Jequitibá assinou.', False, []))
        grava(['Tarcísio Renato'])
        self.assertEqual(nas_duas(), (texto, True, []))
        for ruim in ('Renato', 'Tio Renato', 'Avó Renato', 'o juiz Renato', 'Dr. Renato', 'Renato Jequitibá', 'Renato Sabiá Jequitibá', 'Tarcísio Renato Sabiá Jequitibá', 7):  # não vale: pode ser o da família
            grava([ruim])
            r = nas_duas()
            self.assertEqual((r[0], r[1], len(r[2])), ('O juiz Tarcísio uma pessoa viva mandou lavrar. Otávio Jequitibá assinou.', False, 1), ruim)
        texto = 'O juiz Tarcísio Renato ouviu Renato e Renato Jequitibá.'  # o da família continua escondido no mesmo papel
        grava(['Tarcísio Renato'], texto)
        self.assertEqual(nas_duas()[:2], ('O juiz Tarcísio Renato ouviu uma pessoa viva e uma pessoa viva.', False))

    def test_sem_noticia_nao_e_vivo(self):
        """Quem ninguém disse que vive fica protegido, mas a página não afirma que está vivo."""
        ano = datetime.date.today().year
        self.grava(pessoas=[{'pos': 1, 'nome': 'Clara Sabiá', 'sexo': 'F', 'vivo': True}, {'pos': 2, 'nome': 'Bento Sabiá', 'sexo': 'M', 'anos': f'nasceu em {ano - 90}'}, {'pos': 3, 'nome': 'Rosa Umbu', 'sexo': 'F', 'vivo': True}])
        _, self.d, _, self.conta = self.monta()
        r = self.js(f"""const antes = ['p1', 'p2', 'p3'].map(anosDe); religa([{{ slug: 'a', nome: 'Ana Umbu', sexo: 'F', irmao_de: 'p3' }}, {{ slug: 'b', nome: 'Ivo Umbu', sexo: 'M', vivo: true, irmao_de: 'p3' }}, {{ slug: 'c', nome: 'Rui Umbu', sexo: 'M', anos: 'nasceu em {ano - 130}', irmao_de: 'p3' }}]);
          return [antes, ['n:a', 'n:b', 'n:c'].map(id => [noDe(id).vivo, noDe(id).semNoticia, anosDe(id)])];""")
        self.assertEqual(r[0], ['viva', 'sem notícia da morte', 'viva'])
        self.assertEqual([x[:2] for x in r[1]], [[True, True], [True, False], [False, False]])
        self.assertEqual([x[2] for x in r[1][:2]], ['sem notícia da morte', 'vivo'])


class SemNomes(Base):
    def troca(self, texto, vivos=None, mortos=('Otávio Jequitibá',), lugares=()):
        return monta.Esconde(vivos or {'Clara Sabiá Jequitibá': 'F', 'Renato Jequitibá': 'M'}, set(mortos), lugares).texto(texto)

    def test_textos(self):
        for antes, depois in {
            'A carta está com a Clara.': 'A carta está com uma pessoa viva.',
            'A foto da Clara e do Renato.': 'A foto de uma pessoa viva e de uma pessoa viva.',
            'Deu o livro a Renato.': 'Deu o livro a uma pessoa viva.',
            'CLARA SABIA JEQUITIBA guardou.': 'Pessoa viva guardou.',
            'Clara Jequitibá guardou.': 'Pessoa viva guardou.',
            'Otávio Jequitibá morreu.': 'Otávio Jequitibá morreu.',
            'A manhã estava clara.': 'A manhã estava clara.',
            'Batizado em Santa Clara.': 'Batizado em Santa Clara.',
        }.items():
            self.assertEqual(self.troca(antes), depois)

    def test_primeiro_nome_repetido_na_familia(self):
        e = dict(vivos={'Renato Jequitibá': 'M'}, mortos=('Renato Curió',))
        self.assertEqual(self.troca('Renato Curió e Renato Jequitibá.', **e), 'Renato Curió e uma pessoa viva.')
        self.assertEqual(self.troca('Renato era ferreiro.', **e), 'Renato era ferreiro.')

    def test_nome_de_outra_pessoa_fica(self):
        """O vivo tem o primeiro nome, e às vezes o sobrenome, de quem viveu há muito tempo."""
        e = dict(vivos={'Joaquim Sabiá Jequitibá': 'M', 'Estela Sabiá Resende': 'F'}, mortos=('Joaquim Jequitibá', 'Estela Resende', 'Bento Umbu'), lugares=('Campinas', 'Vila do Ipê'))
        for antes, depois in {
            'Joaquim Jequitibá era ferreiro.': 'Joaquim Jequitibá era ferreiro.',
            'JOAQUIM JEQUITIBA assinou.': 'JOAQUIM JEQUITIBA assinou.',
            'A viúva Estella Rezende assinou.': 'A viúva Estella Rezende assinou.',
            'O Joaquim Sabiá Jequitibá mora longe.': 'Uma pessoa viva mora longe.',
            'A Estela Sabiá guardou.': 'Uma pessoa viva guardou.'}.items():
            self.assertEqual(self.troca(antes, **e), depois)
        e['mortos'] = ('Rosa Umbu',)  # ninguém que morreu se chama Joaquim: o primeiro nome sozinho também sai
        for antes, depois in {
            'O padrinho foi Joaquim de Souza.': 'O padrinho foi Joaquim de Souza.',
            'Falou com Joaquim Umbu.': 'Falou com Joaquim Umbu.',
            'A foto é do Joaquim.': 'A foto é de uma pessoa viva.',
            'Joaquim Jequitibá guardou.': 'Pessoa viva guardou.',
            'O Joaquim de Campinas guardou.': 'Uma pessoa viva de Campinas guardou.'}.items():
            self.assertEqual(self.troca(antes, **e), depois)

    def test_papel_antigo_fica_como_e(self):
        """Num papel de 1861 ninguém que está vivo aparece. A foto fica, e a explicação de hoje continua sem o nome."""
        for n in ('a.png', 'b.png'):
            (self.fotos / n).write_bytes(PNG)
        self.grava(pessoas=[{'pos': 1, 'nome': 'Joaquim Sabiá Jequitibá', 'sexo': 'M', 'vivo': True}, {'pos': 2, 'nome': 'Bento Jequitibá', 'sexo': 'M', 'nivel': 'certo', 'anos': '1930 a 1990'}, {'pos': 4, 'nome': 'Raul Jequitibá', 'sexo': 'M', 'nivel': 'certo', 'anos': '1830 a 1890',
                    'fatos': [{'ano': 1861, 'texto': 'É padrinho com Joaquim.', 'docs': ['recibo']}, {'ano': 1985, 'texto': 'O retrato dele vai para o Joaquim.'}]}],
                   documentos=[{'slug': 'recibo', 'titulo': 'Recibo de Joaquim', 'tipo': 'recibo', 'ano': 1861, 'foto': 'a.png', 'link': 'https://exemplo.test/recibo', 'transcricao': 'Pagou Joaquim Jequitibá a Joaquim de Souza e a Joaquim, o moço.', 'explicacao': 'Quem copiou foi a filha de Joaquim Sabiá Jequitibá.',
                                'papeis': [{'pos': 4, 'papel': 'testemunha'}, {'nome': 'Joaquim', 'papel': 'quem recebeu'}]},
                               {'slug': 'carta', 'titulo': 'Carta', 'tipo': 'carta', 'ano': 1985, 'foto': 'b.png', 'transcricao': 'Joaquim, guarde esta carta.', 'papeis': [{'pos': 2, 'papel': 'quem escreveu'}]}],
                   historias=[{'slug': 'h', 'titulo': 'H', 'blocos': [{'t': 'cap', 'data': '1861', 'tit': 'O recibo'}, {'t': 'cita', 'x': ['a Joaquim, o moço'], 'de': 'Recibo'}, {'t': 'cap', 'data': '1985', 'tit': 'Hoje'}, {'t': 'cita', 'x': ['guarde, Joaquim'], 'de': 'Carta'}]}])
        _, d, _, conta = self.monta(True)
        recibo, carta = d['documentos']
        self.assertEqual((recibo['titulo'], recibo['transcricao'], recibo['papeis'][1]['nome']), ('Recibo de Joaquim', 'Pagou Joaquim Jequitibá a Joaquim de Souza e a Joaquim, o moço.', 'Joaquim'))
        self.assertEqual((recibo['explicacao'], recibo['link']), ('Quem copiou foi a filha de uma pessoa viva.', 'https://exemplo.test/recibo'))
        self.assertIn(recibo['foto'], d['fotos'])
        self.assertEqual((carta['foto'], carta['transcricao']), (None, 'Pessoa viva, guarde esta carta.'))
        self.assertEqual([f['texto'] for f in d['pessoas'][2]['fatos']], ['É padrinho com Joaquim.', 'O retrato dele vai para uma pessoa viva.'])
        self.assertEqual([b['x'] for b in d['historias'][0]['blocos'] if b['t'] == 'cita'], [['a Joaquim, o moço'], ['guarde, uma pessoa viva']])

    def test_foto_de_papel_com_vivo_nao_entra(self):
        for n in ('a.png', 'b.png', 'c.png', 'd.png'):
            (self.fotos / n).write_bytes(PNG)
        self.grava(pessoas={'pessoas': [{'pos': 1, 'nome': 'Clara Sabiá', 'sexo': 'F', 'vivo': True}, {'pos': 2, 'nome': 'Otávio Sabiá', 'nivel': 'certo', 'anos': '1940 a 2001'}]},
                   documentos={'documentos': [{'slug': 'carta-de-clara', 'titulo': 'Carta', 'tipo': 'carta', 'foto': 'a.png', 'link': 'https://exemplo.test/clara', 'papeis': [{'pos': 1, 'papel': 'quem escreveu'}, {'pos': 2, 'papel': 'quem recebeu'}]},
                                              {'slug': 'obito-otavio', 'titulo': 'Óbito de Otávio', 'tipo': 'óbito', 'foto': 'b.png', 'transcricao': 'Faleceu Otávio Sabiá.', 'papeis': [{'pos': 2, 'papel': 'o falecido'}]},
                                              {'slug': 'recorte', 'titulo': 'Festa no clube', 'tipo': 'jornal', 'ano': 1986, 'foto': 'c.png', 'papeis': []},
                                              {'slug': 'retrato', 'titulo': 'Retrato antigo', 'tipo': 'foto', 'ano': 1890, 'foto': 'd.png', 'papeis': []}]})
        _, d, _, conta = self.monta()
        self.assertEqual(conta['fotos'], 4)
        self.assertEqual([x['cita_vivo'] for x in d['documentos']], [True, False, True, False])  # é por aqui que "Esconder vivos" sabe quais fotos esconder
        pagina, d, avisos, conta = self.monta(True)
        self.assertEqual(conta['fotos'], 2)
        self.assertEqual([bool(x['foto']) for x in d['documentos']], [False, True, False, True])
        self.assertTrue(any('recorte' in a and 'não tem transcrição' in a for a in avisos))
        self.assertIsNone(d['documentos'][0]['foto'])
        self.assertIsNone(d['documentos'][0]['link'])
        self.assertIn(d['documentos'][1]['foto'], d['fotos'])
        self.assertNotIn('carta-de-clara', pagina)
        self.assertTrue(any('foto não entrou' in a for a in avisos))


class FotoLimpa(Base):
    """O que o celular guarda junto com a foto (lugar, hora, aparelho) não vai para a página."""

    def exif(self, vira=6):
        # um EXIF de verdade: o lado da foto, o aparelho e um bloco de GPS
        etiquetas = struct.pack('>HHIHH', 0x112, 3, 1, vira, 0) + struct.pack('>HHI4s', 0x10F, 2, 4, b'FON\0') + struct.pack('>HHII', 0x8825, 4, 1, 50)
        return struct.pack('>2sHIH', b'MM', 42, 8, 3) + etiquetas + b'\0' * 4 + b'LATITUDE-SECRETA'

    def jpeg(self, vira=6):
        parte = lambda marca, dados: b'\xff' + bytes([marca]) + (len(dados) + 2).to_bytes(2, 'big') + dados
        return b'\xff\xd8' + parte(0xE0, b'JFIF\0\1\1\0\0\1\0\1\0\0') + parte(0xE1, b'Exif\0\0' + self.exif(vira)) + parte(0xE1, b'http://ns.adobe.com/xap/1.0/\0APARELHO') + parte(0xE2, b'ICC_PROFILE\0\1\1COR') + \
            parte(0xFE, b'COMENTARIO') + parte(0xDB, b'\0' * 65) + parte(0xDA, b'\1\1\0\0\x3f\0') + b'IMAGEM\xff\x00\xff\xd0MAIS' + b'\xff\xd9' + b'VIDEO-ESCONDIDO'

    def png(self, medida=None):
        parte = lambda tipo, dados: len(dados).to_bytes(4, 'big') + tipo + dados + zlib.crc32(tipo + dados).to_bytes(4, 'big')
        cabeca, imagem = b'\0' * 13, b'IMAGEM'
        if medida:
            w, h = medida
            cabeca = struct.pack('>2I5B', w, h, 8, 6, 0, 0, 0)
            imagem = zlib.compress((b'\0' + b'\xff\x00\x00\x80' * w) * h)
        return b'\x89PNG\r\n\x1a\n' + parte(b'IHDR', cabeca) + parte(b'tEXt', b'Autor\0APARELHO') + parte(b'eXIf', self.exif()) + parte(b'IDAT', imagem) + parte(b'IEND', b'')

    def webp(self):
        parte = lambda tipo, dados: tipo + struct.pack('<I', len(dados)) + dados + b'\0' * (len(dados) % 2)
        corpo = b'WEBP' + parte(b'VP8X', bytes([12]) + b'\0' * 9) + parte(b'VP8 ', b'IMAGEM') + parte(b'EXIF', self.exif()) + parte(b'XMP ', b'APARELHO')
        return b'RIFF' + struct.pack('<I', len(corpo)) + corpo

    def test_sai_o_rastro_e_fica_a_imagem(self):
        for b in (self.jpeg(), self.png(), self.webp()):
            with self.subTest(monta.mime(b)):
                limpa = monta.sem_rastro(b)
                for x in (b'SECRETA', b'APARELHO', b'FON', b'COMENTARIO', b'VIDEO'):
                    self.assertNotIn(x, limpa)
                self.assertIn(b'IMAGEM', limpa)
                self.assertEqual(monta.mime(limpa), monta.mime(b))
                self.assertEqual(monta.sem_rastro(limpa), limpa, 'a segunda vez não muda nada')

    def test_fica_a_cor_e_o_lado_em_que_a_foto_esta_virada(self):
        limpa = monta.sem_rastro(self.jpeg(6))
        self.assertIn(b'ICC_PROFILE\0\1\1COR', limpa)
        self.assertEqual(monta.orientacao(limpa[limpa.index(b'Exif\0\0') + 6:]), 6)
        self.assertNotIn(b'Exif', monta.sem_rastro(self.jpeg(1)), 'foto em pé não precisa de aviso')
        w = monta.sem_rastro(self.webp())
        self.assertEqual((w[20], int.from_bytes(w[4:8], 'little')), (8, len(w) - 8))

    def test_foto_estranha_passa_como_veio(self):
        for b in (b'', b'\xff\xd8', b'\xff\xd8lixo que nao e marca', PNG, b'RIFF\0\0\0\0WEBPxx', self.jpeg()[:60], self.png()[:50], self.webp()[:50], b'GIF89a'):
            with self.subTest(b[:12]):
                self.assertIsInstance(monta.sem_rastro(b), bytes)
        self.assertEqual(monta.sem_rastro(b'\xff\xd8lixo que nao e marca'), b'\xff\xd8lixo que nao e marca')

    def test_na_pagina_e_no_arquivo_da_pessoa(self):
        (self.fotos / 'a.jpg').write_bytes(self.jpeg())
        self.grava(pessoas={'pessoas': [{'pos': 1, 'nome': 'Bento Jatobá', 'nivel': 'certo', 'anos': '1840 a 1901'}]}, documentos={'documentos': [{'slug': 'x', 'titulo': 'Retrato', 'tipo': 'foto', 'ano': 1890, 'foto': 'a.jpg', 'papeis': []}]})
        _, d, _, conta = self.monta()
        self.assertEqual(conta['fotos'], 1)
        dentro = base64.b64decode(next(iter(d['fotos'].values())).split(',')[1])
        self.assertNotIn(b'SECRETA', dentro)
        self.assertIn(b'IMAGEM', dentro)
        self.assertEqual((self.fotos / 'a.jpg').read_bytes(), self.jpeg(), 'o arquivo da pessoa não muda')

    def monta_arquivo(self, saida, *opcoes):
        with contextlib.redirect_stdout(io.StringIO()):
            monta.main([str(self.dados), str(self.fotos), str(saida), *opcoes])
        return dados_de(saida.read_text('utf-8'))

    def test_midia_externa_grava_as_mesmas_fotos_limpas_uma_vez(self):
        jpeg = self.jpeg().replace(b'\xff\xda', b'\xff\xc0\x00\x0b\x08\x00\x20\x00\x30\x01\x01\x11\x00\xff\xda', 1)
        png = self.png((40, 20))
        webp = self.webp()
        fotos = {'retrato.png': jpeg, 'copia.jpg': jpeg + b'outra sobra', 'transparente.png': png, 'papel.webp': webp}
        for nome, b in fotos.items():
            (self.fotos / nome).write_bytes(b)
        self.grava(pessoas=[{'pos': 1, 'nome': 'Bento Jatobá', 'anos': '1840 a 1901'}],
                   documentos=[{'slug': f'foto-{i}', 'titulo': 'Retrato', 'tipo': 'foto', 'ano': 1890, 'foto': nome}
                               for i, nome in enumerate(fotos)])
        saida = self.pasta / 'árvore #1.html'
        pasta = saida.with_name(saida.name + '-midia')
        dentro = self.monta_arquivo(saida)
        self.assertFalse(pasta.exists())
        self.assertNotIn('medidas_fotos', dentro)
        fora = self.monta_arquivo(saida, '--midia-externa')
        self.assertEqual(fora['fotos']['retrato.png'], fora['fotos']['copia.jpg'])
        self.assertEqual(len(list(pasta.iterdir())), 3)
        self.assertEqual(fora, self.monta_arquivo(saida, '--midia-externa'))
        for nome, (ext, medidas) in zip(fotos, [('jpg', [32, 48]), ('jpg', [32, 48]), ('png', [20, 40]), ('webp', [1, 1])]):
            with self.subTest(nome):
                url = fora['fotos'][nome]
                self.assertRegex(url, r'^%C3%A1rvore%20%231\.html-midia/[0-9a-f]{64}\.' + ext + '$')
                b = (saida.parent / unquote(url)).read_bytes()
                self.assertEqual(b, base64.b64decode(dentro['fotos'][nome].split(',')[1]))
                self.assertNotIn(b'APARELHO', b)
                self.assertEqual(fora['medidas_fotos'][url], medidas)
                self.assertEqual((self.fotos / nome).read_bytes(), fotos[nome])

    def test_midia_externa_nao_mistura_as_fotos_das_versoes(self):
        (self.fotos / 'perfil.png').write_bytes(self.png())
        self.grava(pessoas=[{'pos': 1, 'nome': 'Rita Curió', 'vivo': True, 'retrato': 'perfil.png'}])
        publica, privada = (self.pasta / n for n in ('publica.html', 'privada.html'))
        comum = self.monta_arquivo(publica, '--midia-externa')
        self.assertFalse(comum['fotos'])
        dados = self.monta_arquivo(privada, '--midia-externa', '--com-vivos')
        url, = dados['fotos'].values()
        foto = self.pasta / url
        self.assertTrue(foto.is_file())
        antes = privada.read_bytes()
        with self.assertRaisesRegex(SystemExit, 'já tem outros arquivos'):
            self.monta_arquivo(privada, '--midia-externa', '--sem-vivos')
        with self.assertRaisesRegex(SystemExit, 'ficaram fotos de uma montagem anterior'):
            self.monta_arquivo(privada, '--sem-vivos')
        self.assertEqual(privada.read_bytes(), antes)
        self.assertFalse(self.monta_arquivo(publica, '--midia-externa', '--sem-vivos')['fotos'])
        self.assertFalse(list((self.pasta / 'publica.html-midia').iterdir()))


class LinhasDePais(Base):
    """"perspectivas": a mesma pessoa em mais de uma página, como a de quem criou e a de quem é de sangue."""
    LINHAS = [{'nome': 'De criação', 'arquivo': 'arvore.html'}, {'nome': 'De sangue', 'arquivo': 'arvore-de-sangue.html'}]

    def com(self, linhas, sem_vivos=False, familia=None):
        self.grava(pessoas=[{'pos': 1, 'nome': 'Rita Curió', 'vivo': True, 'perspectivas': linhas}, {'pos': 2, 'nome': 'Bento Jatobá', 'anos': '1840 a 1901', 'perspectivas': linhas}],
                   familia={'titulo': 'Família Jatobá', 'perspectiva': 'De criação'} if familia is None else familia)
        _, d, avisos, _ = self.monta(sem_vivos)
        return d, [a for a in avisos if 'perspectivas' in a]

    def test_entram_na_ficha_e_sem_vivos_so_leva_para_pagina_sem_vivos(self):
        d, avisos = self.com(self.LINHAS)
        self.assertEqual([x['perspectivas'] for x in d['pessoas']], [[{'arquivo': x['arquivo'], 'nome': x['nome']} for x in self.LINHAS]] * 2)
        self.assertEqual((d['familia']['perspectiva'], avisos), ('De criação', []))
        d = self.com(self.LINHAS, True)[0]
        self.assertEqual([x['arquivo'] for x in d['pessoas'][0]['perspectivas']], ['arvore-sem-vivos.html', 'arvore-de-sangue-sem-vivos.html'])
        self.assertNotIn('Rita', json.dumps(d, ensure_ascii=False))

    def test_o_que_nao_serve_sai_com_aviso(self):
        for ruim in ([self.LINHAS[0]], [self.LINHAS[0], {'nome': 'X', 'arquivo': 'https://exemplo.org/x.html'}], [self.LINHAS[0], {'nome': 'X', 'arquivo': '../x.html'}], 'texto'):
            d, avisos = self.com(ruim)
            self.assertNotIn('perspectivas', d['pessoas'][0], ruim)
            self.assertNotIn('perspectiva', d['familia'])
            self.assertTrue(avisos, ruim)
        self.assertIn('Diga em familia.json', self.com(self.LINHAS, familia={'titulo': 'Família Jatobá'})[1][0])
        self.assertNotIn('perspectivas', self.com(None)[0]['pessoas'][0])


class RotulosDoLeque(unittest.TestCase):
    def test_o_css_nao_diz_o_tamanho(self):
        """O leque calcula o tamanho de cada rótulo para o zoom. Um tamanho no CSS venceria, e o rótulo cresceria com o desenho."""
        css = ''.join(f.read_text('utf-8') for f in [AQUI / 'estilo.css', *(AQUI / 'css').glob('*.css')])
        self.assertNotRegex(css, r'\.gera\b[^{}]*\{[^}]*font(?:-size)?:')


class UmLadoSo(Base):
    """--lado: o arquivo que vai para os parentes do pai não leva nada da família da mãe, e o contrário."""
    def setUp(self):
        super().setUp()
        morto = lambda pos, nome, **x: {'pos': pos, 'nome': nome, 'nivel': 'provado', 'anos': '1840 a 1901', **x}
        (self.fotos / 'pai.png').write_bytes(PNG)
        (self.fotos / 'mae.png').write_bytes(PNG + b'outra')
        papel = lambda slug, *quem, **x: {'slug': slug, 'titulo': slug, 'tipo': 'batismo', 'ano': 1850, 'papeis': [{'pos': q, 'papel': 'citado'} for q in quem], **x}
        self.grava(
            pessoas={'pessoas': [
                {'pos': 1, 'nome': 'Clara Sabiá', 'vivo': True, 'irmaos': [{'nome': 'Lia Peroba', 'sexo': 'F', 'anos': '1870 a 1930', 'lado': 'mae', 'par': 'Hugo Peroba'}, {'nome': 'Davi Cedro', 'sexo': 'M', 'anos': '1872 a 1931', 'lado': 'pai', 'par': 'Dora Cedro'}]},
                morto(2, 'Bento Jatobá'), morto(3, 'Joana Imbuia', historia=['Era filha de ferreiro.'], irmaos=[{'nome': 'Otto Imbuia', 'sexo': 'M', 'anos': '1850 a 1900'}]),
                morto(4, 'Zeca Jatobá', nasc={'ano': 1810, 'lugar': 'serra'}, irmaos=[{'nome': 'Nina Jatobá', 'sexo': 'F', 'anos': '1815 a 1890'}]), morto(6, 'Raul Imbuia', nasc={'ano': 1812, 'lugar': 'praia'}), morto(7, 'Serafina Angico')],
                'descartados': [{'nome': 'Outro Zeca', 'docs': ['batismo-pai']}, {'nome': 'Outro Raul', 'docs': ['batismo-mae']}]},
            documentos={'documentos': [papel('batismo-pai', 4, foto='pai.png'), papel('batismo-mae', 6, foto='mae.png'), papel('casamento', 2, 3), papel('da-rita-com-a-avo', 1, 7)]},
            historias={'historias': [{'slug': 'do-pai', 'titulo': 'A roça', 'liga': [4], 'blocos': [{'t': 'p', 'x': ['Plantou com Raul Imbuia.']}]}, {'slug': 'da-mae', 'titulo': 'A oficina', 'liga': [1, 6], 'blocos': [{'t': 'p', 'x': ['Fez a oficina.']}]}]},
            lugares={'lugares': [{'slug': 'serra', 'nome': 'Serra do Ipê', 'lat': -12, 'lon': -40}, {'slug': 'praia', 'nome': 'Praia do Curió', 'lat': -13, 'lon': -39}]},
            parentes={'parentes': [{'slug': 'tome', 'nome': 'Tomé Ipê', 'sexo': 'M', 'anos': '1812 a 1880', 'casou_com': [{'com': 'p4>Nina'}]}, {'slug': 'ivo', 'nome': 'Ivo Aroeira', 'sexo': 'M', 'anos': '1849 a 1901', 'irmao_de': 'p7'}]},
            familia={'titulo': 'Jatobá e Imbuia', 'lados': {'mae': 'Família Imbuia'}, 'outra_arvore': {'nome': 'Outra', 'arquivo': 'outra.html'}})

    def um(self, lado):
        pagina, avisos, _ = monta.monta(self.dados, self.fotos, True, hoje=HOJE, lado=lado)
        return pagina, dados_de(pagina), avisos

    def test_lado_do_pai(self):
        pagina, d, avisos = self.um('pai')
        p = {x['pos']: x for x in d['pessoas']}
        self.assertEqual(sorted(p), [1, 2, 3, 4])
        self.assertEqual([x['nome'] for x in p[1]['irmaos']], ['Davi Cedro'])
        self.assertEqual((p[3]['nome'], p[3]['historia'], p[3]['irmaos']), ('Joana Imbuia', [], []))
        self.assertEqual([x['titulo'] for x in d['documentos']], ['batismo-pai', 'casamento'])
        self.assertEqual([x['titulo'] for x in d['historias']], ['A roça'])
        self.assertEqual([x['nome'] for x in d['parentes']], ['Tomé Ipê'])
        self.assertEqual([x['slug'] for x in d['lugares']], ['serra'])
        self.assertEqual([x['nome'] for x in d['descartados']], ['Outro Zeca'])
        self.assertEqual([base64.b64decode(x.split(',')[1]) for x in d['fotos'].values()], [monta.sem_rastro(PNG)], 'só a foto do lado dele')
        self.assertEqual((d['familia']['titulo'], d['familia']['outra_arvore'], d['familia']['fora'], sorted(d['familia']['ramos'])), ('Jatobá e Imbuia: lado do pai', None, [6, 7], ['4', '5']))
        for n in ('Serafina', 'Otto', 'Lia Peroba', 'Ivo Aroeira', 'Praia do Curió', 'oficina', 'ferreiro', 'Clara Sabiá', 'Família Imbuia'):
            self.assertNotIn(n, json.dumps(d, ensure_ascii=False), n)
        self.assertEqual([a for a in avisos if 'do outro lado' in a], ['os textos ainda citam Raul Imbuia, que é do outro lado. Leia antes de mandar'])

    def test_lado_da_mae(self):
        _, d, _ = self.um('mae')
        self.assertEqual(sorted(x['pos'] for x in d['pessoas']), [1, 2, 3, 6, 7])
        self.assertEqual(d['familia']['titulo'], 'Família Imbuia')
        self.assertEqual([x['nome'] for x in d['parentes']], ['Ivo Aroeira'])
        self.assertEqual([x['titulo'] for x in d['documentos']], ['batismo-mae', 'casamento', 'da-rita-com-a-avo'])
        for n in ('Zeca', 'Nina', 'Davi Cedro', 'Tomé Ipê', 'Serra do Ipê'):
            self.assertNotIn(n, json.dumps(d, ensure_ascii=False), n)

    def test_primos_que_casaram_ficam_dos_dois_lados(self):
        gente = [{'pos': q, 'nome': n, 'nivel': 'certo', 'anos': '1800 a 1870'} for q, n in ((1, 'Ana Ipê'), (2, 'Bento Ipê'), (3, 'Rita Cedro'), (4, 'Caio Ipê'), (6, 'Davi Cedro'), (8, 'Simão Jatobá'), (16, 'Gaspar Jatobá'), (12, 'Simão Jatobá'))]
        gente[-1]['mesmo_que'] = 8
        self.grava(pessoas={'pessoas': gente}, documentos=[], historias=[], parentes=[], familia={})
        d = self.um('mae')[1]
        self.assertEqual({x['pos']: x['nome'] for x in d['pessoas']}, {1: 'Ana Ipê', 2: 'Bento Ipê', 3: 'Rita Cedro', 6: 'Davi Cedro', 12: 'Simão Jatobá', 24: 'Gaspar Jatobá'})
        self.assertNotIn('mesmo_que', next(x for x in d['pessoas'] if x['pos'] == 12))

    def test_sai_sempre_sem_os_vivos(self):
        with self.assertRaises(ValueError):
            monta.monta(self.dados, self.fotos, hoje=HOJE, lado='pai')
        with self.assertRaises(SystemExit):
            monta.main([str(self.dados), str(self.fotos), '--lado', 'pai', '--com-vivos'])
        with contextlib.redirect_stdout(io.StringIO()):
            monta.main([str(self.dados), str(self.fotos), '--lado', 'pai'])
        self.assertNotIn('Clara Sabiá', (self.pasta / 'arvore-lado-do-pai-sem-vivos.html').read_text('utf-8'))


class SemPrograma(Base):
    """A prévia de arquivo do iPhone e do Mac não roda a página. No lugar de uma tela vazia, tem de haver o que fazer."""

    def test_sem_javascript_a_pagina_se_explica(self):
        self.grava(pessoas=[{'pos': 1, 'nome': 'Clara Sabiá', 'vivo': True}], familia={'titulo': 'Família Sabiá'})
        pagina = self.monta()[0]
        aviso = re.search(r'<div class="semjs">(.*?)</div>', pagina, re.S)[1]
        for x in ('<h1>Família Sabiá</h1>', 'abra este arquivo no navegador', 'No computador', 'No Android', 'No iPhone'):
            self.assertIn(x, aviso)
        self.assertNotIn('Clara', aviso)
        self.assertIn('html:not([data-js]) body>:not(.semjs),[data-js] .semjs{display:none!important}', pagina)
        self.assertLess(pagina.index("documentElement.dataset.js = 'vai'"), pagina.index('<body>'))
        self.assertIn("dataset.js !== 'pronta'", pagina)


class CapaDaHistoria(Base):
    def capa(self, escolhida, vivo=False, **mais):
        papeis = [{'nome': 'Renato Sabiá', 'papel': 'o batizado'}] if vivo else [{'pos': 2, 'papel': 'o falecido'}]
        self.grava(
            pessoas={'pessoas': [{'pos': 1, 'nome': 'Renato Sabiá', 'vivo': True}, {'pos': 2, 'nome': 'Bento Sabiá', 'anos': '1850 a 1900', 'nivel': 'certo'}]},
            documentos={'documentos': [{'slug': 'obito-1900', 'titulo': 'Óbito', 'tipo': 'óbito', 'ano': 1900, 'papeis': [{'pos': 2, 'papel': 'o falecido'}]},
                                       {'slug': 'batismo-renato', 'titulo': 'Batismo', 'tipo': 'batismo', 'ano': 1980 if vivo else 1850, 'papeis': papeis}, {'slug': 'solto', 'titulo': 'Solto'}]},
            historias={'historias': [{'slug': 'h', 'titulo': 'H', 'capa': escolhida, 'blocos': [{'t': 'p', 'x': ['O [[obito-1900|óbito]].']}, {'t': 'papel', 'docs': ['batismo-renato']}]}]})
        pagina, d, avisos, _ = self.monta(**mais)
        return pagina, d['historias'][0], d['documentos'], [a for a in avisos if 'capa' in a]

    def test_vale_o_papel_citado_na_historia(self):
        for slug in ('obito-1900', 'batismo-renato'):
            _, h, _, avisos = self.capa(slug)
            self.assertEqual((h['capa'], avisos), (slug, []))

    def test_papel_de_fora_avisa_e_volta_para_a_escolha_automatica(self):
        for ruim in ('solto', 'nao-existe', 7, ['obito-1900']):
            _, h, _, avisos = self.capa(ruim)
            self.assertNotIn('capa', h)
            self.assertEqual(len(avisos), 1, ruim)

    def test_sem_vivos_a_capa_segue_o_nome_novo_do_papel(self):
        _, h, docs, _ = self.capa('obito-1900', sem_vivos=True)
        self.assertEqual(h['capa'], next(x['slug'] for x in docs if x['titulo'] == 'Óbito'))

    def test_papel_de_gente_viva_na_capa_nao_deixa_o_nome_no_arquivo(self):
        for sem_vivos in (False, True):
            pagina, h, _, _ = self.capa('batismo-renato', vivo=True, sem_vivos=sem_vivos)
            self.assertFalse(h.get('capa'))
            self.assertNotIn('batismo-renato', pagina)


class DadosRuins(Base):
    def test_pula_e_avisa(self):
        self.grava(
            pessoas={'pessoas': [{'pos': 1, 'nome': 'Clara Sabiá', 'vivo': True}, {'pos': 1, 'nome': 'Repetida'}, {'pos': 'dois', 'nome': 'Sem posição'}, {'pos': 3}, 'texto solto',
                                 {'pos': 4, 'nome': 'Otávio Jequitibá', 'nivel': 'inventado', 'anos': '1900 a 1950', 'fatos': [{'ano': 1900}, {'ano': '1901', 'texto': 'Nasce.', 'lugar': 'sem-ficha', 'docs': ['nao-existe']}]}]},
            documentos={'documentos': [{'slug': 'bom', 'titulo': 'Bom', 'link': 'javascript:alert(1)', 'foto': 'nao-tem.jpg', 'papeis': [{'pos': 99, 'papel': 'pai'}]}, {'slug': 'bom', 'titulo': 'Repetido'}, {'slug': 'sem titulo'}, 7]},
            lugares={'lugares': [{'slug': 'x', 'nome': 'X', 'lat': 'dez', 'lon': 1}]},
            historias={'historias': [{'slug': 'h', 'titulo': 'H', 'blocos': [{'t': 'p', 'x': 'Um [[some|papel]].'}, {'t': 'cita'}, {'t': 'dança'}, {'t': 'cap'}]}, {'slug': 'vazia'}]})
        _, d, avisos, conta = self.monta()
        self.assertEqual([p['pos'] for p in d['pessoas']], [1, 4])
        self.assertEqual([x['slug'] for x in d['documentos']], ['bom'])
        self.assertIsNone(d['documentos'][0]['link'])
        self.assertIsNone(d['documentos'][0]['foto'])
        self.assertEqual((conta['lugares'], conta['historias']), (0, 1))
        self.assertEqual([b['t'] for b in d['historias'][0]['blocos']], ['p', 'cap'])
        self.assertEqual(d['pessoas'][1]['nivel'], 'familia')
        self.assertEqual(d['pessoas'][1]['fatos'][0]['ano'], 1901)
        tudo = '\n'.join(avisos)
        for t in ('pessoa pulada', 'item pulado', 'nível desconhecido', 'fato pulado', 'documento pulado', 'o link não começa com http', 'foto não encontrada', 'lugar pulado', 'história pulada', 'blocos pulados, de tipo desconhecido ou vazios: 2',
                  'documento citado não existe: nao-existe', 'documento citado não existe: some', 'lugar sem ficha: sem-ficha', 'posição que não existe: 99', 'o filho dela ou dele (2)'):
            self.assertIn(t, tudo)

    def test_avisa_quem_fica_fora_do_mapa(self):
        self.grava(
            pessoas={'pessoas': [{'pos': 1, 'nome': 'Clara Sabiá', 'vivo': True},
                                 {'pos': 2, 'nome': 'Bento Jatobá', 'anos': '1850 a 1900', 'historia': ['Nasceu em Campinas.']},
                                 {'pos': 3, 'nome': 'Rita Curió', 'anos': '1855 a 1910', 'nasc': {'texto': '1855, em Campinas', 'ano': 1855, 'lugar': 'campinas'}}]},
            lugares={'lugares': [{'slug': 'campinas', 'nome': 'Campinas', 'regiao': 'São Paulo', 'lat': -22.9, 'lon': -47.06}]})
        aviso = [a for a in self.monta()[2] if 'fora do Mapa' in a]
        self.assertEqual(len(aviso), 1)
        self.assertIn('ficam fora do Mapa (1): 2 Bento Jatobá', aviso[0])
        self.assertNotIn('Rita Curió', aviso[0])
        self.assertNotIn('Clara', aviso[0])

    def test_sem_lugares_nao_avisa_do_mapa(self):
        self.grava(pessoas={'pessoas': [{'pos': 1, 'nome': 'Clara Sabiá', 'vivo': True}, {'pos': 2, 'nome': 'Bento Jatobá', 'anos': '1850 a 1900'}]})
        self.assertNotIn('fora do Mapa', '\n'.join(self.monta()[2]))

    def test_json_quebrado(self):
        self.grava(pessoas={'pessoas': [{'pos': 1, 'nome': 'Clara Sabiá', 'vivo': True}]})
        (self.dados / 'documentos.json').write_text('{"documentos": [', 'utf-8')
        self.assertTrue(any('documentos.json: não deu para ler' in a for a in self.monta()[2]))

    def test_sem_pessoas_para_com_recado(self):
        self.dados.mkdir()
        with self.assertRaises(SystemExit):
            self.monta()
        self.grava(pessoas={'pessoas': [{'pos': 2, 'nome': 'Otávio'}]})
        with self.assertRaises(SystemExit):
            self.monta()

    def test_texto_nao_fecha_o_script(self):
        self.grava(pessoas={'pessoas': [{'pos': 1, 'nome': 'Otávio </script><b>', 'anos': '1900 a 1950', 'nivel': 'certo'}]}, familia={'titulo': 'A & <b>'})
        pagina, d, _, _ = self.monta()
        self.assertEqual(d['pessoas'][0]['nome'], 'Otávio </script><b>')
        self.assertIn('<title>A &amp; &lt;b&gt;', pagina)

    def test_sem_sips_avisa_e_segue(self):
        (self.fotos / 'a.png').write_bytes(PNG)
        self.grava(pessoas={'pessoas': [{'pos': 1, 'nome': 'Clara Sabiá', 'vivo': True}]}, documentos={'documentos': [{'slug': 'a', 'titulo': 'A', 'foto': 'a.png'}]})
        guarda = monta.TETO, monta.shutil.which
        self.addCleanup(lambda: (setattr(monta, 'TETO', guarda[0]), setattr(monta.shutil, 'which', guarda[1])))
        monta.TETO, monta.shutil.which = 1000, lambda _: None
        _, d, avisos, _ = self.monta()
        self.assertEqual(len(d['fotos']), 1)
        self.assertTrue(any('sips' in a for a in avisos))

    def test_implexo_herda_dados_e_recusa_ciclo(self):
        self.grava(pessoas={'pessoas': [
            {'pos': 1, 'nome': 'Clara Sabiá', 'vivo': True},
            {'pos': 2, 'nome': 'Pai Sabiá', 'anos': '1900 a 1970', 'nivel': 'certo'},
            {'pos': 3, 'nome': 'Mãe Sabiá', 'anos': '1902 a 1980', 'nivel': 'certo'},
            {'pos': 4, 'nome': 'Bento Jatobá', 'sexo': 'M', 'anos': '1870 a 1940', 'nivel': 'provado', 'outros_nomes': ['Bento Jatubá']},
            {'pos': 6, 'nome': 'Bento Jatobá', 'nivel': 'provavel', 'mesmo_que': 4, 'passo': {'por_que': 'Casamento da filha.'}},
            {'pos': 7, 'nome': 'Ciclo Ruim', 'anos': '1870 a 1940', 'nivel': 'familia', 'mesmo_que': 99},
        ]})
        _, d, avisos, _ = self.monta()
        por_pos = {p['pos']: p for p in d['pessoas']}
        self.assertEqual(por_pos[6]['mesmo_que'], 4)
        self.assertEqual(por_pos[6]['anos'], '1870 a 1940')
        self.assertEqual(por_pos[6]['outros_nomes'], ['Bento Jatubá'])
        self.assertNotIn('mesmo_que', por_pos[7])
        self.assertTrue(any('mesmo_que aponta para posição que não existe' in a for a in avisos))

    def test_implexo_de_pessoa_viva_protege_as_duas_posicoes(self):
        self.grava(pessoas={'pessoas': [
            {'pos': 1, 'nome': 'Clara Sabiá', 'vivo': True},
            {'pos': 2, 'nome': 'Renato Jequitibá', 'sexo': 'M', 'vivo': True},
            {'pos': 3, 'nome': 'Renato Jequitibá', 'mesmo_que': 2},
        ]})
        _, d, _, _ = self.monta(sem_vivos=True)
        self.assertEqual({p['nome'] for p in d['pessoas']}, {'Pessoa viva'})

    def test_implexo_vivo_por_geracao_nao_vaza_primeiro_nome(self):
        # Os filhos dela não têm data antiga: com ela, a conta diria que a pessoa já morreu.
        # A1: canônica na geração 3 sem datas (tratada como viva) e ponteiro na geração 4
        self.grava(pessoas={'pessoas': [
            {'pos': 1, 'nome': 'Clara Sabiá', 'vivo': True},
            {'pos': 2, 'nome': 'Pai Sabiá', 'anos': '1940 a 1990', 'nivel': 'certo'},
            {'pos': 3, 'nome': 'Mãe Sabiá', 'anos': '1942 a 1995', 'nivel': 'certo'},
            {'pos': 4, 'nome': 'Bento Jatobá', 'anos': '1870 a 1940', 'nivel': 'provado',
             'historia': ['Jurema contou isto em casa.']},
            {'pos': 5, 'nome': 'Jurema Curió', 'sexo': 'F', 'nivel': 'certo'},
            {'pos': 6, 'nome': 'Simão Ipê', 'morte': 'Já morreu', 'nivel': 'certo'},
            {'pos': 12, 'nome': 'Jurema Curió', 'mesmo_que': 5, 'nivel': 'provavel'},
        ]})
        pagina, d, _, _ = self.monta(sem_vivos=True)
        self.assertNotIn('Jurema', pagina)
        por_pos = {p['pos']: p for p in d['pessoas']}
        self.assertTrue(por_pos[5]['vivo'])
        self.assertTrue(por_pos[12]['vivo'])
        self.assertEqual(por_pos[4]['historia'][0], 'Pessoa viva contou isto em casa.')

    def test_quem_nasceu_tambem_e_o_dono_do_registro(self):
        for papel in ('a registrada', 'quem nasceu', 'quem foi batizada'):
            self.grava(pessoas=[{'pos': 1, 'nome': 'Clara Jatobá', 'vivo': True}, {'pos': 2, 'nome': 'Bento Jatobá', 'anos': '1890 a 1960', 'nivel': 'certo'}],
                       documentos=[{'slug': 'papel', 'titulo': 'Certidão da família', 'tipo': 'nascimento', 'ano': 1950, 'data': '03/05/1950', 'transcricao': 'Texto do cartório.',
                                    'papeis': [{'pos': 1, 'papel': papel}, {'pos': 2, 'papel': 'pai'}]}])
            pagina = self.monta(sem_vivos=True)[0]
            for x in ('03/05/1950', 'Texto do cartório'):
                self.assertNotIn(x, pagina, papel)
            d = self.monta()[1]['documentos'][0]
            self.assertEqual(([x['pos'] for x in d['papeis'] if x['papel'] == 'pai'], d.get('transcricao')), ([2], None), 'fica o que prova o pai, sem o texto')

    def test_implexo_inverso_ponteiro_vivo_esconde_canonica_em_geracao_alta(self):
        # A1 inverso: ponteiro vivo (ou em geração <= 3 sem datas) apontando para canônica em geração >= 4 sem datas
        for vivo_flag in (True, False):
            ponteiro = {'pos': 5, 'nome': 'Jurema Curió', 'mesmo_que': 12, 'nivel': 'certo'}
            if vivo_flag:
                ponteiro['vivo'] = True
            self.grava(pessoas={'pessoas': [
                {'pos': 1, 'nome': 'Clara Sabiá', 'vivo': True},
                {'pos': 2, 'nome': 'Pai Sabiá', 'anos': '1940 a 1990', 'nivel': 'certo'},
                {'pos': 3, 'nome': 'Mãe Sabiá', 'anos': '1942 a 1995', 'nivel': 'certo'},
                {'pos': 6, 'nome': 'Simão Ipê', 'morte': 'Já morreu', 'nivel': 'certo'},
                {'pos': 12, 'nome': 'Jurema Curió', 'sexo': 'F', 'nivel': 'provavel', 'historia': ['Morou perto do rio.']},
                ponteiro,
            ]})
            pagina, d, _, _ = self.monta(sem_vivos=True)
            self.assertNotIn('Jurema', pagina)
            self.assertNotIn('Morou perto do rio', pagina)
            por_pos = {p['pos']: p for p in d['pessoas']}
            self.assertTrue(por_pos[5]['vivo'])
            self.assertTrue(por_pos[12]['vivo'])

    def test_implexo_canonica_com_morte_so_em_fatos_mantem_ponteiro_falecido(self):
        self.grava(pessoas={'pessoas': [
            {'pos': 1, 'nome': 'Clara Sabiá', 'vivo': True},
            {'pos': 2, 'nome': 'Pai Sabiá', 'anos': '1900 a 1970', 'nivel': 'certo'},
            {'pos': 3, 'nome': 'Mãe Sabiá', 'anos': '1902 a 1980', 'nivel': 'certo'},
            {'pos': 4, 'nome': 'Bento Jatobá', 'sexo': 'M', 'anos': 'nasceu em 1940', 'nivel': 'provado',
             'fatos': [{'ano': 2005, 'texto': 'Morre em Vila do Ipê.'}]},
            {'pos': 6, 'nome': 'Bento Jatobá', 'mesmo_que': 4, 'nivel': 'provavel'},
        ]})
        _, d, _, _ = self.monta()
        por_pos = {p['pos']: p for p in d['pessoas']}
        self.assertFalse(por_pos[4]['vivo'])
        self.assertFalse(por_pos[6]['vivo'])

    def test_canonica_viva_em_fora_ainda_protege_ponteiro(self):
        self.grava(
            familia={'fora': [5]},
            pessoas={'pessoas': [
                {'pos': 1, 'nome': 'Clara Sabiá', 'vivo': True},
                {'pos': 2, 'nome': 'Pai Sabiá', 'anos': '1900 a 1970', 'nivel': 'certo'},
                {'pos': 3, 'nome': 'Mãe Sabiá', 'anos': '1902 a 1980', 'nivel': 'certo'},
                {'pos': 5, 'nome': 'Jurema Curió', 'sexo': 'F', 'vivo': True},
                {'pos': 6, 'nome': 'Simão Ipê', 'anos': '1875 a 1945', 'nivel': 'certo'},
                {'pos': 12, 'nome': 'Jurema Curió', 'mesmo_que': 5, 'nivel': 'provavel'},
            ]},
        )
        pagina, d, _, _ = self.monta(sem_vivos=True)
        self.assertNotIn('Jurema', pagina)
        por_pos = {p['pos']: p for p in d['pessoas']}
        self.assertNotIn(5, por_pos)
        self.assertTrue(por_pos[12]['vivo'])

    def test_avisa_antepassado_acima_de_ponteiro(self):
        self.grava(pessoas={'pessoas': [
            {'pos': 1, 'nome': 'Clara Sabiá', 'vivo': True},
            {'pos': 2, 'nome': 'Pai Sabiá', 'anos': '1900 a 1970', 'nivel': 'certo'},
            {'pos': 3, 'nome': 'Mãe Sabiá', 'anos': '1902 a 1980', 'nivel': 'certo'},
            {'pos': 4, 'nome': 'Bento Jatobá', 'anos': '1870 a 1940', 'nivel': 'provado'},
            {'pos': 6, 'nome': 'Bento Jatobá', 'mesmo_que': 4, 'nivel': 'provavel'},
            {'pos': 12, 'nome': 'Pai Esquecido', 'anos': '1840 a 1910', 'nivel': 'familia'},
        ]})
        _, _, avisos, _ = self.monta()
        self.assertTrue(any('12: está acima de um ponteiro mesmo_que (posição 6)' in a for a in avisos))

    def test_redimensionador_escolhe_fallback_e_ignora_convert_no_windows(self):
        guarda = monta.shutil.which, monta.sys.platform
        self.addCleanup(lambda: (setattr(monta.shutil, 'which', guarda[0]), setattr(monta.sys, 'platform', guarda[1])))
        monta.sys.platform = 'linux'
        monta.shutil.which = lambda nome: '/usr/bin/magick' if nome == 'magick' else None
        self.assertEqual(monta.redimensionador(), 'magick')
        monta.shutil.which = lambda nome: '/usr/bin/ffmpeg' if nome == 'ffmpeg' else None
        self.assertEqual(monta.redimensionador(), 'ffmpeg')
        monta.shutil.which = lambda _: None
        self.assertIsNone(monta.redimensionador())
        # No Windows, System32\convert.exe é outro programa: pula convert e cai em ffmpeg
        monta.sys.platform = 'win32'
        monta.shutil.which = lambda nome: f'C:\\{nome}.exe' if nome in ('convert', 'ffmpeg') else None
        self.assertEqual(monta.redimensionador(), 'ffmpeg')
        # Sem instalar nada, sobra o PowerShell do próprio Windows
        monta.shutil.which = lambda nome: f'C:\\{nome}.exe' if nome in ('convert', 'powershell') else None
        self.assertEqual(monta.redimensionador(), 'powershell')

    def pesada(self, embute, teto, n=4):
        """Uma página com n fotos de tamanhos diferentes. embute(nome, lado) dá quantas letras a foto ocupa."""
        for i in range(n):
            (self.fotos / f'f{i}.png').write_bytes(PNG)
        self.grava(pessoas={'pessoas': [{'pos': 1, 'nome': 'Clara Sabiá', 'vivo': True}]}, documentos={'documentos': [{'slug': f'd{i}', 'titulo': 'A', 'foto': f'f{i}.png'} for i in range(n)]})
        for k in ('TETO', 'redimensionador', 'embute'):
            self.addCleanup(setattr, monta, k, getattr(monta, k))
        self.pedidas = []
        def falso(arqs, lado=None, q=None, prog=None):
            self.pedidas += [(k, lado) for k in arqs if lado]
            return {k: 'data:image/png;base64,' + 'A' * embute(k, lado) for k in arqs}
        monta.redimensionador, monta.embute = lambda: 'ffmpeg', falso
        monta.TETO = 10 ** 9
        vazia = len(self.monta()[0].encode()) - sum(embute(f'f{i}.png', None) for i in range(n))
        monta.TETO = vazia + teto
        _, d, avisos, _ = self.monta()
        return {k: len(v) - 22 for k, v in d['fotos'].items()}, [a for a in avisos if 'foto' in a or 'MB' in a]

    def test_encolhe_so_as_mais_pesadas(self):
        peso = {'f0.png': 90000, 'f1.png': 3000, 'f2.png': 60000, 'f3.png': 2000}
        fotos, avisos = self.pesada(lambda k, lado: peso[k] if not lado else peso[k] * lado // 4000, 90000)
        self.assertLessEqual(sum(fotos.values()), 90000)
        self.assertEqual((fotos['f1.png'], fotos['f3.png']), (3000, 2000), 'as leves não perdem nada')
        self.assertEqual({k for k, _ in self.pedidas}, {'f0.png', 'f2.png'})
        self.assertEqual(len(avisos), 1)
        self.assertIn('as 2 fotos mais pesadas, de 4', avisos[0])

    def test_nao_coube_e_diz_um_aviso_so(self):
        fotos, avisos = self.pesada(lambda k, lado: 5000000 if not lado else 4000000, 3000000)
        self.assertEqual(set(fotos.values()), {4000000})
        self.assertEqual(len(avisos), 1)
        for x in ('o arquivo ficou com 1', ' MB, acima de ', 'As maiores são f0.png (2,9 MB)'):
            self.assertIn(x, avisos[0])
        self.assertNotIn('foram encolhidas para', avisos[0])
        _, avisos = self.pesada(lambda k, lado: 5000, 3000)
        self.assertIn('não conseguiu diminuir', avisos[0])


class Descendentes(Base):
    """Cônjuge e filhos da pessoa da posição 1."""
    def grava_familia(self):
        self.grava(pessoas={'pessoas': [{'pos': 1, 'nome': 'Clara Sabiá', 'sexo': 'F', 'vivo': True,
            'conjuge': [{'nome': 'Otávio Curió', 'sexo': 'M', 'vivo': True, 'nasc': '03/04/1980'}],
            'filhos': [{'nome': 'Lia Curió', 'sexo': 'F', 'vivo': True, 'nasc': '05/06/2012'}]}]})

    def test_entram_so_com_nome_e_sexo(self):
        self.grava_familia()
        pagina, d, _, _ = self.monta()
        eu = d['pessoas'][0]
        self.assertNotIn('conjuge', eu)  # é outro jeito de escrever "pares"
        self.assertEqual([(x['nome'], x['sexo'], x['vivo']) for x in eu['pares'] + eu['filhos']], [('Otávio Curió', 'M', True), ('Lia Curió', 'F', True)])
        self.assertEqual(eu['filhos'][0]['par_id'], '1:p0')  # um casamento só: a filha é dele
        for x in eu['pares'] + eu['filhos']:
            self.assertLessEqual(set(x), {'nome', 'sexo', 'nivel', 'vivo', 'par_id'})
        for data in ('05/06/2012', '03/04/1980'):
            self.assertNotIn(data, pagina)

    def test_conjuge_e_pares_juntos_nao_repetem_ninguem(self):
        self.grava(pessoas={'pessoas': [{'pos': 1, 'nome': 'Clara Sabiá', 'vivo': True, 'pares': [{'nome': 'Otávio Curió', 'vivo': True}], 'conjuge': {'nome': 'Otávio Curió', 'vivo': True}}]})
        self.assertEqual([x['nome'] for x in self.monta()[1]['pessoas'][0]['pares']], ['Otávio Curió'])

    def test_sem_vivos_nao_vazam(self):
        self.grava_familia()
        _, d, _, _ = self.monta(sem_vivos=True)
        eu = d['pessoas'][0]
        self.assertEqual([x['nome'] for x in eu['pares'] + eu['filhos']], ['Pessoa viva', 'Pessoa viva'])
        self.assertNotIn('Curió', json.dumps(d, ensure_ascii=False))


class ImplexoAuto(Base):
    """Detecção automática de antepassados repetidos quando dois ramos se cruzam sem mesmo_que escrito à mão."""

    def test_detecta_casamento_entre_primos_sem_id_e_preserva_passo(self):
        self.grava(pessoas={'pessoas': [
            {'pos': 1, 'nome': 'Clara Sabiá', 'vivo': True},
            {'pos': 2, 'nome': 'Renato Sabiá', 'anos': '1920 a 1990', 'nivel': 'certo'},
            {'pos': 3, 'nome': 'Helena Jatobá', 'anos': '1924 a 1998', 'nivel': 'certo'},
            {'pos': 4, 'nome': 'Otávio Sabiá', 'anos': '1890 a 1960', 'nivel': 'provado'},
            {'pos': 5, 'nome': 'Teresa Curió', 'anos': '1894 a 1968', 'nivel': 'provado'},
            {'pos': 6, 'nome': 'Gaspar Jatobá', 'anos': '1892 a 1958', 'nivel': 'provado'},
            {'pos': 7, 'nome': 'Inês Curió', 'anos': '1896 a 1972', 'nivel': 'provado'},
            {'pos': 10, 'nome': 'Bento Curió', 'anos': '1860 a 1930', 'nivel': 'provado', 'passo': {'por_que': 'Batismo de Teresa.'}},
            {'pos': 11, 'nome': 'Rita Peroba', 'anos': '1864 a 1935', 'nivel': 'provado', 'passo': {'por_que': 'Batismo de Teresa.'}},
            {'pos': 14, 'nome': 'Bento Curió', 'anos': '1860 a 1930', 'nivel': 'provavel', 'passo': {'por_que': 'Casamento de Inês.'}},
            {'pos': 15, 'nome': 'Rita Peroba', 'anos': '1864 a 1935', 'nivel': 'provavel', 'passo': {'por_que': 'Casamento de Inês.'}},
            {'pos': 20, 'nome': 'Simão Curió', 'anos': '1830 a 1898', 'nivel': 'provado'},
            {'pos': 28, 'nome': 'Simão Curió', 'anos': '1830 a 1898', 'nivel': 'familia'},
        ]})
        _, d, avisos, _ = self.monta()
        por_pos = {p['pos']: p for p in d['pessoas']}
        self.assertNotIn('mesmo_que', por_pos[10])
        self.assertNotIn('mesmo_que', por_pos[11])
        self.assertEqual(por_pos[14]['mesmo_que'], 10)
        self.assertEqual(por_pos[15]['mesmo_que'], 11)
        self.assertEqual(por_pos[28]['mesmo_que'], 20)
        self.assertEqual(por_pos[10]['passo']['por_que'], 'Batismo de Teresa.')
        self.assertEqual(por_pos[14]['passo']['por_que'], 'Casamento de Inês.')
        self.assertFalse(any('está acima de um ponteiro mesmo_que' in a for a in avisos))

    def test_prefere_caminho_mais_forte_como_canonico(self):
        self.grava(pessoas={'pessoas': [
            {'pos': 1, 'nome': 'Clara Sabiá', 'vivo': True},
            {'pos': 2, 'nome': 'Renato Sabiá', 'anos': '1920 a 1990', 'nivel': 'certo'},
            {'pos': 3, 'nome': 'Helena Jatobá', 'anos': '1924 a 1998', 'nivel': 'certo'},
            {'pos': 4, 'nome': 'Otávio Sabiá', 'anos': '1890 a 1960', 'nivel': 'familia'},
            {'pos': 6, 'nome': 'Gaspar Jatobá', 'anos': '1892 a 1958', 'nivel': 'provado'},
            {'pos': 8, 'nome': 'Bento Curió', 'anos': '1860 a 1930', 'nivel': 'familia', 'outros_nomes': ['Bento Curió Velho']},
            {'pos': 9, 'nome': 'Rita Peroba', 'anos': '1864 a 1935', 'nivel': 'familia'},
            {'pos': 12, 'nome': 'Bento Curió', 'anos': '1860 a 1930', 'nivel': 'provado'},
            {'pos': 13, 'nome': 'Rita Peroba', 'anos': '1864 a 1935', 'nivel': 'provado'},
        ]})
        _, d, _, _ = self.monta()
        por_pos = {p['pos']: p for p in d['pessoas']}
        self.assertNotIn('mesmo_que', por_pos[12])
        self.assertEqual(por_pos[8]['mesmo_que'], 12)
        self.assertIn('Bento Curió Velho', por_pos[12]['outros_nomes'])

    def test_nao_junta_homonimos_de_epocas_diferentes_nem_pessoas_distintas(self):
        self.grava(
            familia={'pessoas_distintas': [[8, 12]]},
            pessoas={'pessoas': [
                {'pos': 1, 'nome': 'Clara Sabiá', 'vivo': True},
                {'pos': 2, 'nome': 'Renato Sabiá', 'anos': '1815 a 1880', 'nivel': 'provado'},
                {'pos': 3, 'nome': 'Ana Bem-te-vi', 'anos': 'cerca de 1785 a 1855', 'nivel': 'provado'},
                {'pos': 4, 'nome': 'Otávio Sabiá', 'anos': '1780 a 1848', 'nivel': 'provado'},
                {'pos': 6, 'nome': 'Gaspar Jatobá', 'anos': '1755 a 1820', 'nivel': 'provado'},
                {'pos': 7, 'nome': 'Ana Bem-te-vi', 'anos': 'cerca de 1727 a 1798', 'nivel': 'provado'},
                {'pos': 8, 'nome': 'Bento Curió', 'anos': '1750 a 1815', 'nivel': 'provado'},
                {'pos': 9, 'nome': 'Rita Peroba', 'anos': '1754 a 1820', 'nivel': 'provado'},
                {'pos': 12, 'nome': 'Bento Curió', 'anos': '1750 a 1815', 'nivel': 'provado'},
                {'pos': 13, 'nome': 'Rita Peroba', 'anos': '1754 a 1820', 'nivel': 'provado'},
            ]},
        )
        _, d, _, _ = self.monta()
        por_pos = {p['pos']: p for p in d['pessoas']}
        self.assertNotIn('mesmo_que', por_pos[3])
        self.assertNotIn('mesmo_que', por_pos[7])
        self.assertNotIn('mesmo_que', por_pos[8])
        self.assertNotIn('mesmo_que', por_pos[12])

    def test_mesma_pessoa_em_familia_json_e_travas_de_seguranca(self):
        self.grava(
            familia={'mesma_pessoa': [[8, 12], [2, 4], [1, 3]]},
            pessoas={'pessoas': [
                {'pos': 1, 'nome': 'Clara Sabiá', 'vivo': True},
                {'pos': 2, 'nome': 'Renato Sabiá', 'anos': '1920 a 1990', 'nivel': 'certo'},
                {'pos': 3, 'nome': 'Helena Jatobá', 'anos': '1924 a 1998', 'nivel': 'certo'},
                {'pos': 4, 'nome': 'Otávio Sabiá', 'anos': '1890 a 1960', 'nivel': 'provado'},
                {'pos': 6, 'nome': 'Gaspar Jatobá', 'anos': '1892 a 1958', 'nivel': 'provado'},
                {'pos': 8, 'nome': 'Bento Curió', 'anos': '1860 a 1930', 'nivel': 'familia'},
                {'pos': 12, 'nome': 'Bento Curió', 'nivel': 'familia'},
            ]},
        )
        _, d, avisos, _ = self.monta()
        por_pos = {p['pos']: p for p in d['pessoas']}
        self.assertEqual(por_pos[12]['mesmo_que'], 8)
        self.assertEqual(por_pos[12]['anos'], '1860 a 1930')
        self.assertNotIn('mesmo_que', por_pos[4])
        self.assertTrue(any('mesma linha direta' in a for a in avisos))
        self.assertTrue(any('não pode incluir pessoa viva' in a for a in avisos))

    def test_casal_de_nome_igual_sem_data_nao_e_juntado(self):
        def casais(anos_ele, anos_ela):
            self.grava(pessoas={'pessoas': [
                {'pos': 1, 'nome': 'Clara Sabiá', 'vivo': True},
                {'pos': 2, 'nome': 'Renato Sabiá', 'anos': '1920 a 1990', 'nivel': 'certo'},
                {'pos': 3, 'nome': 'Helena Jatobá', 'anos': '1924 a 1998', 'nivel': 'certo'},
                {'pos': 4, 'nome': 'Otávio Sabiá', 'anos': '1890 a 1960', 'nivel': 'provado'},
                {'pos': 6, 'nome': 'Gaspar Jatobá', 'anos': '1892 a 1958', 'nivel': 'provado'},
                *({'pos': q, 'nome': n, 'anos': a, 'nivel': 'familia'} for q, n, a in (
                    (8, 'José Curió', anos_ele), (9, 'Maria Peroba', anos_ela), (12, 'José Curió', anos_ele), (13, 'Maria Peroba', anos_ela))),
            ]})
            _, d, avisos, _ = self.monta()
            return {p['pos']: p.get('mesmo_que') for p in d['pessoas']}, avisos
        m, avisos = casais('falecido', 'falecida')
        self.assertEqual([m[q] for q in (8, 9, 12, 13)], [None] * 4)
        self.assertFalse(any('juntei como a mesma pessoa' in a for a in avisos))
        m, avisos = casais('1860 a 1930', '1864 a 1935')
        self.assertEqual((m[12], m[13]), (8, 9))
        self.assertTrue(any('12 e 8' in a and 'pessoas_distintas' in a for a in avisos))

    def test_id_igual_sem_mesmo_que_protege_vivo_em_todas_as_posicoes(self):
        self.grava(pessoas={'pessoas': [
            {'pos': 1, 'nome': 'Clara Sabiá', 'vivo': True},
            {'pos': 2, 'nome': 'Pai Sabiá', 'anos': '1950 a 2010', 'nivel': 'certo'},
            {'pos': 3, 'nome': 'Mãe Sabiá', 'anos': '1952 a 2015', 'nivel': 'certo'},
            {'pos': 5, 'nome': 'Jurema Curió', 'sexo': 'F', 'id': 'FICHA-IPE', 'nivel': 'certo'},
            {'pos': 6, 'nome': 'Simão Ipê', 'anos': '1935 a 2001', 'nivel': 'certo'},
            {'pos': 12, 'nome': 'Jurema Curió', 'sexo': 'F', 'id': 'FICHA-IPE', 'nivel': 'provavel'},
        ]})
        pagina, d, _, _ = self.monta(sem_vivos=True)
        self.assertNotIn('Jurema', pagina)
        por_pos = {p['pos']: p for p in d['pessoas']}
        self.assertTrue(por_pos[5]['vivo'])
        self.assertTrue(por_pos[12]['vivo'])


if __name__ == '__main__':
    unittest.main()
