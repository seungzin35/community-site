import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { FortuneCard } from "@/components/fun/fortune-card";
import { FortuneDraw } from "@/components/fun/fortune-draw";
import { FunHero } from "@/components/fun/fun-hero";
import { getFortune, yearsOfZodiac, ZODIAC } from "@/lib/fun/fortune";
import { kstDateString } from "@/lib/fun/random";

const title = "오늘의 운세 - 띠별 운세 무료 보기";
const description =
  "뭉치가 뽑아 주는 오늘의 운세. 쥐띠부터 돼지띠까지 띠별 운세와 재물·관계·건강운, 행운의 색·메뉴·숫자를 매일 무료로 확인해 보세요.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/fortune" },
  openGraph: { type: "website", locale: "ko_KR", siteName: "뭉치네", title, description, url: "/fortune" },
};

/** 띠별 운세는 날마다 바뀌므로 방문할 때 만들어요. (검색엔진도 읽을 수 있게 서버에서 그려요) */
async function ZodiacFortunes() {
  await connection();
  const day = kstDateString();
  const thisYear = Number(day.slice(0, 4));
  return (
    <section className="space-y-3">
      <h2 className="px-1 text-lg font-extrabold">
        {day.slice(5, 7)}월 {day.slice(8, 10)}일 띠별 운세
      </h2>
      <div className="grid gap-3 md:grid-cols-2">
        {ZODIAC.map((zodiac, index) => (
          <details key={zodiac.id} className="card group p-4" open={index < 2}>
            <summary className="flex cursor-pointer list-none items-center gap-3">
              <span className="text-2xl" aria-hidden>
                {zodiac.emoji}
              </span>
              <span className="min-w-0 flex-1">
                <b>{zodiac.name}</b>
                <span className="block truncate text-xs text-muted-foreground">
                  {yearsOfZodiac(index, thisYear)
                    .map((year) => `${String(year).slice(2)}년생`)
                    .join(" · ")}
                </span>
              </span>
              <span className="text-xs text-muted-foreground group-open:hidden">펼치기</span>
            </summary>
            <div className="mt-3">
              <FortuneCard fortune={getFortune(day, zodiac.id)} compact />
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}

export default function FortunePage() {
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <FunHero label="놀이터" title="오늘의 뭉치 운세" description="하루 한 번, 뭉치가 오늘의 운세를 뽑아 줘요." level={5} />
      <FortuneDraw />
      <Suspense fallback={<div className="card h-64 animate-pulse" aria-label="불러오는 중" />}>
        <ZodiacFortunes />
      </Suspense>
      <p className="px-1 text-xs text-muted-foreground">
        뭉치네 운세는 재미로 보는 운세예요. 좋은 말은 기억하고, 아닌 말은 가볍게 넘겨 주세요.
      </p>
    </div>
  );
}
