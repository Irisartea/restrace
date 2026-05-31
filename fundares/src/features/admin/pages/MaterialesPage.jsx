import { Routes, Route } from "react-router-dom";
import MaterialesListPage from "./materiales/MaterialesListPage";
import MaterialFormPage from "./materiales/MaterialFormPage";

export default function MaterialesPage() {
  return (
    <Routes>
      <Route index element={<MaterialesListPage />} />
      <Route path="nuevo" element={<MaterialFormPage />} />
      <Route path=":id/editar" element={<MaterialFormPage />} />
    </Routes>
  );
}
