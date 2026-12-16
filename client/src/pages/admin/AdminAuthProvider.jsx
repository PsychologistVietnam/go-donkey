import { useCallback, useEffect, useState } from "react";
import { AdminAuthContext } from "./adminAuthContext";
import { getCurrentUser } from "./authApi";

const storageKey = "go-donkey.admin.accessToken";

function readStoredToken() {
  try { return sessionStorage.getItem(storageKey); }
  catch { return null; }
}

/** Phiên dùng chung toàn app; chỉ lưu token theo tab và xác minh lại khi reload. */
export default function AdminAuthProvider({ children }) {
  const [storedToken] = useState(readStoredToken);
  const [session, updateSession] = useState(null);
  const [isRestoring, setIsRestoring] = useState(Boolean(storedToken));

  const setSession = useCallback((value) => {
    try {
      if (value) sessionStorage.setItem(storageKey, value.accessToken);
      else sessionStorage.removeItem(storageKey);
    } catch { /* Storage bị chặn thì phiên vẫn hoạt động trong memory. */ }
    updateSession(value);
    setIsRestoring(false);
  }, []);

  useEffect(() => {
    if (!storedToken) return;
    const controller = new AbortController();
    getCurrentUser(storedToken, controller.signal).then((user) => {
      if (controller.signal.aborted) return;
      if (!user.roles?.includes("admin")) { setSession(null); return; }
      setSession({ accessToken: storedToken, user });
    }).catch(() => {
      if (!controller.signal.aborted) setSession(null);
    });
    return () => controller.abort();
  }, [storedToken, setSession]);

  return <AdminAuthContext.Provider value={{ session, setSession, isRestoring }}>{children}</AdminAuthContext.Provider>;
}
