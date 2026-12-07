/* v230 */
// v98: رف الكتب العربي. كل النصوص من ويكي مصدر العربية (ويكيميديا، محتوى حر)، بتتحمّل وقت الفتح من الـAPI، والغلاف من عمل التطبيق.
(function () {
  'use strict';
  var D = window.SHELF_DATA || { books: [], novels: [], stories: [], plays: [], stats: {} };
  var WA = 'https://ar.wikisource.org/w/api.php?origin=*&format=json&';
  var NK = { n: 'رواية', d: 'رواية بوليسية', s: 'خيال علمي' };
  var NG = { n: 'روايات', d: 'بوليسية', s: 'خيال علمي' };
  var HF = 'https://datasets-server.huggingface.co/filter?dataset=Bayanat-Labs%2Fopen-arabic-books&config=chapters&split=train&where=';
  var GR = { m: 'مجلات ودوريات', d: 'دين وفقه وحديث', h: 'تاريخ وسير', a: 'أدب', o: 'كتب متنوعة' };
  var CATS = ['أدب', 'تاريخ', 'دين', 'فلسفة', 'لغة', 'علوم'];
  var GCAT = { m: 'أدب', d: 'دين', h: 'تاريخ', a: 'أدب', o: 'أدب' };
  var SCAT = { 'حي بن يقظان': 'فلسفة' };
  // قسم كل كتاب في رف «كتب» — التصنيف على مستوى الرف نفسه (مش من نص الكتاب)
  var BCAT = {
    'تفسير المراغي': 'دين',
    'المصدر المفيد في غناء لحج الجديد': 'أدب',
    'لسان العرب': 'لغة',
    'نظام الأثينيين': 'فلسفة',
    'ديوان الهوى والشباب (1953)': 'أدب',
    'دمعة وابتسامة (1914)': 'أدب',
    'يسألونك (1946)': 'دين',
    'مغامرات حاجي بابا الإصفهاني': 'أدب',
    'نزهة الفتيان في تراجم بعض الشجعان': 'تاريخ',
    'علم النجوم وأصول الحركات السماوية': 'علوم',
    'الأمثال العامية- مشروحة ومرتبة على الحرف الأول من المثل (الطبعة الثانية)': 'لغة',
    'لعب العرب (الطبعة الأولى)': 'أدب',
    'المصور في تاريخ لبنان (1950)': 'تاريخ',
    'رسالة ابن فضلان (ت. سامي الدهان)': 'تاريخ',
    'معركة الإسلام والرأسمالية (1952)': 'فلسفة',
    'أثر العرب في الحضارة الأوربية (1946)': 'تاريخ',
    'بروتوكولات حكماء صهيون': 'فلسفة',
    'الروض العاطر في نزهة الخاطر': 'أدب',
    'العقد الفريد (1953)': 'أدب',
    'محاضرات في تاريخ الدولة العباسية': 'تاريخ',
    'مذكراتي عن الثورة العربية الكبرى': 'تاريخ',
    'القرن العشرون ما كان وما سيكون': 'فلسفة',
    'تاريخ الفلسفة اليونانية (1936)': 'فلسفة',
    'في الشعر الجاهلي (1926)': 'أدب',
    'الآثار النبوية (الطبعة الأولى)': 'دين',
    'عبقرية محمد (1941)': 'دين',
    'السراب (1920)': 'أدب',
    'أعلام المهندسين في الإسلام (الطبعة الأولى)': 'تاريخ',
    'بشير بين السلطان والعزيز، الجزء الثاني (الجامعة اللبنانية، الطبعة الثانية)': 'تاريخ',
    'عبقرية عمر (المكتبة العصرية)': 'تاريخ',
    'مصطلح التاريخ (الطبعة الثالثة)': 'تاريخ',
    'أوقرانيا، روسيه وتوركيه (مقالەلر مجموعەسى)': 'تاريخ',
    'سر النجاح (1922)': 'أدب',
    'طبائع الاستبداد': 'فلسفة',
    'نور اليقين في سيرة سيد المرسلين': 'دين',
    'ذو النورين عثمان بن عفان (المكتبة العصرية)': 'تاريخ',
    'عبقرية الامام علي (دار الكتاب العربي 1967)': 'تاريخ',
    'المدينة المسحورة (1946)': 'أدب',
    'حرب في الكنائس': 'دين',
    'بشير بين السلطان والعزيز، الجزء الأول (الجامعة اللبنانية، الطبعة الثانية)': 'تاريخ',
    'داعي السماء: بلال بن رباح': 'تاريخ',
    'معاوية بن أبي سفيان (كتاب)': 'تاريخ',
    'نحن ورومة والفاتيكان (الطبعة الأولى)': 'دين',
    'المذاهب الفقهية الأربعة وانتشارها عند جمهور المسلمين': 'دين',
    'غابة الحق (1881)': 'فلسفة',
    'حياة النفس في حضرة القدس': 'دين',
    'قادة الفكر': 'فلسفة',
    'كتب وشخصيات (1946)': 'أدب',
    'التقية': 'دين',
    'الرد على الكتاب الأسود': 'فلسفة',
    'رحلة جرجي زيدان إلى أوربا': 'تاريخ',
    'عقلاء المجانين (1924)': 'أدب',
    'هدية النملة إلى مرجع الملة': 'دين'
  };

  var PAL = [['#1f6f5b', '#0e3b30'], ['#8a5a2b', '#43280f'], ['#3f5aa0', '#1c2a58'], ['#8c3b57', '#4a1a2c'], ['#5b4a99', '#2a2058'], ['#2f7d8a', '#123f47'], ['#7a6a22', '#3a3210'], ['#a0452f', '#541f12']];
  var S = { tab: 'novels', g: '', cat: '', q: '', docs: [], cont: '', done: true, busy: false, err: '', view: 'list', book: null, chs: [], ci: 0, pages: [], pi: 0, text: null, rerr: '', loadedFor: '' };
  var root;
  function qs(o) { return Object.keys(o).map(function (k) { return k + '=' + encodeURIComponent(o[k]); }).join('&'); }
  function wget(o) { return fetch(WA + qs(o)).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }
  function fmtN(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function css() {
    if (document.getElementById('shelfcss')) return;
    var st = document.createElement('style'); st.id = 'shelfcss';
    st.textContent = '.shl{display:flex;gap:8px;overflow-x:auto;padding:6px 0 10px;-webkit-overflow-scrolling:touch}.shl button{flex:0 0 auto}' +
      '.shg{display:grid;grid-template-columns:repeat(3,1fr);gap:14px 10px;margin:10px 0}.shb{background:transparent;border:0;padding:0;text-align:center;font:inherit;color:inherit;cursor:pointer}' +
      '.shc{position:relative;width:100%;aspect-ratio:2/3;border-radius:6px 10px 10px 6px;box-shadow:0 6px 14px rgba(0,0,0,.35),inset 4px 0 0 rgba(255,255,255,.14);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;padding:10px 8px;overflow:hidden;text-align:center}' +
      '.shc::before{content:"";position:absolute;inset:6px;border:1px solid rgba(255,255,255,.35);border-radius:4px;pointer-events:none}' +
      '.shc i{display:block;width:28px;height:2px;background:rgba(255,255,255,.6);margin:6px auto}.shc b{font-size:13px;line-height:1.5;display:block;max-height:7.5em;overflow:hidden;position:relative}.shc small{font-size:10px;opacity:.85;position:relative}' +
      '.shb>span{display:block;font-size:11px;margin-top:5px;opacity:.75}.shbig{display:flex;gap:14px;align-items:flex-start;margin:10px 0}.shbig .shc{width:118px;flex:0 0 118px}' +
      '.shtx{white-space:pre-wrap;line-height:2.1;margin:12px 0}.pgwrap{position:relative;margin:10px auto;max-width:600px;touch-action:pan-y}.pgwrap.wide{display:flex;gap:12px;max-width:980px}.pgsheet{position:relative;flex:1;min-width:0;height:100%;display:flex;flex-direction:column;background:#fbf5e2;color:#1b1a17;border-radius:10px;box-shadow:0 10px 26px rgba(0,0,0,.45);padding:14px 16px 12px;overflow:hidden;direction:rtl;transition:transform .18s ease,opacity .18s ease}.pgwrap.pgfl .pgsheet{transform:translateX(-18%) rotateY(-8deg);opacity:.15}.pgwrap.pgfr .pgsheet{transform:translateX(18%) rotateY(8deg);opacity:.15}.pghead{display:flex;justify-content:space-between;gap:8px;font-size:12px;color:#6b5a2a;border-bottom:1px solid #cbb887;padding-bottom:6px;margin-bottom:8px;white-space:nowrap;overflow:hidden}.pgbody{flex:1;min-height:0;overflow:hidden;text-align:justify;line-height:2.05;font-size:20px}.pgbody .pgp{margin:0 0 .55em}.pgbody .pgch{font-size:1.15em;margin:.2em 0 .6em;color:#5a4410;border-bottom:2px double #c9a95a;padding-bottom:.35em}.pgfoot{display:flex;justify-content:space-between;gap:8px;font-size:12px;color:#6b5a2a;border-top:1px solid #cbb887;padding-top:6px;margin-top:8px;white-space:nowrap;overflow:hidden}.pgcover{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;height:100%;text-align:center;padding:10px}.pgcover .shc{width:120px;height:180px}.pgcover h3{margin:6px 0 0;font-size:20px}.shbar{display:flex;gap:8px;align-items:center;justify-content:space-between;margin:10px 0;flex-wrap:wrap}.shstat{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:8px 0 12px}.shstat div{background:rgba(127,127,127,.12);border-radius:12px;padding:8px;text-align:center}.shstat b{display:block;font-size:18px}.shstat small{font-size:11px;opacity:.8}' +
      '.shchs{max-height:55vh;overflow:auto;margin:8px 0}.shchs button{display:block;width:100%;text-align:right;padding:10px 12px;margin:4px 0;border-radius:10px;border:1px solid var(--line,#ccc);background:transparent;color:inherit;font:inherit}' +
      '.pgwrap.night .pgsheet{background:#14161a;color:#e9e5db;box-shadow:0 10px 26px rgba(0,0,0,.7)}.pgwrap.night .pghead,.pgwrap.night .pgfoot{color:#8f939b;border-color:#2c3138}.pgwrap.night .pgbody .pgch{color:#c9b37e;border-color:#4a3f22}.pgwrap.night .pgcover h3{color:#e9e5db}';
    document.head.appendChild(st);
  }
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  function cover(x, big) {
    var p = PAL[hash(x.title) % PAL.length];
    var box = h('div', { class: 'shc', style: 'background:linear-gradient(155deg,' + p[0] + ',' + p[1] + ')' }, h('b', {}, x.title.replace(/\s*\(.*\)\s*$/, '')), h('i', {}), h('small', {}, x.kind || ''));
    return box;
  }
  function item(t, kind, extra) { var o = { w: 1, key: t, title: t, kind: kind }; if (extra) for (var k in extra) o[k] = extra[k]; return o; }
  function catOK(x) { return !S.cat || x.cat === S.cat; }
  function listFor(all) {
    if (S.tab === 'novels') {
      var qn = S.q.trim(), a = [];
      D.novels.forEach(function (n) { a.push(item(n[0], 'رواية', { author: n[1], lic: n[2], g: 'n', cat: 'أدب' })); });
      (window.HINDAWI || []).forEach(function (n) { a.push(item(n[1], NK[n[3]] + (n[6] ? ' مترجمة' : ''), { key: 'h' + n[0], hid: n[0], author: n[2], nch: n[4], words: n[5], lk: n[7], g: n[3], cat: 'أدب' })); });
      return a.filter(function (x) { return (!S.g || x.g === S.g) && (!qn || (x.title + ' ' + (x.author || '')).indexOf(qn) >= 0) && (all || catOK(x)); });
    }
    if (S.tab === 'stories') return D.stories.map(function (t) { return item(t[0], 'قصص وحكايات', { lic: t[1], cat: SCAT[t[0]] || 'أدب' }); }).concat(D.plays.map(function (t) { return item(t[0], 'مسرحية', { lic: t[1], cat: 'أدب' }); })).filter(function (x) { return all || catOK(x); });
    if (S.tab === 'books') {
      var q = S.q.trim();
      return D.books.filter(function (b) { return (!S.g || b[2] === S.g) && (!q || b[0].indexOf(q) >= 0); }).map(function (b) { return item(b[0], GR[b[2]], { parts: b[1], lic: b[3], g: b[2], cat: BCAT[b[0]] || GCAT[b[2]] || 'أدب' }); }).filter(function (x) { return all || catOK(x); });
    }
    return [];
  }
  function prog() { return store.get('shelf', { pos: {}, fs: 20 }); }
  function pageText(t, single) {
    t = t.replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n');
    var paras = t.split(single ? /\n+/ : /\n\n/), pages = [], cur = '';
    paras.forEach(function (p) { p = p.trim(); if (!p) return; if (cur.length + p.length > 1800 && cur) { pages.push(cur); cur = ''; } cur += (cur ? '\n\n' : '') + p; });
    if (cur) pages.push(cur); return pages.length ? pages : [''];
  }
  function wText(title) {
    return wget({ action: 'parse', page: title, prop: 'text', disableeditsection: 1, redirects: 1 }).then(function (d) {
      var doc = new DOMParser().parseFromString(d.parse.text['*'], 'text/html');
      ['style', 'script', '.noprint', '.mw-editsection', '.ws-noexport', '.mw-empty-elt', '.header_notes', '.ws-header', 'table.toc', '.navbox', '.prp-pages-output .pagenum', '.pagenum', 'sup.reference'].forEach(function (q) { doc.querySelectorAll(q).forEach(function (n) { n.remove(); }); });
      doc.querySelectorAll('p,div,br,li,dd,tr').forEach(function (n) { n.appendChild(doc.createTextNode('\n')); });
      return (doc.body.textContent || '').replace(/\u200b/g, '').replace(/\n[ \t]+/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
    });
  }
  function hLoad(id, off, acc) {
    return fetch(HF + encodeURIComponent('"book_id"=\'hindawi-' + id + '\'') + '&offset=' + off + '&length=100').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
      acc = acc.concat(d.rows.map(function (r) { return r.row; }));
      return acc.length < d.num_rows_total && d.rows.length ? hLoad(id, acc.length, acc) : acc;
    });
  }
  function openBook(x) { S.view = 'book'; S.book = x; S.chs = null; S.hrows = null; draw(); scrollTo(0, 0);
    if (x.hid) { hLoad(x.hid, 0, []).then(function (rows) {
      rows.sort(function (a, b) { return a.chapter_index - b.chapter_index; });
      S.hrows = rows;
      S.chs = rows.map(function (r, i) { return x.title + '/' + ((r.chapter_label ? r.chapter_label + (r.chapter_title ? ': ' : '') : '') + (r.chapter_title || '') || 'جزء ' + (i + 1)).replace(/\//g, '-'); });
      if (S.view === 'book') draw();
    }).catch(function () { S.chs = []; if (S.view === 'book') draw(); }); return; }
    var wsA = wget({ action: 'query', list: 'allpages', apprefix: x.title + '/', apnamespace: 0, aplimit: 500 });
    var wsB = wget({ action: 'parse', page: x.title, prop: 'text', redirects: 1 }).catch(function () { return null; });
    Promise.all([wsA, wsB]).then(function (res) {
      var d = res[0], r = res[1];
      S.chs = d.query.allpages.map(function (p) { return p.title; }).sort(function (a, b) { return a.localeCompare(b, 'ar', { numeric: true }); });
      if (S.view === 'book') draw();
      if (S.chs.length < 2 || !r || !r.parse || !r.parse.text) return;
      var html = r.parse.text['*'] || '', pos = {}, n = 0, m, t, re = /href="\/wiki\/([^"#?]+)/g;
      while ((m = re.exec(html))) {
        try { t = decodeURIComponent(m[1]).replace(/_/g, ' '); } catch (e) { continue; }
        if (S.chs.indexOf(t) > -1 && !(t in pos)) pos[t] = n++;
      }
      var got = S.chs.filter(function (s) { return s in pos; });
      if (got.length < 2) return;
      var rest = S.chs.filter(function (s) { return !(s in pos); });
      S.chs = got.sort(function (a, b) { return pos[a] - pos[b]; }).concat(rest);
      if (S.view === 'book') draw();
    }).catch(function () { S.chs = []; if (S.view === 'book') draw(); });
  }
  // ===== قارئ صفحات: نسخة واحدة لكل أنواع الكتب =====
  var PB = { book: null, chs: [], pages: [], total: 0, idx: 0, fs: 20, allDone: false, got: 0, need: 0, err: '', msg: '', wide: false, pendingCi: null };
  function pfs() { return Math.min(34, Math.max(14, prog().fs || 20)); }
  function pmetrics() {
    var wide = window.innerWidth >= 900;
    var sheet = Math.max(240, Math.min(window.innerWidth - 40, wide ? 470 : 600));
    var ih = Math.min(window.innerHeight || 800, 900);
    var box = Math.max(300, ih - 330);
    return { w: sheet - 34, h: box - 108, box: box, wide: wide };
  }
  function measurer() {
    var m = document.getElementById('pgmeas');
    if (!m) { m = document.createElement('div'); m.id = 'pgmeas'; m.className = 'pgbody'; m.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;pointer-events:none'; document.body.appendChild(m); }
    return m;
  }
  function paginateOne(title, text, m, w, hh, fs) {
    m.style.width = w + 'px'; m.style.fontSize = fs + 'px';
    var raw = String(text || '').replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
    var paras = (raw.indexOf('\n\n') > -1 ? raw.split(/\n\n/) : raw.split(/\n/)).map(function (s) { return s.trim(); }).filter(Boolean);
    if (!paras.length) paras = [''];
    var out = [], head = title, first = true, off = 0, i = 0;
    function paint(arr) {
      m.replaceChildren();
      if (head) { var hd = document.createElement('h3'); hd.className = 'pgch'; hd.textContent = head; m.appendChild(hd); }
      arr.forEach(function (p) { var d = document.createElement('p'); d.className = 'pgp'; d.textContent = p; m.appendChild(d); });
    }
    while (i < paras.length) {
      var lo = 1, hi = paras.length - i, best = 0, mid;
      while (lo <= hi) { mid = (lo + hi) >> 1; paint(paras.slice(i, i + mid)); if (m.scrollHeight <= hh) { best = mid; lo = mid + 1; } else hi = mid - 1; }
      if (best) { var arr = paras.slice(i, i + best); out.push({ title: head, paras: arr, first: first, off: off }); off += arr.join(' ').length + 1; i += best; first = false; head = null; continue; }
      var words = paras[i].split(/\s+/), wl = 1, wh = words.length, wb = 0, wm;
      while (wl <= wh) { wm = (wl + wh) >> 1; paint([words.slice(0, wm).join(' ')]); if (m.scrollHeight <= hh) { wb = wm; wl = wm + 1; } else wh = wm - 1; }
      if (!wb) wb = 1;
      var chunk = words.slice(0, wb).join(' ');
      out.push({ title: head, paras: [chunk], first: first, off: off });
      off += chunk.length + 1; paras[i] = words.slice(wb).join(' '); if (!paras[i]) i++;
      first = false; head = null;
    }
    return out;
  }
  function coverPage() { return { cover: true, ci: 0, off: 0 }; }
  function buildBook() {
    var pm = pmetrics(), m = measurer(); PB.fs = pfs(); PB.wide = pm.wide;
    var all = [coverPage()];
    PB.chs.forEach(function (ch, ci) { paginateOne(ch.title, ch.text, m, pm.w, pm.h, PB.fs).forEach(function (p) { p.ci = ci; all.push(p); }); });
    PB.pages = all; PB.total = all.length - 1;
  }
  function pageAt(ci, off) {
    for (var i = 1; i < PB.pages.length; i++) { var g = PB.pages[i]; if (g.ci === ci && g.off >= (off || 0)) return i; if (g.ci > ci) return i; }
    return Math.max(0, PB.pages.length - 1);
  }
  function repaginate(keep) {
    var pm = pmetrics(), m = measurer(); PB.fs = pfs(); PB.wide = pm.wide;
    var all = [coverPage()];
    PB.chs.forEach(function (ch, ci) { paginateOne(ch.title, ch.text, m, pm.w, pm.h, PB.fs).forEach(function (p) { p.ci = ci; all.push(p); }); });
    PB.pages = all; PB.total = all.length - 1;
    PB.idx = keep ? pageAt(keep.ci, keep.off) : Math.min(PB.idx, PB.total);
  }
  function afterFonts() {
    try {
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () {
        if (!PB.book || !PB.chs.length) return;
        repaginate(keepCur()); if (S.view === 'read') draw();
      });
    } catch (e) {}
  }
  function keepCur() { var g = PB.pages[PB.idx] || {}; return PB.idx === 0 || g.cover ? null : { ci: g.ci || 0, off: g.off || 0 }; }
  function pPos() { var p = prog(); return (PB.book && p.pos[PB.book.key]) || null; }
  function savePosP() {
    if (!PB.book) return;
    var p = prog(), pg = PB.pages[PB.idx] || {};
    p.pos[PB.book.key] = { ci: pg.ci || 0, off: pg.off || 0, page: PB.idx, t: PB.book.title };
    store.set('shelf', p);
  }
  function openPager(item) {
    PB.book = item; PB.chs = []; PB.pages = [coverPage()]; PB.total = 0; PB.idx = 0; PB.err = ''; PB.msg = ''; PB.allDone = false; PB.got = 0; PB.need = 0; PB.pendingCi = null;
    S.view = 'read'; S.ci = 0; draw(); scrollTo(0, 0);
    var sv = pPos();
    if (item.hid) {
      var rows = (S.hrows || []).slice().sort(function (a, b) { return a.chapter_index - b.chapter_index; });
      var want = item.nch || 0;
      if (want && rows.length < want && (PB.tries = (PB.tries || 0) + 1) < 40) {
        PB.msg = 'بنجهّز الكتاب… ' + fmtN(rows.length) + '/' + fmtN(want) + ' جزء';
        if (S.view === 'read') draw();
        setTimeout(function () { if (PB.book === item) openPager(item); }, 1200);
        return;
      }
      PB.tries = 0;
      PB.chs = rows.map(function (r, i) { return { title: ((r.chapter_label ? r.chapter_label + (r.chapter_title ? ': ' : '') : '') + (r.chapter_title || '') || ('جزء ' + (i + 1))), text: r.text_raw || '' }; });
      PB.got = PB.need = PB.chs.length; PB.allDone = true;
      if (!PB.chs.length) { PB.err = 'النص ده ماتحمّلش دلوقتي. جرّب تاني.'; draw(); return; }
      buildBook(); afterFonts();
      PB.idx = sv && sv.ci != null ? pageAt(sv.ci, sv.off || 0) : (sv && sv.page ? Math.min(sv.page, PB.total) : 0);
      draw();
    } else {
      PB.need = (S.chs || []).length;
      if (!PB.need) { PB.err = 'مفيش أجزاء للكتاب ده.'; draw(); return; }
      fetchSeq(0, sv);
    }
  }
  function fetchSeq(i, sv) {
    if (i >= PB.need) { PB.allDone = true; if (S.view === 'read') draw(); return; }
    var title = S.chs[i];
    wText(title).then(function (txt) {
      PB.chs.push({ title: title.split('/').slice(1).join(' › '), text: txt });
      var pm = pmetrics(), m = measurer();
      paginateOne(PB.chs[i].title, txt, m, pm.w, pm.h, PB.fs || pfs()).forEach(function (p) { p.ci = i; PB.pages.push(p); });
      PB.got = i + 1; PB.total = PB.pages.length - 1;
      if (i === 0) { PB.fs = pfs(); PB.wide = pm.wide; PB.idx = sv && sv.ci != null ? pageAt(sv.ci, sv.off || 0) : (sv && sv.page ? Math.min(sv.page, PB.total) : 0); if (S.view === 'read') draw(); }
      else if (PB.pendingCi === i) { PB.idx = pageAt(i, 0); PB.pendingCi = null; if (S.view === 'read') draw(); }
      else if (S.view === 'read') { var hd = document.getElementById('pgload'); if (hd) hd.textContent = 'بنجهّز باقي الكتاب… ' + fmtN(PB.got) + '/' + fmtN(PB.need) + ' جزء'; }
      fetchSeq(i + 1, sv);
    }).catch(function () {
      PB.got = i + 1;
      if (i === 0) { PB.err = 'النص ده ماتحمّلش دلوقتي. جرّب تاني أو افتح جزء تاني.'; if (S.view === 'read') draw(); return; }
      fetchSeq(i + 1, sv);
    });
  }
  function readCh(i) {
    S.ci = i; S.jump = 0;
    if (!PB.book || PB.book.key !== S.book.key || !PB.pages.length) { openPager(S.book); PB.pendingCi = i; return; }
    PB.idx = pageAt(i, 0); savePosP(); S.view = 'read'; draw(); scrollTo(0, 0);
  }
  function savePos() { savePosP(); }
  function turn(dir) {
    var step = PB.wide ? 2 : 1, n = PB.idx + dir * step;
    if (n < 0) n = 0;
    if (n > PB.total) { if (!PB.allDone) { PB.msg = 'لسه بنجهّز باقي الكتاب…'; draw(); return; } n = PB.total; }
    if (n === PB.idx) return;
    var w = document.getElementById('pgwrap');
    PB.idx = n; PB.msg = ''; savePosP();
    if (w) { w.classList.add(dir > 0 ? 'pgfl' : 'pgfr'); setTimeout(draw, 180); } else draw();
  }
  function sheet(pg, num) {
    var b = PB.book || {}, s = h('div', { class: 'pgsheet' });
    if (pg.cover) {
      s.appendChild(h('div', { class: 'pgcover' }, cover(b, 1), h('h3', {}, b.title), b.author ? h('p', { class: 'note' }, b.author) : null, h('p', { class: 'note' }, b.kind || ''),
        h('p', { class: 'note', style: 'line-height:1.9' }, b.hid ? 'مؤسسة هنداوي، نص أصلي من غير تعديل، ترخيص الكتاب على hindawi.org/books/' + b.hid : 'ويكي مصدر العربية (ويكيميديا)، محتوى حر.'),
        btn('ابدأ القراءة', function () { turn(1); }, true)));
      return s;
    }
    s.appendChild(h('div', { class: 'pghead' }, h('span', {}, pg.title || b.title || ''), h('span', {}, num ? fmtN(num) : '')));
    var body = h('div', { class: 'pgbody' });
    if (pg.title) body.appendChild(h('h3', { class: 'pgch' }, pg.title));
    pg.paras.forEach(function (t) { body.appendChild(h('p', { class: 'pgp' }, t)); });
    s.appendChild(body);
    s.appendChild(h('div', { class: 'pgfoot' }, h('span', {}, b.title || ''), h('span', {}, num ? 'صفحة ' + fmtN(num) + (PB.allDone ? ' من ' + fmtN(PB.total) : '') : '')));
    return s;
  }
  function pagerView() {
    var pm = pmetrics(), wide = pm.wide && PB.idx > 0 && PB.idx + 1 <= PB.total;
    PB.wide = pm.wide;
    var wrap = h('div', { class: 'pgwrap' + (wide ? ' wide' : '') + (prog().night ? ' night' : ''), id: 'pgwrap', style: 'height:' + pm.box + 'px' });
    wrap.appendChild(sheet(PB.pages[PB.idx] || { paras: [''] }, PB.idx));
    if (wide) wrap.appendChild(sheet(PB.pages[PB.idx + 1], PB.idx + 1));
    wrap.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('button')) return;
      var r = wrap.getBoundingClientRect(), x = e.clientX - r.left;
      if (x < r.width / 3) turn(1); else if (x > r.width * 2 / 3) turn(-1);
    });
    var sx = null, sy = null;
    wrap.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    wrap.addEventListener('touchend', function (e) {
      if (sx == null) return;
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
      if (Math.abs(dx) < 45 || Math.abs(dy) > Math.abs(dx)) return;
      turn(dx < 0 ? 1 : -1);
    }, { passive: true });
    return wrap;
  }
  function btn(t, f, main) { return h('button', { type: 'button', class: 'btn' + (main ? ' main' : ''), onclick: f }, t); }
  function tabBtn(id, label) { return h('button', { type: 'button', class: 'subtab', 'aria-pressed': String(S.tab === id), onclick: function () { S.tab = id; S.q = ''; S.g = ''; S.cat = ''; draw(); } }, label); }
  function stats() {
    if (!D.books.length && !D.novels.length && window.SHELF_DATA && window.SHELF_DATA.books && window.SHELF_DATA.books.length) D = window.SHELF_DATA;
    if (!D.books.length && !D.novels.length) return h('p', { class: 'note' }, 'بنحمّل بيانات الرف… استنى ثانية');
    var nB = D.books.length, nN = D.novels.length + (window.HINDAWI || []).length;
    return h('div', { class: 'shstat' }, h('div', {}, h('b', {}, fmtN(nB)), h('small', {}, 'كتاب متعدد الأجزاء')), h('div', {}, h('b', {}, fmtN(nN)), h('small', {}, 'رواية')), h('div', {}, h('b', {}, fmtN(D.stories.length + D.plays.length)), h('small', {}, 'قصة ومسرحية')));
  }
  function draw() {
    if (!root) return; css(); var kids = [];
    if (S.view === 'read') {
      var fsv = PB.fs || pfs();
      kids.push(h('div', { class: 'shbar' }, btn('‹ الكتاب', function () { S.view = 'book'; draw(); }),
        h('span', { class: 'note', style: 'margin:0' }, PB.total ? 'صفحة ' + fmtN(Math.max(1, PB.idx)) + ' من ' + fmtN(PB.total) : 'صفحة ' + fmtN(Math.max(1, PB.idx))),
        h('span', {}, btn('أ−', function () { var p = prog(); p.fs = Math.max(14, fsv - 1); store.set('shelf', p); repaginate(keepCur()); draw(); }), ' ',
          btn('أ+', function () { var p = prog(); p.fs = Math.min(34, fsv + 1); store.set('shelf', p); repaginate(keepCur()); draw(); }), ' ',
          btn(prog().night ? 'ليلي ✓' : 'ليلي', function () { var p = prog(); p.night = !p.night; store.set('shelf', p); draw(); }))));
      if (PB.msg) kids.push(h('p', { class: 'note', style: 'text-align:center' }, PB.msg));
      if (PB.err) kids.push(h('p', { class: 'note' }, PB.err));
      else if (!PB.pages.length) kids.push(h('p', { class: 'note' }, 'بيتحمّل الكتاب…'));
      else { kids.push(pagerView()); kids.push(h('div', { class: 'shbar', style: 'justify-content:center;gap:10px' }, btn('‹ السابقة', function () { turn(-1); }), btn('التالية ›', function () { turn(1); }, true))); }
      if (!PB.allDone && PB.pages.length) kids.push(h('p', { class: 'note', id: 'pgload', style: 'text-align:center' }, 'بنجهّز باقي الكتاب… ' + fmtN(PB.got) + '/' + fmtN(PB.need) + ' جزء'));
      kids.push(h('p', { class: 'note' }, PB.book && PB.book.hid ? 'المصدر: مؤسسة هنداوي، «' + PB.book.title + '»، hindawi.org/books/' + PB.book.hid + '، الترخيص في صفحة الكتاب. مكانك بيتحفظ لوحده.' : 'المصدر: ويكي مصدر العربية (ويكيميديا)، «' + (PB.book ? PB.book.title : '') + '»، محتوى حر. مكانك بيتحفظ لوحده.'));
    } else if (S.view === 'book') {
      var b = S.book, sv = prog().pos[b.key];
      kids.push(btn('‹ للرف', function () { S.view = 'list'; draw(); }));
      kids.push(h('div', { class: 'shbig' }, cover(b, 1), h('div', {}, h('h3', { style: 'margin:0 0 4px' }, b.title), b.author ? h('p', { class: 'note', style: 'margin:0' }, b.author) : null,
        h('p', { class: 'note', style: 'margin:4px 0' }, b.kind + (b.cat ? ' · ' + b.cat : '') + (S.chs ? (S.chs.length ? ' · ' + fmtN(S.chs.length) + ' جزء' : ' · نص واحد') : ' · بنجهّز الفهرس…')))));
      kids.push(h('p', { class: 'note', style: 'line-height:1.9' }, (b.hid ? 'المصدر: مؤسسة هنداوي، النص الأصلي زي ما هو من غير أي تعديل، عن مدونة الكتب الإلكترونية العربية (أندرياس هالبرغ، جامعة غوتنبرج ٢٠٢٤) كما أعادت Bayanat Labs نشرها بترخيص CC BY 4.0. الترخيص حسب بيان هنداوي في الكتاب نفسه: ' + (b.lk === 'b' ? 'الترجمة العربية والتصميم CC BY 4.0، والنص الأصلي ملكية عامة.' : 'النص الأصلي ملكية عامة، وتصميم الكتاب CC BY 4.0.') + ' رابط الكتاب: hindawi.org/books/' + b.hid : 'المصدر: ويكي مصدر العربية، النص الأصلي زي ما هو من غير أي تعديل. الترخيص: ' + (b.lic || 'راجع صفحة النص على ويكي مصدر') + '.')));
      kids.push(S.chs === null ? h('p', { class: 'note', style: 'line-height:1.9' }, 'بنجيب فهرس الكتاب من المصدر… استنى ثواني.') : btn(sv ? 'كمّل القراءة (جزء ' + fmtN((sv.ci || 0) + 1) + ')' : 'اقرا جوه الموقع', function () { readCh(sv && S.chs && sv.ci < S.chs.length ? sv.ci : 0); }, true));
      if (S.chs && S.chs.length > 1) kids.push(h('div', { class: 'shchs' }, h('p', { class: 'label' }, 'الفهرس'), S.chs.slice(0, 500).map(function (c, i) { return h('button', { type: 'button', onclick: function () { S.jump = 1; readCh(i); } }, c.split('/').slice(1).join(' › ')); })));
      if (!b.hid) kids.push(h('p', { class: 'note' }, 'المصدر: ويكي مصدر العربية (ويكيميديا)، محتوى حر.'));
    } else {
      kids.push(stats());
      var inp = h('input', { type: 'search', placeholder: 'دوّر على كتاب', value: S.q, style: 'flex:1;min-width:0' });
      var go = function () { S.q = inp.value; draw(); };
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
      kids.push(h('div', { class: 'shbar' }, inp, btn('بحث', go, true)));
      kids.push(h('div', { class: 'shl' }, tabBtn('novels', 'روايات'), tabBtn('stories', 'قصص ومسرحيات'), tabBtn('books', 'كتب')));
      if (S.tab === 'novels') kids.push(h('div', { class: 'shl' }, [h('button', { type: 'button', class: 'subtab', 'aria-pressed': String(!S.g), onclick: function () { S.g = ''; draw(); } }, 'الكل')].concat(Object.keys(NG).map(function (k) { return h('button', { type: 'button', class: 'subtab', 'aria-pressed': String(S.g === k), onclick: function () { S.g = k; draw(); } }, NG[k]); }))));
      var full = listFor(1);
      var catLive = CATS.map(function (c) { return { c: c, n: full.filter(function (x) { return x.cat === c; }).length }; }).filter(function (o) { return o.n > 0; });
      if (catLive.length > 1) kids.push(h('div', { class: 'shl' }, [h('button', { type: 'button', class: 'subtab', 'aria-pressed': String(!S.cat), onclick: function () { S.cat = ''; draw(); } }, 'كل الأقسام ' + fmtN(full.length))].concat(catLive.map(function (o) {
        return h('button', { type: 'button', class: 'subtab', 'aria-pressed': String(S.cat === o.c), onclick: function () { S.cat = (S.cat === o.c ? '' : o.c); draw(); } }, o.c + ' ' + fmtN(o.n));
      }))));
      var items = listFor();
      kids.push(h('p', { class: 'note' }, 'العدد: ' + fmtN(items.length) + (S.tab === 'books' ? ' (كل كتاب ليه أجزاء تقراها بالترتيب)' : '')));
      kids.push(h('div', { class: 'shg' }, items.map(function (x) {
        return h('button', { type: 'button', class: 'shb', onclick: function () { openBook(x); } }, cover(x), h('span', {}, x.parts ? fmtN(x.parts) + ' جزء' : x.nch ? fmtN(x.nch) + ' فصل' : x.kind));
      })));
      kids.push(h('p', { class: 'note' }, 'النصوص من ويكي مصدر العربية (ويكيميديا) ومن مؤسسة هنداوي (كتب بيانها بيقول إن النص الأصلي ملكية عامة)، وبتتحمّل من المصدر وقت الفتح من غير أي تعديل. الأغلفة من عمل التطبيق. الروايات الحديثة المحمية بحقوق نشر مش موجودة هنا.'));
    }
    root.replaceChildren.apply(root, kids);
  }
  function install() {
    if (typeof BUILTIN !== 'object' || typeof MODULES !== 'object' || !MODULES.reading || typeof TITLES !== 'object') return false;
    if (BUILTIN.shelf) return true;
    TITLES.shelf = 'رف الكتب';
    BUILTIN.shelf = function () { root = h('div', {}); draw(); return sec('shelf', 'رف الكتب', 'كتب عربية مجانية للقراءة جوه التطبيق', root); };
    if (MODULES.reading.secs.indexOf('shelf') < 0) MODULES.reading.secs.unshift('shelf');
    return true;
  }
  var n = 0; (function t() { if (install() || ++n > 80) return; setTimeout(t, 100); })();
})();
