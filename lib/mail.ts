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

export const isDevMail = () =>
  (process.env.MAIL_MODE ?? "dev") === "dev" && process.env.NODE_ENV !== "production";
