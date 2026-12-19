/* sw.js: keeps the pages on the phone so they open with no signal.
 * Pages and files are served from the phone first and refreshed quietly in the background,
 * so an updated page reaches the phone the next time it is opened with a signal.
 * Change VERSION (att-v1 -> att-v2) only if you ever need to force a full clean reload. */
var VERSION = 'att-v40';
var CORE = ['./', 'index.html', 'supervisor.html', 'desk.html', 'leadership.html', 'check.html', 'poster.html', 'practice.html', 'demo.html', 'trainer.html', 'logo.png', 'voice.js', 'qr.js', 'hall3d.js', 'gs-shim.js', 'config.js',
  'manifest.json', 'manifest-supervisor.json', 'manifest-desk.json', 'manifest-leadership.json', 'manifest-guide.json', 'guide.html', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
// The supervisor's PDF button needs these two libraries; they are kept on the phone too.
var CDN = [
  'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'
];

// Some hosts (Cloudflare) redirect /supervisor.html to /supervisor. Chrome refuses to open a
// redirected copy as a page, so every copy kept on the phone is rebuilt as a plain, non-redirected one.
function clean(r) {
  if (!r || !r.redirected) return Promise.resolve(r);
  return r.blob().then(function (b) {
    return new Response(b, { status: 200, statusText: 'OK', headers: r.headers });
  });
}

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    var own = CORE.map(function (u) {
      return fetch(new Request(u, { cache: 'reload' })).then(function (r) {
        if (!r || !r.ok) return;
        return clean(r).then(function (x) { return c.put(new Request(u, { cache: 'reload' }).url, x); });
      }).catch(function () {});
    });
    var libs = CDN.map(function (u) {
      return fetch(u, { mode: 'cors' }).then(function (r) { if (r && r.ok) return c.put(u, r); }).catch(function () {});
    });
    return Promise.all(own.concat(libs));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;                 // saves and other server calls always go to the network
  var url = new URL(req.url);

  if (CDN.indexOf(req.url) > -1) {                  // the two PDF libraries
    e.respondWith(caches.match(req.url).then(function (hit) { return hit || fetch(req); }));
    return;
  }
  if (url.origin !== self.location.origin) return;  // anything else from other sites: leave to the browser

  var key = url.origin + url.pathname;              // ignore ?query so index.html?x still finds index.html
  e.respondWith(caches.match(key).then(function (hit) {
    var refresh = fetch(url.href, { cache: 'no-cache', credentials: 'same-origin' }).then(function (r) {
      if (r && r.ok && r.type === 'basic') {
        clean(r.clone()).then(function (copy) { return caches.open(VERSION).then(function (c) { return c.put(key, copy); }); });
      }
      return r;
    }).catch(function () { return null; });
    if (hit) { e.waitUntil(refresh); return clean(hit); }
    return refresh.then(function (r) {
      if (r) return clean(r);
      return req.mode === 'navigate' ? caches.match('index.html').then(clean) : Response.error();
    });
  }));
});
