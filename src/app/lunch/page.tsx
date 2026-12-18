import type { Metadata } from "next";
import { FunHero } from "@/components/fun/fun-hero";
import { LunchRoulette } from "@/components/fun/lunch-roulette";
import { LUNCH_MENUS } from "@/lib/fun/lunch";

const title = "점심 메뉴 추천 룰렛 - 오늘 뭐 먹지?";
const description =
  "점심 뭐 먹지 고민될 때 돌리는 메뉴 룰렛. 한식·중식·일식·양식·분식·아시안 중에서 골라 돌리면 뭉치가 오늘의 메뉴를 정해 드려요.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/lunch" },
  openGraph: { type: "website", locale: "ko_KR", siteName: "뭉치네", title, description, url: "/lunch" },
};

export default function LunchPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <FunHero label="놀이터" title="점심 메뉴 룰렛" description="오늘 뭐 먹지? 고민은 뭉치한테 맡겨요." level={4} />
      <LunchRoulette />
      <section className="card space-y-3 p-5 text-sm">
        <h2 className="text-base font-bold">룰렛에 들어 있는 메뉴</h2>
        {Object.entries(LUNCH_MENUS).map(([category, menus]) => (
          <p key={category}>
            <b className="mr-1.5">{category}</b>
            <span className="text-muted-foreground">{menus.join(", ")}</span>
          </p>
        ))}
      </section>
    </div>
  );
}
