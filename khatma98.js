// ختماتي (v98): مصحف صفحة بصفحة بخط مصحف المدينة (KFGQPC عن طريق Quran Foundation)، وعدّاد ورد اليوم من الصفحات اللي اتفتحت فعلاً.
(function () {
  'use strict';
  var KEY = 'khatmas', LOG = 'readlog', TOTAL = 604;
  var API = 'https://api.quran.com/api/v4/verses/by_page/', FONT = 'https://verses.quran.foundation/fonts/quran/hafs/v2/woff2/p';
  var WEEK = 7 * 86400000, CACHE = {};
  function dwell() { return window.__MUSHAF_DWELL_MS != null ? window.__MUSHAF_DWELL_MS : 6000; }
  function perDay() { var w = store.get('wird', { per: '5' }); return Math.max(1, Math.round(num(w.per) || 5)); }
  function fromIso(v) { var p = String(v || '').split('-').map(Number); return p.length < 3 || !p[0] ? null : new Date(p[0], p[1] - 1, p[2]); }
  function arDate(v) { var d = fromIso(v); return d ? ar(d.getDate()) + ' / ' + ar(d.getMonth() + 1) + ' / ' + ar(d.getFullYear()) : '—'; }
  function gapDays(a, b) { var x = fromIso(a), y = fromIso(b); return x && y ? Math.max(0, Math.round((y - x) / 86400000)) : 0; }
  function isoOf(d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function state() {
    var s = store.get(KEY, null);
    if (s && s.list && s.list.length) return s;
    var w = store.get('wird', { done: 0, per: '5' }), done = Math.round(num(w.done) || 0);
    s = { list: [{ n: Math.floor(done / TOTAL) + 1, start: today(), end: null, pos: done % TOTAL }] };
    store.set(KEY, s); return s;
  }
  function save(s) { store.set(KEY, s); }
  function cur(s) { return s.list[s.list.length - 1]; }
  // سجل القراءة: صفحات متفتحة فعلاً في كل يوم (مصدر واحد للعدّاد والتتبّع والتيك اليومي)
  function log() { return store.get(LOG, { days: {}, banner: '' }); }
  function todayPages() { return (log().days[today()] || []); }

  function css() {
    if (document.getElementById('mushafcss')) return;
    var st = document.createElement('style'); st.id = 'mushafcss';
    st.textContent = '.mfr{position:relative;margin:8px auto;padding:14px 10px;background:#fbf5e2;color:#1b1a17;border-radius:10px;box-shadow:0 8px 22px rgba(0,0,0,.4);max-width:560px}' +
      '.mfr::before{content:"";position:absolute;inset:5px;border:3px double #a8842d;border-radius:6px;pointer-events:none}' +
      '.mfr::after{content:"";position:absolute;inset:11px;border:1px solid #c9a95a;border-radius:3px;pointer-events:none}' +
      '.mpg{position:relative;padding:12px 8px;direction:rtl}' +
      '.mln{display:flex;justify-content:space-between;align-items:center;white-space:nowrap;direction:rtl;overflow:hidden}.mln.c{justify-content:center;gap:.3em}' +
      '.mhd{display:flex;align-items:center;justify-content:center;text-align:center;font-family:inherit;font-weight:700;color:#5a4410;background:linear-gradient(#f3e4ae,#e4cd85);border:2px solid #a8842d;border-radius:8px;margin:0 4px;box-shadow:inset 0 0 0 2px #fbf5e2,inset 0 0 0 3px #c9a95a}' +
      '.mbs{text-align:center;color:#1b1a17;font-family:inherit;white-space:nowrap}' +
      '.mw{display:inline-block}.mw.ayhl{background:rgba(60,170,110,.35);border-radius:4px}' +
      '.mtop{display:flex;justify-content:space-between;color:#5a4410;font-size:13px;padding:0 10px 4px;position:relative}.mft{text-align:center;color:#5a4410;font-size:14px;padding-top:4px;position:relative}' +
      '.mcnt{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin:8px 0}.mcnt b{font-size:18px}' +
      '.mban{background:linear-gradient(135deg,#1f7a5c,#0f4a38);color:#fff;border-radius:14px;padding:14px;text-align:center;margin:8px 0;font-weight:700;font-size:17px;box-shadow:0 6px 16px rgba(0,0,0,.35)}' +
      '.mpace{border-radius:14px;padding:12px 14px;margin:10px 0;background:rgba(127,127,127,.12);line-height:1.9}.mpace b{font-size:17px}.mpace.up b{color:#3ec28a}.mpace.dn b{color:#f0a24a}' +
      '.m7{display:flex;gap:6px;justify-content:space-between;margin:8px 0}.m7 div{flex:1;text-align:center;border-radius:10px;padding:6px 0;background:rgba(127,127,127,.12);font-size:12px}.m7 div.ok{background:#1f7a5c;color:#fff}';
    document.head.appendChild(st);
  }

  function loadPage(n) {
    var c = CACHE[n]; if (c && Date.now() - c.t < WEEK) return c.p;
    var p = fetch(API + n + '?words=true&word_fields=code_v2,line_number&fields=chapter_id&per_page=50').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
      var lines = {}, max = 0;
      d.verses.forEach(function (v) { v.words.forEach(function (w) { var ln = w.line_number; max = Math.max(max, ln); (lines[ln] = lines[ln] || []).push({ c: w.code_v2, k: v.verse_key, e: w.char_type_name === 'end' }); }); });
      var ff = new FontFace('QCF' + n, 'url(' + FONT + n + '.woff2)'); document.fonts.add(ff);
      return ff.load().then(function () { return { lines: lines, max: Math.max(max, n <= 2 ? 8 : 15), fam: 'QCF' + n }; });
    });
    CACHE[n] = { t: Date.now(), p: p }; p.catch(function () { delete CACHE[n]; }); return p;
  }
  function surahName(k) { return Q.surahs[parseInt(k, 10) - 1].name; }

  var SVGH = function () { return h('span', { style: 'display:inline-block;width:18px;height:18px;margin:0 8px;vertical-align:middle' }); };
  function renderPage(box, data) {
    var W = box.clientWidth - 16, i, rows = [], gap = 0;
    // اللي ناقص من أرقام الأسطر = عنوان سورة (وبعده بسملة لو سطرين)
    var ln = 1;
    while (ln <= data.max) {
      if (data.lines[ln]) { rows.push({ t: 'l', w: data.lines[ln] }); ln++; continue; }
      var run = 0, st = ln; while (ln <= data.max && !data.lines[ln]) { run++; ln++; }
      var nextV = null; for (var q = ln; q <= data.max; q++) if (data.lines[q]) { nextV = data.lines[q][0].k; break; }
      if (!nextV) { var prev = data.lines[st - 1]; nextV = prev ? prev[prev.length - 1].k : '1:1'; }
      rows.push({ t: 'h', k: nextV });
      if (run >= 2) rows.push({ t: 'b' });
      for (var z = 2; z < run; z++) rows.push({ t: 'x' });
    }
    var inner = h('div', { class: 'mpg' });
    box.replaceChildren(inner);
    var els = rows.map(function (r) {
      if (r.t === 'l') return h('div', { class: 'mln', style: 'font-family:' + data.fam }, r.w.map(function (w) { return h('span', { class: 'mw', 'data-v': w.k }, w.c); }));
      if (r.t === 'h') return h('div', { class: 'mhd' }, 'سُورَةُ ' + surahName(r.k));
      if (r.t === 'b') return h('div', { class: 'mbs' }, Q.bismillah);
      return h('div', {});
    });
    els.forEach(function (e) { inner.appendChild(e); });
    // مقاس الخط: أوسع سطر يملا العرض بالظبط
    var fs = 30, lh, avail = inner.clientWidth - 18;
    var natW = function () { var m = 0; els.forEach(function (e, ix) { if (rows[ix].t !== 'l') return; e.style.justifyContent = 'flex-start'; var t = 0; Array.prototype.forEach.call(e.children, function (c) { t += c.getBoundingClientRect().width; }); m = Math.max(m, t); }); return m; };
    for (var it = 0; it < 4; it++) { inner.style.fontSize = fs + 'px'; var wm = natW(); if (!wm) break; var nf = Math.floor(fs * avail / wm * 97) / 100; if (Math.abs(nf - fs) < 0.2 && wm <= avail) break; fs = Math.max(12, Math.min(40, nf)); }
    inner.style.fontSize = fs + 'px'; lh = Math.round(fs * 2.05);
    els.forEach(function (e, ix) {
      e.style.width = ''; e.style.height = lh + 'px'; e.style.lineHeight = lh + 'px';
      if (rows[ix].t === 'l') { e.style.justifyContent = 'space-between'; }
      else if (rows[ix].t === 'h') { e.style.fontSize = (fs * .62) + 'px'; }
      else if (rows[ix].t === 'b') { e.style.fontSize = (fs * .58) + 'px'; }
    });
    // تأكيد نهائي: ولا سطر يطلع عن الإطار
    for (var g = 0; g < 10; g++) {
      var over = els.some(function (e, ix) { if (rows[ix].t !== 'l') return false; var t = 0; Array.prototype.forEach.call(e.children, function (c) { t += c.getBoundingClientRect().width; }); return t > e.clientWidth - 2 || e.scrollWidth > e.clientWidth + 1; });
      if (!over) break; fs = fs * 0.96; inner.style.fontSize = fs + 'px';
      els.forEach(function (e, ix) { if (rows[ix].t === 'h') e.style.fontSize = (fs * .62) + 'px'; else if (rows[ix].t === 'b') e.style.fontSize = (fs * .58) + 'px'; e.style.height = Math.round(fs * 2.05) + 'px'; e.style.lineHeight = Math.round(fs * 2.05) + 'px'; });
    }
    // سطر قصير (آخر سورة) يتوسّط بدل ما يتمطّ
    els.forEach(function (e, ix) {
      if (rows[ix].t !== 'l') return;
      var nat = 0; Array.prototype.forEach.call(e.children, function (c) { nat += c.getBoundingClientRect().width; });
      if (nat < avail * 0.62) { e.className = 'mln c'; }
    });
  }

  function simpleHTML(p) {
    return mushafPageHTML(p).map(function (x) { return x.t === 'surah' ? h('div', { class: 'mhd', style: 'padding:6px;margin:8px 0' }, x.x) : x.t === 'bism' ? h('div', { class: 'mbs', style: 'white-space:normal;padding:6px' }, x.x) : h('p', { lang: 'ar', style: 'font-size:23px;line-height:2.2;margin:6px 8px;text-align:justify' }, x.x); });
  }

  function markRead(s, k, page) {
    var L = log(), t = today(), arr = L.days[t] || [];
    if (arr.indexOf(page) < 0) arr.push(page);
    L.days[t] = arr;
    var keys = Object.keys(L.days); if (keys.length > 21) keys.sort(function (a, b) { return fromIso(a) - fromIso(b); }).slice(0, keys.length - 21).forEach(function (d) { delete L.days[d]; });
    var fired = false;
    if (page > (k.pos || 0)) k.pos = page;
    if (arr.length >= perDay() && k.date !== t) { k.date = t; var w = store.get('wird', { per: '5' }); w.date = t; store.set('wird', w); credit('wird', true); }
    if (arr.length >= perDay() && L.banner !== t) { L.banner = t; fired = true; }
    store.set(LOG, L); save(s);
    return fired;
  }

  function build(id) {
    css();
    var s = state(), box = h('div', {}), reading = false, page = 1, timer = null, showBan = false, seq = 0, audioOn = false;
    // المكان اللي وقف عليه فعلاً (k.at) — مش أبعد صفحة قراها (k.pos). pos للتقدّم، at للمتابعة.
    function saveAt(n) { var k = cur(s); if (k && k.at !== n) { k.at = n; save(s); } }
    function openReader() {
      var k = cur(s);
      var at = Math.round(k.at || 0);
      var start = at >= 1 ? at : Math.round(k.pos || 0);
      if (!start) start = 1;
      reading = true; page = Math.min(TOTAL, Math.max(1, start)); saveAt(page); drawR();
    }
    function stopReader() { clearTimeout(timer); window.__mushafHL = null; window.__mushafAyahs = null; try { window.speakStop && window.speakStop(); } catch (e) {} }
    function counter() {
      var n = todayPages().length, per = perDay();
      return n >= per ? ar(n) + ' من ' + ar(per) + (n > per ? ' (+' + ar(n - per) + ' زيادة)' : ' ✓') : ar(n) + ' من ' + ar(per);
    }
    function go(d) { stopReader(); page = Math.min(TOTAL, Math.max(1, page + d)); drawR(); }
    function drawR() {
      var k = cur(s), my = ++seq;
      saveAt(page);
      var cntEl = h('b', { id: 'mcounter' }, counter());
      var frame = h('div', { class: 'mfr' }, h('div', { class: 'mtop' }, h('span', {}, 'الجزء ' + fmt(juzOf(page))), h('span', {}, mushafSurahOf(page))), h('div', { id: 'mpagebox' }, h('p', { class: 'note', style: 'text-align:center' }, 'بيحمّل الصفحة…')), h('div', { class: 'mft' }, fmt(page)));
      var speak = h('button', { type: 'button', class: 'btn', id: 'speakbtn', onclick: function () { window.speakText && window.speakText(mushafPageHTML(page).filter(function (x) { return x.t === 'ayat'; }).map(function (x) { return x.x; }).join(' '), this); } }, 'اسمع');
      box.replaceChildren(
        h('div', { class: 'mcnt' }, h('button', { type: 'button', class: 'btn', onclick: function () { stopReader(); reading = false; draw(); } }, '‹ رجوع للختمة'), h('span', { class: 'note', style: 'margin:0' }, 'ختمة ' + fmt(k.n) + ' · صفحة ' + fmt(page) + ' من ' + fmt(TOTAL)), h('span', {}, 'ورد النهاردة: ', cntEl)),
        showBan ? h('div', { class: 'mban', id: 'mbanner' }, 'تم الانتهاء من ختمة اليوم') : null,
        frame,
        h('div', { class: 'mcnt', style: 'padding-left:70px' }, h('button', { type: 'button', class: 'btn', onclick: function () { go(-1); } }, '‹ السابقة'), speak, h('button', { type: 'button', class: 'btn main', onclick: function () { go(1); } }, 'التالية ›')),
        h('p', { id: 'speakstat', class: 'note', style: 'display:none;text-align:center' }),
        h('p', { class: 'note' }, 'الصفحة بتتحسب في وردك بعد ما تفضل مفتوحة ثواني (مش بمجرد التقليب). مفيش زرار تأكيد.'),
        h('p', { class: 'note' }, 'خط المصحف: مجمّع الملك فهد لطباعة المصحف الشريف (KFGQPC)، ونص الصفحات من Quran Foundation (الحقوق: «Quran data provided by Quran Foundation»). الصوت: عبد الباسط عبد الصمد من everyayah.com.'));
      var pb = document.getElementById('mpagebox');
      loadPage(page).then(function (data) {
        if (my !== seq) return; pb = document.getElementById('mpagebox'); if (!pb) return;
        return document.fonts.ready.then(function () { if (my !== seq) return; renderPage(pb, data); arm(my); setTimeout(function () { var p2 = document.getElementById('mpagebox'); if (my === seq && p2) renderPage(p2, data); }, 450); });
      }).catch(function () { if (my !== seq) return; var pb2 = document.getElementById('mpagebox'); if (pb2) { pb2.replaceChildren.apply(pb2, simpleHTML(page)); } arm(my); });
      window.__mushafAyahs = function () {
        var pr = pageRange(page), out = [], su, a2;
        for (su = pr.s[0]; su <= Math.min(114, pr.e[0]); su++) {
          var S = Q.surahs[su - 1], from = su === pr.s[0] ? pr.s[1] : 1, to = su === pr.e[0] ? pr.e[1] - 1 : S.ayat.length;
          for (a2 = from; a2 <= to; a2++) out.push([su, a2]);
        }
        return out;
      };
      window.__mushafHL = function (x) {
        var root = document.getElementById('mpagebox'); if (!root) return;
        root.querySelectorAll('.ayhl').forEach(function (n) { n.classList.remove('ayhl'); });
        if (!x) return; var f = null;
        root.querySelectorAll('.mw').forEach(function (n) { if (n.getAttribute('data-v') === x[0] + ':' + x[1]) { n.classList.add('ayhl'); f = f || n; } });
        if (f && f.scrollIntoView) f.scrollIntoView({ block: 'center', behavior: 'smooth' });
      };
    }
    function arm(my) {
      clearTimeout(timer);
      var pg = page; timer = setTimeout(function () {
        if (my !== seq || !reading) return;
        var wasBan = markRead(s, cur(s), pg);
        var c = document.getElementById('mcounter'); if (c) c.textContent = counter();
        if (wasBan) { showBan = true; var top = document.querySelector('#mcounter'); var b = h('div', { class: 'mban', id: 'mbanner' }, 'تم الانتهاء من ختمة اليوم'); var row = top && top.closest('.mcnt'); if (row && !document.getElementById('mbanner')) row.parentNode.insertBefore(b, row.nextSibling); }
      }, dwell());
    }

    function pace(k) {
      var per = perDay(), days = gapDays(k.start, today()), pos = Math.min(TOTAL, k.pos || 0), tp = Math.min(per, todayPages().length);
      var exp = Math.min(TOTAL, days * per + tp), diff = pos - exp, base = Math.max(per, exp), pct = Math.round(Math.abs(diff) / base * 100);
      var rate = days + 1 > 0 && pos > 0 ? Math.max(pos / (days + 1), 0.5) : per;
      var fin = new Date(); fin.setDate(fin.getDate() + Math.ceil(Math.max(0, TOTAL - pos) / rate));
      var cls = diff > 0 ? 'up' : diff < 0 ? 'dn' : '', head = diff > 0 ? 'متقدم عن ختمتك بنسبة ' + ar(pct) + '٪ (' + ar(diff) + ' صفحة)' : diff < 0 ? 'متأخر عن ختمتك بنسبة ' + ar(pct) + '٪ (' + ar(-diff) + ' صفحة)' : 'ماشي بالظبط على خطتك';
      return h('div', { class: 'mpace ' + cls, id: 'mpace' }, h('b', {}, head), h('div', { class: 'note', style: 'margin:0' }, 'الخطة: ' + ar(per) + ' صفحة في اليوم من ' + arDate(k.start) + ' (المفروض ' + ar(exp) + ' صفحة لحد دلوقتي، وانت على صفحة ' + ar(pos) + ').'), h('div', { class: 'note', style: 'margin:0' }, 'بمعدلك الفعلي هتخلص حوالي ' + arDate(isoOf(fin)) + '.'));
    }
    function strip() {
      var L = log(), per = perDay(), out = [];
      for (var i = 6; i >= 0; i--) { var d = new Date(); d.setDate(d.getDate() - i); var n = (L.days[isoOf(d)] || []).length; out.push(h('div', { class: n >= per ? 'ok' : '' }, new Intl.DateTimeFormat('ar-EG', { weekday: 'short' }).format(d), h('br'), n >= per ? '✓' : ar(n))); }
      return h('div', { class: 'm7', id: 'm7' }, out);
    }
    function listView(k) {
      var pos = Math.min(TOTAL, Math.max(0, k.pos || 0)), pct = Math.round(pos / TOTAL * 100), per = perDay(), doneCount = s.list.filter(function (x) { return x.end; }).length;
      var st = function (l, v) { return h('div', { class: 'stat' }, h('small', {}, l), h('b', {}, v)); };
      var history = s.list.slice().reverse().map(function (x) { var run = !x.end; return h('div', { class: 'row' }, h('b', {}, 'ختمة ' + fmt(x.n)), h('span', {}, 'من ' + arDate(x.start) + (x.end ? ' إلى ' + arDate(x.end) : ' · شغالة دلوقتي')), h('span', { style: 'font-weight:700;color:' + (run ? 'var(--teal-d)' : 'var(--ink3)') }, '· ' + (run ? 'لسه' : 'خلصت في ' + fmt(gapDays(x.start, x.end)) + ' يوم'))); });
      return h('div', {},
        h('p', { class: 'label' }, 'الختمة الحالية'), h('h2', {}, 'ختمة رقم ' + fmt(k.n)),
        h('div', { class: 'grid' }, st('بدأت', arDate(k.start)), st('وصلت لصفحة', fmt(pos) + ' من ' + fmt(TOTAL)), st('ورد النهاردة', counter())),
        h('div', { class: 'bar', role: 'img', 'aria-label': 'التقدم ' + pct + ' في المية' }, h('span', { style: 'width:' + pct + '%' })),
        h('p', { class: 'note' }, 'خلصت ' + fmt(pct) + '٪ من الختمة. الورد ' + fmt(per) + ' صفحة في اليوم، بيتحسب من الصفحات اللي بتفتحها وتقراها في المصحف.'),
        pace(k), strip(),
        k.date === today() ? h('div', { class: 'mban', style: 'font-size:15px' }, 'تم الانتهاء من ختمة اليوم') : null,
        h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;margin:10px 0' }, h('button', { type: 'button', class: 'btn main', onclick: openReader }, pos >= TOTAL ? 'اقرا من الأول' : 'متابعة من حيث وقفت')),
        pos >= TOTAL ? h('div', {}, h('p', { class: 'note' }, 'وصلت لآخر المصحف.'), h('button', { type: 'button', class: 'btn main wide', onclick: function () { k.end = today(); k.pos = TOTAL; s.list.push({ n: (k.n || 1) + 1, start: today(), end: null, pos: 0 }); save(s); draw(); } }, 'خلصت الختمة وابدأ ختمة ' + fmt((k.n || 1) + 1))) : null,
        h('p', { class: 'label', style: 'margin-top:16px' }, 'فهرس الختمات'), h('div', { class: 'grid' }, st('ختمات خلصتها', fmt(doneCount)), st('كل الختمات', fmt(s.list.length))), ...history);
    }
    function draw() { var k = cur(s); if (reading) drawR(); else box.replaceChildren(listView(k)); }
    window.__khatma = { state: function () { return s; }, open: function (p) { reading = true; page = p; drawR(); }, redraw: function () { s = state(); reading = false; draw(); }, rerender: function () { if (reading) drawR(); } };
    draw();
    return sec(id || 'quran', 'المصحف', 'مصحف المدينة، وعدّاد الورد من اللي بتقراه فعلاً', box);
  }
  function install() {
    if (typeof BUILTIN !== 'object') return false;
    BUILTIN.quran = function () { return build('quran'); };
    BUILTIN.wird = function () { return build('wird'); };
    if (typeof TITLES === 'object') { TITLES.quran = 'المصحف'; TITLES.wird = 'القرآن'; }
    var lists = [];
    if (typeof MODULES === 'object' && MODULES) ['faith', 'quran'].forEach(function (k) { if (MODULES[k] && MODULES[k].secs) lists.push(MODULES[k].secs); });
    if (typeof MORE_GROUPS !== 'undefined' && MORE_GROUPS) MORE_GROUPS.forEach(function (g) { if (g && g.secs) lists.push(g.secs); });
    lists.forEach(function (a) { var i = a.indexOf('wird'); if (i > -1) a.splice(i, 1); });
    return true;
  }
  if (!install()) { setTimeout(install, 300); setTimeout(install, 1200); }
  window.addEventListener('load', install);
})();
