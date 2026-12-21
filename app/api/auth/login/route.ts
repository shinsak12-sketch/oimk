import { z } from "zod";
import { getMe, login } from "@/lib/account";
import { body, ok, publicRoute } from "@/lib/http";
import { demoMe, isDemo } from "@/lib/demo";
import { createDemoSession, createSession } from "@/lib/session";

const schema = z.object({ email: z.string().min(1), password: z.string().min(1) });

export const POST = publicRoute(async ({ req }) => {
  if (isDemo()) {
    await createDemoSession();
    return ok(demoMe());
  }
  const input = await body(req, schema);
  const userId = await login(input.email, input.password);
  await createSession(userId, req.headers.get("user-agent"));
  return ok(await getMe(userId));
});
