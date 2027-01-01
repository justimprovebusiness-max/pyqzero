(function () {
  const LICENSE_SALT = 'NCERTATLAS#2027$OM@88K';
  const PRO_KEY = 'ncert_atlas_pro_license_v1';
  const DEVICE_ID_KEY = 'ncert_atlas_device_id_v1';
  const IDB_NAME = 'ncert_atlas_lic_db';

  function deriveUnlockKey(deviceId) {
    const clean = String(deviceId || '').trim().toUpperCase();
    if (!clean) return '';
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let h1 = 0x811c9dc5 >>> 0;
    let h2 = 0x9e3779b9 >>> 0;
    const input = clean + '|' + LICENSE_SALT + '|' + clean.split('').reverse().join('');
    for (let i = 0; i < input.length; i++) {
      const c = input.charCodeAt(i);
      h1 ^= c;
      h1 = Math.imul(h1, 0x01000193) >>> 0;
      h2 = Math.imul(h2 ^ (c + i * 31), 0x85ebca6b) >>> 0;
      h2 = ((h2 << 13) | (h2 >>> 19)) >>> 0;
    }
    let out = '';
    let s1 = h1, s2 = h2;
    for (let i = 0; i < 12; i++) {
      s1 = (Math.imul(s1 ^ (s1 >>> 15), 0x2c1b3c6d) + 0x297a2d39) >>> 0;
      s2 = (Math.imul(s2 ^ (s2 >>> 13), 0x1b873593) + 0xe6546b64) >>> 0;
      out += chars[((s1 ^ s2) >>> 0) % chars.length];
    }
    return out.slice(0, 4) + '-' + out.slice(4, 8) + '-' + out.slice(8, 12);
  }

  function getOrCreateDeviceId() {
    try {
      let id = localStorage.getItem(DEVICE_ID_KEY);
      if (id && /^NA-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(id)) return id;
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      const seg = () => Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
      id = 'NA-' + seg() + '-' + seg();
      localStorage.setItem(DEVICE_ID_KEY, id);
      return id;
    } catch (e) {
      return 'NA-DEMO-2027';
    }
  }

  function persistLicensePermanent(deviceId, key) {
    try {
      localStorage.setItem(PRO_KEY, JSON.stringify({ deviceId, key, ok: 1 }));
    } catch (e) {}
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => { req.result.createObjectStore('lic'); };
      req.onsuccess = () => {
        const tx = req.result.transaction('lic', 'readwrite');
        tx.objectStore('lic').put({ deviceId, key, ok: 1 }, 'pro');
      };
    } catch (e) {}
  }

  function isProUnlocked() {
    const devId = getOrCreateDeviceId();
    const expected = deriveUnlockKey(devId);
    try {
      const saved = JSON.parse(localStorage.getItem(PRO_KEY) || 'null');
      if (saved && saved.deviceId === devId && saved.key === expected) return true;
      const params = new URLSearchParams(window.location.search);
      const urlKey = (params.get('key') || '').trim().toUpperCase();
      if (urlKey && urlKey === expected) {
        persistLicensePermanent(devId, urlKey);
        return true;
      }
    } catch (e) {}
    return false;
  }

  function restoreFromIndexedDB(cb) {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => { req.result.createObjectStore('lic'); };
      req.onsuccess = () => {
        const tx = req.result.transaction('lic', 'readonly');
        const g = tx.objectStore('lic').get('pro');
        g.onsuccess = () => {
          const rec = g.result;
          if (rec && rec.deviceId && rec.key && deriveUnlockKey(rec.deviceId) === rec.key) {
            try {
              localStorage.setItem(DEVICE_ID_KEY, rec.deviceId);
              localStorage.setItem(PRO_KEY, JSON.stringify(rec));
            } catch (e) {}
            if (cb) cb(true);
          }
        };
      };
    } catch (e) {}
  }

  function copySafe(text, btn) {
    const done = () => {
      if (!btn) return;
      const orig = btn.textContent;
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = orig; }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallback(text, done));
    } else fallback(text, done);
  }
  function fallback(text, cb) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
    if (cb) cb();
  }

  function ensureModal(blocking) {
    let overlay = document.getElementById('atlasProModal');
    if (overlay) {
      overlay.dataset.blocking = blocking ? '1' : '0';
      const closeBtn = document.getElementById('atlasProCloseBtn');
      const homeLink = document.getElementById('atlasProBackHome');
      const laterBtn = document.getElementById('atlasProLaterBtn');
      if (laterBtn) laterBtn.style.display = blocking ? 'none' : 'block';
      if (closeBtn) closeBtn.style.display = blocking ? 'none' : 'inline-flex';
      if (homeLink) homeLink.style.display = blocking ? 'block' : 'none';
      return overlay;
    }

    overlay = document.createElement('div');
    overlay.id = 'atlasProModal';
    overlay.dataset.blocking = blocking ? '1' : '0';
    overlay.style.cssText = 'position:fixed;inset:0;z-index:99999;display:none;align-items:center;justify-content:center;background:rgba(2,6,23,0.45);backdrop-filter:blur(2px);padding:16px;font-family:system-ui,-apple-system,sans-serif;';
    overlay.innerHTML = `
      <style>
        #atlasProModal .apm-card{background:#ffffff;color:#0f172a;border:1px solid #e2e8f0;border-radius:24px;max-width:384px;width:100%;max-height:92vh;overflow-y:auto;padding:24px;box-shadow:0 25px 50px -12px rgba(2,6,23,.45);box-sizing:border-box;}
        #atlasProModal .apm-pill{display:inline-flex;align-items:center;gap:6px;padding:4px 12px;border-radius:999px;font-size:12px;font-weight:600;background:linear-gradient(135deg,#FEF9EB,#FDF2D6);color:#925614;border:1px solid rgba(217,155,58,.36);}
        #atlasProModal .apm-close{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:999px;border:none;background:transparent;color:#94a3b8;cursor:pointer;font-size:15px;}
        #atlasProModal .apm-close:hover{background:#f1f5f9;}
        #atlasProModal .apm-price{font-size:30px;font-weight:700;letter-spacing:-.02em;color:#0f172a;}
        #atlasProModal .apm-per{font-size:12px;color:#64748b;}
        #atlasProModal .apm-desc{font-size:12px;line-height:1.6;color:#64748b;margin:6px 0 0;}
        #atlasProModal .apm-feats{list-style:none;margin:20px 0 0;padding:0;display:flex;flex-direction:column;gap:10px;}
        #atlasProModal .apm-feats li{display:flex;align-items:center;gap:10px;font-size:12px;color:#334155;line-height:1.45;}
        #atlasProModal .apm-check{color:#10b981;font-weight:700;flex-shrink:0;font-size:14px;}
        #atlasProModal .apm-cta{width:100%;padding:12px;border-radius:16px;border:none;background:#0f172a;color:#fff;font-size:12px;font-weight:600;cursor:pointer;margin-top:24px;}
        #atlasProModal .apm-cta:active{transform:scale(.98);}
        #atlasProModal .apm-later{width:100%;padding:8px;border-radius:12px;border:none;background:transparent;color:#64748b;font-size:12px;font-weight:500;cursor:pointer;margin-top:8px;}
        #atlasProModal .apm-step{background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:12px 14px;margin-bottom:12px;}
        #atlasProModal .apm-step-label{font-size:11px;color:#64748b;margin-bottom:6px;}
        #atlasProModal .apm-step-title{font-size:12px;font-weight:700;color:#0f172a;margin-bottom:4px;}
        #atlasProModal .apm-step-text{font-size:11px;color:#64748b;line-height:1.5;}
        #atlasProModal .apm-code{font-size:15px;font-weight:800;letter-spacing:.08em;color:#0f172a;user-select:all;}
        #atlasProModal .apm-copy{padding:6px 12px;border-radius:8px;border:1px solid #e2e8f0;background:#fff;color:#0f172a;font-size:12px;font-weight:700;cursor:pointer;}
        #atlasProModal .apm-input{flex:1;padding:10px 12px;border-radius:10px;border:1px solid #e2e8f0;background:#f8fafc;color:#0f172a;font-size:13px;font-family:monospace;font-weight:700;text-transform:uppercase;letter-spacing:.08em;outline:none;min-width:0;box-sizing:border-box;}
        #atlasProModal .apm-unlock{padding:10px 16px;border-radius:10px;border:none;background:#0f172a;color:#fff;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap;}
        html.dark #atlasProModal .apm-card{background:#12151c;color:#f8fafc;border-color:#232936;}
        html.dark #atlasProModal .apm-pill{background:linear-gradient(135deg,rgba(245,194,107,.14),rgba(217,155,58,.10));color:#F3D19C;border-color:rgba(245,194,107,.28);}
        html.dark #atlasProModal .apm-close:hover{background:#1e293b;}
        html.dark #atlasProModal .apm-price{color:#fff;}
        html.dark #atlasProModal .apm-per,html.dark #atlasProModal .apm-desc{color:#94a3b8;}
        html.dark #atlasProModal .apm-feats li{color:#cbd5e1;}
        html.dark #atlasProModal .apm-cta{background:#fff;color:#0f172a;}
        html.dark #atlasProModal .apm-later{color:#94a3b8;}
        html.dark #atlasProModal .apm-step{background:#0b0f17;border-color:#1e293b;}
        html.dark #atlasProModal .apm-step-title,html.dark #atlasProModal .apm-code{color:#f8fafc;}
        html.dark #atlasProModal .apm-copy{background:#1e293b;border-color:#334155;color:#f8fafc;}
        html.dark #atlasProModal .apm-input{background:#020617;border-color:#334155;color:#f8fafc;}
        html.dark #atlasProModal .apm-unlock{background:#fff;color:#0f172a;}
      </style>
      <div class="apm-card">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;">
          <span class="apm-pill">👑 NCERTZero Pro</span>
          <button id="atlasProCloseBtn" type="button" class="apm-close" style="display:${blocking ? 'none' : 'inline-flex'};" aria-label="Close Pro modal">✕</button>
        </div>

        <div style="margin-top:16px;">
          <div style="display:flex;align-items:baseline;gap:6px;">
            <span class="apm-price">₹299</span>
            <span class="apm-per">/ lifetime &middot; No auto-renew</span>
          </div>
          <p class="apm-desc">A calm, student-friendly upgrade for serious NEET preparation. First 3 chapters in BioScope, ChemScope &amp; PhyScope are free.</p>
        </div>

        <ul class="apm-feats">
          <li><span class="apm-check">✓</span> All 72 NCERT chapters unlocked (Bio, Chem &amp; Phy)</li>
          <li><span class="apm-check">✓</span> Line-by-line NCERT reader &middot; male voice + written Hinglish explanation</li>
          <li><span class="apm-check">✓</span> Diagrams, PYQs, mocks &amp; flashcards</li>
          <li><span class="apm-check">✓</span> Weak-line revision &middot; Instant progress sync</li>
        </ul>

        <button id="atlasProCtaBtn" type="button" class="apm-cta">Switch to Pro Plan &middot; ₹299</button>
        <button id="atlasProLaterBtn" type="button" class="apm-later" style="display:${blocking ? 'none' : 'block'};">Maybe later</button>

        <div id="atlasProSteps" style="margin-top:20px;border-top:1px solid rgba(100,116,139,.25);padding-top:16px;">
          <div class="apm-step">
            <div class="apm-step-label">Step 1: Copy your unique Device ID</div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <code id="atlasDeviceIdText" class="apm-code">NA-0000-0000</code>
              <button id="atlasCopyIdBtn" type="button" class="apm-copy">Copy ID</button>
            </div>
          </div>

          <div class="apm-step">
            <div class="apm-step-title">Step 2: Pay ₹299 via QR Code</div>
            <div class="apm-step-text">Scan our official payment QR to pay <strong>₹299</strong>, then send your payment screenshot + copied <strong>Device ID</strong> to receive your personal Unlock Key.</div>
          </div>

          <div>
            <label class="apm-step-label" style="display:block;">Step 3: Enter your personal Unlock Key</label>
            <div style="display:flex;gap:8px;">
              <input id="atlasKeyInput" type="text" placeholder="XXXX-XXXX-XXXX" autocomplete="off" class="apm-input" />
              <button id="atlasApplyKeyBtn" type="button" class="apm-unlock">Unlock</button>
            </div>
            <div id="atlasKeyMsg" style="display:none;font-size:11px;margin-top:8px;font-weight:600;"></div>
          </div>
        </div>

        <a id="atlasProBackHome" href="index.html" style="display:${blocking ? 'block' : 'none'};text-align:center;margin-top:14px;font-size:12px;color:#94a3b8;text-decoration:underline;">← Back to NCERTZero Home</a>
      </div>
    `;
    document.body.appendChild(overlay);

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay && overlay.dataset.blocking !== '1') {
        overlay.style.display = 'none';
      }
    });
    document.getElementById('atlasProCloseBtn').addEventListener('click', () => {
      overlay.style.display = 'none';
    });
    document.getElementById('atlasProLaterBtn').addEventListener('click', () => {
      if (overlay.dataset.blocking !== '1') overlay.style.display = 'none';
    });
    document.getElementById('atlasProCtaBtn').addEventListener('click', () => {
      const steps = document.getElementById('atlasProSteps');
      if (steps) steps.scrollIntoView({ behavior: 'smooth', block: 'start' });
      const inp = document.getElementById('atlasKeyInput');
      if (inp) setTimeout(() => inp.focus({ preventScroll: true }), 450);
    });
    document.getElementById('atlasCopyIdBtn').addEventListener('click', (e) => {
      copySafe(getOrCreateDeviceId(), e.currentTarget);
    });

    const tryUnlock = () => {
      const devId = getOrCreateDeviceId();
      const entered = (document.getElementById('atlasKeyInput').value || '').trim().toUpperCase();
      const msg = document.getElementById('atlasKeyMsg');
      if (entered === deriveUnlockKey(devId)) {
        persistLicensePermanent(devId, entered);
        msg.style.display = 'block';
        msg.style.color = '#34d399';
        msg.textContent = 'NCERTZero Pro unlocked permanently on this device!';
        setTimeout(() => {
          overlay.style.display = 'none';
          if (typeof window.__onAtlasProChange === 'function') window.__onAtlasProChange(true); else window.location.reload();
        }, 700);
      } else {
        msg.style.display = 'block';
        msg.style.color = '#fb7185';
        msg.textContent = 'Invalid key for ' + devId + '. Keys are device-locked and cannot be shared.';
      }
    };
    document.getElementById('atlasApplyKeyBtn').addEventListener('click', tryUnlock);
    document.getElementById('atlasKeyInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') tryUnlock(); });
    return overlay;
  }

  function openProModal(blocking) {
    const overlay = ensureModal(!!blocking);
    document.getElementById('atlasDeviceIdText').textContent = getOrCreateDeviceId();
    const msg = document.getElementById('atlasKeyMsg');
    if (msg) msg.style.display = 'none';
    overlay.style.display = 'flex';
  }

  window.AtlasLicense = {
    getDeviceId: getOrCreateDeviceId,
    isPro: isProUnlocked,
    openProModal,
    restoreFromIndexedDB
  };

  // Auto-gate if script tag has data-require-pro="1" (used on chemscope.html & physcope.html)
  const currentScript = document.currentScript;
  const requirePro = currentScript && currentScript.getAttribute('data-require-pro') === '1';

  window.addEventListener('DOMContentLoaded', () => {
    const unlocked = isProUnlocked();
    if (!unlocked) {
      restoreFromIndexedDB((ok) => {
        if (ok) {
          const ov = document.getElementById('atlasProModal');
          if (ov) ov.style.display = 'none';
          if (typeof window.__onAtlasProChange === 'function') window.__onAtlasProChange(true); else window.location.reload();
        }
      });
      if (requirePro) {
        openProModal(true);
      }
    }
    if (typeof window.__onAtlasProChange === 'function') window.__onAtlasProChange(unlocked);
  });
})();
