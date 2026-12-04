/**
 * 스도쿠 문제 만들기 (브라우저에서 바로 만듦)
 * 1) 빈 판을 무작위로 꽉 채워 정답을 만들고
 * 2) 답이 하나뿐인 동안 칸을 하나씩 비워 문제를 만듭니다.
 * 같은 씨앗(seed)이면 언제나 같은 문제가 나와서, '오늘의 스도쿠'는 모두 같은 문제를 풀어요.
 */

export type Level = "easy" | "normal" | "hard";

/** 남길 숫자 개수 (적을수록 어려움) */
const CLUES: Record<Level, number> = { easy: 40, normal: 32, hard: 26 };

export function seededRandom(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const box = (i: number) => Math.floor(Math.floor(i / 9) / 3) * 3 + Math.floor((i % 9) / 3);

/** 판의 빈칸(0)을 채우는 방법 수를 limit 개까지만 셉니다. fill 이 있으면 첫 답을 거기에 채움 */
function solve(board: number[], limit: number, rand?: () => number): number {
  const rows = new Array(9).fill(0);
  const cols = new Array(9).fill(0);
  const boxes = new Array(9).fill(0);
  for (let i = 0; i < 81; i++) {
    const v = board[i];
    if (v) {
      const bit = 1 << v;
      rows[Math.floor(i / 9)] |= bit;
      cols[i % 9] |= bit;
      boxes[box(i)] |= bit;
    }
  }
  let count = 0;
  const go = (): boolean => {
    // 후보가 가장 적은 빈칸부터
    let best = -1;
    let bestMask = 0;
    let bestCount = 10;
    for (let i = 0; i < 81; i++) {
      if (board[i]) continue;
      const mask = ~(rows[Math.floor(i / 9)] | cols[i % 9] | boxes[box(i)]) & 0x3fe;
      let n = 0;
      for (let m = mask; m; m &= m - 1) n++;
      if (n < bestCount) {
        best = i;
        bestMask = mask;
        bestCount = n;
        if (n <= 1) break;
      }
    }
    if (best === -1) {
      count++;
      return count >= limit;
    }
    const digits: number[] = [];
    for (let d = 1; d <= 9; d++) if (bestMask & (1 << d)) digits.push(d);
    if (rand) {
      for (let k = digits.length - 1; k > 0; k--) {
        const j = Math.floor(rand() * (k + 1));
        [digits[k], digits[j]] = [digits[j], digits[k]];
      }
    }
    const r = Math.floor(best / 9);
    const c = best % 9;
    const b = box(best);
    for (const d of digits) {
      const bit = 1 << d;
      board[best] = d;
      rows[r] |= bit;
      cols[c] |= bit;
      boxes[b] |= bit;
      if (go()) return true;
      rows[r] &= ~bit;
      cols[c] &= ~bit;
      boxes[b] &= ~bit;
      board[best] = 0;
    }
    return false;
  };
  go();
  return count;
}

export type Puzzle = { puzzle: number[]; solution: number[] };

export function makePuzzle(level: Level, seed: number): Puzzle {
  const rand = seededRandom(seed);
  const solution = new Array(81).fill(0);
  solve(solution, 1, rand);
  const puzzle = [...solution];
  const order = Array.from({ length: 81 }, (_, i) => i);
  for (let k = order.length - 1; k > 0; k--) {
    const j = Math.floor(rand() * (k + 1));
    [order[k], order[j]] = [order[j], order[k]];
  }
  let clues = 81;
  for (const i of order) {
    if (clues <= CLUES[level]) break;
    const keep = puzzle[i];
    puzzle[i] = 0;
    if (solve([...puzzle], 2) !== 1) puzzle[i] = keep;
    else clues--;
  }
  return { puzzle, solution };
}

/** 한국 시간 기준 오늘 (예: 2026-12-04) */
export function kstToday() {
  return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
}

/** 날짜 → 오늘의 스도쿠 씨앗 */
export function daySeed(day: string) {
  return Number(day.replaceAll("-", "")) * 7 + 13;
}
