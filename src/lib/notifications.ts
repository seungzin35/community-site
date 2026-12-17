import { commenterName } from "./posts";
import { createClient } from "./supabase/server";

export const NOTIFICATION_PAGE_SIZE = 30;

export type NotificationItem = {
  id: number;
  kind: "comment" | "reply";
  is_read: boolean;
  created_at: string;
  post_id: number;
  comment_id: number;
  actor: { nickname: string } | null;
  post: { title: string; board: { slug: string } | null } | null;
  comment: { content: string; anon_label: number | null } | null;
};

/** 알림을 보낸 사람 이름: 익명 댓글이면 '익명1'·'글쓴이'처럼 보여 줘요. */
export function notificationActor(item: NotificationItem) {
  if (item.comment && item.comment.anon_label !== null) {
    return commenterName({ anon_label: item.comment.anon_label, author: null });
  }
  return item.actor?.nickname ?? "탈퇴회원";
}

export function notificationHref(item: NotificationItem) {
  const slug = item.post?.board?.slug;
  return slug ? `/b/${slug}/${item.post_id}#c${item.comment_id}` : "/";
}

/** 읽지 않은 알림 수 (헤더 종 모양에 표시) */
export async function getUnreadCount(userId: string) {
  const supabase = await createClient();
  const { count } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("is_read", false);
  return count ?? 0;
}

export async function getNotifications(userId: string, page: number) {
  const supabase = await createClient();
  const from = (page - 1) * NOTIFICATION_PAGE_SIZE;
  const { data, count, error } = await supabase
    .from("notifications")
    .select(
      "id, kind, is_read, created_at, post_id, comment_id, actor:profiles!notifications_actor_id_fkey(nickname), post:posts(title, board:boards(slug)), comment:comments(content, anon_label)",
      { count: "exact" },
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .range(from, from + NOTIFICATION_PAGE_SIZE - 1);
  if (error) console.error("알림을 불러오지 못했습니다:", error.message);
  return { items: (data ?? []) as unknown as NotificationItem[], total: count ?? 0 };
}
