import { z } from "zod";
import { changePassword } from "@/lib/account";
import { body, ok, route } from "@/lib/http";

const schema = z.object({ current: z.string(), next: z.string() });

export const POST = route(async ({ req, user }) => {
  const input = await body(req, schema);
  await changePassword(user.id, input.current, input.next);
  return ok({});
});
