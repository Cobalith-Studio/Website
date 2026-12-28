import { useLocation } from "react-router-dom";
import { LabNav } from "../grappe/LabNav";
import { usePreferences } from "../grappe/Preferences";
import { pages } from "../../data/book";
import "../grappe/labs.css";

export default function SimulatorPage({ children }) {
  const { t } = usePreferences();
  const page = pages[useLocation().pathname.toLowerCase().replace(/\/+$/, "")];
  return <>
    <LabNav />
    <section className="lab-worksheet">
      <h1>{t(page.title)}</h1>
      <div className="lab-workspace">{children}</div>
    </section>
  </>;
}
