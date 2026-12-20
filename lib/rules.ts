/** 기획서·프로세스 정의서의 수치를 한곳에 모음 */
export const RULES = {
  codeMinutes: 10,
  codeDailyLimit: 5,
  codeMaxAttempts: 5,
  codeLockMinutes: 30,
  verifyTokenMinutes: 30,
  nicknameMin: 2,
  nicknameMax: 10,
  passwordMin: 8,
  activeApplyLimit: 5,
  postDays: 14,
  passAfterSelectedHours: 24,
  passAfterAcceptedDays: 3,
  autoDoneDays: 3,
  autoDoneParcelDays: 7,
  explainDays: 3,
  idleWarnDays: 7,
  idleCloseDays: 14,
  chatKeepDays: 30,
  shippingKeepDays: 7,
} as const;

export const GRADES = [
  { level: 0, name: "씨앗", min: 0 },
  { level: 1, name: "새싹", min: 20 },
  { level: 2, name: "덩굴", min: 100 },
  { level: 3, name: "꽃", min: 250 },
  { level: 4, name: "오이", min: 500 },
  { level: 5, name: "오이밭", min: 1000 },
] as const;

export const gradeOf = (earned: number) =>
  [...GRADES].reverse().find((g) => earned >= g.min)!.level;

/** 프로필 테두리. minGrade 부터 고를 수 있음 */
export const FRAMES = [
  { code: "basic", name: "기본", minGrade: 0 },
  { code: "double", name: "겹선", minGrade: 1 },
  { code: "frame", name: "액자", minGrade: 3 },
  { code: "bold", name: "굵은 선", minGrade: 3 },
  { code: "field", name: "오이밭", minGrade: 5 },
] as const;

/** 칭호. 덩굴(2)부터 고를 수 있음 */
export const TITLES = [
  { code: "tidy", name: "정리의 달인", minGrade: 2 },
  { code: "generous", name: "동네 큰손", minGrade: 2 },
  { code: "parcel", name: "택배 장인", minGrade: 2 },
  { code: "quiet", name: "조용한 이웃", minGrade: 2 },
  { code: "owner", name: "오이밭 주인", minGrade: 5 },
] as const;

export const CONSENT_KINDS = ["rules", "privacy", "disclosure", "news"] as const;
export const REQUIRED_CONSENTS = ["rules", "privacy", "disclosure"] as const;
