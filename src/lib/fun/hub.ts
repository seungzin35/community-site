/** 놀이터 메뉴 (놀이터 첫 화면, 홈, 사이트맵 공용) */
export const FUN_ITEMS = [
  { href: "/fortune", emoji: "🔮", name: "오늘의 뭉치 운세", summary: "하루 한 번, 띠별 운세까지" },
  { href: "/balance", emoji: "⚖️", name: "밸런스게임", summary: "고르면 바로 보이는 투표 결과" },
  { href: "/lunch", emoji: "🍱", name: "점심 메뉴 룰렛", summary: "오늘 뭐 먹지? 돌려 보세요" },
  { href: "/test", emoji: "🧪", name: "나는 어떤 뭉치?", summary: "8문제 성격 유형 테스트" },
  { href: "/attend", emoji: "📮", name: "출석 도장판", summary: "매일 도장 쾅, 아이템 받기" },
  { href: "/me#mascot", emoji: "🎀", name: "뭉치 꾸미기 도감", summary: "모은 아이템으로 내 뭉치 꾸미기" },
  { href: "/tools", emoji: "🧮", name: "생활 계산기", summary: "실수령액·D-day·만 나이·평수" },
  { href: "/games", emoji: "🎮", name: "웹게임", summary: "스도쿠, 타자 연습, 뭉치 게임" },
] as const;
