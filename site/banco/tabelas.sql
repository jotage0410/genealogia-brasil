-- As tabelas e as funções do site das famílias. Rode uma vez, inteiro, no SQL Editor do Supabase. Depois, rode acesso.sql.
-- Tudo mora no schema genealogia, separado do resto do banco. Ninguém lê as tabelas direto: a entrada e a saída são pelas funções web_.
-- Toda função web_ recebe a sessão e confere, aqui dentro, se aquela pessoa pode mexer naquela família.
-- As contas são próprias. O login do Supabase não é usado, para o site poder dividir o projeto com outros sistemas.

begin;

create schema genealogia;
comment on schema genealogia is 'Árvores de família. Tem dado de gente viva. Não expor na API.';
revoke all on schema genealogia from public, anon, authenticated;

create table genealogia.arvores (
  id            bigint generated always as identity primary key,
  slug          text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  familia       jsonb not null default '{}' check (jsonb_typeof(familia) = 'object'),
  titulo        text generated always as (familia ->> 'titulo') stored,
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
comment on column genealogia.arvores.familia is 'O familia.json inteiro.';

-- Em cada tabela, "ficha" é o item do JSON, inteiro. As outras colunas saem dela, para consultar sem repetir dado.
create table genealogia.pessoas (
  arvore_id bigint  not null references genealogia.arvores on delete cascade,
  ordem     integer not null,
  ficha     jsonb   not null check (jsonb_typeof(ficha) = 'object'),
  pos       bigint  generated always as ((ficha ->> 'pos')::bigint) stored not null check (pos > 0),
  nome      text    generated always as (ficha ->> 'nome') stored not null,
  vivo      boolean generated always as ((ficha ->> 'vivo')::boolean) stored,
  nivel     text    generated always as (ficha ->> 'nivel') stored,
  primary key (arvore_id, ordem),
  unique (arvore_id, pos)
);
comment on column genealogia.pessoas.pos is 'Posição na árvore: 1 é a raiz, o pai é pos*2 e a mãe é pos*2+1.';

create table genealogia.documentos (
  arvore_id bigint  not null references genealogia.arvores on delete cascade,
  ordem     integer not null,
  ficha     jsonb   not null check (jsonb_typeof(ficha) = 'object'),
  slug      text    generated always as (ficha ->> 'slug') stored not null,
  titulo    text    generated always as (ficha ->> 'titulo') stored,
  tipo      text    generated always as (ficha ->> 'tipo') stored,
  lugar     text    generated always as (ficha ->> 'lugar') stored,
  primary key (arvore_id, ordem),
  unique (arvore_id, slug)
);

create table genealogia.lugares (
  arvore_id bigint  not null references genealogia.arvores on delete cascade,
  ordem     integer not null,
  ficha     jsonb   not null check (jsonb_typeof(ficha) = 'object'),
  slug      text    generated always as (ficha ->> 'slug') stored not null,
  nome      text    generated always as (ficha ->> 'nome') stored,
  primary key (arvore_id, ordem),
  unique (arvore_id, slug)
);

create table genealogia.historias (
  arvore_id bigint  not null references genealogia.arvores on delete cascade,
  ordem     integer not null,
  ficha     jsonb   not null check (jsonb_typeof(ficha) = 'object'),
  slug      text    generated always as (ficha ->> 'slug') stored not null,
  titulo    text    generated always as (ficha ->> 'titulo') stored,
  primary key (arvore_id, ordem),
  unique (arvore_id, slug)
);

create table genealogia.usuarios (
  id        bigint generated always as identity primary key,
  nome      text not null check (length(btrim(nome)) between 1 and 120),
  email     text not null unique check (email = lower(btrim(email)) and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' and length(email) <= 200),
  sal       text not null,
  senha     text not null,
  dono      boolean not null default false,
  criado_em timestamptz not null default now()
);
comment on column genealogia.usuarios.senha is 'SHA-256 da prova que o site deriva da senha com scrypt. A senha nunca chega ao banco.';
comment on column genealogia.usuarios.dono is 'Vê todas as famílias, cria famílias e convida.';

create table genealogia.sessoes (
  hash       text primary key,
  usuario_id bigint not null references genealogia.usuarios on delete cascade,
  expira_em  timestamptz not null default now() + interval '30 days'
);
create index on genealogia.sessoes (usuario_id);

create table genealogia.membros (
  arvore_id  bigint not null references genealogia.arvores on delete cascade,
  usuario_id bigint not null references genealogia.usuarios on delete cascade,
  desde      timestamptz not null default now(),
  primary key (arvore_id, usuario_id)
);
create index on genealogia.membros (usuario_id);

create table genealogia.convites (
  hash       text primary key,
  tipo       text not null check (tipo in ('dono', 'familia', 'senha', 'nova')), -- nova: a pessoa cadastra a própria família
  arvore_id  bigint references genealogia.arvores on delete cascade,
  usuario_id bigint references genealogia.usuarios on delete cascade,
  expira_em  timestamptz not null default now() + interval '7 days',
  usado_em   timestamptz,
  check ((tipo = 'familia') = (arvore_id is not null) and (tipo = 'senha') = (usuario_id is not null))
);
create index on genealogia.convites (arvore_id);
create index on genealogia.convites (usuario_id);
comment on table genealogia.convites is 'Links de uso único. Só o resumo do link fica guardado.';

create table genealogia.tentativas (
  id     bigint generated always as identity primary key,
  email  text not null,
  ip     text not null,
  quando timestamptz not null default now()
);
create index on genealogia.tentativas (quando);
comment on table genealogia.tentativas is 'Entradas que falharam, para segurar quem tenta adivinhar senha.';

create table genealogia.fotos (
  id          uuid primary key default gen_random_uuid(),
  arvore_id   bigint not null references genealogia.arvores on delete cascade,
  tipo        text not null check (tipo in ('image/jpeg', 'image/png', 'image/webp')),
  dados       bytea not null check (octet_length(dados) between 1 and 3000000),
  enviado_por bigint references genealogia.usuarios on delete set null,
  criado_em   timestamptz not null default now()
);
alter table genealogia.fotos alter column dados set storage external; -- foto já vem comprimida
create index on genealogia.fotos (arvore_id);
create index on genealogia.fotos (enviado_por);

create table genealogia.mudancas (
  id         bigint generated always as identity primary key,
  arvore_id  bigint not null references genealogia.arvores on delete cascade,
  usuario_id bigint references genealogia.usuarios on delete set null,
  parte      text not null,
  chave      text not null,
  antes      jsonb,
  acao       text not null check (acao in ('criou', 'mudou', 'apagou')),
  quando     timestamptz not null default now()
);
create index on genealogia.mudancas (arvore_id, id desc);
create index on genealogia.mudancas (usuario_id);
comment on table genealogia.mudancas is 'Quem mexeu em quê, com a ficha de antes.';

-- RLS ligada e sem política nenhuma, de propósito: pela API, ninguém lê nem escreve.
alter table genealogia.arvores    enable row level security;
alter table genealogia.pessoas    enable row level security;
alter table genealogia.documentos enable row level security;
alter table genealogia.lugares    enable row level security;
alter table genealogia.historias  enable row level security;
alter table genealogia.usuarios   enable row level security;
alter table genealogia.sessoes    enable row level security;
alter table genealogia.membros    enable row level security;
alter table genealogia.convites   enable row level security;
alter table genealogia.tentativas enable row level security;
alter table genealogia.fotos      enable row level security;
alter table genealogia.mudancas   enable row level security;

-- ---------- ajudas internas: o site não pode chamar ----------

create function genealogia.resumo(p text) returns text language sql immutable set search_path = '' as $$
  select encode(sha256(convert_to(p, 'UTF8')), 'hex')
$$;

create function genealogia.segredo() returns text language sql volatile set search_path = '' as $$
  select replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')
$$;

create function genealogia.nega(p_codigo text, p_texto text) returns void language plpgsql set search_path = '' as $$
begin raise exception using errcode = p_codigo, message = p_texto; end $$;

create function genealogia.quem(p_sessao text) returns genealogia.usuarios
language plpgsql stable set search_path = '' as $$
declare v genealogia.usuarios;
begin
  select u.* into v from genealogia.sessoes s join genealogia.usuarios u on u.id = s.usuario_id
    where s.hash = genealogia.resumo(p_sessao) and s.expira_em > now();
  if v.id is null then perform genealogia.nega('GN401', 'Entre de novo para continuar.'); end if;
  return v;
end $$;

create function genealogia.so_dono(p_sessao text) returns bigint
language plpgsql stable set search_path = '' as $$
declare v genealogia.usuarios := genealogia.quem(p_sessao);
begin
  if not v.dono then perform genealogia.nega('GN403', 'Só quem administra o site pode fazer isso.'); end if;
  return v.id;
end $$;

-- A família existe e a pessoa pode ver? A resposta é a mesma para as duas faltas, para não contar que famílias existem.
create function genealogia.pode(p_sessao text, p_slug text) returns bigint
language plpgsql stable set search_path = '' as $$
declare v genealogia.usuarios := genealogia.quem(p_sessao); v_id bigint;
begin
  select a.id into v_id from genealogia.arvores a
    where a.slug = p_slug and (v.dono or exists (select 1 from genealogia.membros m where m.arvore_id = a.id and m.usuario_id = v.id));
  if v_id is null then perform genealogia.nega('GN404', 'Não achei essa família.'); end if;
  return v_id;
end $$;

create function genealogia.abre_sessao(p_usuario bigint) returns text
language plpgsql volatile set search_path = '' as $$
declare v text := genealogia.segredo();
begin
  delete from genealogia.sessoes where expira_em < now();
  insert into genealogia.sessoes (hash, usuario_id) values (genealogia.resumo(v), p_usuario);
  return v;
end $$;

create function genealogia.novo_convite(p_tipo text, p_arvore bigint, p_usuario bigint) returns text
language plpgsql volatile set search_path = '' as $$
declare v text := genealogia.segredo();
begin
  insert into genealogia.convites (hash, tipo, arvore_id, usuario_id) values (genealogia.resumo(v), p_tipo, p_arvore, p_usuario);
  return v;
end $$;

-- Gasta o convite. Dois ao mesmo tempo: só um consegue.
create function genealogia.gasta_convite(p_convite text) returns genealogia.convites
language plpgsql volatile set search_path = '' as $$
declare v genealogia.convites;
begin
  update genealogia.convites set usado_em = now()
    where hash = genealogia.resumo(p_convite) and usado_em is null and expira_em > now() returning * into v;
  if v.hash is null then perform genealogia.nega('GN410', 'Este link já foi usado ou venceu. Peça outro a quem mandou.'); end if;
  return v;
end $$;

-- Só para o SQL Editor do Supabase: o link que cria a conta de quem administra, ou troca a senha dela se já existe.
create function genealogia.link_do_dono() returns text
language plpgsql volatile set search_path = '' as $$
declare v_dono bigint;
begin
  select id into v_dono from genealogia.usuarios where dono order by id limit 1;
  return '/convite/' || case when v_dono is null then genealogia.novo_convite('dono', null, null)
                             else genealogia.novo_convite('senha', null, v_dono) end;
end $$;

-- ---------- entrar e sair ----------

create function genealogia.web_sal(p_email text) returns text
language sql stable security definer set search_path = '' as $$
  select sal from genealogia.usuarios where email = lower(btrim(p_email))
$$;

-- Devolve a sessão, ou nulo se não confere.
create function genealogia.web_entrar(p_email text, p_prova text, p_ip text) returns text
language plpgsql volatile security definer set search_path = '' as $$
declare v_email text := left(lower(btrim(p_email)), 200); v_id bigint; v_desde timestamptz := now() - interval '15 minutes';
begin
  perform pg_advisory_xact_lock(hashtextextended('genealogia:' || v_email, 0));
  delete from genealogia.tentativas where quando < now() - interval '1 day';
  if (select count(*) filter (where email = v_email and ip = p_ip) >= 8 or count(*) filter (where ip = p_ip) >= 40
        or count(*) filter (where email = v_email) >= 60 from genealogia.tentativas where quando > v_desde) then
    perform genealogia.nega('GN429', 'Muitas tentativas. Espere 15 minutos.');
  end if;
  select id into v_id from genealogia.usuarios where email = v_email and senha = genealogia.resumo(p_prova);
  if v_id is null then
    insert into genealogia.tentativas (email, ip) values (v_email, p_ip);
    return null;
  end if;
  delete from genealogia.tentativas where email = v_email and ip = p_ip;
  return genealogia.abre_sessao(v_id);
end $$;

create function genealogia.web_sair(p_sessao text) returns void
language sql volatile security definer set search_path = '' as $$
  delete from genealogia.sessoes where hash = genealogia.resumo(p_sessao)
$$;

create function genealogia.web_eu(p_sessao text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v genealogia.usuarios := genealogia.quem(p_sessao);
begin
  return jsonb_build_object('nome', v.nome, 'email', v.email, 'dono', v.dono, 'familias', (
    select coalesce(jsonb_agg(jsonb_build_object('slug', a.slug, 'titulo', coalesce(a.titulo, a.slug), 'quando', a.atualizado_em,
      'pessoas', (select count(*) from genealogia.pessoas p where p.arvore_id = a.id),
      'documentos', (select count(*) from genealogia.documentos d where d.arvore_id = a.id)) order by lower(coalesce(a.titulo, a.slug))), '[]')
    from genealogia.arvores a
    where v.dono or exists (select 1 from genealogia.membros m where m.arvore_id = a.id and m.usuario_id = v.id)));
end $$;

-- ---------- convites ----------

create function genealogia.web_convidar(p_sessao text, p_slug text) returns text
language plpgsql volatile security definer set search_path = '' as $$
begin
  perform genealogia.so_dono(p_sessao);
  return genealogia.novo_convite('familia', genealogia.pode(p_sessao, p_slug), null);
end $$;

create function genealogia.web_link_senha(p_sessao text, p_usuario bigint) returns text
language plpgsql volatile security definer set search_path = '' as $$
begin
  perform genealogia.so_dono(p_sessao);
  if not exists (select 1 from genealogia.usuarios where id = p_usuario and not dono) then
    perform genealogia.nega('GN404', 'Não achei essa pessoa.');
  end if;
  return genealogia.novo_convite('senha', null, p_usuario);
end $$;

create function genealogia.web_convite(p_convite text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('tipo', c.tipo, 'familia', a.titulo, 'email', u.email)
  from genealogia.convites c left join genealogia.arvores a on a.id = c.arvore_id left join genealogia.usuarios u on u.id = c.usuario_id
  where c.hash = genealogia.resumo(p_convite) and c.usado_em is null and c.expira_em > now()
$$;

-- Cria a conta, ou troca a senha se o link for de senha. Devolve a sessão.
create function genealogia.web_aceitar(p_convite text, p_nome text, p_email text, p_sal text, p_prova text) returns text
language plpgsql volatile security definer set search_path = '' as $$
declare c genealogia.convites := genealogia.gasta_convite(p_convite); v_id bigint;
begin
  if c.tipo = 'senha' then
    update genealogia.usuarios set sal = p_sal, senha = genealogia.resumo(p_prova) where id = c.usuario_id;
    delete from genealogia.sessoes where usuario_id = c.usuario_id;
    update genealogia.convites set usado_em = now() where usuario_id = c.usuario_id and usado_em is null;
    return genealogia.abre_sessao(c.usuario_id);
  end if;
  if c.tipo = 'dono' and exists (select 1 from genealogia.usuarios where dono) then
    perform genealogia.nega('GN410', 'O site já tem quem administra.');
  end if;
  insert into genealogia.usuarios (nome, email, sal, senha, dono)
    values (btrim(p_nome), lower(btrim(p_email)), p_sal, genealogia.resumo(p_prova), c.tipo = 'dono')
    on conflict (email) do nothing returning id into v_id;
  if v_id is null then perform genealogia.nega('GN409', 'Já existe conta com esse e-mail. Entre nela e abra o link do convite de novo.'); end if;
  if c.tipo = 'familia' then insert into genealogia.membros (arvore_id, usuario_id) values (c.arvore_id, v_id); end if;
  return genealogia.abre_sessao(v_id);
end $$;

-- Quem já tem conta só ganha mais uma família.
create function genealogia.web_aceitar_logado(p_sessao text, p_convite text) returns text
language plpgsql volatile security definer set search_path = '' as $$
declare v genealogia.usuarios := genealogia.quem(p_sessao); c genealogia.convites := genealogia.gasta_convite(p_convite);
begin
  if c.tipo <> 'familia' then perform genealogia.nega('GN422', 'Este link não é de convite para uma família.'); end if;
  insert into genealogia.membros (arvore_id, usuario_id) values (c.arvore_id, v.id) on conflict do nothing;
  return (select slug from genealogia.arvores where id = c.arvore_id);
end $$;

-- O convite em que a pessoa cadastra a própria família. Ela só vê a dela, como qualquer convidado.
create function genealogia.web_convidar_nova(p_sessao text) returns text
language plpgsql volatile security definer set search_path = '' as $$
begin
  perform genealogia.so_dono(p_sessao);
  return genealogia.novo_convite('nova', null, null);
end $$;

-- Interna. O fim do endereço é sorteado: um número em ordem contaria que já existe outra família com o mesmo nome.
create function genealogia.familia_de(p_usuario bigint, p_slug text, p_titulo text) returns text
language plpgsql volatile set search_path = '' as $$
declare v_id bigint; v_slug text := p_slug || '-' || left(genealogia.segredo(), 8);
begin
  if length(btrim(coalesce(p_titulo, ''))) not between 1 and 120 then perform genealogia.nega('GN422', 'Dê um nome para a família.'); end if;
  insert into genealogia.arvores (slug, familia) values (v_slug, jsonb_build_object('titulo', btrim(p_titulo))) returning id into v_id;
  insert into genealogia.membros (arvore_id, usuario_id) values (v_id, p_usuario);
  return v_slug;
end $$;

-- Cria a conta e a família juntas. Deu erro, nenhuma das duas fica e o link continua valendo.
create function genealogia.web_aceitar_nova(p_convite text, p_nome text, p_email text, p_sal text, p_prova text, p_slug text, p_titulo text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare c genealogia.convites := genealogia.gasta_convite(p_convite); v_id bigint; v_slug text;
begin
  if c.tipo <> 'nova' then perform genealogia.nega('GN422', 'Este link não é para cadastrar uma família.'); end if;
  insert into genealogia.usuarios (nome, email, sal, senha) values (btrim(p_nome), lower(btrim(p_email)), p_sal, genealogia.resumo(p_prova))
    on conflict (email) do nothing returning id into v_id;
  if v_id is null then perform genealogia.nega('GN409', 'Já existe conta com esse e-mail. Entre nela e abra o link do convite de novo.'); end if;
  v_slug := genealogia.familia_de(v_id, p_slug, p_titulo);
  return jsonb_build_object('sessao', genealogia.abre_sessao(v_id), 'slug', v_slug);
end $$;

-- Quem já tem conta cadastra a família nela.
create function genealogia.web_aceitar_nova_logado(p_sessao text, p_convite text, p_slug text, p_titulo text) returns text
language plpgsql volatile security definer set search_path = '' as $$
declare v genealogia.usuarios := genealogia.quem(p_sessao); c genealogia.convites := genealogia.gasta_convite(p_convite);
begin
  if c.tipo <> 'nova' then perform genealogia.nega('GN422', 'Este link não é para cadastrar uma família.'); end if;
  return genealogia.familia_de(v.id, p_slug, p_titulo);
end $$;

create function genealogia.web_membros(p_sessao text, p_slug text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_arvore bigint := genealogia.pode(p_sessao, p_slug);
begin
  perform genealogia.so_dono(p_sessao);
  return (select coalesce(jsonb_agg(jsonb_build_object('id', u.id, 'nome', u.nome, 'email', u.email, 'desde', m.desde) order by u.nome), '[]')
    from genealogia.membros m join genealogia.usuarios u on u.id = m.usuario_id where m.arvore_id = v_arvore and not u.dono);
end $$;

create function genealogia.web_tirar(p_sessao text, p_slug text, p_usuario bigint) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare v_arvore bigint := genealogia.pode(p_sessao, p_slug);
begin
  perform genealogia.so_dono(p_sessao);
  delete from genealogia.membros where arvore_id = v_arvore and usuario_id = p_usuario;
end $$;

-- ---------- famílias ----------

create function genealogia.web_criar_familia(p_sessao text, p_slug text, p_titulo text) returns text
language plpgsql volatile security definer set search_path = '' as $$
declare v_slug text := p_slug; n integer := 1;
begin
  perform genealogia.so_dono(p_sessao);
  if length(btrim(coalesce(p_titulo, ''))) not between 1 and 120 then perform genealogia.nega('GN422', 'Dê um nome para a família.'); end if;
  loop
    insert into genealogia.arvores (slug, familia) values (v_slug, jsonb_build_object('titulo', btrim(p_titulo))) on conflict (slug) do nothing;
    exit when found;
    n := n + 1; v_slug := p_slug || '-' || n;
  end loop;
  return v_slug;
end $$;

create function genealogia.web_apagar_familia(p_sessao text, p_slug text) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare v_arvore bigint := genealogia.pode(p_sessao, p_slug);
begin
  perform genealogia.so_dono(p_sessao);
  delete from genealogia.arvores where id = v_arvore;
end $$;

create function genealogia.web_ler(p_sessao text, p_slug text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_arvore bigint := genealogia.pode(p_sessao, p_slug);
begin
  return jsonb_build_object(
    'familia',    (select familia from genealogia.arvores where id = v_arvore),
    'pessoas',    (select coalesce(jsonb_agg(ficha order by ordem), '[]') from genealogia.pessoas    where arvore_id = v_arvore),
    'documentos', (select coalesce(jsonb_agg(ficha order by ordem), '[]') from genealogia.documentos where arvore_id = v_arvore),
    'lugares',    (select coalesce(jsonb_agg(ficha order by ordem), '[]') from genealogia.lugares    where arvore_id = v_arvore),
    'historias',  (select coalesce(jsonb_agg(ficha order by ordem), '[]') from genealogia.historias  where arvore_id = v_arvore));
end $$;

-- A ficha e a marca dela. Quem salva devolve a marca: se outra pessoa mexeu no meio, o banco recusa.
create function genealogia.web_ficha(p_sessao text, p_slug text, p_parte text, p_chave text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_arvore bigint := genealogia.pode(p_sessao, p_slug); v jsonb;
begin
  v := case p_parte
    when 'familia'    then (select familia from genealogia.arvores    where id = v_arvore)
    when 'pessoas'    then (select ficha   from genealogia.pessoas    where arvore_id = v_arvore and pos::text = p_chave)
    when 'documentos' then (select ficha   from genealogia.documentos where arvore_id = v_arvore and slug = p_chave)
    when 'lugares'    then (select ficha   from genealogia.lugares    where arvore_id = v_arvore and slug = p_chave)
    when 'historias'  then (select ficha   from genealogia.historias  where arvore_id = v_arvore and slug = p_chave) end;
  return case when v is not null then jsonb_build_object('ficha', v, 'marca', md5(v::text)) end;
end $$;

-- Cria (marca nula), muda ou apaga (ficha nula) uma ficha só. Guarda a de antes.
create function genealogia.web_gravar(p_sessao text, p_slug text, p_parte text, p_chave text, p_marca text, p_ficha jsonb) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare v_arvore bigint := genealogia.pode(p_sessao, p_slug); v_eu genealogia.usuarios := genealogia.quem(p_sessao);
  v_antes jsonb; v_campo text; v_pos bigint; v_foto text;
begin
  if p_parte is null or p_parte not in ('familia', 'pessoas', 'documentos', 'lugares', 'historias') then
    perform genealogia.nega('GN422', 'Parte desconhecida.');
  end if;
  if p_ficha is not null and (jsonb_typeof(p_ficha) <> 'object' or octet_length(p_ficha::text) > 300000) then
    perform genealogia.nega('GN422', 'O texto ficou grande demais. Divida em partes.');
  end if;
  perform 1 from genealogia.arvores where id = v_arvore for update; -- uma mudança por vez em cada família
  v_antes := case p_parte -- consulta nova, para ver o que a mudança anterior gravou
    when 'familia'    then (select familia from genealogia.arvores    where id = v_arvore)
    when 'pessoas'    then (select ficha   from genealogia.pessoas    where arvore_id = v_arvore and pos::text = p_chave)
    when 'documentos' then (select ficha   from genealogia.documentos where arvore_id = v_arvore and slug = p_chave)
    when 'lugares'    then (select ficha   from genealogia.lugares    where arvore_id = v_arvore and slug = p_chave)
    when 'historias'  then (select ficha   from genealogia.historias  where arvore_id = v_arvore and slug = p_chave) end;
  if (v_antes is null) <> (p_marca is null) or (v_antes is not null and md5(v_antes::text) <> p_marca) or (v_antes is null and p_ficha is null) then
    perform genealogia.nega('GN409', 'Outra pessoa mexeu nesta ficha enquanto você escrevia. Abra a ficha de novo e refaça a mudança.');
  end if;

  if p_parte = 'familia' then
    if p_ficha is null or btrim(coalesce(p_ficha ->> 'titulo', '')) = '' then perform genealogia.nega('GN422', 'Dê um nome para a família.'); end if;
    update genealogia.arvores set familia = p_ficha where id = v_arvore;
  else
    v_campo := case p_parte when 'pessoas' then 'pos' else 'slug' end;
    if p_ficha is not null and p_ficha ->> v_campo is distinct from p_chave then perform genealogia.nega('GN422', 'A ficha não é a mesma.'); end if;
    if p_ficha is not null and btrim(coalesce(p_ficha ->> (case when p_parte in ('pessoas', 'lugares') then 'nome' else 'titulo' end), '')) = '' then
      perform genealogia.nega('GN422', 'Falta o nome.');
    end if;
    if p_parte = 'pessoas' then
      v_pos := p_chave::bigint;
      if p_ficha is null and exists (select 1 from genealogia.pessoas where arvore_id = v_arvore and pos in (v_pos * 2, v_pos * 2 + 1)) then
        perform genealogia.nega('GN422', 'Esta pessoa tem pai ou mãe na árvore. Apague primeiro quem está acima dela.');
      end if;
      if p_ficha is null and (
          exists (select 1 from genealogia.documentos where arvore_id = v_arvore and ficha -> 'papeis' @> jsonb_build_array(jsonb_build_object('pos', v_pos)))
          or exists (select 1 from genealogia.historias where arvore_id = v_arvore and ficha -> 'liga' @> to_jsonb(v_pos))) then
        perform genealogia.nega('GN422', 'Esta pessoa aparece em um documento ou em uma história. Tire o nome dela de lá primeiro.');
      end if;
      if p_ficha is not null and v_pos > 1 and not exists (select 1 from genealogia.pessoas where arvore_id = v_arvore and pos = v_pos / 2) then
        perform genealogia.nega('GN422', 'Cadastre primeiro o filho ou a filha desta pessoa.');
      end if;
    end if;
    if p_ficha is null then
      execute format('delete from genealogia.%I where arvore_id = $1 and %I::text = $2', p_parte, v_campo) using v_arvore, p_chave;
    elsif v_antes is null then
      execute format('insert into genealogia.%1$I (arvore_id, ordem, ficha) select $1, coalesce(max(ordem), 0) + 1, $2 from genealogia.%1$I where arvore_id = $1', p_parte)
        using v_arvore, p_ficha;
    else
      execute format('update genealogia.%I set ficha = $3 where arvore_id = $1 and %I::text = $2', p_parte, v_campo) using v_arvore, p_chave, p_ficha;
    end if;
    -- a foto que ninguém mais usa sai junto
    v_foto := v_antes ->> 'foto';
    if p_parte = 'documentos' and v_foto is not null and v_foto is distinct from p_ficha ->> 'foto'
       and not exists (select 1 from genealogia.documentos where arvore_id = v_arvore and ficha ->> 'foto' = v_foto) then
      delete from genealogia.fotos where arvore_id = v_arvore and id::text = split_part(v_foto, '.', 1);
    end if;
  end if;

  insert into genealogia.mudancas (arvore_id, usuario_id, parte, chave, antes, acao) values (v_arvore, v_eu.id, p_parte, coalesce(p_chave, ''), v_antes,
    case when p_ficha is null then 'apagou' when v_antes is null then 'criou' else 'mudou' end);
  update genealogia.arvores set atualizado_em = now() where id = v_arvore;
end $$;

create function genealogia.web_mudancas(p_sessao text, p_slug text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_arvore bigint := genealogia.pode(p_sessao, p_slug);
begin
  return (select coalesce(jsonb_agg(x order by (x ->> 'id')::bigint desc), '[]') from (
    select jsonb_build_object('id', m.id, 'quem', coalesce(u.nome, 'Conta apagada'), 'parte', m.parte, 'chave', m.chave, 'acao', m.acao, 'quando', m.quando,
      'nome', coalesce(m.antes ->> 'nome', m.antes ->> 'titulo')) as x
    from genealogia.mudancas m left join genealogia.usuarios u on u.id = m.usuario_id where m.arvore_id = v_arvore order by m.id desc limit 30) t);
end $$;

-- ---------- fotos ----------

create function genealogia.web_foto_poe(p_sessao text, p_slug text, p_tipo text, p_dados bytea) returns uuid
language plpgsql volatile security definer set search_path = '' as $$
declare v_arvore bigint := genealogia.pode(p_sessao, p_slug); v_eu genealogia.usuarios := genealogia.quem(p_sessao); v_id uuid;
begin
  perform 1 from genealogia.arvores where id = v_arvore for update;
  -- foto enviada em ficha que ninguém salvou
  delete from genealogia.fotos f where f.arvore_id = v_arvore and f.criado_em < now() - interval '1 day'
    and not exists (select 1 from genealogia.documentos d where d.arvore_id = v_arvore and split_part(d.ficha ->> 'foto', '.', 1) = f.id::text);
  if (select coalesce(sum(octet_length(dados)), 0) + octet_length(p_dados) from genealogia.fotos where arvore_id = v_arvore) > 300000000 then
    perform genealogia.nega('GN422', 'As fotos desta família chegaram ao limite de 300 MB.');
  end if;
  insert into genealogia.fotos (arvore_id, tipo, dados, enviado_por) values (v_arvore, p_tipo, p_dados, v_eu.id) returning id into v_id;
  return v_id;
end $$;

create function genealogia.web_foto(p_sessao text, p_slug text, p_id uuid) returns table (tipo text, dados bytea)
language plpgsql stable security definer set search_path = '' as $$
declare v_arvore bigint := genealogia.pode(p_sessao, p_slug);
begin
  return query select f.tipo, f.dados from genealogia.fotos f where f.arvore_id = v_arvore and f.id = p_id;
end $$;


-- ---------- a IA que explica: chaves (só cifradas), limite de uso ----------

create table genealogia.ia_provedores (
  provedor      text primary key check (provedor in ('anthropic', 'openai', 'gemini', 'deepseek')),
  cifra         text not null,
  final4        text not null check (length(final4) = 4),
  modelo        text,
  ativo         boolean not null default false,
  atualizado_em timestamptz not null default now(),
  check (not ativo or modelo is not null)
);
create unique index on genealogia.ia_provedores (ativo) where ativo;
comment on column genealogia.ia_provedores.cifra is 'Cifrada pelo site antes de chegar aqui. O banco não tem como abrir.';

create table genealogia.ia_uso (
  id         bigint generated always as identity primary key,
  usuario_id bigint references genealogia.usuarios on delete set null,
  arvore_id  bigint references genealogia.arvores on delete set null,
  provedor   text not null,
  modelo     text not null,
  entrada    integer not null default 0,
  saida      integer not null default 0,
  quando     timestamptz not null default now()
);
create index on genealogia.ia_uso (quando);
create index on genealogia.ia_uso (usuario_id);
create index on genealogia.ia_uso (arvore_id);
comment on table genealogia.ia_uso is 'Quanto cada pessoa usou. O que foi perguntado e respondido não fica guardado.';

create table genealogia.ajustes (
  unico           boolean primary key default true check (unico),
  ia_por_dia      integer not null default 100 check (ia_por_dia between 0 and 10000),
  ia_por_pessoa   integer not null default 30 check (ia_por_pessoa between 0 and 10000)
);
insert into genealogia.ajustes default values;

alter table genealogia.ia_provedores enable row level security;
alter table genealogia.ia_uso        enable row level security;
alter table genealogia.ajustes       enable row level security;

create function genealogia.web_ia_ver(p_sessao text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform genealogia.so_dono(p_sessao);
  return jsonb_build_object(
    'provedores', (select coalesce(jsonb_object_agg(p.provedor, jsonb_build_object('final4', p.final4, 'modelo', p.modelo, 'ativo', p.ativo)), '{}') from genealogia.ia_provedores p),
    'ia_por_dia', (select ia_por_dia from genealogia.ajustes), 'ia_por_pessoa', (select ia_por_pessoa from genealogia.ajustes),
    'uso', (select coalesce(jsonb_agg(jsonb_build_object('quem', x.nome, 'vezes', x.vezes, 'entrada', x.entrada, 'saida', x.saida, 'modelo', x.modelo) order by x.vezes desc), '[]')
      from (select coalesce(u.nome, 'Conta apagada') as nome, i.modelo, count(*) as vezes, sum(i.entrada) as entrada, sum(i.saida) as saida
            from genealogia.ia_uso i left join genealogia.usuarios u on u.id = i.usuario_id where i.quando > now() - interval '30 days' group by 1, 2) x));
end $$;

create function genealogia.web_ia_guardar(p_sessao text, p_provedor text, p_cifra text, p_final4 text) returns void
language plpgsql volatile security definer set search_path = '' as $$
begin
  perform genealogia.so_dono(p_sessao);
  insert into genealogia.ia_provedores (provedor, cifra, final4) values (p_provedor, p_cifra, p_final4)
    on conflict (provedor) do update set cifra = excluded.cifra, final4 = excluded.final4, atualizado_em = now();
end $$;

create function genealogia.web_ia_apagar(p_sessao text, p_provedor text) returns void
language plpgsql volatile security definer set search_path = '' as $$
begin
  perform genealogia.so_dono(p_sessao);
  delete from genealogia.ia_provedores where provedor = p_provedor;
end $$;

-- Escolhe o modelo e passa a usar este provedor. Só um fica ativo.
create function genealogia.web_ia_usar(p_sessao text, p_provedor text, p_modelo text) returns void
language plpgsql volatile security definer set search_path = '' as $$
begin
  perform genealogia.so_dono(p_sessao);
  if not exists (select 1 from genealogia.ia_provedores where provedor = p_provedor) then
    perform genealogia.nega('GN422', 'Guarde primeiro a chave deste provedor.');
  end if;
  update genealogia.ia_provedores set ativo = false where ativo and provedor <> p_provedor;
  update genealogia.ia_provedores set ativo = true, modelo = p_modelo where provedor = p_provedor;
end $$;

create function genealogia.web_ia_limites(p_sessao text, p_dia integer, p_pessoa integer) returns void
language plpgsql volatile security definer set search_path = '' as $$
begin
  perform genealogia.so_dono(p_sessao);
  update genealogia.ajustes set ia_por_dia = p_dia, ia_por_pessoa = p_pessoa where unico;
end $$;

-- A chave cifrada de um provedor, para quem administra listar os modelos.
create function genealogia.web_ia_cifra(p_sessao text, p_provedor text) returns text
language plpgsql stable security definer set search_path = '' as $$
begin
  perform genealogia.so_dono(p_sessao);
  return (select cifra from genealogia.ia_provedores where provedor = p_provedor);
end $$;

create function genealogia.web_ia_ligada(p_sessao text) returns boolean
language plpgsql stable security definer set search_path = '' as $$
begin
  perform genealogia.quem(p_sessao);
  return exists (select 1 from genealogia.ia_provedores where ativo);
end $$;

-- Reserva uma pergunta: confere a família e o limite, conta o uso e entrega o que o site precisa para chamar o modelo.
create function genealogia.web_ia_pedir(p_sessao text, p_slug text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare v_arvore bigint := genealogia.pode(p_sessao, p_slug); v_eu genealogia.usuarios := genealogia.quem(p_sessao);
  p genealogia.ia_provedores; a genealogia.ajustes; v_id bigint;
begin
  select * into a from genealogia.ajustes for update; -- uma reserva por vez: o limite vale também para pedidos juntos
  select * into p from genealogia.ia_provedores where ativo;
  if p.provedor is null then perform genealogia.nega('GN422', 'A IA ainda não foi ligada. Quem administra o site liga em Configurações.'); end if;
  if (select count(*) from genealogia.ia_uso where quando > now() - interval '1 day') >= a.ia_por_dia
     or (select count(*) from genealogia.ia_uso where quando > now() - interval '1 day' and usuario_id = v_eu.id) >= a.ia_por_pessoa then
    perform genealogia.nega('GN429', 'O limite de perguntas de hoje acabou. Tente amanhã.');
  end if;
  insert into genealogia.ia_uso (usuario_id, arvore_id, provedor, modelo) values (v_eu.id, v_arvore, p.provedor, p.modelo) returning id into v_id;
  return jsonb_build_object('id', v_id, 'provedor', p.provedor, 'modelo', p.modelo, 'cifra', p.cifra);
end $$;

create function genealogia.web_ia_anotar(p_sessao text, p_id bigint, p_entrada integer, p_saida integer) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare v_eu genealogia.usuarios := genealogia.quem(p_sessao);
begin
  update genealogia.ia_uso set entrada = p_entrada, saida = p_saida where id = p_id and usuario_id = v_eu.id;
end $$;

-- ---------- a conta de cada um ----------

create function genealogia.web_conta(p_sessao text, p_nome text) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare v genealogia.usuarios := genealogia.quem(p_sessao);
begin
  if length(btrim(coalesce(p_nome, ''))) not between 1 and 120 then perform genealogia.nega('GN422', 'Escreva o seu nome.'); end if;
  update genealogia.usuarios set nome = btrim(p_nome) where id = v.id;
end $$;

-- Troca a senha e fecha as outras sessões. Cada erro conta como tentativa de entrar.
create function genealogia.web_trocar_senha(p_sessao text, p_prova text, p_sal text, p_prova_nova text) returns boolean
language plpgsql volatile security definer set search_path = '' as $$
declare v genealogia.usuarios := genealogia.quem(p_sessao);
begin
  perform pg_advisory_xact_lock(hashtextextended('genealogia:' || v.email, 0));
  if (select count(*) from genealogia.tentativas where email = v.email and ip = 'troca' and quando > now() - interval '15 minutes') >= 8 then
    perform genealogia.nega('GN429', 'Muitas tentativas. Espere 15 minutos.');
  end if;
  if v.senha <> genealogia.resumo(p_prova) then
    insert into genealogia.tentativas (email, ip) values (v.email, 'troca');
    return false;
  end if;
  update genealogia.usuarios set sal = p_sal, senha = genealogia.resumo(p_prova_nova) where id = v.id;
  delete from genealogia.sessoes where usuario_id = v.id and hash <> genealogia.resumo(p_sessao);
  return true;
end $$;

revoke all on all tables    in schema genealogia from public, anon, authenticated;
revoke all on all sequences in schema genealogia from public, anon, authenticated;
revoke all on all functions in schema genealogia from public, anon, authenticated;

commit;
