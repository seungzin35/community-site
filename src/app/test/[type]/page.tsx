import type { Metadata } from "next";
import { Heart, RotateCcw } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LookFigure } from "@/components/fun/look-figure";
import { ShareButton } from "@/components/fun/share-button";
import { isTestType, TEST_TYPE_IDS, TEST_TYPES } from "@/lib/fun/mungchi-test";

export function generateStaticParams() {
  return TEST_TYPE_IDS.map((type) => ({ type }));
}

export async function generateMetadata({ params }: PageProps<"/test/[type]">): Promise<Metadata> {
  const { type } = await params;
  if (!isTestType(type)) return {};
  const result = TEST_TYPES[type];
  const title = `${result.name} - ${result.tagline} | 나는 어떤 뭉치?`;
  const description = result.description;
  return {
    title,
    description,
    alternates: { canonical: `/test/${type}` },
    openGraph: { type: "website", locale: "ko_KR", siteName: "뭉치네", title, description, url: `/test/${type}` },
  };
}

export default async function TestResultPage({ params }: PageProps<"/test/[type]">) {
  const { type } = await params;
  if (!isTestType(type)) notFound();
  const result = TEST_TYPES[type];
  const best = TEST_TYPES[result.best];

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <section className="card overflow-hidden">
        <div className="flex flex-col items-center bg-gradient-to-br from-[#5b5bd6] via-[#6e56cf] to-[#8e4ec6] px-5 pb-6 pt-8 text-center text-white">
          <p className="text-xs font-semibold text-white/85">나와 닮은 뭉치는</p>
          <LookFigure look={result.look} className="my-3 size-32" />
          <h1 className="text-3xl font-extrabold tracking-tight">{result.name}</h1>
          <p className="mt-1 font-semibold text-white/90">{result.tagline}</p>
        </div>
        <div className="space-y-4 p-5 sm:p-6">
          <p className="text-[15px] leading-relaxed">{result.description}</p>
          <div>
            <h2 className="mb-2 text-sm font-bold">이런 점이 멋져요</h2>
            <ul className="space-y-1 text-sm">
              {result.strengths.map((item) => (
                <li key={item}>✔ {item}</li>
              ))}
            </ul>
          </div>
          <p className="rounded-xl bg-primary-soft px-3 py-2 text-sm">
            <b className="text-primary">뭉치의 한마디</b> {result.tip}
          </p>
          <Link href={`/test/${best.id}`} className="flex items-center gap-3 rounded-xl border border-border p-3 hover:bg-muted">
            <LookFigure look={best.look} className="size-12 shrink-0" />
            <span className="text-sm">
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Heart className="size-3.5 text-[#e5484d]" /> 찰떡궁합
              </span>
              <b>{best.name}</b> · {best.tagline}
            </span>
          </Link>
          <div className="flex flex-wrap gap-2">
            <ShareButton title="나는 어떤 뭉치?" text={`나는 ${result.name}! ${result.tagline}. 너는 어떤 뭉치야?`} path={`/test/${type}`} />
            <Link href="/test" className="btn btn-primary">
              <RotateCcw className="size-4" /> 나도 해 보기
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
