import { Routes, Route } from "react-router-dom";
import RecolectoresListPage from "./recolectores/RecolectoresListPage";
import RecolectorFormPage from "./recolectores/RecolectorFormPage";

export default function RecolectoresPage() {
  return (
    <Routes>
      <Route index element={<RecolectoresListPage />} />
      <Route path="nuevo" element={<RecolectorFormPage />} />
      <Route path=":id/editar" element={<RecolectorFormPage />} />
    </Routes>
  );
}
