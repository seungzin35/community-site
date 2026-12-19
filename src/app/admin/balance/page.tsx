import type { Metadata } from "next";
import { connection } from "next/server";
import { deleteBalanceQuestion, setBalanceActive } from "@/app/admin/actions";
import { Badge, Empty, Section } from "@/components/admin-ui";
import { BalanceForm } from "@/components/balance-form";
import { ConfirmButton } from "@/components/confirm-button";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "밸런스게임 관리" };

type Row = { id: number; option_a: string; option_b: string; count_a: number; count_b: number; is_active: boolean };

export default async function AdminBalancePage() {
  await connection();
  const supabase = await createClient();
  const { data } = await supabase
    .from("balance_questions")
    .select("id, option_a, option_b, count_a, count_b, is_active")
    .order("id", { ascending: false })
    .limit(500);
  const rows = (data ?? []) as Row[];

  return (
    <div className="space-y-4">
      <Section title="질문 추가">
        <div className="p-4">
          <BalanceForm />
        </div>
      </Section>
      <Section title={`질문 ${rows.length}개`}>
        {rows.length === 0 ? (
          <Empty>아직 질문이 없어요.</Empty>
        ) : (
          <ul className="divide-y divide-border">
            {rows.map((row) => (
              <li key={row.id} className="flex flex-wrap items-center gap-2 px-4 py-3 text-sm">
                <span className="min-w-0 flex-1 break-words">
                  {row.option_a} <b className="text-muted-foreground">vs</b> {row.option_b}
                  <span className="ml-2 text-xs text-muted-foreground tabular-nums">
                    {row.count_a} : {row.count_b}
                  </span>
                </span>
                {!row.is_active && <Badge>숨김</Badge>}
                <div className="flex gap-1.5">
                  <form action={setBalanceActive}>
                    <input type="hidden" name="id" value={row.id} />
                    <input type="hidden" name="active" value={String(!row.is_active)} />
                    <ConfirmButton>{row.is_active ? "숨기기" : "보이기"}</ConfirmButton>
                  </form>
                  <form action={deleteBalanceQuestion}>
                    <input type="hidden" name="id" value={row.id} />
                    <ConfirmButton danger confirm="이 질문과 투표 기록을 지울까요?">
                      삭제
                    </ConfirmButton>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}
