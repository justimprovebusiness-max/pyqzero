/**
 * PYQZero — Firebase Google Sign-In & Firestore Cloud Sync
 * Shares Firebase project 'justimprove-apps' with isolated Firestore namespace: users/{uid}.pyqzero
 */
(function () {
  const FB_SDK_VER = '10.14.1';
  const APP_KEY = 'pyqzero';
  const APP_NAME = 'PYQZero';
  const BTN_ID = 'pzAuthBtn';
  const SYNC_META_KEY = APP_KEY + '_cloud_sync_meta_v1';
  const SYNC_PREFIXES = ['pyqzero_', 'pz_', 'jee_', 'neet_'];

  let fbReady = false;
  let fbApp = null;
  let fbAuth = null;
  let fbDb = null;
  const USER_CACHE_KEY = APP_KEY + '_auth_user_cache_v1';
  function readCachedUser() {
    try { const u = JSON.parse(localStorage.getItem(USER_CACHE_KEY) || 'null'); return (u && u.uid) ? u : null; }
    catch (_) { return null; }
  }
  function saveCachedUser(user) {
    try {
      if (user && user.uid) localStorage.setItem(USER_CACHE_KEY, JSON.stringify({
        uid: user.uid, email: user.email || '', displayName: user.displayName || '', photoURL: user.photoURL || '' }));
      else localStorage.removeItem(USER_CACHE_KEY);
    } catch (_) {}
  }
  let currentUser = readCachedUser();
  let syncInProgress = false;

  function isConfigValid(cfg) {
    return Boolean(cfg && typeof cfg.apiKey === 'string' && cfg.apiKey.length > 10 && cfg.authDomain && cfg.projectId);
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector('script[src="' + src + '"]')) return resolve();
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error('Failed to load ' + src));
      document.head.appendChild(s);
    });
  }

  async function ensureFirebaseInit() {
    if (fbReady && fbAuth && fbDb) return true;
    const cfg = window.NCERTZERO_FIREBASE_CONFIG;
    if (!isConfigValid(cfg)) return false;
    try {
      if (!window.firebase || !window.firebase.apps) {
        await loadScript('https://www.gstatic.com/firebasejs/' + FB_SDK_VER + '/firebase-app-compat.js');
      }
      if (!window.firebase.auth) {
        await loadScript('https://www.gstatic.com/firebasejs/' + FB_SDK_VER + '/firebase-auth-compat.js');
      }
      if (!window.firebase.firestore) {
        await loadScript('https://www.gstatic.com/firebasejs/' + FB_SDK_VER + '/firebase-firestore-compat.js');
      }
      fbApp = window.firebase.apps.length ? window.firebase.app() : window.firebase.initializeApp(cfg);
      fbAuth = window.firebase.auth();
      fbDb = window.firebase.firestore();
      // Persistent login: LOCAL persistence survives reload / app close / PWA restart
      try { await fbAuth.setPersistence(window.firebase.auth.Auth.Persistence.LOCAL); } catch (_) {}
      fbReady = true;

      try {
        const redir = await fbAuth.getRedirectResult();
        if (redir && redir.user) { currentUser = redir.user; saveCachedUser(redir.user); updateHeaderButton(); }
      } catch (_) {}

      fbAuth.onAuthStateChanged(async (user) => {
        currentUser = user || null;
        saveCachedUser(currentUser);
        updateHeaderButton();
        if (currentUser) {
          pullProfileFromCloud();
          await syncNow(true);
        }
      });
      return true;
    } catch (e) {
      console.warn('[Firebase Sync] Offline or init failed:', e);
      return false;
    }
  }

  function showMsg(msg) {
    if (typeof window.showToast === 'function') {
      try { window.showToast(msg); return; } catch (_) {}
    }
    let t = document.getElementById(APP_KEY + '-auth-toast');
    if (!t) {
      t = document.createElement('div');
      t.id = APP_KEY + '-auth-toast';
      t.style.cssText = 'position:fixed;bottom:84px;left:50%;transform:translateX(-50%);z-index:99999;background:#0f172a;color:#fff;padding:10px 16px;border-radius:12px;font-size:13px;font-weight:600;box-shadow:0 10px 30px rgba(0,0,0,0.28);max-width:90vw;text-align:center;transition:opacity 0.25s;';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.opacity = '1';
    clearTimeout(t._tm);
    t._tm = setTimeout(() => { t.style.opacity = '0'; }, 3400);
  }

  function collectLocalData() {
    const out = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k || k === SYNC_META_KEY) continue;
        if (SYNC_PREFIXES.some(p => k.startsWith(p))) {
          const v = localStorage.getItem(k);
          if (v !== null && v.length < 180000) out[k] = v;
        }
      }
    } catch (_) {}
    return out;
  }

  async function syncNow(silent) {
    if (!currentUser || !fbDb || syncInProgress || !navigator.onLine) return false;
    syncInProgress = true;
    try {
      const ref = fbDb.collection('users').doc(currentUser.uid);
      const snap = await ref.get();
      const localData = collectLocalData();
      const cloudRoot = snap.exists ? (snap.data() || {}) : {};
      const cloudApp = cloudRoot[APP_KEY] && typeof cloudRoot[APP_KEY].progress === 'object' ? cloudRoot[APP_KEY].progress : {};

      // Restore any cloud keys missing locally
      let restored = 0;
      for (const [k, v] of Object.entries(cloudApp)) {
        if (typeof v === 'string' && !localStorage.getItem(k)) {
          localStorage.setItem(k, v);
          restored++;
        }
      }

      // Merge local + cloud and push
      const merged = Object.assign({}, cloudApp, localData);
      const nowIso = new Date().toISOString();
      const payload = {};
      payload[APP_KEY] = {
        progress: merged,
        updatedAt: nowIso,
        email: currentUser.email || ''
      };
      await ref.set(payload, { merge: true });
      localStorage.setItem(SYNC_META_KEY, JSON.stringify({ lastSynced: nowIso, email: currentUser.email || '' }));
      updateModalUI();
      if (!silent) showMsg(APP_NAME + ' progress synced to cloud!');
      if (restored > 0 && typeof window.renderApp === 'function') {
        try { window.renderApp(); } catch (_) {}
      } else if (restored > 0 && typeof window.render === 'function') {
        try { window.render(); } catch (_) {}
      }
      return true;
    } catch (err) {
      if (!silent) showMsg('Cloud sync failed: ' + (err && err.message ? err.message : 'Check internet'));
      return false;
    } finally {
      syncInProgress = false;
    }
  }

  async function signInWithGoogle() {
    if (!navigator.onLine) {
      showMsg('Connect to the internet to sign in with Google');
      return;
    }
    const ok = await ensureFirebaseInit();
    if (!ok || !fbAuth) {
      showMsg('Could not load Firebase SDK');
      return;
    }
    try { await fbAuth.setPersistence(window.firebase.auth.Auth.Persistence.LOCAL); } catch (_) {}
    const provider = new window.firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      await fbAuth.signInWithPopup(provider);
      closeAccountModal();
      showMsg('Signed in with Google!');
    } catch (err) {
      if (err && (err.code === 'auth/popup-blocked' || err.code === 'auth/operation-not-supported-in-this-environment')) {
        try { await fbAuth.signInWithRedirect(provider); } catch (e2) { showMsg('Sign-in failed: ' + (e2.message || e2.code)); }
      } else if (err && err.code !== 'auth/popup-closed-by-user') {
        const msg = err.code === 'auth/unauthorized-domain'
          ? 'Add ' + location.hostname + ' to Firebase Authorized domains'
          : (err.message || err.code || 'Sign-in failed');
        showMsg(msg);
      }
    }
  }

  async function signOutGoogle() {
    try { if (fbAuth) await fbAuth.signOut(); } catch (_) {}
    try {
      currentUser = null;
      saveCachedUser(null);
      updateHeaderButton();
      closeAccountModal();
      showMsg('Signed out');
    } catch (_) {}
  }

  function gIconSvg() {
    return '<svg width="14" height="14" viewBox="0 0 48 48" style="flex-shrink:0"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
  }

  function updateHeaderButton() {
    const btn = document.getElementById(BTN_ID);
    if (!btn) return;
    if (currentUser) {
      const name = profileDisplayName().split(' ')[0];
      const pic = currentUser.photoURL
        ? '<img src="' + currentUser.photoURL + '" alt="" style="width:18px;height:18px;border-radius:999px;object-fit:cover;">'
        : '<span style="width:18px;height:18px;border-radius:999px;background:#0d9488;color:#fff;font-size:10px;font-weight:800;display:inline-flex;align-items:center;justify-content:center;">' + name.charAt(0).toUpperCase() + '</span>';
      btn.innerHTML = pic + '<span style="max-width:74px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + name + '</span>';
      btn.title = 'Signed in as ' + (currentUser.email || name);
    } else {
      btn.innerHTML = gIconSvg() + '<span>Sign in</span>';
      btn.title = 'Sign in with Google to sync ' + APP_NAME + ' progress';
    }
  }

  function ensureModal() {
    let m = document.getElementById(APP_KEY + '-account-modal');
    if (m) return m;
    m = document.createElement('div');
    m.id = APP_KEY + '-account-modal';
    m.style.cssText = 'display:none;position:fixed;inset:0;z-index:99990;background:rgba(15,23,42,0.55);backdrop-filter:blur(4px);align-items:center;justify-content:center;padding:16px;';
    m.innerHTML = '<div style="background:#ffffff;color:#0f172a;border-radius:20px;max-width:380px;width:100%;padding:22px;box-shadow:0 24px 60px rgba(0,0,0,0.3);font-family:system-ui,-apple-system,sans-serif;">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">' +
        '<div style="font-weight:800;font-size:16px;">' + APP_NAME + ' Cloud Sync</div>' +
        '<button type="button" id="' + APP_KEY + '-acc-close" style="border:none;background:#f1f5f9;color:#334155;width:30px;height:30px;border-radius:999px;font-size:16px;cursor:pointer;">&times;</button>' +
      '</div>' +
      '<div id="' + APP_KEY + '-acc-body"></div>' +
    '</div>';
    m.addEventListener('click', (e) => { if (e.target === m) closeAccountModal(); });
    document.body.appendChild(m);
    document.getElementById(APP_KEY + '-acc-close').addEventListener('click', closeAccountModal);
    return m;
  }

  function updateModalUI() {
    const body = document.getElementById(APP_KEY + '-acc-body');
    if (!body) return;
    if (currentUser) {
      let meta = {};
      try { meta = JSON.parse(localStorage.getItem(SYNC_META_KEY) || '{}'); } catch (_) {}
      const last = meta.lastSynced ? new Date(meta.lastSynced).toLocaleString() : 'Just now';
      body.innerHTML =
        '<div style="display:flex;align-items:center;gap:12px;background:#f8fafc;padding:12px;border-radius:14px;margin-bottom:14px;">' +
          (currentUser.photoURL ? '<img src="' + currentUser.photoURL + '" style="width:42px;height:42px;border-radius:999px;">' : '<div style="width:42px;height:42px;border-radius:999px;background:#0d9488;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:16px;">' + (currentUser.email || 'U').charAt(0).toUpperCase() + '</div>') +
          '<div style="min-width:0;"><div style="font-weight:700;font-size:14px;overflow:hidden;text-overflow:ellipsis;">' + (currentUser.displayName || 'Student') + '</div><div style="font-size:12px;color:#64748b;overflow:hidden;text-overflow:ellipsis;">' + (currentUser.email || '') + '</div></div>' +
        '</div>' +
        '<div style="font-size:12px;color:#475569;margin-bottom:14px;">Last synced: <b>' + last + '</b></div>' +
        '<div style="display:flex;gap:10px;">' +
          '<button type="button" id="' + APP_KEY + '-sync-now" style="flex:1;padding:10px;border:none;border-radius:12px;background:#0f172a;color:#fff;font-weight:700;font-size:13px;cursor:pointer;">Sync Now</button>' +
          '<button type="button" id="' + APP_KEY + '-sign-out" style="padding:10px 14px;border:1px solid #e2e8f0;border-radius:12px;background:#fff;color:#dc2626;font-weight:700;font-size:13px;cursor:pointer;">Sign out</button>' +
        '</div>';
      document.getElementById(APP_KEY + '-sync-now').onclick = () => syncNow(false);
      document.getElementById(APP_KEY + '-sign-out').onclick = signOutGoogle;
    } else {
      body.innerHTML =
        '<p style="font-size:13px;color:#475569;line-height:1.5;margin:0 0 16px;">Sign in with Google to back up your ' + APP_NAME + ' progress, bookmarks, and solved history across devices.</p>' +
        '<button type="button" id="' + APP_KEY + '-google-go" style="width:100%;display:flex;align-items:center;justify-content:center;gap:10px;padding:11px 16px;border:1px solid #cbd5e1;border-radius:12px;background:#fff;color:#0f172a;font-weight:700;font-size:14px;cursor:pointer;">' + gIconSvg() + '<span>Continue with Google</span></button>';
      document.getElementById(APP_KEY + '-google-go').onclick = signInWithGoogle;
    }
  }

  function openAccountModal() {
    const m = ensureModal();
    updateModalUI();
    m.style.display = 'flex';
  }

  function closeAccountModal() {
    const m = document.getElementById(APP_KEY + '-account-modal');
    if (m) m.style.display = 'none';
  }

  function bindHeader() {
    const btn = document.getElementById(BTN_ID);
    if (!btn) return;
    updateHeaderButton();
    btn.addEventListener('click', () => {
      if (currentUser) openProfileSheet();
      else signInWithGoogle();
    });
  }

  window[APP_KEY.toUpperCase() + '_CLOUD'] = { signInWithGoogle, signOutGoogle, syncNow, openAccountModal };

  function bootAuth() {
    bindHeader();
    ensureFirebaseInit();
    window.addEventListener('online', () => ensureFirebaseInit());
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && !fbReady) ensureFirebaseInit();
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootAuth);
  } else {
    bootAuth();
  }

  /* ===== Student Profile (added 2027-01-01) =====
     Header avatar/name -> profile sheet. Offline-first: localStorage,
     synced to Firestore users/{uid}.profile (merge, progress untouched). */
  const PROFILE_KEY = 'pyqzero_profile_v1';
  const PROFILE_ACCENT = '#4f46e5';
  const PROFILE_CLASSES = ["Class 11", "Class 12", "Dropper"];
  const PROFILE_EXAMS = ["NEET UG", "JEE Main", "JEE Advanced", "NEET + JEE"];
  const PROFILE_YEARS = ["2027", "2028", "2029"];

  function readProfile() {
    try { return JSON.parse(localStorage.getItem(PROFILE_KEY) || 'null') || {}; }
    catch (_) { return {}; }
  }
  function profileDisplayName() {
    const p = readProfile();
    return (p.name || (currentUser && currentUser.displayName) || 'Student').trim();
  }
  function escHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  async function saveProfile(profile) {
    profile.updatedAt = Date.now();
    try { localStorage.setItem(PROFILE_KEY, JSON.stringify(profile)); } catch (_) {}
    updateHeaderButton();
    if (fbDb && currentUser && currentUser.uid && navigator.onLine) {
      try {
        await fbDb.collection('users').doc(currentUser.uid).set(
          { profile: profile, profileUpdatedAt: profile.updatedAt }, { merge: true });
        return true;
      } catch (_) { return false; }
    }
    return false;
  }
  async function pullProfileFromCloud() {
    if (!fbDb || !currentUser || !currentUser.uid || !navigator.onLine) return;
    try {
      const snap = await fbDb.collection('users').doc(currentUser.uid).get();
      const cloud = snap.exists ? (snap.data() || {}).profile : null;
      if (cloud && typeof cloud === 'object') {
        const local = readProfile();
        if (!local.updatedAt || (cloud.updatedAt || 0) > local.updatedAt) {
          try { localStorage.setItem(PROFILE_KEY, JSON.stringify(cloud)); } catch (_) {}
          updateHeaderButton();
        }
      }
    } catch (_) {}
  }
  function profileField(label, inner) {
    return '<label style="display:block;margin-bottom:12px;"><span style="display:block;font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;opacity:.6;margin-bottom:5px;">' + label + '</span>' + inner + '</label>';
  }
  function openProfileSheet() {
    if (!currentUser) { signInWithGoogle(); return; }
    closeProfileSheet();
    const p = readProfile();
    const dark = document.documentElement.classList.contains('dark') ||
      (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches &&
       !document.documentElement.classList.contains('light'));
    const bg = dark ? '#141d19' : '#ffffff';
    const fg = dark ? '#e7f0ea' : '#0f172a';
    const sub = dark ? 'rgba(231,240,234,.55)' : '#64748b';
    const fieldBg = dark ? 'rgba(255,255,255,.06)' : '#f8fafc';
    const border = dark ? 'rgba(255,255,255,.12)' : '#e2e8f0';
    const inputStyle = 'width:100%;box-sizing:border-box;padding:11px 12px;border:1px solid ' + border + ';border-radius:12px;background:' + fieldBg + ';color:' + fg + ';font-size:14px;outline:none;';
    const name = p.name || currentUser.displayName || '';
    const pic = currentUser.photoURL
      ? '<img src="' + escHtml(currentUser.photoURL) + '" alt="" referrerpolicy="no-referrer" style="width:56px;height:56px;border-radius:999px;object-fit:cover;">'
      : '<div style="width:56px;height:56px;border-radius:999px;background:' + PROFILE_ACCENT + ';color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:22px;">' + escHtml((name || 'S').charAt(0).toUpperCase()) + '</div>';
    const opts = (list, val) => list.map((o) =>
      '<option value="' + escHtml(o) + '"' + (String(val || '') === String(o) ? ' selected' : '') + '>' + escHtml(o) + '</option>').join('');
    const wrap = document.createElement('div');
    wrap.id = 'ji-profile-sheet';
    wrap.style.cssText = 'position:fixed;inset:0;z-index:99995;background:rgba(15,23,42,.55);backdrop-filter:blur(4px);display:flex;align-items:flex-end;justify-content:center;';
    wrap.innerHTML =
      '<div style="background:' + bg + ';color:' + fg + ';width:100%;max-width:440px;max-height:92vh;overflow-y:auto;border-radius:24px 24px 0 0;padding:20px 20px 28px;box-sizing:border-box;font-family:system-ui,-apple-system,sans-serif;box-shadow:0 -12px 40px rgba(0,0,0,.25);">' +
        '<div style="width:40px;height:4px;border-radius:999px;background:' + border + ';margin:0 auto 16px;"></div>' +
        '<div style="display:flex;align-items:center;gap:14px;margin-bottom:18px;">' + pic +
          '<div style="min-width:0;flex:1;"><div style="font-weight:800;font-size:17px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + escHtml(name || 'Student') + '</div>' +
          '<div style="font-size:12px;color:' + sub + ';overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + escHtml(currentUser.email || '') + '</div>' +
          '<div style="font-size:11px;color:' + PROFILE_ACCENT + ';font-weight:700;margin-top:2px;">● Signed in · stays logged in</div></div>' +
          '<button type="button" id="ji-profile-close" aria-label="Close" style="border:none;background:' + fieldBg + ';color:' + fg + ';width:32px;height:32px;border-radius:999px;font-size:17px;cursor:pointer;flex-shrink:0;">&times;</button>' +
        '</div>' +
        profileField('Your name', '<input id="ji-pf-name" type="text" maxlength="60" placeholder="e.g. Om Awate" value="' + escHtml(name) + '" style="' + inputStyle + '">') +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">' +
          profileField('Class', '<select id="ji-pf-class" style="' + inputStyle + '">' + opts(PROFILE_CLASSES, p.classLevel) + '</select>') +
          profileField('Target year', '<select id="ji-pf-year" style="' + inputStyle + '">' + opts(PROFILE_YEARS, p.targetYear) + '</select>') +
        '</div>' +
        profileField('Target exam', '<select id="ji-pf-exam" style="' + inputStyle + '">' + opts(PROFILE_EXAMS, p.targetExam) + '</select>') +
        profileField('Phone / WhatsApp (optional)', '<input id="ji-pf-phone" type="tel" maxlength="15" placeholder="10-digit number" value="' + escHtml(p.phone || '') + '" style="' + inputStyle + '">') +
        profileField('Telegram username (optional)', '<input id="ji-pf-telegram" type="text" maxlength="40" placeholder="@username" value="' + escHtml(p.telegram || '') + '" style="' + inputStyle + '">') +
        '<button type="button" id="ji-profile-save" style="width:100%;padding:13px;border:none;border-radius:14px;background:' + PROFILE_ACCENT + ';color:#fff;font-weight:800;font-size:14px;cursor:pointer;margin-top:2px;">Save Profile</button>' +
        '<div style="display:flex;gap:10px;margin-top:10px;">' +
          '<button type="button" id="ji-profile-sync" style="flex:1;padding:11px;border:1px solid ' + border + ';border-radius:12px;background:transparent;color:' + fg + ';font-weight:700;font-size:13px;cursor:pointer;">Sync Now</button>' +
          '<button type="button" id="ji-profile-signout" style="flex:1;padding:11px;border:1px solid ' + border + ';border-radius:12px;background:transparent;color:#dc2626;font-weight:700;font-size:13px;cursor:pointer;">Sign Out</button>' +
        '</div>' +
        '<div style="font-size:11px;color:' + sub + ';text-align:center;margin-top:12px;">Profile is saved on this device and synced to your account.</div>' +
      '</div>';
    wrap.addEventListener('click', (e) => { if (e.target === wrap) closeProfileSheet(); });
    document.body.appendChild(wrap);
    document.getElementById('ji-profile-close').onclick = closeProfileSheet;
    document.getElementById('ji-profile-save').onclick = async () => {
      const btn = document.getElementById('ji-profile-save');
      btn.textContent = 'Saving…'; btn.disabled = true;
      const profile = {
        name: document.getElementById('ji-pf-name').value.trim(),
        classLevel: document.getElementById('ji-pf-class').value,
        targetYear: document.getElementById('ji-pf-year').value,
        targetExam: document.getElementById('ji-pf-exam').value,
        phone: document.getElementById('ji-pf-phone').value.trim(),
        telegram: document.getElementById('ji-pf-telegram').value.trim().replace(/^@/, ''),
        email: currentUser.email || '',
        photoURL: currentUser.photoURL || ''
      };
      const synced = await saveProfile(profile);
      closeProfileSheet();
      showMsg('Profile saved' + (synced ? ' & synced!' : ' on this device'));
    };
    document.getElementById('ji-profile-sync').onclick = () => { syncNow(false); };
    document.getElementById('ji-profile-signout').onclick = () => { closeProfileSheet(); signOutGoogle(); };
  }
  function closeProfileSheet() {
    const el = document.getElementById('ji-profile-sheet');
    if (el) el.remove();
  }
  window.JIProfile = { open: openProfileSheet, get: readProfile, save: saveProfile };
})();
