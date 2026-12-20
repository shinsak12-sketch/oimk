import { nicknameAvailable } from "@/lib/account";
import { ok, publicRoute } from "@/lib/http";

export const GET = publicRoute(async ({ req }) => {
  const nickname = new URL(req.url).searchParams.get("nickname") ?? "";
  return ok({ available: await nicknameAvailable(nickname) });
});
