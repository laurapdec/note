-- Banco do Whistle. Cole tudo no SQL Editor do Supabase e rode. Pode rodar de novo sem perder dados.
-- Ninguém lê nem escreve nas tabelas direto: o app só chama as funções abaixo, que conferem quem está logado.

create table if not exists public.jogadores (
  id uuid primary key references auth.users (id) on delete cascade,
  codigo text not null unique default substr(replace(gen_random_uuid()::text, '-', ''), 1, 12),
  nome text not null default '' check (char_length(nome) <= 20),
  xp integer not null default 0 check (xp between 0 and 10000000),
  semana integer not null default 0,
  xp_semana integer not null default 0 check (xp_semana between 0 and 10000000),
  sequencia integer not null default 0 check (sequencia between 0 and 100000),
  ultimo_dia integer not null default 0,
  aves integer not null default 0 check (aves between 0 and 100000),
  dados jsonb,
  versao integer not null default 0,
  atualizado timestamptz not null default now()
);
create table if not exists public.amizades (
  a uuid not null references public.jogadores (id) on delete cascade,
  b uuid not null references public.jogadores (id) on delete cascade,
  primary key (a, b),
  check (a < b)
);
create index if not exists amizades_b on public.amizades (b);

alter table public.jogadores enable row level security;
alter table public.amizades enable row level security;
revoke all on public.jogadores, public.amizades from public, anon, authenticated;

-- Progresso de quem está logado (cria a ficha na primeira vez)
create or replace function public.carregar() returns table (codigo text, dados jsonb, versao integer)
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sem login'; end if;
  insert into public.jogadores (id) values (auth.uid()) on conflict (id) do nothing;
  return query select j.codigo, j.dados, j.versao from public.jogadores j where j.id = auth.uid();
end $$;

-- Salva se ninguém salvou depois da versão lida. Devolve a versão nova, ou nulo se for preciso ler de novo.
create or replace function public.salvar(
  p_versao integer, p_dados jsonb, p_nome text, p_xp integer, p_semana integer,
  p_xp_semana integer, p_sequencia integer, p_ultimo_dia integer, p_aves integer
) returns integer
language plpgsql security definer set search_path = '' as $$
declare nova integer;
begin
  if auth.uid() is null then raise exception 'sem login'; end if;
  if octet_length(p_dados::text) > 200000 then raise exception 'progresso grande demais'; end if;
  update public.jogadores j set
    dados = p_dados, nome = btrim(p_nome), xp = p_xp, semana = p_semana, xp_semana = p_xp_semana,
    sequencia = p_sequencia, ultimo_dia = p_ultimo_dia, aves = p_aves, versao = j.versao + 1, atualizado = now()
  where j.id = auth.uid() and j.versao = p_versao
  returning j.versao into nova;
  return nova;
end $$;

-- Eu e meus amigos. A sequência some depois de 3 dias sem jogar, o máximo que o gelo cobre.
create or replace function public.ranking(p_semana integer, p_hoje integer)
returns table (id uuid, nome text, xp integer, xp_semana integer, sequencia integer, aves integer, eu boolean)
language sql stable security definer set search_path = '' as $$
  select j.id, j.nome, j.xp, case when j.semana = p_semana then j.xp_semana else 0 end,
    case when j.ultimo_dia >= p_hoje - 3 then j.sequencia else 0 end, j.aves, j.id = auth.uid()
  from public.jogadores j
  where j.id = auth.uid() or exists (
    select 1 from public.amizades m
    where (m.a = auth.uid() and m.b = j.id) or (m.b = auth.uid() and m.a = j.id))
  order by 4 desc, 3 desc, 2
$$;

-- Pássaro desenhado e acessórios de cada um no ranking
create or replace function public.visuais() returns table (id uuid, visual jsonb)
language sql stable security definer set search_path = '' as $$
  select j.id, case when octet_length((j.dados -> 'visual')::text) <= 500 then j.dados -> 'visual' end
  from public.jogadores j
  where j.id = auth.uid() or exists (
    select 1 from public.amizades m
    where (m.a = auth.uid() and m.b = j.id) or (m.b = auth.uid() and m.a = j.id))
$$;

create or replace function public.ver_convite(p_codigo text) returns table (nome text, sou_eu boolean, ja_amigo boolean)
language sql stable security definer set search_path = '' as $$
  select j.nome, j.id = auth.uid(), exists (
    select 1 from public.amizades m where m.a = least(j.id, auth.uid()) and m.b = greatest(j.id, auth.uid()))
  from public.jogadores j where auth.uid() is not null and j.codigo = p_codigo
$$;

-- Quem mandou o link já concordou: aceitar deixa os dois amigos.
create or replace function public.aceitar_convite(p_codigo text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare outro uuid;
begin
  if auth.uid() is null then raise exception 'sem login'; end if;
  select j.id into outro from public.jogadores j where j.codigo = p_codigo;
  if outro is null or outro = auth.uid() then return false; end if;
  insert into public.jogadores (id) values (auth.uid()) on conflict (id) do nothing;
  insert into public.amizades (a, b) values (least(outro, auth.uid()), greatest(outro, auth.uid())) on conflict do nothing;
  return true;
end $$;

create or replace function public.remover_amigo(p_id uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.amizades m where m.a = least(p_id, auth.uid()) and m.b = greatest(p_id, auth.uid())
$$;

-- Apaga a conta, o progresso e as amizades de quem está logado
create or replace function public.apagar_conta() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sem login'; end if;
  delete from auth.users u where u.id = auth.uid();
end $$;

revoke execute on function
  public.carregar(), public.salvar(integer, jsonb, text, integer, integer, integer, integer, integer, integer),
  public.ranking(integer, integer), public.ver_convite(text), public.aceitar_convite(text),
  public.remover_amigo(uuid), public.apagar_conta(), public.visuais()
from public, anon;
grant execute on function
  public.carregar(), public.salvar(integer, jsonb, text, integer, integer, integer, integer, integer, integer),
  public.ranking(integer, integer), public.ver_convite(text), public.aceitar_convite(text),
  public.remover_amigo(uuid), public.apagar_conta(), public.visuais()
to authenticated;
