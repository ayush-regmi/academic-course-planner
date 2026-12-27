import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { login as loginRequest } from "../api/authAPI";
import { clearCourseCache } from "../api/courseAPI";
import { clearTermCache } from "../api/termAPI";
import { DEFAULT_DEMO_USER, findDemoUser } from "../demo/users";
import { clearSession, loadSession, saveSession } from "./session";

const AuthContext = createContext(null);

function clearCaches() {
  clearCourseCache();
  clearTermCache();
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(loadSession);
  // True right after "Sign out", so the next login starts at the home page
  // instead of the previous user's last page.
  const [signedOut, setSignedOut] = useState(false);

  const login = useCallback(async (email, password) => {
    const next = await loginRequest(email, password);
    clearCaches();
    saveSession(next);
    setSession(next);
    setSignedOut(false);
    return next;
  }, []);

  // Signs in as a fictional user whose data is stored in the app.
  const startDemo = useCallback((userId = DEFAULT_DEMO_USER) => {
    const next = { ...findDemoUser(userId), demo: true };
    clearCaches();
    saveSession(next);
    setSession(next);
    setSignedOut(false);
  }, []);

  const logout = useCallback(() => {
    clearCaches();
    clearSession();
    setSession(null);
    setSignedOut(true);
  }, []);

  const value = useMemo(
    () => ({
      session,
      user: session?.user ?? null,
      role: session?.user?.role ?? null,
      studentProfile: session?.student_profile ?? null,
      isDemo: session?.demo === true,
      signedOut,
      login,
      startDemo,
      logout,
    }),
    [session, signedOut, login, startDemo, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>.");
  return context;
}
