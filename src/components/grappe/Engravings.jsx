// Small line drawings for the five tools, on a shared 64-unit grid.
const plates = {
  "/simulateur/vin/concevoir": <>
    <path d="M20 6h24c2 15 10 28-12 33C10 34 18 21 20 6ZM32 39v14c-1 3-11 3-11 5h22c0-2-10-2-11-5M18 22q13 4 28 0M22 11l-2 10M22 27q1 6 8 8"/>
    <ellipse cx="32" cy="6" rx="12" ry="2" />
    <path d="m33 34 9-9m-4 8 5-6m-15 6 7-7m-11 5 5-5m-6 2 2-2" />
  </>,
  "/simulateur/vin/trouver": <>
    <path d="M12 9h30l8 8v20M12 9v46h22M42 9v9h8M18 17h15M18 24h24M18 30h12M18 37h7M18 44h7"/>
    <circle cx="40" cy="41" r="11"/><path d="M33 42a7 7 0 0 1 7-8M47 50l10 10 3-3-10-10"/>
  </>,
  "/simulateur/vin": <>
    <path d="M8 16h48v5H8zM13 21v34h4V21m30 0v34h4V21M9 55h46v4H9zM22 34h20v17H22zM20 37h24m-24 10h24M27 34v17m5-17v17m5-17v17M20 30h24v4H20zM29 30V6h6v24M20 8h24m-15 4 6 2m-6 8 6 2m-6 1 6 2"/>
  </>,
  "/simulateur/biere": <>
    <path d="M31 59 34 7M33 15C28 9 26 6 24 4m9 14 9-13M32 23Q19 22 17 10q13 3 15 13Zm1 3q2-12 14-14-2 11-14 14ZM32 35Q18 32 14 21q14 1 18 14Zm0 3q5-13 18-15-5 12-18 15ZM31 48Q18 44 14 33q13 2 17 15Zm1 2q4-11 18-15-4 11-18 15Z"/>
  </>,
  "/simulateur/spiritueux": <>
    <path d="M20 32c-25-23 27-23 3 0 18 4 18 24 5 24H13C0 56 1 36 20 32ZM18 13V8q0-5 6-4l26 11v17M12 21q1-4 6-5M8 45q1-5 8-8M5 46h32M6 50h29M43 32h14v22H43ZM43 40l14-4M43 46l14-4M43 52l14-4M50 54v4"/>
  </>
};
export function Engraving({ path }) {
  return <svg className="engraving" viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor"
    strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{plates[path]}</svg>;
}
