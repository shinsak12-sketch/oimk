import { z } from "zod";
import { resetPassword } from "@/lib/account";
import { body, ok, publicRoute } from "@/lib/http";

const schema = z.object({ verifyToken: z.string().min(10), password: z.string() });

export const POST = publicRoute(async ({ req }) => {
  const input = await body(req, schema);
  await resetPassword(input.verifyToken, input.password);
  return ok({});
});
