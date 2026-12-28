export function Symbols() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true"><defs><symbol id="cristal" viewBox="0 0 37 47">
  <g stroke="currentColor" fill="none" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
   <path d="M18 45 4 35 1 30l5-2-2-8 3-4 4 4v-9l7-10 8 10v8l4-3 3 6-2 6 5 2-3 6Z"/>
   <path d="M18 45V16L11 11l7-10v15l8-5M18 45l8-26m-8 26L11 20M7 16l2 8 9 21L6 28m12 17 10-19 2-10M18 45l13-17M4 20l5 4 2-4m15-1 2 7 5-4M1 30l9 5 8 10 8-9 10-6"/>
   <path d="m18 16 8-5v8l-8 26zM7 16l2 8-5-4M18 45 4 35l-3-5 9 5ZM28 26l5-4-2 6-13 17Z" fill="currentColor"/>
  </g>
 </symbol>
 <symbol id="cle" viewBox="0 0 34 31">
  <g fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round">
   <path d="M21 13a6.6 6.6 0 1 1 2.2 2.1L8.7 29.5l-1.6-1.6 1.1-1.1-3.1-3.1-1.4 1.4-1.8-1.8 3.8-3.8 4.9 4.8 2-2-2.8-2.8 2.1-2.1 2.8 2.7"/>
   <circle cx="26" cy="9.3" r="2.9"/>
  </g>
 </symbol>
<symbol id="down" viewBox="0 0 24 24"><path d="M12 3v18m-7-7 7 7 7-7"/></symbol>
<symbol id="up" viewBox="0 0 24 24"><path d="M12 21V3m-7 7 7-7 7 7"/></symbol>
<symbol id="go" viewBox="0 0 24 24"><path d="M2 12h20m-7-7 7 7-7 7"/></symbol>
<symbol id="prev" viewBox="0 0 24 24"><path d="M22 12H2m7-7-7 7 7 7"/></symbol>
<symbol id="sun" viewBox="0 0 24 24"><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42m-14.14 0 1.42-1.42m11.3-11.3 1.42-1.42M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0"/></symbol>
<symbol id="moon" viewBox="0 0 24 24"><path d="M20 14A9 9 0 0 1 10 3a9 9 0 1 0 10 11Z"/></symbol>
<symbol id="chev" viewBox="0 0 24 24"><path d="M5 9l7 7 7-7"/></symbol>
<symbol id="menu" viewBox="0 0 24 24"><path d="M2 8h20M2 16h20"/></symbol>
<symbol id="rewind" viewBox="0 0 24 24"><path d="M4 5v6h6M4 11a8 8 0 1 1 1 6"/></symbol>
<symbol id="glass" viewBox="0 0 24 24"><path d="M7 3h10l1 6a6 6 0 1 1-12 0l1-6m-1 6q6 2 12 0m-6 6v6m-4 0h8"/></symbol>
<symbol id="back" viewBox="0 0 24 24"><path d="M21 12H3m7-7-7 7 7 7"/></symbol>
</defs></svg>
  );
}

export function Icon({ name }) {
  const box = { cristal: "0 0 37 47", cle: "0 0 34 31" };
  return <svg className={"icon " + name} viewBox={box[name] || "0 0 24 24"} aria-hidden="true">
    <use href={"#" + name} />
  </svg>;
}

export function Grapes() {
  return (
    <svg className="bunch" viewBox="0 0 256 178" aria-hidden="true">
<defs>
 <g id="berry" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" fill="none">
  <path d="M-14-4-8-13 2-15 12-10 15 1 11 10 2 15-8 13-15 5Z" fill="var(--berry)" strokeWidth="1.85"/>
  <path d="M-13 3Q-13-9 0-13Q10-13 13-5M-9-5-5-9-2-9M9-7Q13 1 6 8M12-1Q10 10-1 12M11 5Q8 11 4 12M8 3Q5 9-4 9" strokeWidth="1.15"/>
  <path d="M-11-3-7-9-3-10-6-6Z" fill="currentColor" stroke="none"/>
 </g>
</defs>
<g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
 <path pathLength="1" d="M105 64Q117 48 129 44Q145 39 150 28L154 16 160 19Q155 39 136 45Q121 47 113 65ZM141 42 150 36 161 36 151 39Z" strokeWidth="2.1"/>
 <path pathLength="1" d="M137 43Q129 50 129 62M115 53Q90 57 77 77M124 50Q150 52 155 81" strokeWidth="2.1"/>
 <path pathLength="1" d="M135 44C111 50 95 27 66 40C43 50 38 79 60 79C83 79 79 49 62 57C49 63 50 94 27 93C13 93 9 75 20 73C31 71 32 84 26 84" strokeWidth="1.65"/>
 <path pathLength="1" d="M137 43C105 46 90 23 62 39Q36 54 49 75M93 35Q82 22 70 28C58 33 47 25 52 20" strokeWidth="1.2"/>
 <path pathLength="1" d="M154 38Q163 23 177 19L174 24 187 20 182 27 194 24 185 36 188 38 200 27 203 32 215 26 212 32 224 31 222 34 240 43 226 48 228 52 218 51 215 57 202 55 193 50 194 55 209 64 203 65 211 74 203 73 202 78 193 74 189 82 182 68 176 68 173 56 168 58 164 65 159 56 161 47 154 38Z" strokeWidth="2"/>
 <path pathLength="1" d="M156 38 191 42 231 43M157 39 175 47 189 64 204 70M159 39 176 34 184 29M166 40 177 53 187 71M158 42 166 57M183 41 202 36 210 31M193 42 210 49 221 49M168 41 189 48 201 53" strokeWidth="1.55"/>
 <path pathLength="1" d="M178 38 186 34M172 37 181 32M165 37 180 26M173 28 163 36M167 29 159 37M186 39 194 34M198 40 205 36M207 40 212 37M212 41 219 35M221 40 225 37M222 45 228 45M215 44 221 47M208 44 216 48M205 45 212 48M213 54 203 50M188 45 199 49M181 44 190 47M180 48 186 50M181 51 191 55M184 55 194 59M188 60 199 64M179 54 184 63M191 72 187 65M195 72 194 68M164 44 168 52M169 44 177 50M188 67 193 71M167 48 171 51M164 53 162 47" strokeWidth="1.1"/>
 <path pathLength="1" d="M153 35Q158 10 189 12C203 13 203 3 197 3" strokeWidth="1.35"/>
</g>
<use style={{animationDelay:"312ms"}} href="#berry" transform="translate(106 84) rotate(-24) scale(1.133)"/>
<use style={{animationDelay:"285ms"}} href="#berry" transform="translate(133 75) rotate(7) scale(1.000)"/>
<use style={{animationDelay:"327ms"}} href="#berry" transform="translate(154 89) rotate(-11) scale(0.867)"/>
<use style={{animationDelay:"306ms"}} href="#berry" transform="translate(71 82) rotate(20) scale(0.800)"/>
<use style={{animationDelay:"375ms"}} href="#berry" transform="translate(88 105) rotate(2) scale(0.933)"/>
<use style={{animationDelay:"384ms"}} href="#berry" transform="translate(133 108) rotate(-16) scale(1.133)"/>
<use style={{animationDelay:"477ms"}} href="#berry" transform="translate(111 139) rotate(15) scale(0.933)"/>
<use style={{animationDelay:"384ms"}} href="#berry" transform="translate(152 108) rotate(-3) scale(0.733)"/>
<use style={{animationDelay:"240ms"}} href="#berry" transform="translate(104 60) rotate(-21) scale(1.000)"/>
<use style={{animationDelay:"528ms"}} href="#berry" transform="translate(122 156) rotate(10) scale(0.800)"/>
<use style={{animationDelay:"279ms"}} href="#berry" transform="translate(83 73) rotate(-8) scale(1.000)"/>
<use style={{animationDelay:"258ms"}} href="#berry" transform="translate(124 66) rotate(23) scale(1.000)"/>
<use style={{animationDelay:"324ms"}} href="#berry" transform="translate(140 88) rotate(5) scale(1.067)"/>
<use style={{animationDelay:"423ms"}} href="#berry" transform="translate(102 121) rotate(-13) scale(1.000)"/>
<use style={{animationDelay:"456ms"}} href="#berry" transform="translate(133 132) rotate(18) scale(1.000)"/>
<use style={{animationDelay:"339ms"}} href="#berry" transform="translate(76 93) rotate(0) scale(0.867)"/>
<use style={{animationDelay:"366ms"}} href="#berry" transform="translate(117 102) rotate(-18) scale(1.133)"/>
<use style={{animationDelay:"330ms"}} href="#berry" transform="translate(98 90) rotate(13) scale(1.067)"/>
<use style={{animationDelay:"444ms"}} href="#berry" transform="translate(119 128) rotate(-5) scale(0.933)"/>
<use style={{animationDelay:"300ms"}} href="#berry" transform="translate(117 80) rotate(-23) scale(1.000)"/>
</svg>
  );
}
