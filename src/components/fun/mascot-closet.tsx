"use client";

import { Check, Lock, Save } from "lucide-react";
import { useState, useTransition } from "react";
import { saveMascot } from "@/app/me/actions";
import { lookFromItems, MASCOT_ITEMS, type MascotCollection, type MascotItemId, toggleItem } from "@/lib/mascot-items";
import { LookFigure } from "./look-figure";

/** 마이페이지의 뭉치 꾸미기 도감 */
export function MascotCloset({ collection }: { collection: MascotCollection }) {
  const [equipped, setEquipped] = useState<MascotItemId[]>(collection.equipped);
  const [saved, setSaved] = useState<MascotItemId[]>(collection.equipped);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const unlocked = new Set(collection.unlocked);
  const dirty = [...equipped].sort().join() !== [...saved].sort().join();

  const save = () =>
    startTransition(async () => {
      const result = await saveMascot(equipped);
      if ("error" in result) {
        setMessage(result.error ?? "");
        return;
      }
      setSaved(equipped);
      setMessage("저장했어요!");
      setTimeout(() => setMessage(""), 2000);
    });

  return (
    <section id="mascot" className="card scroll-mt-28 space-y-4 p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold">내 뭉치 꾸미기</h2>
        <span className="text-xs text-muted-foreground">
          모은 아이템 {collection.unlocked.length} / {MASCOT_ITEMS.length}
        </span>
      </div>
      <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start">
        <div className="grid size-36 shrink-0 place-items-center rounded-3xl bg-gradient-to-br from-primary-soft to-muted">
          <LookFigure look={lookFromItems(equipped)} className="size-28" />
        </div>
        <ul className="grid w-full grid-cols-3 gap-2 sm:grid-cols-4">
          {MASCOT_ITEMS.map((item) => {
            const owned = unlocked.has(item.id);
            const on = equipped.includes(item.id);
            const value = item.stat ? collection.stats[item.stat] : 0;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  disabled={!owned}
                  onClick={() => setEquipped((current) => toggleItem(current, item.id))}
                  title={owned ? item.name : `${item.how} (${Math.min(value, item.goal ?? 0)}/${item.goal})`}
                  className={`relative flex w-full flex-col items-center rounded-xl border-2 px-1 pb-1.5 pt-1 text-center transition-colors ${
                    on ? "border-primary bg-primary-soft" : "border-border"
                  } ${owned ? "hover:border-primary" : "opacity-60"}`}
                >
                  <LookFigure look={lookFromItems(item.id === "sprout" ? ["sprout"] : [item.id])} className={`size-11 ${owned ? "" : "grayscale"}`} />
                  <span className="text-[11px] font-semibold leading-tight">{item.name}</span>
                  {owned ? (
                    on && <Check className="absolute right-1 top-1 size-3.5 text-primary" />
                  ) : (
                    <span className="flex items-center gap-0.5 text-[10px] leading-tight text-muted-foreground">
                      <Lock className="size-2.5" />
                      {item.how}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="flex items-center justify-end gap-3">
        {message && <span className="text-sm text-primary">{message}</span>}
        <button type="button" onClick={save} disabled={!dirty || pending} className="btn btn-primary">
          <Save className="size-4" /> {pending ? "저장 중..." : "이대로 저장"}
        </button>
      </div>
    </section>
  );
}
