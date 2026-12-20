import { getMeta } from "@/lib/account";
import { ok, publicRoute } from "@/lib/http";

export const GET = publicRoute(async () => {
  return ok(await getMeta());
});
