import { pick, seededRandom } from "./random";

/** 오늘의 뭉치 운세. 날짜와 띠(또는 뽑기 번호)가 같으면 하루 종일 같은 운세가 나와요. 재미로 보는 운세예요. */

export const ZODIAC = [
  { id: "rat", name: "쥐띠", emoji: "🐭" },
  { id: "ox", name: "소띠", emoji: "🐮" },
  { id: "tiger", name: "호랑이띠", emoji: "🐯" },
  { id: "rabbit", name: "토끼띠", emoji: "🐰" },
  { id: "dragon", name: "용띠", emoji: "🐲" },
  { id: "snake", name: "뱀띠", emoji: "🐍" },
  { id: "horse", name: "말띠", emoji: "🐴" },
  { id: "sheep", name: "양띠", emoji: "🐑" },
  { id: "monkey", name: "원숭이띠", emoji: "🐵" },
  { id: "rooster", name: "닭띠", emoji: "🐔" },
  { id: "dog", name: "개띠", emoji: "🐶" },
  { id: "pig", name: "돼지띠", emoji: "🐷" },
] as const;

/** 태어난 해로 띠 찾기 (설 이전 생일은 따지지 않는 간단한 방식) */
export function zodiacOfYear(year: number) {
  return ZODIAC[(((year - 4) % 12) + 12) % 12];
}

/** 띠별로 보여 줄 대표 출생 연도 (최근 순 5개) */
export function yearsOfZodiac(index: number, thisYear: number) {
  const years: number[] = [];
  for (let year = thisYear; years.length < 5 && year > 1930; year -= 1) {
    if ((((year - 4) % 12) + 12) % 12 === index) years.push(year);
  }
  return years;
}

const overall = [
  "작은 일에서 기분 좋은 일이 생기는 날이에요. 평소보다 한 번 더 웃어 보세요.",
  "미뤄 둔 일을 하나만 끝내도 마음이 훨씬 가벼워지는 날이에요.",
  "생각지 못한 사람에게서 반가운 연락이 올 수 있어요.",
  "서두르면 실수가 생기기 쉬워요. 천천히 가도 늦지 않아요.",
  "새로운 걸 시작하기 좋은 날이에요. 작게라도 첫걸음을 떼 보세요.",
  "주변 사람의 말 한마디가 힌트가 돼요. 귀를 열어 두세요.",
  "오늘은 쉬어 가도 괜찮은 날이에요. 무리하지 말고 컨디션을 챙기세요.",
  "평소에 하던 일을 조금 다르게 해 보면 재미있는 발견이 있어요.",
  "기대하지 않았던 곳에서 칭찬을 듣게 될 수 있어요.",
  "정리 정돈 운이 좋아요. 책상이나 휴대폰 사진첩을 정리해 보세요.",
  "말보다 행동이 빛나는 날이에요. 조용히 해낸 일이 인정받아요.",
  "고민하던 문제의 답이 갑자기 떠오를 수 있어요. 메모를 준비해 두세요.",
  "사람들과 어울릴수록 운이 따라와요. 먼저 인사를 건네 보세요.",
  "작은 손해를 보는 것 같아도 나중에 더 크게 돌아와요.",
  "오후로 갈수록 운이 좋아져요. 중요한 일은 점심 이후에 해 보세요.",
  "평범한 하루 같지만 저녁에 기분 좋은 소식이 있어요.",
  "남의 부탁을 들어주면 좋은 인연이 이어져요.",
  "계획대로 안 돼도 괜찮아요. 돌아가는 길에 더 좋은 걸 만나요.",
  "몸을 조금 움직이면 머리가 맑아지는 날이에요. 산책 한 바퀴 어때요?",
  "오늘의 선택은 직감을 믿어도 좋아요.",
  "작은 친절이 크게 돌아오는 날이에요.",
  "익숙한 것에서 행복을 찾는 날이에요. 좋아하는 노래를 들어 보세요.",
  "집중력이 좋은 날이에요. 어려운 일을 먼저 해치우세요.",
  "말실수를 조심하세요. 한 번 더 생각하고 말하면 좋아요.",
  "오래된 물건에서 추억을 찾게 될 수 있어요.",
  "웃음이 많은 하루예요. 재미있는 일에 적극적으로 끼어 보세요.",
  "돈보다 시간이 귀한 날이에요. 시간을 아끼는 쪽을 고르세요.",
  "기다리던 일이 조금씩 풀리기 시작해요.",
  "혼자 있는 시간에서 좋은 아이디어가 나와요.",
  "누군가에게 고맙다고 말하면 하루가 더 따뜻해져요.",
];

const money = [
  "충동구매만 조심하면 지갑이 든든한 하루예요.",
  "잊고 있던 돈이나 포인트를 찾게 될 수 있어요.",
  "작은 지출이 모이면 커요. 오늘은 가계부를 한번 열어 보세요.",
  "누가 밥을 사 줄 수도 있는 날이에요.",
  "할인이나 쿠폰 운이 좋아요. 결제 전에 한 번 더 찾아보세요.",
  "큰돈이 드는 결정은 하루만 미뤄 보세요.",
  "아끼는 만큼 마음이 편해지는 날이에요.",
  "선물을 주고받기 좋은 날이에요. 작은 걸로 마음을 전해 보세요.",
  "돈 이야기는 오늘보다 내일이 좋아요.",
  "꼼꼼히 비교하면 생각보다 싸게 살 수 있어요.",
  "소소한 행운이 들어오는 날이에요. 길에서 동전을 주울지도요!",
  "필요한 것과 갖고 싶은 것을 나눠 생각하면 답이 보여요.",
];

const love = [
  "먼저 연락하면 좋은 대답이 돌아와요.",
  "가까운 사람과 오해를 풀기 좋은 날이에요.",
  "새로운 만남보다 지금 곁에 있는 사람에게 집중해 보세요.",
  "다정한 말 한마디가 관계를 더 단단하게 만들어요.",
  "혼자만의 시간도 사랑이에요. 나를 먼저 챙겨 주세요.",
  "웃는 얼굴이 가장 큰 매력이 되는 날이에요.",
  "약속 시간에 늦지 않게 조심하세요. 작은 신뢰가 쌓여요.",
  "오랜 친구에게서 따뜻한 위로를 받을 수 있어요.",
  "솔직하게 마음을 말해도 괜찮은 날이에요.",
  "상대의 이야기를 끝까지 들어 주면 마음이 통해요.",
  "같이 맛있는 걸 먹으면 사이가 더 가까워져요.",
  "설레는 소식이 들려올 수 있어요.",
];

const health = [
  "물을 평소보다 두 잔 더 마셔 보세요.",
  "목과 어깨를 자주 풀어 주세요.",
  "오늘은 일찍 자는 게 최고의 보약이에요.",
  "따뜻한 음식이 몸에 잘 맞는 날이에요.",
  "가벼운 스트레칭으로 하루를 시작해 보세요.",
  "눈이 피곤하기 쉬워요. 화면에서 잠깐씩 눈을 떼세요.",
  "계단 몇 층 걷기로 기분까지 좋아져요.",
  "단 음식은 조금만, 과일은 넉넉히!",
  "깊게 숨 쉬는 것만으로도 마음이 편해져요.",
  "바깥 공기를 쐬면 기운이 나요.",
];

const advice = [
  "괜찮아, 잘하고 있어!",
  "천천히 해도 다 돼요.",
  "오늘의 나는 어제보다 한 뼘 더 자랐어요.",
  "웃으면 복이 와요. 진짜로요.",
  "작은 것부터 하나씩!",
  "쉬는 것도 실력이에요.",
  "좋아하는 걸 하나 해 주세요. 나를 위해서요.",
  "실수해도 괜찮아요. 뭉치도 매일 넘어져요.",
  "오늘 하루도 수고 많았어요.",
  "모르면 물어봐도 돼요. 다들 처음이 있었어요.",
];

export const LUCKY_COLORS = [
  { name: "보라", hex: "#7c6cf2" },
  { name: "하늘", hex: "#38bdf8" },
  { name: "민트", hex: "#2dd4bf" },
  { name: "연두", hex: "#84cc16" },
  { name: "노랑", hex: "#facc15" },
  { name: "주황", hex: "#fb923c" },
  { name: "분홍", hex: "#f472b6" },
  { name: "빨강", hex: "#ef4444" },
  { name: "남색", hex: "#3b4a9b" },
  { name: "베이지", hex: "#d6c3a5" },
  { name: "하양", hex: "#f8fafc" },
  { name: "검정", hex: "#1f2937" },
];

export const LUCKY_FOODS = [
  "김치찌개", "된장찌개", "제육볶음", "비빔밥", "떡볶이", "김밥", "칼국수", "냉면", "돈가스", "짜장면",
  "짬뽕", "쌀국수", "초밥", "우동", "카레", "햄버거", "피자", "치킨", "샌드위치", "샐러드",
  "부대찌개", "순두부찌개", "국밥", "닭갈비", "삼겹살", "마라탕", "파스타", "오므라이스", "만두", "붕어빵",
];

const directions = ["동쪽", "서쪽", "남쪽", "북쪽", "동남쪽", "동북쪽", "남서쪽", "북서쪽"];
const items = ["손수건", "이어폰", "텀블러", "볼펜", "작은 거울", "사탕", "모자", "책갈피", "수첩", "목도리", "핸드크림", "운동화"];

export type Fortune = {
  score: number;
  overall: string;
  money: string;
  love: string;
  health: string;
  advice: string;
  color: (typeof LUCKY_COLORS)[number];
  food: string;
  number: number;
  direction: string;
  item: string;
};

/** day 는 YYYY-MM-DD, key 는 띠 id 나 개인 뽑기 번호 */
export function getFortune(day: string, key: string): Fortune {
  const random = seededRandom(`${day}:${key}`);
  return {
    score: 60 + Math.floor(random() * 41),
    overall: pick(overall, random),
    money: pick(money, random),
    love: pick(love, random),
    health: pick(health, random),
    advice: pick(advice, random),
    color: pick(LUCKY_COLORS, random),
    food: pick(LUCKY_FOODS, random),
    number: 1 + Math.floor(random() * 45),
    direction: pick(directions, random),
    item: pick(items, random),
  };
}

export function scoreStars(score: number) {
  const stars = Math.max(1, Math.min(5, Math.round((score - 50) / 10)));
  return "★★★★★".slice(0, stars) + "☆☆☆☆☆".slice(0, 5 - stars);
}
