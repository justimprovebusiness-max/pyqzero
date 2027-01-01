const CACHE_NAME = 'pyqzero-private-ai-v13-diagrams-inline';
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./ai_explainer_private.js",
  "./firebase_config.js",
  "./firebase_auth_sync.js",
  "./manifest.json",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./ncert/index.html",
  "./ncert/manifest.json",
  "./ncert/bioscope.html",
  "./ncert/bioscope_images.js",
  "./ncert/chemscope.html",
  "./ncert/physcope.html",
  "./ncert/atlas_license.js",
  "./ncert/icons/icon_atlas.jpg",
  "./ncert/icons/icon_bioscope.jpg",
  "./ncert/icons/icon_chemscope.jpg",
  "./ncert/icons/icon_physcope.jpg",
  "./data/diagrams.js",
  "./data/diagrams_neet_special.js",
  "./data/theory_jee.js",
  "./data/theory_neet.js",
  "./assets/vendor/auto-render.min.js",
  "./assets/vendor/katex.min.css",
  "./assets/vendor/katex.min.js",
  "./assets/vendor/lucide.min.js",
  "./assets/vendor/tailwindcss.js",
  "./assets/vendor/fonts/KaTeX_AMS-Regular.woff2",
  "./assets/vendor/fonts/KaTeX_Caligraphic-Bold.woff2",
  "./assets/vendor/fonts/KaTeX_Caligraphic-Regular.woff2",
  "./assets/vendor/fonts/KaTeX_Fraktur-Bold.woff2",
  "./assets/vendor/fonts/KaTeX_Fraktur-Regular.woff2",
  "./assets/vendor/fonts/KaTeX_Main-Bold.woff2",
  "./assets/vendor/fonts/KaTeX_Main-BoldItalic.woff2",
  "./assets/vendor/fonts/KaTeX_Main-Italic.woff2",
  "./assets/vendor/fonts/KaTeX_Main-Regular.woff2",
  "./assets/vendor/fonts/KaTeX_Math-BoldItalic.woff2",
  "./assets/vendor/fonts/KaTeX_Math-Italic.woff2",
  "./assets/vendor/fonts/KaTeX_SansSerif-Bold.woff2",
  "./assets/vendor/fonts/KaTeX_SansSerif-Italic.woff2",
  "./assets/vendor/fonts/KaTeX_SansSerif-Regular.woff2",
  "./assets/vendor/fonts/KaTeX_Script-Regular.woff2",
  "./assets/vendor/fonts/KaTeX_Size1-Regular.woff2",
  "./assets/vendor/fonts/KaTeX_Size2-Regular.woff2",
  "./assets/vendor/fonts/KaTeX_Size3-Regular.woff2",
  "./assets/vendor/fonts/KaTeX_Size4-Regular.woff2",
  "./assets/vendor/fonts/KaTeX_Typewriter-Regular.woff2"
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const isCode = event.request.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('.js');
  if (isCode) {
    event.respondWith(
      fetch(event.request).then(resp => {
        if (resp && resp.status === 200) {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        }
        return resp;
      }).catch(() => caches.match(event.request))
    );
    return;
  }
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;
      return fetch(event.request).then(resp => {
        if (resp && resp.status === 200) {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        }
        return resp;
      }).catch(() => cached);
    })
  );
});
