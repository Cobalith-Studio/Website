import { usePreferences } from "../grappe/Preferences";
import { useCookieConsent } from "../../privacy/CookieConsent";
export default function CookiePreferences() {
 const { t }=usePreferences();
 const consent = useCookieConsent();
 return <button type="button" className="ce-cookie-trigger" onClick={() => consent?.open()}>{t("Cookies")}</button>;
}
