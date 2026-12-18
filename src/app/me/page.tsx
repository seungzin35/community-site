import type { Metadata } from "next";
import { Bell, FileText, MessageCircle } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Avatar } from "@/components/avatar";
import { LookFigure } from "@/components/fun/look-figure";
import { MascotCloset } from "@/components/fun/mascot-closet";
import { NotReady } from "@/components/not-ready";
import { Pagination } from "@/components/pagination";
import { EmptyState, PostTable } from "@/components/post-list";
import { getCurrentUser } from "@/lib/auth";
import { formatFullDate, formatListDate } from "@/lib/format";
import { getMyMascot } from "@/lib/fun-data";
import { lookFromItems } from "@/lib/mascot-items";
import { getMyComments, getMyPosts, getMyProfile } from "@/lib/my-activity";
import { PAGE_SIZE } from "@/lib/posts";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = { title: "마이페이지", robots: { index: false } };

// 로그인한 회원의 활동을 매번 새로 읽어 옵니다.
export const instant = false;

export default async function MyPage({ searchParams }: PageProps<"/me">) {
  if (!isSupabaseConfigured) return <NotReady />;
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/me");

  const search = await searchParams;
  const tab = search.tab === "comments" ? "comments" : "posts";
  const page = Math.max(1, Math.floor(Number(search.page)) || 1);

  const [profile, mascot, list] = await Promise.all([
    getMyProfile(user.id),
    getMyMascot(),
    tab === "posts" ? getMyPosts(user.id, page) : getMyComments(user.id, page),
  ]);
  const totalPages = Math.ceil(list.total / PAGE_SIZE);

  const tabClass = (active: boolean) =>
    `flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-semibold transition-colors ${
      active ? "bg-surface text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
    }`;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <section className="card flex items-center gap-4 p-5">
        {mascot ? (
          <LookFigure look={lookFromItems(mascot.equipped)} className="size-16 shrink-0" />
        ) : (
          <Avatar name={user.nickname} size="lg" />
        )}
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-xl font-extrabold tracking-tight">{user.nickname}</h1>
          {profile.joinedAt && (
            <p className="text-sm text-muted-foreground">{formatFullDate(profile.joinedAt).slice(0, 10)} 가입</p>
          )}
          <p className="mt-1 flex gap-3 text-sm">
            <span>
              글 <b className="text-primary">{profile.postCount.toLocaleString()}</b>
            </span>
            <span>
              댓글 <b className="text-primary">{profile.commentCount.toLocaleString()}</b>
            </span>
          </p>
        </div>
        <Link href="/notifications" className="btn btn-outline shrink-0">
          <Bell className="size-4" /> 알림
        </Link>
      </section>

      {mascot && <MascotCloset collection={mascot} />}

      <nav className="flex gap-1 rounded-xl bg-muted p-1" aria-label="내 활동">
        <Link href="/me" className={tabClass(tab === "posts")} aria-current={tab === "posts" ? "page" : undefined}>
          <FileText className="size-4" /> 내 글
        </Link>
        <Link
          href="/me?tab=comments"
          className={tabClass(tab === "comments")}
          aria-current={tab === "comments" ? "page" : undefined}
        >
          <MessageCircle className="size-4" /> 내 댓글
        </Link>
      </nav>

      {"posts" in list ? (
        list.posts.length ? (
          <PostTable posts={list.posts} compact />
        ) : (
          <EmptyState icon={<FileText className="size-6" />}>아직 쓴 글이 없어요.</EmptyState>
        )
      ) : list.comments.length ? (
        <ul className="card divide-y divide-border overflow-hidden">
          {list.comments.map((comment) => {
            const slug = comment.post?.board?.slug;
            return (
              <li key={comment.id}>
                <Link
                  href={slug ? `/b/${slug}/${comment.post_id}#c${comment.id}` : "/me?tab=comments"}
                  className="block px-4 py-3 transition-colors hover:bg-muted/60"
                >
                  <p className="line-clamp-2 break-words text-sm">{comment.content}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                    {comment.post?.board && (
                      <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium">
                        {comment.post.board.name}
                      </span>
                    )}
                    {comment.anon_label !== null && (
                      <span className="shrink-0 rounded-md bg-primary-soft px-1.5 py-0.5 text-[11px] font-bold text-primary">
                        익명
                      </span>
                    )}
                    <span className="truncate">{comment.post?.title ?? "삭제된 글"}</span>
                    <span className="shrink-0">· {formatListDate(comment.created_at)}</span>
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState icon={<MessageCircle className="size-6" />}>아직 쓴 댓글이 없어요.</EmptyState>
      )}

      <Pagination
        basePath="/me"
        page={page}
        totalPages={totalPages}
        params={tab === "comments" ? { tab: "comments" } : undefined}
      />
    </div>
  );
}
