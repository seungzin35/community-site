import type { Metadata } from "next";
import { CalendarCheck, Flame, LogIn, Trophy } from "lucide-react";
import Link from "next/link";
import { FunHero } from "@/components/fun/fun-hero";
import { NotReady } from "@/components/not-ready";
import { getCurrentUser } from "@/lib/auth";
import { kstDateString } from "@/lib/fun/random";
import { getMyAttendance } from "@/lib/fun-data";
import { MASCOT_ITEMS } from "@/lib/mascot-items";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { checkIn } from "./actions";

export const metadata: Metadata = {
  title: "출석 도장판",
  description: "하루 한 번 뭉치네에 출석 도장을 찍고, 연속 출석으로 뭉치 꾸미기 아이템을 모아 보세요.",
  alternates: { canonical: "/attend" },
};

// 로그인한 회원의 출석을 매번 새로 읽어 옵니다.
export const instant = false;

const REWARDS = MASCOT_ITEMS.filter((item) => item.stat === "attend_total" || item.stat === "best_streak");
const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

function Calendar({ month, today, days }: { month: string; today: string; days: Set<string> }) {
  const [year, mon] = month.split("-").map(Number);
  const first = new Date(Date.UTC(year, mon - 1, 1)).getUTCDay();
  const length = new Date(Date.UTC(year, mon, 0)).getUTCDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length }, (_, index) => index + 1)];

  return (
    <div>
      <div className="mb-1 grid grid-cols-7 text-center text-xs text-muted-foreground">
        {WEEKDAYS.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((date, index) => {
          if (!date) return <span key={`blank-${index}`} />;
          const key = `${month}-${String(date).padStart(2, "0")}`;
          const stamped = days.has(key);
          const isToday = key === today;
          return (
            <span
              key={key}
              className={`relative grid aspect-square place-items-center rounded-xl text-sm ${
                isToday ? "ring-2 ring-primary" : ""
              } ${key > today ? "text-muted-foreground/50" : "bg-muted/60"}`}
            >
              <span className={stamped ? "opacity-30" : ""}>{date}</span>
              {stamped && (
                <span
                  className="absolute inset-1 grid place-items-center rounded-full border-2 border-[#e5484d] text-[10px] font-extrabold text-[#e5484d] [animation:stamp-pop_0.4s_ease-out_both] [transform:rotate(-12deg)]"
                  aria-label={`${date}일 출석`}
                >
                  출석
                </span>
              )}
            </span>
          );
        })}
      </div>
    </div>
  );
}

export default async function AttendPage({ searchParams }: PageProps<"/attend">) {
  if (!isSupabaseConfigured) return <NotReady />;
  const user = await getCurrentUser();
  const today = kstDateString();
  const month = today.slice(0, 7);

  const hero = <FunHero label="놀이터" title="출석 도장판" description="하루 한 번 도장 쾅! 연속으로 오면 뭉치 아이템을 드려요." level={4} />;

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl space-y-5">
        {hero}
        <div className="card flex flex-col items-center gap-3 p-8 text-center">
          <CalendarCheck className="size-10 text-primary" />
          <p className="text-sm text-muted-foreground">로그인하면 출석 도장을 찍을 수 있어요.</p>
          <Link href="/login?next=/attend" className="btn btn-primary">
            <LogIn className="size-4" /> 로그인하고 출석하기
          </Link>
        </div>
      </div>
    );
  }

  const { stamped } = await searchParams;
  const { summary, days } = await getMyAttendance(month);

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {hero}

      <section className="card space-y-4 p-5 sm:p-6">
        <div className="grid grid-cols-3 gap-2 text-center">
          <Stat icon={<CalendarCheck className="size-4" />} label="총 출석" value={`${summary.total}일`} />
          <Stat icon={<Flame className="size-4" />} label="연속 출석" value={`${summary.streak}일`} />
          <Stat icon={<Trophy className="size-4" />} label="최고 연속" value={`${summary.best_streak}일`} />
        </div>

        {summary.checked_today ? (
          <p className="rounded-xl bg-primary-soft px-4 py-3 text-center text-sm font-semibold text-primary">
            {stamped ? "도장 쾅! 오늘 출석 완료! 뭉치 점수 2점을 보탰어요." : "오늘은 이미 출석했어요. 내일 또 만나요!"}
          </p>
        ) : (
          <form action={checkIn}>
            <button type="submit" className="btn btn-primary w-full py-3 text-base" disabled={user.isBanned}>
              <CalendarCheck className="size-5" /> 오늘 출석 도장 찍기
            </button>
          </form>
        )}

        <h2 className="pt-1 text-base font-bold">
          {Number(month.slice(5))}월 출석
        </h2>
        <Calendar month={month} today={today} days={days} />
      </section>

      <section className="card space-y-3 p-5">
        <h2 className="text-base font-bold">출석 보상</h2>
        <ul className="space-y-2.5">
          {REWARDS.map((item) => {
            const value = item.stat ? summary[item.stat === "attend_total" ? "total" : "best_streak"] : 0;
            const goal = item.goal ?? 1;
            const done = value >= goal;
            return (
              <li key={item.id} className="text-sm">
                <div className="flex justify-between">
                  <span>
                    <b>{item.name}</b> <span className="text-muted-foreground">· {item.how}</span>
                  </span>
                  <span className={done ? "font-bold text-primary" : "text-muted-foreground"}>
                    {done ? "받았어요" : `${Math.min(value, goal)} / ${goal}`}
                  </span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, (value / goal) * 100)}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
        <Link href="/me#mascot" className="btn btn-outline w-full">
          내 뭉치 꾸미러 가기
        </Link>
      </section>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-xl bg-muted px-2 py-3">
      <p className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
        {icon} {label}
      </p>
      <p className="mt-1 text-xl font-extrabold">{value}</p>
    </div>
  );
}
