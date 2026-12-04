// وحدة مخطط المحتوى — خط إنتاج للمحتوى: فكرة ← مكتوب ← جاهز ← اتنشر، بتاريخ ومنصة
(function () {
  var KEY = 'mk.planner2';
  var PLAT = ['فيسبوك', 'انستجرام', 'تيك توك', 'يوتيوب', 'لينكدإن'];
  var ST = [{ id: 'idea', t: 'فكرة' }, { id: 'draft', t: 'مكتوب' }, { id: 'ready', t: 'جاهز' }, { id: 'posted', t: 'اتنشر' }];
  var fPlat = 'الكل', fSt = 'الكل';

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function num(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function load() { try { var a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function save(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} }
  function newId() { return 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1000); }
  function stOf(id) { return ST.filter(function (s) { return s.id === id; })[0] || ST[0]; }
  function rerender() {
    try {
      var app = document.getElementById('appview');
      if (app) { var b = app.querySelector('.appbody'); if (b && BUILTIN.myplan) b.replaceChildren(BUILTIN.myplan()); }
    } catch (e) {}
  }
  function dateLabel(d) {
    if (!d) return null;
    var p = d.split('-');
    return num(Number(p[2])) + '/' + num(Number(p[1]));
  }

  function build() {
    var all = load();
    var t = h('input', { type: 'text', class: 'tkin', placeholder: 'فكرة المحتوى (مثال: بوست عن تنظيم الوقت)', 'aria-label': 'فكرة المحتوى' });
    var plat = PLAT[0];
    var platRow = h('div', { class: 'tkprrow plrow' }, PLAT.map(function (p) {
      return h('button', {
        type: 'button', class: 'tkpri', 'aria-pressed': String(p === plat),
        onclick: function () { plat = p; platRow.querySelectorAll('.tkpri').forEach(function (b) { b.setAttribute('aria-pressed', String(b.textContent === p)); }); }
      }, p);
    }));
    var dateIn = h('input', { type: 'date', class: 'tkin tkin-d', 'aria-label': 'تاريخ النشر (اختياري)' });
    var dWrap = h('label', { class: 'tkdate' }, dateIn, h('span', { class: 'tkdlabel' }, 'تاريخ النشر'));
    dateIn.addEventListener('change', function () { dWrap.classList.toggle('has', !!dateIn.value); });

    function add() {
      var title = String(t.value || '').trim();
      if (!title) { try { toast('اكتب فكرة المحتوى الأول'); } catch (e) {} return; }
      var arr = load();
      arr.unshift({ id: newId(), t: title, plat: plat, st: 'idea', date: String(dateIn.value || '') });
      save(arr); rerender();
    }
    function cycle(n) {
      var arr = load();
      arr.forEach(function (x) {
        if (x.id === n.id) {
          var i = ST.map(function (s) { return s.id; }).indexOf(x.st);
          x.st = ST[(i + 1) % ST.length].id;
        }
      });
      save(arr); rerender();
    }
    function del(n) { save(load().filter(function (x) { return x.id !== n.id; })); rerender(); }

    var list = all.filter(function (n) {
      if (fPlat !== 'الكل' && n.plat !== fPlat) return false;
      if (fSt !== 'الكل' && stOf(n.st).t !== fSt) return false;
      return true;
    });
    list.sort(function (a, b) {
      var order = { idea: 0, draft: 1, ready: 2, posted: 3 };
      if (order[a.st] !== order[b.st]) return order[a.st] - order[b.st];
      if (a.date && b.date && a.date !== b.date) return a.date < b.date ? -1 : 1;
      if (a.date && !b.date) return -1;
      if (!a.date && b.date) return 1;
      return 0;
    });

    var counts = {};
    ST.forEach(function (s) { counts[s.id] = all.filter(function (n) { return n.st === s.id; }).length; });

    var platFilter = h('div', { class: 'tkfilter' }, ['الكل'].concat(PLAT).map(function (p) {
      return h('button', { type: 'button', class: 'subtab', 'aria-pressed': String(p === fPlat), onclick: function () { fPlat = p; rerender(); } }, p);
    }));
    var stFilter = h('div', { class: 'tkfilter' }, ['الكل'].concat(ST.map(function (s) { return s.t; })).map(function (s) {
      return h('button', { type: 'button', class: 'subtab', 'aria-pressed': String(s === fSt), onclick: function () { fSt = s; rerender(); } }, s);
    }));

    var rows = list.map(function (n) {
      var st = stOf(n.st);
      return h('div', { class: 'plrowitem st-' + n.st },
        h('div', { class: 'plmain' },
          h('b', {}, n.t),
          h('div', { class: 'tkmeta' },
            h('span', { class: 'tkflag' }, n.plat),
            dateLabel(n.date) ? h('span', { class: 'tkflag' }, dateLabel(n.date)) : null)),
        h('button', { type: 'button', class: 'plst st-' + n.st, onclick: function () { cycle(n); } }, st.t),
        h('button', { type: 'button', class: 'tkdel', 'aria-label': 'حذف', onclick: function () { del(n); } }, 'حذف'));
    });

    return sec('myplan', 'خطة المحتوى', 'من الفكرة للنشر',
      h('div', { class: 'tkgrid' },
        h('div', { class: 'stat' }, h('small', {}, 'أفكار'), h('b', {}, num(counts.idea))),
        h('div', { class: 'stat' }, h('small', {}, 'مكتوب'), h('b', {}, num(counts.draft))),
        h('div', { class: 'stat' }, h('small', {}, 'جاهز'), h('b', {}, num(counts.ready))),
        h('div', { class: 'stat' }, h('small', {}, 'اتنشر'), h('b', {}, num(counts.posted)))),
      h('div', { class: 'tkadd' },
        t,
        h('div', { class: 'tkadd2' }, dWrap, h('button', { type: 'button', class: 'btn', onclick: add }, 'أضف'))),
      h('p', { class: 'label' }, 'المنصة'), platRow,
      h('p', { class: 'label', style: 'margin-top:10px' }, 'الفلترة'), platFilter, stFilter,
      rows.length ? h('div', { class: 'pllist' }, rows) : h('p', { class: 'note' }, 'مفيش محتوى هنا لسه.'),
      h('p', { class: 'note' }, 'دوس على الحالة (فكرة/مكتوب/جاهز/اتنشر) عشان تنقل البوست للمرحلة اللي بعدها.'));
  }

  function install() {
    try {
      if (typeof BUILTIN === 'undefined' || typeof MODULES === 'undefined') return;
      BUILTIN.myplan = build;
      try { TITLES.myplan = 'خطة المحتوى'; } catch (e) {}
      var m = MODULES.planner;
      if (m && m.secs && m.secs.indexOf('myplan') < 0) m.secs.unshift('myplan');
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install);
  else install();
})();
