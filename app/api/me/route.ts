import { z } from "zod";
import { getMe, updateMe } from "@/lib/account";
import { demoMe, isDemo } from "@/lib/demo";
import { unauthenticated } from "@/lib/errors";
import { body, ok, route } from "@/lib/http";

export const GET = route(async ({ user }) => {
  if (isDemo()) return ok(demoMe());
  const me = await getMe(user.id);
  if (!me) throw unauthenticated();
  return ok(me);
});

const schema = z
  .object({
    nickname: z.string(),
    workplaceId: z.number().int(),
    department: z.string().trim().min(1).max(30),
    frame: z.string(),
    title: z.string().nullable(),
    rankHidden: z.boolean(),
    notifyPush: z.boolean(),
    notifyMail: z.boolean(),
  })
  .partial();

export const PATCH = route(async ({ req, user }) => {
  if (isDemo()) return ok(demoMe());
  return ok(await updateMe(user.id, await body(req, schema)));
});
