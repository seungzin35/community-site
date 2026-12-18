import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { BalanceGame } from "@/components/fun/balance-game";
import { FunHero } from "@/components/fun/fun-hero";
import { NotReady } from "@/components/not-ready";
import { getBalanceQuestions, percent } from "@/lib/balance";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const title = "밸런스게임 질문 모음 - 투표하고 결과 보기";
const description =
  "부먹 vs 찍먹, 여름 vs 겨울! 재밌는 밸런스게임 질문에 투표하면 다른 사람들의 선택 비율을 바로 보여 드려요. 친구랑 할 밸런스게임 질문도 여기서 골라 보세요.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/balance" },
  openGraph: { type: "website", locale: "ko_KR", siteName: "뭉치네", title, description, url: "/balance" },
};

async function Balance() {
  await connection();
  const questions = await getBalanceQuestions();
  const popular = [...questions]
    .sort((a, b) => b.count_a + b.count_b - (a.count_a + a.count_b))
    .slice(0, 30);
  return (
    <>
      <BalanceGame questions={questions} />
      <section className="card space-y-3 p-5">
        <h2 className="text-base font-bold">밸런스게임 질문 모음</h2>
        <ol className="space-y-2 text-sm">
          {popular.map((question, index) => {
            const total = question.count_a + question.count_b;
            return (
              <li key={question.id} className="flex gap-2">
                <span className="w-6 shrink-0 text-right font-bold text-muted-foreground">{index + 1}.</span>
                <span className="min-w-0 flex-1">
                  {question.option_a} <b className="text-muted-foreground">vs</b> {question.option_b}
                  {total > 0 && (
                    <span className="ml-1.5 text-xs text-muted-foreground">
                      ({percent(question.count_a, total)}% : {percent(question.count_b, total)}%)
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ol>
      </section>
    </>
  );
}

export default function BalancePage() {
  if (!isSupabaseConfigured) return <NotReady />;
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <FunHero label="놀이터" title="밸런스게임" description="둘 중 하나만 고르면, 다른 사람들은 뭘 골랐는지 바로 보여 줘요." level={6} />
      <Suspense fallback={<div className="card h-72 animate-pulse" aria-label="불러오는 중" />}>
        <Balance />
      </Suspense>
    </div>
  );
}
