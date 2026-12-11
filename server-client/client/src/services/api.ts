import axios from "axios";

const baseURL = process.env.NEXT_PUBLIC_API_URL;

if (!baseURL) {
  throw new Error("NEXT_PUBLIC_API_URL não definida no .env");
}

export const api = axios.create({ baseURL });

const AUTH_PUBLIC_PATHS = ["/login", "/register", "/forgot-password", "/reset-password"];

// Attach JWT token from localStorage on client-side requests
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("@aforja:token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Clear local session and redirect to login on unauthorized (401) responses
api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("@aforja:token");
      localStorage.removeItem("@aforja:user");

      const currentPath = window.location.pathname;
      const isPublicAuthRoute = AUTH_PUBLIC_PATHS.some((route) => currentPath.startsWith(route));

      if (!isPublicAuthRoute) {
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);