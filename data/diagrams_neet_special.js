/* PYQZero — Verified Special NEET Diagrams Pack (24 Textbook-Accurate 1-to-1 SVGs)
 * Registers Physics (10), Chemistry (6), and Biology (8, with interactive self-test labels)
 * via window.PYQDiagrams.register(questionId, entry).
 */
(function () {
  'use strict';
  if (!window.PYQDiagrams || typeof window.PYQDiagrams.register !== 'function') return;

  function wrap(w, h, uid, body) {
    const id = 'pzsp' + uid;
    const M = {
      arr: `url(#${id}_arr)`,
      acc: `url(#${id}_acc)`,
      em:  `url(#${id}_em)`,
      red: `url(#${id}_red)`,
      blu: `url(#${id}_blu)`
    };
    const defs = `<defs>
      <marker id="${id}_arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="currentColor"/></marker>
      <marker id="${id}_acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#f97316"/></marker>
      <marker id="${id}_em"  viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#10b981"/></marker>
      <marker id="${id}_red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#ef4444"/></marker>
      <marker id="${id}_blu" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#3b82f6"/></marker>
    </defs>`;
    return `<svg class="pz-diagram-svg w-full h-auto max-h-[260px] block mx-auto select-none" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${defs}${body(M)}</svg>`;
  }

  function pill(text, x, y, color) {
    const c = color || '#f97316';
    const w = Math.max(72, text.length * 6.2 + 16);
    return `<rect x="${(x - w / 2).toFixed(1)}" y="${(y - 11).toFixed(1)}" width="${w.toFixed(1)}" height="20" rx="10" fill="${c}" fill-opacity="0.14" stroke="${c}" stroke-width="1.3"/>` +
           `<text x="${x}" y="${y + 3}" text-anchor="middle" font-size="10" font-weight="800" fill="${c}">${text}</text>`;
  }

  function bio(x, y, txt, color, anchor) {
    return `<text class="pz-bio-label" x="${x}" y="${y}" text-anchor="${anchor || 'middle'}" font-size="10" font-weight="800" fill="${color || '#3b82f6'}">${txt}</text>`;
  }

  const R = window.PYQDiagrams.register;

  // 1. Right-angled Prism (NEET 2024 Q15)
  R('NEET-2025-P-D01', {
    title: 'Right-Angled Prism (Grazing Emergence)',
    subtitle: '∠A = 90°, i = 30°, Find μ',
    category: 'Physics • Ray Optics',
    build: (uid) => wrap(440, 215, uid, (M) => `
      <polygon points="220,30 110,175 330,175" fill="#3b82f6" fill-opacity="0.10" stroke="#3b82f6" stroke-width="2.4"/>
      <text x="220" y="22" text-anchor="middle" font-size="11" font-weight="800" fill="currentColor">A (90°)</text>
      <text x="98" y="182" text-anchor="middle" font-size="11" font-weight="800" fill="currentColor">B</text>
      <text x="342" y="182" text-anchor="middle" font-size="11" font-weight="800" fill="currentColor">C</text>
      <line x1="88" y1="88" x2="212" y2="152" stroke="currentColor" stroke-width="1.2" stroke-dasharray="4 3" opacity="0.6"/>
      <line x1="62" y1="142" x2="156" y2="115" stroke="#f97316" stroke-width="2.5" marker-end="${M.acc}"/>
      <line x1="156" y1="115" x2="284" y2="115" stroke="#f97316" stroke-width="2.5" marker-end="${M.acc}"/>
      <line x1="284" y1="115" x2="340" y2="188" stroke="#ef4444" stroke-width="2.5" marker-end="${M.red}"/>
      <text x="95" y="114" font-size="10.5" font-weight="800" fill="#f97316">i = 30°</text>
      <text x="220" y="106" text-anchor="middle" font-size="10" font-weight="700" fill="#f97316">Parallel to BC</text>
      <text x="262" y="132" font-size="10" font-weight="800" fill="#ef4444">C</text>
      <text x="368" y="156" text-anchor="middle" font-size="10" font-weight="700" fill="#ef4444">Grazes AC</text>
      ${pill('r + C = 90°', 368, 52, '#10b981')}
      <text x="220" y="204" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor" opacity="0.8">Snell: sin 30° = μ sin r, sin C = 1/μ</text>
    `)
  });

  // 2. x-t Graph (NEET 2022)
  R('NEET-2025-P-D02', {
    title: 'Displacement–Time (x–t) Graph',
    subtitle: 'θ_A = 30°, θ_B = 45°',
    category: 'Physics • Kinematics',
    build: (uid) => wrap(440, 215, uid, (M) => `
      <line x1="75" y1="175" x2="360" y2="175" stroke="currentColor" stroke-width="2" marker-end="${M.arr}"/>
      <line x1="75" y1="175" x2="75" y2="25" stroke="currentColor" stroke-width="2" marker-end="${M.arr}"/>
      <text x="368" y="179" font-size="11" font-weight="800" fill="currentColor">t (time)</text>
      <text x="64" y="24" text-anchor="end" font-size="11" font-weight="800" fill="currentColor">x</text>
      <line x1="75" y1="175" x2="225" y2="25" stroke="#3b82f6" stroke-width="2.6"/>
      <line x1="75" y1="175" x2="310" y2="40" stroke="#f97316" stroke-width="2.6"/>
      <path d="M 145 175 A 70 70 0 0 0 135 140" fill="none" stroke="#f97316" stroke-width="1.6"/>
      <path d="M 120 175 A 45 45 0 0 0 107 143" fill="none" stroke="#3b82f6" stroke-width="1.6"/>
      <text x="152" y="156" font-size="10.5" font-weight="800" fill="#f97316">30°</text>
      <text x="112" y="135" font-size="10.5" font-weight="800" fill="#3b82f6">45°</text>
      <text x="234" y="34" font-size="11" font-weight="800" fill="#3b82f6">Particle B</text>
      <text x="318" y="46" font-size="11" font-weight="800" fill="#f97316">Particle A</text>
      ${pill('Slope = v = tan θ', 355, 118, '#10b981')}
      <text x="220" y="204" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor" opacity="0.8">v_A : v_B = tan 30° : tan 45°</text>
    `)
  });

  // 3. Balanced Wheatstone Bridge
  R('NEET-2025-P-D03', {
    title: 'Wheatstone Bridge Network',
    subtitle: 'Find R_AC (Check P/Q = R/S)',
    category: 'Physics • Current Electricity',
    build: (uid) => wrap(440, 215, uid, () => `
      <line x1="55" y1="108" x2="110" y2="108" stroke="currentColor" stroke-width="2.2"/>
      <line x1="330" y1="108" x2="385" y2="108" stroke="currentColor" stroke-width="2.2"/>
      <polygon points="110,108 220,38 330,108 220,178" fill="none" stroke="currentColor" stroke-width="2.2"/>
      <line x1="220" y1="38" x2="220" y2="178" stroke="#10b981" stroke-width="2"/>
      <circle cx="220" cy="108" r="16" fill="var(--bg-card, #fff)" stroke="#10b981" stroke-width="2.2"/>
      <text x="220" y="112" text-anchor="middle" font-size="11" font-weight="800" fill="#10b981">G</text>
      <circle cx="110" cy="108" r="4" fill="#f97316"/><text x="98" y="102" font-size="11" font-weight="800" fill="#f97316">A</text>
      <circle cx="330" cy="108" r="4" fill="#f97316"/><text x="336" y="102" font-size="11" font-weight="800" fill="#f97316">C</text>
      <circle cx="220" cy="38" r="3.5" fill="currentColor"/><text x="220" y="28" text-anchor="middle" font-size="10.5" font-weight="800" fill="currentColor">B</text>
      <circle cx="220" cy="178" r="3.5" fill="currentColor"/><text x="220" y="196" text-anchor="middle" font-size="10.5" font-weight="800" fill="currentColor">D</text>
      ${pill('P = 10 Ω', 150, 62, '#3b82f6')}
      ${pill('Q = 20 Ω', 290, 62, '#3b82f6')}
      ${pill('R = 15 Ω', 150, 154, '#f97316')}
      ${pill('S = 30 Ω', 290, 154, '#f97316')}
    `)
  });

  // 4. Three-Polaroid Setup (Re-NEET 2024 Q42)
  R('NEET-2025-P-D04', {
    title: 'Three-Polaroid Malus Law Setup',
    subtitle: 'I₀ → A → B (60°) → C (45°)',
    category: 'Physics • Wave Optics',
    build: (uid) => wrap(440, 210, uid, (M) => `
      <line x1="28" y1="105" x2="405" y2="105" stroke="#f97316" stroke-width="2.4" marker-end="${M.acc}"/>
      <text x="58" y="92" text-anchor="middle" font-size="10.5" font-weight="800" fill="#f97316">I₀ (Unpol.)</text>
      <ellipse cx="120" cy="105" rx="14" ry="52" fill="#3b82f6" fill-opacity="0.16" stroke="#3b82f6" stroke-width="2.2"/>
      <line x1="120" y1="64" x2="120" y2="146" stroke="#3b82f6" stroke-width="2" stroke-dasharray="4 3"/>
      <text x="120" y="42" text-anchor="middle" font-size="10.5" font-weight="800" fill="#3b82f6">A (0°)</text>
      <ellipse cx="225" cy="105" rx="14" ry="52" fill="#10b981" fill-opacity="0.16" stroke="#10b981" stroke-width="2.2"/>
      <line x1="212" y1="72" x2="238" y2="138" stroke="#10b981" stroke-width="2" stroke-dasharray="4 3"/>
      <text x="225" y="42" text-anchor="middle" font-size="10.5" font-weight="800" fill="#10b981">B (60° to A)</text>
      <ellipse cx="330" cy="105" rx="14" ry="52" fill="#a855f7" fill-opacity="0.16" stroke="#a855f7" stroke-width="2.2"/>
      <line x1="316" y1="84" x2="344" y2="126" stroke="#a855f7" stroke-width="2" stroke-dasharray="4 3"/>
      <text x="330" y="42" text-anchor="middle" font-size="10.5" font-weight="800" fill="#a855f7">C (45° to B)</text>
      <text x="172" y="130" text-anchor="middle" font-size="10" font-weight="800" fill="currentColor">I₀/2</text>
      <text x="278" y="130" text-anchor="middle" font-size="10" font-weight="800" fill="currentColor">I₂</text>
      <text x="392" y="92" text-anchor="middle" font-size="10.5" font-weight="800" fill="#ef4444">I_out = ?</text>
      <text x="220" y="192" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor" opacity="0.8">Malus Law: I = I_in cos²θ</text>
    `)
  });

  // 5. Cyclic P-V Diagram
  R('NEET-2025-P-D05', {
    title: 'Clockwise Cyclic P–V Process',
    subtitle: 'Work Done = Enclosed Area',
    category: 'Physics • Thermodynamics',
    build: (uid) => wrap(440, 215, uid, (M) => `
      <line x1="78" y1="175" x2="370" y2="175" stroke="currentColor" stroke-width="2" marker-end="${M.arr}"/>
      <line x1="78" y1="175" x2="78" y2="25" stroke="currentColor" stroke-width="2" marker-end="${M.arr}"/>
      <text x="378" y="179" font-size="11" font-weight="800" fill="currentColor">V</text>
      <text x="68" y="28" text-anchor="end" font-size="11" font-weight="800" fill="currentColor">P</text>
      <rect x="140" y="55" width="160" height="80" fill="#10b981" fill-opacity="0.14" stroke="#10b981" stroke-width="2.4"/>
      <line x1="140" y1="55" x2="230" y2="55" stroke="#10b981" stroke-width="2.4" marker-end="${M.em}"/>
      <line x1="300" y1="55" x2="300" y2="100" stroke="#10b981" stroke-width="2.4" marker-end="${M.em}"/>
      <line x1="300" y1="135" x2="210" y2="135" stroke="#10b981" stroke-width="2.4" marker-end="${M.em}"/>
      <line x1="140" y1="135" x2="140" y2="90" stroke="#10b981" stroke-width="2.4" marker-end="${M.em}"/>
      <line x1="78" y1="55" x2="140" y2="55" stroke="currentColor" stroke-dasharray="4 3" opacity="0.5"/>
      <line x1="78" y1="135" x2="140" y2="135" stroke="currentColor" stroke-dasharray="4 3" opacity="0.5"/>
      <line x1="140" y1="135" x2="140" y2="175" stroke="currentColor" stroke-dasharray="4 3" opacity="0.5"/>
      <line x1="300" y1="135" x2="300" y2="175" stroke="currentColor" stroke-dasharray="4 3" opacity="0.5"/>
      <text x="70" y="59" text-anchor="end" font-size="10.5" font-weight="800" fill="currentColor">3P₀</text>
      <text x="70" y="139" text-anchor="end" font-size="10.5" font-weight="800" fill="currentColor">P₀</text>
      <text x="140" y="191" text-anchor="middle" font-size="10.5" font-weight="800" fill="currentColor">V₀</text>
      <text x="300" y="191" text-anchor="middle" font-size="10.5" font-weight="800" fill="currentColor">3V₀</text>
      <text x="130" y="50" font-size="10.5" font-weight="800" fill="#f97316">D</text>
      <text x="306" y="50" font-size="10.5" font-weight="800" fill="#f97316">C</text>
      <text x="306" y="148" font-size="10.5" font-weight="800" fill="#f97316">B</text>
      <text x="128" y="148" font-size="10.5" font-weight="800" fill="#f97316">A</text>
      ${pill('Clockwise: W > 0', 220, 96, '#10b981')}
    `)
  });

  // 6. Capacitor Network
  R('NEET-2025-P-D06', {
    title: 'Series–Parallel Capacitor Network',
    subtitle: 'Find C_AB',
    category: 'Physics • Capacitors',
    build: (uid) => wrap(440, 210, uid, () => `
      <line x1="45" y1="105" x2="105" y2="105" stroke="currentColor" stroke-width="2.2"/>
      <circle cx="45" cy="105" r="4" fill="#f97316"/><text x="34" y="109" font-size="11" font-weight="800" fill="#f97316">A</text>
      <rect x="105" y="58" width="165" height="94" fill="none" stroke="currentColor" stroke-width="2.2"/>
      <rect x="136" y="46" width="16" height="24" fill="var(--bg-card, #fff)"/>
      <line x1="138" y1="45" x2="138" y2="71" stroke="#3b82f6" stroke-width="3"/>
      <line x1="150" y1="45" x2="150" y2="71" stroke="#3b82f6" stroke-width="3"/>
      <text x="144" y="38" text-anchor="middle" font-size="10" font-weight="800" fill="#3b82f6">6 μF</text>
      <rect x="218" y="46" width="16" height="24" fill="var(--bg-card, #fff)"/>
      <line x1="220" y1="45" x2="220" y2="71" stroke="#3b82f6" stroke-width="3"/>
      <line x1="232" y1="45" x2="232" y2="71" stroke="#3b82f6" stroke-width="3"/>
      <text x="226" y="38" text-anchor="middle" font-size="10" font-weight="800" fill="#3b82f6">6 μF</text>
      <rect x="179" y="140" width="16" height="24" fill="var(--bg-card, #fff)"/>
      <line x1="181" y1="139" x2="181" y2="165" stroke="#10b981" stroke-width="3"/>
      <line x1="193" y1="139" x2="193" y2="165" stroke="#10b981" stroke-width="3"/>
      <text x="187" y="182" text-anchor="middle" font-size="10" font-weight="800" fill="#10b981">3 μF</text>
      <line x1="270" y1="105" x2="330" y2="105" stroke="currentColor" stroke-width="2.2"/>
      <line x1="330" y1="90" x2="330" y2="120" stroke="#f97316" stroke-width="3"/>
      <line x1="342" y1="90" x2="342" y2="120" stroke="#f97316" stroke-width="3"/>
      <text x="336" y="80" text-anchor="middle" font-size="10" font-weight="800" fill="#f97316">6 μF</text>
      <line x1="342" y1="105" x2="395" y2="105" stroke="currentColor" stroke-width="2.2"/>
      <circle cx="395" cy="105" r="4" fill="#f97316"/><text x="406" y="109" font-size="11" font-weight="800" fill="#f97316">B</text>
    `)
  });

  // 7. Logic Gate Circuit (NEET 2023 Manipur Q16)
  R('NEET-2025-P-D07', {
    title: 'Bubbled-Input NOR Logic Circuit',
    subtitle: 'Find Equivalent Single Gate',
    category: 'Physics • Digital Electronics',
    build: (uid) => wrap(440, 205, uid, () => `
      <text x="45" y="72" font-size="12" font-weight="800" fill="#3b82f6">A</text>
      <text x="45" y="142" font-size="12" font-weight="800" fill="#3b82f6">B</text>
      <line x1="60" y1="68" x2="115" y2="68" stroke="currentColor" stroke-width="2.2"/>
      <line x1="60" y1="138" x2="115" y2="138" stroke="currentColor" stroke-width="2.2"/>
      <polygon points="115,50 115,86 150,68" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6" stroke-width="2.2"/>
      <circle cx="155" cy="68" r="5" fill="var(--bg-card, #fff)" stroke="#3b82f6" stroke-width="2"/>
      <text x="132" y="42" text-anchor="middle" font-size="9.5" font-weight="700" fill="#3b82f6">NOT</text>
      <polygon points="115,120 115,156 150,138" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6" stroke-width="2.2"/>
      <circle cx="155" cy="138" r="5" fill="var(--bg-card, #fff)" stroke="#3b82f6" stroke-width="2"/>
      <text x="132" y="172" text-anchor="middle" font-size="9.5" font-weight="700" fill="#3b82f6">NOT</text>
      <polyline points="160,68 205,68 205,90 238,90" fill="none" stroke="currentColor" stroke-width="2.2"/>
      <polyline points="160,138 205,138 205,116 238,116" fill="none" stroke="currentColor" stroke-width="2.2"/>
      <text x="182" y="60" text-anchor="middle" font-size="10.5" font-weight="800" fill="#f97316">Ā</text>
      <text x="182" y="155" text-anchor="middle" font-size="10.5" font-weight="800" fill="#f97316">B̄</text>
      <path d="M 232 76 Q 248 103 232 130 L 268 130 Q 298 130 314 103 Q 298 76 268 76 Z" fill="#10b981" fill-opacity="0.16" stroke="#10b981" stroke-width="2.3"/>
      <circle cx="320" cy="103" r="5.5" fill="var(--bg-card, #fff)" stroke="#10b981" stroke-width="2.2"/>
      <text x="272" y="107" text-anchor="middle" font-size="10" font-weight="800" fill="#10b981">NOR</text>
      <line x1="326" y1="103" x2="378" y2="103" stroke="currentColor" stroke-width="2.2"/>
      <text x="390" y="107" font-size="12" font-weight="800" fill="#ef4444">Y</text>
      <text x="220" y="192" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor" opacity="0.8">Apply De Morgan: Y = (Ā + B̄)̄</text>
    `)
  });

  // 8. Photoelectric V0 vs nu Graph
  R('NEET-2025-P-D08', {
    title: 'Stopping Potential (V₀) vs Frequency (ν)',
    subtitle: 'Two Photosensitive Metals M₁ & M₂',
    category: 'Physics • Dual Nature',
    build: (uid) => wrap(440, 215, uid, (M) => `
      <line x1="70" y1="150" x2="380" y2="150" stroke="currentColor" stroke-width="2" marker-end="${M.arr}"/>
      <line x1="70" y1="190" x2="70" y2="25" stroke="currentColor" stroke-width="2" marker-end="${M.arr}"/>
      <text x="388" y="154" font-size="11" font-weight="800" fill="currentColor">ν</text>
      <text x="60" y="28" text-anchor="end" font-size="11" font-weight="800" fill="currentColor">V₀</text>
      <line x1="145" y1="150" x2="265" y2="38" stroke="#3b82f6" stroke-width="2.6"/>
      <line x1="225" y1="150" x2="345" y2="38" stroke="#f97316" stroke-width="2.6"/>
      <circle cx="145" cy="150" r="4" fill="#3b82f6"/>
      <circle cx="225" cy="150" r="4" fill="#f97316"/>
      <text x="145" y="168" text-anchor="middle" font-size="10.5" font-weight="800" fill="#3b82f6">ν₀₁</text>
      <text x="225" y="168" text-anchor="middle" font-size="10.5" font-weight="800" fill="#f97316">ν₀₂</text>
      <text x="272" y="42" font-size="11" font-weight="800" fill="#3b82f6">Metal M₁</text>
      <text x="352" y="42" font-size="11" font-weight="800" fill="#f97316">Metal M₂</text>
      ${pill('Parallel: Slope = h/e', 330, 118, '#10b981')}
      <text x="220" y="202" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor" opacity="0.8">eV₀ = hν − φ₀</text>
    `)
  });

  // 9. Paramagnetic Susceptibility vs T (NEET 2023 Manipur Q15)
  R('NEET-2025-P-D09', {
    title: 'Magnetic Susceptibility (χ) vs Temperature (T)',
    subtitle: 'Curie Law Hyperbola',
    category: 'Physics • Magnetism',
    build: (uid) => wrap(440, 210, uid, (M) => `
      <line x1="80" y1="170" x2="365" y2="170" stroke="currentColor" stroke-width="2" marker-end="${M.arr}"/>
      <line x1="80" y1="170" x2="80" y2="25" stroke="currentColor" stroke-width="2" marker-end="${M.arr}"/>
      <text x="374" y="174" font-size="11" font-weight="800" fill="currentColor">T (K)</text>
      <text x="70" y="30" text-anchor="end" font-size="12" font-weight="800" fill="currentColor">χ</text>
      <path d="M 105 36 Q 125 138 345 156" fill="none" stroke="#a855f7" stroke-width="3"/>
      ${pill('χ = C / T', 235, 76, '#a855f7')}
      <text x="220" y="196" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor" opacity="0.8">Positive susceptibility decreasing inversely with T</text>
    `)
  });

  // 10. Full-Wave Rectifier Waveforms (NEET 2025)
  R('NEET-2025-P-D10', {
    title: 'Full-Wave Rectifier Input & Output',
    subtitle: 'f_in = 50 Hz → Find f_out',
    category: 'Physics • Semiconductors',
    build: (uid) => wrap(440, 215, uid, (M) => `
      <text x="24" y="54" font-size="10" font-weight="800" fill="#3b82f6">AC In</text>
      <line x1="65" y1="60" x2="395" y2="60" stroke="currentColor" stroke-width="1.3" opacity="0.6" marker-end="${M.arr}"/>
      <path d="M 75 60 Q 110 18 145 60 T 215 60 T 285 60 T 355 60" fill="none" stroke="#3b82f6" stroke-width="2.5"/>
      <text x="24" y="154" font-size="10" font-weight="800" fill="#10b981">DC Out</text>
      <line x1="65" y1="160" x2="395" y2="160" stroke="currentColor" stroke-width="1.3" opacity="0.6" marker-end="${M.arr}"/>
      <path d="M 75 160 Q 110 116 145 160 Q 180 116 215 160 Q 250 116 285 160 Q 320 116 355 160" fill="none" stroke="#10b981" stroke-width="2.6"/>
      <line x1="75" y1="100" x2="215" y2="100" stroke="#f97316" stroke-width="1.6" marker-start="${M.acc}" marker-end="${M.acc}"/>
      <text x="145" y="96" text-anchor="middle" font-size="9.5" font-weight="800" fill="#f97316">T_in = 1/50 s (2 pulses)</text>
      ${pill('f_out = 2 f_in', 340, 100, '#f97316')}
    `)
  });

  // 11. Chemistry: Exothermic Energy Profile + Catalyst
  R('NEET-2025-C-D01', {
    title: 'Reaction Coordinate Energy Profile',
    subtitle: 'Uncatalysed vs Catalysed Path',
    category: 'Chemistry • Kinetics',
    build: (uid) => wrap(440, 215, uid, (M) => `
      <line x1="68" y1="180" x2="390" y2="180" stroke="currentColor" stroke-width="2" marker-end="${M.arr}"/>
      <line x1="68" y1="180" x2="68" y2="22" stroke="currentColor" stroke-width="2" marker-end="${M.arr}"/>
      <text x="230" y="198" text-anchor="middle" font-size="10.5" font-weight="800" fill="currentColor">Reaction Coordinate</text>
      <text x="58" y="28" text-anchor="end" font-size="10.5" font-weight="800" fill="currentColor">PE</text>
      <path d="M 85 110 L 130 110 Q 210 14 290 150 L 365 150" fill="none" stroke="#3b82f6" stroke-width="2.6"/>
      <path d="M 130 110 Q 210 56 290 150" fill="none" stroke="#10b981" stroke-width="2.6" stroke-dasharray="6 4"/>
      <line x1="130" y1="110" x2="365" y2="110" stroke="currentColor" stroke-dasharray="3 3" opacity="0.45"/>
      <text x="106" y="102" text-anchor="middle" font-size="10" font-weight="800" fill="currentColor">Reactants</text>
      <text x="335" y="166" text-anchor="middle" font-size="10" font-weight="800" fill="currentColor">Products</text>
      <line x1="210" y1="110" x2="210" y2="48" stroke="#3b82f6" stroke-width="1.5" marker-end="${M.blu}"/>
      <text x="195" y="64" text-anchor="end" font-size="10" font-weight="800" fill="#3b82f6">E_a</text>
      <text x="242" y="84" font-size="10" font-weight="800" fill="#10b981">E'_a (Catalyst)</text>
      <line x1="340" y1="112" x2="340" y2="148" stroke="#ef4444" stroke-width="1.8" marker-end="${M.red}"/>
      <text x="350" y="134" font-size="10" font-weight="800" fill="#ef4444">ΔH &lt; 0</text>
    `)
  });

  // 12. Chemistry: Raoult's Law Positive Deviation
  R('NEET-2025-C-D02', {
    title: 'Positive Deviation from Raoult’s Law',
    subtitle: 'Vapour Pressure vs Mole Fraction',
    category: 'Chemistry • Solutions',
    build: (uid) => wrap(440, 215, uid, () => `
      <rect x="85" y="28" width="270" height="145" fill="none" stroke="currentColor" stroke-width="2"/>
      <line x1="85" y1="112" x2="355" y2="62" stroke="currentColor" stroke-width="1.6" stroke-dasharray="5 4" opacity="0.6"/>
      <line x1="85" y1="173" x2="355" y2="62" stroke="currentColor" stroke-width="1.3" stroke-dasharray="4 4" opacity="0.45"/>
      <line x1="85" y1="112" x2="355" y2="173" stroke="currentColor" stroke-width="1.3" stroke-dasharray="4 4" opacity="0.45"/>
      <path d="M 85 112 Q 220 34 355 62" fill="none" stroke="#ef4444" stroke-width="2.8"/>
      <path d="M 85 173 Q 220 96 355 62" fill="none" stroke="#3b82f6" stroke-width="2.2"/>
      <path d="M 85 112 Q 220 120 355 173" fill="none" stroke="#10b981" stroke-width="2.2"/>
      <text x="76" y="115" text-anchor="end" font-size="10" font-weight="800" fill="#10b981">P°_A</text>
      <text x="364" y="65" font-size="10" font-weight="800" fill="#3b82f6">P°_B</text>
      <text x="85" y="190" text-anchor="middle" font-size="9.5" font-weight="800" fill="currentColor">x_A = 1</text>
      <text x="355" y="190" text-anchor="middle" font-size="9.5" font-weight="800" fill="currentColor">x_B = 1</text>
      ${pill('P_total > P_ideal', 220, 46, '#ef4444')}
    `)
  });

  // 13. Chemistry: Octahedral Crystal Field Splitting
  R('NEET-2025-C-D03', {
    title: 'Octahedral Crystal Field Splitting (Δ_o)',
    subtitle: 'e_g (+0.6 Δ_o) & t_2g (−0.4 Δ_o)',
    category: 'Chemistry • Coordination',
    build: (uid) => wrap(440, 215, uid, (M) => `
      <line x1="45" y1="112" x2="145" y2="112" stroke="currentColor" stroke-width="2.5"/>
      <text x="95" y="132" text-anchor="middle" font-size="10" font-weight="800" fill="currentColor">5 Degenerate</text>
      <text x="95" y="146" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor" opacity="0.75">d-orbitals</text>
      <line x1="145" y1="112" x2="385" y2="112" stroke="currentColor" stroke-width="1.2" stroke-dasharray="4 4" opacity="0.5"/>
      <line x1="145" y1="112" x2="235" y2="56" stroke="#ef4444" stroke-width="1.5" stroke-dasharray="3 3"/>
      <line x1="145" y1="112" x2="235" y2="152" stroke="#10b981" stroke-width="1.5" stroke-dasharray="3 3"/>
      <line x1="240" y1="56" x2="274" y2="56" stroke="#ef4444" stroke-width="3"/>
      <line x1="286" y1="56" x2="320" y2="56" stroke="#ef4444" stroke-width="3"/>
      <text x="280" y="42" text-anchor="middle" font-size="10.5" font-weight="800" fill="#ef4444">e_g (+0.6 Δ_o)</text>
      <line x1="226" y1="152" x2="256" y2="152" stroke="#10b981" stroke-width="3"/>
      <line x1="266" y1="152" x2="296" y2="152" stroke="#10b981" stroke-width="3"/>
      <line x1="306" y1="152" x2="336" y2="152" stroke="#10b981" stroke-width="3"/>
      <text x="281" y="172" text-anchor="middle" font-size="10.5" font-weight="800" fill="#10b981">t_2g (−0.4 Δ_o)</text>
      <line x1="365" y1="58" x2="365" y2="150" stroke="#f97316" stroke-width="2" marker-start="${M.acc}" marker-end="${M.acc}"/>
      <text x="380" y="108" font-size="11" font-weight="800" fill="#f97316">Δ_o</text>
      <text x="220" y="200" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor" opacity="0.8">High-spin d⁵: t_2g³ e_g²</text>
    `)
  });

  // 14. Chemistry: Maxwell-Boltzmann Distribution
  R('NEET-2025-C-D04', {
    title: 'Maxwell–Boltzmann Speed Distribution',
    subtitle: 'Same Gas at T₁ and T₂',
    category: 'Chemistry • Gases',
    build: (uid) => wrap(440, 215, uid, (M) => `
      <line x1="65" y1="175" x2="390" y2="175" stroke="currentColor" stroke-width="2" marker-end="${M.arr}"/>
      <line x1="65" y1="175" x2="65" y2="24" stroke="currentColor" stroke-width="2" marker-end="${M.arr}"/>
      <text x="230" y="196" text-anchor="middle" font-size="10.5" font-weight="800" fill="currentColor">Molecular Speed (u)</text>
      <text x="56" y="34" text-anchor="end" font-size="10" font-weight="800" fill="currentColor">dN/N</text>
      <path d="M 65 175 C 105 175 130 42 162 42 C 194 42 225 162 330 173" fill="none" stroke="#3b82f6" stroke-width="2.6"/>
      <path d="M 65 175 C 125 175 182 88 225 88 C 270 88 308 160 378 173" fill="none" stroke="#f97316" stroke-width="2.6"/>
      <text x="162" y="34" text-anchor="middle" font-size="11" font-weight="800" fill="#3b82f6">T₁ (Lower T)</text>
      <text x="248" y="80" text-anchor="middle" font-size="11" font-weight="800" fill="#f97316">T₂ (Higher T)</text>
      ${pill('Area(T₁) = Area(T₂)', 335, 44, '#10b981')}
    `)
  });

  // 15. Chemistry: First-Order Integrated Rate Plot
  R('NEET-2025-C-D05', {
    title: 'Integrated Rate Law Plot (ln[R] vs t)',
    subtitle: 'Slope = −k, Intercept = ln[R]₀',
    category: 'Chemistry • Kinetics',
    build: (uid) => wrap(440, 210, uid, (M) => `
      <line x1="85" y1="170" x2="365" y2="170" stroke="currentColor" stroke-width="2" marker-end="${M.arr}"/>
      <line x1="85" y1="170" x2="85" y2="25" stroke="currentColor" stroke-width="2" marker-end="${M.arr}"/>
      <text x="374" y="174" font-size="11" font-weight="800" fill="currentColor">t</text>
      <text x="76" y="30" text-anchor="end" font-size="11" font-weight="800" fill="currentColor">ln[R]</text>
      <line x1="85" y1="50" x2="335" y2="155" stroke="#10b981" stroke-width="2.8"/>
      <circle cx="85" cy="50" r="4" fill="#10b981"/>
      <text x="76" y="54" text-anchor="end" font-size="10" font-weight="800" fill="#10b981">ln[R]₀</text>
      ${pill('Slope = −k', 250, 82, '#f97316')}
      <text x="220" y="196" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor" opacity="0.8">ln[R] = −kt + ln[R]₀</text>
    `)
  });

  // 16. Chemistry: Daniell Cell
  R('NEET-2025-C-D06', {
    title: 'Daniell Galvanic Cell (E° = 1.1 V)',
    subtitle: 'Zn | Zn²⁺ || Cu²⁺ | Cu',
    category: 'Chemistry • Electrochemistry',
    build: (uid) => wrap(440, 215, uid, (M) => `
      <rect x="65" y="102" width="110" height="82" rx="6" fill="#3b82f6" fill-opacity="0.10" stroke="#3b82f6" stroke-width="2"/>
      <rect x="265" y="102" width="110" height="82" rx="6" fill="#f97316" fill-opacity="0.10" stroke="#f97316" stroke-width="2"/>
      <rect x="92" y="72" width="16" height="86" rx="2" fill="#64748b"/>
      <rect x="332" y="72" width="16" height="86" rx="2" fill="#ea580c"/>
      <path d="M 145 142 L 145 84 L 295 84 L 295 142" fill="none" stroke="#10b981" stroke-width="8" stroke-linejoin="round" opacity="0.35"/>
      <path d="M 145 142 L 145 84 L 295 84 L 295 142" fill="none" stroke="#10b981" stroke-width="2" stroke-linejoin="round"/>
      <text x="220" y="77" text-anchor="middle" font-size="9.5" font-weight="800" fill="#10b981">Salt Bridge</text>
      <polyline points="100,72 100,36 340,36 340,72" fill="none" stroke="currentColor" stroke-width="2"/>
      <line x1="150" y1="36" x2="290" y2="36" stroke="#ef4444" stroke-width="2.4" marker-end="${M.red}"/>
      <text x="220" y="27" text-anchor="middle" font-size="10" font-weight="800" fill="#ef4444">e⁻ flow (Zn → Cu)</text>
      <text x="120" y="176" text-anchor="middle" font-size="10" font-weight="800" fill="#3b82f6">ZnSO₄ (Anode −)</text>
      <text x="320" y="176" text-anchor="middle" font-size="10" font-weight="800" fill="#f97316">CuSO₄ (Cathode +)</text>
      <text x="100" y="66" text-anchor="middle" font-size="10" font-weight="800" fill="currentColor">Zn</text>
      <text x="340" y="66" text-anchor="middle" font-size="10" font-weight="800" fill="currentColor">Cu</text>
    `)
  });

  // 17. Biology: pBR322 Cloning Vector (NEET 2025)
  R('NEET-2025-B-D01', {
    title: 'Cloning Vector pBR322 (NCERT)',
    subtitle: 'ori, rop, ampᴿ & tetᴿ sites',
    category: 'Biology • Biotechnology',
    interactiveLabels: true,
    build: (uid) => wrap(440, 225, uid, () => `
      <circle cx="220" cy="115" r="68" fill="none" stroke="currentColor" stroke-width="4" opacity="0.35"/>
      <path d="M 155 94 A 68 68 0 0 0 178 168" fill="none" stroke="#3b82f6" stroke-width="8" stroke-linecap="round"/>
      <path d="M 272 72 A 68 68 0 0 1 284 138" fill="none" stroke="#f97316" stroke-width="8" stroke-linecap="round"/>
      <path d="M 192 178 A 68 68 0 0 0 248 178" fill="none" stroke="#10b981" stroke-width="7" stroke-linecap="round"/>
      <path d="M 258 171 A 68 68 0 0 0 278 152" fill="none" stroke="#a855f7" stroke-width="7" stroke-linecap="round"/>
      <text x="220" y="119" text-anchor="middle" font-size="13" font-weight="900" fill="currentColor">pBR322</text>
      ${bio(190, 36, 'EcoRI / ClaI / HindIII', '#ef4444')}
      <line x1="210" y1="40" x2="218" y2="48" stroke="#ef4444" stroke-width="1.6"/>
      ${bio(346, 86, 'BamHI (in tetᴿ)', '#f97316', 'start')}
      <line x1="286" y1="88" x2="340" y2="84" stroke="#f97316" stroke-width="1.6"/>
      ${bio(346, 126, 'SalI (in tetᴿ)', '#f97316', 'start')}
      <line x1="288" y1="122" x2="340" y2="124" stroke="#f97316" stroke-width="1.6"/>
      ${bio(104, 118, 'PstI / PvuI (ampᴿ)', '#3b82f6', 'end')}
      <line x1="152" y1="118" x2="110" y2="116" stroke="#3b82f6" stroke-width="1.6"/>
      ${bio(220, 206, 'ori (Origin of Replication)', '#10b981')}
      ${bio(332, 178, 'rop (PvuII)', '#a855f7', 'start')}
      <line x1="274" y1="164" x2="326" y2="174" stroke="#a855f7" stroke-width="1.6"/>
    `)
  });

  // 18. Biology: Human Nephron (NEET 2025)
  R('NEET-2025-B-D02', {
    title: 'Human Nephron Structure (NCERT)',
    subtitle: 'Glomerulus, PCT, Loop of Henle, DCT',
    category: 'Biology • Human Physiology',
    interactiveLabels: true,
    build: (uid) => wrap(440, 220, uid, () => `
      <path d="M 96 66 C 68 66 68 112 96 112" fill="#f97316" fill-opacity="0.14" stroke="#f97316" stroke-width="2.5"/>
      <circle cx="96" cy="89" r="14" fill="#ef4444" fill-opacity="0.22" stroke="#ef4444" stroke-width="2"/>
      <path d="M 104 110 C 122 110 128 74 148 74 C 166 74 170 112 184 112 L 184 178 C 184 196 226 196 226 178 L 226 96 C 242 96 250 66 272 66 C 292 66 298 94 318 94 L 336 94" fill="none" stroke="#3b82f6" stroke-width="5" stroke-linecap="round"/>
      <line x1="336" y1="44" x2="336" y2="195" stroke="#10b981" stroke-width="7" stroke-linecap="round"/>
      ${bio(92, 46, 'Bowman’s Capsule', '#f97316')}
      ${bio(92, 134, 'Glomerulus', '#ef4444')}
      ${bio(158, 56, 'PCT (70–80% Reabs.)', '#3b82f6')}
      ${bio(205, 210, 'Loop of Henle', '#a855f7')}
      ${bio(274, 48, 'DCT', '#3b82f6')}
      ${bio(385, 122, 'Collecting Duct', '#10b981')}
    `)
  });

  // 19. Biology: Standard Human ECG
  R('NEET-2025-B-D03', {
    title: 'Standard Human ECG Waveform',
    subtitle: 'P-wave, QRS Complex & T-wave',
    category: 'Biology • Circulation',
    interactiveLabels: true,
    build: (uid) => wrap(440, 210, uid, () => `
      <line x1="35" y1="138" x2="405" y2="138" stroke="currentColor" stroke-width="1.2" stroke-dasharray="4 4" opacity="0.45"/>
      <path d="M 40 138 L 95 138 Q 115 104 135 138 L 165 138 L 178 158 L 198 34 L 218 168 L 230 138 L 278 138 Q 312 88 346 138 L 400 138" fill="none" stroke="#ef4444" stroke-width="3" stroke-linejoin="round"/>
      ${bio(115, 96, 'P (Atrial Depol.)', '#3b82f6')}
      ${bio(202, 24, 'R (QRS = Ventricular Depol.)', '#ef4444')}
      <text x="172" y="176" text-anchor="middle" font-size="10" font-weight="800" fill="currentColor">Q</text>
      <text x="220" y="186" text-anchor="middle" font-size="10" font-weight="800" fill="currentColor">S</text>
      ${bio(320, 82, 'T (Ventricular Repol.)', '#10b981')}
    `)
  });

  // 20. Biology: Stirred-Tank Bioreactor (NEET 2025)
  R('NEET-2025-B-D04', {
    title: 'Simple Stirred-Tank Bioreactor (NCERT)',
    subtitle: 'Impeller, Foam Breaker & Sparger',
    category: 'Biology • Biotechnology',
    interactiveLabels: true,
    build: (uid) => wrap(440, 220, uid, () => `
      <path d="M 140 50 L 140 165 Q 220 202 300 165 L 300 50 Z" fill="#3b82f6" fill-opacity="0.09" stroke="#3b82f6" stroke-width="2.5"/>
      <rect x="198" y="22" width="44" height="22" rx="4" fill="#64748b"/>
      <line x1="220" y1="44" x2="220" y2="162" stroke="currentColor" stroke-width="3"/>
      <line x1="176" y1="84" x2="264" y2="84" stroke="#f97316" stroke-width="4" stroke-linecap="round"/>
      <line x1="172" y1="138" x2="268" y2="138" stroke="#10b981" stroke-width="5" stroke-linecap="round"/>
      <line x1="120" y1="168" x2="205" y2="168" stroke="#ef4444" stroke-width="2.4"/>
      <circle cx="210" cy="168" r="5" fill="#ef4444"/>
      <circle cx="204" cy="154" r="2.5" fill="#ef4444"/><circle cx="228" cy="150" r="2.5" fill="#ef4444"/>
      ${bio(220, 16, 'Motor', '#64748b')}
      ${bio(356, 86, 'Foam Breaker', '#f97316')}
      <line x1="268" y1="84" x2="314" y2="84" stroke="#f97316" stroke-width="1.5"/>
      ${bio(362, 140, 'Flat-Bladed Impeller', '#10b981')}
      <line x1="272" y1="138" x2="306" y2="138" stroke="#10b981" stroke-width="1.5"/>
      ${bio(72, 168, 'Sterile Air (Sparger)', '#ef4444')}
      ${bio(82, 92, 'pH / Temp Control', '#a855f7')}
    `)
  });

  // 21. Biology: DNA Replication Fork
  R('NEET-2025-B-D05', {
    title: 'DNA Replication Fork (NCERT)',
    subtitle: 'Leading (Continuous) & Lagging (Okazaki)',
    category: 'Biology • Molecular Basis',
    interactiveLabels: true,
    build: (uid) => wrap(440, 215, uid, (M) => `
      <line x1="195" y1="28" x2="195" y2="82" stroke="#3b82f6" stroke-width="3"/>
      <line x1="245" y1="28" x2="245" y2="82" stroke="#f97316" stroke-width="3"/>
      <line x1="195" y1="82" x2="115" y2="188" stroke="#3b82f6" stroke-width="3"/>
      <line x1="245" y1="82" x2="325" y2="188" stroke="#f97316" stroke-width="3"/>
      <text x="182" y="34" text-anchor="end" font-size="10" font-weight="800" fill="#3b82f6">5′</text>
      <text x="102" y="192" text-anchor="end" font-size="10" font-weight="800" fill="#3b82f6">3′</text>
      <text x="258" y="34" font-size="10" font-weight="800" fill="#f97316">3′</text>
      <text x="338" y="192" font-size="10" font-weight="800" fill="#f97316">5′</text>
      <line x1="135" y1="184" x2="196" y2="104" stroke="#10b981" stroke-width="2.6" marker-end="${M.em}"/>
      <line x1="252" y1="112" x2="274" y2="141" stroke="#ef4444" stroke-width="2.6" marker-end="${M.red}"/>
      <line x1="282" y1="152" x2="304" y2="181" stroke="#ef4444" stroke-width="2.6" marker-end="${M.red}"/>
      ${bio(76, 128, 'Continuous (5′→3′)', '#10b981')}
      ${bio(362, 128, 'Okazaki Fragments', '#ef4444')}
      ${bio(220, 204, 'Polymerisation is ALWAYS 5′ → 3′', '#a855f7')}
    `)
  });

  // 22. Biology: Oxygen-Haemoglobin Dissociation Curve
  R('NEET-2025-B-D06', {
    title: 'Oxygen–Haemoglobin Dissociation Curve',
    subtitle: 'Sigmoid Curve & Right Bohr Shift',
    category: 'Biology • Breathing',
    interactiveLabels: true,
    build: (uid) => wrap(440, 215, uid, (M) => `
      <line x1="72" y1="175" x2="385" y2="175" stroke="currentColor" stroke-width="2" marker-end="${M.arr}"/>
      <line x1="72" y1="175" x2="72" y2="25" stroke="currentColor" stroke-width="2" marker-end="${M.arr}"/>
      <text x="230" y="198" text-anchor="middle" font-size="10" font-weight="800" fill="currentColor">Partial Pressure of O₂ (pO₂, mmHg)</text>
      <text x="64" y="34" text-anchor="end" font-size="9.5" font-weight="800" fill="currentColor">% Sat.</text>
      <path d="M 72 175 C 125 170 150 58 235 46 C 290 39 335 38 370 38" fill="none" stroke="#3b82f6" stroke-width="2.8"/>
      <path d="M 72 175 C 155 172 195 72 285 52 C 330 43 355 41 375 40" fill="none" stroke="#ef4444" stroke-width="2.4" stroke-dasharray="6 4"/>
      <line x1="175" y1="115" x2="218" y2="115" stroke="#ef4444" stroke-width="2" marker-end="${M.red}"/>
      ${bio(148, 60, 'Normal (Lungs)', '#3b82f6')}
      ${bio(304, 118, 'Right Shift (Tissues: ↑pCO₂, ↑H⁺, ↑T)', '#ef4444')}
    `)
  });

  // 23. Biology: Mature Embryo Sac (7-celled, 8-nucleate)
  R('NEET-2025-B-D07', {
    title: 'Mature Embryo Sac (7-Celled, 8-Nucleate)',
    subtitle: 'Chalazal & Micropylar Ends',
    category: 'Biology • Plant Reproduction',
    interactiveLabels: true,
    build: (uid) => wrap(440, 220, uid, () => `
      <ellipse cx="220" cy="110" rx="64" ry="88" fill="#10b981" fill-opacity="0.09" stroke="#10b981" stroke-width="2.4"/>
      <circle cx="196" cy="48" r="10" fill="#3b82f6" fill-opacity="0.22" stroke="#3b82f6" stroke-width="1.8"/>
      <circle cx="220" cy="42" r="10" fill="#3b82f6" fill-opacity="0.22" stroke="#3b82f6" stroke-width="1.8"/>
      <circle cx="244" cy="48" r="10" fill="#3b82f6" fill-opacity="0.22" stroke="#3b82f6" stroke-width="1.8"/>
      <circle cx="212" cy="108" r="7" fill="#a855f7"/>
      <circle cx="228" cy="108" r="7" fill="#a855f7"/>
      <circle cx="220" cy="156" r="12" fill="#ef4444" fill-opacity="0.25" stroke="#ef4444" stroke-width="2"/>
      <ellipse cx="198" cy="172" rx="11" ry="14" fill="#f97316" fill-opacity="0.22" stroke="#f97316" stroke-width="1.8"/>
      <ellipse cx="242" cy="172" rx="11" ry="14" fill="#f97316" fill-opacity="0.22" stroke="#f97316" stroke-width="1.8"/>
      ${bio(352, 46, '3 Antipodals (Chalazal)', '#3b82f6')}
      <line x1="256" y1="46" x2="290" y2="46" stroke="#3b82f6" stroke-width="1.4"/>
      ${bio(352, 110, '2 Polar Nuclei (Central Cell)', '#a855f7')}
      <line x1="242" y1="108" x2="284" y2="108" stroke="#a855f7" stroke-width="1.4"/>
      ${bio(92, 156, 'Egg Cell', '#ef4444')}
      <line x1="120" y1="156" x2="206" y2="156" stroke="#ef4444" stroke-width="1.4"/>
      ${bio(355, 178, 'Synergids + Filiform App.', '#f97316')}
      <line x1="254" y1="176" x2="292" y2="176" stroke="#f97316" stroke-width="1.4"/>
    `)
  });

  // 24. Biology: Autosomal Recessive Pedigree Chart (NEET 2025)
  R('NEET-2025-B-D08', {
    title: 'Pedigree Analysis Chart (NCERT)',
    subtitle: 'Unaffected Parents → Affected Son & Daughter',
    category: 'Biology • Genetics',
    interactiveLabels: true,
    build: (uid) => wrap(440, 210, uid, () => `
      <text x="52" y="56" font-size="11" font-weight="800" fill="currentColor">Gen I</text>
      <text x="52" y="148" font-size="11" font-weight="800" fill="currentColor">Gen II</text>
      <rect x="155" y="38" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.4"/>
      <circle cx="262" cy="51" r="13" fill="none" stroke="currentColor" stroke-width="2.4"/>
      <line x1="181" y1="51" x2="249" y2="51" stroke="currentColor" stroke-width="2.2"/>
      <line x1="215" y1="51" x2="215" y2="96" stroke="currentColor" stroke-width="2.2"/>
      <line x1="125" y1="96" x2="305" y2="96" stroke="currentColor" stroke-width="2.2"/>
      <line x1="125" y1="96" x2="125" y2="128" stroke="currentColor" stroke-width="2.2"/>
      <line x1="215" y1="96" x2="215" y2="128" stroke="currentColor" stroke-width="2.2"/>
      <line x1="305" y1="96" x2="305" y2="128" stroke="currentColor" stroke-width="2.2"/>
      <circle cx="125" cy="141" r="13" fill="#ef4444" stroke="#ef4444" stroke-width="2.2"/>
      <rect x="202" y="128" width="26" height="26" fill="#ef4444" stroke="#ef4444" stroke-width="2.2"/>
      <rect x="292" y="128" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2"/>
      ${bio(168, 28, 'Aa (Carrier)', '#3b82f6')}
      ${bio(262, 28, 'Aa (Carrier)', '#3b82f6')}
      ${bio(125, 174, 'aa (Affected ♀)', '#ef4444')}
      ${bio(215, 174, 'aa (Affected ♂)', '#ef4444')}
      ${bio(305, 174, 'A_ (Normal ♂)', '#10b981')}
      <text x="220" y="198" text-anchor="middle" font-size="9.5" font-weight="700" fill="currentColor" opacity="0.75">□ = Male, ○ = Female, Shaded = Affected</text>
    `)
  });
})();
