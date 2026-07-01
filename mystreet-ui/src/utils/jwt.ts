import { jwtDecode } from "jwt-decode";

interface DecodedToken {
  exp: number;
  role: string;
  sub: string;
}

export const saveAuth = (token: string) => {
  const decoded: DecodedToken = jwtDecode(token);

  localStorage.setItem("token", token);
  localStorage.setItem("role", decoded.role);
  localStorage.setItem("email", decoded.sub);

  // Auto logout when token expires
  const expiryTime = decoded.exp * 1000 - Date.now();

  setTimeout(() => {
    logout();
    alert("Session expired. Please login again.");
    window.location.href = "/login";
  }, expiryTime);
};

export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  localStorage.removeItem("email");
};