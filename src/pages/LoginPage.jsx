import { usePreferences } from "../components/grappe/Preferences";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";

const MAX_EMAIL_LENGTH = 320;
const MAX_PASSWORD_LENGTH = 1024;

export default function LoginPage() {
  const { t } = usePreferences();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const from = location.state?.from;
  const redirectTo = /^\/equipe(?:\/|$)/.test(from?.pathname)
    ? { pathname:from.pathname, search:from.search }
    : "/equipe";

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!supabase) {
      setError("Supabase n'est pas encore configuré.");
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || normalizedEmail.length > MAX_EMAIL_LENGTH || password.length > MAX_PASSWORD_LENGTH) {
      setError("Identifiants invalides.");
      return;
    }

    setIsSubmitting(true);
    let signInError;
    try {
      ({ error: signInError } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password
      }));
    } catch {
      setError("Le serveur ne répond pas. Réessayez dans un instant.");
      return;
    } finally { setIsSubmitting(false); }
    if (signInError) {
      setError("Connexion impossible. Vérifie l'email et le mot de passe.");
      return;
    }

    setMessage("Connexion réussie.");
    navigate(redirectTo, { replace: true });
  }

  return (
    <section className="sign-in">
      <div className="login-form">
        <h1>{t("Espace équipe")}</h1>
        <p>{t("Accès réservé aux comptes validés par Cobalith Studio.")}</p>

        {!isSupabaseConfigured ? (
          <p className="auth-alert auth-alert--error">{t("Connexion désactivée dans cet aperçu local.")}</p>
        ) : null}

        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            <span>{t("Email")}</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              maxLength={MAX_EMAIL_LENGTH}
              required
            />
          </label>
          <label>
            <span>{t("Mot de passe")}</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              maxLength={MAX_PASSWORD_LENGTH}
              required
            />
          </label>

          {error ? <p role="alert" className="auth-alert auth-alert--error">{t(error)}</p> : null}
          {message ? <p role="status" className="auth-alert auth-alert--success">{t(message)}</p> : null}

          <button className="primary" type="submit" disabled={isSubmitting || !isSupabaseConfigured}>
            {t(isSubmitting ? "Connexion..." : "Se connecter")}
          </button>
        </form>

        <p className="auth-switch">{t("Votre e-mail et votre session servent à gérer votre accès.")} <Link to="/confidentialite">{t("Confidentialité & cookies")}</Link></p>
      </div>
    </section>
  );
}
