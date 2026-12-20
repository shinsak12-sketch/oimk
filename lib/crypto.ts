import "server-only";
import { createHash, createHmac, randomBytes, randomInt } from "node:crypto";

const secret = () => process.env.APP_SECRET ?? "dev-secret";

export const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

/** 메일 주소의 대조용 해시. 원문을 되살릴 수 없음 */
export const emailHash = (email: string) =>
  createHmac("sha256", secret()).update(email.trim().toLowerCase()).digest("hex");

export const randomToken = () => randomBytes(32).toString("base64url");

export const sixDigitCode = () => String(randomInt(0, 1_000_000)).padStart(6, "0");

/** 주소에 쓰는 8자 식별값. 헷갈리는 글자는 뺌 */
export function shortCode(length = 8) {
  const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
  let out = "";
  for (let i = 0; i < length; i++) out += alphabet[randomInt(0, alphabet.length)];
  return out;
}
