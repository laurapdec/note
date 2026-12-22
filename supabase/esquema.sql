-- Banco do Note. Cole tudo no SQL Editor do projeto do Supabase (o mesmo do Whistle) e rode. Pode rodar de novo sem perder dados.
-- Tudo aqui começa com note_ e não mexe em nada do Whistle. Só o login (auth.users) é comum aos dois.
-- Ninguém lê nem escreve nas tabelas direto: o app só chama as funções abaixo, que conferem quem está logado.

create table if not exists public.note_jogadores (
  id uuid primary key references auth.users (id) on delete cascade,
  codigo text not null unique default substr(replace(gen_random_uuid()::text, '-', ''), 1, 12),
  nome text not null default '' check (char_length(nome) <= 20),
  xp integer not null default 0 check (xp between 0 and 10000000),
  semana integer not null default 0,
  xp_semana integer not null default 0 check (xp_semana between 0 and 10000000),
  sequencia integer not null default 0 check (sequencia between 0 and 100000),
  ultimo_dia integer not null default 0,
  sabidos integer not null default 0 check (sabidos between 0 and 100000),
  visual text not null default '' check (char_length(visual) <= 80),
  dados jsonb,
  versao integer not null default 0,
  atualizado timestamptz not null default now()
);
create table if not exists public.note_amizades (
  a uuid not null references public.note_jogadores (id) on delete cascade,
  b uuid not null references public.note_jogadores (id) on delete cascade,
  primary key (a, b),
  check (a < b)
);
create index if not exists note_amizades_b on public.note_amizades (b);

alter table public.note_jogadores enable row level security;
alter table public.note_amizades enable row level security;
revoke all on public.note_jogadores, public.note_amizades from public, anon, authenticated;

-- Progresso de quem está logado (cria a ficha na primeira vez)
create or replace function public.note_carregar() returns table (codigo text, dados jsonb, versao integer)
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sem login'; end if;
  insert into public.note_jogadores (id) values (auth.uid()) on conflict (id) do nothing;
  return query select j.codigo, j.dados, j.versao from public.note_jogadores j where j.id = auth.uid();
end $$;

-- Salva se ninguém salvou depois da versão lida. Devolve a versão nova, ou nulo se for preciso ler de novo.
create or replace function public.note_salvar(
  p_versao integer, p_dados jsonb, p_nome text, p_xp integer, p_semana integer,
  p_xp_semana integer, p_sequencia integer, p_ultimo_dia integer, p_sabidos integer, p_visual text
) returns integer
language plpgsql security definer set search_path = '' as $$
declare nova integer;
begin
  if auth.uid() is null then raise exception 'sem login'; end if;
  if octet_length(p_dados::text) > 200000 then raise exception 'progresso grande demais'; end if;
  update public.note_jogadores j set
    dados = p_dados, nome = btrim(p_nome), xp = p_xp, semana = p_semana, xp_semana = p_xp_semana, sequencia = p_sequencia,
    ultimo_dia = p_ultimo_dia, sabidos = p_sabidos, visual = p_visual, versao = j.versao + 1, atualizado = now()
  where j.id = auth.uid() and j.versao = p_versao
  returning j.versao into nova;
  return nova;
end $$;

-- Eu e minha banda. A sequência some depois de 3 dias sem jogar, o máximo que o gelo cobre.
create or replace function public.note_banda(p_semana integer, p_hoje integer)
returns table (id uuid, nome text, xp integer, xp_semana integer, sequencia integer, sabidos integer, visual text, eu boolean)
language sql stable security definer set search_path = '' as $$
  select j.id, j.nome, j.xp, case when j.semana = p_semana then j.xp_semana else 0 end,
    case when j.ultimo_dia >= p_hoje - 3 then j.sequencia else 0 end, j.sabidos, j.visual, j.id = auth.uid()
  from public.note_jogadores j
  where j.id = auth.uid() or exists (
    select 1 from public.note_amizades m
    where (m.a = auth.uid() and m.b = j.id) or (m.b = auth.uid() and m.a = j.id))
  order by 4 desc, 3 desc, 2
$$;

-- Placares dos minigames, para os rankings da bateria e da tablatura. Vêm do progresso salvo; o app confere os valores.
create or replace function public.note_placares(p_semana integer)
returns table (id uuid, bateria jsonb, tabs integer)
language sql stable security definer set search_path = '' as $$
  select j.id,
    case when jsonb_typeof(j.dados -> 'bateria') = 'object' then j.dados -> 'bateria' else '{}'::jsonb end,
    case when jsonb_typeof(j.dados -> 'tabs' -> 'semana') = 'number' and jsonb_typeof(j.dados -> 'tabs' -> 'notas') = 'number'
      and (j.dados -> 'tabs' ->> 'semana')::numeric = p_semana
      then least(greatest((j.dados -> 'tabs' ->> 'notas')::numeric, 0), 10000000)::integer else 0 end
  from public.note_jogadores j
  where j.id = auth.uid() or exists (
    select 1 from public.note_amizades m
    where (m.a = auth.uid() and m.b = j.id) or (m.b = auth.uid() and m.a = j.id))
$$;

create or replace function public.note_ver_convite(p_codigo text) returns table (nome text, visual text, sou_eu boolean, ja_amigo boolean)
language sql stable security definer set search_path = '' as $$
  select j.nome, j.visual, j.id = auth.uid(), exists (
    select 1 from public.note_amizades m where m.a = least(j.id, auth.uid()) and m.b = greatest(j.id, auth.uid()))
  from public.note_jogadores j where auth.uid() is not null and j.codigo = p_codigo
$$;

-- Quem mandou o link já concordou: aceitar coloca os dois na banda um do outro.
create or replace function public.note_aceitar_convite(p_codigo text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare outro uuid;
begin
  if auth.uid() is null then raise exception 'sem login'; end if;
  select j.id into outro from public.note_jogadores j where j.codigo = p_codigo;
  if outro is null or outro = auth.uid() then return false; end if;
  insert into public.note_jogadores (id) values (auth.uid()) on conflict (id) do nothing;
  insert into public.note_amizades (a, b) values (least(outro, auth.uid()), greatest(outro, auth.uid())) on conflict do nothing;
  return true;
end $$;

create or replace function public.note_remover_amigo(p_id uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.note_amizades m where m.a = least(p_id, auth.uid()) and m.b = greatest(p_id, auth.uid())
$$;

-- Apaga só o que é do Note: o login e o progresso do Whistle continuam.
create or replace function public.note_apagar() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sem login'; end if;
  delete from public.note_jogadores j where j.id = auth.uid();
end $$;

revoke execute on function
  public.note_carregar(), public.note_salvar(integer, jsonb, text, integer, integer, integer, integer, integer, integer, text),
  public.note_banda(integer, integer), public.note_placares(integer), public.note_ver_convite(text), public.note_aceitar_convite(text),
  public.note_remover_amigo(uuid), public.note_apagar()
from public, anon;
grant execute on function
  public.note_carregar(), public.note_salvar(integer, jsonb, text, integer, integer, integer, integer, integer, integer, text),
  public.note_banda(integer, integer), public.note_placares(integer), public.note_ver_convite(text), public.note_aceitar_convite(text),
  public.note_remover_amigo(uuid), public.note_apagar()
to authenticated;
