import type { MascotLook } from "@/components/guide/mascot";

/**
 * 뭉치 꾸미기 도감의 아이템.
 * 얻는 조건은 DB 함수 mascot_collection() 에 있어요. 조건을 바꾸면 여기 설명과 목표 숫자도 같이 바꿔 주세요.
 */
export type MascotStats = {
  attend_total: number;
  streak: number;
  best_streak: number;
  posts: number;
  comments: number;
  answers: number;
  game_kinds: number;
  likes: number;
  votes: number;
};

export type MascotItemId =
  | "sprout"
  | "flower"
  | "bowtie"
  | "scarf"
  | "glasses"
  | "headphones"
  | "ribbon"
  | "partyHat"
  | "sparkle"
  | "crown"
  | "cape"
  | "rainbow"
  | "wings"
  | "gold";

export type MascotItem = {
  id: MascotItemId;
  name: string;
  how: string;
  stat?: keyof MascotStats;
  goal?: number;
  /** 같은 자리에는 하나만 (머리) */
  slot?: "head";
};

export const MASCOT_ITEMS: MascotItem[] = [
  { id: "sprout", name: "새싹", how: "처음부터 있어요", slot: "head" },
  { id: "flower", name: "꽃 핀", how: "출석 3일", stat: "attend_total", goal: 3 },
  { id: "bowtie", name: "나비넥타이", how: "댓글 5개", stat: "comments", goal: 5 },
  { id: "scarf", name: "목도리", how: "글 3개", stat: "posts", goal: 3 },
  { id: "glasses", name: "동그란 안경", how: "웹게임 3종류 기록", stat: "game_kinds", goal: 3 },
  { id: "headphones", name: "헤드폰", how: "오늘의 질문 답 3번", stat: "answers", goal: 3 },
  { id: "ribbon", name: "리본", how: "7일 연속 출석", stat: "best_streak", goal: 7 },
  { id: "partyHat", name: "고깔모자", how: "밸런스게임 20번 투표 (로그인)", stat: "votes", goal: 20, slot: "head" },
  { id: "sparkle", name: "반짝이", how: "댓글 20개", stat: "comments", goal: 20 },
  { id: "crown", name: "왕관", how: "출석 30일", stat: "attend_total", goal: 30, slot: "head" },
  { id: "cape", name: "망토", how: "글 20개", stat: "posts", goal: 20 },
  { id: "rainbow", name: "무지개", how: "14일 연속 출석", stat: "best_streak", goal: 14 },
  { id: "wings", name: "날개", how: "내 글이 받은 추천 30개", stat: "likes", goal: 30 },
  { id: "gold", name: "황금 몸", how: "출석 100일", stat: "attend_total", goal: 100 },
];

export type MascotCollection = {
  stats: MascotStats;
  unlocked: MascotItemId[];
  equipped: MascotItemId[];
};

/** 입은 아이템 목록 → 그림에 쓰는 모습 */
export function lookFromItems(items: readonly string[]): MascotLook {
  const has = (id: MascotItemId) => items.includes(id);
  return {
    sprout: has("sprout") && !has("crown") && !has("partyHat") ? 2 : 0,
    flower: has("flower"),
    bowtie: has("bowtie"),
    scarf: has("scarf"),
    glasses: has("glasses"),
    headphones: has("headphones"),
    ribbon: has("ribbon"),
    partyHat: has("partyHat"),
    sparkle: has("sparkle"),
    crown: has("crown"),
    cape: has("cape"),
    rainbow: has("rainbow"),
    wings: has("wings"),
    gold: has("gold"),
  };
}

/** 아이템을 입거나 벗기. 머리 자리 아이템은 하나만 쓸 수 있어요. */
export function toggleItem(equipped: MascotItemId[], id: MascotItemId): MascotItemId[] {
  if (equipped.includes(id)) return equipped.filter((item) => item !== id);
  const item = MASCOT_ITEMS.find((entry) => entry.id === id);
  const next = item?.slot === "head" ? equipped.filter((other) => MASCOT_ITEMS.find((e) => e.id === other)?.slot !== "head") : equipped;
  return [...next, id];
}
