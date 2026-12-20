import { z } from "zod";
import { sendEmailCode } from "@/lib/account";
import { body, ok, publicRoute } from "@/lib/http";

const schema = z.object({
  email: z.string().email("메일 주소를 확인해 주세요"),
  purpose: z.enum(["signup", "reset"]).default("signup"),
});

export const POST = publicRoute(async ({ req }) => {
  const input = await body(req, schema);
  return ok(await sendEmailCode(input.email, input.purpose));
});
