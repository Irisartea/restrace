import { Routes, Route } from "react-router-dom";
import InformesEmpresaListPage from "./informes-empresa/InformesEmpresaListPage";
import InformeEmpresaFormPage from "./informes-empresa/InformeEmpresaFormPage";

export default function InformesEmpresaPage() {
  return (
    <Routes>
      <Route index element={<InformesEmpresaListPage />} />
      <Route path="nuevo" element={<InformeEmpresaFormPage />} />
      <Route path=":id/editar" element={<InformeEmpresaFormPage />} />
    </Routes>
  );
}
