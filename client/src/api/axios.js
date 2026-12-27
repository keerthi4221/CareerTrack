import axios from "axios";

const baseURL = import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "http://127.0.0.1:5000/api/v1" : undefined);

const api = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json"
  }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;
