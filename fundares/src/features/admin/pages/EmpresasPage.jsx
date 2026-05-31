import { Routes, Route } from "react-router-dom";
import EmpresasListPage from "./empresas/EmpresasListPage";
import EmpresaFormPage from "./empresas/EmpresaFormPage";

/**
 * Subrouter de empresas. Las rutas detalle (/sucursales) las
 * agrego en tanda 3.
 */
export default function EmpresasPage() {
  return (
    <Routes>
      <Route index element={<EmpresasListPage />} />
      <Route path="nueva" element={<EmpresaFormPage />} />
      <Route path=":id/editar" element={<EmpresaFormPage />} />
    </Routes>
  );
}
