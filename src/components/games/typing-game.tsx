"use client";

import { Keyboard, Target } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SENTENCES, strokes } from "@/lib/typing";
import { ScoreResult } from "./score-result";

const ROUNDS = 5;
const clock = () => Date.now();

type Line = { text: string; typed: string; ms: number };

function pick(): string[] {
  const pool = [...SENTENCES];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, ROUNDS);
}

/** 맞게 친 글자 수와 타수 계산 */
function grade(lines: Line[]) {
  let correctStrokes = 0;
  let correctChars = 0;
  let totalChars = 0;
  let ms = 0;
  for (const line of lines) {
    const target = [...line.text];
    const typed = [...line.typed];
    totalChars += target.length;
    ms += line.ms;
    target.forEach((ch, i) => {
      if (typed[i] === ch) {
        correctChars++;
        correctStrokes += strokes(ch);
      }
    });
    // 더 친 글자는 틀린 것으로
    totalChars += Math.max(0, typed.length - target.length);
  }
  const cpm = ms > 0 ? Math.round((correctStrokes / ms) * 60000) : 0;
  const accuracy = totalChars ? correctChars / totalChars : 0;
  return { cpm, accuracy };
}

/** 한글 타자 연습: 문장 다섯 개를 따라 치고 타수·정확도 재기 */
export function TypingGame() {
  const [targets, setTargets] = useState<string[]>(SENTENCES.slice(0, ROUNDS));
  const [lines, setLines] = useState<Line[]>([]);
  const [value, setValue] = useState("");
  const [startedAt, setStartedAt] = useState(0);
  const [now, setNow] = useState(0);
  const [round, setRound] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // 처음엔 서버와 같은 문장, 화면이 뜬 뒤 섞어요
  useEffect(() => {
    const id = setTimeout(() => setTargets(pick()), 0);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!startedAt) return;
    const id = setInterval(() => setNow(clock()), 200);
    return () => clearInterval(id);
  }, [startedAt]);

  const index = lines.length;
  const done = index >= ROUNDS;
  const target = targets[index] ?? "";

  function finishLine(typed: string) {
    if (!typed.trim() || done) return;
    const ms = startedAt ? clock() - startedAt : 0;
    const next = [...lines, { text: target, typed, ms: Math.max(ms, 300) }];
    setLines(next);
    setValue("");
    setStartedAt(0);
    if (next.length >= ROUNDS) setRound((r) => r + 1);
  }

  function retry() {
    setTargets(pick());
    setLines([]);
    setValue("");
    setStartedAt(0);
    setTimeout(() => inputRef.current?.focus(), 50);
  }

  // 지금 치는 문장의 실시간 타수
  const live = startedAt && value ? grade([{ text: target, typed: value, ms: Math.max(1, now - startedAt) }]) : null;
  const total = lines.length ? grade(lines) : null;

  if (done && total) {
    const score = Math.round(total.cpm * total.accuracy);
    return (
      <div className="mx-auto max-w-xl space-y-3">
        <div className="card p-6">
          <ScoreResult game="typing" score={score} round={round} onRetry={retry} title="이번 기록 (타수 × 정확도)" />
          <div className="mt-4 grid grid-cols-2 gap-2 text-center">
            <div className="rounded-xl bg-muted p-3">
              <p className="text-xs text-muted-foreground">평균 타수</p>
              <p className="text-xl font-extrabold tabular-nums">{total.cpm}타</p>
            </div>
            <div className="rounded-xl bg-muted p-3">
              <p className="text-xs text-muted-foreground">정확도</p>
              <p className="text-xl font-extrabold tabular-nums">{Math.round(total.accuracy * 100)}%</p>
            </div>
          </div>
        </div>
        <ol className="card divide-y divide-border text-sm">
          {lines.map((line, i) => (
            <li key={i} className="px-4 py-2.5">
              <Compare text={line.text} typed={line.typed} />
            </li>
          ))}
        </ol>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-3">
      <div className="flex items-center justify-between text-sm">
        <span className="font-semibold text-muted-foreground">
          {index + 1} / {ROUNDS} 문장
        </span>
        <span className="flex gap-3 tabular-nums">
          <span className="inline-flex items-center gap-1 font-bold">
            <Keyboard className="size-4 text-primary" /> {live ? live.cpm : total?.cpm ?? 0}타
          </span>
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <Target className="size-4" /> {Math.round((live ? live.accuracy : total?.accuracy ?? 1) * 100)}%
          </span>
        </span>
      </div>

      <div className="card space-y-4 p-5">
        <p className="break-keep text-xl font-bold leading-relaxed tracking-tight sm:text-2xl">
          <Compare text={target} typed={value} live />
        </p>
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => {
            if (!startedAt) {
              setStartedAt(clock());
              setNow(clock());
            }
            setValue(e.target.value);
          }}
          onKeyUp={(e) => {
            // 한글은 조합이 끝난 뒤(keyup)에 Enter를 확인해요
            if (e.key === "Enter") finishLine(value);
          }}
          onPaste={(e) => e.preventDefault()}
          onDrop={(e) => e.preventDefault()}
          className="field text-lg"
          placeholder="여기에 따라 치고 Enter"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          enterKeyHint="next"
          aria-label="따라 칠 곳"
        />
        <p className="text-xs text-muted-foreground">다음 문장: {targets[index + 1] ?? "마지막 문장이에요!"}</p>
      </div>
    </div>
  );
}

/** 목표 문장 위에 맞은 글자는 초록, 틀린 글자는 빨강 */
function Compare({ text, typed, live = false }: { text: string; typed: string; live?: boolean }) {
  const t = [...text];
  const y = [...typed];
  return (
    <>
      {t.map((ch, i) => {
        const typedCh = y[i];
        // 마지막 글자는 아직 조합 중일 수 있어서 판정하지 않아요
        const pending = live && i === y.length - 1;
        const cls =
          typedCh === undefined || pending
            ? live && i === y.length
              ? "underline decoration-primary decoration-2 underline-offset-4"
              : ""
            : typedCh === ch
              ? "text-[#30a46c]"
              : "rounded bg-hot-soft text-hot";
        return (
          <span key={i} className={cls}>
            {ch}
          </span>
        );
      })}
      {!live && y.length > t.length && <span className="text-hot line-through">{y.slice(t.length).join("")}</span>}
    </>
  );
}
