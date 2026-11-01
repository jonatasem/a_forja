import axios from "axios";

// Garante que a URL da API está configurada no ambiente
const baseURL = process.env.NEXT_PUBLIC_API_URL;
if (!baseURL) {
  throw new Error("NEXT_PUBLIC_API_URL não definida no .env");
}

export const api = axios.create({ baseURL });

// Adiciona o token JWT do localStorage nas requisições (client-side)
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("@aforja:token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Intercepta respostas para tratar sessões expiradas (401)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("@aforja:token");
      localStorage.removeItem("@aforja:user");

      // Redireciona para o login se já não estiver lá
      if (!window.location.pathname.startsWith("/login")) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
); 