import { createPublicClient } from "./supabase/public";

export type BalanceQuestion = { id: number; option_a: string; option_b: string; count_a: number; count_b: number };

/** 공개 중인 밸런스게임 질문 전부 (최신순) */
export async function getBalanceQuestions(): Promise<BalanceQuestion[]> {
  const { data, error } = await createPublicClient()
    .from("balance_questions")
    .select("id, option_a, option_b, count_a, count_b")
    .eq("is_active", true)
    .order("id", { ascending: false })
    .limit(500);
  if (error) console.error("밸런스게임 질문을 불러오지 못했습니다:", error.message);
  return (data ?? []) as BalanceQuestion[];
}

export function percent(count: number, total: number) {
  return total ? Math.round((count / total) * 100) : 0;
}
