
import api from "./api";

// Register a new fan account.
export const signup = async (userData) => {
  const response = await api.post(
    "/auth/signup",
    userData
  );

  return response.data;
};

// Login existing user.
export const login = async (credentials) => {
  const response = await api.post(
    "/auth/login",
    credentials
  );

  return response.data;
};

// Get currently authenticated user.
export const getMe = async () => {
  const response = await api.get("/auth/me");

  return response.data;
};
