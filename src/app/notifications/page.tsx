import type { Metadata } from "next";
import { Bell, CheckCheck, CornerDownRight, MessageCircle, Trash } from "lucide-react";
import { redirect } from "next/navigation";
import { Avatar } from "@/components/avatar";
import { NotReady } from "@/components/not-ready";
import { Pagination } from "@/components/pagination";
import { EmptyState } from "@/components/post-list";
import { getCurrentUser } from "@/lib/auth";
import { formatListDate } from "@/lib/format";
import {
  getNotifications,
  NOTIFICATION_PAGE_SIZE,
  notificationActor,
  notificationHref,
} from "@/lib/notifications";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { deleteReadNotifications, markAllRead, openNotification } from "./actions";

export const metadata: Metadata = { title: "알림", robots: { index: false } };

// 로그인한 회원의 알림을 매번 새로 읽어 옵니다.
export const instant = false;

export default async function NotificationsPage({ searchParams }: PageProps<"/notifications">) {
  if (!isSupabaseConfigured) return <NotReady />;
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/notifications");

  const page = Math.max(1, Math.floor(Number((await searchParams).page)) || 1);
  const { items, total } = await getNotifications(user.id, page);
  const unread = items.filter((item) => !item.is_read).length;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="card flex items-center gap-3 p-4 sm:p-5">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary">
          <Bell className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-extrabold tracking-tight">알림</h1>
          <p className="text-sm text-muted-foreground">내 글과 댓글에 새 댓글이 달리면 알려 드려요.</p>
        </div>
      </div>

      {items.length > 0 && (
        <div className="flex justify-end gap-1">
          {unread > 0 && (
            <form action={markAllRead}>
              <button type="submit" className="btn btn-ghost text-sm">
                <CheckCheck className="size-4" /> 모두 읽음
              </button>
            </form>
          )}
          <form action={deleteReadNotifications}>
            <button type="submit" className="btn btn-ghost text-sm text-muted-foreground">
              <Trash className="size-4" /> 읽은 알림 지우기
            </button>
          </form>
        </div>
      )}

      {items.length === 0 ? (
        <EmptyState icon={<Bell className="size-6" />}>아직 알림이 없어요.</EmptyState>
      ) : (
        <ul className="card divide-y divide-border overflow-hidden">
          {items.map((item) => {
            const actor = notificationActor(item);
            const anonymous = item.comment?.anon_label !== null && item.comment?.anon_label !== undefined;
            return (
              <li key={item.id}>
                <form action={openNotification}>
                  <input type="hidden" name="id" value={item.id} />
                  <input type="hidden" name="href" value={notificationHref(item)} />
                  <button
                    type="submit"
                    className={`flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors hover:bg-muted/60 ${
                      item.is_read ? "" : "bg-primary-soft/40"
                    }`}
                  >
                    <Avatar name={item.actor?.nickname} size="sm" anonymous={anonymous} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm leading-snug">
                        <b>{actor}</b>님이{" "}
                        {item.kind === "reply" ? "내 댓글에 답글을 달았어요" : "내 글에 댓글을 달았어요"}
                      </span>
                      {item.comment && (
                        <span className="mt-1 line-clamp-2 block break-words text-sm text-muted-foreground">
                          {item.kind === "reply" ? (
                            <CornerDownRight className="mr-1 inline size-3.5" />
                          ) : (
                            <MessageCircle className="mr-1 inline size-3.5" />
                          )}
                          {item.comment.content}
                        </span>
                      )}
                      <span className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="truncate">{item.post?.title ?? "삭제된 글"}</span>
                        <span className="shrink-0">· {formatListDate(item.created_at)}</span>
                      </span>
                    </span>
                    {!item.is_read && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" aria-label="안 읽음" />}
                  </button>
                </form>
              </li>
            );
          })}
        </ul>
      )}

      <Pagination basePath="/notifications" page={page} totalPages={Math.ceil(total / NOTIFICATION_PAGE_SIZE)} />
    </div>
  );
}
