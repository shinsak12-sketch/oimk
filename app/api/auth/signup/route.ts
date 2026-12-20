import { z } from "zod";
import { getMe, signup } from "@/lib/account";
import { body, ok, publicRoute } from "@/lib/http";
import { createSession } from "@/lib/session";

const schema = z.object({
  verifyToken: z.string().min(10),
  password: z.string(),
  realName: z.string().trim().min(2, "실명을 입력해 주세요").max(20),
  nickname: z.string(),
  workplaceId: z.number().int(),
  department: z.string().trim().min(1, "부서를 입력해 주세요").max(30),
  consents: z.array(z.enum(["rules", "privacy", "disclosure", "news"])),
});

export const POST = publicRoute(async ({ req }) => {
  const input = await body(req, schema);
  const userId = await signup(input);
  await createSession(userId, req.headers.get("user-agent"));
  return ok(await getMe(userId), { status: 201 });
});
