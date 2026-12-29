// 雪奈呑み切り PWA service worker
// 更新時は CACHE_VERSION を上げること(古いキャッシュは activate で削除される)
const CACHE_VERSION = 'v29';
const CACHE_NAME = 'nomikiri-yukina-' + CACHE_VERSION;
const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./hard_ending_bad.js",
  "./hard_ending_mid.js",
  "./hard_ending_good.js",
  "./title_logo.js",
  "./se_foul.js",
  "./se_endings.js",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./apple-touch-icon.png",
  "./assets/background.jpg",
  "./assets/clear_hug.jpg",
  "./assets/congratulations.jpg",
  "./assets/cutin_haruka.png",
  "./assets/cutin_kohaku.png",
  "./assets/cutin_shizune.png",
  "./assets/cutin_suzuha.png",
  "./assets/cutin_yukiho.png",
  "./assets/cutin_yukina.png",
  "./assets/drink_haruka.png",
  "./assets/drink_kohaku.png",
  "./assets/drink_shizune.png",
  "./assets/drink_suzuha.png",
  "./assets/drink_yukiho.png",
  "./assets/exclamation.jpg",
  "./assets/exclamation.png",
  "./assets/haruka_fall.png",
  "./assets/haruka_fall_v2.png",
  "./assets/haruka_grab.png",
  "./assets/haruka_reach.png",
  "./assets/haruka_wait.png",
  "./assets/icon_haruka.png",
  "./assets/icon_kohaku.png",
  "./assets/icon_shizune.png",
  "./assets/icon_suzuha.png",
  "./assets/icon_yukiho.png",
  "./assets/icon_yukina.png",
  "./assets/kohaku_fall.png",
  "./assets/kohaku_fall_v2.png",
  "./assets/kohaku_fall_v3.png",
  "./assets/kohaku_grab.png",
  "./assets/kohaku_grab_v3.png",
  "./assets/kohaku_reach.png",
  "./assets/kohaku_reach_v3.png",
  "./assets/kohaku_wait.png",
  "./assets/kohaku_wait_v3.png",
  "./assets/score_hug_hearts.png",
  "./assets/se_cutin.mp3",
  "./assets/se_koto.mp3",
  "./assets/se_lose.mp3",
  "./assets/se_signal.mp3",
  "./assets/se_win.mp3",
  "./assets/shizune_fall.png",
  "./assets/shizune_grab.png",
  "./assets/shizune_reach.png",
  "./assets/shizune_wait.png",
  "./assets/suzuha_fall.png",
  "./assets/suzuha_fall_v2.png",
  "./assets/suzuha_fall_v3.png",
  "./assets/suzuha_grab.png",
  "./assets/suzuha_grab_v3.png",
  "./assets/suzuha_reach.png",
  "./assets/suzuha_reach_v3.png",
  "./assets/suzuha_wait.png",
  "./assets/suzuha_wait_v3.png",
  "./assets/title.jpg",
  "./assets/title_v3.jpg",
  "./assets/yukiho_fall.png",
  "./assets/yukiho_grab.png",
  "./assets/yukiho_reach.png",
  "./assets/yukiho_wait.png",
  "./assets/yukina_drink.png",
  "./assets/yukina_fall.png",
  "./assets/yukina_foul.png",
  "./assets/yukina_reach.png",
  "./assets/yukina_wait.png",
  "./assets/yukina_wait_haruka.png",
  "./assets/yukina_wait_shizune.png",
  "./assets/yukina_wait_suzuha.png",
  "./assets/yukina_wait_yukiho.png",
  "./assets/yukina_win_haruka.png",
  "./assets/yukina_win_kohaku.png",
  "./assets/yukina_win_shizune.png",
  "./assets/yukina_win_suzuha.png",
  "./assets/yukina_win_yukiho.png"
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // ページ遷移はネットワーク優先(更新をすぐ反映)、失敗時はキャッシュの index.html
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy));
          return response;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // アセット等はキャッシュ優先、無ければネットワークから取得してキャッシュ
  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});
