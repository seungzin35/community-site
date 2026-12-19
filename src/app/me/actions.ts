"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { MASCOT_ITEMS } from "@/lib/mascot-items";
import { createClient } from "@/lib/supabase/server";

/** 꾸민 뭉치 저장. 아직 못 얻은 아이템은 DB에서 걸러져요. */
export async function saveMascot(items: string[]) {
  const user = await getCurrentUser();
  if (!user) return { error: "로그인이 필요해요." };
  const known = new Set<string>(MASCOT_ITEMS.map((item) => item.id));
  const clean = items.filter((item) => known.has(item)).slice(0, MASCOT_ITEMS.length);
  const supabase = await createClient();
  const { error } = await supabase.rpc("save_mascot", { items: clean });
  if (error) return { error: "저장하지 못했어요. 잠시 뒤에 다시 해 주세요." };
  revalidatePath("/me");
  return { ok: true };
}
