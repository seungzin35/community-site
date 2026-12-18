import type { Metadata } from "next";
import { AgeCalculator } from "@/components/fun/age-calculator";
import { ToolShell } from "@/components/fun/tool-shell";
import { toolMetadata } from "@/lib/fun/tools";

export const metadata: Metadata = toolMetadata("age");

export default function AgePage() {
  return (
    <ToolShell
      id="age"
      note={
        <p>
          2023년 6월부터 법과 행정에서는 &lsquo;만 나이&rsquo;를 써요. 만 나이는 태어난 날 0세로 시작해 생일이 지날 때마다
          한 살씩 늘어요. 연 나이는 올해 연도에서 태어난 연도를 뺀 나이로, 청소년보호법이나 병역법처럼 일부 법에서 아직 써요.
          띠는 설을 따지지 않고 태어난 해로 계산했어요.
        </p>
      }
    >
      <AgeCalculator />
    </ToolShell>
  );
}
