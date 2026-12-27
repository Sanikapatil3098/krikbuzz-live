
import { Navigate, useLocation } from "react-router-dom";
import useAuth from "../hooks/useAuth";

export default function ProtectedRoute({
  children,
  allowedRoles
}) {
  const {
    user,
    loading,
    isAuthenticated
  } = useAuth();

  const location = useLocation();

  // Wait until authentication restoration completes.
  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#080d18",
          color: "#a5f34c",
          fontSize: "16px"
        }}
      >
        Checking authentication...
      </div>
    );
  }

  // Redirect unauthenticated users.
  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  // Restrict access based on user role.
  if (
    allowedRoles &&
    !allowedRoles.includes(user?.role)
  ) {
    return <Navigate to="/" replace />;
  }

  return children;
}
