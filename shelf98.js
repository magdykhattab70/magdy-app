// v98: رف الكتب العربي. كل النصوص من ويكي مصدر العربية (ويكيميديا، محتوى حر)، بتتحمّل وقت الفتح من الـAPI، والغلاف من عمل التطبيق.
(function () {
  'use strict';
  var D = window.SHELF_DATA || { books: [], novels: [], stories: [], plays: [], stats: {} };
  var WA = 'https://ar.wikisource.org/w/api.php?origin=*&format=json&';
  var NK = { n: 'رواية', d: 'رواية بوليسية', s: 'خيال علمي' };
  var NG = { n: 'روايات', d: 'بوليسية', s: 'خيال علمي' };
  var HF = 'https://datasets-server.huggingface.co/filter?dataset=Bayanat-Labs%2Fopen-arabic-books&config=chapters&split=train&where=';
  var GR = { m: 'مجلات ودوريات', d: 'دين وفقه وحديث', h: 'تاريخ وسير', a: 'أدب', o: 'كتب متنوعة' };
  var PAL = [['#1f6f5b', '#0e3b30'], ['#8a5a2b', '#43280f'], ['#3f5aa0', '#1c2a58'], ['#8c3b57', '#4a1a2c'], ['#5b4a99', '#2a2058'], ['#2f7d8a', '#123f47'], ['#7a6a22', '#3a3210'], ['#a0452f', '#541f12']];
  var S = { tab: 'novels', g: '', cat: 'روايات', q: '', docs: [], cont: '', done: true, busy: false, err: '', view: 'list', book: null, chs: [], ci: 0, pages: [], pi: 0, text: null, rerr: '', loadedFor: '' };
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
    if (S.tab === 'novels') {
      var qn = S.q.trim(), a = [];
      D.novels.forEach(function (n) { a.push(item(n[0], 'رواية', { author: n[1], lic: n[2], g: 'n' })); });
      (window.HINDAWI || []).forEach(function (n) { a.push(item(n[1], NK[n[3]] + (n[6] ? ' مترجمة' : ''), { key: 'h' + n[0], hid: n[0], author: n[2], nch: n[4], words: n[5], lk: n[7], g: n[3] })); });
      return a.filter(function (x) { return (!S.g || x.g === S.g) && (!qn || (x.title + ' ' + (x.author || '')).indexOf(qn) >= 0); });
    }
    if (S.tab === 'stories') return D.stories.map(function (t) { return item(t[0], 'قصص وحكايات', { lic: t[1] }); }).concat(D.plays.map(function (t) { return item(t[0], 'مسرحية', { lic: t[1] }); }));
    if (S.tab === 'books') {
      var q = S.q.trim();
      return D.books.filter(function (b) { return (!S.g || b[2] === S.g) && (!q || b[0].indexOf(q) >= 0); }).map(function (b) { return item(b[0], GR[b[2]], { parts: b[1], lic: b[3] }); });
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
  function readCh(i) {
    var x = S.book; S.view = 'read'; S.text = null; S.rerr = ''; S.ci = i; draw();
    var t = S.chs && S.chs.length ? S.chs[i] : x.title;
    (x.hid ? Promise.resolve(S.hrows && S.hrows[i] ? S.hrows[i].text_raw : '') : wText(t)).then(function (txt) { if (txt.length < 40) throw 0; S.pages = pageText(txt, !!x.hid); var sv = prog().pos[x.key]; S.pi = sv && sv.ci === i && !S.jump ? Math.min(sv.pi || 0, S.pages.length - 1) : 0; S.jump = 0; S.text = 1; draw(); scrollTo(0, 0); }).catch(function () { S.rerr = 'النص ده ماتحمّلش دلوقتي. جرّب تاني أو افتح فصل تاني.'; draw(); });
  }
  function savePos() { var p = prog(); p.pos[S.book.key] = { ci: S.ci, pi: S.pi, t: S.book.title }; store.set('shelf', p); }
  function move(dir) {
    if (S.pi + dir >= 0 && S.pi + dir < S.pages.length) { S.pi += dir; savePos(); draw(); scrollTo(0, 0); return; }
    var n = S.ci + dir; if (!S.chs || n < 0 || n >= S.chs.length) return; S.jump = 1; savePos(); readCh(n);
  }
  function btn(t, f, main) { return h('button', { type: 'button', class: 'btn' + (main ? ' main' : ''), onclick: f }, t); }
  function tabBtn(id, label) { return h('button', { type: 'button', class: 'subtab', 'aria-pressed': String(S.tab === id), onclick: function () { S.tab = id; S.q = ''; S.g = ''; draw(); } }, label); }
  function stats() {
    var nB = D.books.length, nN = D.novels.length + (window.HINDAWI || []).length;
    return h('div', { class: 'shstat' }, h('div', {}, h('b', {}, fmtN(nB)), h('small', {}, 'كتاب متعدد الأجزاء')), h('div', {}, h('b', {}, fmtN(nN)), h('small', {}, 'رواية')), h('div', {}, h('b', {}, fmtN(D.stories.length + D.plays.length)), h('small', {}, 'قصة ومسرحية')));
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
        kids.push(h('p', { class: 'note' }, (S.book.hid ? 'المصدر: مؤسسة هنداوي، «' + S.book.title + '»، hindawi.org/books/' + S.book.hid + '، الترخيص في صفحة الكتاب. مكانك بيتحفظ لوحده.' : 'المصدر: ويكي مصدر العربية (ويكيميديا)، «' + S.book.title + '»، محتوى حر. مكانك بيتحفظ لوحده.')));
      }
    } else if (S.view === 'book') {
      var b = S.book, sv = prog().pos[b.key];
      kids.push(btn('‹ للرف', function () { S.view = 'list'; draw(); }));
      kids.push(h('div', { class: 'shbig' }, cover(b, 1), h('div', {}, h('h3', { style: 'margin:0 0 4px' }, b.title), b.author ? h('p', { class: 'note', style: 'margin:0' }, b.author) : null,
        h('p', { class: 'note', style: 'margin:4px 0' }, b.kind + (S.chs ? (S.chs.length ? ' · ' + fmtN(S.chs.length) + ' جزء' : ' · نص واحد') : ' · بنجهّز الفهرس…')))));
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
      if (S.tab === 'books') kids.push(h('div', { class: 'shl' }, [h('button', { type: 'button', class: 'subtab', 'aria-pressed': String(!S.g), onclick: function () { S.g = ''; draw(); } }, 'الكل')].concat(Object.keys(GR).map(function (k) { return h('button', { type: 'button', class: 'subtab', 'aria-pressed': String(S.g === k), onclick: function () { S.g = k; draw(); } }, GR[k]); }))));
      var items = listFor();
      kids.push(h('p', { class: 'note' }, 'العدد: ' + fmtN(items.length) + (S.tab === 'books' ? ' (كل كتاب ليه أجزاء تقراها بالترتيب)' : '')));
      kids.push(h('div', { class: 'shg' }, items.map(function (x) {
        return h('button', { type: 'button', class: 'shb', onclick: function () { openBook(x); } }, cover(x), h('span', {}, x.parts ? fmtN(x.parts) + ' جزء' : x.nch ? fmtN(x.nch) + ' جزء' : x.kind));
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
