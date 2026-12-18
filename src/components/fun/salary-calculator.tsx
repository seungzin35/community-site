"use client";

import { useState } from "react";
import { calculateSalary } from "@/lib/fun/salary";

const won = (value: number) => `${Math.round(value).toLocaleString()}원`;

export function SalaryCalculator() {
  const [annual, setAnnual] = useState("4000");
  const [nonTax, setNonTax] = useState("20");
  const [family, setFamily] = useState("1");

  const annualWon = Math.min(Number(annual) || 0, 100000) * 10_000;
  const result = annualWon > 0 ? calculateSalary(annualWon, (Number(nonTax) || 0) * 10_000, Number(family) || 1) : null;

  const rows = result
    ? [
        ["국민연금 (4.75%)", result.pension],
        ["건강보험 (3.595%)", result.health],
        ["장기요양보험", result.care],
        ["고용보험 (0.9%)", result.employment],
        ["소득세 (추정)", result.incomeTax],
        ["지방소득세", result.localTax],
      ]
    : [];

  return (
    <div className="card space-y-5 p-5 sm:p-6">
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="space-y-1 text-sm font-semibold sm:col-span-3">
          연봉 (만 원)
          <input inputMode="numeric" value={annual} onChange={(event) => setAnnual(event.target.value.replace(/\D/g, ""))} className="field text-lg" />
        </label>
        <label className="space-y-1 text-sm font-semibold">
          월 비과세 (만 원)
          <input inputMode="numeric" value={nonTax} onChange={(event) => setNonTax(event.target.value.replace(/\D/g, ""))} className="field" />
        </label>
        <label className="space-y-1 text-sm font-semibold">
          부양가족 (본인 포함)
          <select value={family} onChange={(event) => setFamily(event.target.value)} className="field">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                {n}명
              </option>
            ))}
          </select>
        </label>
      </div>

      {result && (
        <>
          <div className="rounded-2xl bg-primary-soft p-4 text-center">
            <p className="text-sm text-muted-foreground">한 달 실수령액 (예상)</p>
            <p className="text-3xl font-extrabold text-primary">{won(result.monthlyNet)}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              세전 월급 {won(result.monthlyGross)} · 1년 실수령 약 {won(result.yearlyNet)}
            </p>
          </div>
          <table className="w-full text-sm">
            <tbody className="divide-y divide-border">
              {rows.map(([label, value]) => (
                <tr key={label as string}>
                  <td className="py-2 text-muted-foreground">{label}</td>
                  <td className="py-2 text-right tabular-nums">{won(value as number)}</td>
                </tr>
              ))}
              <tr className="font-bold">
                <td className="py-2">공제 합계</td>
                <td className="py-2 text-right tabular-nums">{won(result.totalDeduction)}</td>
              </tr>
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}
