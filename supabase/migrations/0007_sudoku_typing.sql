-- 웹게임 추가: 스도쿠, 한글 타자 연습
-- 0005, 0006 을 실행한 다음, 이 파일 전체를 SQL Editor에 붙여넣고 Run (한 번만 실행)

alter table public.game_records drop constraint if exists game_records_game_check;
alter table public.game_records add constraint game_records_game_check
  check (game in ('sudoku', 'typing', 'merge', 'jump', 'tower', 'balloon', 'cards', 'reflex'));

create or replace function public.submit_game_score(p_game text, p_score integer)
returns table (best integer, is_new_best boolean)
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  old_best integer;
  higher_better boolean := p_game in ('merge', 'jump', 'tower', 'balloon', 'typing');
begin
  if me is null then
    raise exception 'login required';
  end if;
  if exists (select 1 from public.profiles where id = me and is_banned) then
    raise exception 'banned';
  end if;

  -- 사람이 낼 수 있는 범위만 받습니다.
  if p_game = 'jump' then
    if p_score < 0 or p_score > 100000 then raise exception 'invalid score'; end if;
  elsif p_game = 'merge' then
    if p_score < 0 or p_score > 1000000 then raise exception 'invalid score'; end if;
  elsif p_game = 'tower' then
    if p_score < 0 or p_score > 5000 then raise exception 'invalid score'; end if;
  elsif p_game = 'balloon' then
    if p_score < 0 or p_score > 20000 then raise exception 'invalid score'; end if;
  elsif p_game = 'sudoku' then
    -- 오늘의 스도쿠를 푼 시간(ms): 1분 ~ 24시간
    if p_score < 60000 or p_score > 86400000 then raise exception 'invalid score'; end if;
  elsif p_game = 'typing' then
    -- 타수 × 정확도
    if p_score < 0 or p_score > 1500 then raise exception 'invalid score'; end if;
  elsif p_game = 'cards' then
    if p_score < 6000 or p_score > 3600000 then raise exception 'invalid score'; end if;
  elsif p_game = 'reflex' then
    if p_score < 100 or p_score > 5000 then raise exception 'invalid score'; end if;
  else
    raise exception 'unknown game';
  end if;

  select r.score into old_best from public.game_records r
  where r.game = p_game and r.user_id = me
  for update;

  if old_best is null then
    insert into public.game_records (game, user_id, score) values (p_game, me, p_score);
    return query select p_score, true;
  elsif (higher_better and p_score > old_best) or (not higher_better and p_score < old_best) then
    update public.game_records
    set score = p_score, plays = plays + 1, updated_at = now()
    where game = p_game and user_id = me;
    return query select p_score, true;
  else
    update public.game_records set plays = plays + 1 where game = p_game and user_id = me;
    return query select old_best, false;
  end if;
end;
$$;
revoke execute on function public.submit_game_score(text, integer) from public, anon;
grant execute on function public.submit_game_score(text, integer) to authenticated;
