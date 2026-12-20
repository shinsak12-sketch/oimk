"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiFailure, type Me } from "@/lib/client";

type Value = { me: Me; reload: () => Promise<void> };
const MeContext = createContext<Value | null>(null);

/** 로그인한 회원 정보를 내려 줌. 로그인이 없으면 로그인 화면으로 보냄 */
export function MeProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);

  const load = useCallback(async () => {
    try {
      setMe(await api<Me>("/me"));
    } catch (e) {
      if (e instanceof ApiFailure && e.status === 401) router.replace("/login");
    }
  }, [router]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 첫 진입 때 한 번 불러옴
    void load();
  }, [load]);

  if (!me) {
    return (
      <div className="col grow" style={{ padding: "64px 20px", gap: 16 }} aria-busy="true" aria-label="불러오는 중">
        <span className="skeleton" style={{ height: 28, width: "50%" }} />
        <span className="skeleton" style={{ height: 180 }} />
        <span className="skeleton" style={{ height: 18, width: "80%" }} />
      </div>
    );
  }
  return <MeContext value={{ me, reload: load }}>{children}</MeContext>;
}

export function useMe() {
  const value = useContext(MeContext);
  if (!value) throw new Error("MeProvider 안에서만 쓸 수 있습니다");
  return value;
}
