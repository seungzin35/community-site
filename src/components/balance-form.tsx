"use client";

import { useActionState, useEffect, useRef } from "react";
import { addBalanceQuestions } from "@/app/admin/actions";

/** 관리자: 밸런스게임 질문 추가 (한 줄에 "A / B") */
export function BalanceForm() {
  const [state, action, pending] = useActionState(addBalanceQuestions, undefined);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.message) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={action} className="space-y-2">
      <textarea
        name="questions"
        required
        rows={4}
        placeholder={"한 줄에 하나씩, 두 선택지를 / 로 나눠 주세요.\n예) 부먹 / 찍먹"}
        aria-label="추가할 밸런스게임 질문"
        className="field resize-y"
      />
      <div className="flex flex-wrap items-center justify-end gap-3">
        {state?.error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{state.error}</p>}
        {state?.message && <p className="text-sm text-primary">{state.message}</p>}
        <button type="submit" disabled={pending} className="btn btn-primary">
          {pending ? "추가 중..." : "추가하기"}
        </button>
      </div>
    </form>
  );
}
