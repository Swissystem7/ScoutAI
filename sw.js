'use strict';

// ScoutAI service worker: makes the lab installable and readable offline after one visit.
// - Pages (navigations): network first, cached copy only when offline.
// - Code and data (.js, .json, .csv): network first too, because file names carry no hash and the lab is
//   deployed often; a cached demo.js next to a newer index.html could break the page.
// - Images, icons, manifest: cache first.
// - Never touches other origins, non-GET requests or Vercel's own /_vercel/ paths (analytics).
// Bump VERSION when this file changes; old caches are removed on activate.
const VERSION = 'scoutai-v1';

self.addEventListener('install', function () {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches
      .keys()
      .then(function (keys) {
        return Promise.all(
          keys
            .filter(function (key) {
              return key.indexOf('scoutai-') === 0 && key !== VERSION;
            })
            .map(function (key) {
              return caches.delete(key);
            })
        );
      })
      .then(function () {
        return self.clients.claim();
      })
  );
});

function keep(request, response) {
  if (response && response.ok && response.type === 'basic') {
    const copy = response.clone();
    caches.open(VERSION).then(function (cache) {
      cache.put(request, copy);
    });
  }
  return response;
}

// key: what the response is stored under. Pages are stored without their query, so ?utm_... visits share one copy.
function networkFirst(request, key) {
  return fetch(request)
    .then(function (response) {
      return keep(key, response);
    })
    .catch(function () {
      return caches.match(key).then(function (hit) {
        return hit || Response.error();
      });
    });
}

function cacheFirst(request) {
  return caches.match(request).then(function (hit) {
    return (
      hit ||
      fetch(request).then(function (response) {
        return keep(request, response);
      })
    );
  });
}

self.addEventListener('fetch', function (event) {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('range')) return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.indexOf('/_vercel/') === 0) return;
  if (/\.(?:png|svg|ico|webp|jpg|jpeg|webmanifest|woff2?)$/i.test(url.pathname)) {
    event.respondWith(cacheFirst(request));
    return;
  }
  event.respondWith(networkFirst(request, request.mode === 'navigate' ? url.origin + url.pathname : request));
});
