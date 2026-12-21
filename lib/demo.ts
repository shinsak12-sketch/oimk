import "server-only";
import { FRAMES, GRADES, TITLES } from "./rules";

/**
 * 시험 모드: DB를 연결하기 전까지 메일·비밀번호 없이 들어가 화면을 볼 수 있게 함.
 * DATABASE_URL이 들어오면 저절로 꺼짐.
 */
export const isDemo = () => !process.env.DATABASE_URL;

export const DEMO_COOKIE = "demo";

export const demoMeta = () => ({
  workplaces: ["서울 본사", "인천", "대전", "대구", "광주", "부산", "그 밖의 근무지"].map((name, i) => ({ id: i + 1, name })),
  categories: ["가구·인테리어", "가전·디지털", "생활·주방", "육아·아동", "도서·취미", "의류·잡화", "식물·반려", "그 밖의 물건"].map(
    (name, i) => ({ id: i + 1, name, caution: null }),
  ),
  emailDomains: [],
  consentVersion: "1",
  demo: true,
});

export const demoMe = () => ({
  id: 0,
  email: "test@oimk.local",
  realName: "시험 계정",
  nickname: "오이한개",
  workplaceId: 1,
  workplace: "서울 본사",
  department: "시험 부서",
  avatar: null,
  isAdmin: true,
  isFounder: true,
  points: 0,
  pointsEarned: 0,
  grade: 0,
  gradeName: GRADES[0].name,
  nextGrade: GRADES[1] ? { name: GRADES[1].name, left: GRADES[1].min, min: GRADES[1].min } : null,
  counts: { give: 0, receive: 0, thanks: 0, keptRate: null },
  frame: FRAMES[0].code,
  title: null,
  titleCode: null,
  frames: FRAMES.map((f) => ({ ...f, locked: f.minGrade > 0, lockedUntil: GRADES[f.minGrade].name })),
  titles: TITLES.map((t) => ({ ...t, locked: t.minGrade > 0, lockedUntil: GRADES[t.minGrade].name })),
  rankHidden: false,
  notifyPush: true,
  notifyMail: true,
  restrictions: [],
});
