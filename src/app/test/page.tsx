import type { Metadata } from "next";
import Link from "next/link";
import { FunHero } from "@/components/fun/fun-hero";
import { LookFigure } from "@/components/fun/look-figure";
import { MungchiTest } from "@/components/fun/mungchi-test";
import { TEST_TYPE_IDS, TEST_TYPES } from "@/lib/fun/mungchi-test";

const title = "나는 어떤 뭉치? 성격 유형 테스트";
const description =
  "질문 8개로 알아보는 나의 뭉치 유형. 호기심 대장 새싹 뭉치부터 알뜰한 황금 뭉치까지, 8가지 성격 중 나는 어떤 뭉치일까요? 무료 심리테스트.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/test" },
  openGraph: { type: "website", locale: "ko_KR", siteName: "뭉치네", title, description, url: "/test" },
};

export default function TestPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <FunHero label="놀이터" title="나는 어떤 뭉치?" description="질문 8개면 끝! 나와 닮은 뭉치를 찾아 드려요." level={3} />
      <MungchiTest />
      <section className="card p-5">
        <h2 className="mb-3 text-base font-bold">8가지 뭉치 유형</h2>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {TEST_TYPE_IDS.map((id) => (
            <li key={id}>
              <Link href={`/test/${id}`} className="flex flex-col items-center rounded-xl p-2 text-center hover:bg-muted">
                <LookFigure look={TEST_TYPES[id].look} className="size-16" />
                <b className="mt-1 text-sm">{TEST_TYPES[id].name}</b>
                <span className="text-[11px] leading-tight text-muted-foreground">{TEST_TYPES[id].tagline}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
