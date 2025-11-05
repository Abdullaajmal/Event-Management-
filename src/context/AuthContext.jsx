import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { apiRequest, getToken, setToken } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const token = getToken();

  useEffect(() => {
    async function load() {
      if (!getToken()) return;
      try {
        const data = await apiRequest("/api/auth/me", { token: getToken() });
        setUser(data.user);
      } catch (e) {
        setToken(null);
        setUser(null);
      }
    }
    load();
  }, []);

  const value = useMemo(() => ({
    user,
    token,
    async login(email, password) {
      const data = await apiRequest("/api/auth/login", { method: "POST", body: { email, password } });
      setToken(data.token);
      setUser(data.user);
    },
    async register(name, email, password, role) {
      const body = { name, email, password };
      if (role) body.role = role;
      const data = await apiRequest("/api/auth/register", { method: "POST", body });
      setToken(data.token);
      setUser(data.user);
    },
    logout() {
      setToken(null);
      setUser(null);
    },
  }), [user, token]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}


