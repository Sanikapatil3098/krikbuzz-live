
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";

import {
  login as loginService,
  signup as signupService,
  getMe
} from "../services/authService";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(
    () => localStorage.getItem("token")
  );

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Prevent duplicate initial authentication requests.
  const initializationRef = useRef(null);

  // Clear the current authentication session.
  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setToken(null);
    setUser(null);
    setLoading(false);
  }, []);

  // Fetch current authenticated user from backend.
  const refreshUser = useCallback(async () => {
    const currentToken = localStorage.getItem("token");

    if (!currentToken) {
      setToken(null);
      setUser(null);
      return null;
    }

    try {
      const response = await getMe();

      const currentUser = response.user;

      if (!currentUser) {
        throw new Error("User information not found.");
      }

      setToken(currentToken);
      setUser(currentUser);

      localStorage.setItem(
        "user",
        JSON.stringify(currentUser)
      );

      return currentUser;
    } catch (error) {
      logout();
      throw error;
    }
  }, [logout]);

  // Handle login.
  const login = useCallback(async (credentials) => {
    const response = await loginService(credentials);

    if (!response.token || !response.user) {
      throw new Error("Invalid login response from server.");
    }

    localStorage.setItem("token", response.token);
    localStorage.setItem(
      "user",
      JSON.stringify(response.user)
    );

    setToken(response.token);
    setUser(response.user);
    setLoading(false);

    return response.user;
  }, []);

  // Handle signup. Public signup creates fan accounts.
  const signup = useCallback(async (userData) => {
    const response = await signupService(userData);

    if (!response.token || !response.user) {
      throw new Error("Invalid signup response from server.");
    }

    localStorage.setItem("token", response.token);
    localStorage.setItem(
      "user",
      JSON.stringify(response.user)
    );

    setToken(response.token);
    setUser(response.user);
    setLoading(false);

    return response.user;
  }, []);

  // Restore authentication after page refresh.
  useEffect(() => {
    let active = true;

    const initializeAuth = async () => {
      const savedToken = localStorage.getItem("token");

      if (!savedToken) {
        if (active) {
          setLoading(false);
        }
        return;
      }

      setToken(savedToken);

      if (!initializationRef.current) {
        initializationRef.current = refreshUser();
      }

      try {
        await initializationRef.current;
      } catch {
        // Invalid session is cleared by refreshUser.
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    initializeAuth();

    return () => {
      active = false;
    };
  }, [refreshUser]);

  // Handle unauthorized API responses globally.
  useEffect(() => {
    const handleUnauthorized = () => {
      logout();
    };

    window.addEventListener(
      "krikbuzz:unauthorized",
      handleUnauthorized
    );

    return () => {
      window.removeEventListener(
        "krikbuzz:unauthorized",
        handleUnauthorized
      );
    };
  }, [logout]);

  const value = useMemo(() => ({
    user,
    token,
    loading,
    isAuthenticated: Boolean(token && user),
    login,
    signup,
    logout,
    refreshUser
  }), [
    user,
    token,
    loading,
    login,
    signup,
    logout,
    refreshUser
  ]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
