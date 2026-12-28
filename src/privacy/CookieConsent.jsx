import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { AUDIENCE_AVAILABLE, CONSENT_KEY, makeChoice, readChoice, validChoice } from './consent';
import AnalyticsTracker from '../analytics/AnalyticsTracker';
import { clearAudienceIdentity } from '../analytics/analytics';
import './cookies.css';

const Context = createContext(null);
export function useCookieConsent() { return useContext(Context); }
function currentChoice() { try { return readChoice(window.localStorage); } catch { return null; } }
export default function CookieConsent({ children }) {
 const [choice, setChoice] = useState(currentChoice);
 const [visible, setVisible] = useState(false);
 const [details, setDetails] = useState(false);
 const [audience, setAudience] = useState(false);
 const [notice, setNotice] = useState('');
 const heading = useRef(null);
 const opener = useRef(null);
 const memoryOnly = useRef(false);
 useEffect(() => {
   function sync(event) {
     if(event?.type === 'storage' && event.key !== CONSENT_KEY && event.key !== null) return;
     if(memoryOnly.current && event?.type !== 'storage') return;
     const next = currentChoice(); setChoice(next); setAudience(next?.audience ?? false); setVisible(false); setDetails(false);
   }
   window.addEventListener('storage', sync); window.addEventListener('focus', sync);
   return () => { window.removeEventListener('storage', sync); window.removeEventListener('focus', sync); };
 }, []);
 useEffect(() => {
   if(!choice) return;
   let timer;
   function checkExpiry() {
     if (!validChoice(choice)) { setChoice(null); setAudience(false); setVisible(true); setDetails(false); return; }
     timer = window.setTimeout(checkExpiry, Math.min(Math.max(0, choice.expiresAt-Date.now())+20, 2147483647));
   }
   checkExpiry();
   return () => window.clearTimeout(timer);
 }, [choice]);
 function open() {
   opener.current = document.activeElement;
   setAudience(choice?.audience ?? false); setVisible(true); setDetails(true);
   requestAnimationFrame(() => heading.current?.focus());
 }
 function close() { setVisible(false); opener.current?.focus(); }
 function save(action, value) {
   const next = makeChoice(action,value); setChoice(next); setVisible(false); setDetails(false);
   try { window.localStorage.setItem(CONSENT_KEY, JSON.stringify(next)); memoryOnly.current=false; setNotice('Vos préférences cookies ont été enregistrées.'); }
   catch { memoryOnly.current=true; setNotice('Choix appliqué pour cette visite. Le navigateur empêche sa mémorisation.'); }
   window.dispatchEvent(new CustomEvent('cobalith:consent-change',{detail:next}));
   if (!next.audience) clearAudienceIdentity();
   opener.current?.focus();
 }
 return <Context.Provider value={{ open, choice, visible, details, audience, setAudience, close, save, heading, notice }}>
   {children}
   <AnalyticsTracker choice={choice} />
 </Context.Provider>;
}
