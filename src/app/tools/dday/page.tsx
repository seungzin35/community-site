import type { Metadata } from "next";
import { DdayCalculator } from "@/components/fun/dday-calculator";
import { ToolShell } from "@/components/fun/tool-shell";
import { toolMetadata } from "@/lib/fun/tools";

export const metadata: Metadata = toolMetadata("dday");

export default function DdayPage() {
  return (
    <ToolShell
      id="dday"
      note={
        <p>
          &lsquo;남은 날 세기&rsquo;는 오늘을 빼고 목표 날짜까지 남은 날을 세요. &lsquo;기념일&rsquo;은 사귄 날이나 입사일을
          1일로 세는 방식이라, 100일 기념일은 시작한 날로부터 99일 뒤예요.
        </p>
      }
    >
      <DdayCalculator />
    </ToolShell>
  );
}
