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


  // ---------- look: dark mode and text size (saved on this phone only) ----------
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var st = document.createElement('style');
  st.textContent = 'html[data-att-theme="dark"]{filter:invert(1) hue-rotate(180deg);background:#111}' +
    'html[data-att-theme="dark"] canvas,html[data-att-theme="dark"] img,html[data-att-theme="dark"] video{filter:invert(1) hue-rotate(180deg)}' +
    'html[data-att-size="1"] body{zoom:1.12}html[data-att-size="2"] body{zoom:1.28}' +
    '@media print{html[data-att-theme="dark"]{filter:none}html[data-att-size="1"] body,html[data-att-size="2"] body{zoom:1}}';
  document.head.appendChild(st);
  function applyLook() {
    var t = lsGet('att_theme', 'auto'), dark = t === 'dark' || (t === 'auto' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.setAttribute('data-att-theme', dark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-att-size', lsGet('att_size', '0'));
  }
  applyLook();
  window.attLook = applyLook;

  // ---------- version tag, help links and the first-time tour ----------
  window.ATT_VERSION = '40';
  var isLead = /leadership/i.test(location.pathname);
  var kind = isDesk ? 'desk' : isLead ? 'leadership' : isSup ? 'supervisor' : (/(check|poster|guide|practice|demo|trainer)/i.test(location.pathname) ? '' : 'counter');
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
        '<div style="display:flex;gap:8px;margin-top:16px"><button id="tSkip" style="flex:1;padding:12px;border:0;border-radius:10px;background:#e5e7eb;font-size:16px">Skip</button><button id="tNext" style="flex:1;padding:12px;border:0;border-radius:10px;background:#d91a21;color:#fff;font-weight:bold;font-size:16px"></button></div>';
      box.children[1].textContent = st[0]; box.children[2].textContent = st[1];
      document.getElementById('tNext').textContent = i === steps.length - 1 ? 'Got it' : 'Next';
      document.getElementById('tSkip').onclick = done;
      document.getElementById('tNext').onclick = function () { if (i >= steps.length - 1) done(); else { i++; draw(); } };
    }
    draw();
  }

  // ---------- Report a problem: sent to the supervisor's Sheet; kept on the phone and sent later if there is no signal ----------
  function diag() {
    var q = 0; try { q = (JSON.parse(localStorage.getItem('att_queue1') || '[]') || []).length; } catch (e) {}
    return 'online=' + navigator.onLine + '; waiting=' + q + '; screen=' + screen.width + 'x' + screen.height + '; ' + navigator.userAgent.slice(0, 160);
  }
  function sendReports() {
    var list; try { list = JSON.parse(localStorage.getItem('att_reports') || '[]'); } catch (e) { list = []; }
    if (!list.length || !navigator.onLine || window._rpBusy) return;
    var item = list[0]; window._rpBusy = true;
    window.google.script.run.withSuccessHandler(function (r) {
      window._rpBusy = false;
      if (r && r.ok) { var cur; try { cur = JSON.parse(localStorage.getItem('att_reports') || '[]'); } catch (e) { cur = []; } cur.shift(); lsSet('att_reports', JSON.stringify(cur)); if (cur.length) sendReports(); }
    }).withFailureHandler(function () { window._rpBusy = false; }).reportProblem(item);
  }
  window.addEventListener('online', function () { setTimeout(sendReports, 1500); });
  window.addEventListener('load', function () { setTimeout(sendReports, 4000); });
  function reportBox() {
    var back = document.createElement('div');
    back.style.cssText = 'position:fixed;left:0;right:0;top:0;bottom:0;background:rgba(0,0,0,.55);z-index:6000;display:flex;align-items:center;justify-content:center;padding:16px;font-family:Arial,sans-serif';
    var box = document.createElement('div');
    box.style.cssText = 'background:#fff;border-radius:14px;padding:18px;max-width:420px;width:100%;color:#111';
    box.innerHTML = '<div style="font-weight:bold;font-size:20px;margin-bottom:8px">Report a problem</div>' +
      '<div style="font-size:14px;color:#555;margin-bottom:8px">Tell us what went wrong. Your report goes to the supervisor. It never includes your counts or any PIN.</div>' +
      '<input id="rpName" placeholder="Your name (optional)" style="width:100%;box-sizing:border-box;padding:12px;font-size:16px;border:1px solid #ccc;border-radius:8px;margin-bottom:8px">' +
      '<textarea id="rpMsg" rows="4" placeholder="What happened?" style="width:100%;box-sizing:border-box;padding:12px;font-size:16px;border:1px solid #ccc;border-radius:8px"></textarea>' +
      '<div id="rpNote" style="font-size:14px;margin-top:6px;min-height:18px"></div>' +
      '<div style="display:flex;gap:8px;margin-top:10px"><button id="rpCancel" style="flex:1;padding:12px;border:0;border-radius:10px;background:#e5e7eb;font-size:16px">Cancel</button><button id="rpSend" style="flex:1;padding:12px;border:0;border-radius:10px;background:#d91a21;color:#fff;font-weight:bold;font-size:16px">Send</button></div>';
    back.appendChild(box); document.body.appendChild(back);
    try { box.querySelector('#rpName').value = localStorage.getItem('att_name') || ''; } catch (e) {}
    box.querySelector('#rpCancel').onclick = function () { back.remove(); };
    box.querySelector('#rpSend').onclick = function () {
      var m = box.querySelector('#rpMsg').value.trim();
      if (!m) { box.querySelector('#rpNote').textContent = 'Please write what happened.'; return; }
      var item = { name: box.querySelector('#rpName').value.trim(), page: kind || 'page', version: window.ATT_VERSION, message: m, diag: diag() };
      var list; try { list = JSON.parse(localStorage.getItem('att_reports') || '[]'); } catch (e) { list = []; }
      list.push(item); lsSet('att_reports', JSON.stringify(list.slice(-10)));
      box.querySelector('#rpNote').textContent = navigator.onLine ? 'Thank you. Sending...' : 'Saved. It will be sent when you have a signal.';
      sendReports();
      setTimeout(function () { back.remove(); }, 1400);
    };
  }
  window.attReport = reportBox;
  window.attTour = function () { showTour(true); };
  document.addEventListener('DOMContentLoaded', function () {
    if (!document.body || document.getElementById('verTag')) return;
    var v = document.createElement('div');
    v.id = 'verTag';
    v.style.cssText = 'text-align:center;font:12px sans-serif;color:#888;padding:14px 0 86px';
    var ad = document.createElement('div'); ad.style.cssText = 'margin-bottom:6px;color:#666'; ad.textContent = 'Winners Chapel, Owerri · #1 Winners Ring Road, behind Owerri Hotel Plaza/NDDC Office, off Port Harcourt Road, Owerri, Imo State'; v.appendChild(ad);
    v.appendChild(document.createTextNode('App version ' + window.ATT_VERSION));
    function link(t, fn) {
      v.appendChild(document.createTextNode(' · '));
      var a = document.createElement('a'); a.href = '#'; a.textContent = t; a.style.color = '#d91a21';
      a.onclick = function (e) { e.preventDefault(); fn(); }; v.appendChild(a);
    }
    if (kind) {
      link('Check my phone', function () { location.href = 'check.html'; });
      link('Help', function () { location.href = 'guide.html'; });
      if (TOURS[kind]) link('Show tour', function () { showTour(true); });
      if (kind === 'counter') link('Practice', function () { location.href = 'practice.html'; });
      if (kind === 'counter' || kind === 'supervisor' || kind === 'leadership') link('Live demo', function () { location.href = 'demo.html'; });
      link('Report a problem', reportBox);
    }
    if (kind || /(check|guide|practice|demo|trainer)/i.test(location.pathname)) {
      var tl = ['auto', 'light', 'dark'], tn = { auto: 'Look: auto', light: 'Look: light', dark: 'Look: dark' };
      var sz = ['0', '1', '2'], sn = { '0': 'Text: normal', '1': 'Text: large', '2': 'Text: largest' };
      var a1 = document.createElement('a'); a1.id = 'lkTheme'; a1.href = '#'; a1.style.color = '#d91a21';
      a1.textContent = tn[lsGet('att_theme', 'auto')] || tn.auto;
      a1.onclick = function (e) { e.preventDefault(); var c = lsGet('att_theme', 'auto'); var n = tl[(tl.indexOf(c) + 1) % 3]; lsSet('att_theme', n); a1.textContent = tn[n]; applyLook(); };
      var a2 = document.createElement('a'); a2.id = 'lkSize'; a2.href = '#'; a2.style.color = '#d91a21';
      a2.textContent = sn[lsGet('att_size', '0')] || sn['0'];
      a2.onclick = function (e) { e.preventDefault(); var c = lsGet('att_size', '0'); var n = sz[(sz.indexOf(c) + 1) % 3]; lsSet('att_size', n); a2.textContent = sn[n]; applyLook(); };
      var br = document.createElement('div'); br.style.marginTop = '6px';
      br.appendChild(a1); br.appendChild(document.createTextNode(' · ')); br.appendChild(a2); v.appendChild(br);
    }
    document.body.appendChild(v);
  });

  // ---------- church brand bar (logo, name, dark mode and text size buttons) ----------
  document.addEventListener('DOMContentLoaded', function () {
    if (!document.body || document.getElementById('brandBar') || /poster/i.test(location.pathname)) return;
    var cs = document.createElement('style');
    cs.textContent = '#brandBar{display:flex;align-items:center;gap:10px;background:#fff;color:#111;border-bottom:3px solid #d91a21;padding:8px 12px;font-family:Arial,Helvetica,sans-serif;position:relative;z-index:5}' +
      '#brandBar img{width:44px;height:44px;flex:0 0 auto}#brandBar .bn{flex:1 1 auto;min-width:0;line-height:1.2}#brandBar .bbpg{margin:0 !important}#brandBar img{max-width:44px}#brandBar .bn b{display:block;font-size:16px;letter-spacing:.2px}' +
      '#brandBar .bn span{display:block;font-size:12px;color:#555;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '#brandBar button{width:auto !important;margin:0 !important;flex:0 0 auto;border:1px solid #d1d5db;background:#f3f4f6;color:#111;border-radius:8px;padding:8px 10px;font-size:14px;font-weight:bold;min-width:44px}' +
      '#brandBar .bbpg{font-size:12px;color:#d91a21;font-weight:bold;white-space:nowrap}' +
      '@media print{#brandBar{display:none}}';
    document.head.appendChild(cs);
    if (kind === 'counter' || kind === 'supervisor' || kind === 'leadership') { var vs = document.createElement('script'); vs.src = 'voice.js'; document.body.appendChild(vs); }
    var labels = { counter: 'Counter', supervisor: 'Supervisor', leadership: 'Leadership', desk: 'Desk' };
    var pg = labels[kind] || (/demo/i.test(location.pathname) ? 'Live demo' : /trainer/i.test(location.pathname) ? 'Practice in hall' : /practice/i.test(location.pathname) ? 'Practice' : /guide/i.test(location.pathname) ? 'Guide' : /check/i.test(location.pathname) ? 'Check phone' : '');
    var b = document.createElement('div'); b.id = 'brandBar';
    b.innerHTML = '<img src="logo.png" alt="" width="44" height="44"><div class="bn"><b>Winners Chapel, Owerri</b><span>Imo State</span></div>' + (pg ? '<div class="bbpg">' + pg + '</div>' : '') +
      '<button id="bbDark" aria-label="Dark mode" title="Dark mode"></button><button id="bbSize" aria-label="Text size" title="Text size">A</button>';
    document.body.insertBefore(b, document.body.firstChild);
    var tl = ['auto', 'light', 'dark'], sz = ['0', '1', '2'];
    function paint() {
      var t = lsGet('att_theme', 'auto'), z = lsGet('att_size', '0');
      document.getElementById('bbDark').textContent = t === 'dark' ? 'Light' : 'Dark';
      var bs = document.getElementById('bbSize'); bs.textContent = z === '0' ? 'A' : z === '1' ? 'A+' : 'A++';
      var l1 = document.getElementById('lkTheme'), l2 = document.getElementById('lkSize');
      if (l1) l1.textContent = { auto: 'Look: auto', light: 'Look: light', dark: 'Look: dark' }[t];
      if (l2) l2.textContent = { '0': 'Text: normal', '1': 'Text: large', '2': 'Text: largest' }[z];
    }
    document.getElementById('bbDark').onclick = function () { var d = document.documentElement.getAttribute('data-att-theme') === 'dark'; lsSet('att_theme', d ? 'light' : 'dark'); applyLook(); paint(); };
    document.getElementById('bbSize').onclick = function () { var c = lsGet('att_size', '0'); lsSet('att_size', sz[(sz.indexOf(c) + 1) % 3]); applyLook(); paint(); };
    paint(); setTimeout(paint, 50);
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
