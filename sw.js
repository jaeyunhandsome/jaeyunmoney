/* JaeyunMoney 서비스워커 — 홈 화면 설치와 오프라인 실행용.
   페이지를 크게 고치면 아래 CACHE 버전 숫자를 올려주세요. */
var CACHE = "jaeyunmoney-v5";
var CACHE_PREFIX = "jaeyunmoney-";
var ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest?v=1",
  "./icon.svg?v=1",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./apple-touch-icon.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE)
      .then(function (cache) {
        /* PNG 아이콘이 아직 없어도 나머지는 캐시되게 개별 저장 */
        return Promise.all(ASSETS.map(function (url) {
          return cache.add(url).catch(function () {});
        }));
      })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        /* 같은 출처의 다른 사이트(jaeyunmedia 등) 캐시는 지우지 않고 이 앱 캐시만 정리 */
        return Promise.all(keys.filter(function (key) {
          return key.indexOf(CACHE_PREFIX) === 0 && key !== CACHE;
        }).map(function (key) {
          return caches.delete(key);
        }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

/* 캐시를 먼저 보여주고, 뒤에서 새 버전을 받아 다음 실행에 반영 */
self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then(function (cached) {
      var network = fetch(event.request).then(function (response) {
        if (response && response.ok && new URL(event.request.url).origin === self.location.origin) {
          var copy = response.clone();
          caches.open(CACHE).then(function (cache) { cache.put(event.request, copy); });
        }
        return response;
      }).catch(function () {
        if (event.request.mode === "navigate") return caches.match("./index.html");
        return cached;
      });
      return cached || network;
    })
  );
});
