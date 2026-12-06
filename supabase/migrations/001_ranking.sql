-- ImunoCrime — ranking compartilhado
-- Execute este script no SQL Editor do Supabase (ou via CLI). Ele cria:
--   • public.ranking         → tabela pública somente para leitura (RLS ativo)
--   • public.submit_result() → única forma de gravar; valida os dados no servidor
--   • public.admin_reset_ranking(pin) → reinicia o ranking (protegido por PIN)
--   • private.settings       → guarda o hash do PIN (schema não exposto pela API)

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------- tabela
create table if not exists public.ranking (
  session_id    uuid primary key,
  player_name   text        not null check (char_length(player_name) between 2 and 30),
  cases_solved  smallint    not null check (cases_solved between 1 and 3),
  score         integer     not null check (score between 0 and 3600),
  total_time_ms integer     not null check (total_time_ms between 0 and 21600000),
  hints_used    smallint    not null check (hints_used between 0 and 99),
  completed_at  timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists ranking_order_idx
  on public.ranking (cases_solved desc, total_time_ms asc, score desc, hints_used asc);

alter table public.ranking enable row level security;

-- Leitura liberada (o ranking é público na sala); nenhuma política de escrita:
-- inserções e alterações só acontecem pela função submit_result (security definer).
drop policy if exists "ranking leitura publica" on public.ranking;
create policy "ranking leitura publica" on public.ranking for select to anon, authenticated using (true);

revoke insert, update, delete on public.ranking from anon, authenticated;

-- ---------------------------------------------------------------- PIN do organizador
create schema if not exists private;
revoke all on schema private from anon, authenticated, public;

create table if not exists private.settings (
  key   text primary key,
  value text not null
);

-- IMPORTANTE: troque TROQUE_ESTE_PIN por um PIN secreto antes de executar (o banco guarda apenas o hash).
-- Não publique o PIN real no repositório.
insert into private.settings (key, value)
values ('admin_pin_hash', extensions.crypt('TROQUE_ESTE_PIN', extensions.gen_salt('bf')))
on conflict (key) do nothing;

-- ---------------------------------------------------------------- gravação validada
create or replace function public.submit_result(
  p_session_id uuid,
  p_player_name text,
  p_cases_solved int,
  p_score int,
  p_total_time_ms int,
  p_hints_used int
) returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text := btrim(regexp_replace(coalesce(p_player_name, ''), '\s+', ' ', 'g'));
  v_max_score int;
  v_min_time int;
  v_existing public.ranking%rowtype;
begin
  if p_session_id is null then raise exception 'sessão inválida'; end if;
  if char_length(v_name) < 2 or char_length(v_name) > 30 then raise exception 'nome inválido'; end if;
  if v_name ~ '[<>{}\\]' or v_name ~ '[[:cntrl:]]' then raise exception 'nome contém caracteres não permitidos'; end if;
  if p_cases_solved not between 1 and 3 then raise exception 'quantidade de casos inválida'; end if;

  -- Pontuação máxima possível por quantidade de casos (1050 + 1200 + 1350, conforme os roteiros)
  v_max_score := case p_cases_solved when 1 then 1050 when 2 then 2250 else 3600 end;
  if p_score not between 0 and v_max_score then raise exception 'pontuação fora do limite'; end if;

  -- Tempo mínimo plausível: 20 s por caso (impede tempos impossíveis); máximo de 6 h
  v_min_time := p_cases_solved * 20000;
  if p_total_time_ms < v_min_time or p_total_time_ms > 21600000 then raise exception 'tempo implausível'; end if;
  if p_hints_used not between 0 and 99 then raise exception 'dicas inválidas'; end if;

  select * into v_existing from public.ranking where session_id = p_session_id;

  if found then
    -- Limita envios repetidos (anti-abuso) e impede regredir a quantidade de casos
    if v_existing.updated_at > now() - interval '5 seconds' then raise exception 'aguarde alguns segundos'; end if;
    if p_cases_solved < v_existing.cases_solved then return; end if;
    update public.ranking set
      player_name = v_name,
      cases_solved = p_cases_solved,
      score = p_score,
      total_time_ms = p_total_time_ms,
      hints_used = p_hints_used,
      completed_at = now(),
      updated_at = now()
    where session_id = p_session_id;
  else
    if (select count(*) from public.ranking) >= 500 then raise exception 'ranking cheio'; end if;
    insert into public.ranking (session_id, player_name, cases_solved, score, total_time_ms, hints_used)
    values (p_session_id, v_name, p_cases_solved, p_score, p_total_time_ms, p_hints_used);
  end if;
end;
$$;

-- ---------------------------------------------------------------- reinício protegido
create or replace function public.admin_reset_ranking(p_pin text) returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_hash text;
  v_count int;
begin
  perform pg_sleep(0.6); -- dificulta tentativas em massa
  select value into v_hash from private.settings where key = 'admin_pin_hash';
  if v_hash is null or extensions.crypt(coalesce(p_pin, ''), v_hash) <> v_hash then
    raise exception 'PIN incorreto';
  end if;
  delete from public.ranking where true;
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

revoke all on function public.submit_result(uuid, text, int, int, int, int) from public;
revoke all on function public.admin_reset_ranking(text) from public;
grant execute on function public.submit_result(uuid, text, int, int, int, int) to anon, authenticated;
grant execute on function public.admin_reset_ranking(text) to anon, authenticated;
