import "server-only";
import { connection } from "next/server";
import { ZodError, type ZodType } from "zod";
import { ApiError, forbidden, unauthenticated } from "./errors";
import { readSession, type SessionUser } from "./session";

export const ok = (data: unknown, init?: ResponseInit) => Response.json({ data }, init);

function fail(e: unknown) {
  if (e instanceof ApiError) {
    return Response.json(
      { error: { code: e.code, message: e.message, detail: e.detail } },
      { status: e.status },
    );
  }
  if (e instanceof ZodError) {
    const fields: Record<string, string> = {};
    for (const issue of e.issues) fields[issue.path.join(".") || "_"] = issue.message;
    return Response.json(
      { error: { code: "VALIDATION", message: "입력한 내용을 다시 확인해 주세요", detail: { fields } } },
      { status: 400 },
    );
  }
  console.error(e);
  return Response.json(
    { error: { code: "INTERNAL", message: "잠시 후 다시 시도해 주세요" } },
    { status: 500 },
  );
}

/** 상태를 바꾸는 요청은 같은 출처에서 온 것만 받음 */
function checkOrigin(req: Request) {
  if (req.method === "GET" || req.method === "HEAD") return;
  const origin = req.headers.get("origin");
  if (!origin) return; // 브라우저가 아닌 호출(시험, 정기 작업)
  const allowed = [process.env.APP_ORIGIN, new URL(req.url).origin].filter(Boolean);
  if (!allowed.includes(origin)) throw forbidden("허용되지 않은 출처의 요청입니다");
}

type Ctx<P> = { req: Request; params: P; user: SessionUser | null };
type AuthedCtx<P> = { req: Request; params: P; user: SessionUser };
type RouteArg<P> = { params: Promise<P> };

/** 로그인 없이도 되는 요청 */
export function publicRoute<P = object>(fn: (ctx: Ctx<P>) => Promise<Response>) {
  return async (req: Request, arg: RouteArg<P>) => {
    // 요청이 들어온 뒤에만 실행되도록 함(빌드 때 미리 만들지 않음)
    await connection();
    try {
      checkOrigin(req);
      const user = await readSession();
      return await fn({ req, params: await arg.params, user });
    } catch (e) {
      return fail(e);
    }
  };
}

/** 로그인이 필요한 요청 */
export function route<P = object>(fn: (ctx: AuthedCtx<P>) => Promise<Response>) {
  return publicRoute<P>(async (ctx) => {
    if (!ctx.user) throw unauthenticated();
    return fn(ctx as AuthedCtx<P>);
  });
}

/** 운영자 전용 요청 */
export function adminRoute<P = object>(fn: (ctx: AuthedCtx<P>) => Promise<Response>) {
  return route<P>(async (ctx) => {
    if (ctx.user.role !== "admin") throw forbidden();
    return fn(ctx);
  });
}

export async function body<T>(req: Request, schema: ZodType<T>): Promise<T> {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    throw new ApiError(400, "VALIDATION", "요청 형식이 올바르지 않습니다");
  }
  return schema.parse(json);
}
