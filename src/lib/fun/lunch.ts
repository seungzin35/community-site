/** 점심 메뉴 룰렛에 들어가는 메뉴들 */
export const LUNCH_MENUS = {
  한식: ["김치찌개", "된장찌개", "제육볶음", "비빔밥", "불고기", "순두부찌개", "부대찌개", "국밥", "칼국수", "냉면", "닭갈비", "갈비탕", "육개장", "보쌈", "김치볶음밥"],
  중식: ["짜장면", "짬뽕", "탕수육", "볶음밥", "마라탕", "마파두부", "울면", "깐풍기", "양장피", "유린기"],
  일식: ["초밥", "돈가스", "우동", "라멘", "규동", "카레", "가츠동", "소바", "오므라이스", "텐동"],
  양식: ["파스타", "피자", "햄버거", "스테이크", "리조또", "샌드위치", "샐러드", "그라탕", "타코", "브런치"],
  분식: ["떡볶이", "김밥", "라면", "순대", "튀김", "쫄면", "만두", "어묵", "라볶이", "주먹밥"],
  아시안: ["쌀국수", "팟타이", "분짜", "나시고랭", "똠얌꿍", "반미", "커리", "월남쌈"],
} as const;

export type LunchCategory = keyof typeof LUNCH_MENUS | "전체";

export const LUNCH_CATEGORIES: LunchCategory[] = ["전체", "한식", "중식", "일식", "양식", "분식", "아시안"];

export function menusOf(category: LunchCategory): string[] {
  if (category === "전체") return Object.values(LUNCH_MENUS).flat();
  return [...LUNCH_MENUS[category]];
}
