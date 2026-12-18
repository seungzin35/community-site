import type { MascotLook } from "@/components/guide/mascot";

/** "나는 어떤 뭉치?" 성격 테스트: 8문제, 8가지 결과 */

export type TestTypeId = "sprout" | "flower" | "scarf" | "sparkle" | "crown" | "cape" | "rainbow" | "gold";

export type TestType = {
  id: TestTypeId;
  name: string;
  tagline: string;
  description: string;
  strengths: string[];
  tip: string;
  best: TestTypeId;
  look: MascotLook;
};

export const TEST_TYPES: Record<TestTypeId, TestType> = {
  sprout: {
    id: "sprout",
    name: "새싹 뭉치",
    tagline: "궁금한 건 못 참는 호기심 대장",
    description:
      "처음 보는 것만 보면 눈이 반짝이는 타입이에요. 새로운 취미, 새로운 가게, 새로운 사람 모두 환영! 시작이 빠른 만큼 금방 다른 데로 관심이 옮겨 가기도 하지만, 그 덕분에 아는 게 정말 많아요.",
    strengths: ["새로운 일도 겁 없이 시작해요", "질문을 잘해서 대화가 끊기지 않아요", "배우는 속도가 빨라요"],
    tip: "벌여 놓은 일 중 하나만 끝까지 해 보면 자신감이 쑥 자라요.",
    best: "gold",
    look: { sprout: 2 },
  },
  flower: {
    id: "flower",
    name: "꽃 뭉치",
    tagline: "옆에 있으면 마음이 편해지는 다정함",
    description:
      "친구의 작은 변화도 금방 알아채고 먼저 챙겨 주는 타입이에요. 갈등이 생기면 중간에서 부드럽게 풀어 주는 역할을 자주 맡아요. 남을 챙기느라 내 마음은 뒤로 미룰 때가 많아요.",
    strengths: ["공감을 잘해요", "분위기를 따뜻하게 만들어요", "기념일을 잘 기억해요"],
    tip: "가끔은 나를 1순위로 챙겨 주세요. 거절해도 괜찮아요.",
    best: "crown",
    look: { sprout: 2, flower: true },
  },
  scarf: {
    id: "scarf",
    name: "목도리 뭉치",
    tagline: "이불 밖은 위험해, 포근한 집순이·집돌이",
    description:
      "편안한 곳에서 좋아하는 걸 할 때 가장 행복한 타입이에요. 약속이 취소되면 살짝 기뻐하기도 하죠. 대신 한번 마음을 연 사람에게는 오래오래 따뜻해요.",
    strengths: ["혼자서도 잘 놀아요", "꾸준하고 차분해요", "믿을 만한 친구예요"],
    tip: "한 달에 한 번은 새로운 곳에 가 보세요. 생각보다 재밌을 거예요.",
    best: "sparkle",
    look: { sprout: 2, scarf: true },
  },
  sparkle: {
    id: "sparkle",
    name: "반짝 뭉치",
    tagline: "어디서든 빛나는 분위기 메이커",
    description:
      "모임에 있으면 웃음소리가 두 배가 되는 타입이에요. 리액션이 크고 이야기를 재밌게 해서 사람들이 모여들어요. 혼자 있는 시간이 길어지면 금방 심심해져요.",
    strengths: ["처음 보는 사람과도 금방 친해져요", "어색한 분위기를 잘 깨요", "긍정 에너지가 넘쳐요"],
    tip: "가끔은 조용히 쉬는 시간도 챙겨야 반짝임이 오래가요.",
    best: "scarf",
    look: { sprout: 2, sparkle: true, scarf: true },
  },
  crown: {
    id: "crown",
    name: "왕관 뭉치",
    tagline: "자연스럽게 앞장서는 타고난 리더",
    description:
      "누가 시키지 않아도 일이 굴러가게 만드는 타입이에요. 결정이 빠르고 책임감이 강해서 다들 자연스럽게 의지해요. 다만 혼자 다 짊어지려고 할 때가 있어요.",
    strengths: ["결정을 빨리 내려요", "책임감이 강해요", "일을 나눠서 맡기는 걸 잘해요"],
    tip: "도움을 청하는 것도 리더의 능력이에요.",
    best: "flower",
    look: { crown: true, scarf: true, sparkle: true },
  },
  cape: {
    id: "cape",
    name: "망토 뭉치",
    tagline: "지도 없이도 떠나는 모험가",
    description:
      "계획표보다 그날의 기분이 더 중요한 타입이에요. 즉흥 여행, 처음 가는 길, 해 본 적 없는 도전에 설레요. 예상 못 한 일이 생겨도 오히려 재밌어해요.",
    strengths: ["위기에 강해요", "실행력이 좋아요", "이야깃거리가 많아요"],
    tip: "중요한 일 하나만큼은 미리 챙겨 두면 모험이 더 편해져요.",
    best: "gold",
    look: { crown: true, cape: true },
  },
  rainbow: {
    id: "rainbow",
    name: "무지개 뭉치",
    tagline: "상상력이 넘치는 자유로운 예술가",
    description:
      "남들이 못 보는 걸 보고, 남들이 안 하는 생각을 하는 타입이에요. 그림, 글, 음악, 꾸미기처럼 손으로 뭔가를 만들 때 행복해요. 정해진 틀에 갇히면 답답해해요.",
    strengths: ["아이디어가 많아요", "감수성이 풍부해요", "나만의 취향이 확실해요"],
    tip: "떠오른 아이디어를 바로 적어 두세요. 보물이 될 거예요.",
    best: "crown",
    look: { rainbow: true, flower: true, sprout: 2 },
  },
  gold: {
    id: "gold",
    name: "황금 뭉치",
    tagline: "계획은 철저하게, 알뜰한 살림꾼",
    description:
      "할 일 목록과 가계부를 사랑하는 타입이에요. 미리 준비해 두는 덕분에 큰 실수가 없고, 약속 시간에 늦는 법이 없어요. 계획이 틀어지면 살짝 불안해져요.",
    strengths: ["꼼꼼해요", "돈 관리를 잘해요", "믿고 맡길 수 있어요"],
    tip: "계획에 '아무것도 안 하는 시간'도 넣어 두세요.",
    best: "cape",
    look: { gold: true, crown: true },
  },
};

export const TEST_TYPE_IDS = Object.keys(TEST_TYPES) as TestTypeId[];

export type TestQuestion = { text: string; answers: { text: string; types: TestTypeId[] }[] };

export const TEST_QUESTIONS: TestQuestion[] = [
  {
    text: "갑자기 하루 휴가가 생겼어요. 나는?",
    answers: [
      { text: "이불 속에서 밀린 드라마 정주행", types: ["scarf"] },
      { text: "바로 친구들 단톡방에 '놀 사람!'", types: ["sparkle"] },
      { text: "가 보고 싶던 동네로 무작정 출발", types: ["cape", "sprout"] },
      { text: "미뤄 둔 할 일을 이참에 싹 정리", types: ["gold"] },
    ],
  },
  {
    text: "모임에서 메뉴를 정해야 할 때 나는?",
    answers: [
      { text: "\"여기 어때?\" 하고 먼저 정해 버린다", types: ["crown"] },
      { text: "다들 먹고 싶은 걸 물어본다", types: ["flower"] },
      { text: "처음 보는 메뉴가 있는 집을 고른다", types: ["sprout", "rainbow"] },
      { text: "가격과 리뷰를 꼼꼼히 비교한다", types: ["gold"] },
    ],
  },
  {
    text: "친구가 고민을 털어놓았어요.",
    answers: [
      { text: "끝까지 들어 주고 토닥토닥", types: ["flower"] },
      { text: "현실적인 해결 방법을 같이 찾는다", types: ["crown", "gold"] },
      { text: "기분 전환하러 같이 나가자고 한다", types: ["sparkle", "cape"] },
      { text: "좋아할 만한 노래나 그림을 보내 준다", types: ["rainbow"] },
    ],
  },
  {
    text: "새 휴대폰을 샀어요. 제일 먼저 하는 일은?",
    answers: [
      { text: "배경화면과 아이콘부터 예쁘게 꾸미기", types: ["rainbow"] },
      { text: "새로 생긴 기능을 하나하나 눌러 보기", types: ["sprout"] },
      { text: "케이스와 보호 필름부터 챙기기", types: ["gold", "scarf"] },
      { text: "친구들한테 자랑하기", types: ["sparkle"] },
    ],
  },
  {
    text: "여행 스타일은?",
    answers: [
      { text: "시간 단위 계획표는 기본", types: ["gold"] },
      { text: "숙소만 정하고 나머지는 그때그때", types: ["cape"] },
      { text: "다 같이 가면 내가 일정 담당", types: ["crown"] },
      { text: "숙소에서 쉬는 게 제일 좋다", types: ["scarf"] },
    ],
  },
  {
    text: "단체 사진을 찍을 때 나는?",
    answers: [
      { text: "맨 앞에서 포즈 잡기", types: ["sparkle"] },
      { text: "찍어 주는 사람 담당", types: ["flower", "crown"] },
      { text: "구도랑 배경을 고민한다", types: ["rainbow"] },
      { text: "슬쩍 구석에 선다", types: ["scarf"] },
    ],
  },
  {
    text: "가장 듣고 싶은 칭찬은?",
    answers: [
      { text: "\"너 덕분에 해냈어\"", types: ["crown"] },
      { text: "\"너랑 있으면 편해\"", types: ["flower", "scarf"] },
      { text: "\"그런 생각은 어떻게 했어?\"", types: ["rainbow", "sprout"] },
      { text: "\"역시 믿을 만해\"", types: ["gold"] },
    ],
  },
  {
    text: "뭉치네에 처음 왔다면 제일 먼저 할 일은?",
    answers: [
      { text: "웹게임 1등 찍기", types: ["crown", "cape"] },
      { text: "자유게시판에 인사 글 쓰기", types: ["sparkle", "flower"] },
      { text: "메뉴를 하나씩 다 눌러 보기", types: ["sprout"] },
      { text: "출석 도장부터 찍기", types: ["gold", "scarf"] },
    ],
  },
];

/** 고른 답들로 결과 정하기. 점수가 같으면 앞쪽 유형이 이겨요. */
export function scoreTest(choices: number[]): TestTypeId {
  const score = Object.fromEntries(TEST_TYPE_IDS.map((id) => [id, 0])) as Record<TestTypeId, number>;
  choices.forEach((choice, index) => {
    for (const type of TEST_QUESTIONS[index]?.answers[choice]?.types ?? []) score[type] += 1;
  });
  return TEST_TYPE_IDS.reduce((best, id) => (score[id] > score[best] ? id : best), TEST_TYPE_IDS[0]);
}

export function isTestType(value: string): value is TestTypeId {
  return value in TEST_TYPES;
}
