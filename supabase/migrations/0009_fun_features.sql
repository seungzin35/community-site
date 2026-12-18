-- 출석 도장판 + 밸런스게임 투표판 + 뭉치 꾸미기 도감
-- Supabase SQL Editor에 전체를 붙여넣고 Run 을 누르면 됩니다. (한 번만 실행)
-- 0008_search_notifications.sql 을 먼저 실행해 주세요.

-- ═══════════════════ 1. 출석 도장판 ═══════════════════
create table if not exists public.attendance (
  user_id    uuid not null references public.profiles (id) on delete cascade,
  day        date not null,
  created_at timestamptz not null default now(),
  primary key (user_id, day)
);

alter table public.attendance enable row level security;
-- 자기 출석만 볼 수 있고, 찍는 건 check_in() 함수만 합니다.
revoke all on public.attendance from anon;
revoke insert, update, delete on public.attendance from authenticated;
grant select on public.attendance to authenticated;
drop policy if exists "attendance_select" on public.attendance;
create policy "attendance_select" on public.attendance for select using ((select auth.uid()) = user_id);

-- 출석 통계: 총 출석일, 지금 연속, 최고 연속
create or replace function public.attendance_stats(member uuid)
returns table (total integer, streak integer, best_streak integer, checked_today boolean)
language sql stable security definer set search_path = ''
as $$
  with days as (
    select day, day - (row_number() over (order by day))::int as grp
    from public.attendance where user_id = member
  ), runs as (
    select min(day) as first_day, max(day) as last_day, count(*)::int as len from days group by grp
  )
  select
    (select count(*)::int from days),
    coalesce((select len from runs where last_day >= public.kst_today() - 1 order by last_day desc limit 1), 0),
    coalesce((select max(len) from runs), 0),
    exists (select 1 from days where day = public.kst_today());
$$;
revoke execute on function public.attendance_stats(uuid) from public, anon, authenticated;

-- 오늘 출석 도장 찍기 (하루 한 번, 뭉치 점수 2점)
create or replace function public.check_in()
returns table (total integer, streak integer, best_streak integer, checked_today boolean, is_new boolean)
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  inserted integer;
begin
  if me is null then
    raise exception '로그인이 필요해요.';
  end if;
  if exists (select 1 from public.profiles where id = me and is_banned) then
    raise exception '활동이 정지된 계정이에요.';
  end if;
  insert into public.attendance (user_id, day) values (me, public.kst_today()) on conflict do nothing;
  get diagnostics inserted = row_count;
  if inserted > 0 then
    perform public.add_community_xp('attend', me, 2);
  end if;
  return query select s.total, s.streak, s.best_streak, s.checked_today, inserted > 0
  from public.attendance_stats(me) s;
end;
$$;
grant execute on function public.check_in() to authenticated;

create or replace function public.get_my_attendance()
returns table (total integer, streak integer, best_streak integer, checked_today boolean)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if (select auth.uid()) is null then
    return;
  end if;
  return query select * from public.attendance_stats((select auth.uid()));
end;
$$;
grant execute on function public.get_my_attendance() to authenticated;

-- ═══════════════════ 2. 밸런스게임 투표판 ═══════════════════
create table if not exists public.balance_questions (
  id         bigint generated always as identity primary key,
  option_a   text not null check (char_length(option_a) between 1 and 60),
  option_b   text not null check (char_length(option_b) between 1 and 60),
  count_a    integer not null default 0,
  count_b    integer not null default 0,
  is_active  boolean not null default true,
  created_at timestamptz not null default now()
);

-- 투표한 사람: 회원은 'u:회원번호', 비회원은 'g:브라우저마다 만든 임의 번호'
create table if not exists public.balance_votes (
  question_id bigint not null references public.balance_questions (id) on delete cascade,
  voter       text not null check (voter ~ '^[ug]:[0-9a-f-]{36}$'),
  user_id     uuid references public.profiles (id) on delete set null,
  choice      smallint not null check (choice in (1, 2)),
  created_at  timestamptz not null default now(),
  primary key (question_id, voter)
);
create index if not exists balance_votes_user_idx on public.balance_votes (user_id);

alter table public.balance_questions enable row level security;
alter table public.balance_votes enable row level security;
drop policy if exists "balance_questions_select" on public.balance_questions;
create policy "balance_questions_select" on public.balance_questions for select using (is_active or public.is_admin());
drop policy if exists "balance_questions_admin_insert" on public.balance_questions;
create policy "balance_questions_admin_insert" on public.balance_questions for insert with check (public.is_admin());
drop policy if exists "balance_questions_admin_update" on public.balance_questions;
create policy "balance_questions_admin_update" on public.balance_questions for update
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "balance_questions_admin_delete" on public.balance_questions;
create policy "balance_questions_admin_delete" on public.balance_questions for delete using (public.is_admin());
-- 투표 수는 vote_balance() 함수만 바꿀 수 있어요.
revoke insert, update, delete on public.balance_questions from anon;
grant select on public.balance_questions to anon, authenticated;
revoke all on public.balance_votes from anon, authenticated;

create or replace function public.vote_balance(target bigint, pick smallint, guest_token uuid)
returns table (count_a integer, count_b integer, my_choice smallint)
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  who text;
  inserted integer;
begin
  if pick not in (1, 2) then
    raise exception '잘못된 선택이에요.';
  end if;
  if not exists (select 1 from public.balance_questions where id = target and is_active) then
    raise exception '질문을 찾을 수 없어요.';
  end if;
  if me is not null then
    who := 'u:' || me::text;
  elsif guest_token is not null then
    who := 'g:' || guest_token::text;
  else
    raise exception '투표할 수 없어요.';
  end if;

  insert into public.balance_votes (question_id, voter, user_id, choice)
  values (target, who, me, pick)
  on conflict do nothing;
  get diagnostics inserted = row_count;
  if inserted > 0 then
    update public.balance_questions q
    set count_a = q.count_a + (pick = 1)::int, count_b = q.count_b + (pick = 2)::int
    where q.id = target;
  end if;

  return query
  select q.count_a, q.count_b, v.choice
  from public.balance_questions q
  join public.balance_votes v on v.question_id = q.id and v.voter = who
  where q.id = target;
end;
$$;
grant execute on function public.vote_balance(bigint, smallint, uuid) to anon, authenticated;

-- 처음 질문들 (관리자 화면에서 더 넣을 수 있어요)
insert into public.balance_questions (option_a, option_b)
select a, b from (values
  ('평생 라면만 먹기', '평생 라면 못 먹기'),
  ('여름에 히터 틀기', '겨울에 에어컨 틀기'),
  ('알람 5개 맞추고 일어나기', '알람 없이 운에 맡기기'),
  ('짜장면 곱빼기', '짬뽕 곱빼기'),
  ('부먹', '찍먹'),
  ('민트초코 평생 먹기', '민트초코 평생 금지'),
  ('하루 4시간 자고 성공하기', '하루 10시간 자고 평범하게 살기'),
  ('카톡 답장 1분 안에 하는 친구', '카톡 답장 하루 뒤에 하는 친구'),
  ('여행 계획 시간 단위로 짜기', '비행기표만 끊고 떠나기'),
  ('월급 200만 원에 칼퇴', '월급 400만 원에 매일 야근'),
  ('바다 앞 작은 집', '도시 한가운데 넓은 집'),
  ('과거로 1번 가기', '미래로 1번 가기'),
  ('모든 언어 다 하기', '모든 악기 다 다루기'),
  ('겨울 내내 붕어빵', '여름 내내 빙수'),
  ('치킨 다리만 10개', '치킨 날개만 10개'),
  ('연락 자주 하는 연인', '만나면 잘해 주는 연인'),
  ('새 휴대폰 매년 바꾸기', '평생 지금 휴대폰 쓰기'),
  ('주말 내내 집콕', '주말 내내 밖에서 놀기'),
  ('영화 결말 미리 알고 보기', '결말 모른 채 반만 보기'),
  ('비 오는 날 우산 없음', '맑은 날 우산 들고 다니기'),
  ('순대에 소금', '순대에 쌈장'),
  ('탕수육 소스 없이', '떡볶이 국물 없이'),
  ('아침형 인간', '저녁형 인간'),
  ('엘리베이터 없는 10층 집', '창문 없는 1층 집'),
  ('평생 반팔만 입기', '평생 긴팔만 입기'),
  ('기억력 2배', '체력 2배'),
  ('로또 1등 한 번', '평생 매달 300만 원'),
  ('좋아하는 가수 콘서트 맨 앞자리', '좋아하는 가수와 밥 한 끼'),
  ('라면에 계란 넣기', '라면에 치즈 넣기'),
  ('친구 10명과 그냥 그런 사이', '진짜 친구 1명'),
  ('고양이', '강아지'),
  ('여름', '겨울'),
  ('산', '바다'),
  ('커피 평생 금지', '단 음식 평생 금지'),
  ('하루 종일 휴대폰 없이 지내기', '하루 종일 말 안 하고 지내기'),
  ('혼밥 고수', '혼영 고수'),
  ('새벽 2시에 먹는 야식', '아침 7시에 먹는 든든한 밥'),
  ('맛없는데 사진은 예쁜 식당', '맛있는데 지저분한 식당'),
  ('투명 인간 되기', '하늘 날기'),
  ('아는 맛 떡볶이', '처음 보는 맛 떡볶이'),
  ('수영장 있는 호텔', '야경 좋은 호텔'),
  ('5분 일찍 도착하는 친구', '30분 늦지만 맛집 찾아오는 친구'),
  ('평생 김치 없이', '평생 밥 없이'),
  ('눈 오는 크리스마스에 혼자', '따뜻한 크리스마스에 친구들과'),
  ('하고 싶은 말 다 하기', '하고 싶은 말 다 참기'),
  ('매일 1시간 운동', '매일 1시간 독서'),
  ('붕어빵 머리부터', '붕어빵 꼬리부터'),
  ('귤 껍질 한 번에 까기', '귤 껍질 조각조각 까기'),
  ('양말 짝짝이로 신기', '신발 짝짝이로 신기'),
  ('연말에 송년회 1차에서 끝', '연말에 송년회 3차까지'),
  ('새해 계획 100개 세우기', '새해 계획 없이 살기'),
  ('뭉치 꼬리 만지기', '뭉치 볼 만지기'),
  ('배달 음식 30분 기다리기', '직접 가서 바로 먹기'),
  ('사진 찍히는 걸 좋아함', '사진 찍어 주는 걸 좋아함'),
  ('겨울에 아이스 아메리카노', '여름에 뜨거운 아메리카노'),
  ('수학 시험 100점', '체육 시험 100점'),
  ('100만 원 지금 받기', '1년 뒤 150만 원 받기'),
  ('혼자 떠나는 여행', '단체로 떠나는 여행'),
  ('방 청소 매일 10분', '주말에 몰아서 2시간'),
  ('평생 한 가지 음식만 맛있게', '모든 음식이 그냥 그런 맛')
) as seed(a, b)
where not exists (select 1 from public.balance_questions);

-- ═══════════════════ 3. 뭉치 꾸미기 도감 ═══════════════════
create table if not exists public.member_mascot (
  user_id    uuid primary key references public.profiles (id) on delete cascade,
  equipped   text[] not null default '{}',
  updated_at timestamptz not null default now()
);
alter table public.member_mascot enable row level security;
-- 꾸민 모습은 누구나 볼 수 있고, 바꾸는 건 save_mascot() 함수만 합니다.
drop policy if exists "member_mascot_select" on public.member_mascot;
create policy "member_mascot_select" on public.member_mascot for select using (true);
revoke insert, update, delete on public.member_mascot from anon, authenticated;
grant select on public.member_mascot to anon, authenticated;

-- 내 활동 기록과 모은 아이템
-- 조건을 바꾸면 src/lib/mascot-items.ts 의 설명도 같이 바꿔 주세요.
create or replace function public.mascot_collection(member uuid)
returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  a record;
  posts integer;
  comments integer;
  answers integer;
  game_kinds integer;
  likes integer;
  votes integer;
  unlocked text[] := array['sprout'];
begin
  select * into a from public.attendance_stats(member);
  select count(*) into posts from public.posts p
    where p.author_id = member or p.id in (select post_id from public.anonymous_owners where user_id = member and post_id is not null);
  select count(*) into comments from public.comments c
    where c.author_id = member or c.id in (select comment_id from public.anonymous_owners where user_id = member and comment_id is not null);
  select count(*) into answers from public.daily_answers where author_id = member;
  select count(distinct game) into game_kinds from public.game_records where user_id = member;
  select coalesce(sum(like_count), 0) into likes from public.posts where author_id = member;
  select count(*) into votes from public.balance_votes where user_id = member;

  if a.total >= 3 then unlocked := array_append(unlocked, 'flower'); end if;
  if comments >= 5 then unlocked := array_append(unlocked, 'bowtie'); end if;
  if posts >= 3 then unlocked := array_append(unlocked, 'scarf'); end if;
  if game_kinds >= 3 then unlocked := array_append(unlocked, 'glasses'); end if;
  if answers >= 3 then unlocked := array_append(unlocked, 'headphones'); end if;
  if a.best_streak >= 7 then unlocked := array_append(unlocked, 'ribbon'); end if;
  if votes >= 20 then unlocked := array_append(unlocked, 'partyHat'); end if;
  if comments >= 20 then unlocked := array_append(unlocked, 'sparkle'); end if;
  if a.total >= 30 then unlocked := array_append(unlocked, 'crown'); end if;
  if posts >= 20 then unlocked := array_append(unlocked, 'cape'); end if;
  if a.best_streak >= 14 then unlocked := array_append(unlocked, 'rainbow'); end if;
  if likes >= 30 then unlocked := array_append(unlocked, 'wings'); end if;
  if a.total >= 100 then unlocked := array_append(unlocked, 'gold'); end if;

  return jsonb_build_object(
    'stats', jsonb_build_object(
      'attend_total', a.total, 'streak', a.streak, 'best_streak', a.best_streak,
      'posts', posts, 'comments', comments, 'answers', answers,
      'game_kinds', game_kinds, 'likes', likes, 'votes', votes
    ),
    'unlocked', to_jsonb(unlocked),
    'equipped', coalesce((select to_jsonb(equipped) from public.member_mascot where user_id = member), '["sprout"]'::jsonb)
  );
end;
$$;
revoke execute on function public.mascot_collection(uuid) from public, anon, authenticated;

create or replace function public.get_my_mascot()
returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
begin
  if (select auth.uid()) is null then
    return null;
  end if;
  return public.mascot_collection((select auth.uid()));
end;
$$;
grant execute on function public.get_my_mascot() to authenticated;

-- 꾸미기 저장: 모은 아이템만 입힐 수 있어요.
create or replace function public.save_mascot(items text[])
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  unlocked text[];
  allowed text[];
begin
  if me is null then
    raise exception '로그인이 필요해요.';
  end if;
  select array(select jsonb_array_elements_text(public.mascot_collection(me) -> 'unlocked')) into unlocked;
  select coalesce(array_agg(distinct item), '{}') into allowed from unnest(coalesce(items, '{}')) as item where item = any (unlocked);
  insert into public.member_mascot (user_id, equipped, updated_at) values (me, allowed, now())
  on conflict (user_id) do update set equipped = excluded.equipped, updated_at = now();
end;
$$;
grant execute on function public.save_mascot(text[]) to authenticated;
