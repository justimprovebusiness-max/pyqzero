/* PYQZero v5 — Strict 1-to-1 Question-ID Diagram Engine
 * ZERO keyword matching. ZERO diagram repetition.
 * Diagrams render ONLY for explicitly mapped question IDs in DIAGRAM_BY_ID.
 * Supports: placement: 'question', Zoom Modal (pzm<uid>_* markers), Biology .pz-bio-label self-test.
 */
(function () {
  'use strict';
  let _uid = 0;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function wrapSvg(w, h, uid, body) {
    const id = 'pzm' + uid;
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
    return `<svg class="pz-diagram-svg w-full h-auto max-h-[250px] block mx-auto select-none" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${defs}${body(M)}</svg>`;
  }

  function pill(text, x, y, color) {
    const c = color || '#f97316';
    const w = Math.max(76, text.length * 6.4 + 16);
    return `<rect x="${x - w/2}" y="${y - 11}" width="${w}" height="20" rx="10" fill="${c}" fill-opacity="0.14" stroke="${c}" stroke-width="1.3"/>` +
           `<text x="${x}" y="${y + 3}" text-anchor="middle" font-size="10" font-weight="800" fill="${c}">${esc(text)}</text>`;
  }

  function bioLabel(x, y, txt, color, anchor) {
    return `<text class="pz-bio-label" x="${x}" y="${y}" text-anchor="${anchor || 'middle'}" font-size="10.5" font-weight="800" fill="${color || '#3b82f6'}">${esc(txt)}</text>`;
  }

  // Reusable parametric SVG drawing primitives (always called with question-specific values)
  const Draw = {
    seriesAC(uid, elems, source, badge, formula) {
      return wrapSvg(420, 195, uid, () => {
        const n = elems.length;
        const xs = n === 2 ? [145, 275] : [115, 210, 305];
        let comps = '';
        elems.forEach((el, idx) => {
          const x = xs[idx];
          if (el.t === 'R') {
            comps += `<rect x="${x-26}" y="42" width="52" height="22" rx="4" fill="#f97316" fill-opacity="0.16" stroke="#f97316" stroke-width="2.2"/>
                      <text x="${x}" y="57" text-anchor="middle" font-size="10.5" font-weight="800" fill="#f97316">${esc(el.v)}</text>`;
          } else if (el.t === 'L') {
            comps += `<path d="M ${x-26} 53 Q ${x-17} 35 ${x-8} 53 Q ${x} 35 ${x+8} 53 Q ${x+17} 35 ${x+26} 53" fill="none" stroke="#3b82f6" stroke-width="2.5"/>
                      <text x="${x}" y="31" text-anchor="middle" font-size="10.5" font-weight="800" fill="#3b82f6">${esc(el.v)}</text>`;
          } else {
            comps += `<line x1="${x-6}" y1="38" x2="${x-6}" y2="68" stroke="#10b981" stroke-width="3"/>
                      <line x1="${x+6}" y1="38" x2="${x+6}" y2="68" stroke="#10b981" stroke-width="3"/>
                      <text x="${x}" y="31" text-anchor="middle" font-size="10.5" font-weight="800" fill="#10b981">${esc(el.v)}</text>`;
          }
        });
        return `
          <rect x="65" y="53" width="290" height="86" fill="none" stroke="currentColor" stroke-width="2" opacity="0.7"/>
          <rect x="75" y="42" width="270" height="22" fill="var(--bg-card, #fff)"/>
          ${comps}
          <circle cx="210" cy="139" r="18" fill="var(--bg-card, #fff)" stroke="#a855f7" stroke-width="2.3"/>
          <path d="M 200 139 Q 205 129 210 139 T 220 139" fill="none" stroke="#a855f7" stroke-width="2.2"/>
          <text x="210" y="169" text-anchor="middle" font-size="10.5" font-weight="700" fill="#a855f7">${esc(source)}</text>
          ${pill(badge, 336, 102, '#f97316')}
          <text x="210" y="186" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor" opacity="0.8">${esc(formula)}</text>
        `;
      });
    },

    transformer(uid, pLbl, sLbl, badge, note) {
      return wrapSvg(420, 195, uid, () => `
        <rect x="198" y="34" width="6" height="114" fill="currentColor" opacity="0.5"/>
        <rect x="210" y="34" width="6" height="114" fill="currentColor" opacity="0.5"/>
        <path d="M 105 46 L 164 46 C 186 46 186 68 164 68 C 186 68 186 90 164 90 C 186 90 186 112 164 112 C 186 112 186 134 164 134 L 105 134" fill="none" stroke="#3b82f6" stroke-width="2.8"/>
        <path d="M 315 46 L 250 46 C 228 46 228 74 250 74 C 228 74 228 104 250 104 C 228 104 228 134 250 134 L 315 134" fill="none" stroke="#f97316" stroke-width="2.8"/>
        <text x="86" y="84" text-anchor="middle" font-size="10.5" font-weight="800" fill="#3b82f6">Primary</text>
        <text x="86" y="100" text-anchor="middle" font-size="10" font-weight="700" fill="#3b82f6">${esc(pLbl)}</text>
        <text x="334" y="84" text-anchor="middle" font-size="10.5" font-weight="800" fill="#f97316">Secondary</text>
        <text x="334" y="100" text-anchor="middle" font-size="10" font-weight="700" fill="#f97316">${esc(sLbl)}</text>
        ${pill(badge, 210, 20, '#10b981')}
        <text x="210" y="180" text-anchor="middle" font-size="10.5" font-weight="700" fill="#a855f7">${esc(note)}</text>
      `);
    },

    potentiometer(uid, driver, wireLbl, cellLbl, nullLbl, badge) {
      return wrapSvg(420, 195, uid, (M) => `
        <line x1="60" y1="95" x2="360" y2="95" stroke="#3b82f6" stroke-width="4.5"/>
        <circle cx="60" cy="95" r="4" fill="#3b82f6"/><circle cx="360" cy="95" r="4" fill="#3b82f6"/>
        <path d="M 60 95 L 60 36 L 175 36 M 245 36 L 360 36 L 360 95" fill="none" stroke="currentColor" stroke-width="2"/>
        <rect x="175" y="25" width="70" height="22" rx="4" fill="#10b981" fill-opacity="0.16" stroke="#10b981" stroke-width="2"/>
        <text x="210" y="40" text-anchor="middle" font-size="10" font-weight="800" fill="#10b981">${esc(driver)}</text>
        <text x="210" y="84" text-anchor="middle" font-size="10.5" font-weight="700" fill="#3b82f6">${esc(wireLbl)}</text>
        <path d="M 60 95 L 60 152 L 228 152 L 228 103" fill="none" stroke="#f97316" stroke-width="2.2" marker-end="${M.acc}"/>
        <rect x="108" y="140" width="84" height="22" rx="4" fill="#f97316" fill-opacity="0.14" stroke="#f97316" stroke-width="1.8"/>
        <text x="150" y="155" text-anchor="middle" font-size="10" font-weight="800" fill="#f97316">${esc(cellLbl)}</text>
        <text x="235" y="128" font-size="10.5" font-weight="800" fill="#ef4444">${esc(nullLbl)}</text>
        ${pill(badge, 336, 148, '#a855f7')}
      `);
    },

    meterBridge(uid, leftR, rightR, shiftLbl, badge) {
      return wrapSvg(420, 195, uid, (M) => `
        <line x1="55" y1="128" x2="365" y2="128" stroke="#3b82f6" stroke-width="4.5"/>
        <path d="M 55 128 L 55 56 L 110 56 M 176 56 L 244 56 M 310 56 L 365 56 L 365 128" fill="none" stroke="currentColor" stroke-width="2.2"/>
        <rect x="110" y="44" width="66" height="24" rx="4" fill="#f97316" fill-opacity="0.16" stroke="#f97316" stroke-width="2.2"/>
        <text x="143" y="60" text-anchor="middle" font-size="10.5" font-weight="800" fill="#f97316">${esc(leftR)}</text>
        <rect x="244" y="44" width="66" height="24" rx="4" fill="#10b981" fill-opacity="0.16" stroke="#10b981" stroke-width="2.2"/>
        <text x="277" y="60" text-anchor="middle" font-size="10.5" font-weight="800" fill="#10b981">${esc(rightR)}</text>
        <line x1="210" y1="56" x2="195" y2="122" stroke="#a855f7" stroke-width="2.2" marker-end="${M.acc}"/>
        <circle cx="203" cy="88" r="12" fill="var(--bg-card, #fff)" stroke="#a855f7" stroke-width="2"/>
        <text x="203" y="92" text-anchor="middle" font-size="10.5" font-weight="800" fill="#a855f7">G</text>
        <text x="125" y="148" text-anchor="middle" font-size="10.5" font-weight="700" fill="#3b82f6">l</text>
        <text x="280" y="148" text-anchor="middle" font-size="10.5" font-weight="700" fill="#3b82f6">100 − l</text>
        <text x="210" y="176" text-anchor="middle" font-size="10.5" font-weight="700" fill="#ef4444">${esc(shiftLbl)}</text>
        ${pill(badge, 210, 22, '#3b82f6')}
      `);
    },

    galvShunt(uid, gLbl, sLbl, iLbl, badge) {
      return wrapSvg(420, 190, uid, (M) => `
        <line x1="40" y1="92" x2="120" y2="92" stroke="#f97316" stroke-width="2.5" marker-end="${M.acc}"/>
        <text x="72" y="80" text-anchor="middle" font-size="10.5" font-weight="800" fill="#f97316">${esc(iLbl)}</text>
        <path d="M 120 92 L 120 52 L 300 52 L 300 92" fill="none" stroke="#3b82f6" stroke-width="2.2"/>
        <circle cx="210" cy="52" r="18" fill="var(--bg-card, #fff)" stroke="#3b82f6" stroke-width="2.4"/>
        <text x="210" y="56" text-anchor="middle" font-size="11.5" font-weight="800" fill="#3b82f6">G</text>
        <text x="210" y="24" text-anchor="middle" font-size="10.5" font-weight="700" fill="#3b82f6">${esc(gLbl)}</text>
        <path d="M 120 92 L 120 132 L 300 132 L 300 92" fill="none" stroke="#10b981" stroke-width="2.2"/>
        <rect x="172" y="121" width="76" height="22" rx="4" fill="#10b981" fill-opacity="0.16" stroke="#10b981" stroke-width="2"/>
        <text x="210" y="136" text-anchor="middle" font-size="10.5" font-weight="800" fill="#10b981">${esc(sLbl)}</text>
        <line x1="300" y1="92" x2="380" y2="92" stroke="#f97316" stroke-width="2.5" marker-end="${M.acc}"/>
        ${pill(badge, 210, 172, '#a855f7')}
      `);
    },

    capacitor(uid, topLbl, midLbl, botLbl, hasDiel, badge) {
      return wrapSvg(420, 195, uid, () => `
        <line x1="55" y1="92" x2="145" y2="92" stroke="currentColor" stroke-width="2.4"/>
        <line x1="275" y1="92" x2="365" y2="92" stroke="currentColor" stroke-width="2.4"/>
        <rect x="145" y="40" width="10" height="104" rx="2" fill="#3b82f6"/>
        <rect x="265" y="40" width="10" height="104" rx="2" fill="#f97316"/>
        ${hasDiel ? `<rect x="162" y="42" width="96" height="100" rx="4" fill="#a855f7" fill-opacity="0.2" stroke="#a855f7" stroke-width="2"/>` : ''}
        <text x="210" y="26" text-anchor="middle" font-size="10.5" font-weight="800" fill="#3b82f6">${esc(topLbl)}</text>
        <text x="210" y="96" text-anchor="middle" font-size="11.5" font-weight="800" fill="${hasDiel ? '#a855f7' : '#10b981'}">${esc(midLbl)}</text>
        <text x="210" y="164" text-anchor="middle" font-size="10.5" font-weight="700" fill="currentColor">${esc(botLbl)}</text>
        ${pill(badge, 336, 36, '#f97316')}
      `);
    },

    incline(uid, angle, bodyLbl, isCyl, forceLbl, badge) {
      return wrapSvg(420, 195, uid, (M) => `
        <polygon points="65,164 340,164 340,46" fill="#3b82f6" fill-opacity="0.1" stroke="#3b82f6" stroke-width="2.4"/>
        <text x="128" y="154" font-size="12" font-weight="800" fill="#3b82f6">${esc(angle)}</text>
        ${isCyl
          ? `<circle cx="222" cy="79" r="18" fill="#f97316" fill-opacity="0.22" stroke="#f97316" stroke-width="2.4"/><circle cx="222" cy="79" r="3" fill="#f97316"/>`
          : `<g transform="translate(222,82) rotate(-23)"><rect x="-24" y="-15" width="48" height="30" rx="4" fill="#f97316" fill-opacity="0.22" stroke="#f97316" stroke-width="2.4"/></g>`}
        <text x="222" y="54" text-anchor="middle" font-size="10.5" font-weight="800" fill="#f97316">${esc(bodyLbl)}</text>
        <line x1="222" y1="84" x2="176" y2="104" stroke="#ef4444" stroke-width="2.4" marker-end="${M.red}"/>
        <text x="150" y="114" text-anchor="end" font-size="10.5" font-weight="800" fill="#ef4444">${esc(forceLbl)}</text>
        <line x1="222" y1="84" x2="222" y2="144" stroke="currentColor" stroke-width="1.8" stroke-dasharray="4 3" marker-end="${M.arr}"/>
        <text x="234" y="142" font-size="10.5" font-weight="700" fill="currentColor">mg</text>
        ${pill(badge, 120, 32, '#a855f7')}
      `);
    },

    projectile(uid, angle, speed, note, badge) {
      return wrapSvg(420, 195, uid, (M) => `
        <line x1="42" y1="158" x2="386" y2="158" stroke="currentColor" stroke-width="2" marker-end="${M.arr}"/>
        <line x1="56" y1="168" x2="56" y2="24" stroke="currentColor" stroke-width="2" marker-end="${M.arr}"/>
        <path d="M 56 158 Q 210 18 364 158" fill="none" stroke="#f97316" stroke-width="2.8" stroke-dasharray="6 4"/>
        <line x1="56" y1="158" x2="122" y2="102" stroke="#3b82f6" stroke-width="2.8" marker-end="${M.blu}"/>
        <text x="108" y="94" font-size="11" font-weight="800" fill="#3b82f6">${esc(speed)}</text>
        <text x="108" y="150" font-size="11" font-weight="800" fill="#10b981">θ = ${esc(angle)}</text>
        <text x="210" y="182" text-anchor="middle" font-size="10.5" font-weight="700" fill="#a855f7">${esc(note)}</text>
        ${pill(badge, 322, 34, '#f97316')}
      `);
    },

    opticsRay(uid, kind, fLbl, objLbl, note, badge) {
      return wrapSvg(420, 195, uid, (M) => `
        <line x1="25" y1="102" x2="395" y2="102" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 3" opacity="0.6"/>
        ${kind === 'lens'
          ? `<path d="M 210 32 Q 228 102 210 172 Q 192 102 210 32 Z" fill="#3b82f6" fill-opacity="0.18" stroke="#3b82f6" stroke-width="2.4"/>`
          : `<path d="M 270 34 Q 294 102 270 170" fill="none" stroke="#3b82f6" stroke-width="3.2"/>`}
        <line x1="115" y1="102" x2="115" y2="56" stroke="#f97316" stroke-width="2.8" marker-end="${M.acc}"/>
        <text x="115" y="46" text-anchor="middle" font-size="10.5" font-weight="800" fill="#f97316">${esc(objLbl)}</text>
        <line x1="115" y1="56" x2="${kind === 'lens' ? 210 : 278}" y2="56" stroke="#10b981" stroke-width="2" marker-end="${M.em}"/>
        <text x="210" y="22" text-anchor="middle" font-size="10.5" font-weight="800" fill="#3b82f6">${esc(fLbl)}</text>
        <text x="210" y="186" text-anchor="middle" font-size="10.5" font-weight="700" fill="#a855f7">${esc(note)}</text>
        ${pill(badge, 340, 34, '#f97316')}
      `);
    },

    prism(uid, topLbl, muLbl, rayLbl, badge) {
      return wrapSvg(420, 195, uid, (M) => `
        <polygon points="210,30 122,162 298,162" fill="#3b82f6" fill-opacity="0.14" stroke="#3b82f6" stroke-width="2.5"/>
        <line x1="56" y1="126" x2="154" y2="110" stroke="#f97316" stroke-width="2.4" marker-end="${M.acc}"/>
        <line x1="154" y1="110" x2="266" y2="110" stroke="#10b981" stroke-width="2.4"/>
        <line x1="266" y1="110" x2="364" y2="126" stroke="#f97316" stroke-width="2.4" marker-end="${M.acc}"/>
        <text x="210" y="54" text-anchor="middle" font-size="11" font-weight="800" fill="#3b82f6">${esc(topLbl)}</text>
        <text x="210" y="142" text-anchor="middle" font-size="11" font-weight="800" fill="#3b82f6">${esc(muLbl)}</text>
        <text x="210" y="184" text-anchor="middle" font-size="10.5" font-weight="700" fill="#a855f7">${esc(rayLbl)}</text>
        ${pill(badge, 342, 34, '#f97316')}
      `);
    },

    ydse(uid, lamLbl, slitLbl, screenLbl, badge) {
      return wrapSvg(420, 195, uid, () => `
        <rect x="115" y="26" width="8" height="44" fill="currentColor" opacity="0.7"/>
        <rect x="115" y="80" width="8" height="32" fill="currentColor" opacity="0.7"/>
        <rect x="115" y="122" width="8" height="44" fill="currentColor" opacity="0.7"/>
        <line x1="336" y1="26" x2="336" y2="166" stroke="#3b82f6" stroke-width="3.2"/>
        <line x1="123" y1="75" x2="336" y2="54" stroke="#f97316" stroke-width="1.9"/>
        <line x1="123" y1="117" x2="336" y2="54" stroke="#10b981" stroke-width="1.9"/>
        <text x="64" y="100" text-anchor="middle" font-size="10.5" font-weight="800" fill="#3b82f6">${esc(lamLbl)}</text>
        <text x="152" y="100" font-size="10.5" font-weight="800" fill="#f97316">${esc(slitLbl)}</text>
        <text x="230" y="156" text-anchor="middle" font-size="10.5" font-weight="700" fill="#10b981">${esc(screenLbl)}</text>
        ${pill(badge, 230, 26, '#a855f7')}
      `);
    },

    tir(uid, angLbl, medLbl, note, badge) {
      return wrapSvg(420, 190, uid, (M) => `
        <rect x="30" y="96" width="360" height="66" fill="#3b82f6" fill-opacity="0.14"/>
        <line x1="30" y1="96" x2="390" y2="96" stroke="#3b82f6" stroke-width="2.4"/>
        <line x1="210" y1="24" x2="210" y2="162" stroke="currentColor" stroke-width="1.4" stroke-dasharray="4 3" opacity="0.5"/>
        <line x1="130" y1="160" x2="210" y2="96" stroke="#f97316" stroke-width="2.5" marker-end="${M.acc}"/>
        <line x1="210" y1="96" x2="338" y2="96" stroke="#10b981" stroke-width="2.5" marker-end="${M.em}"/>
        <text x="72" y="122" font-size="11" font-weight="800" fill="#3b82f6">${esc(medLbl)}</text>
        <text x="164" y="148" font-size="11" font-weight="800" fill="#f97316">${esc(angLbl)}</text>
        <text x="210" y="182" text-anchor="middle" font-size="10.5" font-weight="700" fill="#a855f7">${esc(note)}</text>
        ${pill(badge, 336, 34, '#f97316')}
      `);
    },

    carnot(uid, hotLbl, coldLbl, midLbl, formula, isRefrig) {
      return wrapSvg(420, 195, uid, (M) => `
        <rect x="135" y="20" width="150" height="32" rx="6" fill="#ef4444" fill-opacity="0.16" stroke="#ef4444" stroke-width="2"/>
        <text x="210" y="40" text-anchor="middle" font-size="11" font-weight="800" fill="#ef4444">${esc(hotLbl)}</text>
        <circle cx="210" cy="96" r="26" fill="#f97316" fill-opacity="0.14" stroke="#f97316" stroke-width="2.2"/>
        <text x="210" y="100" text-anchor="middle" font-size="10.5" font-weight="800" fill="#f97316">${esc(midLbl)}</text>
        <rect x="135" y="142" width="150" height="32" rx="6" fill="#3b82f6" fill-opacity="0.16" stroke="#3b82f6" stroke-width="2"/>
        <text x="210" y="162" text-anchor="middle" font-size="11" font-weight="800" fill="#3b82f6">${esc(coldLbl)}</text>
        <line x1="210" y1="${isRefrig ? 70 : 52}" x2="210" y2="${isRefrig ? 52 : 70}" stroke="#ef4444" stroke-width="2.2" marker-end="${M.red}"/>
        <line x1="210" y1="${isRefrig ? 142 : 122}" x2="210" y2="${isRefrig ? 122 : 142}" stroke="#3b82f6" stroke-width="2.2" marker-end="${M.blu}"/>
        <line x1="${isRefrig ? 320 : 236}" y1="96" x2="${isRefrig ? 236 : 320}" y2="96" stroke="#10b981" stroke-width="2.4" marker-end="${M.em}"/>
        <text x="348" y="100" font-size="11" font-weight="800" fill="#10b981">W</text>
        <text x="210" y="190" text-anchor="middle" font-size="10.5" font-weight="700" fill="#a855f7">${esc(formula)}</text>
      `);
    },

    bohr(uid, trans1, trans2, note, badge) {
      return wrapSvg(420, 195, uid, (M) => `
        <line x1="65" y1="164" x2="345" y2="164" stroke="#3b82f6" stroke-width="2.6"/><text x="45" y="168" font-size="10.5" font-weight="800" fill="#3b82f6">n=1</text>
        <line x1="65" y1="108" x2="345" y2="108" stroke="#10b981" stroke-width="2.2"/><text x="45" y="112" font-size="10.5" font-weight="800" fill="#10b981">n=2</text>
        <line x1="65" y1="74" x2="345" y2="74" stroke="#f97316" stroke-width="2"/><text x="45" y="78" font-size="10.5" font-weight="800" fill="#f97316">n=3</text>
        <line x1="65" y1="36" x2="345" y2="36" stroke="#a855f7" stroke-width="1.8" stroke-dasharray="5 3"/><text x="45" y="40" font-size="10.5" font-weight="800" fill="#a855f7">n=∞</text>
        <line x1="150" y1="108" x2="150" y2="160" stroke="#ef4444" stroke-width="2.5" marker-end="${M.red}"/>
        <text x="150" y="138" text-anchor="end" dx="-6" font-size="10" font-weight="800" fill="#ef4444">${esc(trans1)}</text>
        <line x1="250" y1="${trans2.includes('∞') ? 36 : 74}" x2="250" y2="160" stroke="#f97316" stroke-width="2.5" marker-end="${M.acc}"/>
        <text x="256" y="128" font-size="10" font-weight="800" fill="#f97316">${esc(trans2)}</text>
        <text x="210" y="186" text-anchor="middle" font-size="10.5" font-weight="700" fill="currentColor">${esc(note)}</text>
        ${pill(badge, 338, 22, '#3b82f6')}
      `);
    },

    conicArea(uid, mode, eq1, eq2, note, badge) {
      return wrapSvg(420, 195, uid, (M) => {
        let shape = '';
        if (mode === 'parabola') {
          shape = `<path d="M 300 34 Q 110 98 300 162" fill="none" stroke="#f97316" stroke-width="2.8"/>
                   <circle cx="235" cy="98" r="4" fill="#ef4444"/><text x="242" y="92" font-size="10" font-weight="800" fill="#ef4444">Focus</text>`;
        } else if (mode === 'ellipse') {
          shape = `<ellipse cx="210" cy="98" rx="96" ry="52" fill="#3b82f6" fill-opacity="0.1" stroke="#3b82f6" stroke-width="2.6"/>
                   <circle cx="152" cy="98" r="3.5" fill="#ef4444"/><circle cx="268" cy="98" r="3.5" fill="#ef4444"/>`;
        } else if (mode === 'hyperbola') {
          shape = `<path d="M 142 36 Q 186 98 142 160" fill="none" stroke="#f97316" stroke-width="2.8"/>
                   <path d="M 278 36 Q 234 98 278 160" fill="none" stroke="#f97316" stroke-width="2.8"/>
                   <line x1="120" y1="36" x2="300" y2="160" stroke="currentColor" stroke-width="1.2" stroke-dasharray="4 3" opacity="0.45"/>
                   <line x1="300" y1="36" x2="120" y2="160" stroke="currentColor" stroke-width="1.2" stroke-dasharray="4 3" opacity="0.45"/>`;
        } else if (mode === 'circle') {
          shape = `<circle cx="210" cy="98" r="56" fill="#10b981" fill-opacity="0.1" stroke="#10b981" stroke-width="2.6"/>
                   <line x1="120" y1="136" x2="310" y2="54" stroke="#f97316" stroke-width="2.2"/>`;
        } else {
          shape = `<path d="M 120 156 Q 210 34 300 156 Z" fill="#10b981" fill-opacity="0.18" stroke="#10b981" stroke-width="2.4"/>
                   <line x1="100" y1="142" x2="320" y2="54" stroke="#f97316" stroke-width="2.2"/>`;
        }
        return `
          <line x1="40" y1="98" x2="380" y2="98" stroke="currentColor" stroke-width="1.5" opacity="0.5" marker-end="${M.arr}"/>
          <line x1="210" y1="172" x2="210" y2="20" stroke="currentColor" stroke-width="1.5" opacity="0.5" marker-end="${M.arr}"/>
          ${shape}
          <text x="108" y="34" text-anchor="middle" font-size="10.5" font-weight="800" fill="#3b82f6">${esc(eq1)}</text>
          ${eq2 ? `<text x="108" y="50" text-anchor="middle" font-size="10" font-weight="700" fill="#f97316">${esc(eq2)}</text>` : ''}
          <text x="210" y="186" text-anchor="middle" font-size="10.5" font-weight="700" fill="#a855f7">${esc(note)}</text>
          ${pill(badge, 336, 30, '#10b981')}
        `;
      });
    },

    heights(uid, ang1, ang2, hLbl, note, badge) {
      return wrapSvg(420, 195, uid, () => `
        <line x1="45" y1="158" x2="375" y2="158" stroke="currentColor" stroke-width="2.2"/>
        <line x1="95" y1="158" x2="95" y2="38" stroke="#3b82f6" stroke-width="4.2"/>
        <text x="84" y="102" text-anchor="end" font-size="11" font-weight="800" fill="#3b82f6">${esc(hLbl)}</text>
        <line x1="95" y1="38" x2="225" y2="158" stroke="#f97316" stroke-width="2.2" stroke-dasharray="5 3"/>
        <line x1="95" y1="38" x2="345" y2="158" stroke="#10b981" stroke-width="2.2" stroke-dasharray="5 3"/>
        <text x="208" y="150" font-size="10.5" font-weight="800" fill="#f97316">${esc(ang1)}</text>
        <text x="315" y="150" font-size="10.5" font-weight="800" fill="#10b981">${esc(ang2)}</text>
        <text x="210" y="184" text-anchor="middle" font-size="10.5" font-weight="700" fill="#a855f7">${esc(note)}</text>
        ${pill(badge, 322, 34, '#3b82f6')}
      `);
    },

    cft(uid, complexLbl, spinLbl, t2gLbl, egLbl, formula) {
      return wrapSvg(420, 195, uid, () => `
        <line x1="45" y1="98" x2="135" y2="98" stroke="currentColor" stroke-width="2" opacity="0.6"/>
        <text x="90" y="88" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor">Free Ion d</text>
        <line x1="135" y1="98" x2="215" y2="54" stroke="#ef4444" stroke-width="1.5" stroke-dasharray="4 3"/>
        <line x1="135" y1="98" x2="215" y2="138" stroke="#10b981" stroke-width="1.5" stroke-dasharray="4 3"/>
        <line x1="215" y1="54" x2="325" y2="54" stroke="#ef4444" stroke-width="3"/>
        <text x="270" y="44" text-anchor="middle" font-size="11" font-weight="800" fill="#ef4444">${esc(egLbl)}</text>
        <line x1="215" y1="138" x2="325" y2="138" stroke="#10b981" stroke-width="3"/>
        <text x="270" y="156" text-anchor="middle" font-size="11" font-weight="800" fill="#10b981">${esc(t2gLbl)}</text>
        <text x="355" y="100" font-size="11" font-weight="800" fill="#3b82f6">Δ₀</text>
        <text x="210" y="22" text-anchor="middle" font-size="11" font-weight="800" fill="#3b82f6">${esc(complexLbl)} (${esc(spinLbl)})</text>
        <text x="210" y="184" text-anchor="middle" font-size="10.5" font-weight="700" fill="#a855f7">${esc(formula)}</text>
      `);
    },

    galvanic(uid, anode, cathode, cellVal, note) {
      return wrapSvg(420, 195, uid, (M) => `
        <rect x="65" y="68" width="90" height="82" rx="5" fill="#3b82f6" fill-opacity="0.12" stroke="#3b82f6" stroke-width="2"/>
        <rect x="265" y="68" width="90" height="82" rx="5" fill="#10b981" fill-opacity="0.12" stroke="#10b981" stroke-width="2"/>
        <path d="M 140 94 L 140 46 L 280 46 L 280 94" fill="none" stroke="#a855f7" stroke-width="5" opacity="0.45"/>
        <line x1="95" y1="30" x2="325" y2="30" stroke="#f97316" stroke-width="2.2" marker-end="${M.acc}"/>
        <text x="210" y="22" text-anchor="middle" font-size="10.5" font-weight="800" fill="#f97316">e⁻ flow • ${esc(cellVal)}</text>
        <text x="110" y="114" text-anchor="middle" font-size="10.5" font-weight="800" fill="#3b82f6">${esc(anode)}</text>
        <text x="110" y="132" text-anchor="middle" font-size="9.5" font-weight="700" fill="#3b82f6">Anode (−)</text>
        <text x="310" y="114" text-anchor="middle" font-size="10.5" font-weight="800" fill="#10b981">${esc(cathode)}</text>
        <text x="310" y="132" text-anchor="middle" font-size="9.5" font-weight="700" fill="#10b981">Cathode (+)</text>
        <text x="210" y="182" text-anchor="middle" font-size="10.5" font-weight="700" fill="#a855f7">${esc(note)}</text>
      `);
    },

    ozonolysis(uid, reactant, product, note) {
      return wrapSvg(420, 185, uid, (M) => `
        <rect x="35" y="64" width="122" height="44" rx="8" fill="#3b82f6" fill-opacity="0.14" stroke="#3b82f6" stroke-width="2.2"/>
        <text x="96" y="90" text-anchor="middle" font-size="11" font-weight="800" fill="#3b82f6">${esc(reactant)}</text>
        <line x1="164" y1="86" x2="246" y2="86" stroke="#f97316" stroke-width="2.5" marker-end="${M.acc}"/>
        <text x="205" y="74" text-anchor="middle" font-size="10" font-weight="800" fill="#f97316">1. O₃ / 2. Zn-H₂O</text>
        <rect x="255" y="64" width="132" height="44" rx="8" fill="#10b981" fill-opacity="0.14" stroke="#10b981" stroke-width="2.2"/>
        <text x="321" y="90" text-anchor="middle" font-size="11" font-weight="800" fill="#10b981">${esc(product)}</text>
        <text x="210" y="156" text-anchor="middle" font-size="10.5" font-weight="700" fill="#a855f7">${esc(note)}</text>
      `);
    }
  };

  // =========================================================================
  // 1-TO-1 QUESTION-ID DIAGRAM REGISTRY (91 Bespoke Unique Diagrams)
  // =========================================================================
  const DIAGRAM_BY_ID = {

    // ==================== PHYSICS (42 Bespoke 1-to-1) ====================
    '1ldr2rai3': {
      title: 'Series LR → LCR Circuit (X_L = R, then X_C = X_L)',
      subtitle: 'Find: P₁ / P₂',
      category: 'Physics • AC Circuits',
      build: (u) => Draw.seriesAC(u, [{t:'R',v:'R'},{t:'L',v:'X_L = R'},{t:'C',v:'+ X_C = X_L'}], 'AC Source', 'Find: P₁ / P₂', 'cos φ = R / Z  →  Resonance when X_C = X_L')
    },
    'ftYWCKEbBX1ANDU6Gijgy2xukg0kk5t5': {
      title: 'Series LR Circuit (250 V, 50 Hz, P = 400 W)',
      subtitle: 'cos φ = 0.8 → Unity',
      category: 'Physics • AC Circuits',
      build: (u) => Draw.seriesAC(u, [{t:'R',v:'R'},{t:'L',v:'L (cos φ=0.8)'}], '250 V, 50 Hz (P = 400 W)', 'Find: C for cos φ=1', 'P = V² cos²φ / R  |  X_C = X_L for unity PF')
    },
    '1lsg6y28g': {
      title: 'Step-Down Transformer (2.3 kV, N_p = 3000)',
      subtitle: 'Find: N_s',
      category: 'Physics • AC Circuits',
      build: (u) => Draw.transformer(u, 'V_p = 2.3 kV, N_p = 3000', 'V_s = 230 V, N_s = ?', 'Step-Down', 'V_s / V_p = N_s / N_p')
    },
    'lsan61ku': {
      title: 'Transformer Efficiency (η = 80%, 10 V, 4 kW)',
      subtitle: 'V_s = 240 V',
      category: 'Physics • AC Circuits',
      build: (u) => Draw.transformer(u, '10 V, P_in = 4 kW', 'V_s = 240 V, I_s = ?', 'η = 80%', 'P_out = η · P_in = V_s · I_s')
    },
    '1l5bcfhc0': {
      title: 'Potentiometer Wire (L = 10 m, R = 20 Ω)',
      subtitle: 'Driver 25 V + 30 Ω',
      category: 'Physics • Current Electricity',
      build: (u) => Draw.potentiometer(u, '25 V + 30 Ω', 'Wire: L = 10 m, R = 20 Ω', 'Test Cell E', 'Null point l', 'k = V_AB / L')
    },
    '1ldogpz1r': {
      title: 'Potentiometer Null Point (1.5 V → 60 cm)',
      subtitle: 'Cell Comparison',
      category: 'Physics • Current Electricity',
      build: (u) => Draw.potentiometer(u, 'Driver Cell', 'Potentiometer Wire AB', 'E₁ = 1.5 V', 'l₁ = 60 cm', 'E₁ / E₂ = l₁ / l₂')
    },
    '1ldsq49ou': {
      title: 'Metre Bridge (2 Ω & 3 Ω + Shunt X Ω)',
      subtitle: 'Balance Shift',
      category: 'Physics • Current Electricity',
      build: (u) => Draw.meterBridge(u, '2 Ω', '3 Ω || X Ω', 'Shunt X added across 3 Ω gap', 'Find: X Ω')
    },
    'hcIg5KV9z1Xl432I': {
      title: 'Metre Bridge Interchanged Gaps (Shift = 10 cm)',
      subtitle: 'R₁ + R₂ given',
      category: 'Physics • Current Electricity',
      build: (u) => Draw.meterBridge(u, 'R₁', 'R₂', 'Interchanging R₁, R₂ shifts null left by 10 cm', 'Find: R₁, R₂')
    },
    'qAf99m7xYkpvG8WFPuzVl': {
      title: 'Zener Diode I–V Setup (R = 100 Ω)',
      subtitle: 'Protective Resistor',
      category: 'Physics • Semiconductors',
      build: (u) => wrapSvg(420, 195, u, (M) => `
        <line x1="45" y1="54" x2="135" y2="54" stroke="currentColor" stroke-width="2.2"/>
        <rect x="135" y="42" width="76" height="24" rx="4" fill="#f97316" fill-opacity="0.16" stroke="#f97316" stroke-width="2.2"/>
        <text x="173" y="58" text-anchor="middle" font-size="10.5" font-weight="800" fill="#f97316">R = 100 Ω</text>
        <line x1="211" y1="54" x2="295" y2="54" stroke="currentColor" stroke-width="2.2"/>
        <line x1="295" y1="54" x2="295" y2="146" stroke="#3b82f6" stroke-width="2.4"/>
        <polygon points="282,112 308,112 295,88" fill="#3b82f6" fill-opacity="0.25" stroke="#3b82f6" stroke-width="2"/>
        <path d="M 278 88 L 312 88 L 317 82 M 278 88 L 273 94" fill="none" stroke="#3b82f6" stroke-width="2.4"/>
        <line x1="45" y1="146" x2="295" y2="146" stroke="currentColor" stroke-width="2.2"/>
        <text x="336" y="104" font-size="10.5" font-weight="800" fill="#3b82f6">Zener</text>
        <text x="210" y="178" text-anchor="middle" font-size="10.5" font-weight="700" fill="#a855f7">Reverse Breakdown Voltage Regulator (I_max, P_max)</text>
        ${pill('R = 100 Ω', 95, 102, '#10b981')}
      `)
    },
    '1l57prg1l': {
      title: 'Shunted Galvanometer (G = 72 Ω, S = 8 Ω)',
      subtitle: 'Find: % I_g',
      category: 'Physics • Moving Charges',
      build: (u) => Draw.galvShunt(u, 'G = 72 Ω', 'S = 8 Ω', 'I', 'I_g / I = S / (G + S)')
    },
    'jaoe38c1lsf144o3': {
      title: 'Galvanometer Shunt (25 div → 5 div, S = 24 Ω)',
      subtitle: 'Find: G',
      category: 'Physics • Moving Charges',
      build: (u) => Draw.galvShunt(u, 'G = ? (5/25 div)', 'S = 24 Ω', 'I (25 div)', 'I_g = I/5  →  G = 4S')
    },
    'NEET-2019-P-V19': {
      title: 'NAND Logic Gate Symbol & Truth Table',
      subtitle: 'Y = (A · B)̄',
      category: 'Physics • Digital Electronics',
      build: (u) => wrapSvg(420, 185, u, () => `
        <line x1="85" y1="68" x2="155" y2="68" stroke="#3b82f6" stroke-width="2.6"/>
        <line x1="85" y1="112" x2="155" y2="112" stroke="#3b82f6" stroke-width="2.6"/>
        <path d="M 155 48 L 210 48 A 42 42 0 0 1 210 132 L 155 132 Z" fill="#f97316" fill-opacity="0.16" stroke="#f97316" stroke-width="2.6"/>
        <circle cx="261" cy="90" r="8" fill="var(--bg-card, #fff)" stroke="#ef4444" stroke-width="2.6"/>
        <line x1="269" y1="90" x2="345" y2="90" stroke="#10b981" stroke-width="2.6"/>
        <text x="72" y="72" font-size="12" font-weight="800" fill="#3b82f6">A</text>
        <text x="72" y="116" font-size="12" font-weight="800" fill="#3b82f6">B</text>
        <text x="358" y="94" font-size="12" font-weight="800" fill="#10b981">Y</text>
        <text x="210" y="166" text-anchor="middle" font-size="11" font-weight="800" fill="#a855f7">NAND Gate: Universal Logic Gate</text>
      `)
    },
    '1ldugmb5c': {
      title: 'Parallel Plate Capacitor (A = 40 cm², d = 2 mm)',
      subtitle: 'Dielectric Filled',
      category: 'Physics • Capacitors',
      build: (u) => Draw.capacitor(u, 'Area A = 40 cm²', 'Dielectric K', 'Plate separation d = 2 mm', true, 'C = Kε₀A / d')
    },
    'lv2erj61': {
      title: 'Charged Capacitor (C = 12.5 pF, V = 12.0 V)',
      subtitle: 'Dielectric Inserted',
      category: 'Physics • Capacitors',
      build: (u) => Draw.capacitor(u, 'C₀ = 12.5 pF', 'Battery V = 12.0 V', 'Dielectric inserted after charging', true, 'U = ½CV²')
    },
    'luxwco8e': {
      title: 'Series RC AC Circuit (X_C = 4√3 Ω, R = 4 Ω)',
      subtitle: 'V₀ = 8√2 V',
      category: 'Physics • AC Circuits',
      build: (u) => Draw.seriesAC(u, [{t:'R',v:'R = 4 Ω'},{t:'C',v:'X_C = 4√3 Ω'}], 'V₀ = 8√2 V (V_rms = 8 V)', 'Find: I / Power', 'Z = √(R² + X_C²) = 8 Ω')
    },
    'NEET-2018-P-372': {
      title: 'Series LCR (20 mH, 100 μF, 50 Ω)',
      subtitle: 'V = 10 sin(314t)',
      category: 'Physics • AC Circuits',
      build: (u) => Draw.seriesAC(u, [{t:'L',v:'20 mH'},{t:'C',v:'100 μF'},{t:'R',v:'50 Ω'}], 'V = 10 sin(314t)', 'Find: Power', 'ω = 314 rad/s (f = 50 Hz)')
    },
    'jaoe38c1lsf22kej': {
      title: 'Rolling Cylinder on 60° Incline',
      subtitle: 'Find: a = x/√3 m/s²',
      category: 'Physics • Rotational Motion',
      build: (u) => Draw.incline(u, '60°', 'Solid Cylinder', true, 'a = g sin60° / (1 + I/mR²)', 'Pure Rolling')
    },
    'BuZdpmKL3tYjIoA6oPREZ': {
      title: 'Block Sliding on Rough 30° Incline (m = 2 kg)',
      subtitle: 'a = 3 m/s²',
      category: 'Physics • Laws of Motion',
      build: (u) => Draw.incline(u, '30°', 'm = 2 kg (rough)', false, 'a = 3 m/s² down', 'Find: F_ext up')
    },
    'luyita5l': {
      title: 'Atwood Machine Pulley (m₁, m₂)',
      subtitle: 'Smooth Light Pulley',
      category: 'Physics • Laws of Motion',
      build: (u) => wrapSvg(420, 195, u, (M) => `
        <line x1="150" y1="22" x2="270" y2="22" stroke="currentColor" stroke-width="3"/>
        <line x1="210" y1="22" x2="210" y2="54" stroke="currentColor" stroke-width="2.2"/>
        <circle cx="210" cy="54" r="22" fill="#3b82f6" fill-opacity="0.16" stroke="#3b82f6" stroke-width="2.5"/>
        <line x1="188" y1="54" x2="188" y2="112" stroke="#f97316" stroke-width="2.2"/>
        <line x1="232" y1="54" x2="232" y2="132" stroke="#f97316" stroke-width="2.2"/>
        <rect x="166" y="112" width="44" height="32" rx="4" fill="#10b981" fill-opacity="0.2" stroke="#10b981" stroke-width="2.2"/>
        <text x="188" y="132" text-anchor="middle" font-size="11.5" font-weight="800" fill="#10b981">m₁</text>
        <rect x="210" y="132" width="44" height="32" rx="4" fill="#f97316" fill-opacity="0.2" stroke="#f97316" stroke-width="2.2"/>
        <text x="232" y="152" text-anchor="middle" font-size="11.5" font-weight="800" fill="#f97316">m₂</text>
        <text x="210" y="186" text-anchor="middle" font-size="10.5" font-weight="700" fill="#a855f7">a = (m₂ − m₁)g / (m₁ + m₂)  |  T = 2m₁m₂g / (m₁ + m₂)</text>
      `)
    },
    '1l6jk2emh': {
      title: 'Rotating Pulley (R = 1.5 m, F = 12t − 3t² N)',
      subtitle: 'Tangential Torque',
      category: 'Physics • Rotational Motion',
      build: (u) => wrapSvg(420, 195, u, (M) => `
        <circle cx="190" cy="96" r="54" fill="#3b82f6" fill-opacity="0.14" stroke="#3b82f6" stroke-width="2.8"/>
        <circle cx="190" cy="96" r="5" fill="#3b82f6"/>
        <line x1="190" y1="96" x2="244" y2="96" stroke="#10b981" stroke-width="2"/>
        <text x="217" y="88" text-anchor="middle" font-size="10.5" font-weight="800" fill="#10b981">R = 1.5 m</text>
        <line x1="244" y1="96" x2="244" y2="162" stroke="#f97316" stroke-width="2.8" marker-end="${M.acc}"/>
        <text x="256" y="142" font-size="11" font-weight="800" fill="#f97316">F(t) = 12t − 3t² N</text>
        <text x="210" y="186" text-anchor="middle" font-size="10.5" font-weight="700" fill="#a855f7">τ = R · F(t) = I · α(t)</text>
      `)
    },
    '1lgswxwfv': {
      title: 'Projectile Motion (u = 40 m/s, θ = 30°)',
      subtitle: 'Velocity at t = 2 s',
      category: 'Physics • Kinematics',
      build: (u) => Draw.projectile(u, '30°', 'u = 40 m/s', 'v_x = u cos30°,  v_y = u sin30° − gt', 'At t = 2 s')
    },
    '1lguyit55': {
      title: 'Projectile Same Height at t = 3 s & 5 s (θ = 30°)',
      subtitle: 'Total T = t₁ + t₂ = 8 s',
      category: 'Physics • Kinematics',
      build: (u) => Draw.projectile(u, '30°', 'Same height at 3 s & 5 s', 'Time of flight T = 3 + 5 = 8 s', 'T = 2u sinθ / g')
    },
    'lvb29ea0': {
      title: 'Thin Convex Lens (R₁ = 15 cm, R₂ = 30 cm, f = 20 cm)',
      subtitle: 'Lens Maker Formula',
      category: 'Physics • Ray Optics',
      build: (u) => Draw.opticsRay(u, 'lens', 'f = 20 cm (R₁=15, R₂=30 cm)', 'Object', '1/f = (μ − 1)(1/R₁ − 1/R₂)', 'Find: μ')
    },
    'NEET-2020-P-V150': {
      title: 'Concave Mirror (f = 15 cm, u: 40 cm → 20 cm)',
      subtitle: 'Image Shift Δv',
      category: 'Physics • Ray Optics',
      build: (u) => Draw.opticsRay(u, 'mirror', 'Concave Mirror (f = −15 cm)', 'u₁ = 40 cm → u₂ = 20 cm', '1/v + 1/u = 1/f', 'Find: Δv')
    },
    'NEET-2018-P-V74': {
      title: 'Prism Refraction (i = 60°, A = 30°, δ = 30°)',
      subtitle: 'Normal Emergence',
      category: 'Physics • Ray Optics',
      build: (u) => Draw.prism(u, 'A = 30°', 'i = 60°, δ = 30°', 'δ = i + e − A  →  e = 0° (normal emergence)', 'Find: μ')
    },
    'ldqv98p7': {
      title: 'Thin Prism Combination (P₁: A=6°, μ=1.54)',
      subtitle: 'Dispersion / Deviation',
      category: 'Physics • Ray Optics',
      build: (u) => Draw.prism(u, 'P₁: A₁ = 6°', 'μ₁ = 1.54 + P₂', 'Thin Prism: δ = (μ − 1)A', 'Achromatic / Net δ')
    },
    'lv2er9hk': {
      title: 'YDSE Unequal Slit Widths (w₁ = 4 w₂)',
      subtitle: 'I_max / I_min Ratio',
      category: 'Physics • Wave Optics',
      build: (u) => Draw.ydse(u, 'I ∝ w', 'w₁ = 4 w₂ (I₁ = 4I₂)', 'I_max / I_min = (√I₁ + √I₂)² / (√I₁ − √I₂)²', 'Find: I_max : I_min')
    },
    'lsanjkmv': {
      title: 'YDSE Fringe Setup (λ = 5000 Å, d = 1.0 mm)',
      subtitle: 'β = λD / d',
      category: 'Physics • Wave Optics',
      build: (u) => Draw.ydse(u, 'λ = 5000 Å', 'd = 1.0 mm', 'Fringe width β = λD / d', 'YDSE Interference')
    },
    'NEET-2021-P-V95': {
      title: 'Critical Angle for Medium (μ = √2)',
      subtitle: 'sin θ_c = 1 / √2',
      category: 'Physics • Ray Optics',
      build: (u) => Draw.tir(u, 'θ_c = ?', 'Denser (μ = √2)', 'sin θ_c = 1 / μ = 1 / √2', 'Find: θ_c')
    },
    'lv5gswap': {
      title: 'Critical Angle Between Two Media (θ_c = 45°)',
      subtitle: 'Ratio n₁ : n₂',
      category: 'Physics • Ray Optics',
      build: (u) => Draw.tir(u, 'θ_c = 45°', 'Media n₁ & n₂', 'sin 45° = n_rarer / n_denser', 'Find: n₁ / n₂')
    },
    'NEET-2019-P-V1': {
      title: 'Carnot Heat Engine (227°C → 27°C)',
      subtitle: '500 K → 300 K',
      category: 'Physics • Thermodynamics',
      build: (u) => Draw.carnot(u, 'Source T_H = 500 K (227°C)', 'Sink T_C = 300 K (27°C)', 'Engine', 'η = 1 − T_C / T_H = 1 − 300/500', false)
    },
    'NEET-2017-P-V62': {
      title: 'Carnot Refrigerator (η = 1/10, W = 10 J)',
      subtitle: 'Find: Q₂ Absorbed',
      category: 'Physics • Thermodynamics',
      build: (u) => Draw.carnot(u, 'Hot Reservoir (Q₁)', 'Cold Reservoir (Q₂ = ?)', 'Refrig.', 'COP = Q₂/W = (1 − η)/η = 9  →  W = 10 J', true)
    },
    'jaoe38c1lse6f47l': {
      title: 'Hydrogen Lyman Series (1st vs 2nd Member)',
      subtitle: 'n=2→1 (λ) vs n=3→1',
      category: 'Physics • Atoms',
      build: (u) => Draw.bohr(u, '2→1 (λ)', '3→1 (λ₂=?)', '1/λ = R (1/1² − 1/n²)', 'Lyman Ratio')
    },
    'lv9s25mk': {
      title: 'Lyman Series Limit (λ_min = 915 Å)',
      subtitle: 'n = ∞ → 1',
      category: 'Physics • Atoms',
      build: (u) => Draw.bohr(u, '2→1 (Longest)', '∞→1 (915 Å)', '1/λ_min = R  →  Find longest wavelength', 'Series Limit')
    },
    'NEET-2021-P-886': {
      title: 'Vertical Spring-Mass SHM (F = 10 N, x = 5 cm, m = 2 kg)',
      subtitle: 'k = 200 N/m',
      category: 'Physics • SHM',
      build: (u) => wrapSvg(420, 195, u, () => `
        <line x1="150" y1="22" x2="270" y2="22" stroke="currentColor" stroke-width="3"/>
        <path d="M 210 22 L 210 38 L 196 46 L 224 58 L 196 70 L 224 82 L 196 94 L 210 102 L 210 116" fill="none" stroke="#3b82f6" stroke-width="2.6"/>
        <rect x="182" y="116" width="56" height="36" rx="5" fill="#f97316" fill-opacity="0.2" stroke="#f97316" stroke-width="2.4"/>
        <text x="210" y="139" text-anchor="middle" font-size="11.5" font-weight="800" fill="#f97316">m = 2 kg</text>
        <text x="295" y="68" font-size="10.5" font-weight="800" fill="#3b82f6">F = 10 N, x = 5 cm</text>
        <text x="295" y="86" font-size="10.5" font-weight="800" fill="#10b981">k = F/x = 200 N/m</text>
        <text x="210" y="180" text-anchor="middle" font-size="10.5" font-weight="700" fill="#a855f7">T = 2π √(m / k)</text>
      `)
    },
    '1ldws9wn6': {
      title: 'Spring-Mass Period Change (m → m + 3 kg, T₁ = 1 s)',
      subtitle: 'T ∝ √m',
      category: 'Physics • SHM',
      build: (u) => wrapSvg(420, 190, u, () => `
        <rect x="65" y="66" width="84" height="44" rx="6" fill="#3b82f6" fill-opacity="0.16" stroke="#3b82f6" stroke-width="2.2"/>
        <text x="107" y="92" text-anchor="middle" font-size="11" font-weight="800" fill="#3b82f6">m (T = 1 s)</text>
        <text x="210" y="92" text-anchor="middle" font-size="13" font-weight="800" fill="#f97316">→ +3 kg →</text>
        <rect x="266" y="66" width="104" height="44" rx="6" fill="#10b981" fill-opacity="0.16" stroke="#10b981" stroke-width="2.2"/>
        <text x="318" y="92" text-anchor="middle" font-size="11" font-weight="800" fill="#10b981">m + 3 kg (T₂)</text>
        <text x="210" y="158" text-anchor="middle" font-size="10.5" font-weight="700" fill="#a855f7">T₂ / T₁ = √((m + 3) / m)</text>
      `)
    },
    'jaoe38c1lsd69lms': {
      title: 'Simple Pendulum Error Analysis (L = 20 cm ± 2 mm)',
      subtitle: '50 osc in 40 s',
      category: 'Physics • Units & Errors',
      build: (u) => wrapSvg(420, 195, u, () => `
        <line x1="150" y1="22" x2="270" y2="22" stroke="currentColor" stroke-width="3"/>
        <line x1="210" y1="22" x2="210" y2="132" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 3" opacity="0.5"/>
        <line x1="210" y1="22" x2="262" y2="122" stroke="#3b82f6" stroke-width="2.4"/>
        <circle cx="262" cy="122" r="14" fill="#f97316" fill-opacity="0.22" stroke="#f97316" stroke-width="2.4"/>
        <text x="262" y="126" text-anchor="middle" font-size="10.5" font-weight="800" fill="#f97316">m</text>
        <text x="122" y="84" text-anchor="middle" font-size="10.5" font-weight="800" fill="#3b82f6">L = 20 cm ± 2 mm</text>
        <text x="122" y="102" text-anchor="middle" font-size="10.5" font-weight="800" fill="#10b981">50 osc in 40 s</text>
        <text x="210" y="176" text-anchor="middle" font-size="10.5" font-weight="700" fill="#a855f7">Δg/g = ΔL/L + 2 Δt/t</text>
      `)
    },
    '1krsvn5pi': {
      title: 'Simple Pendulum Length Scaling (L → L / 16)',
      subtitle: 'T ∝ √L',
      category: 'Physics • SHM',
      build: (u) => wrapSvg(420, 190, u, () => `
        <line x1="80" y1="22" x2="340" y2="22" stroke="currentColor" stroke-width="3"/>
        <line x1="145" y1="22" x2="145" y2="134" stroke="#3b82f6" stroke-width="2.4"/>
        <circle cx="145" cy="134" r="12" fill="#3b82f6" fill-opacity="0.2" stroke="#3b82f6" stroke-width="2.2"/>
        <text x="145" y="164" text-anchor="middle" font-size="10.5" font-weight="800" fill="#3b82f6">L → T₀</text>
        <line x1="275" y1="22" x2="275" y2="66" stroke="#f97316" stroke-width="2.4"/>
        <circle cx="275" cy="66" r="12" fill="#f97316" fill-opacity="0.2" stroke="#f97316" stroke-width="2.2"/>
        <text x="275" y="104" text-anchor="middle" font-size="10.5" font-weight="800" fill="#f97316">L/16 → T' = T₀/4</text>
        <text x="210" y="182" text-anchor="middle" font-size="10.5" font-weight="700" fill="#a855f7">T = 2π √(L / g)</text>
      `)
    },
    'jaoe38c1lse6e2vu': {
      title: 'Closed Fundamental = Open 1st Overtone',
      subtitle: 'v/4L_c = v/L_o',
      category: 'Physics • Waves',
      build: (u) => wrapSvg(420, 195, u, () => `
        <path d="M 190 42 L 45 42 L 45 92 L 190 92" fill="none" stroke="#3b82f6" stroke-width="2.8"/>
        <path d="M 45 67 Q 118 44 190 44" fill="none" stroke="#f97316" stroke-width="2.2"/>
        <text x="118" y="114" text-anchor="middle" font-size="10.5" font-weight="800" fill="#3b82f6">Closed: f₁ = v / 4L_c</text>
        <line x1="230" y1="42" x2="375" y2="42" stroke="#10b981" stroke-width="2.8"/>
        <line x1="230" y1="92" x2="375" y2="92" stroke="#10b981" stroke-width="2.8"/>
        <path d="M 230 44 Q 266 90 302 44 T 375 44" fill="none" stroke="#f97316" stroke-width="2.2"/>
        <text x="302" y="114" text-anchor="middle" font-size="10.5" font-weight="800" fill="#10b981">Open 1st OT: f₂ = v / L_o</text>
        <text x="210" y="168" text-anchor="middle" font-size="11" font-weight="800" fill="#a855f7">Equate: v / 4L_c = 2v / 2L_o  →  L_o = 4 L_c</text>
      `)
    },
    'lv5gst3k': {
      title: 'Equal-Length Closed vs Open Pipe (7th Overtone)',
      subtitle: '15v/4L vs 8v/2L',
      category: 'Physics • Waves',
      build: (u) => wrapSvg(420, 190, u, () => `
        <rect x="42" y="42" width="150" height="58" rx="6" fill="#3b82f6" fill-opacity="0.14" stroke="#3b82f6" stroke-width="2.2"/>
        <text x="117" y="68" text-anchor="middle" font-size="10.5" font-weight="800" fill="#3b82f6">Closed 7th Overtone</text>
        <text x="117" y="86" text-anchor="middle" font-size="10.5" font-weight="700" fill="#3b82f6">f_c = (2·7 + 1)v / 4L = 15v/4L</text>
        <rect x="228" y="42" width="150" height="58" rx="6" fill="#10b981" fill-opacity="0.14" stroke="#10b981" stroke-width="2.2"/>
        <text x="303" y="68" text-anchor="middle" font-size="10.5" font-weight="800" fill="#10b981">Open 7th Overtone</text>
        <text x="303" y="86" text-anchor="middle" font-size="10.5" font-weight="700" fill="#10b981">f_o = (7 + 1)v / 2L = 16v/4L</text>
        <text x="210" y="152" text-anchor="middle" font-size="11" font-weight="800" fill="#a855f7">Ratio f_c / f_o = 15 / 16 = (a − 1) / a</text>
      `)
    },
    'jaoe38c1lse6bk56': {
      title: 'Photoelectric Stopping Potential (λ → V₀ = 8 V)',
      subtitle: 'Two-Wavelength Test',
      category: 'Physics • Dual Nature',
      build: (u) => wrapSvg(420, 195, u, (M) => `
        <line x1="65" y1="142" x2="375" y2="142" stroke="currentColor" stroke-width="1.8" marker-end="${M.arr}"/>
        <line x1="65" y1="172" x2="65" y2="24" stroke="currentColor" stroke-width="1.8" marker-end="${M.arr}"/>
        <line x1="150" y1="142" x2="325" y2="38" stroke="#3b82f6" stroke-width="2.8"/>
        <circle cx="290" cy="59" r="4.5" fill="#f97316"/>
        <text x="298" y="62" font-size="10.5" font-weight="800" fill="#f97316">(c/λ, 8 V)</text>
        <text x="150" y="158" text-anchor="middle" font-size="10.5" font-weight="800" fill="#10b981">ν₀ (λ_th)</text>
        <text x="210" y="186" text-anchor="middle" font-size="10.5" font-weight="700" fill="#a855f7">eV₀ = hc/λ − φ₀  |  Threshold λ_th</text>
      `)
    },
    '1ldtzpc2e': {
      title: 'Antiparallel Wires (8 A & 15 A, d = 7 cm)',
      subtitle: 'Magnetic Field at P',
      category: 'Physics • Moving Charges',
      build: (u) => wrapSvg(420, 195, u, (M) => `
        <line x1="135" y1="152" x2="135" y2="34" stroke="#3b82f6" stroke-width="3" marker-end="${M.blu}"/>
        <text x="116" y="96" text-anchor="end" font-size="11.5" font-weight="800" fill="#3b82f6">I₁ = 8 A ↑</text>
        <line x1="275" y1="34" x2="275" y2="152" stroke="#f97316" stroke-width="3" marker-end="${M.acc}"/>
        <text x="292" y="96" font-size="11.5" font-weight="800" fill="#f97316">I₂ = 15 A ↓</text>
        <line x1="135" y1="136" x2="275" y2="136" stroke="#10b981" stroke-width="1.8" stroke-dasharray="4 3"/>
        <text x="205" y="128" text-anchor="middle" font-size="11" font-weight="800" fill="#10b981">d = 7 cm</text>
        <text x="210" y="182" text-anchor="middle" font-size="10.5" font-weight="700" fill="#a855f7">B = μ₀I / 2πr  (Opposite currents)</text>
      `)
    },

    // ==================== MATHS (22 Bespoke 1-to-1) ====================
    '1ktg2vo7y': {
      title: 'Shifted Parabola (y − 2)² = (x − 1) & Tangent',
      subtitle: 'Tangent at y = 3',
      category: 'Maths • Area & Conics',
      build: (u) => Draw.conicArea(u, 'parabola', '(y − 2)² = x − 1', 'Vertex (1, 2), y = 3', 'Area bounded by parabola, tangent & x-axis', 'Area Integration')
    },
    '1l56r6xzv': {
      title: 'Oblique Parabola: Vertex (5, 4), Directrix 3x+y=29',
      subtitle: 'Axis ⊥ Directrix',
      category: 'Maths • Conic Sections',
      build: (u) => Draw.conicArea(u, 'parabola', 'V(5, 4)', '3x + y − 29 = 0', 'SP = PM (Definition of Parabola)', 'Find: Equation')
    },
    '1l545nh5v': {
      title: 'Focal Chord PQ of y² = 4x Subtending π/2 at (3, 0)',
      subtitle: 'Focus S(1, 0)',
      category: 'Maths • Parabola',
      build: (u) => Draw.conicArea(u, 'parabola', 'y² = 4x, S(1, 0)', '∠P(3,0)Q = 90°', 'Focal chord t₁·t₂ = −1', 'Chord Length')
    },
    'luy6z4gc': {
      title: 'Parabola y² = 4x Dividing Circle x² + y² = 5',
      subtitle: 'Intersection at x = 1',
      category: 'Maths • Area Under Curves',
      build: (u) => Draw.conicArea(u, 'area', 'y² = 4x', 'x² + y² = 5', 'Meets at (1, ±2) — Find smaller shaded area', 'Area Split')
    },
    'jaoe38c1lscn7o5t': {
      title: 'Hyperbola x²/16 − y²/9 = 1 & Ellipse Eccentricity',
      subtitle: 'e₁ = 5/4',
      category: 'Maths • Conic Sections',
      build: (u) => Draw.conicArea(u, 'ellipse', 'x²/16 − y²/9 = 1', 'e₁ = √(1+9/16) = 5/4', 'Compare e₁ and e₂ of coupled ellipse', 'Eccentricity')
    },
    'lv7v4g1l': {
      title: 'Line 2x + 3y = k Intercept Circle & Ellipse',
      subtitle: 'A(k/2, 0), B(0, k/3)',
      category: 'Maths • Coordinate Geometry',
      build: (u) => Draw.conicArea(u, 'circle', '2x + 3y − k = 0', 'Diameter AB', 'Circle with diameter AB passes through O(0,0)', 'Find: k')
    },
    'luxweb0r': {
      title: 'Ellipse x² + 3y² = 18 Below y = x (1st Quadrant)',
      subtitle: 'Meets at (3/√2, 3/√2)',
      category: 'Maths • Area Under Curves',
      build: (u) => Draw.conicArea(u, 'ellipse', 'x²/18 + y²/6 = 1', 'Line y = x (Q1)', 'Integrate sector below y = x in first quadrant', 'Q1 Area')
    },
    'lgnyuzc0': {
      title: 'Ellipse Centered at (1, 0), Latus Rectum = 1/2',
      subtitle: '2b²/a = 1/2',
      category: 'Maths • Ellipse',
      build: (u) => Draw.conicArea(u, 'ellipse', 'Centre (1, 0)', 'LR = 2b²/a = 1/2', 'Major axis along x-axis', 'Find: e / b')
    },
    'AvQIY4RyhtIXgia6Mp1kmhx9otb': {
      title: 'Chords of Circle x² + y² = 25 Tangent to x²/9 − y²/16 = 1',
      subtitle: 'T = S₁ Midpoint Locus',
      category: 'Maths • Hyperbola',
      build: (u) => Draw.conicArea(u, 'hyperbola', 'x²/9 − y²/16 = 1', 'Circle x² + y² = 25', 'Midpoint chord T = S₁ tangent condition', 'Locus')
    },
    'ldo9yx82': {
      title: 'Shifted Hyperbola: Foci (1 ± √2, 0), e = √2',
      subtitle: 'ae = √2 → a = 1',
      category: 'Maths • Hyperbola',
      build: (u) => Draw.conicArea(u, 'hyperbola', 'Foci (1 ± √2, 0)', 'e = √2 (Rectangular)', 'ae = √2, a = 1, b = 1 → LR = 2b²/a', 'Find: LR')
    },
    'jaoe38c1lse5pw17': {
      title: 'Confocal Hyperbola & Vertical Ellipse x²/9 + y²/25 = 1',
      subtitle: 'Foci (0, ±4)',
      category: 'Maths • Hyperbola',
      build: (u) => Draw.conicArea(u, 'hyperbola', 'x²/9 + y²/25 = 1', 'Shared Foci (0, ±4)', 'e_H = (15/8) · e_E = 3/2', 'Confocal')
    },
    'lsan1ar0': {
      title: 'Area Between Two Parabolas 2y² = kx & ky² = 2(y−x)',
      subtitle: 'Maximize Area wrt k',
      category: 'Maths • Area Under Curves',
      build: (u) => Draw.conicArea(u, 'area', '2y² = kx', 'ky² = 2(y − x)', 'Express bounded area A(k) and set dA/dk = 0', 'Max Area')
    },
    'lsaonhys': {
      title: 'Area Enclosed by Hyperbola xy + 4y = 16 & x + y = 6',
      subtitle: 'y = 16/(x+4) & y = 6−x',
      category: 'Maths • Area Under Curves',
      build: (u) => Draw.conicArea(u, 'area', 'y = 16 / (x + 4)', 'y = 6 − x', 'Integrate (6 − x − 16/(x+4)) between roots', 'Bounded Area')
    },
    '1ldsv2h4c': {
      title: 'Region {x² + y² ≤ 21, y² ≤ 4x, x ≥ 1}',
      subtitle: 'Circle + Parabola + x=1',
      category: 'Maths • Area Under Curves',
      build: (u) => Draw.conicArea(u, 'area', 'x² + y² ≤ 21', 'y² ≤ 4x, x ≥ 1', 'Split at intersection x = 3 (y = ±2√3)', 'Find: Δ')
    },
    'lv5grwbn': {
      title: 'Area Function ∫₀ᵃ f(x) dx = e⁻ᵃ + 4a² + a − 1',
      subtitle: 'Leibniz Rule f(a) = A\'(a)',
      category: 'Maths • Definite Integration',
      build: (u) => Draw.conicArea(u, 'area', 'y = f(x), [0, a]', 'A(a) = e⁻ᵃ + 4a² + a − 1', 'Differentiate wrt a → f(x) = −e⁻ˣ + 8x + 1', 'Find: DE')
    },
    'lsan0p30': {
      title: 'Parabola y = x² with Chord PQ & Origin O(0, 0)',
      subtitle: 'P(a, a²), Q(−b, b²)',
      category: 'Maths • Area Under Curves',
      build: (u) => Draw.conicArea(u, 'parabola', 'y = x²', 'P(a,a²), Q(−b,b²)', 'Compare parabolic area S₁ with ΔOPQ area', 'Area Ratio')
    },
    'luy6z5cm': {
      title: 'Circle Through (2, 0) with Centre (h, k)',
      subtitle: 'Lines Intersection (x_c, y_c)',
      category: 'Maths • Circles',
      build: (u) => Draw.conicArea(u, 'circle', 'Passes thru (2, 0)', 'Centre (h, k)', 'Radius² = (h − 2)² + k²', 'Circle Locus')
    },
    '1ktbehi2f': {
      title: 'Chord of 4x² + 4y² + 120x + 675 = 0 Tangent to Parabola',
      subtitle: 'Passes thru (−30, 0)',
      category: 'Maths • Circles & Conics',
      build: (u) => Draw.conicArea(u, 'circle', '(x+15)² + y² = 225/4', 'Thru (−30, 0)', 'Tangent line to parabola intersects circle', 'Chord Length')
    },
    'jaoe38c1lse5ofy4': {
      title: 'Diameter of x²+y²−10x+4y+13=0 as Chord of Circle C',
      subtitle: 'Centre (5, −2), r = 4',
      category: 'Maths • Circles',
      build: (u) => Draw.conicArea(u, 'circle', 'C₁: (5, −2), r₁ = 4', 'Diameter = Chord of C', 'R² = d² + r₁² (Pythagoras on chord)', 'Find: Radius')
    },
    '1lgsvy5it': {
      title: 'Tower Elevation from Due South (45°) & Due East',
      subtitle: '3D Right Triangle',
      category: 'Maths • Heights & Distances',
      build: (u) => Draw.heights(u, '45° (South)', 'θ (East)', 'Tower h', 'Base distance d = √(x² + y²) (South ⊥ East)', '3D Geometry')
    },
    'TYuBguLiKOQljYZ9Bbjgy2xukfakapsn': {
      title: 'Cloud Elevation 30° & Lake Reflection Depression',
      subtitle: 'Observer P at 200 m',
      category: 'Maths • Heights & Distances',
      build: (u) => Draw.heights(u, '30° (Cloud)', 'Depression (Image)', 'Lake + 200 m', 'Image depth below lake = Cloud height H', 'Find: H')
    },
    'szA1nx6Gyh7SRMBqUuAbX': {
      title: 'Car Approaching Vertical Tower (18 min Shift)',
      subtitle: 'Uniform Speed v',
      category: 'Maths • Heights & Distances',
      build: (u) => Draw.heights(u, 'θ₂ (Near)', 'θ₁ (Far, Δt=18m)', 'Tower h', 'Distance = h(cot θ₁ − cot θ₂)', 'Find: Time')
    },

    // ==================== CHEMISTRY (14 Bespoke 1-to-1) ====================
    'QiMblWxMflXS4K8haBjgy2xukfc8atg4': {
      title: 'Octahedral CFT: [CoF₃(H₂O)₃] (Co³⁺ d⁶, High Spin)',
      subtitle: 'Δ₀ < P → t₂g⁴ eg²',
      category: 'Chemistry • Coordination',
      build: (u) => Draw.cft(u, '[CoF₃(H₂O)₃] (d⁶)', 'High Spin Δ₀ < P', 't₂g⁴ (−0.4Δ₀ each)', 'eg² (+0.6Δ₀ each)', 'CFSE = 4(−0.4) + 2(+0.6) = −0.4 Δ₀')
    },
    '1ktn0jsc8': {
      title: 'Octahedral Aqua Complex M^(z+) CFSE & Spin-Only μ',
      subtitle: 'Match dⁿ Configuration',
      category: 'Chemistry • Coordination',
      build: (u) => Draw.cft(u, '[M(H₂O)₆]^(z+)', 'Weak-Field H₂O', 't₂g (−0.4Δ₀)', 'eg (+0.6Δ₀)', 'μ = √(n(n+2)) BM  |  CFSE = (−0.4p + 0.6q)Δ₀')
    },
    '1l5amuxnz': {
      title: 'd–d Absorption of [Cu(H₂O)₄]²⁺ (λ = 600 nm)',
      subtitle: 'Δ = hc / λ',
      category: 'Chemistry • Coordination',
      build: (u) => Draw.cft(u, '[Cu(H₂O)₄]²⁺ (d⁹)', 'λ_abs = 600 nm', 'Lower d-orbitals', 'Upper d-orbitals', 'E = N_A · hc / λ  (600 nm ≈ 200 kJ/mol)')
    },
    'NEET-2022-C-V144': {
      title: 'VSEPR Geometry of XeF₄ (sp³d², 4 BP + 2 LP)',
      subtitle: 'Square Planar (90°)',
      category: 'Chemistry • Chemical Bonding',
      build: (u) => wrapSvg(420, 195, u, () => `
        <polygon points="150,70 270,70 245,126 175,126" fill="#3b82f6" fill-opacity="0.14" stroke="#3b82f6" stroke-width="2.2"/>
        <circle cx="210" cy="98" r="16" fill="#f97316" fill-opacity="0.22" stroke="#f97316" stroke-width="2.4"/>
        <text x="210" y="102" text-anchor="middle" font-size="11.5" font-weight="800" fill="#f97316">Xe</text>
        <text x="142" y="66" text-anchor="end" font-size="11" font-weight="800" fill="#3b82f6">F</text>
        <text x="278" y="66" font-size="11" font-weight="800" fill="#3b82f6">F</text>
        <text x="166" y="136" text-anchor="end" font-size="11" font-weight="800" fill="#3b82f6">F</text>
        <text x="254" y="136" font-size="11" font-weight="800" fill="#3b82f6">F</text>
        <ellipse cx="210" cy="48" rx="14" ry="8" fill="#a855f7" fill-opacity="0.24" stroke="#a855f7" stroke-width="1.6"/>
        <text x="210" y="51" text-anchor="middle" font-size="9.5" font-weight="800" fill="#a855f7">LP</text>
        <ellipse cx="210" cy="148" rx="14" ry="8" fill="#a855f7" fill-opacity="0.24" stroke="#a855f7" stroke-width="1.6"/>
        <text x="210" y="151" text-anchor="middle" font-size="9.5" font-weight="800" fill="#a855f7">LP</text>
        <text x="210" y="182" text-anchor="middle" font-size="10.5" font-weight="700" fill="#10b981">Octahedral e⁻ Geometry → Square Planar Shape (90°)</text>
      `)
    },
    '1ldsdm9fl': {
      title: 'Zn / Sn²⁺ Redox Cell Equilibrium (K = 10²⁰ at 298 K)',
      subtitle: 'n = 2 electrons',
      category: 'Chemistry • Electrochemistry',
      build: (u) => Draw.galvanic(u, 'Zn → Zn²⁺ + 2e⁻', 'Sn²⁺ + 2e⁻ → Sn', 'K = 10²⁰ (298 K)', 'E°_cell = (0.059 / 2) log K')
    },
    'NEET-2024-C-1385': {
      title: 'Galvanic Cell: Zn | Zn²⁺ || Fe²⁺ | Fe (E° = 0.32 V)',
      subtitle: 'Standard Cell Potential',
      category: 'Chemistry • Electrochemistry',
      build: (u) => Draw.galvanic(u, 'Zn | Zn²⁺(aq)', 'Fe²⁺(aq) | Fe', 'E°_cell = 0.32 V', 'ΔG° = −nFE°_cell  (n = 2)')
    },
    'swzda7kwskEWBbGApD9uc': {
      title: 'SHE–AgCl Cell: Pt | H₂(1 bar) | HCl(10⁻⁶ m) | AgCl | Ag',
      subtitle: 'E_cell = 0.92 V',
      category: 'Chemistry • Electrochemistry',
      build: (u) => Draw.galvanic(u, 'Pt | H₂ (1 bar)', 'AgCl(s) | Ag(s)', 'E = 0.92 V, 10⁻⁶ m HCl', 'Nernst: E = E° − 0.059 log([H⁺][Cl⁻])')
    },
    '1krutcjxz': {
      title: 'Alkene A (C₄H₈) → KMnO₄/H⁺ & Ozonolysis → B (C₃H₆O)',
      subtitle: 'Isobutylene → Acetone',
      category: 'Chemistry • Hydrocarbons',
      build: (u) => Draw.ozonolysis(u, 'C₄H₈ (Alkene A)', 'C₃H₆O (Ketone B)', 'C=C cleavage gives acetone (CH₃)₂C=O → 2-methylpropene')
    },
    '1ktctgwvp': {
      title: 'Chloro Alkene "A" → Ozonolysis → Aldehydes',
      subtitle: 'Vapour Density Check',
      category: 'Chemistry • Organic Analysis',
      build: (u) => Draw.ozonolysis(u, 'Chloro Compound A', 'Aldehydes (R-CHO)', 'Terminal/internal C=C cleavage + molar mass from 1.53 g vapour')
    },
    'JM-EQ-C-310': {
      title: 'Symmetrical Alkene → 2 mol Aldehyde (M = 44 u)',
      subtitle: 'CH₃CHO (Ethanal)',
      category: 'Chemistry • Hydrocarbons',
      build: (u) => Draw.ozonolysis(u, 'R-CH=CH-R', '2 × CH₃CHO (44 u)', 'Join two CH₃-CH= halves → But-2-ene (CH₃-CH=CH-CH₃)')
    },
    'NEET-2019-C-583': {
      title: 'Negative Deviation & Maximum Boiling Azeotrope',
      subtitle: 'Stronger A–B Forces',
      category: 'Chemistry • Solutions',
      build: (u) => wrapSvg(420, 195, u, (M) => `
        <line x1="65" y1="154" x2="355" y2="154" stroke="currentColor" stroke-width="1.8"/>
        <line x1="65" y1="154" x2="65" y2="28" stroke="currentColor" stroke-width="1.8" marker-end="${M.arr}"/>
        <line x1="355" y1="154" x2="355" y2="28" stroke="currentColor" stroke-width="1.8" marker-end="${M.arr}"/>
        <line x1="65" y1="92" x2="355" y2="52" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 3" opacity="0.5"/>
        <path d="M 65 92 Q 210 132 355 52" fill="none" stroke="#3b82f6" stroke-width="2.8"/>
        <circle cx="206" cy="102" r="4.5" fill="#ef4444"/>
        <text x="206" y="122" text-anchor="middle" font-size="10.5" font-weight="800" fill="#ef4444">Min VP → Max Boiling Azeotrope</text>
        <text x="210" y="182" text-anchor="middle" font-size="10.5" font-weight="700" fill="#a855f7">Negative Deviation (ΔH_mix < 0, e.g. HNO₃ + H₂O)</text>
      `)
    },
    'NEET-2020-C-763': {
      title: 'Positive Deviation from Raoult’s Law (Min Boiling)',
      subtitle: 'Weaker A–B Forces',
      category: 'Chemistry • Solutions',
      build: (u) => wrapSvg(420, 195, u, (M) => `
        <line x1="65" y1="154" x2="355" y2="154" stroke="currentColor" stroke-width="1.8"/>
        <line x1="65" y1="154" x2="65" y2="28" stroke="currentColor" stroke-width="1.8" marker-end="${M.arr}"/>
        <line x1="355" y1="154" x2="355" y2="28" stroke="currentColor" stroke-width="1.8" marker-end="${M.arr}"/>
        <line x1="65" y1="104" x2="355" y2="66" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 3" opacity="0.5"/>
        <path d="M 65 104 Q 210 26 355 66" fill="none" stroke="#f97316" stroke-width="2.8"/>
        <circle cx="212" cy="56" r="4.5" fill="#10b981"/>
        <text x="212" y="42" text-anchor="middle" font-size="10.5" font-weight="800" fill="#10b981">Max VP → Positive Deviation</text>
        <text x="210" y="182" text-anchor="middle" font-size="10.5" font-weight="700" fill="#a855f7">ΔH_mix > 0, ΔV_mix > 0 (e.g. Ethanol + Acetone)</text>
      `)
    },
    'NEET-2019-C-V145': {
      title: 'Arrhenius Plot: ln k vs 1/T',
      subtitle: 'Linear Slope = −E_a / R',
      category: 'Chemistry • Chemical Kinetics',
      build: (u) => wrapSvg(420, 195, u, (M) => `
        <line x1="70" y1="154" x2="365" y2="154" stroke="currentColor" stroke-width="1.8" marker-end="${M.arr}"/>
        <line x1="70" y1="154" x2="70" y2="24" stroke="currentColor" stroke-width="1.8" marker-end="${M.arr}"/>
        <line x1="90" y1="42" x2="335" y2="138" stroke="#3b82f6" stroke-width="2.8"/>
        <text x="48" y="34" font-size="11" font-weight="800" fill="currentColor">ln k</text>
        <text x="360" y="172" text-anchor="end" font-size="11" font-weight="800" fill="currentColor">1 / T</text>
        <text x="225" y="76" font-size="11.5" font-weight="800" fill="#ef4444">Slope = −E_a / R</text>
        <text x="210" y="186" text-anchor="middle" font-size="10.5" font-weight="700" fill="#a855f7">ln k = ln A − (E_a / R)(1/T)</text>
      `)
    },
    'YlCdJY31C8nFgTVGaXo1t': {
      title: 'First-Order Decay Curve (t₁/₂ = 10 days, 1/4 Conversion)',
      subtitle: '[A] = 3/4 [A]₀',
      category: 'Chemistry • Chemical Kinetics',
      build: (u) => wrapSvg(420, 195, u, (M) => `
        <line x1="65" y1="152" x2="365" y2="152" stroke="currentColor" stroke-width="1.8" marker-end="${M.arr}"/>
        <line x1="65" y1="152" x2="65" y2="24" stroke="currentColor" stroke-width="1.8" marker-end="${M.arr}"/>
        <path d="M 65 36 Q 155 112 355 144" fill="none" stroke="#10b981" stroke-width="2.8"/>
        <circle cx="155" cy="94" r="4.5" fill="#f97316"/>
        <text x="166" y="92" font-size="10.5" font-weight="800" fill="#f97316">t₁/₂ = 10 d ([A]₀/2)</text>
        <circle cx="108" cy="64" r="4.5" fill="#3b82f6"/>
        <text x="118" y="60" font-size="10.5" font-weight="800" fill="#3b82f6">t = ? (3/4 [A]₀ left)</text>
        <text x="210" y="182" text-anchor="middle" font-size="10.5" font-weight="700" fill="#a855f7">t = (t₁/₂ / ln 2) · ln(4/3)</text>
      `)
    },

    // ==================== BIOLOGY (13 Bespoke 1-to-1 NCERT Self-Test Figures) ====================
    'NEET-2021-B-V103': {
      title: 'NCERT Nephron — Glomerular Filtration (GFR)',
      subtitle: 'Interactive Label Test',
      category: 'Biology • Excretory System',
      interactiveLabels: true,
      build: (u) => wrapSvg(420, 195, u, (M) => `
        <path d="M 85 52 C 55 52 55 104 85 104 L 145 104 L 145 156 C 145 174 195 174 195 156 L 195 90 L 275 90 L 275 166" fill="none" stroke="#3b82f6" stroke-width="4"/>
        <circle cx="85" cy="78" r="18" fill="#ef4444" fill-opacity="0.22" stroke="#ef4444" stroke-width="2.4"/>
        ${bioLabel(85, 36, 'Glomerulus + Bowman’s Capsule', '#ef4444')}
        ${bioLabel(126, 124, 'PCT', '#10b981')}
        ${bioLabel(170, 184, 'Loop of Henle', '#a855f7')}
        ${bioLabel(238, 78, 'DCT', '#f97316')}
        ${bioLabel(334, 132, 'Collecting Duct', '#3b82f6')}
      `)
    },
    'NEET-2020-B-856': {
      title: 'NCERT Standard ECG Waveform (P–QRS–T)',
      subtitle: 'Interactive Label Test',
      category: 'Biology • Body Fluids & Circulation',
      interactiveLabels: true,
      build: (u) => wrapSvg(420, 195, u, () => `
        <path d="M 30 116 L 92 116 Q 112 88 132 116 L 166 116 L 176 134 L 194 34 L 212 144 L 222 116 L 266 116 Q 294 74 322 116 L 390 116" fill="none" stroke="#ef4444" stroke-width="2.8"/>
        ${bioLabel(112, 80, 'P-wave (Atrial Depol.)', '#3b82f6')}
        ${bioLabel(194, 24, 'QRS Complex (Ventricular Depol.)', '#ef4444')}
        ${bioLabel(304, 70, 'T-wave (Vent. Repol.)', '#10b981')}
      `)
    },
    'NEET-2017-B-D175': {
      title: 'NCERT Chemical Synapse & Neurotransmitter Receptors',
      subtitle: 'Interactive Label Test',
      category: 'Biology • Neural Control',
      interactiveLabels: true,
      build: (u) => wrapSvg(420, 195, u, (M) => `
        <path d="M 140 24 L 140 62 C 140 94 280 94 280 62 L 280 24" fill="#3b82f6" fill-opacity="0.14" stroke="#3b82f6" stroke-width="2.5"/>
        <circle cx="185" cy="56" r="9" fill="#f97316" fill-opacity="0.3" stroke="#f97316" stroke-width="1.8"/>
        <circle cx="230" cy="60" r="9" fill="#f97316" fill-opacity="0.3" stroke="#f97316" stroke-width="1.8"/>
        <path d="M 115 128 Q 210 112 305 128 L 305 166 L 115 166 Z" fill="#10b981" fill-opacity="0.14" stroke="#10b981" stroke-width="2.5"/>
        <line x1="210" y1="88" x2="210" y2="114" stroke="#ef4444" stroke-width="2" marker-end="${M.red}"/>
        ${bioLabel(210, 40, 'Synaptic Vesicles', '#f97316')}
        ${bioLabel(342, 106, 'Synaptic Cleft', '#a855f7')}
        ${bioLabel(210, 148, 'Post-Synaptic Membrane (Receptors)', '#10b981')}
      `)
    },
    'NEET-2023-B-1253': {
      title: 'NCERT pBR322 Cloning Vector Map',
      subtitle: 'Interactive Label Test',
      category: 'Biology • Biotechnology',
      interactiveLabels: true,
      build: (u) => wrapSvg(420, 195, u, () => `
        <circle cx="210" cy="98" r="58" fill="none" stroke="#3b82f6" stroke-width="6" opacity="0.75"/>
        <path d="M 152 98 A 58 58 0 0 1 210 40" fill="none" stroke="#f97316" stroke-width="8"/>
        <path d="M 210 40 A 58 58 0 0 1 268 98" fill="none" stroke="#10b981" stroke-width="8"/>
        <text x="210" y="102" text-anchor="middle" font-size="12" font-weight="800" fill="currentColor">pBR322</text>
        ${bioLabel(116, 56, 'ampᴿ (Pst I, Pvu I)', '#f97316')}
        ${bioLabel(308, 56, 'tetᴿ (BamH I, Sal I)', '#10b981')}
        ${bioLabel(210, 178, 'ori & rop Region', '#a855f7')}
      `)
    },
    'NEET-2019-B-V110': {
      title: 'NCERT Lac Operon (Inducer = Lactose / Allolactose)',
      subtitle: 'Interactive Label Test',
      category: 'Biology • Molecular Basis',
      interactiveLabels: true,
      build: (u) => wrapSvg(420, 185, u, () => `
        <rect x="35" y="74" width="44" height="34" rx="4" fill="#a855f7" fill-opacity="0.2" stroke="#a855f7" stroke-width="2"/>
        <rect x="85" y="74" width="38" height="34" rx="4" fill="#3b82f6" fill-opacity="0.2" stroke="#3b82f6" stroke-width="2"/>
        <rect x="129" y="74" width="38" height="34" rx="4" fill="#ef4444" fill-opacity="0.2" stroke="#ef4444" stroke-width="2"/>
        <rect x="175" y="74" width="66" height="34" rx="4" fill="#10b981" fill-opacity="0.2" stroke="#10b981" stroke-width="2"/>
        <rect x="247" y="74" width="66" height="34" rx="4" fill="#f97316" fill-opacity="0.2" stroke="#f97316" stroke-width="2"/>
        <rect x="319" y="74" width="66" height="34" rx="4" fill="#3b82f6" fill-opacity="0.2" stroke="#3b82f6" stroke-width="2"/>
        ${bioLabel(57, 95, 'i', '#a855f7')}
        ${bioLabel(104, 95, 'p', '#3b82f6')}
        ${bioLabel(148, 95, 'o', '#ef4444')}
        ${bioLabel(208, 95, 'lac z', '#10b981')}
        ${bioLabel(280, 95, 'lac y', '#f97316')}
        ${bioLabel(352, 95, 'lac a', '#3b82f6')}
        ${bioLabel(210, 148, 'Lactose binds Repressor → Operon ON', '#10b981')}
      `)
    },
    'NEET-2021-B-1002': {
      title: 'NCERT PCR Cycle (3 Thermal Steps)',
      subtitle: 'Interactive Label Test',
      category: 'Biology • Biotechnology',
      interactiveLabels: true,
      build: (u) => wrapSvg(420, 185, u, (M) => `
        <rect x="28" y="64" width="106" height="54" rx="8" fill="#ef4444" fill-opacity="0.16" stroke="#ef4444" stroke-width="2.2"/>
        <line x1="136" y1="91" x2="154" y2="91" stroke="currentColor" stroke-width="2" marker-end="${M.arr}"/>
        <rect x="157" y="64" width="106" height="54" rx="8" fill="#3b82f6" fill-opacity="0.16" stroke="#3b82f6" stroke-width="2.2"/>
        <line x1="265" y1="91" x2="283" y2="91" stroke="currentColor" stroke-width="2" marker-end="${M.arr}"/>
        <rect x="286" y="64" width="106" height="54" rx="8" fill="#10b981" fill-opacity="0.16" stroke="#10b981" stroke-width="2.2"/>
        ${bioLabel(81, 88, '1. Denaturation', '#ef4444')}
        <text x="81" y="106" text-anchor="middle" font-size="9.5" font-weight="700" fill="#ef4444">~94°C</text>
        ${bioLabel(210, 88, '2. Annealing', '#3b82f6')}
        <text x="210" y="106" text-anchor="middle" font-size="9.5" font-weight="700" fill="#3b82f6">Primers ~55°C</text>
        ${bioLabel(339, 88, '3. Extension', '#10b981')}
        <text x="339" y="106" text-anchor="middle" font-size="9.5" font-weight="700" fill="#10b981">Taq Pol ~72°C</text>
      `)
    },
    'NEET-2022-B-V15': {
      title: 'NCERT Menstrual Cycle — Day 14 LH Surge & Ovulation',
      subtitle: 'Interactive Label Test',
      category: 'Biology • Human Reproduction',
      interactiveLabels: true,
      build: (u) => wrapSvg(420, 195, u, (M) => `
        <line x1="48" y1="154" x2="380" y2="154" stroke="currentColor" stroke-width="1.8" marker-end="${M.arr}"/>
        <path d="M 55 142 L 165 140 Q 210 22 240 138 L 365 142" fill="none" stroke="#ef4444" stroke-width="2.8"/>
        <path d="M 55 148 L 210 146 Q 285 78 365 146" fill="none" stroke="#10b981" stroke-width="2.5" stroke-dasharray="5 3"/>
        <line x1="210" y1="30" x2="210" y2="154" stroke="#f97316" stroke-width="1.6" stroke-dasharray="4 3"/>
        ${bioLabel(210, 24, 'LH Surge (Day 14 Ovulation)', '#ef4444')}
        ${bioLabel(310, 96, 'Progesterone (Luteal)', '#10b981')}
        <text x="210" y="176" text-anchor="middle" font-size="10.5" font-weight="700" fill="currentColor">Day 1 → Day 14 (Ovulation) → Day 28</text>
      `)
    },
    'NEET-2021-B-996': {
      title: 'NCERT Mature Embryo Sac (7-Celled, 8-Nucleate)',
      subtitle: 'Interactive Label Test',
      category: 'Biology • Flowering Plants',
      interactiveLabels: true,
      build: (u) => wrapSvg(420, 195, u, () => `
        <ellipse cx="210" cy="98" rx="68" ry="76" fill="#10b981" fill-opacity="0.12" stroke="#10b981" stroke-width="2.4"/>
        <circle cx="192" cy="44" r="7" fill="#3b82f6"/><circle cx="210" cy="38" r="7" fill="#3b82f6"/><circle cx="228" cy="44" r="7" fill="#3b82f6"/>
        <circle cx="204" cy="98" r="7" fill="#a855f7"/><circle cx="216" cy="98" r="7" fill="#a855f7"/>
        <circle cx="210" cy="144" r="9" fill="#ef4444"/><circle cx="190" cy="154" r="7" fill="#f97316"/><circle cx="230" cy="154" r="7" fill="#f97316"/>
        ${bioLabel(334, 46, '3 Antipodals (Chalazal)', '#3b82f6')}
        ${bioLabel(334, 102, '2 Polar Nuclei (Central Cell)', '#a855f7')}
        ${bioLabel(334, 152, 'Egg + 2 Synergids (Micropylar)', '#ef4444')}
      `)
    },
    'NEET-NCERT-B-651': {
      title: 'NCERT C₄ Hatch–Slack Pathway (Kranz Anatomy)',
      subtitle: 'Interactive Label Test',
      category: 'Biology • Photosynthesis',
      interactiveLabels: true,
      build: (u) => wrapSvg(420, 190, u, (M) => `
        <rect x="35" y="42" width="150" height="106" rx="10" fill="#10b981" fill-opacity="0.14" stroke="#10b981" stroke-width="2.4"/>
        <rect x="235" y="42" width="150" height="106" rx="10" fill="#f97316" fill-opacity="0.14" stroke="#f97316" stroke-width="2.4"/>
        <line x1="185" y1="80" x2="233" y2="80" stroke="#3b82f6" stroke-width="2.4" marker-end="${M.blu}"/>
        <line x1="235" y1="118" x2="187" y2="118" stroke="#a855f7" stroke-width="2.4" marker-end="${M.acc}"/>
        ${bioLabel(110, 68, 'Mesophyll Cell (PEPcase)', '#10b981')}
        <text x="110" y="98" text-anchor="middle" font-size="10" font-weight="700" fill="#10b981">CO₂ → OAA (C₄)</text>
        ${bioLabel(310, 68, 'Bundle Sheath (RuBisCO)', '#f97316')}
        <text x="310" y="98" text-anchor="middle" font-size="10" font-weight="700" fill="#f97316">Calvin Cycle (C₃)</text>
        ${bioLabel(210, 174, 'Zero Photorespiration • Maize / Sugarcane', '#3b82f6')}
      `)
    },
    'NEET-NCERT-B-133': {
      title: 'NCERT Z-Scheme: PS II (P680) → PS I (P700)',
      subtitle: 'Interactive Label Test',
      category: 'Biology • Photosynthesis',
      interactiveLabels: true,
      build: (u) => wrapSvg(420, 195, u, (M) => `
        <rect x="48" y="114" width="76" height="40" rx="6" fill="#10b981" fill-opacity="0.2" stroke="#10b981" stroke-width="2.4"/>
        <rect x="246" y="102" width="76" height="40" rx="6" fill="#3b82f6" fill-opacity="0.2" stroke="#3b82f6" stroke-width="2.4"/>
        <line x1="86" y1="114" x2="114" y2="44" stroke="#f97316" stroke-width="2.6" marker-end="${M.acc}"/>
        <line x1="114" y1="44" x2="262" y2="102" stroke="#a855f7" stroke-width="2.4" marker-end="${M.acc}"/>
        <line x1="284" y1="102" x2="324" y2="38" stroke="#f97316" stroke-width="2.6" marker-end="${M.acc}"/>
        ${bioLabel(86, 138, 'PS II (P680)', '#10b981')}
        ${bioLabel(284, 126, 'PS I (P700)', '#3b82f6')}
        ${bioLabel(192, 66, 'ETS (ATP)', '#a855f7')}
        ${bioLabel(348, 34, 'NADPH', '#ef4444')}
      `)
    },
    'NEET-2017-B-D190': {
      title: 'NCERT DNA Replication Fork & Okazaki Fragments',
      subtitle: 'Interactive Label Test',
      category: 'Biology • Molecular Basis',
      interactiveLabels: true,
      build: (u) => wrapSvg(420, 195, u, (M) => `
        <path d="M 65 98 L 195 98 L 345 42 M 195 98 L 345 154" fill="none" stroke="#3b82f6" stroke-width="3.2"/>
        <line x1="335" y1="56" x2="210" y2="92" stroke="#10b981" stroke-width="2.6" marker-end="${M.em}"/>
        <line x1="218" y1="106" x2="260" y2="120" stroke="#f97316" stroke-width="2.6" marker-end="${M.acc}"/>
        <line x1="274" y1="125" x2="322" y2="141" stroke="#f97316" stroke-width="2.6" marker-end="${M.acc}"/>
        ${bioLabel(274, 48, 'Leading Strand (5′→3′ Continuous)', '#10b981')}
        ${bioLabel(274, 174, 'Lagging Strand (Okazaki Fragments 5′→3′)', '#f97316')}
        ${bioLabel(122, 82, 'Replication Fork', '#3b82f6')}
      `)
    },
    'NEET-2018-B-V91': {
      title: 'NCERT Pyramid of Energy (Always Upright — 10% Law)',
      subtitle: 'Interactive Label Test',
      category: 'Biology • Ecosystem',
      interactiveLabels: true,
      build: (u) => wrapSvg(420, 195, u, () => `
        <polygon points="75,164 345,164 310,126 110,126" fill="#10b981" fill-opacity="0.22" stroke="#10b981" stroke-width="2"/>
        <polygon points="110,126 310,126 275,88 145,88" fill="#3b82f6" fill-opacity="0.22" stroke="#3b82f6" stroke-width="2"/>
        <polygon points="145,88 275,88 242,50 178,50" fill="#f97316" fill-opacity="0.22" stroke="#f97316" stroke-width="2"/>
        <polygon points="178,50 242,50 210,18" fill="#ef4444" fill-opacity="0.22" stroke="#ef4444" stroke-width="2"/>
        ${bioLabel(210, 150, 'Producers (10,000 J)', '#10b981')}
        ${bioLabel(210, 112, 'Primary Consumers (1,000 J)', '#3b82f6')}
        ${bioLabel(210, 74, 'Secondary (100 J)', '#f97316')}
        ${bioLabel(210, 42, 'Top (10 J)', '#ef4444')}
      `)
    },
    'NEET-NCERT-B-118': {
      title: 'NCERT Dicot Root Endodermis — Casparian Strip',
      subtitle: 'Interactive Label Test',
      category: 'Biology • Plant Anatomy',
      interactiveLabels: true,
      build: (u) => wrapSvg(420, 195, u, () => `
        <circle cx="210" cy="98" r="70" fill="#10b981" fill-opacity="0.1" stroke="#10b981" stroke-width="2.2"/>
        <circle cx="210" cy="98" r="46" fill="#f97316" fill-opacity="0.14" stroke="#f97316" stroke-width="4" stroke-dasharray="10 4"/>
        <circle cx="210" cy="98" r="26" fill="#3b82f6" fill-opacity="0.16" stroke="#3b82f6" stroke-width="2"/>
        ${bioLabel(92, 46, 'Cortex', '#10b981')}
        ${bioLabel(334, 64, 'Endodermis (Casparian Strip)', '#f97316')}
        ${bioLabel(334, 134, 'Suberin — Blocks Apoplast', '#ef4444')}
        ${bioLabel(210, 102, 'Stele', '#3b82f6')}
      `)
    }
  };

  function getDiagram(q) {
    if (!q || !q.id) return null;
    const entry = DIAGRAM_BY_ID[q.id];
    if (!entry) return null;
    const uid = ++_uid;
    return {
      title: entry.title,
      subtitle: entry.subtitle || '',
      category: entry.category || 'Concept Diagram',
      placement: 'question',
      interactiveLabels: !!entry.interactiveLabels,
      svg: entry.build(uid)
    };
  }

  function register(questionId, entry) {
    if (!questionId || !entry || typeof entry.build !== 'function') return false;
    DIAGRAM_BY_ID[questionId] = entry;
    return true;
  }

  function renderBlock(diag) {
    if (!diag) return '';
    const hideBtn = diag.interactiveLabels
      ? `<button type="button" class="pz-toggle-labels-btn px-2 py-1 rounded-md text-[11px] font-semibold surface-card text-muted hover:opacity-80 transition shrink-0">Hide Labels</button>`
      : '';
    const hint = diag.interactiveLabels
      ? `<div class="pz-label-hint hidden text-[11px] text-muted text-center">Self-test mode active — tap any blurred label to reveal it.</div>`
      : '';
    const subBadge = diag.subtitle
      ? `<span class="text-[10px] font-medium text-muted hidden sm:inline truncate max-w-[180px]">• ${esc(diag.subtitle)}</span>`
      : '';
    return `
      <div class="pz-diagram-card rounded-xl surface-subtle p-3 sm:p-4 space-y-2">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <div class="flex items-center gap-2 min-w-0">
            <span class="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide accent-soft shrink-0">${esc(diag.category)}</span>
            <span class="text-xs font-semibold truncate">${esc(diag.title)}</span>
            ${subBadge}
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            ${hideBtn}
            <button type="button" class="pz-zoom-diagram-btn px-2 py-1 rounded-md text-[11px] font-semibold surface-card text-muted hover:opacity-80 transition shrink-0">Zoom</button>
          </div>
        </div>
        ${hint}
        <div class="pz-diagram-stage rounded-lg surface-card p-2 sm:p-3 overflow-hidden">
          ${diag.svg}
        </div>
      </div>`;
  }

  window.PYQDiagrams = {
    version: '5.0.0-1to1-id',
    DIAGRAM_BY_ID,
    register,
    getDiagram,
    renderBlock
  };
})();
