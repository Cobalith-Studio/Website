import { PreferencesProvider } from "./components/grappe/Preferences";
import { Navigate, Route, Routes, useMatch } from "react-router-dom";
import ProtectedRoute from "./auth/ProtectedRoute";
import TeamLayout from "./components/layout/TeamLayout";
import SiteLayout from "./components/layout/SiteLayout";
import AboutPage from "./pages/AboutPage";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AudienceAnalytics from "./pages/admin/AudienceAnalytics";
import AssetManager from "./pages/admin/AssetManager";
import Budget from "./pages/admin/Budget";
import KanbanBoard from "./pages/admin/KanbanBoard";
import BeerSimulatorPage from "./pages/BeerSimulatorPage";
import ContactPage from "./pages/ContactPage";
import GamePage from "./pages/GamePage";
import HomePage from "./pages/HomePage";
import { LegalNoticePage, TermsPage, PrivacyPage } from "./pages/LegalPages";
import LoginPage from "./pages/LoginPage";
import NotFoundPage from "./pages/NotFoundPage";
import SimulatorHubPage from "./pages/SimulatorHubPage";
import SpiritsSimulatorPage from "./pages/SpiritsSimulatorPage";
import WineDesignPage from "./pages/WineDesignPage";
import WineRecipeFinderPage from "./pages/WineRecipeFinderPage";
import WineSimulatorPage from "./pages/WineSimulatorPage";

export default function App() {
  const team = Boolean(useMatch("/equipe/*"));
  return (
    <PreferencesProvider team={team}>
      <AppRoutes />
    </PreferencesProvider>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/le-jeu" element={<GamePage />} />
        <Route path="/simulateur" element={<SimulatorHubPage />} />
        <Route path="/simulateur/vin" element={<WineSimulatorPage />} />
        <Route path="/simulateur/vin/concevoir" element={<WineDesignPage />} />
        <Route path="/simulateur/vin/trouver" element={<WineRecipeFinderPage />} />
        <Route path="/simulateur/biere" element={<BeerSimulatorPage />} />
        <Route path="/simulateur/spiritueux" element={<SpiritsSimulatorPage />} />
        <Route path="/a-propos" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/mentions-legales" element={<LegalNoticePage />} />
        <Route path="/conditions-utilisation" element={<TermsPage />} />
        <Route path="/confidentialite" element={<PrivacyPage />} />
        <Route path="/connexion" element={<LoginPage />} />
        <Route path="/inscription" element={<Navigate to="/connexion" replace />} />
        <Route path="/index.html" element={<Navigate to="/" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      <Route element={<ProtectedRoute allowedRoles={["admin"]}><TeamLayout /></ProtectedRoute>}>
        <Route path="/equipe" element={<AdminDashboard />} />
        <Route path="/equipe/kanban" element={<KanbanBoard />} />
        <Route path="/equipe/assets" element={<AssetManager />} />
        <Route path="/equipe/budget" element={<Budget />} />
        <Route path="/equipe/audience" element={<AudienceAnalytics />} />
        <Route path="/equipe/notes" element={<Navigate to="/equipe" replace />} />
      </Route>
      <Route path="/admin" element={<Navigate to="/equipe" replace />} />
      <Route path="/admin/assets" element={<Navigate to="/equipe/assets" replace />} />
      <Route path="/admin/notes" element={<Navigate to="/equipe/notes" replace />} />
      <Route path="/admin/kanban" element={<Navigate to="/equipe/kanban" replace />} />
      <Route path="/admin/budget" element={<Navigate to="/equipe/budget" replace />} />
      <Route path="/admin/audience" element={<Navigate to="/equipe/audience" replace />} />
    </Routes>
  );
}
