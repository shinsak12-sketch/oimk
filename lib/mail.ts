import "server-only";

type Mail = { to: string; subject: string; text: string };

/** 메일 발송. 발송 수단이 정해지기 전까지는 서버 기록에만 남김 */
export async function sendMail(mail: Mail) {
  if ((process.env.MAIL_MODE ?? "dev") === "dev") {
    console.log(`[메일] ${mail.to} · ${mail.subject}\n${mail.text}`);
    return;
  }
  throw new Error("메일 발송 수단이 설정되지 않았습니다");
}

/** 인증 번호를 화면에 바로 보여 줄지. 메일 발송을 붙이기 전 시험 기간에만 SHOW_CODE_ON_SCREEN=1 로 켬 */
export const isDevMail = () =>
  (process.env.MAIL_MODE ?? "dev") === "dev" &&
  (process.env.NODE_ENV !== "production" || process.env.SHOW_CODE_ON_SCREEN === "1");
