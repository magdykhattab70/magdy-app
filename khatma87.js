// ختمات القرآن — شاشة جديدة بالكامل (v87): رقم الختمة وتواريخها، فهرس الختمات، وقراءة المصحف من جوه التاب.
(function () {
  'use strict';
  var KEY = 'khatmas';
  var TOTAL = 604;

  function perDay() { var w = store.get('wird', { per: '5' }); return Math.max(1, Math.round(num(w.per) || 5)); }
  function iso(d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function fromIso(v) {
    var p = String(v || '').split('-').map(Number);
    if (p.length < 3 || !p[0]) return null;
    return new Date(p[0], p[1] - 1, p[2]);
  }
  function arDate(v) {
    var d = fromIso(v);
    if (!d) return '—';
    return ar(d.getDate()) + ' / ' + ar(d.getMonth() + 1) + ' / ' + ar(d.getFullYear());
  }
  function gapDays(a, b) {
    var x = fromIso(a), y = fromIso(b);
    if (!x || !y) return 0;
    return Math.max(0, Math.round((y - x) / 86400000));
  }

  function state() {
    var s = store.get(KEY, null);
    if (s && s.list && s.list.length) return s;
    // ترحيل من الورد القديم عشان التقدم ما يضيعش
    var w = store.get('wird', { done: 0, per: '5' });
    var done = Math.round(num(w.done) || 0);
    var pos = done % TOTAL, n = Math.floor(done / TOTAL) + 1;
    s = { list: [{ n: n, start: today(), end: null, pos: pos }] };
    store.set(KEY, s);
    return s;
  }
  function save(s) { store.set(KEY, s); }
  function current(s) { return s.list[s.list.length - 1]; }

  function build() {
    var s = state();
    var box = h('div', {});
    var reading = false;
    var page = 1;

    function openReader() {
      var k = current(s);
      reading = true;
      page = Math.min(TOTAL, Math.max(1, (k.pos || 0) + 1));
      draw();
    }

    function readerView(k) {
      var parts = mushafPageHTML(page);
      var inK = page <= (k.pos || 0);
      var body = h('div', { class: 'mbody' },
        ...parts.map(function (x) {
          if (x.t === 'surah') return h('div', { class: 'surah' }, x.x);
          if (x.t === 'bism') return h('div', { class: 'bism' }, x.x);
          return h('p', { class: 'ayat', lang: 'ar', style: 'font-size:24px' }, x.x);
        }));
      return h('div', {},
        h('div', { class: 'cnt', style: 'justify-content:space-between;margin-bottom:6px' },
          h('button', { type: 'button', class: 'btn', onclick: function () { reading = false; draw(); } }, '‹ رجوع للختمة'),
          h('span', { class: 'note', style: 'margin:0' }, 'ختمة ' + fmt(k.n) + ' · صفحة ' + fmt(page) + ' من ' + fmt(TOTAL))),
        h('div', { class: 'mpage' },
          h('div', { class: 'mhead' }, h('span', {}, 'سُورَةُ ' + mushafSurahOf(page)), h('span', {}, 'الجزء ' + fmt(juzOf(page)))),
          body,
          h('div', { class: 'mfoot' }, fmt(page))),
        h('div', { class: 'readnav' },
          h('button', { type: 'button', class: 'btn', onclick: function () { page = Math.min(TOTAL, page + 1); draw(); } }, 'التالية ›'),
          h('button', { type: 'button', class: 'btn main', onclick: function () {
            if (page > (k.pos || 0)) { k.pos = page; save(s); credit('wird', k.pos >= TOTAL); }
            page = Math.min(TOTAL, page + 1); draw();
          } }, 'خلصت الصفحة دي'),
          h('button', { type: 'button', class: 'btn', onclick: function () { page = Math.max(1, page - 1); draw(); } }, '‹ السابقة')),
        h('p', { class: 'note' }, inK ? 'الصفحة دي محسوبة ضمن اللي خلصته.' : 'لسه ما وصلتش للصفحة دي في الختمة — اضغط «خلصت الصفحة دي» بعد ما تقراها.'),
        h('p', { class: 'note' }, 'نص القرآن (الرسم العثماني) من ', link('https://tanzil.net', 'Tanzil Project'), '، النسخة ١٫١، ترخيص CC BY 3.0، من غير تعديل.'));
    }

    function listView(k) {
      var pos = Math.min(TOTAL, Math.max(0, k.pos || 0));
      var pct = Math.round(pos / TOTAL * 100);
      var per = perDay();
      var leftDays = Math.ceil((TOTAL - pos) / per);
      var doneCount = s.list.filter(function (x) { return x.end; }).length;
      var st = function (l, v) { return h('div', { class: 'stat' }, h('small', {}, l), h('b', {}, v)); };

      var history = s.list.slice().reverse().map(function (x) {
        var running = !x.end;
        return h('div', { class: 'row' },
          h('b', {}, 'ختمة ' + fmt(x.n)),
          h('span', {}, 'من ' + arDate(x.start) + (x.end ? ' إلى ' + arDate(x.end) : ' · شغالة دلوقتي')),
          h('span', { style: 'font-weight:700;color:' + (running ? 'var(--teal-d)' : 'var(--ink3)') },
            '· ' + (running ? 'لسه' : 'خلصت في ' + fmt(gapDays(x.start, x.end)) + ' يوم')));
      });

      return h('div', {},
        h('p', { class: 'label' }, 'الختمة الحالية'),
        h('h2', {}, 'ختمة رقم ' + fmt(k.n)),
        h('div', { class: 'grid' },
          st('بدأت', arDate(k.start)),
          st('وصلت لصفحة', fmt(pos) + ' من ' + fmt(TOTAL))),
        h('div', { class: 'bar', role: 'img', 'aria-label': 'التقدم ' + pct + ' في المية' }, h('span', { style: 'width:' + pct + '%' })),
        h('p', { class: 'note' }, 'خلصت ' + fmt(pct) + '٪ · على ورد ' + fmt(per) + ' صفحة في اليوم، فاضل حوالي ' + fmt(leftDays) + ' يوم.'),
        h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;margin:10px 0' },
          h('button', { type: 'button', class: 'btn main', onclick: openReader }, pos >= TOTAL ? 'اقرا من الأول' : 'متابعة من حيث وقفت'),
          h('button', { type: 'button', class: 'btn', onclick: function () {
            var before = pos;
            k.pos = Math.min(TOTAL, pos + per);
            if (k.pos !== before) { k.date = today(); save(s); credit('wird', k.pos >= TOTAL); }
            draw();
          } }, 'خلصت ورد النهاردة (' + fmt(per) + ' صفحة)')),
        k.date === today() ? h('p', { class: 'note' }, '✓ ورد النهاردة متسجل.') : null,
        pos >= TOTAL ? h('div', {},
          h('p', { class: 'note' }, 'وصلت لآخر المصحف — اضغط الزرار ده عشان تقفل الختمة وتبدأ واحدة جديدة.'),
          h('button', { type: 'button', class: 'btn main wide', onclick: function () {
            k.end = today(); k.pos = TOTAL;
            s.list.push({ n: (k.n || 1) + 1, start: today(), end: null, pos: 0 });
            save(s); draw();
          } }, 'خلصت الختمة وابدأ ختمة ' + fmt((k.n || 1) + 1))) : null,
        h('p', { class: 'label', style: 'margin-top:16px' }, 'فهرس الختمات'),
        h('div', { class: 'grid' },
          st('ختمات خلصتها', fmt(doneCount)),
          st('كل الختمات', fmt(s.list.length))),
        ...history,
        h('p', { class: 'note' }, 'كل ختمة ليها تاريخ بداية، وتاريخ نهاية بيتسجل لما تقفلها. الفهرس بيفضل على جهازك.'));
    }

    function draw() {
      var k = current(s);
      box.replaceChildren(reading ? readerView(k) : listView(k));
    }
    draw();
    return sec('wird', 'ختماتي', 'رقم الختمة وتواريخها، وقراءة المصحف من هنا', box);
  }

  function install() {
    if (typeof BUILTIN !== 'object') return false;
    BUILTIN.wird = build;
    if (typeof TITLES === 'object') TITLES.wird = 'القرآن';
    return true;
  }
  if (!install()) { setTimeout(install, 300); setTimeout(install, 1200); }
  window.addEventListener('load', install);
})();
