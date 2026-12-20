import { z } from "zod";
import { verifyEmailCode } from "@/lib/account";
import { body, ok, publicRoute } from "@/lib/http";

const schema = z.object({
  email: z.string().email(),
  code: z.string().regex(/^\d{6}$/, "숫자 6자리를 입력해 주세요"),
});

export const POST = publicRoute(async ({ req }) => {
  const input = await body(req, schema);
  return ok(await verifyEmailCode(input.email, input.code));
});
