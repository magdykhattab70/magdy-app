// v98: رف الكتب العربي. كل النصوص من ويكي مصدر العربية (ويكيميديا، محتوى حر)، بتتحمّل وقت الفتح من الـAPI، والغلاف من عمل التطبيق.
(function () {
  'use strict';
  var D = window.SHELF_DATA || { books: [], novels: [], stories: [], plays: [], stats: {} };
  var WA = 'https://ar.wikisource.org/w/api.php?origin=*&format=json&';
  var CATS = [['روايات', 'روايات'], ['قصص', 'قصص'], ['مسرحيات', 'مسرحيات'], ['شعر', 'شعر'], ['دواوين شعر', 'دواوين شعر'], ['تاريخ', 'تاريخ'], ['تراجم', 'تراجم'], ['رحلات', 'رحلات'], ['جغرافيا', 'جغرافيا'], ['فلسفة', 'فلسفة'], ['علوم', 'علوم'], ['رياضيات', 'رياضيات'], ['طب', 'طب'], ['فقه', 'فقه'], ['لغة', 'لغة'], ['نحو', 'نحو'], ['أدب', 'أدب'], ['مقالات', 'مقالات'], ['كتب', 'كتب']];
  var GR = { m: 'مجلات ودوريات', d: 'دين وفقه وحديث', h: 'تاريخ وسير', a: 'أدب', o: 'كتب متنوعة' };
  var PAL = [['#1f6f5b', '#0e3b30'], ['#8a5a2b', '#43280f'], ['#3f5aa0', '#1c2a58'], ['#8c3b57', '#4a1a2c'], ['#5b4a99', '#2a2058'], ['#2f7d8a', '#123f47'], ['#7a6a22', '#3a3210'], ['#a0452f', '#541f12']];
  var S = { tab: 'novels', g: '', cat: 'روايات', q: '', docs: [], cont: '', done: true, busy: false, err: '', view: 'list', book: null, blurb: '', chs: [], ci: 0, pages: [], pi: 0, text: null, rerr: '', loadedFor: '' };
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
      '.shtx{white-space:pre-wrap;line-height:2.1;margin:12px 0}.shbar{display:flex;gap:8px;align-items:center;justify-content:space-between;margin:10px 0;flex-wrap:wrap}.shstat{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:8px 0 12px}.shstat div{background:rgba(127,127,127,.12);border-radius:12px;padding:8px;text-align:center}.shstat b{display:block;font-size:18px}.shstat small{font-size:11px;opacity:.8}' +
      '.shchs{max-height:55vh;overflow:auto;margin:8px 0}.shchs button{display:block;width:100%;text-align:right;padding:10px 12px;margin:4px 0;border-radius:10px;border:1px solid var(--line,#ccc);background:transparent;color:inherit;font:inherit}';
    document.head.appendChild(st);
  }
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  function cover(x, big) {
    var p = PAL[hash(x.title) % PAL.length];
    var box = h('div', { class: 'shc', style: 'background:linear-gradient(155deg,' + p[0] + ',' + p[1] + ')' }, h('b', {}, x.title.replace(/\s*\(.*\)\s*$/, '')), h('i', {}), h('small', {}, x.kind || ''));
    return box;
  }
  function item(t, kind, extra) { var o = { w: 1, key: t, title: t, kind: kind }; if (extra) for (var k in extra) o[k] = extra[k]; return o; }
  function listFor() {
    if (S.tab === 'novels') return D.novels.map(function (n) { return item(n[0], 'رواية', { author: n[1], blurb: n[2] }); });
    if (S.tab === 'stories') return D.stories.map(function (t) { return item(t, 'قصص وحكايات'); }).concat(D.plays.map(function (t) { return item(t, 'مسرحية'); }));
    if (S.tab === 'books') {
      var q = S.q.trim();
      return D.books.filter(function (b) { return (!S.g || b[2] === S.g) && (!q || b[0].indexOf(q) >= 0); }).map(function (b) { return item(b[0], GR[b[2]], { parts: b[1] }); });
    }
    return [];
  }
  function loadCat(more) {
    if (S.busy) return; S.busy = true; S.err = ''; if (!more) { S.docs = []; S.cont = ''; S.done = false; } draw();
    var q = S.q.trim(), req;
    if (q) req = wget({ action: 'query', list: 'search', srsearch: q, srnamespace: 0, srlimit: 30, sroffset: more ? S.docs.length : 0 }).then(function (d) { var r = d.query.search.filter(function (x) { return x.title.indexOf('/') < 0; }).map(function (x) { return item(x.title, 'نص'); }); S.done = d.query.search.length < 30; return r; });
    else req = wget({ action: 'query', list: 'categorymembers', cmtitle: 'تصنيف:' + S.cat, cmlimit: 50, cmtype: 'page|subcat', cmnamespace: '0|14', cmcontinue: more ? S.cont : '' }).then(function (d) {
      S.cont = d.continue ? d.continue.cmcontinue : ''; S.done = !S.cont;
      return d.query.categorymembers.filter(function (x) { return x.ns === 14 || x.title.indexOf('/') < 0; }).map(function (x) { return x.ns === 14 ? { w: 1, cat: x.title.replace(/^[^:]+:/, ''), title: x.title.replace(/^[^:]+:/, ''), kind: 'قسم', key: x.title } : item(x.title, 'نص'); });
    });
    req.then(function (r) { r.forEach(function (x) { S.docs.push(x); }); S.busy = false; draw(); }).catch(function () { S.busy = false; S.err = 'ويكي مصدر مردّش دلوقتي. جرّب تاني.'; draw(); });
  }
  function prog() { return store.get('shelf', { pos: {}, fs: 20 }); }
  function pageText(t) {
    t = t.replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n');
    var paras = t.split(/\n\n/), pages = [], cur = '';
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
  function openBook(x) { S.view = 'book'; S.book = x; S.blurb = x.blurb || ''; S.chs = null; draw(); scrollTo(0, 0);
    wget({ action: 'query', list: 'allpages', apprefix: x.title + '/', apnamespace: 0, aplimit: 500 }).then(function (d) {
      var isCh = function (t) { return /الفصل|الباب|الجزء|\d|[\u0660-\u0669]|[أ-ي]/.test(t) ? 0 : 1; };
      S.chs = d.query.allpages.map(function (p) { return p.title; }).sort(function (a, b) { return a.localeCompare(b, 'ar', { numeric: true }); });
      if (S.view === 'book') draw();
    }).catch(function () { S.chs = []; if (S.view === 'book') draw(); });
  }
  function readCh(i) {
    var x = S.book; S.view = 'read'; S.text = null; S.rerr = ''; S.ci = i; draw();
    var t = S.chs && S.chs.length ? S.chs[i] : x.title;
    wText(t).then(function (txt) { if (txt.length < 40) throw 0; S.pages = pageText(txt); var sv = prog().pos[x.key]; S.pi = sv && sv.ci === i && !S.jump ? Math.min(sv.pi || 0, S.pages.length - 1) : 0; S.jump = 0; S.text = 1; draw(); scrollTo(0, 0); }).catch(function () { S.rerr = 'النص ده ماتحمّلش دلوقتي. جرّب تاني أو افتح فصل تاني.'; draw(); });
  }
  function savePos() { var p = prog(); p.pos[S.book.key] = { ci: S.ci, pi: S.pi, t: S.book.title }; store.set('shelf', p); }
  function move(dir) {
    if (S.pi + dir >= 0 && S.pi + dir < S.pages.length) { S.pi += dir; savePos(); draw(); scrollTo(0, 0); return; }
    var n = S.ci + dir; if (!S.chs || n < 0 || n >= S.chs.length) return; S.jump = 1; savePos(); readCh(n);
  }
  function btn(t, f, main) { return h('button', { type: 'button', class: 'btn' + (main ? ' main' : ''), onclick: f }, t); }
  function tabBtn(id, label) { return h('button', { type: 'button', class: 'subtab', 'aria-pressed': String(S.tab === id), onclick: function () { S.tab = id; S.q = ''; S.g = ''; if (id === 'browse') { S.cat = S.cat || 'روايات'; loadCat(); } else draw(); } }, label); }
  function stats() {
    var nB = D.books.length, nN = D.novels.filter(function (n) { return n[0] !== 'الحجاب'; }).length;
    return h('div', { class: 'shstat' }, h('div', {}, h('b', {}, fmtN(nB)), h('small', {}, 'كتاب متعدد الأجزاء')), h('div', {}, h('b', {}, fmtN(D.novels.length)), h('small', {}, 'رواية')), h('div', {}, h('b', {}, fmtN(D.stories.length + D.plays.length)), h('small', {}, 'قصة ومسرحية')));
  }
  function draw() {
    if (!root) return; css(); var kids = [];
    if (S.view === 'read') {
      var p = prog();
      kids.push(h('div', { class: 'shbar' }, btn('‹ الكتاب', function () { S.view = 'book'; draw(); }),
        h('span', { class: 'note', style: 'margin:0' }, (S.chs && S.chs.length ? 'جزء ' + fmtN(S.ci + 1) + '/' + fmtN(S.chs.length) + ' · ' : '') + (S.text ? 'صفحة ' + fmtN(S.pi + 1) + '/' + fmtN(S.pages.length) : '')),
        h('span', {}, btn('أ−', function () { p.fs = Math.max(14, p.fs - 1); store.set('shelf', p); draw(); }), ' ', btn('أ+', function () { p.fs = Math.min(34, p.fs + 1); store.set('shelf', p); draw(); }))));
      if (S.rerr) kids.push(h('p', { class: 'note' }, S.rerr));
      else if (!S.text) kids.push(h('p', { class: 'note' }, 'بيتحمّل النص…'));
      else {
        if (S.chs && S.chs.length) kids.push(h('p', { class: 'note', style: 'margin:0' }, S.chs[S.ci].split('/').slice(1).join(' › ')));
        kids.push(h('div', { class: 'shtx', style: 'font-size:' + p.fs + 'px' }, S.pages[S.pi]));
        kids.push(h('div', { class: 'shbar' }, btn('‹ اللي فات', function () { move(-1); }), btn('اللي بعده ›', function () { move(1); }, true)));
        kids.push(h('p', { class: 'note' }, 'المصدر: ويكي مصدر العربية (ويكيميديا)، «' + S.book.title + '»، محتوى حر. مكانك بيتحفظ لوحده.'));
      }
    } else if (S.view === 'book') {
      var b = S.book, sv = prog().pos[b.key];
      kids.push(btn('‹ للرف', function () { S.view = 'list'; draw(); }));
      kids.push(h('div', { class: 'shbig' }, cover(b, 1), h('div', {}, h('h3', { style: 'margin:0 0 4px' }, b.title), b.author ? h('p', { class: 'note', style: 'margin:0' }, b.author) : null,
        h('p', { class: 'note', style: 'margin:4px 0' }, b.kind + (S.chs ? (S.chs.length ? ' · ' + fmtN(S.chs.length) + ' جزء' : ' · نص واحد') : '')))));
      kids.push(h('p', { style: 'line-height:1.9' }, b.blurb || (b.kind + ' من ويكي مصدر العربية' + (S.chs && S.chs.length ? '، مقسوم على ' + fmtN(S.chs.length) + ' جزء تقراهم بالترتيب.' : '.'))));
      kids.push(btn(sv ? 'كمّل القراءة (جزء ' + fmtN((sv.ci || 0) + 1) + ')' : 'اقرا جوه الموقع', function () { readCh(sv && S.chs && sv.ci < S.chs.length ? sv.ci : 0); }, true));
      if (S.chs && S.chs.length > 1) kids.push(h('div', { class: 'shchs' }, h('p', { class: 'label' }, 'الفهرس'), S.chs.slice(0, 500).map(function (c, i) { return h('button', { type: 'button', onclick: function () { S.jump = 1; readCh(i); } }, c.split('/').slice(1).join(' › ')); })));
      kids.push(h('p', { class: 'note' }, 'المصدر: ويكي مصدر العربية (ويكيميديا)، محتوى حر.'));
    } else {
      kids.push(stats());
      var inp = h('input', { type: 'search', placeholder: 'دوّر على كتاب', value: S.q, style: 'flex:1;min-width:0' });
      var go = function () { S.q = inp.value; if (S.tab === 'browse') loadCat(); else draw(); };
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
      kids.push(h('div', { class: 'shbar' }, inp, btn('بحث', go, true)));
      kids.push(h('div', { class: 'shl' }, tabBtn('novels', 'روايات'), tabBtn('stories', 'قصص ومسرحيات'), tabBtn('books', 'كتب'), tabBtn('browse', 'كل الأقسام')));
      if (S.tab === 'books') kids.push(h('div', { class: 'shl' }, [h('button', { type: 'button', class: 'subtab', 'aria-pressed': String(!S.g), onclick: function () { S.g = ''; draw(); } }, 'الكل')].concat(Object.keys(GR).map(function (k) { return h('button', { type: 'button', class: 'subtab', 'aria-pressed': String(S.g === k), onclick: function () { S.g = k; draw(); } }, GR[k]); }))));
      if (S.tab === 'browse') kids.push(h('div', { class: 'shl' }, CATS.map(function (c) { return h('button', { type: 'button', class: 'subtab', 'aria-pressed': String(!S.q.trim() && S.cat === c[1]), onclick: function () { S.cat = c[1]; S.q = ''; loadCat(); } }, c[0]); })));
      var items = S.tab === 'browse' ? S.docs : listFor();
      kids.push(h('p', { class: 'note' }, S.tab === 'browse' ? (S.busy && !S.docs.length ? 'بيحمّل…' : S.err || ('معروض ' + fmtN(S.docs.length) + (S.q.trim() ? ' نتيجة بحث' : ' في «' + S.cat + '»') + (S.done ? '' : '، والباقي بـ«المزيد».'))) : 'العدد: ' + fmtN(items.length) + (S.tab === 'books' ? ' (كل كتاب ليه أجزاء تقراها بالترتيب)' : '')));
      kids.push(h('div', { class: 'shg' }, items.map(function (x) {
        return h('button', { type: 'button', class: 'shb', onclick: function () { if (x.cat) { S.cat = x.cat; S.q = ''; loadCat(); } else openBook(x); } }, cover(x), h('span', {}, x.parts ? fmtN(x.parts) + ' جزء' : x.cat ? 'قسم' : x.kind));
      })));
      if (S.tab === 'browse' && !S.done && S.docs.length) kids.push(btn(S.busy ? 'بيحمّل…' : 'المزيد', function () { loadCat(true); }));
      kids.push(h('p', { class: 'note' }, 'كل النصوص من ويكي مصدر العربية (ويكيميديا)، محتوى حر، وبتتحمّل من المصدر وقت الفتح. الأغلفة من عمل التطبيق. الروايات العربية الحديثة محمية بحقوق نشر فمش موجودة هنا.'));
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
