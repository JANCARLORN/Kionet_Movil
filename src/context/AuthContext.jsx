import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { logoutApi, meApi } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState({ usuario: null, token: null });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setLoading(false);
        return;
      }

      // Guardamos token en memoria, pero aún no confiamos en "usuario"
      setAuth((prev) => ({ ...prev, token }));

      try {
        const r = await meApi(); // ideal: que regrese { usuario } o similar
        setAuth({ token, usuario: r.usuario }); // ajusta según tu API
      } catch (e) {
        localStorage.removeItem("token");
        setAuth({ token: null, usuario: null });
      } finally {
        setLoading(false);
      }
    };

    init();
  }, []);

  const login = ({ token, usuario }) => {
    localStorage.setItem("token", token);
    setAuth({ token, usuario });
  };

  const logout = async () => {
    try { await logoutApi(); } catch {}
    localStorage.removeItem("token");
    setAuth({ token: null, usuario: null });
  };

  const isAuthenticated = !!auth.token && !!auth.usuario;

  const value = useMemo(
    () => ({ auth, login, logout, isAuthenticated, loading }),
    [auth, isAuthenticated, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);