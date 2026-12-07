/* v229 */
// فهرس المكتبة — فهرس كامل لكتب المكتبة الحرة: بحث ذكي، فئات، مؤلفين، ترتيب، وكتاب النهاردة
(function () {
  var KEY = 'mk.libcat';
  var q = '', cat = 'كل الكتب', auth = '', sort = 'title';

  function num(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function norm(s) {
    return String(s || '')
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }
  function books() {
    try { return (typeof LIBRARY !== 'undefined' && Array.isArray(LIBRARY)) ? LIBRARY : []; } catch (e) { return []; }
  }
  function todaySeed() {
    var d = new Date();
    return d.getFullYear() * 372 + (d.getMonth() + 1) * 31 + d.getDate();
  }
  function dayBook(list) {
    if (!list.length) return null;
    return list[todaySeed() % list.length];
  }
  function saved() {
    try { var o = JSON.parse(localStorage.getItem(KEY) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; }
  }
  function setSaved(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }

  // يفتح الكتاب في قارئ المكتبة نفسه: يروح لتطبيق المكتبة وبعدها يدوس زرار الكتاب
  function openBook(title) {
    try {
      if (typeof openApp === 'function') openApp('reading');
      var tries = 0, tabbed = 0;
      (function look() {
        tries++;
        var app = document.getElementById('appview') || document.getElementById('sections');
        var cards = app ? [].slice.call(app.querySelectorAll('#reading .goal')) : [];
        for (var i = 0; i < cards.length; i++) {
          var b = cards[i].querySelector('b');
          if (b && b.textContent.trim() === title) {
            var btns = [].slice.call(cards[i].querySelectorAll('button')).filter(function (x) { return x.textContent.indexOf('اقرا') >= 0; });
            if (btns.length) { btns[0].click(); return; }
          }
        }
        // مش لاقي كارت الكتاب؟ نروح لتاب «القراءة» جوه تطبيق المكتبة
        if (!cards.length && tabbed < 3) {
          var tabs = [].slice.call(document.querySelectorAll('#appview .subtabs button'));
          var rt = tabs.filter(function (x) { return x.textContent.trim() === 'القراءة'; })[0];
          if (rt) { tabbed++; rt.click(); }
        }
        if (tries < 16) setTimeout(look, 180);
        else { try { toast('افتح تبويب «القراءة» واختار الكتاب من هناك'); } catch (e) {} }
      })();
    } catch (e) {}
  }

  function build() {
    var all = books();
    if (!all.length) return sec('libcat', 'فهرس المكتبة', 'كل الكتب في مكان واحد', h('p', { class: 'note' }, 'الفهرس لسه بيتحمّل. افتح التطبيق تاني بعد شوية.'));

    var cats = Array.from(new Set(all.map(function (b) { return b.c; })));
    var authors = Array.from(new Set(all.map(function (b) { return b.a; })));

    function match(b) {
      if (cat !== 'كل الكتب' && b.c !== cat) return false;
      if (auth && b.a !== auth) return false;
      if (q) {
        var hay = norm(b.t + ' ' + b.a + ' ' + b.c);
        var words = norm(q).split(' ').filter(Boolean);
        for (var i = 0; i < words.length; i++) { if (hay.indexOf(words[i]) < 0) return false; }
      }
      return true;
    }

    function cmp(a, b) {
      if (sort === 'author') { var r = a.a.localeCompare(b.a, 'ar'); if (r) return r; }
      if (sort === 'chapters') {
        var ca = (a.ch && a.ch.length) || 0, cb = (b.ch && b.ch.length) || 0;
        if (ca !== cb) return cb - ca;
      }
      return a.t.localeCompare(b.t, 'ar');
    }
    var list = all.filter(match).sort(cmp);

    var withCh = all.filter(function (b) { return b.ch && b.ch.length; }).length;
    var day = dayBook(all);
    var seen = saved();

    function rerender() {
      try {
        var app = document.getElementById('appview');
        if (app) { var b = app.querySelector('.appbody'); if (b && BUILTIN.libcat) b.replaceChildren(BUILTIN.libcat()); }
      } catch (e) {}
    }

    var sIn = h('input', { type: 'text', class: 'tkin', value: q, placeholder: 'اسم كتاب أو مؤلف أو فئة', 'aria-label': 'بحث في الفهرس' });
    sIn.addEventListener('input', function () {
      q = sIn.value;
      var box = document.getElementById('lcList');
      if (box) box.replaceChildren.apply(box, rows());
      var cnt = document.getElementById('lcCount');
      if (cnt) cnt.textContent = 'النتايج: ' + num(all.filter(match).length) + ' كتاب';
    });

    function rows() {
      var cur = all.filter(match).sort(cmp);
      if (!cur.length) return [h('p', { class: 'note' }, 'مفيش كتاب بالاسم ده. جرّب كلمة أقصر أو اختار «كل الكتب».')];
      return cur.map(function (b) {
        var chs = (b.ch && b.ch.length) || 0;
        return h('div', { class: 'goal lc-item' },
          h('div', { class: 'goalhead' },
            h('b', {}, b.t),
            h('span', { class: 'lc-badge' }, b.c)),
          h('p', { class: 'note' }, b.a + (chs ? ' · ' + num(chs) + ' أجزاء' : ' · كتاب كامل') + ' · ' + b.lic),
          h('div', { class: 'lc-row' },
            h('button', { type: 'button', class: 'btn main', onclick: function () { openBook(b.t); } }, 'اقرا جوه التطبيق'),
            h('button', { type: 'button', class: 'btn', onclick: function () { auth = (auth === b.a ? '' : b.a); rerender(); } }, auth === b.a ? 'شيل فلتر المؤلف' : 'كتب ' + b.a)));
      });
    }

    var catChips = h('div', { class: 'tkfilter' }, ['كل الكتب'].concat(cats).map(function (c) {
      var n = c === 'كل الكتب' ? all.length : all.filter(function (b) { return b.c === c; }).length;
      return h('button', {
        type: 'button', class: 'subtab', 'aria-pressed': String(c === cat),
        onclick: function () { cat = c; auth = ''; rerender(); }
      }, c + ' ' + num(n));
    }));

    var sortChips = h('div', { class: 'tkfilter' }, [
      { id: 'title', t: 'بالاسم' }, { id: 'author', t: 'بالمؤلف' }, { id: 'chapters', t: 'بأكبر كتاب' }
    ].map(function (s) {
      return h('button', { type: 'button', class: 'subtab', 'aria-pressed': String(sort === s.id), onclick: function () { sort = s.id; rerender(); } }, s.t);
    }));

    var topAuthors = authors.slice(0, 6);
    var authChips = h('div', { class: 'tkfilter lc-wraps' }, topAuthors.map(function (a) {
      return h('button', {
        type: 'button', class: 'subtab', 'aria-pressed': String(auth === a),
        onclick: function () { auth = (auth === a ? '' : a); rerender(); }
      }, a);
    }));

    return sec('libcat', 'فهرس المكتبة', 'كتب ويكي مصدر الكاملة — غير رف الكتب',
      h('div', { class: 'tkgrid' },
        h('div', { class: 'stat' }, h('small', {}, 'كتب الفهرس'), h('b', {}, num(all.length))),
        h('div', { class: 'stat' }, h('small', {}, 'مؤلفين'), h('b', {}, num(authors.length))),
        h('div', { class: 'stat' }, h('small', {}, 'فئات'), h('b', {}, num(cats.length))),
        h('div', { class: 'stat' }, h('small', {}, 'بأجزاء'), h('b', {}, num(withCh)))),
      day ? h('div', { class: 'lc-daily' },
        h('p', { class: 'label', style: 'margin:0 0 6px' }, 'كتاب النهاردة'),
        h('div', { class: 'goalhead' }, h('b', {}, day.t), h('span', { class: 'lc-badge' }, day.c)),
        h('p', { class: 'note', style: 'margin:6px 0 8px' }, day.a + ' · ' + day.lic),
        h('div', { class: 'lc-row' },
          h('button', { type: 'button', class: 'btn main', onclick: function () { openBook(day.t); } }, 'اقرا دلوقتي'),
          h('button', { type: 'button', class: 'btn', onclick: function () { seen[day.t] = Date.now(); setSaved(seen); try { toast('اتحفظ في الفهرس'); } catch (e) {} } }, 'علّمه للقراءة'))) : null,
      h('label', { class: 'f' }, 'بحث', sIn),
      h('p', { class: 'label', style: 'margin-top:8px' }, 'الفئة'), catChips,
      h('p', { class: 'label', style: 'margin-top:8px' }, 'المؤلف'), authChips,
      h('p', { class: 'label', style: 'margin-top:8px' }, 'الترتيب'), sortChips,
      auth ? h('p', { class: 'note' }, 'فلتر المؤلف شغال: ' + auth + ' — دوس عليه تاني عشان تشيله.') : null,
      h('p', { class: 'note', id: 'lcCount' }, 'النتايج: ' + num(list.length) + ' كتاب'),
      h('div', { id: 'lcList' }, rows()),
      h('p', { class: 'note' }, 'الفهرس ده فيه بس الكتب اللي ليها نص كامل على ويكي مصدر (' + num(all.length) + ' كتاب). تبويب «رف الكتب» أوسع: بيضم كمان روايات هنداوي وقصص ومسرحيات، عشان كده عدده أكبر — كل رقم بيخص المكان اللي هو فيه.'),
      h('p', { class: 'note' }, 'كل النصوص من ويكي مصدر العربية (ملكية عامة). بتفتح في القارئ جوه التطبيق، وبتتحفظ على الجهاز عشان تشتغل من غير نت.'));
  }

  var installed = false;
  function install() {
    if (installed) return;
    try {
      if (typeof BUILTIN === 'undefined' || typeof MODULES === 'undefined') return;
      BUILTIN.libcat = build;
      try { TITLES.libcat = 'فهرس المكتبة'; } catch (e) {}
      var m = MODULES.reading;
      if (m && m.secs && m.secs.indexOf('libcat') < 0) m.secs.unshift('libcat');
      installed = true;
    } catch (e) {}
  }
  function boot() { install(); setTimeout(install, 0); setTimeout(install, 300); setTimeout(install, 1200); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', boot);
})();
