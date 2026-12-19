"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function checkIn() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/attend");
  const supabase = await createClient();
  const { error } = await supabase.rpc("check_in");
  if (error) console.error("출석하지 못했습니다:", error.message);
  revalidatePath("/attend");
  redirect("/attend?stamped=1");
}
