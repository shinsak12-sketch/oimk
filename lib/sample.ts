import type { ArtName } from "@/components/Art";

/** 화면 확인용 예시 자료. DB를 연결하면 /api 응답으로 바뀜 */
export type Method = "draw" | "nth" | "number" | "quiz" | "mission" | "first";

export const METHOD: Record<Method, { name: string; rule: string; cta: string }> = {
  draw: { name: "뽑기", rule: "마감 시각에 한 분을 무작위로 뽑습니다. 다음 순번 두 분도 함께 정합니다.", cta: "뽑기에 참여하기" },
  nth: { name: "N번째 신청자", rule: "나눔자가 순서 하나를 숨겨 두었습니다. 그 순서로 신청한 분이 받습니다.", cta: "신청하기" },
  number: { name: "숫자 맞히기", rule: "나눔자가 1부터 100 사이 숫자 하나를 숨겨 두었습니다. 가장 가깝게 적은 분이 받습니다.", cta: "숫자 적고 신청하기" },
  quiz: { name: "퀴즈", rule: "문제를 맞힌 분 가운데 한 분을 뽑습니다. 답은 발표 때 공개됩니다.", cta: "답 내고 신청하기" },
  mission: { name: "조건 미션", rule: "나눔자가 건 조건에 답을 적으면, 나눔자가 읽어 보고 직접 고릅니다.", cta: "답 적고 신청하기" },
  first: { name: "선착순", rule: "조건 그대로 신청하면 바로 받는 분이 됩니다.", cta: "지금 받기" },
};

export type Post = {
  code: string; art: ArtName; bg: string; title: string; headline?: string; cat: string; method: Method;
  place: string; ways: string; deadline?: string; applicants: number; likes: number; ago: string;
  giver: string; desc: string; condition: string; size: string; left?: string;
  quiz?: { q: string; options: string[] }; mission?: string;
};

const P = (p: Post) => p;
export const POSTS: Post[] = [
  P({ code: "chair", art: "chair", bg: "#E5DED2", title: "유아 식탁의자", headline: "아이가 자라서,\n의자가 남았습니다", cat: "육아·아동", method: "number", place: "서울 본사", ways: "직접 전달 · 편의점 택배", deadline: "오늘 18시 마감", applicants: 7, likes: 12, ago: "3분 전", giver: "느린호수", desc: "유아 식탁의자입니다. 트레이가 분리되고 세척해 두었습니다. 다리 한쪽에 작은 긁힘이 있습니다.", condition: "거의 새것", size: "두 손 필요 · 1개" }),
  P({ code: "mug", art: "mug", bg: "#EAE7E0", title: "머그컵 세트 미개봉 5개", headline: "찬장에서 잠자던\n머그컵 다섯 개", cat: "생활·주방", method: "first", place: "부산", ways: "직접 전달", left: "2개 남음", applicants: 3, likes: 4, ago: "12분 전", giver: "귤나무", desc: "선물로 받은 머그컵 세트입니다. 상자째 보관해 한 번도 쓰지 않았습니다.", condition: "새것", size: "한 손 가능 · 5개" }),
  P({ code: "lamp", art: "lamp", bg: "#EDEAE6", title: "책상 스탠드", headline: "3년을 밝히던 불빛,\n다음 책상으로", cat: "가전·디지털", method: "quiz", place: "대전", ways: "편의점 택배", deadline: "내일 12시 발표", applicants: 5, likes: 9, ago: "40분 전", giver: "보리차", desc: "밝기 3단계 조절이 되는 스탠드입니다. 전구는 지난달에 갈았습니다.", condition: "사용감 적음", size: "한 손 가능 · 1개", quiz: { q: "이 스탠드가 3년 동안 놓여 있던 곳은 어디일까요?", options: ["침대 머리맡", "아이 방 책상", "거실 소파 옆", "베란다 화분 옆"] } }),
  P({ code: "keyboard", art: "keyboard", bg: "#E6E8EC", title: "기계식 키보드 갈축", cat: "가전·디지털", method: "draw", place: "서울 본사", ways: "직접 전달 · 일반 택배", deadline: "내일 20시 마감", applicants: 18, likes: 26, ago: "1시간 전", giver: "초록대문", desc: "텐키리스 갈축 키보드입니다. 키캡을 한 번 세척했습니다.", condition: "사용감 적음", size: "한 손 가능 · 1개" }),
  P({ code: "monitor", art: "monitor", bg: "#E3E6EC", title: "27인치 모니터", cat: "가전·디지털", method: "draw", place: "서울 본사", ways: "직접 전달", deadline: "2시간 남음", applicants: 31, likes: 40, ago: "어제", giver: "초록대문", desc: "사용감이 있는 27인치 모니터입니다. 화면에 흠은 없고 받침대 포함입니다.", condition: "사용감 있음", size: "두 손 필요 · 1개" }),
  P({ code: "plant", art: "plant", bg: "#E7ECE4", title: "몬스테라 화분", cat: "식물·반려", method: "mission", place: "광주", ways: "직접 전달 · 두고 가기", deadline: "모레 마감", applicants: 3, likes: 6, ago: "2시간 전", giver: "새벽기차", desc: "분갈이한 지 두 달 된 몬스테라입니다. 새잎이 두 장 올라왔습니다.", condition: "건강함", size: "두 손 필요 · 1개", mission: "이 화분에 붙여 줄 이름을 지어 주세요" }),
  P({ code: "book", art: "book", bg: "#EFEBE2", title: "동화책 12권 일괄", cat: "도서·취미", method: "nth", place: "인천", ways: "편의점 택배", deadline: "내일 9시 마감", applicants: 9, likes: 14, ago: "어제", giver: "바다우체국", desc: "세 살부터 여섯 살까지 읽던 동화책 12권입니다. 낙서 없이 깨끗합니다.", condition: "사용감 적음", size: "두 손 필요 · 12권" }),
  P({ code: "cooker", art: "cooker", bg: "#ECE9E3", title: "전기밥솥 6인용", cat: "생활·주방", method: "draw", place: "대구", ways: "일반 택배 (운임 나눔자 부담)", deadline: "모레 마감", applicants: 11, likes: 8, ago: "어제", giver: "종이비행기", desc: "2년 사용한 6인용 전기밥솥입니다. 내솥 코팅 상태 양호합니다.", condition: "사용감 있음", size: "두 손 필요 · 1개" }),
  P({ code: "shoes", art: "shoes", bg: "#EEEAE4", title: "러닝화 260", cat: "의류·잡화", method: "first", place: "부산", ways: "편의점 택배", left: "1개 남음", applicants: 0, likes: 3, ago: "2일 전", giver: "파란우산", desc: "두 번 신은 러닝화입니다. 치수가 맞지 않아 내놓습니다.", condition: "거의 새것", size: "한 손 가능 · 1개" }),
  P({ code: "bag", art: "bag", bg: "#E4E8EF", title: "노트북 백팩", cat: "의류·잡화", method: "number", place: "대전", ways: "직접 전달 · 편의점 택배", deadline: "모레 마감", applicants: 6, likes: 5, ago: "2일 전", giver: "도토리묵", desc: "15인치 노트북이 들어가는 백팩입니다. 지퍼와 어깨끈 모두 멀쩡합니다.", condition: "사용감 적음", size: "한 손 가능 · 1개" }),
  P({ code: "kettle", art: "kettle", bg: "#ECE9E3", title: "전기 주전자", cat: "생활·주방", method: "first", place: "대전", ways: "직접 전달", left: "1개 남음", applicants: 1, likes: 2, ago: "3시간 전", giver: "밤식빵", desc: "1.7리터 전기 주전자입니다.", condition: "사용감 적음", size: "한 손 가능 · 1개" }),
  P({ code: "suitcase", art: "suitcase", bg: "#EFE6DC", title: "여행 가방 24인치", cat: "의류·잡화", method: "quiz", place: "서울 본사", ways: "직접 전달", deadline: "오늘 21시", applicants: 12, likes: 15, ago: "5시간 전", giver: "느린호수", desc: "바퀴 네 개 모두 잘 굴러가는 24인치 여행 가방입니다.", condition: "사용감 있음", size: "두 손 필요 · 1개", quiz: { q: "이 가방이 마지막으로 다녀온 곳은 어디일까요?", options: ["제주", "오사카", "다낭", "강릉"] } }),
  P({ code: "headphones", art: "headphones", bg: "#ECE8E1", title: "무선 헤드폰", cat: "가전·디지털", method: "number", place: "대구", ways: "편의점 택배", deadline: "내일 마감", applicants: 14, likes: 21, ago: "3시간 전", giver: "종이비행기", desc: "소음 차단 기능이 있는 무선 헤드폰입니다. 이어패드를 새것으로 갈았습니다.", condition: "사용감 적음", size: "한 손 가능 · 1개" }),
  P({ code: "blocks", art: "blocks", bg: "#F0EADF", title: "원목 블록 장난감", cat: "육아·아동", method: "nth", place: "인천", ways: "편의점 택배", deadline: "모레 마감", applicants: 4, likes: 7, ago: "어제", giver: "느린호수", desc: "원목 블록 50조각입니다. 소독해 두었습니다.", condition: "사용감 적음", size: "한 손 가능 · 1상자" }),
];

export const post = (code: string) => POSTS.find((p) => p.code === code) ?? POSTS[0];

export const GIVERS: Record<string, { grade: string; gives: number; thanks: number; real: string }> = {
  느린호수: { grade: "꽃", gives: 23, thanks: 19, real: "박지호" },
  귤나무: { grade: "덩굴", gives: 17, thanks: 15, real: "이도현" },
  보리차: { grade: "꽃", gives: 12, thanks: 10, real: "한유진" },
  초록대문: { grade: "덩굴", gives: 9, thanks: 7, real: "오세훈" },
  새벽기차: { grade: "덩굴", gives: 14, thanks: 11, real: "문가영" },
  바다우체국: { grade: "덩굴", gives: 13, thanks: 12, real: "정하늘" },
  종이비행기: { grade: "새싹", gives: 6, thanks: 5, real: "최민재" },
  파란우산: { grade: "덩굴", gives: 8, thanks: 6, real: "윤소라" },
  도토리묵: { grade: "꽃", gives: 10, thanks: 9, real: "강태오" },
  밤식빵: { grade: "새싹", gives: 4, thanks: 3, real: "서지안" },
};

export const COMMENTS = [
  { who: "귤나무", place: "부산", q: "접어서 보관할 수 있나요?", a: "접히지는 않고, 트레이만 분리됩니다." },
  { who: "바다우체국", place: "부산", q: "몇 개월부터 쓸 수 있을까요?", a: "저희는 6개월부터 세 돌까지 썼습니다." },
];

export const STORIES = [
  { q: "창고에 있던 유모차가 광주까지 갔습니다. 사진을 보내 주셔서 하루 종일 기분이 좋았어요.", who: "느린호수", what: "유모차 나눔" },
  { q: "입사 첫 달에 받은 모니터 받침대, 이제 제가 다음 분께 넘깁니다.", who: "종이비행기", what: "모니터 받침대 나눔" },
  { q: "아이가 첫날부터 의자에 앉아 밥을 먹었습니다. 고맙습니다.", who: "달빛고래", what: "유아 식탁의자 받음" },
];

export const RANK = [
  { n: 1, name: "느린호수", place: "서울 본사", grade: "꽃", pt: 142 },
  { n: 2, name: "귤나무", place: "서울 본사", grade: "덩굴", pt: 118 },
  { n: 3, name: "새벽기차", place: "광주", grade: "덩굴", pt: 97 },
  { n: 4, name: "바다우체국", place: "부산", grade: "덩굴", pt: 88 },
  { n: 5, name: "보리차", place: "대전", grade: "꽃", pt: 81 },
  { n: 6, name: "종이비행기", place: "대구", grade: "새싹", pt: 74 },
  { n: 7, name: "초록대문", place: "서울 본사", grade: "덩굴", pt: 69 },
  { n: 8, name: "밤식빵", place: "인천", grade: "새싹", pt: 61 },
  { n: 9, name: "파란우산", place: "부산", grade: "덩굴", pt: 58 },
  { n: 10, name: "도토리묵", place: "대전", grade: "꽃", pt: 52 },
];
export const PLACE_RANK = [["광주", 8.4], ["부산", 7.1], ["대전", 6.4], ["서울 본사", 5.8], ["대구", 4.7], ["인천", 4.0]] as const;
export const HALL = [
  { month: "11월", name: "귤나무", place: "서울 본사", pt: 156 },
  { month: "10월", name: "느린호수", place: "서울 본사", pt: 149 },
  { month: "9월", name: "보리차", place: "대전", pt: 121 },
];

export const NOTI = [
  { day: "오늘", t: "유아 식탁의자를 받게 되었습니다", s: "숨긴 숫자는 37이었습니다. 받으실지 알려 주세요.", tm: "방금", isNew: true, href: "/p/chair/accept" },
  { day: "오늘", t: "박지호 님이 약속을 제안했습니다", s: "편의점 택배 · 12월 22일까지 접수", tm: "12분 전", isNew: true, href: "/chats/chair" },
  { day: "오늘", t: "새벽기차 님이 하루째 답이 없습니다", s: "머그컵 세트 · 다음 분께 넘길 수 있습니다", tm: "1시간 전", isNew: true, red: true, href: "/p/mug/pick" },
  { day: "오늘", t: "책상 스탠드 퀴즈가 내일 12시에 발표됩니다", s: "정답자 3명 가운데 한 분을 뽑습니다", tm: "3시간 전", href: "/p/lamp" },
  { day: "어제", t: "귤나무 님이 감사 인사를 남겼습니다", s: "“포장이 꼼꼼해서 놀랐어요.” · +3 포인트", tm: "어제", href: "/profile" },
  { day: "어제", t: "덩굴 등급이 되었습니다", s: "칭호를 고를 수 있게 되었습니다", tm: "어제", href: "/profile" },
  { day: "어제", t: "관심 분류에 새 나눔이 올라왔습니다", s: "육아·아동 · 원목 블록 장난감 · 인천", tm: "어제", href: "/p/blocks" },
  { day: "어제", t: "27인치 모니터 뽑기에서 선정되지 않았습니다", s: "31명이 참여했습니다. 비슷한 물건 2건 보기", tm: "어제", href: "/browse" },
  { day: "이번 주", t: "12월의 나눔왕 중간 순위", s: "31위 · 20위까지 23포인트", tm: "3일 전", href: "/rank" },
  { day: "이번 주", t: "몬스테라 화분 글이 이틀 뒤 내려갑니다", s: "연장하거나 그대로 종료할 수 있습니다", tm: "4일 전", href: "/p/plant" },
];

export const APPLICANTS = [
  { name: "달빛고래", place: "부산", answer: "머 하고 계세요 / 그 컵 저 주시면 / 컵라면 말고 커피 마실게요", match: true, sub: "직접 전달 · 평일 점심" },
  { name: "귤나무", place: "서울 본사", answer: "머리가 복잡한 날엔 / 그저 따뜻한 차 한 잔 / 컵 하나면 충분합니다", match: true, sub: "직접 전달 · 퇴근 후" },
  { name: "새벽기차", place: "광주", answer: "머그컵이 없어 / 그릇에 커피를 마십니다 / 컵 좀 주세요", match: false, sub: "일반 택배를 제안했습니다" },
  { name: "보리차", place: "대전", answer: "머뭇거리다 놓친 게 많아서 / 그냥 손부터 들어 봅니다 / 컵, 제가 잘 쓸게요", match: false, sub: "편의점 택배를 제안했습니다" },
  { name: "밤식빵", place: "부산", answer: "머그컵 다섯 개 / 그중 하나만 / 컵받침이랑 같이 쓸게요", match: true, sub: "직접 전달 · 평일 점심" },
];

export const CHATS = [
  { id: "chair", real: "박지호", nick: "느린호수", place: "서울 본사", item: "유아 식탁의자", last: "그럼 화요일까지 접수할게요. 위에 약속 올려 두었으니 확인해 주세요.", tm: "방금", unread: 1 },
  { id: "mug", real: "문가영", nick: "새벽기차", place: "광주", item: "머그컵 세트", last: "수락을 기다리고 있습니다", tm: "어제", unread: 0 },
];
