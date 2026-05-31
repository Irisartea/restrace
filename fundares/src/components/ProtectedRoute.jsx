import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../lib/auth-context";

/**
 * Envuelve subárboles que requieren sesión y, opcionalmente,
 * un rol específico. Mientras la sesión se resuelve devuelve
 * un placeholder vacío para evitar parpadeos.
 *
 *   <ProtectedRoute role="admin_fundares"><AdminScreen /></ProtectedRoute>
 */
export default function ProtectedRoute({ role, children }) {
  const { user, status } = useAuth();
  const location = useLocation();

  if (status === "loading") {
    return <div className="auth-loading" aria-busy="true" />;
  }
  if (!user) {
    return <Navigate to="/" replace state={{ from: location }} />;
  }
  if (role && user.rol !== role) {
    return <Navigate to="/" replace />;
  }
  return children;
}
