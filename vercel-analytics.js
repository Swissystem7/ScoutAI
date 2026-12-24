// Vercel Web Analytics loader (Aviran 24.12.2026). Loads Vercel's script only when served over http(s),
// so local tests (file system / jsdom) and the offline cache are unaffected.
(function () {
  try {
    if (typeof location === 'undefined' || !/^https?:$/.test(location.protocol)) return;
    if (document.querySelector('script[src="/_vercel/insights/script.js"]')) return;
    window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
    var s = document.createElement('script');
    s.defer = true;
    s.src = '/_vercel/insights/script.js';
    document.head.appendChild(s);
  } catch (e) { /* analytics must never break the page */ }
})();
