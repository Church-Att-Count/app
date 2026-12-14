/*
 * gs-shim.js
 * Lets the existing pages keep calling google.script.run.xxx() even though they are now
 * hosted outside Apps Script. Each call becomes one POST to the Apps Script web app (doPost).
 * Also: remembers the last good getSetup / getSupervisorData so the pages can open with no signal,
 * shows a small offline bar, and registers the service worker (sw.js).
 */
(function () {
  'use strict';

  var API = window.ATT_API_URL || '';
  var TIMEOUT = 40000;                       // ms; a save that times out is re-sent safely by the app's own queue
  var CACHED = { getSetup: 1, getSupervisorData: 1, getCountedClusters: 1, getDeskData: 1 };
  var MAX_SUP_CACHE = 6;                     // newest supervisor snapshots kept on the device
  var state = { failed: false, cachedAt: 0 };
  var isDesk = /desk/i.test(location.pathname);
  var isSup = /supervisor|leadership/i.test(location.pathname);

  // ---------- small helpers ----------
  function hash(s) {
    var h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36);
  }
  function localDay() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function netErr(msg) { var e = new Error(msg); e.net = true; return e; }
  function cacheKey(fn, args) { return 'gscache|' + fn + '|' + hash(JSON.stringify(args)); }

  // ---------- offline bar (sits at the top of the page, in the normal flow) ----------
  var bar = null;
  function ensureBar() {
    if (bar || !document.body) return bar;
    bar = document.createElement('div');
    bar.style.cssText = 'display:none;background:#b45309;color:#fff;font:bold 13px Arial,sans-serif;' +
      'text-align:center;padding:5px 8px;line-height:1.3';
    document.body.insertBefore(bar, document.body.firstChild);
    return bar;
  }
  function refreshBar() {
    var b = ensureBar();
    if (!b) return;
    var offline = state.failed || navigator.onLine === false;
    if (!offline) { b.style.display = 'none'; return; }
    var t;
    if (isDesk) {
      t = 'No signal. You can carry on typing: what you type stays on this phone.';
    } else if (isSup) {
      t = state.cachedAt
        ? 'OFFLINE: showing the figures saved at ' + new Date(state.cachedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) +
          '. New counts, messages and locks need a signal.'
        : 'No signal. The dashboard will update when the signal returns.';
    } else {
      t = 'No signal. Keep counting: your numbers are kept on this phone. Please keep the app open so they can send by themselves when the signal returns.';
    }
    b.textContent = t;
    b.style.display = 'block';
  }

  // ---------- snapshots of the last good answers ----------
  function store(fn, args, result) {
    var key = cacheKey(fn, args), rec = JSON.stringify({ r: result, at: Date.now() });
    function put() {
      localStorage.setItem(key, rec);
      var idx = [];
      try { idx = JSON.parse(localStorage.getItem('gscache_idx') || '[]'); } catch (e) { idx = []; }
      idx = idx.filter(function (x) { return x !== key; });
      idx.push(key);
      var group = idx.filter(function (k) { return k.indexOf('gscache|' + fn + '|') === 0; });
      while (group.length > (fn === 'getSetup' ? 2 : MAX_SUP_CACHE)) {
        var old = group.shift();
        try { localStorage.removeItem(old); } catch (e) {}
        idx = idx.filter(function (x) { return x !== old; });
      }
      localStorage.setItem('gscache_idx', JSON.stringify(idx));
    }
    try { put(); } catch (e) {
      // storage full: drop every snapshot and try once more
      try {
        (JSON.parse(localStorage.getItem('gscache_idx') || '[]')).forEach(function (k) { localStorage.removeItem(k); });
        localStorage.removeItem('gscache_idx');
        put();
      } catch (e2) {}
    }
  }
  function load(fn, args) {
    try {
      var s = localStorage.getItem(cacheKey(fn, args));
      return s ? JSON.parse(s) : null;
    } catch (e) { return null; }
  }

  // ---------- one call to the server ----------
  function call(fn, args) {
    if (!API || API.indexOf('/exec') < 0) {
      return Promise.reject(new Error('The app link is not set. Open config.js and paste the Web App link (it ends with /exec).'));
    }
    var ctl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, TIMEOUT);
    return fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },   // plain text: avoids a CORS pre-flight that Apps Script cannot answer
      body: JSON.stringify({ fn: fn, args: args }),
      credentials: 'omit',
      redirect: 'follow',
      signal: ctl ? ctl.signal : undefined
    }).then(function (r) {
      return r.text();
    }, function () {
      throw netErr('No signal, or the server could not be reached.');
    }).then(function (txt) {
      clearTimeout(timer);
      var j;
      try { j = JSON.parse(txt); } catch (e) { throw netErr('The server did not answer properly. Check your signal and try again.'); }
      if (!j || j.ok !== true) throw new Error((j && j.error) || 'Server error.');
      return j.result;
    }, function (e) {
      clearTimeout(timer);
      throw (e && e.net) ? e : netErr('No signal, or the server could not be reached.');
    });
  }

  function invoke(fn, args, ok, fail) {
    // Saved rows cannot be loaded with no signal: carry on with an empty grid instead of a warning on every cluster.
    if (fn === 'getClusterRows' && navigator.onLine === false) {
      state.failed = true; refreshBar();
      setTimeout(function () { if (ok) ok({ rows: {} }); }, 0);
      return;
    }
    call(fn, args).then(function (r) {
      state.failed = false; state.cachedAt = 0; refreshBar();
      if (CACHED[fn] && r && typeof r === 'object' && r.ok !== false) store(fn, args, r);
      if (ok) ok(r);
    }, function (e) {
      if (e && e.net) {
        state.failed = true;
        var c = CACHED[fn] ? load(fn, args) : null;
        if (c && c.r && typeof c.r === 'object') {
          var r = c.r;
          if (fn === 'getSetup') r.today = localDay();      // never show a stale date
          r.cachedAt = c.at;
          state.cachedAt = (fn === 'getSupervisorData') ? c.at : state.cachedAt;
          refreshBar();
          if (ok) ok(r);
          return;
        }
      }
      refreshBar();
      if (fail) fail(e); else if (window.console) console.error(e);
    });
  }

  // ---------- google.script.run look-alike ----------
  function runner(ok, fail) {
    return new Proxy({}, {
      get: function (_, fn) {
        if (typeof fn !== 'string' || fn === 'then') return undefined;
        if (fn === 'withSuccessHandler') return function (f) { return runner(f, fail); };
        if (fn === 'withFailureHandler') return function (f) { return runner(ok, f); };
        if (fn === 'withUserObject') return function () { return runner(ok, fail); };
        return function () { invoke(fn, Array.prototype.slice.call(arguments), ok, fail); };
      }
    });
  }
  window.google = window.google || {};
  window.google.script = { run: runner(null, null) };

  // ---------- page life ----------
  document.addEventListener('DOMContentLoaded', refreshBar);
  window.addEventListener('offline', function () { state.failed = true; refreshBar(); });
  window.addEventListener('online', function () { state.failed = false; refreshBar(); });

  // ---------- version tag, help links and the first-time tour ----------
  window.ATT_VERSION = '20';
  var isLead = /leadership/i.test(location.pathname);
  var kind = isDesk ? 'desk' : isLead ? 'leadership' : isSup ? 'supervisor' : (/(check|poster|guide)/i.test(location.pathname) ? '' : 'counter');
  var TOURS = {
    counter: [
      ['Welcome', 'This app counts people in the service. You can keep counting with no signal: your numbers stay on the phone and send by themselves later.'],
      ['Start', 'Type your name and phone number, choose the programme, service and your team, then tap Start counting.'],
      ['Count', 'Type the number of men, women and children in each row. Use the "Same as the row above" button to copy a row. Tap Submit when you finish.'],
      ['No signal?', 'A bar at the top tells you when numbers are waiting. Keep the app open and they send by themselves. "Share my numbers" lets you send them to your supervisor as a message.']
    ],
    supervisor: [
      ['Welcome', 'This is the supervisor dashboard. Sign in with your PIN. Sign in once with a signal so the dashboard can open later with no signal.'],
      ['Find things fast', 'Use the "Jump to a section" bar at the top, and the arrow at the bottom right takes you back to the top. Tap a card title to fold or open it.'],
      ['Pick clusters', 'The "Pick clusters" card lets you tick one, a few or many clusters, then move, copy, lock or unlock them. You see a preview first, and the Change log can undo it.'],
      ['Reports', 'Print or share the report as a PDF, send it to chosen people by email and WhatsApp, or put the big screen up in the hall.']
    ],
    leadership: [
      ['Welcome', 'This is Leadership View. Sign in with the PIN the supervisor gave you.'],
      ['What you can do', 'You can watch the live totals. Depending on your PIN you can also print the report, or lock and unlock sessions and clusters.'],
      ['Big screen', 'Use "Big screen" to show the live total full screen, and "Hall map" to see every cluster as a coloured tile.']
    ],
    desk: [
      ['Welcome', 'This is the Surveillance desk. Sign in with your own desk code. It stays closed until the supervisor opens it.'],
      ['Type, do not count', 'Type the numbers you observe into the boxes. They stay on this phone and you can print or save the sheet. You never see the counters\' numbers.']
    ]
  };
  function tourDone() { try { return localStorage.getItem('att_tour_' + kind) === '1'; } catch (e) { return true; } }
  function showTour(force) {
    var steps = TOURS[kind]; if (!steps || !document.body) return;
    if (!force && tourDone()) return;
    var i = 0, back = document.createElement('div');
    back.style.cssText = 'position:fixed;left:0;right:0;top:0;bottom:0;background:rgba(0,0,0,.55);z-index:5000;display:flex;align-items:center;justify-content:center;padding:16px;font-family:Arial,sans-serif';
    var box = document.createElement('div');
    box.style.cssText = 'background:#fff;border-radius:14px;padding:18px;max-width:400px;width:100%;box-shadow:0 8px 30px rgba(0,0,0,.3);color:#111';
    back.appendChild(box); document.body.appendChild(back);
    function done() { try { localStorage.setItem('att_tour_' + kind, '1'); } catch (e) {} back.remove(); }
    function draw() {
      var st = steps[i];
      box.innerHTML = '<div style="font-size:12px;color:#777">Step ' + (i + 1) + ' of ' + steps.length + '</div><div style="font-weight:bold;font-size:20px;margin:4px 0 8px"></div><div style="font-size:16px;line-height:1.4"></div>' +
        '<div style="display:flex;gap:8px;margin-top:16px"><button id="tSkip" style="flex:1;padding:12px;border:0;border-radius:10px;background:#e5e7eb;font-size:16px">Skip</button><button id="tNext" style="flex:1;padding:12px;border:0;border-radius:10px;background:#1a73e8;color:#fff;font-weight:bold;font-size:16px"></button></div>';
      box.children[1].textContent = st[0]; box.children[2].textContent = st[1];
      document.getElementById('tNext').textContent = i === steps.length - 1 ? 'Got it' : 'Next';
      document.getElementById('tSkip').onclick = done;
      document.getElementById('tNext').onclick = function () { if (i >= steps.length - 1) done(); else { i++; draw(); } };
    }
    draw();
  }
  window.attTour = function () { showTour(true); };
  document.addEventListener('DOMContentLoaded', function () {
    if (!document.body || document.getElementById('verTag')) return;
    var v = document.createElement('div');
    v.id = 'verTag';
    v.style.cssText = 'text-align:center;font:12px sans-serif;color:#888;padding:14px 0 86px';
    v.appendChild(document.createTextNode('App version ' + window.ATT_VERSION));
    function link(t, fn) {
      v.appendChild(document.createTextNode(' · '));
      var a = document.createElement('a'); a.href = '#'; a.textContent = t; a.style.color = '#1a73e8';
      a.onclick = function (e) { e.preventDefault(); fn(); }; v.appendChild(a);
    }
    if (kind) {
      link('Check my phone', function () { location.href = 'check.html'; });
      link('Help', function () { location.href = 'guide.html'; });
      if (TOURS[kind]) link('Show tour', function () { showTour(true); });
    }
    document.body.appendChild(v);
  });
  window.addEventListener('load', function () { setTimeout(function () { showTour(false); }, 1200); });
  function showUpdateBar() {
    if (document.getElementById('updBar')) return;
    var u = document.createElement('div');
    u.id = 'updBar';
    u.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:4000;background:#137333;color:#fff;font:15px sans-serif;padding:12px 14px;display:flex;gap:10px;align-items:center;justify-content:space-between;box-shadow:0 -2px 10px rgba(0,0,0,.3)';
    var t = document.createElement('span');
    t.textContent = 'A newer version of the app is ready. Tap Refresh when you are not in the middle of counting or typing.';
    var b = document.createElement('button');
    b.textContent = 'Refresh';
    b.style.cssText = 'flex:0 0 auto;padding:10px 16px;border:0;border-radius:8px;background:#fff;color:#137333;font-weight:bold;font-size:15px';
    b.onclick = function () { location.reload(); };
    u.appendChild(t); u.appendChild(b);
    document.body.appendChild(u);
  }
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    var hadWorker = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', function () { if (hadWorker) showUpdateBar(); });
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
      // ask the browser not to clear the saved drafts and waiting submissions when space is low
      try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
    });
  }
})();
