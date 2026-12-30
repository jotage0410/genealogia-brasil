"""O site de cadastro, num Postgres temporário: entrar, convidar, cadastrar, isolar uma família da outra e pedir à IA.

As famílias são inventadas e nenhum teste sai para a internet. Precisa do Postgres e de: pip install -r site/requirements.txt
"""
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import threading
import unittest
from pathlib import Path
from unittest import mock

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "site"))
try:
    import app as site
    import fichas
    import ia
    import psycopg
except ImportError as e:  # sem as dependências do site, o resto dos testes continua valendo
    if e.name not in ("flask", "psycopg", "cryptography"):
        raise
    site = None

ORIGEM = {"Origin": "http://localhost"}
SENHA = "uma frase de teste"
JPEG = b"\xff\xd8\xff\xe0" + b"0" * 200
DADOS = RAIZ / "exemplo" / "arvore" / "dados"


# a pasta que tem o servidor inteiro: o pacote só de cliente também traz um initdb, que não funciona sozinho
BIN = next((d for d in [*map(Path, os.environ.get("PATH", "").split(os.pathsep)), *sorted(Path("/opt/homebrew/opt").glob("postgresql*/bin")), *sorted(Path("/usr/lib/postgresql").glob("*/bin"))]
            if all((d / x).is_file() for x in ("initdb", "pg_ctl", "postgres"))), None)
TEM_POSTGRES = bool(BIN and shutil.which("psql"))



class Postgres:
    """Um Postgres só para o teste, com as tabelas e o usuário do site."""
    @classmethod
    def setUpClass(cls):
        t = tempfile.TemporaryDirectory(prefix="gen", dir="/tmp" if os.path.isdir("/tmp") else None)  # o caminho do soquete tem de ser curto
        cls.addClassCleanup(t.cleanup)
        d = f"{t.name}/d"
        quieto = {"check": True, "stdout": subprocess.DEVNULL, "stderr": subprocess.DEVNULL, "env": {**os.environ, "LC_ALL": "C"}}  # no Mac, sem o LC_ALL ele não liga
        subprocess.run([BIN / "initdb", "-D", d, "-U", "postgres", "-A", "trust", "-E", "UTF8", "--no-sync"], **quieto)
        # só pelo soquete: não ocupa porta nem aceita ninguém de fora
        subprocess.run([BIN / "pg_ctl", "-D", d, "-w", "-o", f"-c listen_addresses='' -k {t.name} -c fsync=off", "-l", f"{t.name}/log", "start"], **quieto)
        cls.addClassCleanup(subprocess.run, [BIN / "pg_ctl", "-D", d, "-m", "immediate", "stop"], **quieto)
        cls.soquete = t.name
        cls.sql("postgres", "create role anon; create role authenticated;")  # o Supabase já tem os dois
        cls.sql("postgres", (RAIZ / "site" / "banco" / "tabelas.sql").read_text("utf-8"))
        cls.link_do_dono = cls.sql("postgres", (RAIZ / "site" / "banco" / "acesso.sql").read_text("utf-8")).splitlines()[-1]

    @classmethod
    def ambiente(cls, quem):
        return {**os.environ, "PGHOST": cls.soquete, "PGUSER": quem, "PGDATABASE": "postgres", "PGPASSWORD": "x", "PGCLIENTENCODING": "UTF8"}

    @classmethod
    def sql(cls, quem, texto):
        r = subprocess.run(["psql", "-X", "-q", "-A", "-t", "-v", "ON_ERROR_STOP=1", "-f", "-"], input=texto, env=cls.ambiente(quem), capture_output=True, encoding="utf-8")
        if r.returncode:
            raise RuntimeError(r.stderr)
        return r.stdout.strip()


def sem_vazio(x):
    """null e lista vazia valem o mesmo que não ter o campo."""
    if isinstance(x, dict):
        return {k: v for k, y in x.items() if (v := sem_vazio(y)) not in (None, "", [], {})}
    return [sem_vazio(y) for y in x] if isinstance(x, list) else x


@unittest.skipUnless(site and TEM_POSTGRES, "precisa do Postgres e das dependências do site")
class Site(Postgres, unittest.TestCase):
    maxDiff = None

    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls.enterClassContext(mock.patch.dict(os.environ, {"GENEALOGIA_SITE_DATABASE_URL": f"postgresql://genealogia_site:senha-de-teste-longa@/postgres?host={cls.soquete}"}))
        cls.enterClassContext(mock.patch.object(ia, "_pede", side_effect=AssertionError("teste não sai para a internet")))
        cls.dono = cls.conta(cls.link_do_dono, "Dora Ipê", "dora@exemplo.com")
        cls.a, cls.b = cls.cria("Família Jequitibá"), cls.cria("Família Curió")
        cls.ana = cls.conta(cls.convida(cls.a), "Ana Teste", "ana@exemplo.com")
        cls.bia = cls.conta(cls.convida(cls.b), "Bia Teste", "bia@exemplo.com")
        cls.enche(cls.a)

    @classmethod
    def conta(cls, link, nome, email):
        c = site.app.test_client()
        r = c.post(link, data={"nome": nome, "email": email, "senha": SENHA}, headers=ORIGEM)
        assert r.status_code == 302, r.text
        return c

    @classmethod
    def cria(cls, titulo):
        r = cls.dono.post("/", data={"titulo": titulo}, headers=ORIGEM)
        return re.match(r"/f/([\w-]+)/", r.location)[1]

    @classmethod
    def convida(cls, slug):
        r = cls.dono.post(f"/f/{slug}/convidados", data={"acao": "convidar"}, headers=ORIGEM)
        return re.search(r"http://localhost(/convite/\w+)", r.text)[1]

    @classmethod
    def enche(cls, slug):
        """A família do exemplo inteira, pelo banco."""
        for parte in ("lugares", "pessoas", "documentos", "historias"):
            for i, x in enumerate(json.loads((DADOS / f"{parte}.json").read_text("utf-8"))[parte]):
                t = json.dumps(x, ensure_ascii=False).replace("'", "''")
                cls.sql("postgres", f"insert into genealogia.{parte} (arvore_id, ordem, ficha) select id, {i}, '{t}' from genealogia.arvores where slug = '{slug}'")

    def ficha(self, slug, parte, chave):
        r = self.sql("postgres", f"select ficha from genealogia.{parte} f join genealogia.arvores a on a.id = f.arvore_id where a.slug = '{slug}' and coalesce(ficha ->> 'slug', ficha ->> 'pos') = '{chave}'")
        return json.loads(r) if r else None

    def formulario(self, c, url):
        """Lê a tela e devolve os campos como o navegador mandaria."""
        from html.parser import HTMLParser
        dados, estado = {}, {}

        class L(HTMLParser):
            def handle_starttag(s, t, a):
                a = dict(a)
                if t == "template":
                    estado["fora"] = True
                if estado.get("fora"):
                    return
                if t == "form":
                    estado["form"] = "ficha" in (a.get("class") or "")
                if not estado.get("form"):
                    return
                if t == "input" and a.get("name") and (a.get("type") != "checkbox" or "checked" in a):
                    dados.setdefault(a["name"], []).append(a.get("value") or "")
                if t == "select":
                    estado["select"] = a["name"]
                    dados[a["name"]] = [""]
                if t == "option" and "selected" in a and estado.get("select"):
                    dados[estado["select"]] = [a["value"]]
                if t == "textarea":
                    estado["area"] = a["name"]
                    dados[a["name"]] = [""]

            def handle_endtag(s, t):
                if t == "template":
                    estado["fora"] = False
                if t in ("select", "form"):
                    estado.pop(t, None)
                if t == "textarea" and "area" in estado:
                    n = estado.pop("area")
                    dados[n][0] = dados[n][0].removeprefix("\n")

            def handle_data(s, d):
                if "area" in estado:
                    dados[estado["area"]][0] += d
        r = c.get(url)
        self.assertEqual(r.status_code, 200, r.text[:300])
        L().feed(r.text)
        return dados

    # ---------- entrar ----------

    def test_entrar(self):
        c = site.app.test_client()
        self.assertIn("/entrar", c.get(f"/f/{self.a}/pessoas").location)
        self.assertEqual(c.post("/entrar", data={"email": "ana@exemplo.com", "senha": "errada"}, headers=ORIGEM).status_code, 401)
        self.assertEqual(c.post("/entrar", data={"email": "ninguem@exemplo.com", "senha": SENHA}, headers=ORIGEM).status_code, 401)
        r = c.post("/entrar", data={"email": " ANA@exemplo.com", "senha": SENHA, "volta": "//mau.exemplo"}, headers=ORIGEM)
        self.assertEqual((r.status_code, r.location), (302, "/"))
        self.assertIn("HttpOnly", r.headers["Set-Cookie"])
        self.assertIn("SameSite=Lax", r.headers["Set-Cookie"])
        velho = c.get_cookie("genealogia").value
        c.post("/sair", headers=ORIGEM)
        c.set_cookie("genealogia", velho)
        self.assertIn("/entrar", c.get("/").location)

    def test_outra_origem_nao_grava(self):
        for h in ({}, {"Origin": "https://mau.exemplo"}, {"Origin": "null"}):
            self.assertEqual(self.dono.post("/", data={"titulo": "Família Falsa"}, headers=h).status_code, 403)

    def test_adivinhar_senha_trava(self):
        c = site.app.test_client()
        h = {**ORIGEM, "X-Real-Ip": "10.0.0.9"}
        codigos = [c.post("/entrar", data={"email": "bia@exemplo.com", "senha": f"errada {i}"}, headers=h).status_code for i in range(9)]
        self.assertEqual(codigos, [401] * 8 + [429])
        self.assertEqual(c.post("/entrar", data={"email": "bia@exemplo.com", "senha": SENHA}, headers={**ORIGEM, "X-Real-Ip": "10.0.0.8"}).status_code, 302)

    def test_convite_vale_uma_vez(self):
        link = self.convida(self.b)
        self.conta(link, "Caio Teste", "caio@exemplo.com")
        self.assertEqual(site.app.test_client().get(link).status_code, 410)
        self.assertEqual(site.app.test_client().get(self.link_do_dono).status_code, 410)

    def convida_nova(self):
        r = self.dono.post("/", data={"acao": "convidar"}, headers=ORIGEM)
        return re.search(r"http://localhost(/convite/\w+)", r.text)[1]

    def test_convite_para_a_propria_familia(self):
        dados = {"nome": "Gil Teste", "email": "gil@exemplo.com", "senha": SENHA}
        link, c = self.convida_nova(), site.app.test_client()
        # faltou o nome da família, ou o e-mail já tem conta: o link continua valendo
        for errado in (dados, {**dados, "titulo": "Família Sabiá", "email": "ana@exemplo.com"}):
            self.assertEqual(c.post(link, data=errado, headers=ORIGEM).status_code, 422)
        r = c.post(link, data={**dados, "titulo": "Família Sabiá"}, headers=ORIGEM)
        self.assertEqual(r.status_code, 302)
        s = re.fullmatch(r"/f/(familia-sabia-\w{8})/pessoas/1", r.location)[1]
        self.assertEqual(c.get(r.location).status_code, 200)
        self.assertEqual(site.app.test_client().get(link).status_code, 410)
        # cada um só vê a sua, e quem administra vê todas
        vistas = lambda quem: set(re.findall(r'href="/f/([\w-]+)/', quem.get("/").text))
        self.assertEqual(vistas(c), {s})
        for quem, slug in ((c, self.a), (c, self.b), (self.ana, s), (self.bia, s)):
            for u in ("pessoas", "arvore", "historico", "familia/ajustes", "convidados"):
                self.assertEqual(quem.get(f"/f/{slug}/{u}").status_code, 404)
        self.assertIn(s, vistas(self.dono))
        # não ganha poder de administrar
        for d in ({"acao": "convidar"}, {"titulo": "Família Tatu"}):
            self.assertEqual(c.post("/", data=d, headers=ORIGEM).status_code, 403)
        # quem já tem conta cadastra mais uma com ela, mesmo com nome repetido
        self.assertEqual(c.post(self.convida_nova(), data={"usar": "conta", "titulo": "Família Sabiá"}, headers=ORIGEM).status_code, 303)
        self.assertEqual(len(vistas(c)), 2)

    def test_link_de_familia_nao_cria_outra(self):
        t = self.convida(self.b).rsplit("/", 1)[1]
        with self.assertRaisesRegex(RuntimeError, "não é para cadastrar"):
            self.sql("genealogia_site", f"select genealogia.web_aceitar_nova('{t}', 'X', 'x@exemplo.com', 'aa', 'bb', 'x', 'X')")
        with self.assertRaisesRegex(RuntimeError, "permission denied"):
            self.sql("genealogia_site", "select genealogia.familia_de(1, 'x', 'X')")

    def test_email_repetido_nao_gasta_o_convite(self):
        link = self.convida(self.b)
        r = site.app.test_client().post(link, data={"nome": "X", "email": "ana@exemplo.com", "senha": SENHA}, headers=ORIGEM)
        self.assertEqual(r.status_code, 422)
        self.assertIn("Já existe conta", r.text)
        self.assertEqual(site.app.test_client().get(link).status_code, 200)

    def test_senha_nova_por_link_e_pela_conta(self):
        c = self.conta(self.convida(self.b), "Davi Teste", "davi@exemplo.com")
        n = re.search(r'Davi Teste.*?name="quem" value="(\d+)"', self.dono.get(f"/f/{self.b}/convidados").text, re.S)[1]
        r = self.dono.post(f"/f/{self.b}/convidados", data={"acao": "senha", "quem": n}, headers=ORIGEM)
        link = re.search(r"http://localhost(/convite/\w+)", r.text)[1]
        novo = site.app.test_client()
        self.assertEqual(novo.post(link, data={"senha": "outra frase boa"}, headers=ORIGEM).status_code, 302)
        self.assertIn("/entrar", c.get("/").location)  # as sessões antigas caem
        self.assertEqual(novo.post("/configuracoes", data={"acao": "senha", "atual": SENHA, "nova": "mais uma frase"}, headers=ORIGEM).status_code, 422)
        self.assertEqual(novo.post("/configuracoes", data={"acao": "senha", "atual": "outra frase boa", "nova": "mais uma frase"}, headers=ORIGEM).status_code, 303)
        self.assertEqual(novo.get("/").status_code, 200)
        self.assertEqual(site.app.test_client().post("/entrar", data={"email": "davi@exemplo.com", "senha": "mais uma frase"}, headers=ORIGEM).status_code, 302)

    # ---------- uma família não enxerga a outra ----------

    def test_isolamento_nas_telas(self):
        s = self.a
        for u in ("pessoas", "documentos", "lugares", "historias", "arvore", "arvore/pagina", "historico", "explicar", "convidados", "familia/ajustes", "pessoas/1", "pessoas/2",
                  "foto/00000000-0000-0000-0000-000000000000.jpg"):
            r = self.bia.get(f"/f/{s}/{u}")
            self.assertEqual(r.status_code, 404, u)
            self.assertNotIn("Jequitibá", r.text, u)
        for u in ("pessoas/1", "documentos/novo", "familia/ajustes", "foto", "explicar", "apagar", "convidados"):
            self.assertEqual(self.bia.post(f"/f/{s}/{u}", data={"nome": "X", "titulo": "X"}, headers=ORIGEM).status_code, 404, u)
        self.assertNotIn("Jequitibá", self.bia.get("/").text)
        self.assertEqual(self.bia.get(f"/f/{s}/pessoas").text, self.bia.get("/f/nao-existe/pessoas").text)

    def test_isolamento_no_banco(self):
        """Toda função que recebe família recusa quem não é dela, mesmo sem passar pelas telas."""
        sessao = self.bia.get_cookie("genealogia").value
        foto = self.ana.post(f"/f/{self.a}/foto", data=JPEG, headers=ORIGEM).json["foto"].split(".")[0]
        funcoes = self.sql("postgres", "select p.proname || '|' || pg_get_function_identity_arguments(p.oid) from pg_proc p where pronamespace = 'genealogia'::regnamespace and proname like 'web\\_%' order by 1").splitlines()
        com_familia = {f.split("|")[0]: f.split("|")[1].split(", ") for f in funcoes if "p_slug" in f and not f.startswith(("web_criar", "web_aceitar_nova"))}  # nessas, o p_slug é da família que vai nascer
        self.assertGreaterEqual(len(com_familia), 11)
        valor = {"p_sessao": sessao, "p_slug": self.a, "p_parte": "pessoas", "p_chave": "1", "p_marca": None, "p_ficha": None, "p_usuario": 1, "p_tipo": "image/jpeg", "p_dados": JPEG, "p_id": foto}
        with psycopg.connect(os.environ["GENEALOGIA_SITE_DATABASE_URL"], autocommit=True) as c:
            for f, args in com_familia.items():
                nomes = [a.split()[0] for a in args]
                with self.assertRaises(psycopg.Error, msg=f) as e:
                    c.execute(f"select * from genealogia.{f}({', '.join('%s::' + a.split(' ', 1)[1] for a in args)})", [valor[n] for n in nomes])
                self.assertIn(e.exception.sqlstate, ("GN404", "GN403"), f)
            # a foto da outra família também não sai pela família dela
            self.assertIsNone(c.execute("select * from genealogia.web_foto(%s, %s, %s::uuid)", (sessao, self.b, foto)).fetchone())
            for so_dono in ("web_criar_familia(%s, 'x', 'X')", "web_convidar_nova(%s)", "web_link_senha(%s, 1)", "web_ia_ver(%s)", "web_ia_cifra(%s, 'openai')", "web_ia_guardar(%s, 'openai', 'x', 'abcd')",
                            "web_ia_apagar(%s, 'openai')", "web_ia_usar(%s, 'openai', 'x')", "web_ia_limites(%s, 1, 1)"):
                with self.assertRaises(psycopg.Error, msg=so_dono) as e:
                    c.execute(f"select genealogia.{so_dono}", (sessao,))
                self.assertEqual(e.exception.sqlstate, "GN403", so_dono)
            # o usuário do site não lê tabela nem chama ajuda interna
            for q in ("select * from genealogia.pessoas", "select * from genealogia.usuarios", "select genealogia.link_do_dono()", "select genealogia.abre_sessao(1)",
                      "select genealogia.novo_convite('dono', null, null)"):
                with self.assertRaises(psycopg.errors.InsufficientPrivilege, msg=q):
                    c.execute(q)
        self.assertEqual(self.bia.get("/configuracoes/ia/provedores").status_code, 403)

    def test_quem_sai_perde_o_acesso_na_hora(self):
        s = self.cria("Família Sabiá")
        c = self.conta(self.convida(s), "Edu Teste", "edu@exemplo.com")
        self.assertEqual(c.get(f"/f/{s}/pessoas").status_code, 200)
        n = re.search(r'name="quem" value="(\d+)"', self.dono.get(f"/f/{s}/convidados").text)[1]
        self.dono.post(f"/f/{s}/convidados", data={"acao": "tirar", "quem": n}, headers=ORIGEM)
        self.assertEqual(c.get(f"/f/{s}/pessoas").status_code, 404)

    # ---------- cadastro ----------

    def test_salvar_sem_mexer_nao_muda_a_ficha(self):
        """Abrir e salvar qualquer ficha do exemplo devolve a mesma ficha: nada do que o formulário não mostra se perde."""
        for parte in ("pessoas", "documentos", "lugares", "historias"):
            for x in json.loads((DADOS / f"{parte}.json").read_text("utf-8"))[parte]:
                k = x.get("slug") or x["pos"]
                u = f"/f/{self.a}/{parte}/{k}"
                r = self.ana.post(u, data=self.formulario(self.ana, u), headers=ORIGEM)
                self.assertEqual(r.status_code, 303, f"{u}: {re.findall('role=.alert.>(.*?)<', r.text)}")
                with self.subTest(u):
                    self.assertEqual(sem_vazio(self.ficha(self.a, parte, k)), sem_vazio(x))

    def test_familia_do_zero(self):
        s = self.cria("Família Ipê")
        g = lambda u, **d: self.dono.post(f"/f/{s}/{u}", data=d, headers=ORIGEM)  # noqa: E731
        self.assertEqual(self.dono.get(f"/f/{s}/arvore").status_code, 200)
        self.assertEqual(g("lugares/novo", nome="Vila Inventada", regiao="Minas Gerais").status_code, 303)
        self.assertEqual(g("lugares/novo", nome="Vila Sem Lugar", regiao="Atlântida").status_code, 422)
        self.assertIn("aproximada", self.ficha(s, "lugares", "vila-inventada")["nota"])
        self.assertEqual(self.dono.get(f"/f/{s}/pessoas/2").status_code, 404)  # primeiro o filho
        self.assertEqual(g("pessoas/1", nome="Rosa Ipê", sexo="F", vivo="sim").status_code, 303)
        r = g("pessoas/2", **{"nome": "Bento <script>Ipê", "sexo": "M", "vivo": "nao", "nasc-texto": "cerca de 1890", "nasc-lugar": "vila-inventada", "morte-texto": "3/5/1960", "nivel": "familia", "por_que": "A Rosa contou",
                              "fatos-0-data": "1915", "fatos-0-texto": "Casa com Lia", "fatos-3-data": "1901", "fatos-3-texto": "Aprende a ler", "historia": "Um parágrafo.\r\n\r\nOutro."})
        self.assertEqual(r.status_code, 303, r.text)
        self.assertEqual(self.ficha(s, "pessoas", 2), {
            "pos": 2, "nome": "Bento <script>Ipê", "sexo": "M", "vivo": False, "nivel": "familia", "anos": "cerca de 1890 a 1960", "passo": {"filho_pos": 1, "por_que": "A Rosa contou"},
            "nasc": {"texto": "cerca de 1890, em Vila Inventada", "ano": 1890, "lugar": "vila-inventada"}, "morte": {"texto": "3/5/1960", "ano": 1960}, "historia": ["Um parágrafo.", "Outro."],
            "fatos": [{"data": "1901", "ano": 1901, "texto": "Aprende a ler"}, {"data": "1915", "ano": 1915, "texto": "Casa com Lia"}]})
        foto = self.dono.post(f"/f/{s}/foto", data=JPEG, headers=ORIGEM).json["foto"]
        self.assertEqual(self.dono.post(f"/f/{s}/foto", data=b"<svg onload=alert(1)>", headers=ORIGEM).status_code, 422)
        self.assertEqual(g("documentos/novo", **{"titulo": "Batismo de Bento", "data": "1890", "foto": foto, "papeis-0-pos": "2", "papeis-0-papel": "o batizado"}).status_code, 303)
        self.assertEqual(g("documentos/novo", titulo="Link ruim", link="javascript:alert(1)").status_code, 422)
        self.assertEqual(g("historias/novo", titulo="A roça", texto="Começo.\n\n# 1915 | O casamento\n\nFim.", liga="2").status_code, 303)
        self.assertEqual([b["t"] for b in self.ficha(s, "historias", "a-roca")["blocos"]], ["p", "cap", "p"])
        r = self.dono.get(f"/f/{s}/arvore/pagina")
        self.assertEqual(r.status_code, 200)
        nonce = re.search(r"'nonce-([^']+)'", r.headers["Content-Security-Policy"])[1]
        self.assertEqual(r.text.count(f'<script nonce="{nonce}">'), (site.ARVORE / "modelo.html").read_text("utf-8").count("<script>"))  # só os do modelo, nenhum a mais
        self.assertNotIn("<script>", r.text)
        self.assertNotIn("http-equiv", r.text)
        self.assertIn(f"/f/{s}/foto/{foto}", r.text)
        r = self.dono.get(f"/f/{s}/foto/{foto}")
        self.assertEqual((r.data, r.mimetype), (JPEG, "image/jpeg"))
        self.assertIn("&lt;script&gt;Ipê", self.dono.get(f"/f/{s}/pessoas").text)
        # apagar respeita quem depende
        def apaga(u):
            return g(u, acao="apagar", marca=self.formulario(self.dono, f"/f/{s}/{u}")["marca"][0])
        self.assertIn("pai ou mãe", apaga("pessoas/1").text)
        self.assertIn("documento", apaga("pessoas/2").text)
        self.assertIn("em uso", apaga("lugares/vila-inventada").text)
        self.assertEqual(apaga("documentos/batismo-de-bento").status_code, 303)
        self.assertEqual(self.dono.get(f"/f/{s}/foto/{foto}").status_code, 404)
        self.assertEqual(self.sql("postgres", "select count(*) from genealogia.fotos f join genealogia.arvores a on a.id = f.arvore_id where slug = 'familia-ipe'"), "0")
        self.assertIn("apagou", self.dono.get(f"/f/{s}/historico").text)
        g("apagar", confirma="errado")
        self.assertEqual(self.dono.get(f"/f/{s}/pessoas").status_code, 200)
        g("apagar", confirma="Família Ipê")
        self.assertEqual(self.dono.get(f"/f/{s}/pessoas").status_code, 404)

    def test_dois_ao_mesmo_tempo(self):
        u = f"/f/{self.a}/pessoas/2"
        d1, d2 = self.formulario(self.ana, u), self.formulario(self.dono, u)
        antes = self.ficha(self.a, "pessoas", 2)
        self.assertEqual(self.ana.post(u, data={**d1, "alerta": "A"}, headers=ORIGEM).status_code, 303)
        r = self.dono.post(u, data={**d2, "alerta": "texto que não pode sumir"}, headers=ORIGEM)
        self.assertEqual(r.status_code, 422)
        self.assertIn("Outra pessoa mexeu", r.text)
        self.assertIn("texto que não pode sumir", r.text)
        d3 = {**self.formulario(self.ana, u), "alerta": antes.get("alerta", "")}
        self.assertEqual(self.ana.post(u, data=d3, headers=ORIGEM).status_code, 303)
        self.assertEqual(self.ficha(self.a, "pessoas", 2), antes)
        # de verdade ao mesmo tempo: só um grava
        r, s = [], self.cria("Família Corrida")

        def poe(n):
            c = site.app.test_client()
            c.set_cookie("genealogia", self.dono.get_cookie("genealogia").value)
            r.append(c.post(f"/f/{s}/pessoas/1", data={"nome": n}, headers=ORIGEM).status_code)
        t = [threading.Thread(target=poe, args=(f"Pessoa {i}",)) for i in range(5)]
        [x.start() for x in t]
        [x.join() for x in t]
        self.assertEqual(sorted(r), [303, 422, 422, 422, 422])

    def test_erro_devolve_o_que_foi_escrito(self):
        r = self.ana.post(f"/f/{self.a}/pessoas/2", data={**self.formulario(self.ana, f"/f/{self.a}/pessoas/2"), "id": "errado", "duvidas": "dúvida nova"}, headers=ORIGEM)
        self.assertEqual(r.status_code, 422)
        self.assertIn("dúvida nova", r.text)

    # ---------- IA ----------

    def test_ia(self):
        self.assertIn("ainda não está ligada", self.ana.get(f"/f/{self.a}/explicar").text)
        chave = "sk-teste-" + "abc123" * 5
        with mock.patch.object(ia, "_pede", side_effect=ia.Erro("OpenAI não aceitou a chave.")):
            self.assertEqual(self.dono.post("/configuracoes/ia/provedores", data={"acao": "guardar", "provedor": "openai", "chave": chave}, headers=ORIGEM).status_code, 422)
        lista = {"data": [{"id": "gpt-teste"}, {"id": "gpt-teste-audio"}, {"id": "texto-embedding"}]}
        with mock.patch.object(ia, "_pede", return_value=lista):
            self.assertEqual(self.dono.post("/configuracoes/ia/provedores", data={"acao": "guardar", "provedor": "openai", "chave": chave}, headers=ORIGEM).status_code, 303)
            t = self.dono.get("/configuracoes/ia/modelos").text
            self.assertIn("gpt-teste", t)
            self.assertNotIn("audio", t)
        self.assertEqual(self.dono.post("/configuracoes/ia/modelos", data={"acao": "usar", "provedor": "openai", "modelo": "gpt-teste"}, headers=ORIGEM).status_code, 303)
        self.assertNotIn(chave, self.dono.get("/configuracoes/ia/provedores").text)
        self.assertNotIn(chave, self.sql("postgres", "select cifra from genealogia.ia_provedores"))
        self.assertEqual(ia.abre("openai", self.sql("postgres", "select cifra from genealogia.ia_provedores")), chave)

        idos = []

        def responde(provedor, chave_, caminho, corpo=None, tempo=0):
            idos.append((chave_, json.dumps(corpo, ensure_ascii=False)))
            return {"choices": [{"message": {"content": "Era lavrador.\n<img src=x onerror=1>"}}], "usage": {"prompt_tokens": 10, "completion_tokens": 5}}
        pessoas = json.loads((DADOS / "pessoas.json").read_text("utf-8"))["pessoas"]
        c = {"pessoas": pessoas, "familia": {"titulo": "x"}, **{k: json.loads((DADOS / f"{k}.json").read_text("utf-8"))[k] for k in ("documentos", "lugares", "historias")}}
        with site.app.test_request_context():
            vivos = site.vivos(c)
        self.assertTrue(vivos)
        morto = next(p["pos"] for p in pessoas if p["pos"] > 7 and p.get("morte"))
        with mock.patch.object(ia, "_pede", side_effect=responde):
            for d in ({"pessoa": morto}, {"pergunta": "De onde vieram?"}):
                r = self.ana.post(f"/f/{self.a}/explicar", data=d, headers=ORIGEM)
                self.assertEqual(r.status_code, 200, re.findall("role=.alert.>(.*?)<", r.text))
                self.assertIn("Era lavrador.", r.text)
                self.assertNotIn("<img src=x", r.text)
            self.assertEqual(len(idos), 2)
            for k, corpo in idos:
                self.assertEqual(k, chave)
                self.assertNotIn(chave, corpo)
                for n in vivos:  # nenhum nome de gente viva sai daqui
                    self.assertNotIn(n, site.monta.dobra(corpo))
            for d in ({"pessoa": 1}, {"pergunta": f"Quem é {next(iter(vivos))}?"}, {}):
                self.assertEqual(self.ana.post(f"/f/{self.a}/explicar", data=d, headers=ORIGEM).status_code, 422, d)
            self.assertEqual(len(idos), 2)
            self.dono.post("/configuracoes/ia/limite", data={"acao": "limite", "dia": 2, "pessoa": 2}, headers=ORIGEM)
            self.assertIn("limite de perguntas", self.ana.post(f"/f/{self.a}/explicar", data={"pergunta": "Mais uma"}, headers=ORIGEM).text)
            self.assertEqual(len(idos), 2)
        self.assertIn("30 tokens", self.dono.get("/configuracoes/ia/limite").text)

    def test_pasta_publicada_monta_a_arvore(self):
        """A pasta que vai à Vercel tem de montar uma árvore sozinha, sem o repositório do lado."""
        import publicar
        exemplo = publicar.RAIZ / "exemplo" / "arvore"
        with tempfile.TemporaryDirectory() as t:
            publicar.monta(t)
            r = subprocess.run([sys.executable, "-c", "import sys; sys.path.insert(0, 'site/arvore'); import monta; h = monta.monta(sys.argv[1], sys.argv[1])[0]; assert monta.__file__.startswith(sys.argv[2]) and '<style>' in h",
                                str(exemplo / "dados"), str(Path(t).resolve())], cwd=Path(t).resolve(), capture_output=True, text=True)
        self.assertEqual(r.returncode, 0, r.stderr[-600:])

    def test_nao_sei_conta_como_vivo(self):
        """Quem ficou em "Não sei" não vai para a IA. Quem foi marcado como falecido, mesmo sem data, vai."""
        s = self.cria("Família Paineira")
        def g(pos, **d):
            r = self.dono.post(f"/f/{s}/pessoas/{pos}", data=d, headers=ORIGEM)
            self.assertEqual(r.status_code, 303, r.text)
        g(1, nome="Zuleica Paineira", **{"nasc-texto": "1990"})
        g(2, nome="Waldir Paineira")
        g(3, **{"nome": "Yolanda Cedro", "vivo": "nao", "sexo": "F", "irmaos-0-nome": "Xisto Cedro", "irmaos-1-nome": "Ulisses Cedro", "irmaos-1-vivo": "nao", "pares-0-nome": "Quirino Louro",
                "historia": "Yolanda criou Zuleica Paineira."})
        c = {k: [] for k in ("documentos", "lugares", "historias")}
        c |= {"familia": {"titulo": "x"}, "pessoas": [self.ficha(s, "pessoas", i) for i in (1, 2, 3)]}
        h, _, _ = site.monta_arvore(c, sem_vivos=True)
        pacote = json.loads(re.search(r'id="dados">(.*?)</script>', h, re.S)[1])
        for dados in (ia.contexto(pacote), ia.contexto(pacote, 3)):
            for n in ("Zuleica", "Waldir", "Xisto", "Quirino"):
                self.assertNotIn(n, dados)
            self.assertIn("Yolanda", dados)
        self.assertIn("Ulisses", ia.contexto(pacote, 3))
        falecidos = [p for p in pacote["pessoas"] if not p.get("vivo")]
        self.assertEqual([p["pos"] for p in falecidos], [3])
        nomes = site.vivos(c)
        for t in ("quem é zuleica paineira?", "E o Waldir?", "Xisto teve filhos?"):
            self.assertTrue(site.cita_vivo(t, nomes, falecidos), t)
        self.assertFalse(site.cita_vivo("Quem foi Yolanda?", nomes, falecidos))


@unittest.skipUnless(site, "precisa das dependências do site")
class Pecas(unittest.TestCase):
    def test_parentesco(self):
        for pos, t in ((1, "De onde a árvore parte"), (2, "pai"), (3, "mãe"), (4, "avô por parte de pai"), (7, "avó por parte de mãe"), (11, "bisavó por parte de pai"), (16, "trisavô por parte de pai")):
            self.assertEqual(fichas.parentesco(pos), t)

    def test_cofre(self):
        with mock.patch.dict(os.environ, {"GENEALOGIA_SITE_DATABASE_URL": "postgresql://a:senha-numero-um@h/x"}, clear=True):
            c = ia.cifra("openai", "sk-abc")
            self.assertEqual(ia.abre("openai", c), "sk-abc")
            with self.assertRaises(ia.Erro):
                ia.abre("gemini", c)
        with mock.patch.dict(os.environ, {"GENEALOGIA_SITE_DATABASE_URL": "postgresql://a:senha-numero-dois@h/x"}, clear=True), self.assertRaises(ia.Erro):
            ia.abre("openai", c)

    def test_formatos_dos_provedores(self):
        respostas = {"anthropic": {"content": [{"type": "thinking", "thinking": "x"}, {"type": "text", "text": "Oi"}], "usage": {"input_tokens": 1, "output_tokens": 2}},
                     "gemini": {"candidates": [{"content": {"parts": [{"text": "x", "thought": True}, {"text": "Oi"}]}}], "usageMetadata": {"promptTokenCount": 1, "candidatesTokenCount": 2}},
                     "openai": {"choices": [{"message": {"content": "Oi"}}], "usage": {"prompt_tokens": 1, "completion_tokens": 2}}}
        respostas["deepseek"] = respostas["openai"]
        for p, r in respostas.items():
            with mock.patch.object(ia, "_pede", return_value=r):
                self.assertEqual(ia.pergunta(p, "modelo-1", "k", "m"), ("Oi", 1, 2), p)
        with self.assertRaises(ia.Erro):
            ia.pergunta("gemini", "../../x", "k", "m")


if __name__ == "__main__":
    unittest.main()
