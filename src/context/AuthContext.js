import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import client from "../api/client";
import {
  clearSession,
  decodeToken,
  readSession,
  saveSession,
} from "../utils/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const initial = readSession();
  const [token, setToken] = useState(initial.token);
  const [user, setUser] = useState(initial.user);
  const [loading, setLoading] = useState(Boolean(initial.token));

  // Check the stored token with the API on first load, so a stale token never
  // looks like a valid session.
  useEffect(() => {
    let active = true;
    const stored = readSession();

    if (!stored.token) {
      setLoading(false);
      return undefined;
    }

    (async () => {
      try {
        const { data } = await client.get("/auth/verifyToken", {
          headers: { token: stored.token },
        });
        if (!active) return;
        const decoded = data?.decoded || decodeToken(stored.token) || {};
        setUser({
          id: decoded.id,
          name: decoded.name || stored.user?.name || "",
          role: decoded.role,
          email: stored.user?.email || "",
        });
      } catch {
        if (!active) return;
        clearSession();
        setToken(null);
        setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email, password) => {
    const { data } = await client.post("/auth/signin", { email, password });
    saveSession(data.token, data.user);
    setToken(data.token);
    setUser(data.user);
    return data;
  }, []);

  const register = useCallback(async (payload) => {
    const { data } = await client.post("/auth/signup", payload);
    if (data?.token) {
      saveSession(data.token, data.user);
      setToken(data.token);
      setUser(data.user);
    }
    return data;
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      isLoggedIn: Boolean(token),
      login,
      register,
      logout,
    }),
    [token, user, loading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside an AuthProvider");
  return context;
}
