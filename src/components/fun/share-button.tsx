"use client";

import { Check, Share2 } from "lucide-react";
import { useState } from "react";

/** 휴대폰에서는 공유 창을, 컴퓨터에서는 주소 복사를 해 줘요. */
export function ShareButton({ title, text, path, className = "" }: { title: string; text: string; path?: string; className?: string }) {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = new URL(path ?? window.location.pathname, window.location.origin).toString();
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch {
        // 사용자가 공유 창을 닫은 경우: 아무것도 안 해요.
        return;
      }
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("이 주소를 복사해 주세요", url);
    }
  };

  return (
    <button type="button" onClick={share} className={`btn btn-outline ${className}`}>
      {copied ? <Check className="size-4" /> : <Share2 className="size-4" />}
      {copied ? "복사했어요" : "공유하기"}
    </button>
  );
}
