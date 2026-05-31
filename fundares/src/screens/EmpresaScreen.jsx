import { Routes, Route, Navigate } from "react-router-dom";
import EmpresaLayout from "../components/empresa/EmpresaLayout";
import DashboardPage from "../features/empresa/pages/DashboardPage";
import ReportesPage from "../features/empresa/pages/ReportesPage";
import InformesPage from "../features/empresa/pages/InformesPage";
import EduAIPage from "../features/empresa/pages/EduAIPage";
import RankingPage from "../features/empresa/pages/RankingPage";
import "../features/empresa/empresa.css";

export default function EmpresaScreen() {
  return (
    <Routes>
      <Route element={<EmpresaLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="reportes" element={<ReportesPage />} />
        <Route path="informes" element={<InformesPage />} />
        <Route path="edu-ai" element={<EduAIPage />} />
        <Route path="ranking" element={<RankingPage />} />
        <Route path="*" element={<Navigate to="." replace />} />
      </Route>
    </Routes>
  );
}
