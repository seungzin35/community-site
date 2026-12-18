import { MascotFigure } from "@/components/community/mascot-figure";

/** 놀이터 페이지 위쪽의 보라색 머리 부분 */
export function FunHero({
  label,
  title,
  description,
  level = 3,
  children,
}: {
  label: string;
  title: string;
  description: string;
  level?: number;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#5b5bd6] via-[#6e56cf] to-[#8e4ec6] px-5 py-6 text-white shadow-lg shadow-primary/20 sm:px-8">
      <div className="pointer-events-none absolute -right-14 -top-16 size-56 rounded-full bg-white/10 blur-2xl" />
      <div className="relative flex items-center gap-4">
        <MascotFigure level={level} className="size-20 shrink-0" />
        <div className="min-w-0">
          <p className="text-xs font-semibold text-white/85">{label}</p>
          <h1 className="mt-0.5 text-2xl font-extrabold tracking-tight">{title}</h1>
          <p className="mt-1 text-sm text-white/85">{description}</p>
        </div>
      </div>
      {children && <div className="relative mt-4">{children}</div>}
    </section>
  );
}
