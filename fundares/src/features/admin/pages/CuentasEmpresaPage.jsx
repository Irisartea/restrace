import { Routes, Route } from "react-router-dom";
import CuentasEmpresaListPage from "./cuentas-empresa/CuentasEmpresaListPage";
import CuentaEmpresaFormPage from "./cuentas-empresa/CuentaEmpresaFormPage";

export default function CuentasEmpresaPage() {
  return (
    <Routes>
      <Route index element={<CuentasEmpresaListPage />} />
      <Route path="nueva" element={<CuentaEmpresaFormPage />} />
      <Route path=":uid/editar" element={<CuentaEmpresaFormPage />} />
    </Routes>
  );
}
