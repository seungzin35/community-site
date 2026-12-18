import { type MascotLook, mascotSvgWithLook } from "@/components/guide/mascot";

/** 꾸민 뭉치 그림 (서버·브라우저 공용) */
export function LookFigure({ look, className = "" }: { look: MascotLook; className?: string }) {
  return <span className={`block ${className}`} dangerouslySetInnerHTML={{ __html: mascotSvgWithLook(look) }} />;
}
