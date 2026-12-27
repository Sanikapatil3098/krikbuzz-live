
import axios from "axios";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json"
  },
  timeout: 15000
});

// Attach JWT automatically to API requests.
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Handle expired or invalid authentication tokens.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || "";
    const hadAuthToken = Boolean(
      error.config?.headers?.Authorization ||
      error.config?.headers?.authorization
    );

    const isAuthSubmission =
      requestUrl.includes("/auth/login") ||
      requestUrl.includes("/auth/signup");

    if (status === 401 && hadAuthToken && !isAuthSubmission) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      window.dispatchEvent(
        new Event("krikbuzz:unauthorized")
      );
    }

    return Promise.reject(error);
  }
);

export default api;
