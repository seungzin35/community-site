"use client";

import { ChevronRight, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { percent, type BalanceQuestion } from "@/lib/balance";
import { getDeviceSeed } from "@/lib/fun/device-seed";
import { createClient } from "@/lib/supabase/client";
import { ShareButton } from "./share-button";

const VOTED_KEY = "balance-voted";

type Voted = Record<number, 1 | 2>;

function readVoted(): Voted {
  try {
    return JSON.parse(localStorage.getItem(VOTED_KEY) ?? "{}") as Voted;
  } catch {
    return {};
  }
}

/** 질문 하나씩 보여 주고, 고르면 바로 다른 사람들의 선택 비율을 보여 줘요. */
export function BalanceGame({ questions }: { questions: BalanceQuestion[] }) {
  const [voted, setVoted] = useState<Voted>({});
  const [ready, setReady] = useState(false);
  const [index, setIndex] = useState(0);
  const [counts, setCounts] = useState<Record<number, { a: number; b: number }>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // 이 브라우저에서 이미 고른 질문은 뒤로 보내요.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setVoted(readVoted());
    setReady(true);
  }, []);

  // 처음 들어왔을 때 정한 순서를 계속 써요. (안 고른 질문 먼저)
  const order = useMemo(() => {
    if (!ready) return questions;
    const fresh = questions.filter((q) => !voted[q.id]);
    const done = questions.filter((q) => voted[q.id]);
    return [...fresh, ...done];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, questions]);

  if (!questions.length) {
    return <p className="card px-4 py-12 text-center text-sm text-muted-foreground">질문을 준비하고 있어요.</p>;
  }

  const question = order[index % order.length];
  const myChoice = voted[question.id];
  const current = counts[question.id] ?? { a: question.count_a, b: question.count_b };
  const total = current.a + current.b;
  const answeredCount = Object.keys(voted).length;

  const vote = async (pick: 1 | 2) => {
    if (myChoice || busy) return;
    setBusy(true);
    setError("");
    const { data, error: rpcError } = await createClient().rpc("vote_balance", {
      target: question.id,
      pick,
      guest_token: getDeviceSeed(),
    });
    setBusy(false);
    if (rpcError) {
      setError("투표하지 못했어요. 잠시 뒤에 다시 해 주세요.");
      return;
    }
    const row = ((data as { count_a: number; count_b: number; my_choice: 1 | 2 }[] | null) ?? [])[0];
    const next = { ...readVoted(), [question.id]: row?.my_choice ?? pick };
    localStorage.setItem(VOTED_KEY, JSON.stringify(next));
    setVoted(next);
    if (row) setCounts((prev) => ({ ...prev, [question.id]: { a: row.count_a, b: row.count_b } }));
  };

  const option = (pick: 1 | 2, label: string, count: number, tone: string) => {
    const share = percent(count, total);
    const chosen = myChoice === pick;
    return (
      <button
        type="button"
        onClick={() => vote(pick)}
        disabled={Boolean(myChoice) || busy}
        className={`relative flex min-h-28 w-full items-center justify-center overflow-hidden rounded-2xl border-2 px-4 py-5 text-center text-lg font-bold transition-all ${
          chosen ? "border-primary" : "border-border"
        } ${myChoice ? "" : "hover:-translate-y-0.5 hover:border-primary active:scale-[0.98]"}`}
      >
        {myChoice && (
          <span className={`absolute inset-y-0 left-0 ${tone} opacity-60 transition-[width] duration-700`} style={{ width: `${share}%` }} />
        )}
        <span className="relative">
          {label}
          {myChoice && (
            <span className="mt-1 block text-2xl font-extrabold text-primary">
              {share}%{chosen && <span className="ml-1 text-sm">✓ 내 선택</span>}
            </span>
          )}
        </span>
      </button>
    );
  };

  const winnerShare = myChoice ? percent(myChoice === 1 ? current.a : current.b, total) : 0;

  return (
    <div className="card space-y-4 p-5 sm:p-6">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          {(index % order.length) + 1} / {order.length}
        </span>
        <span>내가 고른 질문 {answeredCount}개</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
        {option(1, question.option_a, current.a, "bg-[#c7d2fe] dark:bg-[#3b3f8f]")}
        <span className="text-center text-sm font-extrabold text-muted-foreground">VS</span>
        {option(2, question.option_b, current.b, "bg-[#fbcfe8] dark:bg-[#6b2148]")}
      </div>
      {error && <p className="text-center text-sm text-red-600">{error}</p>}
      {myChoice ? (
        <div className="space-y-3 text-center">
          <p className="flex items-center justify-center gap-1 text-sm text-muted-foreground">
            <Users className="size-4" /> {total.toLocaleString()}명 중 {winnerShare}%가 나와 같은 선택을 했어요
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" onClick={() => setIndex((value) => value + 1)} className="btn btn-primary">
              다음 질문 <ChevronRight className="size-4" />
            </button>
            <ShareButton
              title="뭉치네 밸런스게임"
              text={`${question.option_a} vs ${question.option_b}, 너라면? 나는 ${myChoice === 1 ? question.option_a : question.option_b}!`}
              path="/balance"
            />
          </div>
        </div>
      ) : (
        <p className="text-center text-sm text-muted-foreground">둘 중 하나만 골라야 한다면?</p>
      )}
    </div>
  );
}
