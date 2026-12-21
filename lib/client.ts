/** 화면에서 서버를 부르는 공통 함수 */
export class ApiFailure extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public detail?: Record<string, unknown>,
  ) {
    super(message);
  }
  field(name: string) {
    const fields = this.detail?.fields as Record<string, string> | undefined;
    return fields?.[name];
  }
}

export async function api<T = unknown>(path: string, init?: { method?: string; body?: unknown }): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method: init?.method ?? (init?.body === undefined ? "GET" : "POST"),
      headers: init?.body === undefined ? undefined : { "content-type": "application/json" },
      body: init?.body === undefined ? undefined : JSON.stringify(init.body),
      credentials: "same-origin",
    });
  } catch {
    throw new ApiFailure(0, "NETWORK", "연결이 원활하지 않습니다. 잠시 후 다시 시도해 주세요");
  }
  const json = await res.json().catch(() => null);
  if (!res.ok || !json || json.error) {
    const e = json?.error;
    throw new ApiFailure(res.status, e?.code ?? "UNKNOWN", e?.message ?? "잠시 후 다시 시도해 주세요", e?.detail);
  }
  return json.data as T;
}

export type Me = {
  id: number; email: string; realName: string; nickname: string; workplaceId: number; workplace: string;
  department: string; avatar: string | null; isAdmin: boolean; isFounder: boolean; points: number;
  pointsEarned: number; grade: number; gradeName: string;
  nextGrade: { name: string; left: number; min: number } | null;
  counts: { give: number; receive: number; thanks: number; keptRate: number | null };
  frame: string; title: string | null; titleCode: string | null;
  frames: { code: string; name: string; minGrade: number; locked: boolean; lockedUntil: string }[];
  titles: { code: string; name: string; minGrade: number; locked: boolean; lockedUntil: string }[];
  rankHidden: boolean; notifyPush: boolean; notifyMail: boolean;
  restrictions: { kind: string; until: string | null }[];
};

export type Meta = {
  workplaces: { id: number; name: string }[];
  categories: { id: number; name: string; caution: string | null }[];
  emailDomains: string[];
  consentVersion: string;
  demo?: boolean;
};
