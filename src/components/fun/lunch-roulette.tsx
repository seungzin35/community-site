"use client";

import { Dices, PenLine, Shuffle } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { LUNCH_CATEGORIES, menusOf, type LunchCategory } from "@/lib/fun/lunch";
import { ShareButton } from "./share-button";

const SLICES = 8;
const COLORS = ["#8f8ff7", "#f9a8d4", "#fde68a", "#86efac", "#7dd3fc", "#fdba74", "#c4b5fd", "#fca5a5"];

function shuffle<T>(list: T[]) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** 돌림판 한 칸의 모양 (가운데 60,60 반지름 56) */
function slicePath(index: number) {
  const angle = (Math.PI * 2) / SLICES;
  const start = index * angle - Math.PI / 2;
  const end = start + angle;
  const point = (a: number) => `${60 + 56 * Math.cos(a)} ${60 + 56 * Math.sin(a)}`;
  return `M60 60L${point(start)}A56 56 0 0 1 ${point(end)}z`;
}

export function LunchRoulette() {
  const [category, setCategory] = useState<LunchCategory>("전체");
  const [seed, setSeed] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  // 처음 그릴 때는 앞에서부터, 섞기를 누르면 무작위로 8개를 골라요.
  const menus = useMemo(() => {
    const all = menusOf(category);
    return (seed === 0 ? all : shuffle(all)).slice(0, SLICES);
  }, [category, seed]);

  const spin = () => {
    if (spinning) return;
    const target = Math.floor(Math.random() * SLICES);
    const sliceAngle = 360 / SLICES;
    // 바늘은 맨 위에 있어요. target 칸의 가운데가 위로 오게 돌려요.
    const goal = 360 - (target * sliceAngle + sliceAngle / 2);
    const base = rotation - (rotation % 360);
    setRotation(base + 360 * 5 + goal);
    setSpinning(true);
    setResult(null);
    setTimeout(() => {
      setSpinning(false);
      setResult(menus[target]);
    }, 4200);
  };

  const changeCategory = (next: LunchCategory) => {
    setCategory(next);
    setSeed((value) => value + 1);
    setResult(null);
  };

  return (
    <div className="card space-y-5 p-5 sm:p-6">
      <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1">
        {LUNCH_CATEGORIES.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => changeCategory(item)}
            disabled={spinning}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors ${
              item === category ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="relative mx-auto w-full max-w-[300px]">
        <div className="absolute left-1/2 top-[-6px] z-10 -translate-x-1/2 text-3xl drop-shadow" aria-hidden>
          ▼
        </div>
        <svg
          viewBox="0 0 120 120"
          className="w-full drop-shadow-md"
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: spinning ? "transform 4s cubic-bezier(0.17, 0.67, 0.12, 0.99)" : "none",
          }}
          role="img"
          aria-label={`메뉴 돌림판: ${menus.join(", ")}`}
        >
          {menus.map((menu, index) => {
            const mid = ((index + 0.5) * 360) / SLICES;
            return (
              <g key={`${menu}-${index}`}>
                <path d={slicePath(index)} fill={COLORS[index % COLORS.length]} stroke="#fff" strokeWidth="1" />
                <text
                  x="60"
                  y="22"
                  transform={`rotate(${mid} 60 60)`}
                  textAnchor="middle"
                  fontSize={menu.length > 4 ? 5.2 : 6.4}
                  fontWeight="700"
                  fill="#1e1b4b"
                >
                  {menu}
                </text>
              </g>
            );
          })}
          <circle cx="60" cy="60" r="9" fill="#fff" stroke="#5b5bd6" strokeWidth="2" />
          <text x="60" y="62.5" textAnchor="middle" fontSize="6" fontWeight="800" fill="#5b5bd6">
            GO
          </text>
        </svg>
      </div>

      <div className="flex justify-center gap-2">
        <button type="button" onClick={spin} disabled={spinning} className="btn btn-primary px-6">
          <Dices className="size-4" /> {spinning ? "돌아가는 중..." : "돌리기"}
        </button>
        <button type="button" onClick={() => setSeed((value) => value + 1)} disabled={spinning} className="btn btn-outline">
          <Shuffle className="size-4" /> 메뉴 섞기
        </button>
      </div>

      {result && (
        <div className="space-y-3 rounded-2xl bg-primary-soft p-4 text-center">
          <p className="text-sm text-muted-foreground">오늘 점심은</p>
          <p className="text-3xl font-extrabold text-primary">{result}</p>
          <p className="text-sm">뭉치가 골라 줬으니 맛있을 거예요!</p>
          <div className="flex flex-wrap justify-center gap-2">
            <ShareButton title="점심 메뉴 룰렛" text={`오늘 점심은 ${result}! 뭉치네 룰렛이 골라 줬어요.`} path="/lunch" />
            <Link href="/b/free/write" className="btn btn-ghost">
              <PenLine className="size-4" /> 먹고 후기 남기기
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
