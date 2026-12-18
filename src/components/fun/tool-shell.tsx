import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { getTool, TOOLS, type ToolId } from "@/lib/fun/tools";

/** 계산기 페이지 공통 틀: 제목, 본문, 다른 계산기 링크 */
export function ToolShell({ id, children, note }: { id: ToolId; children: React.ReactNode; note?: React.ReactNode }) {
  const tool = getTool(id);
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center gap-2">
        <Link href="/tools" className="btn btn-ghost -ml-2 px-2" aria-label="생활 계산기 목록">
          <ChevronLeft className="size-5" />
        </Link>
        <span className="text-3xl" aria-hidden>
          {tool.emoji}
        </span>
        <div>
          <h1 className="text-xl font-extrabold tracking-tight">{tool.name}</h1>
          <p className="text-sm text-muted-foreground">{tool.summary}</p>
        </div>
      </div>
      {children}
      {note && <div className="card space-y-2 p-5 text-sm leading-relaxed text-muted-foreground">{note}</div>}
      <nav className="flex flex-wrap gap-2" aria-label="다른 계산기">
        {TOOLS.filter((other) => other.id !== id).map((other) => (
          <Link key={other.id} href={`/tools/${other.id}`} className="btn btn-outline text-sm">
            {other.emoji} {other.name}
          </Link>
        ))}
      </nav>
    </div>
  );
}
