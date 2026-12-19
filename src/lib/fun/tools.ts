/** 생활 계산기 목록 (허브, 사이트맵, 메뉴 공용) */
export const TOOLS = [
  {
    id: "salary",
    name: "연봉 실수령액 계산기",
    emoji: "💰",
    summary: "연봉을 넣으면 4대보험·세금 빼고 매달 받는 돈",
    title: "연봉 실수령액 계산기 2026 - 월급 실수령액 표",
    description:
      "2026년 4대보험 요율(국민연금 4.75%, 건강보험 3.595%)을 반영한 연봉 실수령액 계산기. 연봉을 넣으면 매달 받는 월급과 공제 내역을 바로 보여 드려요.",
  },
  {
    id: "dday",
    name: "D-day 계산기",
    emoji: "📅",
    summary: "날짜까지 며칠 남았는지, 며칠 지났는지",
    title: "D-day 계산기 - 날짜 계산, 며칠 남았는지 세기",
    description:
      "원하는 날짜까지 며칠 남았는지, 사귄 지 며칠째인지 바로 계산해요. 100일·200일·1년 기념일 날짜도 함께 알려 드려요.",
  },
  {
    id: "age",
    name: "만 나이 계산기",
    emoji: "🎂",
    summary: "생일만 넣으면 만 나이·연 나이·띠까지",
    title: "만 나이 계산기 - 생년월일로 만 나이, 띠 계산",
    description:
      "생년월일을 넣으면 오늘 기준 만 나이와 연 나이, 띠, 다음 생일까지 남은 날을 계산해 드려요. 만 나이 통일법 기준.",
  },
  {
    id: "pyeong",
    name: "평수 계산기",
    emoji: "🏠",
    summary: "㎡ ↔ 평 바로 바꾸기",
    title: "평수 계산기 - 제곱미터 평 변환 (㎡ → 평)",
    description:
      "아파트 전용면적 ㎡를 평으로, 평을 ㎡로 바로 바꿔 드려요. 59㎡, 84㎡ 같은 자주 쓰는 면적의 평수 표도 함께 볼 수 있어요.",
  },
] as const;

export type ToolId = (typeof TOOLS)[number]["id"];

export function getTool(id: ToolId) {
  return TOOLS.find((tool) => tool.id === id)!;
}

export function toolMetadata(id: ToolId) {
  const tool = getTool(id);
  return {
    title: tool.title,
    description: tool.description,
    alternates: { canonical: `/tools/${id}` },
    openGraph: { type: "website" as const, locale: "ko_KR", siteName: "뭉치네", title: tool.title, description: tool.description, url: `/tools/${id}` },
  };
}
