import type { Metadata } from "next";
import { PyeongCalculator, SQM_PER_PYEONG } from "@/components/fun/pyeong-calculator";
import { ToolShell } from "@/components/fun/tool-shell";
import { toolMetadata } from "@/lib/fun/tools";

export const metadata: Metadata = toolMetadata("pyeong");

const COMMON = [33, 39, 49, 59, 74, 84, 99, 114, 135];

export default function PyeongPage() {
  return (
    <ToolShell
      id="pyeong"
      note={
        <>
          <h2 className="font-bold text-foreground">자주 쓰는 전용면적 평수 표</h2>
          <table className="w-full">
            <tbody className="divide-y divide-border">
              {COMMON.map((sqm) => (
                <tr key={sqm}>
                  <td className="py-1.5">{sqm}㎡</td>
                  <td className="py-1.5 text-right font-semibold text-foreground">약 {(sqm / SQM_PER_PYEONG).toFixed(1)}평</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            아파트 광고에서 말하는 &lsquo;34평&rsquo;은 보통 공급면적 기준이라, 전용면적 84㎡(약 25.4평)인 경우가 많아요.
          </p>
        </>
      }
    >
      <PyeongCalculator />
    </ToolShell>
  );
}
