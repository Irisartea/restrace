import { Routes, Route, Navigate } from "react-router-dom";
import AdminLayout from "../components/admin/AdminLayout";
import MetricasGlobalesPage from "../features/admin/pages/MetricasGlobalesPage";
import EmpresasPage from "../features/admin/pages/EmpresasPage";
import MaterialesPage from "../features/admin/pages/MaterialesPage";
import RecolectoresPage from "../features/admin/pages/RecolectoresPage";
import CuentasEmpresaPage from "../features/admin/pages/CuentasEmpresaPage";
import InformesEmpresaPage from "../features/admin/pages/InformesEmpresaPage";
import "../features/admin/admin.css";

/**
 * Subrouter del panel admin. Las sub-rutas (formularios crear/editar
 * y páginas detalle) las maneja cada feature internamente con
 * Routes anidados en la tanda 2.
 */
export default function AdminScreen() {
  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route index element={<MetricasGlobalesPage />} />
        <Route path="empresas/*" element={<EmpresasPage />} />
        <Route path="materiales/*" element={<MaterialesPage />} />
        <Route path="recolectores/*" element={<RecolectoresPage />} />
        <Route path="cuentas-empresa/*" element={<CuentasEmpresaPage />} />
        <Route path="informes-empresa/*" element={<InformesEmpresaPage />} />
        <Route path="*" element={<Navigate to="." replace />} />
      </Route>
    </Routes>
  );
}
