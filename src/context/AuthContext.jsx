import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { loginWithEmail, refreshIdToken, registerWithEmail } from "../services/authService";
import { createDocument } from "../services/realtimeDatabaseService";

const AuthContext = createContext(null);
const STORAGE_KEY = "furninest_session";

function normalizeSession(data, name = "") {
  const idToken = data.idToken || data.id_token;
  return {
    uid: data.localId || data.user_id,
    email: data.email,
    name: name || data.displayName || data.email?.split("@")[0] || "Customer",
    idToken,
    isAdmin: hasAdminClaim(idToken),
    refreshToken: data.refreshToken || data.refresh_token,
    expiresAt: Date.now() + Number(data.expiresIn || data.expires_in || 3600) * 1000,
  };
}

function hasAdminClaim(idToken) {
  try {
    const encodedPayload = idToken?.split(".")[1];
    if (!encodedPayload) return false;
    const base64 = encodedPayload.replace(/-/g, "+").replace(/_/g, "/");
    const paddedBase64 = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    return JSON.parse(atob(paddedBase64)).admin === true;
  } catch {
    return false;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      return saved ? { ...saved, isAdmin: hasAdminClaim(saved.idToken) } : null;
    } catch {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
  });

  const persist = (session) => {
    setUser(session);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  };

  useEffect(() => {
    if (!user?.refreshToken) return;
    let active = true;
    const refreshIfNeeded = async () => {
      if (user.expiresAt - Date.now() > 2 * 60 * 1000) return;
      try {
        const fresh = await refreshIdToken(user.refreshToken);
        if (!active) return;
        const freshSession = normalizeSession(fresh, user.name);
        persist({
          ...user,
          ...freshSession,
          uid: freshSession.uid || user.uid,
          email: freshSession.email || user.email,
          idToken: freshSession.idToken,
          refreshToken: freshSession.refreshToken || user.refreshToken,
        });
      } catch {
        if (active) logout();
      }
    };
    refreshIfNeeded();
    const timer = window.setInterval(refreshIfNeeded, 60 * 1000);
    return () => { active = false; window.clearInterval(timer); };
  }, [user?.uid, user?.expiresAt]);

  const register = async (name, email, password) => {
    const data = await registerWithEmail(name, email, password);
    const session = normalizeSession(data, name);
    // Persist the valid Auth session first. Profile creation can be retried if database
    // rules/configuration are still being finalized.
    persist(session);
    try {
      await createDocument("users", {
        name: session.name,
        email: session.email,
        createdAt: new Date().toISOString(),
      }, session.idToken, session.uid);
    } catch (error) {
      console.warn("Account created, but the Realtime Database profile could not be saved:", error.message);
    }
    return session;
  };

  const login = async (email, password) => {
    const data = await loginWithEmail(email, password);
    const session = normalizeSession(data);
    persist(session);
    return session;
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  };

  const value = useMemo(() => ({ user, register, login, logout }), [user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
