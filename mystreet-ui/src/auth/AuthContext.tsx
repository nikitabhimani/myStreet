import { createContext, useContext, useState } from "react";
import API from "../api/api";
import { useNavigate } from "react-router-dom";

const AuthContext = createContext<any>(null);

export const AuthProvider = ({ children }: any) => {

  const [user, setUser] = useState<any>(() => {
    const storedUser = localStorage.getItem("user");
    return storedUser ? JSON.parse(storedUser) : null;
  });

  const navigate = useNavigate();

  const login = async (email: string, password: string) => {

    const res = await API.post("/api/auth/login", {
      email,
      password
    });

    const data = res.data;

    const userData = {
      name: data.name,
      email: data.email,
      role: data.role
    };

    localStorage.setItem("accessToken", data.token);
    localStorage.setItem("refreshToken", data.refreshToken);
    localStorage.setItem("user", JSON.stringify(userData));

    setUser(userData);

    // 🔥 role-based redirect
    if (data.role === "ADMIN") {
      navigate("/admin");
    } else {
      navigate("/");
    }
  };

  const register = async (payload: any) => {

    await API.post("/api/auth/signup", payload);

    navigate("/login");
  };

  const logout = () => {

    localStorage.clear();
    setUser(null);

    navigate("/");
  };

  const refreshAccessToken = async () => {

    try {

      const refreshToken = localStorage.getItem("refreshToken");

      if (!refreshToken) return logout();

      const res = await API.post("/api/auth/refresh", {
        refreshToken
      });

      const newToken = res.data.token;
      const newRefreshToken = res.data.refreshToken;

      localStorage.setItem("accessToken", newToken);

      if (newRefreshToken) {
        localStorage.setItem("refreshToken", newRefreshToken);
      }

      return newToken;

    } catch {
      logout();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        refreshAccessToken,
        isAdmin: user?.role === "ADMIN",
        isAuthenticated: !!user
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
