"use client";

import { Eraser, Lightbulb, PencilLine, RotateCcw, Timer, Undo2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { formatDuration } from "@/lib/games";
import { daySeed, kstToday, type Level, makePuzzle } from "@/lib/sudoku";
import { ScoreResult } from "./score-result";

type Mode = "daily" | Level;
const MODES: { id: Mode; label: string }[] = [
  { id: "daily", label: "오늘의 스도쿠" },
  { id: "easy", label: "쉬움" },
  { id: "normal", label: "보통" },
  { id: "hard", label: "어려움" },
];

type Game = {
  mode: Mode;
  day: string;
  puzzle: number[];
  solution: number[];
  values: number[];
  notes: number[]; // 칸마다 후보 숫자 비트
  elapsed: number; // 지금까지 걸린 시간(ms), 멈춰 있을 때 기준
  since: number; // 시간이 흐르기 시작한 시각 (0이면 멈춤)
  hints: number;
};

const SAVE_KEY = "sudoku:save";
const clock = () => Date.now();

function newGame(mode: Mode): Game {
  const day = kstToday();
  const level: Level = mode === "daily" ? "normal" : mode;
  const seed = mode === "daily" ? daySeed(day) : Math.floor(Math.random() * 2 ** 31);
  const { puzzle, solution } = makePuzzle(level, seed);
  return { mode, day, puzzle, solution, values: [...puzzle], notes: new Array(81).fill(0), elapsed: 0, since: 0, hints: 0 };
}

function loadSaved(mode: Mode): Game | null {
  try {
    const raw = localStorage.getItem(`${SAVE_KEY}:${mode}`);
    if (!raw) return null;
    const game = JSON.parse(raw) as Game;
    if (mode === "daily" && game.day !== kstToday()) return null;
    return game;
  } catch {
    return null;
  }
}

const isDone = (g: Game) => g.values.every((v, i) => v === g.solution[i]);
/** 흐른 시간을 elapsed 에 합쳐 둔 모습 */
const settle = (g: Game, at: number): Game => (g.since ? { ...g, elapsed: g.elapsed + Math.max(0, at - g.since), since: 0 } : g);

function save(game: Game) {
  try {
    localStorage.setItem(`${SAVE_KEY}:${game.mode}`, JSON.stringify(settle(game, clock())));
  } catch {
    // 저장이 막혀 있어도 게임은 계속돼요
  }
}

const sameBox = (a: number, b: number) =>
  Math.floor(a / 27) === Math.floor(b / 27) && Math.floor((a % 9) / 3) === Math.floor((b % 9) / 3);
const related = (a: number, b: number) => Math.floor(a / 9) === Math.floor(b / 9) || a % 9 === b % 9 || sameBox(a, b);

/** 스도쿠: 오늘의 문제(순위표) + 쉬움·보통·어려움 연습 */
export function SudokuGame() {
  const [mode, setMode] = useState<Mode>("daily");
  const [game, setGame] = useState<Game | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [noteMode, setNoteMode] = useState(false);
  const [now, setNow] = useState(0);
  const [round, setRound] = useState(0);
  const history = useRef<{ values: number[]; notes: number[] }[]>([]);

  const solved = !!game && isDone(game);
  const elapsed = game ? game.elapsed + (game.since ? Math.max(0, now - game.since) : 0) : 0;

  // 모드를 바꾸면 저장해 둔 판을 이어서 하거나 새 판을 만들어요. (문제 만들기는 브라우저에서만)
  const open = useCallback((next: Mode) => {
    setTimeout(() => {
      const loaded = loadSaved(next) ?? newGame(next);
      const g = { ...loaded, since: isDone(loaded) ? 0 : clock() };
      history.current = [];
      setMode(next);
      setGame(g);
      setSelected(null);
      setNow(clock());
    }, 0);
  }, []);

  useEffect(() => {
    open("daily");
  }, [open]);

  useEffect(() => {
    if (!game || solved) return;
    const id = setInterval(() => setNow(clock()), 500);
    return () => clearInterval(id);
  }, [game, solved]);

  // 화면을 떠날 때도 진행 상황 저장
  const gameRef = useRef(game);
  useEffect(() => {
    gameRef.current = game;
  }, [game]);
  useEffect(() => {
    const persist = () => {
      const g = gameRef.current;
      if (g) save(g);
    };
    const onHide = () => {
      if (document.visibilityState === "hidden") persist();
    };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", persist);
    return () => {
      persist();
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", persist);
    };
  }, [mode]);

  const update = useCallback(
    (change: (g: Game) => Partial<Game>) => {
      setGame((g) => {
        if (!g) return g;
        history.current.push({ values: g.values, notes: g.notes });
        if (history.current.length > 200) history.current.shift();
        let next = { ...g, ...change(g) };
        if (isDone(next)) {
          // 다 풀었어요: 시간 확정
          next = settle(next, clock());
          if (g.mode === "daily" && g.hints === 0) setRound((r) => r + 1);
        }
        save(next);
        return next;
      });
    },
    [],
  );

  const input = useCallback(
    (digit: number) => {
      if (!game || selected === null || solved || game.puzzle[selected]) return;
      const i = selected;
      if (noteMode && digit) {
        if (game.values[i]) return;
        update((g) => {
          const notes = [...g.notes];
          notes[i] ^= 1 << digit;
          return { notes };
        });
        return;
      }
      update((g) => {
        const values = [...g.values];
        values[i] = values[i] === digit ? 0 : digit;
        const notes = [...g.notes];
        notes[i] = 0;
        // 같은 줄·칸의 메모에서 그 숫자를 지워 줘요
        if (values[i]) for (let k = 0; k < 81; k++) if (related(i, k)) notes[k] &= ~(1 << digit);
        return { values, notes };
      });
    },
    [game, selected, solved, noteMode, update],
  );

  const undo = () => {
    const last = history.current.pop();
    if (!last || !game || solved) return;
    setGame({ ...game, values: last.values, notes: last.notes });
  };

  const hint = () => {
    if (!game || solved) return;
    const target = selected !== null && game.values[selected] !== game.solution[selected] ? selected : game.values.findIndex((v, i) => v !== game.solution[i]);
    if (target < 0) return;
    setSelected(target);
    update((g) => {
      const values = [...g.values];
      values[target] = g.solution[target];
      const notes = [...g.notes];
      notes[target] = 0;
      return { values, notes, hints: g.hints + 1 };
    });
  };

  // 키보드: 숫자, 화살표, 지우기
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      if (/^[1-9]$/.test(e.key)) input(Number(e.key));
      else if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") input(0);
      else if (e.key.startsWith("Arrow") && selected !== null) {
        const r = Math.floor(selected / 9);
        const c = selected % 9;
        const move = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key] ?? [0, 0];
        setSelected(((r + move[0] + 9) % 9) * 9 + ((c + move[1] + 9) % 9));
      } else if (e.key === "n" || e.key === "N") setNoteMode((m) => !m);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [input, selected]);

  const restart = () => {
    if (!game) return;
    if (game.mode === "daily") {
      // 오늘의 스도쿠는 같은 문제를 처음부터 (시간 기록은 이어서)
      update((g) => ({ values: [...g.puzzle], notes: new Array(81).fill(0) }));
      return;
    }
    try {
      localStorage.removeItem(`${SAVE_KEY}:${game.mode}`);
    } catch {}
    const g = { ...newGame(game.mode), since: clock() };
    history.current = [];
    setGame(g);
    setSelected(null);
    setNow(clock());
  };

  const selectedValue = game && selected !== null ? game.values[selected] : 0;
  const counts = new Array(10).fill(0);
  game?.values.forEach((v, i) => {
    if (v && v === game.solution[i]) counts[v]++;
  });

  return (
    <div className="mx-auto max-w-md space-y-3">
      <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => m.id !== mode && open(m.id)}
            className={`btn shrink-0 rounded-full px-3 py-1.5 text-[13px] ${m.id === mode ? "btn-primary" : "btn-outline"}`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between text-sm">
        <span className="inline-flex items-center gap-1 font-bold tabular-nums">
          <Timer className="size-4 text-primary" /> {formatDuration(elapsed)}
        </span>
        <span className="text-xs text-muted-foreground">
          {mode === "daily" ? (game ? `${Number(game.day.slice(5, 7))}월 ${Number(game.day.slice(8))}일 · 보통` : "") : "연습 · 기록 안 남음"}
          {game && game.hints > 0 ? ` · 힌트 ${game.hints}번` : ""}
        </span>
      </div>

      {!game ? (
        <div className="card grid aspect-square place-items-center text-sm text-muted-foreground">문제를 만드는 중…</div>
      ) : (
        <div className="grid aspect-square select-none grid-cols-9 overflow-hidden rounded-xl border-2 border-foreground/70 bg-surface">
          {game.values.map((v, i) => {
            const given = !!game.puzzle[i];
            const wrong = !!v && v !== game.solution[i];
            const isSel = i === selected;
            const highlight = selected !== null && related(i, selected);
            const same = !!selectedValue && v === selectedValue;
            const r = Math.floor(i / 9);
            const c = i % 9;
            return (
              <button
                key={i}
                type="button"
                onClick={() => setSelected(i)}
                aria-label={`${r + 1}행 ${c + 1}열 ${v || "빈칸"}`}
                className={`relative grid touch-manipulation place-items-center border-border text-[clamp(1rem,5.4vw,1.6rem)] leading-none ${
                  c % 3 === 2 && c < 8 ? "border-r-2 border-r-foreground/60" : c < 8 ? "border-r" : ""
                } ${r % 3 === 2 && r < 8 ? "border-b-2 border-b-foreground/60" : r < 8 ? "border-b" : ""} ${
                  isSel ? "bg-primary/25" : same ? "bg-primary/15" : highlight ? "bg-primary-soft" : ""
                } ${wrong ? "text-hot" : given ? "font-bold text-foreground" : "font-semibold text-primary"}`}
              >
                {v ? (
                  v
                ) : game.notes[i] ? (
                  <span className="grid size-full grid-cols-3 p-[2px] text-[clamp(0.45rem,2.1vw,0.65rem)] font-medium leading-none text-muted-foreground">
                    {Array.from({ length: 9 }, (_, k) => (
                      <span key={k} className="grid place-items-center">
                        {game.notes[i] & (1 << (k + 1)) ? k + 1 : ""}
                      </span>
                    ))}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      )}

      {solved && game ? (
        <div className="card p-5">
          {game.mode === "daily" && game.hints === 0 ? (
            <ScoreResult game="sudoku" score={game.elapsed} round={round || 1} onRetry={() => open("easy")} title="오늘의 스도쿠 완료!" />
          ) : (
            <div className="flex flex-col items-center gap-2 text-center">
              <p className="text-sm font-semibold text-muted-foreground">다 풀었어요!</p>
              <p className="text-4xl font-black tracking-tight">{formatDuration(game.elapsed)}</p>
              {game.mode === "daily" && <p className="text-xs text-muted-foreground">힌트를 써서 순위표에는 안 올라가요.</p>}
              <button type="button" onClick={game.mode === "daily" ? () => open("normal") : restart} className="btn btn-primary mt-1">
                <RotateCcw className="size-4" /> 새 문제
              </button>
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-9 gap-1">
            {Array.from({ length: 9 }, (_, k) => k + 1).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => input(d)}
                disabled={counts[d] >= 9}
                className="grid h-12 touch-manipulation place-items-center rounded-lg bg-primary-soft text-xl font-bold text-primary transition-colors active:bg-primary/30 disabled:opacity-30"
              >
                {d}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-4 gap-2 text-xs">
            <button type="button" onClick={undo} className="btn btn-outline flex-col gap-0.5 py-2">
              <Undo2 className="size-4" /> 되돌리기
            </button>
            <button type="button" onClick={() => input(0)} className="btn btn-outline flex-col gap-0.5 py-2">
              <Eraser className="size-4" /> 지우기
            </button>
            <button
              type="button"
              onClick={() => setNoteMode((m) => !m)}
              aria-pressed={noteMode}
              className={`btn flex-col gap-0.5 py-2 ${noteMode ? "btn-primary" : "btn-outline"}`}
            >
              <PencilLine className="size-4" /> 메모 {noteMode ? "켬" : "끔"}
            </button>
            <button type="button" onClick={hint} className="btn btn-outline flex-col gap-0.5 py-2">
              <Lightbulb className="size-4" /> 힌트
            </button>
          </div>
          <button type="button" onClick={restart} className="mx-auto block text-xs text-muted-foreground underline underline-offset-2">
            {mode === "daily" ? "처음부터 다시" : "새 문제로 바꾸기"}
          </button>
        </>
      )}
    </div>
  );
}
