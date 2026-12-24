// Vercel Web Analytics loader (Aviran 24.12.2026). Loads Vercel's script only on a deployed http(s) host,
// so local tests (file system / jsdom / localhost) and the offline cache are unaffected. Only the page path is sent.
(function () {
  var LOCAL_HOSTS = ['localhost', '127.0.0.1', '[::1]', ''];
  var queue;
  var script;
  try {
    if (typeof location === 'undefined' || !/^https?:$/.test(location.protocol)) return;
    if (LOCAL_HOSTS.indexOf(location.hostname) !== -1) return;
    if (document.querySelector('script[src="/_vercel/insights/script.js"]')) return;
    if (!window.va) {
      queue = window.vaq || [];
      window.vaq = queue;
      window.va = function () {
        queue.push(arguments);
      };
    }
    // Send only the page path: drop the query string and the #hash (which can hold user data).
    window.va('beforeSend', function (event) {
      var u;
      try {
        u = new URL(event.url);
        u.search = '';
        u.hash = '';
        event.url = u.toString();
      } catch (_e) {
        // keep the event as it is
      }
      return event;
    });
    script = document.createElement('script');
    script.defer = true;
    script.src = '/_vercel/insights/script.js';
    document.head.appendChild(script);
  } catch (_e) {
    // analytics must never break the page
  }
})();
