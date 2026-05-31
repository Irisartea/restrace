import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./lib/auth-context.jsx";
import ProtectedRoute from "./components/ProtectedRoute";
import LandingScreen from "./screens/LandingScreen";
import AdminScreen from "./screens/AdminScreen";
import EmpresaScreen from "./screens/EmpresaScreen";

/**
 * Ruta pública "/". Si el usuario ya tiene sesión válida lo
 * redirigimos al panel que le corresponde — así los logs
 * inmediatos no muestran un parpadeo de la landing.
 */
function PublicEntry() {
  const { user, status } = useAuth();
  if (status === "loading") return null;
  if (user?.rol === "admin_fundares") return <Navigate to="/admin" replace />;
  if (user?.rol === "empresa") return <Navigate to="/empresa" replace />;
  return <LandingScreen />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<PublicEntry />} />

          <Route
            path="/admin/*"
            element={
              <ProtectedRoute role="admin_fundares">
                <AdminScreen />
              </ProtectedRoute>
            }
          />

          <Route
            path="/empresa/*"
            element={
              <ProtectedRoute role="empresa">
                <EmpresaScreen />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
