"use client";

import { useEffect, useState } from "react";
import { kstDateString } from "@/lib/fun/random";

const DAY = 24 * 60 * 60 * 1000;

function toUtc(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

function addDays(date: string, days: number) {
  return new Date(toUtc(date) + days * DAY).toISOString().slice(0, 10);
}

function label(diff: number) {
  if (diff === 0) return "D-DAY";
  return diff > 0 ? `D-${diff}` : `D+${-diff}`;
}

export function DdayCalculator() {
  const [today, setToday] = useState("");
  const [target, setTarget] = useState("");
  const [mode, setMode] = useState<"until" | "since">("until");

  useEffect(() => {
    // 오늘 날짜는 브라우저에서 정해요.
    const now = kstDateString();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setToday(now);
    setTarget(`${Number(now.slice(0, 4)) + (now.slice(5) > "12-25" ? 1 : 0)}-12-25`);
  }, []);

  if (!today) return <div className="card h-64 animate-pulse" />;

  const year = Number(today.slice(0, 4));
  const presets = [
    { name: "크리스마스", date: `${today.slice(5) > "12-25" ? year + 1 : year}-12-25` },
    { name: "새해 첫날", date: `${year + 1}-01-01` },
    { name: "발렌타인데이", date: `${today.slice(5) > "02-14" ? year + 1 : year}-02-14` },
    { name: "어린이날", date: `${today.slice(5) > "05-05" ? year + 1 : year}-05-05` },
  ];
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(target);
  const diff = valid ? Math.round((toUtc(target) - toUtc(today)) / DAY) : 0;

  return (
    <div className="card space-y-5 p-5 sm:p-6">
      <div className="flex gap-1 rounded-xl bg-muted p-1 text-sm font-semibold">
        {(["until", "since"] as const).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setMode(value)}
            className={`flex-1 rounded-lg py-2 ${mode === value ? "bg-surface shadow-sm" : "text-muted-foreground"}`}
          >
            {value === "until" ? "남은 날 세기" : "기념일 (며칠째)"}
          </button>
        ))}
      </div>
      <label className="block space-y-1 text-sm font-semibold">
        {mode === "until" ? "목표 날짜" : "시작한 날 (사귄 날, 입사일 등)"}
        <input type="date" value={target} onChange={(event) => setTarget(event.target.value)} className="field" />
      </label>
      {mode === "until" && (
        <div className="flex flex-wrap gap-1.5">
          {presets.map((preset) => (
            <button key={preset.name} type="button" onClick={() => setTarget(preset.date)} className="rounded-full bg-muted px-3 py-1 text-xs font-semibold hover:bg-primary-soft">
              {preset.name}
            </button>
          ))}
        </div>
      )}
      {valid && (
        <div className="rounded-2xl bg-primary-soft p-4 text-center">
          {mode === "until" ? (
            <>
              <p className="text-4xl font-extrabold text-primary">{label(diff)}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {diff >= 0 ? `${target}까지 ${diff}일 남았어요` : `${target}부터 ${-diff}일 지났어요`}
              </p>
            </>
          ) : (
            <>
              <p className="text-4xl font-extrabold text-primary">{-diff + 1}일째</p>
              <p className="mt-1 text-sm text-muted-foreground">시작한 날을 1일로 세었어요</p>
            </>
          )}
        </div>
      )}
      {valid && mode === "since" && (
        <ul className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-3">
          {[100, 200, 300, 500, 1000].map((n) => (
            <li key={n} className="rounded-xl bg-muted px-3 py-2">
              <b>{n}일</b> <span className="text-muted-foreground">{addDays(target, n - 1)}</span>
            </li>
          ))}
          {[1, 2, 3].map((n) => (
            <li key={`y${n}`} className="rounded-xl bg-muted px-3 py-2">
              <b>{n}주년</b> <span className="text-muted-foreground">{`${Number(target.slice(0, 4)) + n}${target.slice(4)}`}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
