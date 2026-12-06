-- ImunoCrime v3 — pontuação mais rígida, precisão e rodada relâmpago
-- Execute DEPOIS do 001_ranking.sql. Apaga os resultados antigos (a escala de pontos mudou).

delete from public.ranking where true;

alter table public.ranking drop constraint if exists ranking_score_check;
alter table public.ranking add constraint ranking_score_check check (score between 0 and 8055);

alter table public.ranking add column if not exists accuracy smallint not null default 0 check (accuracy between 0 and 100);
alter table public.ranking add column if not exists blitz_done boolean not null default false;

drop index if exists ranking_order_idx;
create index if not exists ranking_order_v3_idx on public.ranking (score desc, total_time_ms asc);

drop function if exists public.submit_result(uuid, text, int, int, int, int);

-- Limites por quantidade de casos (calculados pelas regras do jogo, ver src/utils/rules.ts):
--   caso 001: 2100 · caso 002: 2340 · caso 003: 2580 · rodada relâmpago: 1035
create or replace function public.submit_result(
  p_session_id uuid,
  p_player_name text,
  p_cases_solved int,
  p_score int,
  p_total_time_ms int,
  p_hints_used int,
  p_accuracy int,
  p_blitz_done boolean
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
  if p_blitz_done and p_cases_solved < 3 then raise exception 'rodada relâmpago só depois dos três casos'; end if;

  v_max_score := case p_cases_solved when 1 then 2100 when 2 then 4440 else 7020 end
                 + case when p_blitz_done then 1035 else 0 end;
  if p_score not between 0 and v_max_score then raise exception 'pontuação fora do limite'; end if;

  -- Tempo mínimo plausível: 30 s por caso; máximo de 6 h
  v_min_time := p_cases_solved * 30000;
  if p_total_time_ms < v_min_time or p_total_time_ms > 21600000 then raise exception 'tempo implausível'; end if;
  if p_hints_used not between 0 and 99 then raise exception 'dicas inválidas'; end if;
  if p_accuracy not between 0 and 100 then raise exception 'precisão inválida'; end if;

  select * into v_existing from public.ranking where session_id = p_session_id;

  if found then
    if v_existing.updated_at > now() - interval '5 seconds' then raise exception 'aguarde alguns segundos'; end if;
    if p_cases_solved < v_existing.cases_solved then return; end if;
    if v_existing.blitz_done and not p_blitz_done then return; end if;
    update public.ranking set
      player_name = v_name,
      cases_solved = p_cases_solved,
      score = p_score,
      total_time_ms = p_total_time_ms,
      hints_used = p_hints_used,
      accuracy = p_accuracy,
      blitz_done = p_blitz_done,
      completed_at = now(),
      updated_at = now()
    where session_id = p_session_id;
  else
    if (select count(*) from public.ranking) >= 500 then raise exception 'ranking cheio'; end if;
    insert into public.ranking (session_id, player_name, cases_solved, score, total_time_ms, hints_used, accuracy, blitz_done)
    values (p_session_id, v_name, p_cases_solved, p_score, p_total_time_ms, p_hints_used, p_accuracy, p_blitz_done);
  end if;
end;
$$;

revoke all on function public.submit_result(uuid, text, int, int, int, int, int, boolean) from public;
grant execute on function public.submit_result(uuid, text, int, int, int, int, int, boolean) to anon, authenticated;
