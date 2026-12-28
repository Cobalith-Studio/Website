import { usePreferences } from "../components/grappe/Preferences";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";

function TeamMessage({ title, children }) {
  const { t } = usePreferences();
  return <main className="work-page">
    <h1 aria-live="polite">{t(title)}</h1>
    {children}
    <p><Link className="action" to="/">{t("Retour au site")}</Link></p>
  </main>;
}

export default function ProtectedRoute({ children, allowedRoles = ["team", "admin"] }) {
  const { t } = usePreferences();
  const location = useLocation();
  const { isConfigured, isLoading, user, profile, isApproved, role, refreshProfile } = useAuth();

  if (!isConfigured) return <Navigate to="/connexion" replace />;
  if (isLoading) return <TeamMessage title={t("Vérification de la session…")} />;

  if (!user) {
    return <Navigate to="/connexion" replace state={{ from: location }} />;
  }

  if (!profile || !isApproved) {
    return <TeamMessage title={t("Compte en attente")}>
      <p>{t("Le studio doit encore valider l’accès de ce compte.")}</p>
      <button className="admin-button" onClick={refreshProfile}>{t("Vérifier mon accès")}</button>
    </TeamMessage>;
  }
  if (!allowedRoles.includes(role)) {
    return <TeamMessage title={t("Accès réservé à l’administration")} />;
  }
  return children;
}
