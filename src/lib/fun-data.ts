import type { MascotCollection } from "./mascot-items";
import { createClient } from "./supabase/server";

export type AttendanceSummary = { total: number; streak: number; best_streak: number; checked_today: boolean };

function nextMonth(month: string) {
  const [year, mon] = month.split("-").map(Number);
  return mon === 12 ? `${year + 1}-01-01` : `${year}-${String(mon + 1).padStart(2, "0")}-01`;
}

/** 내 출석 요약과 이번 달 출석한 날 */
export async function getMyAttendance(month: string) {
  const supabase = await createClient();
  const [summary, days] = await Promise.all([
    supabase.rpc("get_my_attendance"),
    supabase
      .from("attendance")
      .select("day")
      .gte("day", `${month}-01`)
      .lt("day", nextMonth(month)),
  ]);
  if (summary.error) console.error("출석 정보를 불러오지 못했습니다:", summary.error.message);
  const row = ((summary.data as AttendanceSummary[] | null) ?? [])[0];
  return {
    summary: row ?? { total: 0, streak: 0, best_streak: 0, checked_today: false },
    days: new Set((days.data ?? []).map((item) => item.day as string)),
  };
}

export async function getMyMascot(): Promise<MascotCollection | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_my_mascot");
  if (error) {
    console.error("뭉치 도감을 불러오지 못했습니다:", error.message);
    return null;
  }
  return (data as MascotCollection | null) ?? null;
}
