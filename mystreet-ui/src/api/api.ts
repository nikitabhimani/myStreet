import axios from "axios";
import { toast } from "react-toastify";

const API = axios.create({
  baseURL: "http://localhost:8080",
});

let isRefreshing = false;
let refreshSubscribers: Array<(token: string | null) => void> = [];

const subscribeTokenRefresh = (callback: (token: string | null) => void) => {
  refreshSubscribers.push(callback);
};

const notifyRefreshSubscribers = (token: string | null) => {
  refreshSubscribers.forEach((callback) => callback(token));
  refreshSubscribers = [];
};

const logoutAndRedirect = () => {
  localStorage.clear();
  window.location.href = "/login";
};

const refreshAccessToken = async () => {
  const refreshToken = localStorage.getItem("refreshToken");

  if (!refreshToken || refreshToken === "undefined" || refreshToken === "null") {
    throw new Error("Missing refresh token");
  }

  const response = await axios.post("http://localhost:8080/api/auth/refresh", {
    refreshToken,
  });

  const newAccessToken = response?.data?.data?.token;
  const newRefreshToken = response?.data?.data?.refreshToken;

  if (!newAccessToken) {
    throw new Error("Failed to refresh access token");
  }

  localStorage.setItem("accessToken", newAccessToken);

  if (newRefreshToken) {
    localStorage.setItem("refreshToken", newRefreshToken);
  }

  return newAccessToken;
};

/* ---------------- REQUEST INTERCEPTOR ---------------- */

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");

  if (token && token !== "undefined" && token !== "null") {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

/* ---------------- RESPONSE INTERCEPTOR ---------------- */

API.interceptors.response.use(
  (response) => response.data,

  async (error) => {
    const status = error.response?.status;
    const originalRequest = error.config;
    const requestUrl = String(originalRequest?.url || "");

    if (
      (status === 401 || status === 403) &&
      originalRequest &&
      !originalRequest._retry &&
      !requestUrl.includes("/api/auth/login") &&
      !requestUrl.includes("/api/auth/refresh")
    ) {
      originalRequest._retry = true;

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          subscribeTokenRefresh((newToken) => {
            if (!newToken) {
              reject(new Error("Session expired. Please log in again."));
              return;
            }

            originalRequest.headers = originalRequest.headers ?? {};
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            resolve(API(originalRequest));
          });
        });
      }

      isRefreshing = true;

      try {
        const newToken = await refreshAccessToken();
        notifyRefreshSubscribers(newToken);

        originalRequest.headers = originalRequest.headers ?? {};
        originalRequest.headers.Authorization = `Bearer ${newToken}`;

        return API(originalRequest);
      } catch (refreshError) {
        notifyRefreshSubscribers(null);
        logoutAndRedirect();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    if (status === 401 || status === 403) {
      logoutAndRedirect();
      return Promise.reject(new Error("Session expired. Please log in again."));
    }

    const message =
      error?.response?.data?.message ||
      error?.message ||
      "Something went wrong";

    toast.error(message);

    return Promise.reject(error);
  },
);

export default API;
