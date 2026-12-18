import type { Metadata } from "next";
import Link from "next/link";
import { FunHero } from "@/components/fun/fun-hero";
import { FUN_ITEMS } from "@/lib/fun/hub";

export const metadata: Metadata = {
  title: "놀이터 - 운세, 밸런스게임, 심리테스트, 생활 계산기",
  description: "오늘의 운세, 밸런스게임, 점심 메뉴 룰렛, 성격 테스트, 출석 도장판, 생활 계산기까지. 뭉치네 놀이터에서 가볍게 놀다 가세요.",
  alternates: { canonical: "/fun" },
};

export default function FunPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <FunHero label="뭉치네" title="놀이터" description="혼자 와도 심심하지 않게, 뭉치가 놀거리를 준비했어요." level={6} />
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {FUN_ITEMS.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className="card flex h-full flex-col items-center gap-1.5 p-4 text-center transition-all hover:-translate-y-0.5 hover:border-primary">
              <span className="text-4xl" aria-hidden>
                {item.emoji}
              </span>
              <b className="text-sm">{item.name}</b>
              <span className="text-xs leading-snug text-muted-foreground">{item.summary}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
