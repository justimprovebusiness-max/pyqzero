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
      if (closeBtn) closeBtn.style.display = blocking ? 'none' : 'inline-flex';
      if (homeLink) homeLink.style.display = blocking ? 'block' : 'none';
      return overlay;
    }

    overlay = document.createElement('div');
    overlay.id = 'atlasProModal';
    overlay.dataset.blocking = blocking ? '1' : '0';
    overlay.style.cssText = 'position:fixed;inset:0;z-index:99999;display:none;align-items:center;justify-content:center;background:rgba(2,6,23,0.88);backdrop-filter:blur(6px);padding:16px;font-family:system-ui,-apple-system,sans-serif;';
    overlay.innerHTML = `
      <div style="background:#0f172a;color:#f1f5f9;border:1px solid #334155;border-radius:18px;max-width:420px;width:100%;padding:22px;box-shadow:0 24px 60px rgba(0,0,0,0.55);box-sizing:border-box;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">
          <div style="display:flex;align-items:center;gap:8px;">
            <span style="font-size:16px;font-weight:800;letter-spacing:-0.01em;">Unlock NCERTZero Pro</span>
            <span style="font-size:11px;font-weight:700;padding:2px 8px;border-radius:6px;background:rgba(20,184,166,0.18);color:#5eead4;border:1px solid rgba(45,212,191,0.3);">₹299 Lifetime</span>
          </div>
          <button id="atlasProCloseBtn" type="button" style="display:${blocking ? 'none' : 'inline-flex'};align-items:center;justify-content:center;width:28px;height:28px;border-radius:8px;border:1px solid #334155;background:#1e293b;color:#cbd5e1;cursor:pointer;font-size:15px;">✕</button>
        </div>

        <p style="font-size:12px;color:#94a3b8;line-height:1.55;margin:0 0 14px 0;">
          First <strong style="color:#e2e8f0;">3 chapters</strong> in BioScope, ChemScope &amp; PhyScope are free to explore. Unlock all <strong style="color:#e2e8f0;">72 NCERT chapters</strong>, 3D labs, mindmaps, formulas &amp; PYQs permanently on this device for <strong style="color:#fb923c;">₹299</strong>.
        </p>

        <div style="background:#020617;border:1px solid #1e293b;border-radius:12px;padding:12px 14px;margin-bottom:12px;">
          <div style="font-size:11px;color:#94a3b8;margin-bottom:6px;">Step 1: Copy your unique Device ID</div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <code id="atlasDeviceIdText" style="font-size:15px;font-weight:800;letter-spacing:0.08em;color:#f8fafc;user-select:all;">NA-0000-0000</code>
            <button id="atlasCopyIdBtn" type="button" style="padding:6px 12px;border-radius:8px;border:1px solid #334155;background:#1e293b;color:#f8fafc;font-size:12px;font-weight:700;cursor:pointer;">Copy ID</button>
          </div>
        </div>

        <div style="background:#020617;border:1px solid #1e293b;border-left:3px solid #14b8a6;border-radius:12px;padding:12px 14px;margin-bottom:14px;">
          <div style="font-size:12px;font-weight:700;color:#f8fafc;margin-bottom:4px;">Step 2: Pay ₹299 via QR Code</div>
          <div style="font-size:11px;color:#94a3b8;line-height:1.5;">
            Scan our official payment QR to pay <strong style="color:#e2e8f0;">₹299</strong>, then send your payment screenshot + copied <strong style="color:#e2e8f0;">Device ID</strong> to receive your personal Unlock Key.
          </div>
        </div>

        <div style="border-top:1px solid #1e293b;padding-top:12px;">
          <label style="display:block;font-size:11px;color:#94a3b8;margin-bottom:6px;">Step 3: Enter your personal Unlock Key</label>
          <div style="display:flex;gap:8px;">
            <input id="atlasKeyInput" type="text" placeholder="XXXX-XXXX-XXXX" autocomplete="off"
              style="flex:1;padding:10px 12px;border-radius:10px;border:1px solid #334155;background:#020617;color:#f8fafc;font-size:13px;font-family:monospace;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;outline:none;min-width:0;" />
            <button id="atlasApplyKeyBtn" type="button"
              style="padding:10px 16px;border-radius:10px;border:none;background:#0d9488;color:#ffffff;font-size:12px;font-weight:800;cursor:pointer;white-space:nowrap;">Unlock</button>
          </div>
          <div id="atlasKeyMsg" style="display:none;font-size:11px;margin-top:8px;font-weight:600;"></div>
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
