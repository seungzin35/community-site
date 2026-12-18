"use client";

import { ArrowDownUp } from "lucide-react";
import { useState } from "react";

export const SQM_PER_PYEONG = 3.305785;

export function PyeongCalculator() {
  const [sqm, setSqm] = useState("84");
  const [pyeong, setPyeong] = useState((84 / SQM_PER_PYEONG).toFixed(2));

  const fromSqm = (value: string) => {
    setSqm(value);
    const n = Number(value);
    setPyeong(value && Number.isFinite(n) ? (n / SQM_PER_PYEONG).toFixed(2) : "");
  };
  const fromPyeong = (value: string) => {
    setPyeong(value);
    const n = Number(value);
    setSqm(value && Number.isFinite(n) ? (n * SQM_PER_PYEONG).toFixed(2) : "");
  };
  const clean = (value: string) => value.replace(/[^\d.]/g, "");

  return (
    <div className="card space-y-3 p-5 sm:p-6">
      <label className="block space-y-1 text-sm font-semibold">
        제곱미터 (㎡)
        <input inputMode="decimal" value={sqm} onChange={(event) => fromSqm(clean(event.target.value))} className="field text-lg" />
      </label>
      <ArrowDownUp className="mx-auto size-5 text-muted-foreground" />
      <label className="block space-y-1 text-sm font-semibold">
        평
        <input inputMode="decimal" value={pyeong} onChange={(event) => fromPyeong(clean(event.target.value))} className="field text-lg" />
      </label>
      <p className="text-center text-sm text-muted-foreground">1평 = 약 3.3058㎡ · 1㎡ = 약 0.3025평</p>
    </div>
  );
}
