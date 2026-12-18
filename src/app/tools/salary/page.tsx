import type { Metadata } from "next";
import { SalaryCalculator } from "@/components/fun/salary-calculator";
import { ToolShell } from "@/components/fun/tool-shell";
import { calculateSalary } from "@/lib/fun/salary";
import { toolMetadata } from "@/lib/fun/tools";

export const metadata: Metadata = toolMetadata("salary");

const TABLE = [2400, 3000, 3500, 4000, 4500, 5000, 6000, 7000, 8000, 10000];

export default function SalaryPage() {
  return (
    <ToolShell
      id="salary"
      note={
        <>
          <h2 className="font-bold text-foreground">연봉별 실수령액 표 (2026년, 비과세 20만 원, 본인 1명)</h2>
          <table className="w-full">
            <tbody className="divide-y divide-border">
              {TABLE.map((annual) => (
                <tr key={annual}>
                  <td className="py-1.5">연봉 {annual.toLocaleString()}만 원</td>
                  <td className="py-1.5 text-right font-semibold text-foreground tabular-nums">
                    월 {calculateSalary(annual * 10_000).monthlyNet.toLocaleString()}원
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            2026년 근로자 부담 요율(국민연금 4.75%, 건강보험 3.595%, 장기요양 건강보험료의 13.14%, 고용보험 0.9%)로
            계산했어요. 소득세는 1년치를 대략 계산해 12로 나눈 값이라 실제 월급(간이세액표)과 조금 다를 수 있어요.
            정확한 금액은 회사 급여 명세서를 확인해 주세요.
          </p>
        </>
      }
    >
      <SalaryCalculator />
    </ToolShell>
  );
}
