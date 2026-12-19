"use client";

import { useEffect, useState } from "react";
import { zodiacOfYear } from "@/lib/fun/fortune";
import { kstDateString } from "@/lib/fun/random";

export function AgeCalculator() {
  const [today, setToday] = useState("");
  const [birth, setBirth] = useState("1995-06-15");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setToday(kstDateString());
  }, []);

  if (!today) return <div className="card h-64 animate-pulse" />;

  const valid = /^\d{4}-\d{2}-\d{2}$/.test(birth) && birth <= today;
  let result: { man: number; yeon: number; korean: number; next: number; zodiac: ReturnType<typeof zodiacOfYear> } | null = null;
  if (valid) {
    const [by, bm, bd] = birth.split("-").map(Number);
    const [ty] = today.split("-").map(Number);
    const passed = today.slice(5) >= birth.slice(5);
    const man = ty - by - (passed ? 0 : 1);
    let nextYear = passed ? ty + 1 : ty;
    if (today.slice(5) === birth.slice(5)) nextYear = ty;
    const nextDate = Date.UTC(nextYear, bm - 1, bd);
    const todayUtc = Date.UTC(ty, Number(today.slice(5, 7)) - 1, Number(today.slice(8)));
    result = {
      man,
      yeon: ty - by,
      korean: ty - by + 1,
      next: Math.round((nextDate - todayUtc) / 86_400_000),
      zodiac: zodiacOfYear(by),
    };
  }

  return (
    <div className="card space-y-5 p-5 sm:p-6">
      <label className="block space-y-1 text-sm font-semibold">
        생년월일
        <input type="date" value={birth} max={today} onChange={(event) => setBirth(event.target.value)} className="field" />
      </label>
      {result && (
        <>
          <div className="rounded-2xl bg-primary-soft p-4 text-center">
            <p className="text-sm text-muted-foreground">오늘 기준 만 나이</p>
            <p className="text-4xl font-extrabold text-primary">만 {result.man}세</p>
            <p className="mt-1 text-sm">{result.next === 0 ? "🎉 오늘 생일이에요! 축하해요!" : `다음 생일까지 ${result.next}일`}</p>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center text-sm">
            <div className="rounded-xl bg-muted px-2 py-3">
              <p className="text-xs text-muted-foreground">연 나이</p>
              <p className="font-bold">{result.yeon}세</p>
            </div>
            <div className="rounded-xl bg-muted px-2 py-3">
              <p className="text-xs text-muted-foreground">예전 한국 나이</p>
              <p className="font-bold">{result.korean}세</p>
            </div>
            <div className="rounded-xl bg-muted px-2 py-3">
              <p className="text-xs text-muted-foreground">띠</p>
              <p className="font-bold">
                {result.zodiac.emoji} {result.zodiac.name}
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
