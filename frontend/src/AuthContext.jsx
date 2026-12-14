import { createContext, useContext, useEffect, useState } from "react";
import api from "./api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("sr_user")); }
    catch { return null; }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem("sr_token")));

  useEffect(() => {
    const token = localStorage.getItem("sr_token");
    if (!token) { setLoading(false); return; }
    api.get("/auth/me")
      .then(({ data }) => {
        setUser(data.user);
        localStorage.setItem("sr_user", JSON.stringify(data.user));
      })
      .catch(() => {
        localStorage.removeItem("sr_token");
        localStorage.removeItem("sr_user");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async credentials => {
    const { data } = await api.post("/auth/login", credentials);
    localStorage.setItem("sr_token", data.token);
    localStorage.setItem("sr_user", JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const signup = async details => {
    const { data } = await api.post("/auth/signup", details);
    localStorage.setItem("sr_token", data.token);
    localStorage.setItem("sr_user", JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem("sr_token");
    localStorage.removeItem("sr_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
