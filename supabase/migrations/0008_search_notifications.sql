-- 초성 검색 + 댓글 알림
-- Supabase SQL Editor에 전체를 붙여넣고 Run 을 누르면 됩니다. (한 번만 실행)

-- ───────────── 1. 초성 검색 ─────────────
-- 제목의 초성만 모아 둔 칸을 만듭니다. "뭉치네 최고!" → "ㅁㅊㄴㅊㄱ"
-- 한글이 아닌 글자와 띄어쓰기는 빼서, 붙여 쓰든 띄어 쓰든 찾을 수 있어요.
create or replace function public.korean_chosung(input text)
returns text
language plpgsql immutable parallel safe set search_path = ''
as $$
declare
  cho constant text[] := array['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
  result text := '';
  ch text;
  code integer;
begin
  if input is null then
    return null;
  end if;
  for i in 1 .. char_length(input) loop
    ch := substr(input, i, 1);
    code := ascii(ch);
    if code between 44032 and 55203 then        -- 가 ~ 힣
      result := result || cho[(code - 44032) / 588 + 1];
    elsif code between 12593 and 12622 then     -- ㄱ ~ ㅎ (자음만 쓴 글자)
      result := result || ch;
    end if;
  end loop;
  return result;
end;
$$;

-- 기존 글도 자동으로 채워지고, 새 글·수정한 글도 저절로 바뀝니다.
alter table public.posts
  add column if not exists title_chosung text
  generated always as (public.korean_chosung(title)) stored;

-- ───────────── 2. 댓글 알림 ─────────────
-- kind: comment = 내 글에 댓글, reply = 내 댓글에 답글
create table if not exists public.notifications (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  actor_id   uuid references public.profiles (id) on delete set null,  -- 익명 댓글이면 비워 둡니다
  kind       text not null check (kind in ('comment', 'reply')),
  post_id    bigint not null references public.posts (id) on delete cascade,
  comment_id bigint not null references public.comments (id) on delete cascade,
  is_read    boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists notifications_user_idx on public.notifications (user_id, created_at desc);
create index if not exists notifications_unread_idx on public.notifications (user_id) where not is_read;

alter table public.notifications enable row level security;
-- 알림은 본인만 보고, '읽음' 표시와 삭제만 할 수 있어요. 만드는 건 아래 함수만 합니다.
revoke all on public.notifications from anon;
revoke all on public.notifications from authenticated;
grant select, delete on public.notifications to authenticated;
grant update (is_read) on public.notifications to authenticated;

drop policy if exists "notifications_select" on public.notifications;
create policy "notifications_select" on public.notifications for select
  using ((select auth.uid()) = user_id);
drop policy if exists "notifications_update" on public.notifications;
create policy "notifications_update" on public.notifications for update
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "notifications_delete" on public.notifications;
create policy "notifications_delete" on public.notifications for delete
  using ((select auth.uid()) = user_id);

-- 새 댓글 하나에 대해 알림을 만듭니다.
--   댓글  → 글쓴이에게
--   답글  → 원래 댓글 쓴 사람에게, 그리고 글쓴이에게도 (같은 사람이면 한 번만)
-- 자기 글·댓글에 자기가 단 것은 알리지 않아요. 익명 글·댓글의 주인도 찾아서 알립니다.
create or replace function public.notify_new_comment(target_comment_id bigint, actor uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  c record;
  post_owner uuid;
  parent_owner uuid;
  is_anon boolean;
begin
  select id, post_id, parent_id, author_id into c from public.comments where id = target_comment_id;
  if c.id is null or actor is null then
    return;
  end if;
  is_anon := c.author_id is null;

  select coalesce(p.author_id, o.user_id) into post_owner
  from public.posts p
  left join public.anonymous_owners o on o.post_id = p.id
  where p.id = c.post_id;

  if c.parent_id is not null then
    select coalesce(pc.author_id, o.user_id) into parent_owner
    from public.comments pc
    left join public.anonymous_owners o on o.comment_id = pc.id
    where pc.id = c.parent_id;

    if parent_owner is not null and parent_owner <> actor then
      insert into public.notifications (user_id, actor_id, kind, post_id, comment_id)
      values (parent_owner, case when is_anon then null else actor end, 'reply', c.post_id, c.id);
    end if;
  end if;

  if post_owner is not null and post_owner <> actor and post_owner is distinct from parent_owner then
    insert into public.notifications (user_id, actor_id, kind, post_id, comment_id)
    values (post_owner, case when is_anon then null else actor end, 'comment', c.post_id, c.id);
  end if;
end;
$$;
revoke execute on function public.notify_new_comment(bigint, uuid) from public, anon, authenticated;

-- 일반 댓글: 댓글이 저장될 때
create or replace function public.notify_on_comment()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.author_id is not null then
    perform public.notify_new_comment(new.id, new.author_id);
  end if;
  return null;
end;
$$;
drop trigger if exists notify_on_comment on public.comments;
create trigger notify_on_comment after insert on public.comments
  for each row execute function public.notify_on_comment();

-- 익명 댓글: 댓글 주인 기록이 저장될 때 (그래야 쓴 사람을 알 수 있어요)
create or replace function public.notify_on_anonymous_comment()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.comment_id is not null then
    perform public.notify_new_comment(new.comment_id, new.user_id);
  end if;
  return null;
end;
$$;
drop trigger if exists notify_on_anonymous_comment on public.anonymous_owners;
create trigger notify_on_anonymous_comment after insert on public.anonymous_owners
  for each row execute function public.notify_on_anonymous_comment();
