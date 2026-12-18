import { Coins, Compass, Gift, Heart, Soup, Sparkles, Stethoscope } from "lucide-react";
import { type Fortune, scoreStars } from "@/lib/fun/fortune";

/** 운세 한 장 (내 운세, 띠별 운세 공용) */
export function FortuneCard({ fortune, compact = false }: { fortune: Fortune; compact?: boolean }) {
  const rows = [
    { icon: <Coins className="size-4" />, label: "재물", text: fortune.money },
    { icon: <Heart className="size-4" />, label: "관계", text: fortune.love },
    { icon: <Stethoscope className="size-4" />, label: "건강", text: fortune.health },
  ];
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="text-lg tracking-wider text-[#e8a317]" aria-label={`운세 점수 ${fortune.score}점`}>
          {scoreStars(fortune.score)}
        </span>
        <span className="text-sm font-bold text-primary">{fortune.score}점</span>
      </div>
      <p className="text-[15px] font-semibold leading-relaxed">{fortune.overall}</p>
      <ul className="space-y-1.5 text-sm">
        {rows.map((row) => (
          <li key={row.label} className="flex gap-2">
            <span className="mt-0.5 shrink-0 text-muted-foreground">{row.icon}</span>
            <span>
              <b className="mr-1">{row.label}</b>
              {row.text}
            </span>
          </li>
        ))}
      </ul>
      {!compact && (
        <div className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
          <Lucky label="행운의 색">
            <span className="inline-block size-3.5 rounded-full border border-border" style={{ background: fortune.color.hex }} />
            {fortune.color.name}
          </Lucky>
          <Lucky label="행운의 메뉴">
            <Soup className="size-3.5" /> {fortune.food}
          </Lucky>
          <Lucky label="행운의 숫자">
            <Sparkles className="size-3.5" /> {fortune.number}
          </Lucky>
          <Lucky label="행운의 방향">
            <Compass className="size-3.5" /> {fortune.direction}
          </Lucky>
        </div>
      )}
      <p className="flex items-center gap-1.5 rounded-xl bg-primary-soft px-3 py-2 text-sm font-medium text-primary">
        <Gift className="size-4 shrink-0" /> 뭉치의 한마디: {fortune.advice}
      </p>
    </div>
  );
}

function Lucky({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl bg-muted px-3 py-2">
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p className="mt-0.5 flex items-center gap-1.5 font-semibold">{children}</p>
    </div>
  );
}
