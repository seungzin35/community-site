"use client";

import { ChevronLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { scoreTest, TEST_QUESTIONS } from "@/lib/fun/mungchi-test";

export function MungchiTest() {
  const router = useRouter();
  const [choices, setChoices] = useState<number[]>([]);
  const step = choices.length;
  const done = step >= TEST_QUESTIONS.length;

  const answer = (choice: number) => {
    const next = [...choices, choice];
    setChoices(next);
    if (next.length >= TEST_QUESTIONS.length) {
      setTimeout(() => router.push(`/test/${scoreTest(next)}`), 600);
    }
  };

  if (done) {
    return (
      <div className="card flex flex-col items-center gap-3 px-4 py-14 text-center">
        <span className="size-10 animate-spin rounded-full border-4 border-primary-soft border-t-primary" />
        <p className="font-semibold">뭉치가 결과를 찾고 있어요...</p>
      </div>
    );
  }

  const question = TEST_QUESTIONS[step];
  return (
    <div className="card space-y-5 p-5 sm:p-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
          <span>
            Q{step + 1} / {TEST_QUESTIONS.length}
          </span>
          {step > 0 && (
            <button type="button" onClick={() => setChoices(choices.slice(0, -1))} className="inline-flex items-center hover:text-foreground">
              <ChevronLeft className="size-3.5" /> 이전
            </button>
          )}
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${(step / TEST_QUESTIONS.length) * 100}%` }} />
        </div>
      </div>
      <h2 className="text-center text-xl font-extrabold leading-snug">{question.text}</h2>
      <div className="grid gap-2.5">
        {question.answers.map((item, index) => (
          <button
            key={item.text}
            type="button"
            onClick={() => answer(index)}
            className="rounded-2xl border-2 border-border px-4 py-3.5 text-left text-[15px] font-semibold transition-all hover:border-primary hover:bg-primary-soft active:scale-[0.98]"
          >
            {item.text}
          </button>
        ))}
      </div>
    </div>
  );
}
