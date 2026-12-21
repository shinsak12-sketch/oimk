import { getMeta } from "@/lib/account";
import { demoMeta, isDemo } from "@/lib/demo";
import { ok, publicRoute } from "@/lib/http";

export const GET = publicRoute(async () => {
  return ok(isDemo() ? demoMeta() : await getMeta());
});
