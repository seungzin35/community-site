"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

/** 알림을 누르면 읽음으로 바꾸고 그 댓글로 이동합니다. */
export async function openNotification(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/notifications");

  const id = Number(formData.get("id"));
  const href = String(formData.get("href") ?? "/");
  if (Number.isInteger(id)) {
    const supabase = await createClient();
    await supabase.from("notifications").update({ is_read: true }).eq("id", id).eq("user_id", user.id);
  }
  // 사이트 안 주소로만 이동합니다.
  redirect(href.startsWith("/b/") ? href : "/notifications");
}

export async function markAllRead() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/notifications");
  const supabase = await createClient();
  await supabase.from("notifications").update({ is_read: true }).eq("user_id", user.id).eq("is_read", false);
  revalidatePath("/notifications");
}

export async function deleteReadNotifications() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/notifications");
  const supabase = await createClient();
  await supabase.from("notifications").delete().eq("user_id", user.id).eq("is_read", true);
  revalidatePath("/notifications");
}
