import type { Metadata } from "next";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { FunHero } from "@/components/fun/fun-hero";
import { TOOLS } from "@/lib/fun/tools";

export const metadata: Metadata = {
  title: "생활 계산기 모음 - 실수령액, D-day, 만 나이, 평수",
  description: "연봉 실수령액, D-day, 만 나이, 평수 계산기를 한곳에. 가입 없이 무료로 바로 계산해요.",
  alternates: { canonical: "/tools" },
};

export default function ToolsPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <FunHero label="놀이터" title="생활 계산기" description="자주 찾는 계산, 뭉치가 대신 해 드려요." level={5} />
      <ul className="grid gap-3 sm:grid-cols-2">
        {TOOLS.map((tool) => (
          <li key={tool.id}>
            <Link href={`/tools/${tool.id}`} className="card flex items-center gap-3 p-4 transition-colors hover:border-primary">
              <span className="text-3xl" aria-hidden>
                {tool.emoji}
              </span>
              <span className="min-w-0 flex-1">
                <b className="block">{tool.name}</b>
                <span className="text-sm text-muted-foreground">{tool.summary}</span>
              </span>
              <ChevronRight className="size-4 text-muted-foreground" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
