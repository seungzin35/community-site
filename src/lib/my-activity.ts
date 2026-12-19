import { PAGE_SIZE, type PostListItem } from "./posts";
import { createClient } from "./supabase/server";

export type MyComment = {
  id: number;
  post_id: number;
  content: string;
  created_at: string;
  anon_label: number | null;
  post: { title: string; board: { slug: string; name: string } | null } | null;
};

type Supabase = Awaited<ReturnType<typeof createClient>>;

/** 익명 게시판에 내가 쓴 글·댓글 번호 (본인만 읽을 수 있는 표) */
async function getAnonymousIds(supabase: Supabase, userId: string) {
  const { data } = await supabase
    .from("anonymous_owners")
    .select("post_id, comment_id")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(500);
  const posts: number[] = [];
  const comments: number[] = [];
  for (const row of data ?? []) {
    if (row.post_id) posts.push(row.post_id);
    if (row.comment_id) comments.push(row.comment_id);
  }
  return { posts, comments };
}

/** 닉네임으로 쓴 것 + 익명으로 쓴 것을 함께 찾는 조건 */
function mineFilter(userId: string, anonymousIds: number[]) {
  return anonymousIds.length
    ? `author_id.eq.${userId},id.in.(${anonymousIds.join(",")})`
    : `author_id.eq.${userId}`;
}

export async function getMyProfile(userId: string) {
  const supabase = await createClient();
  const anonymous = await getAnonymousIds(supabase, userId);
  const [profile, posts, comments] = await Promise.all([
    supabase.from("profiles").select("created_at").eq("id", userId).single(),
    supabase.from("posts").select("id", { count: "exact", head: true }).or(mineFilter(userId, anonymous.posts)),
    supabase.from("comments").select("id", { count: "exact", head: true }).or(mineFilter(userId, anonymous.comments)),
  ]);
  return {
    joinedAt: (profile.data?.created_at as string | undefined) ?? null,
    postCount: posts.count ?? 0,
    commentCount: comments.count ?? 0,
  };
}

export async function getMyPosts(userId: string, page: number) {
  const supabase = await createClient();
  const anonymous = await getAnonymousIds(supabase, userId);
  const from = (page - 1) * PAGE_SIZE;
  const { data, count } = await supabase
    .from("posts")
    .select(
      "id, title, thumbnail_path, is_notice, is_anonymous, view_count, like_count, comment_count, created_at, author:profiles!posts_author_id_fkey(nickname), board:boards(slug, name)",
      { count: "exact" },
    )
    .or(mineFilter(userId, anonymous.posts))
    .order("created_at", { ascending: false })
    .range(from, from + PAGE_SIZE - 1);
  return {
    posts: (data ?? []) as unknown as (PostListItem & { board: { slug: string; name: string } })[],
    total: count ?? 0,
  };
}

export async function getMyComments(userId: string, page: number) {
  const supabase = await createClient();
  const anonymous = await getAnonymousIds(supabase, userId);
  const from = (page - 1) * PAGE_SIZE;
  const { data, count } = await supabase
    .from("comments")
    .select("id, post_id, content, created_at, anon_label, post:posts(title, board:boards(slug, name))", {
      count: "exact",
    })
    .or(mineFilter(userId, anonymous.comments))
    .order("created_at", { ascending: false })
    .range(from, from + PAGE_SIZE - 1);
  return { comments: (data ?? []) as unknown as MyComment[], total: count ?? 0 };
}
