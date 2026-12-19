/* Voice option for the counter screen: speaks results aloud and understands spoken commands.
   Off by default. Speaking uses the phone's own voice (works offline). Listening needs internet on most phones. */
(function () {
  'use strict';
  if (window._voiceLoaded) return; window._voiceLoaded = true;
  var SS = window.speechSynthesis, SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  function lg(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function ls(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var S = { out: lg('att_vo', '0') === '1', cmd: lg('att_vc', '0') === '1', keep: lg('att_vk', '0') === '1', vol: parseFloat(lg('att_vvol', '1')) || 1 };
  var SUP = !!document.getElementById('main') && /supervisor|leadership/i.test(location.pathname);
  var speaking = false, lastSpoken = '', lastAt = 0, rec = null, listening = false, vcRow = 0, $ = function (i) { return document.getElementById(i); };

  // ---------- speaking ----------
  function say(t, force) {
    t = String(t || '').replace(/\s+/g, ' ').trim();
    if (!t || !SS || (!S.out && !force)) return;
    if (t === lastSpoken && Date.now() - lastAt < 2500) return;
    lastSpoken = t; lastAt = Date.now();
    try {
      SS.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = 'en-NG'; u.rate = 0.95; u.volume = S.vol;
      u.onstart = function () { speaking = true; }; u.onend = u.onerror = function () { setTimeout(function () { speaking = false; }, 350); };
      SS.speak(u);
    } catch (e) {}
    status(t);
  }
  function status(t) { var e = $('vStatus'); if (e) e.textContent = t; }

  // ---------- number words and matching ----------
  var U = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19 };
  var T = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
  function isNum(w) { return U[w] !== undefined || T[w] !== undefined || w === 'hundred'; }
  function w2n(s) {
    var t = s.split(' '), o = [], i = 0;
    while (i < t.length) {
      if (isNum(t[i])) {
        var cur = 0, j = i;
        while (j < t.length && (isNum(t[j]) || (t[j] === 'and' && j > i && j + 1 < t.length && isNum(t[j + 1])))) {
          var x = t[j];
          if (x === 'and') { j++; continue; }
          if (x === 'hundred') cur = (cur || 1) * 100; else if (U[x] !== undefined) cur += U[x]; else cur += T[x];
          j++;
        }
        o.push(String(cur)); i = j;
      } else { o.push(t[i]); i++; }
    }
    return o.join(' ');
  }
  function clean(s) { return w2n(String(s).toLowerCase().replace(/[.,!?;:]/g, ' ').replace(/\s+/g, ' ').trim()); }
  function norm(s) { return String(s).toLowerCase().replace(/[^a-z0-9]/g, ''); }
  function findCluster(q) {
    var n = norm(q); if (!n) return null; var all = window.clusterAll || [], hit = null, part = [];
    all.forEach(function (c) { var a = norm(c.value), b = norm(c.label); if (a === n || b === n) hit = c; else if (a.indexOf(n) === 0 || b.indexOf(n) === 0) part.push(c); });
    return hit || (part.length === 1 ? part[0] : null);
  }

  // ---------- the counting grid ----------
  var KW = { men: 0, man: 0, male: 0, males: 0, women: 1, woman: 1, female: 1, females: 1, children: 2, child: 2, kids: 2, kid: 2, teens: 2, teen: 2 };
  function gridOn() { var c = $('count'); return c && !c.classList.contains('hidden') && window.rowsN && $('g1_0'); }
  function cell(r, f) { return $('g' + r + '_' + f); }
  function rowFilled(r) { return [0, 1, 2].every(function (f) { var e = cell(r, f); return e && String(e.value).trim() !== ''; }); }
  function rowBlank(r) { return [0, 1, 2].every(function (f) { var e = cell(r, f); return e && String(e.value).trim() === ''; }); }
  function firstBlank() { for (var r = 1; r <= window.rowsN; r++) if (rowBlank(r)) return r; return window.rowsN; }
  function setCell(r, f, v) { var e = cell(r, f); if (!e || e.disabled) return false; e.value = String(v); e.dispatchEvent(new Event('input', { bubbles: true })); return true; }
  function rowText(r) { var v = [0, 1, 2].map(function (f) { return String(cell(r, f).value).trim(); }); var tot = v.reduce(function (a, b) { return a + (parseInt(b, 10) || 0); }, 0);
    return (window.current && window.current.type === 'Seated' ? 'Row ' + r + ': ' : 'Count: ') + 'men ' + (v[0] || 'none yet') + ', women ' + (v[1] || 'none yet') + ', children ' + (v[2] || 'none yet') + (rowFilled(r) ? '. Total ' + tot + '.' : '.'); }
  function parseEntry(s) {
    var rowSpec = null, m = s.match(/\brow (\d+)\b/); if (m) { rowSpec = parseInt(m[1], 10); s = s.replace(m[0], ' '); }
    var vals = {}, re1 = /\b(men|man|male|males|women|woman|female|females|children|child|kids|kid|teens|teen)\b\D{0,12}?(\d+)/g, re2 = /(\d+)\s*(men|man|male|males|women|woman|female|females|children|child|kids|kid|teens|teen)\b/g;
    var fk = s.search(/\b(men|man|male|males|women|woman|female|females|children|child|kids|kid|teens|teen)\b/), fd = s.search(/\d/), k;
    if (fk < 0 || fd < 0) return { row: rowSpec, vals: vals };
    if (fk < fd) { while ((k = re1.exec(s))) vals[KW[k[1]]] = parseInt(k[2], 10); } else { while ((k = re2.exec(s))) vals[KW[k[2]]] = parseInt(k[1], 10); }
    return { row: rowSpec, vals: vals };
  }
  function enter(e) {
    var r = e.row;
    if (!r) { r = vcRow || firstBlank(); if (rowFilled(r) && r < window.rowsN) r = Math.min(window.rowsN, firstBlankFrom(r)); }
    if (r < 1 || r > window.rowsN) { say('There is no row ' + r + ' in this cluster.'); return; }
    var done = false; Object.keys(e.vals).forEach(function (f) { done = setCell(r, +f, e.vals[f]) || done; });
    vcRow = r; if (!done) { say('That row is locked.'); return; }
    say(rowText(r));
  }
  function firstBlankFrom(r) { for (var x = r + 1; x <= window.rowsN; x++) if (rowBlank(x)) return x; return r; }

  // ---------- commands ----------
  function click(id) { var e = $(id); if (e && !e.disabled && !e.classList.contains('hidden')) { e.click(); return true; } return false; }
  function popupOpen() { var p = $('popup'); return p && !p.classList.contains('hidden'); }
  function totalsText() { var g = function (i) { return ($(i) || {}).textContent || '0'; }; return 'Men ' + g('tMale') + ', women ' + g('tFemale') + ', children ' + g('tChildren') + '. Grand total ' + g('clusterTotal') + '.'; }
  var HELP = ['Say "men 12 women 20 children 3" to fill a row.', 'Say "row 4 men 9" to fill a chosen row.', 'Say "next row" or "read row".', 'Say "clear row 4".', 'Say "total" to hear the totals.', 'Say "submit", then "confirm" or "go back".', 'Say "next cluster" or "change cluster".', 'Say "select honour 2" or "count honour 2".', 'Say "start counting".'];
  function handle(raw) {
    var s = clean(raw); if (!s) return false; var m;
    if (SUP) return handleSup(s, raw);
    if (S.keep) { if (s.indexOf('winners') !== 0) return false; s = s.replace(/^winners\s*/, ''); }
    if (/^(help|what can i say|commands)/.test(s)) { say(HELP.join(' '), true); showHelp(true); return true; }
    if (/^(stop listening|turn off voice|voice off)/.test(s)) { setCmd(false); say('Voice commands off.', true); return true; }
    if (popupOpen()) {
      if (/^(confirm|yes|ok|okay|submit it|go ahead)/.test(s)) { click('popupOk'); say('Confirmed.'); return true; }
      if (/^(go back|cancel|no|back|stop)/.test(s)) { if (!click('popupCancel')) closeP(); say('Gone back.'); return true; }
      if (/^(read|repeat)/.test(s)) { say(($('popupTitle') || {}).textContent + '. ' + ($('popupText') || {}).textContent, true); return true; }
    }
    if ((m = s.match(/^(select|choose|open|count|go to) (.+)$/)) && !gridOn()) {
      var c = findCluster(m[2].replace(/^cluster /, '')); if (!c) { say('I could not find ' + m[2] + '.', true); return true; }
      if ($('clSearch')) { $('clSearch').value = ''; } if (window.renderClusterOptions) window.renderClusterOptions();
      var sel = $('cluster'); sel.value = c.value; if (sel.value !== c.value) { say(c.value + ' is not available. It may be locked or already final.', true); return true; }
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      if (m[1] === 'select' || m[1] === 'choose') say(c.value + ' selected. Say start counting.'); else { say('Opening ' + c.value + '.'); if (window.startFromSetup) window.startFromSetup(); }
      return true;
    }
    if (/^(start counting|start|begin)$/.test(s) && !gridOn()) { if (window.startFromSetup) window.startFromSetup(); return true; }
    if (gridOn()) {
      if (/^(total|totals|read total|read totals|what is the total)/.test(s)) { say(totalsText(), true); return true; }
      if ((m = s.match(/^(clear|delete|erase) row( (\d+))?$/))) { var cr = m[3] ? +m[3] : (vcRow || firstBlank()); [0, 1, 2].forEach(function (f) { setCell(cr, f, ''); }); say('Row ' + cr + ' cleared.'); return true; }
      if (/^next row/.test(s)) { vcRow = Math.min(window.rowsN, (vcRow || firstBlank()) + 1); say('Row ' + vcRow + '.'); return true; }
      if (/^(previous|last|back) row/.test(s)) { vcRow = Math.max(1, (vcRow || 2) - 1); say('Row ' + vcRow + '. ' + rowText(vcRow)); return true; }
      if ((m = s.match(/^(read|repeat) row( (\d+))?$/)) || /^(read|repeat)$/.test(s)) { var rr = (m && m[3]) ? +m[3] : (vcRow || firstBlank()); say(rowText(rr), true); return true; }
      if (/^row \d+$/.test(s)) { vcRow = parseInt(s.slice(4), 10); say('Row ' + vcRow + '.'); return true; }
      if (/^(submit|send|save)( cluster| counts?)?$/.test(s)) { if (click('submitBtn')) say('Please check the review, then say confirm or go back.'); else say('Submit is not available now.'); return true; }
      var e = parseEntry(s); if (Object.keys(e.vals).length) { enter(e); return true; }
    }
    if (/^(next cluster|next)/.test(s)) { if (click('nextBtn')) { say('Going to the next cluster.'); } else say('There is no next cluster button now.'); return true; }
    if (/^(previous cluster|previous)/.test(s)) { if (click('prevBtn')) say('Going back.'); return true; }
    if (/^(change cluster|change programme|back to setup)/.test(s)) { if (window.backToSetup) { window.backToSetup(); say('Choose another cluster.'); } return true; }
    say('I did not understand "' + raw + '". Say help to hear what you can say.', true); return true;
  }
  function closeP() { if (window.closePopup) window.closePopup(); }


  // ---------- supervisor screen ----------
  function L() { return window.lastData; }
  function nameList(a, n) { n = n || 8; return a.slice(0, n).join(', ') + (a.length > n ? ' and ' + (a.length - n) + ' more' : ''); }
  function supFind(q) {
    var d = L(); if (!d) return -1; var n = norm(q), part = -1, cnt = 0;
    for (var i = 0; i < d.clusters.length; i++) { var c = norm(d.clusters[i].name); if (c === n) return i; if (c.indexOf(n) === 0) { part = i; cnt++; } }
    return cnt === 1 ? part : -1;
  }
  var pend = null, pendT = 0;
  function setPend(p) {
    pend = p; clearTimeout(pendT);
    var b = $('vConfirm'); if (!b) { b = document.createElement('div'); b.id = 'vConfirm'; b.style.cssText = 'position:fixed;left:10px;right:10px;top:12px;z-index:80;background:#fff7e0;color:#111;border:2px solid #f59e0b;border-radius:12px;padding:12px;font-size:16px;font-weight:bold;box-shadow:0 4px 14px rgba(0,0,0,.3);display:none'; document.body.appendChild(b); }
    if (p) { b.textContent = 'Voice ' + p.verb + ': say "confirm ' + p.verb + ' ' + p.name + '" within 10 seconds, or say "cancel".'; b.style.display = 'block'; pendT = setTimeout(function () { pend = null; b.style.display = 'none'; }, 10000); }
    else b.style.display = 'none';
  }
  function doLock(p) {
    var d = L(); if (!d) return; var i = supFind(p.name); if (i < 0) { say('That cluster is no longer there.'); return; }
    var c = d.clusters[i], items = [{ cluster: c.name, total: c.per[window.sessIdx()].total }];
    window.finalSend(items, p.on, function () { say(c.name + (p.on ? ' is now locked as final.' : ' is reopened for counters.')); });
  }
  function supStatus() { var d = L(); if (!d) return null; var cnt = 0, left = []; d.clusters.forEach(function (c) { if (c.status === 'Not started') left.push(c.name); else cnt++; }); return { counted: cnt, total: d.clusters.length, left: left }; }
  function lateNames() { try { return window.lateList().map(function (x) { return x.name; }); } catch (e) { return []; } }
  function unreadMsgs() { return (window.cmItems || []).filter(function (m) { return !m.done && !m.reply; }); }
  var SHELP = ['Say "lock honour 2" or "unlock honour 2". I will ask you to confirm.', 'Say "total" for the grand total, or "total in honour 2".', 'Say "progress" or "which clusters are left".', 'Say "who is late".', 'Say "read messages".', 'Say "team totals" or "who is counting".', 'Say "go to messages" or "go to honour 2" to jump there.', 'Say "search" and a word to search this screen.', 'Say "refresh".', 'Closing the day and sending reports are done by tapping, not by voice.'];
  function handleSup(s, raw) {
    var d = L(), m;
    if (/^(help|what can i say|commands)/.test(s)) { say(SHELP.join(' '), true); showHelp(true); return true; }
    if (/^(stop listening|turn off voice|voice off)/.test(s)) { setCmd(false); say('Voice commands off.', true); return true; }
    // two-step confirmation for locking or reopening one cluster
    if (pend) {
      var wasP = pend, okc = s.indexOf('confirm') === 0 && norm(s.replace(/^confirm\s*/, '')) === norm(wasP.verb + ' ' + wasP.name);
      setPend(null);
      if (okc) { doLock(wasP); return true; }
      if (/^(cancel|no|stop|go back|never mind)/.test(s)) { say('Cancelled.'); return true; }
    }
    if (/\b(close the day|send (the )?(final )?report|delete|erase)\b/.test(s) || /\b(lock|unlock)\b.*\b(session|programme|program|everything|all)\b/.test(s)) { say('For safety, closing the day, sending reports and locking a whole session are done by tapping, not by voice. I can lock or reopen one cluster at a time, with a confirmation.', true); return true; }
    if ((m = s.match(/^(lock|mark final|make final|finalise|finalize|unlock|reopen|re open) (?:cluster )?(.+)$/))) {
      var un = /^(unlock|reopen|re open)/.test(m[1]), who = supFind(m[2]);
      if (window.ROLE !== 'boss' && window.ROLE !== 'locks') { say('Your access is view only, so you cannot lock or reopen clusters.', true); return true; }
      if (!d) { say('The supervisor screen has not loaded yet.', true); return true; }
      if (who < 0) { say('I could not find ' + m[2] + '. Say the cluster name, for example lock honour two.', true); return true; }
      var cc = d.clusters[who], isF = !!(cc.final && cc.final.on);
      if (un && !isF) { say(cc.name + ' is not locked.', true); return true; }
      if (!un && isF) { say(cc.name + ' is already locked.', true); return true; }
      if (!un && cc.status === 'Not started') { say(cc.name + ' has not been counted yet, so it cannot be locked.', true); return true; }
      var verb = un ? 'unlock' : 'lock';
      setPend({ verb: verb, name: cc.name, on: !un });
      say('Say confirm ' + verb + ' ' + cc.name + ' within ten seconds, or say cancel.', true); return true;
    }
    if (/^(refresh|reload|update)/.test(s)) { if (window.load) window.load(); say('Refreshing.'); return true; }
    if ((m = s.match(/^search (.+)$/))) { if (window.srchOpen) { window.srchOpen(); var si = $('srchIn'); if (si) { si.value = m[1]; si.dispatchEvent(new Event('input', { bubbles: true })); } say('Searching for ' + m[1] + '.'); } return true; }
    if (!d) { say('The supervisor screen has not loaded yet.', true); return true; }
    if ((m = s.match(/^(go to|jump to|open|show|scroll to) (.+)$/))) {
      var q = norm(m[2].replace(/^(the|section|card)\s+/, '')), i = supFind(m[2]);
      var cards = []; try { cards = window.navCards(); } catch (e) {}
      var hit = null; cards.forEach(function (c) { if (!hit && norm(c.title).indexOf(q) > -1) hit = c; });
      if (hit && i < 0) { window.navGo(hit.id); say('Going to ' + hit.title + '.'); return true; }
      if (i > -1) { window.goCluster(i); say('Showing ' + d.clusters[i].name + '.'); return true; }
      say('I could not find ' + m[2] + '.', true); return true;
    }
    if (/\b(team totals?|by team|each team)\b/.test(s)) { say('Team totals. ' + window.TEAMS.map(function (t) { return t + ' ' + d.teamTotals[t]; }).join(', ') + '.', true); return true; }
    if (/\b(who is counting|counters on screen|live)\b/.test(s)) {
      var names = []; d.clusters.forEach(function (c) { window.TEAMS.forEach(function (t) { var lv = c.teams[t].live; if (lv && d.now - lv.seen <= 150000) names.push((lv.name || 'Someone') + ' on ' + c.name); }); });
      say(names.length ? names.length + ' counters on screen: ' + nameList(names) + '.' : 'No counter has a cluster open right now.', true); return true;
    }
    if (/\b(late|behind|slow)\b/.test(s)) { var ln = lateNames(); say(ln.length ? ln.length + ' clusters running late: ' + nameList(ln) + '.' : 'No cluster is running late.', true); return true; }
    if (/\b(messages?|inbox)\b/.test(s)) { var um = unreadMsgs(); say(um.length ? um.length + ' new messages. ' + um.slice(0, 3).map(function (x) { return x.name + ' says: ' + x.text; }).join('. ') : 'No new messages from counters.', true); return true; }
    if (/\b(left|remaining|not counted|not yet|outstanding|missing)\b/.test(s)) { var st = supStatus(); say(st.left.length ? st.left.length + ' clusters not yet counted: ' + nameList(st.left, 10) + '.' : 'Every cluster has been counted.', true); return true; }
    if (/\b(progress|how many clusters|clusters counted|status)\b/.test(s)) { var p = supStatus(); say(p.counted + ' of ' + p.total + ' clusters counted for ' + d.session + '.', true); return true; }
    if (/\b(total|how many people|attendance|headcount)\b/.test(s)) {
      var mm = s.match(/\b(?:in|for|of|at) (.+)$/);
      if (mm) { var k = supFind(mm[1]); if (k < 0) { say('I could not find ' + mm[1] + '.', true); return true; } var c = d.clusters[k]; say(c.name + ': ' + c.all.total + ' people. Men ' + c.all.male + ', women ' + c.all.female + ', children ' + c.all.children + '. Status ' + c.status + '.', true); return true; }
      var a = d.grand.all; say('Grand total for ' + d.programme + ', ' + d.session + ': ' + a.total + ' people. Men ' + a.male + ', women ' + a.female + ', children ' + a.children + '.', true); return true;
    }
    say('I did not understand "' + raw + '". Say help to hear what you can say.', true); return true;
  }
  var sp = { key: '', status: {}, late: {}, seen: {}, ready: false };
  function supPoll() {
    var d = L(); if (!d || !d.clusters) return;
    var key = d.programme + '|' + d.date + '|' + d.session, quiet = !sp.ready || key !== sp.key; sp.key = key;
    var fresh = [], status = {}, total = d.clusters.length, cnt = 0;
    d.clusters.forEach(function (c) { status[c.name] = c.status; if (c.status !== 'Not started') cnt++; if (!quiet && sp.status[c.name] === 'Not started' && c.status !== 'Not started') fresh.push(c); });
    var lates = lateNames(), newLate = quiet ? [] : lates.filter(function (n) { return !sp.late[n]; });
    var newMsgs = []; unreadMsgs().forEach(function (x) { var k = String(x.row); if (!sp.seen[k]) { sp.seen[k] = 1; if (!quiet) newMsgs.push(x); } });
    var prevCnt = Object.keys(sp.status).filter(function (n) { return sp.status[n] !== 'Not started'; }).length;
    sp.status = status; sp.late = {}; lates.forEach(function (n) { sp.late[n] = 1; }); sp.ready = true;
    var out = [];
    if (fresh.length) out.push(fresh.length <= 3 ? fresh.map(function (c) { return c.name + ' counted, ' + c.all.total + ' people'; }).join('. ') + '.' : fresh.length + ' new clusters counted.');
    if (fresh.length) out.push(cnt + ' of ' + total + ' clusters counted.');
    if (fresh.length && cnt === total && prevCnt < total) out.push('Every cluster has been counted.');
    if (newLate.length) out.push('Running late: ' + nameList(newLate, 4) + '.');
    newMsgs.slice(0, 2).forEach(function (x) { out.push('New message from ' + x.name + ': ' + x.text); });
    if (out.length) say(out.join(' '));
  }

  // ---------- listening ----------
  function startListen() {
    if (!SR) { say('This browser cannot listen. You can still type.', true); return; }
    if (rec) { try { rec.abort(); } catch (e) {} }
    rec = new SR(); rec.lang = 'en-NG'; rec.continuous = S.keep; rec.interimResults = false; rec.maxAlternatives = 1;
    rec.onresult = function (ev) { if (speaking) return; for (var i = ev.resultIndex; i < ev.results.length; i++) if (ev.results[i].isFinal) { var t = ev.results[i][0].transcript; status('Heard: ' + t); try { handle(t); } catch (e) { status('Error: ' + e.message); } } };
    rec.onerror = function (ev) { listening = false; mic(); if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') { S.keep = false; say('The microphone is blocked. Allow the microphone for this site, then try again.', true); } else if (ev.error === 'network') say('Listening needs internet. Check your signal.', true); else if (ev.error !== 'no-speech' && ev.error !== 'aborted') status('Voice problem: ' + ev.error); };
    rec.onend = function () { listening = false; mic(); if (S.keep && S.cmd) setTimeout(function () { if (!listening && S.keep && S.cmd) startListen(); }, 600); };
    try { rec.start(); listening = true; status(S.keep ? 'Listening. Start with "Winners".' : 'Listening… speak now.'); } catch (e) { status('Could not start the microphone.'); }
    mic();
  }
  function stopListen() { try { rec && rec.abort(); } catch (e) {} listening = false; mic(); }
  function mic() { var b = $('vMic'); if (b) { b.style.background = listening ? '#16a34a' : '#d91a21'; b.textContent = listening ? '\u25CF' : '\uD83C\uDFA4'; b.style.display = S.cmd ? 'block' : 'none'; } }
  function setCmd(on) { S.cmd = on; ls('att_vc', on ? '1' : '0'); if (!on) stopListen(); mic(); var c = $('vCmd'); if (c) c.checked = on; if (on && S.keep) startListen(); }

  // ---------- read results aloud when the screen shows them ----------
  function watch() {
    if (SUP) { setInterval(supPoll, 4000); return; }
    var ids = ['countMsg', 'setupMsg', 'nextNote', 'dmText', 'msgText', 'remindText', 'qtext', 'ruleText', 'clName'];
    var seen = {};
    var mo = new MutationObserver(function (list) {
      var hit = {}; list.forEach(function (m) { var n = m.target; while (n && !n.id) n = n.parentNode; if (n && ids.indexOf(n.id) > -1) hit[n.id] = 1; });
      Object.keys(hit).forEach(function (id) {
        var e = $(id), t = e ? e.textContent.trim() : ''; if (!t || seen[id] === t) return; seen[id] = t;
        if (id === 'clName') say('Counting ' + t + '.'); else if (id === 'dmText') say('Message for you from the supervisor. ' + t); else say(t);
      });
    });
    ids.forEach(function (id) { var e = $(id); if (e) mo.observe(e, { childList: true, characterData: true, subtree: true }); });
    var p = $('popup'); if (p) new MutationObserver(function () { if (!p.classList.contains('hidden')) setTimeout(function () { say((($('popupTitle') || {}).textContent || '') + '. ' + (($('popupText') || {}).innerText || '')); }, 120); }).observe(p, { attributes: true, attributeFilter: ['class'] });
  }

  // ---------- the small panel ----------
  function showHelp(open) { var h = $('vHelp'); if (h) h.style.display = open ? 'block' : 'none'; if (open) openPanel(true); }
  function openPanel(o) { var p = $('vPanel'); if (p) p.style.display = o ? 'block' : 'none'; }
  function build() {
    var css = document.createElement('style');
    css.textContent = '#vPill,#vMic{position:fixed;right:12px;z-index:60;border:0;color:#fff;font-weight:bold;box-shadow:0 2px 8px rgba(0,0,0,.35);margin:0}#vPill{bottom:14px;background:#334155;border-radius:24px;padding:12px 16px;font-size:15px;width:auto}#vMic{bottom:68px;width:56px;height:56px;border-radius:50%;font-size:24px;padding:0;display:none}' +
      '#vPanel{position:fixed;right:10px;bottom:70px;z-index:61;width:min(340px,calc(100vw - 20px));background:#fff;color:#111;border-radius:14px;box-shadow:0 4px 18px rgba(0,0,0,.4);padding:14px;display:none;font-size:15px;max-height:75vh;overflow:auto}' +
      '#vPanel label{display:flex;gap:10px;align-items:flex-start;margin:10px 0}#vPanel input[type=checkbox]{flex:0 0 24px;width:24px;height:24px;margin:2px 0 0}#vPanel label span{flex:1}#vPanel small{color:#555;display:block}#vPanel button{width:auto;margin:6px 6px 0 0;padding:9px 12px;font-size:14px}#vStatus{margin-top:8px;font-size:13px;color:#334155;min-height:18px}#vHelp{display:none;font-size:13px;margin-top:6px}';
    document.head.appendChild(css);
    var d = document.createElement('div');
    d.innerHTML = '<button id="vMic" aria-label="Speak a command" type="button">\uD83C\uDFA4</button><button id="vPill" type="button">\uD83D\uDD0A Voice</button>' +
      '<div id="vPanel"><b>Voice option</b><small>Off unless you switch it on. Use earphones during a service.</small>' +
      '<label><input type="checkbox" id="vOut"><span>' + (SUP ? 'Speak new counts, late alerts and messages aloud' : 'Speak results and messages aloud') + '<small>Uses the phone\'s own voice. Works without signal.</small></span></label>' +
      '<label><input type="checkbox" id="vCmd"><span>Voice commands<small>Tap the red microphone, then say one command. Needs internet.</small></span></label>' +
      '<label id="vKeepL"><input type="checkbox" id="vKeep"><span>Keep listening<small>Start every command with "Winners". Not good where people are speaking nearby.</small></span></label>' +
      '<label style="align-items:center"><span>Volume</span><input type="range" id="vVol" min="0.2" max="1" step="0.1" style="flex:1"></label>' +
      '<button id="vTest" type="button">Test voice</button><button id="vHelpB" type="button">What can I say?</button><button id="vClose" type="button" style="background:#e5e7eb;color:#111">Close</button>' +
      '<div id="vHelp"></div><div id="vStatus"></div></div>';
    document.body.appendChild(d);
    $('vHelp').innerHTML = (SUP ? SHELP : HELP).map(function (h) { return '<div>\u2022 ' + h + '</div>'; }).join('');
    $('vOut').checked = S.out; $('vCmd').checked = S.cmd; $('vKeep').checked = S.keep; $('vVol').value = S.vol;
    if (!SS) { $('vOut').disabled = true; $('vOut').nextSibling.insertAdjacentHTML('beforeend', '<small style="color:#b3261e">This browser cannot speak.</small>'); }
    if (!SR) { $('vCmd').disabled = true; $('vCmd').nextSibling.insertAdjacentHTML('beforeend', '<small style="color:#b3261e">This browser cannot listen.</small>'); $('vKeepL').style.display = 'none'; }
    $('vPill').onclick = function () { openPanel($('vPanel').style.display !== 'block'); };
    $('vClose').onclick = function () { openPanel(false); };
    $('vOut').onchange = function () { S.out = this.checked; ls('att_vo', S.out ? '1' : '0'); if (S.out) say('Voice is on.', true); else if (SS) SS.cancel(); };
    $('vCmd').onchange = function () { setCmd(this.checked); if (this.checked) say('Voice commands are on. Tap the red microphone and speak.', true); };
    $('vKeep').onchange = function () { S.keep = this.checked; ls('att_vk', S.keep ? '1' : '0'); if (S.cmd) { stopListen(); if (S.keep) startListen(); } };
    $('vVol').oninput = function () { S.vol = parseFloat(this.value); ls('att_vvol', String(S.vol)); };
    $('vTest').onclick = function () { say('Winners Chapel, Owerri. Voice is working.', true); };
    $('vHelpB').onclick = function () { showHelp($('vHelp').style.display !== 'block'); };
    $('vMic').onclick = function () { if (listening) stopListen(); else startListen(); };
    mic(); watch();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
  window._voice = { handle: handle, clean: clean, say: say, S: S };
})();
