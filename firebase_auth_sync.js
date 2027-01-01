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
  let currentUser = null;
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
      fbReady = true;

      fbAuth.onAuthStateChanged(async (user) => {
        currentUser = user || null;
        updateHeaderButton();
        if (currentUser) {
          await syncNow(true);
        }
      });

      try { await fbAuth.getRedirectResult(); } catch (_) {}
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
    if (!fbAuth) return;
    try {
      await fbAuth.signOut();
      currentUser = null;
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
      const name = (currentUser.displayName || currentUser.email || 'Account').split(' ')[0];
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
      if (currentUser) openAccountModal();
      else signInWithGoogle();
    });
  }

  window[APP_KEY.toUpperCase() + '_CLOUD'] = { signInWithGoogle, signOutGoogle, syncNow, openAccountModal };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { bindHeader(); ensureFirebaseInit(); });
  } else {
    bindHeader();
    ensureFirebaseInit();
  }
})();
