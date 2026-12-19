"use client";

import { RotateCcw, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { MascotFigure } from "@/components/community/mascot-figure";
import { getDeviceSeed } from "@/lib/fun/device-seed";
import { getFortune, zodiacOfYear, type Fortune } from "@/lib/fun/fortune";
import { kstDateString } from "@/lib/fun/random";
import { FortuneCard } from "./fortune-card";
import { ShareButton } from "./share-button";

const YEAR_KEY = "fortune-birth-year";

/** 내 오늘 운세 뽑기: 같은 날 다시 뽑아도 같은 결과가 나와요. */
export function FortuneDraw() {
  const [year, setYear] = useState("");
  const [result, setResult] = useState<{ fortune: Fortune; day: string } | null>(null);
  const [shaking, setShaking] = useState(false);

  useEffect(() => {
    // 저장해 둔 출생 연도를 불러와요. (브라우저에만 저장)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setYear(localStorage.getItem(YEAR_KEY) ?? "");
  }, []);

  const draw = () => {
    const validYear = /^(19|20)\d{2}$/.test(year) ? year : "";
    if (validYear) localStorage.setItem(YEAR_KEY, validYear);
    setShaking(true);
    setTimeout(() => {
      const day = kstDateString();
      setResult({ fortune: getFortune(day, `me:${getDeviceSeed()}:${validYear}`), day });
      setShaking(false);
    }, 900);
  };

  const zodiac = /^(19|20)\d{2}$/.test(year) ? zodiacOfYear(Number(year)) : null;

  if (!result) {
    return (
      <div className="card flex flex-col items-center gap-4 p-6 text-center">
        <MascotFigure level={5} className={`size-28 ${shaking ? "animate-[fortune-shake_0.3s_ease-in-out_infinite]" : ""}`} />
        <p className="text-sm text-muted-foreground">
          {shaking ? "뭉치가 운세를 뽑고 있어요..." : "태어난 해를 넣으면 띠도 알려 드려요. 비워 둬도 괜찮아요."}
        </p>
        <div className="flex w-full max-w-xs gap-2">
          <input
            inputMode="numeric"
            maxLength={4}
            value={year}
            onChange={(event) => setYear(event.target.value.replace(/\D/g, ""))}
            placeholder="예: 1995"
            aria-label="태어난 해"
            className="field text-center"
          />
          <button type="button" onClick={draw} disabled={shaking} className="btn btn-primary shrink-0">
            <Sparkles className="size-4" /> 운세 뽑기
          </button>
        </div>
        {zodiac && (
          <p className="text-sm">
            {zodiac.emoji} <b>{zodiac.name}</b>이시군요!
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="card space-y-4 p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <MascotFigure level={5} className="size-14 shrink-0" />
        <div>
          <p className="text-xs font-semibold text-primary">{result.day.replaceAll("-", ".")} 나의 운세</p>
          <h2 className="text-lg font-extrabold">{zodiac ? `${zodiac.emoji} ${zodiac.name} ` : ""}오늘의 뭉치 운세</h2>
        </div>
      </div>
      <FortuneCard fortune={result.fortune} />
      <div className="flex flex-wrap gap-2">
        <ShareButton
          title="오늘의 뭉치 운세"
          text={`오늘 내 운세는 ${result.fortune.score}점! 행운의 메뉴는 ${result.fortune.food}래요. 너도 뽑아 봐!`}
          path="/fortune"
        />
        <button type="button" onClick={() => setResult(null)} className="btn btn-ghost">
          <RotateCcw className="size-4" /> 처음으로
        </button>
      </div>
      <p className="text-xs text-muted-foreground">하루에 한 가지 운세가 나와요. 내일 또 뽑으러 오세요! (재미로 봐 주세요)</p>
    </div>
  );
}
