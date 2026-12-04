// وحدة المهام — قائمة مهام حقيقية: إضافة، أولوية، تاريخ، فلترة، وعدّادات (كلها على الجهاز)
(function () {
  var KEY = 'mk.tasks2';
  var PR = [{ id: 'high', t: 'مهم' }, { id: 'mid', t: 'عادي' }, { id: 'low', t: 'بعدين' }];
  var FILTERS = [{ id: 'open', t: 'المفتوحة' }, { id: 'today', t: 'النهاردة' }, { id: 'late', t: 'المتأخرة' }, { id: 'done', t: 'اللي خلص' }, { id: 'all', t: 'الكل' }];
  var filter = 'open';

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function keyOf(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function num(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function load() { try { var a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function save(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} }
  function newId() { return 't' + Date.now().toString(36) + Math.floor(Math.random() * 1000); }
  function redraw() { try { if (typeof paint === 'function') paint(); var v = document.getElementById('appview'); if (v) v.scrollTop = v.scrollTop; } catch (e) {} }
  function rerender() { try { var app = document.getElementById('appview'); if (app) { var b = app.querySelector('.appbody'); if (b) { var sec = BUILTIN.mytasks(); b.replaceChildren(sec); } } } catch (e) {} }

  function dueLabel(t) {
    if (!t.due) return null;
    var today = keyOf(new Date());
    if (t.due === today) return { t: 'النهاردة', late: false };
    if (t.due < today) return { t: 'متأخرة', late: true };
    var p = t.due.split('-');
    return { t: num(Number(p[2])) + '/' + num(Number(p[1])), late: false };
  }

  function build() {
    var all = load();
    var today = keyOf(new Date());
    var open = all.filter(function (t) { return !t.done; });
    var late = open.filter(function (t) { return t.due && t.due < today; });
    var todays = open.filter(function (t) { return t.due === today; });
    var doneCount = all.filter(function (t) { return t.done; }).length;

    var list = all.slice();
    if (filter === 'open') list = open;
    else if (filter === 'today') list = todays;
    else if (filter === 'late') list = late;
    else if (filter === 'done') list = all.filter(function (t) { return t.done; });
    var rank = function (p) { return p === 'high' ? 0 : p === 'low' ? 2 : 1; };
    list.sort(function (a, b) {
      if (!!a.done !== !!b.done) return a.done ? 1 : -1;
      if (a.due && b.due && a.due !== b.due) return a.due < b.due ? -1 : 1;
      if (a.due && !b.due) return -1;
      if (!a.due && b.due) return 1;
      return rank(a.pr) - rank(b.pr);
    });

    var title = h('input', { type: 'text', class: 'tkin', placeholder: 'مهمة جديدة (مثال: أدفع فاتورة الكهربا)', 'aria-label': 'اسم المهمة' });
    var due = h('input', { type: 'date', class: 'tkin tkin-d', 'aria-label': 'التاريخ (اختياري)' });
    var dueWrap = h('label', { class: 'tkdate' }, due, h('span', { class: 'tkdlabel' }, 'التاريخ (اختياري)'));
    due.addEventListener('change', function () { dueWrap.classList.toggle('has', !!due.value); });
    var pr = 'mid';
    var prRow = h('div', { class: 'tkprrow' }, PR.map(function (p) {
      return h('button', {
        type: 'button', class: 'tkpri', 'aria-pressed': String(p.id === pr),
        onclick: function (e) {
          pr = p.id;
          prRow.querySelectorAll('.tkpri').forEach(function (b) { b.setAttribute('aria-pressed', String(b.textContent === p.t)); });
        }
      }, p.t);
    }));
    function add() {
      var t = String(title.value || '').trim();
      if (!t) { try { toast('اكتب اسم المهمة الأول'); } catch (e) {} return; }
      var arr = load();
      arr.push({ id: newId(), t: t, due: String(due.value || ''), pr: pr, done: false, at: today });
      save(arr); title.value = ''; due.value = ''; rerender();
    }
    title.addEventListener('keydown', function (e) { if (e.key === 'Enter') add(); });

    function toggle(t) {
      var arr = load();
      arr.forEach(function (x) { if (x.id === t.id) { x.done = !x.done; x.doneAt = x.done ? today : ''; } });
      save(arr); rerender();
    }
    function del(t) {
      save(load().filter(function (x) { return x.id !== t.id; })); rerender();
    }

    var rows = list.map(function (t) {
      var d = dueLabel(t);
      return h('div', { class: 'tkrow' + (t.done ? ' done' : '') },
        h('button', { type: 'button', class: 'tkchk', 'aria-pressed': String(!!t.done), 'aria-label': 'تم', onclick: function () { toggle(t); } }, t.done ? '✓' : ''),
        h('div', { class: 'tkmain' },
          h('b', {}, t.t),
          h('div', { class: 'tkmeta' },
            t.pr === 'high' ? h('span', { class: 'tkflag high' }, 'مهم') : null,
            t.pr === 'low' ? h('span', { class: 'tkflag low' }, 'بعدين') : null,
            d ? h('span', { class: 'tkflag' + (d.late ? ' late' : '') }, d.t) : null)),
        h('button', { type: 'button', class: 'tkdel', 'aria-label': 'حذف', onclick: function () { del(t); } }, 'حذف'));
    });

    var counts = h('div', { class: 'tkgrid' },
      h('div', { class: 'stat' }, h('small', {}, 'مفتوحة'), h('b', {}, num(open.length))),
      h('div', { class: 'stat' }, h('small', {}, 'النهاردة'), h('b', {}, num(todays.length))),
      h('div', { class: 'stat' }, h('small', {}, 'متأخرة'), h('b', {}, num(late.length))),
      h('div', { class: 'stat' }, h('small', {}, 'خلصت'), h('b', {}, num(doneCount))));

    var frow = h('div', { class: 'tkfilter' }, FILTERS.map(function (f) {
      return h('button', {
        type: 'button', class: 'subtab', 'aria-pressed': String(f.id === filter),
        onclick: function () { filter = f.id; rerender(); }
      }, f.t);
    }));

    return sec('mytasks', 'مهامي', 'قايمة واحدة لكل اللي وراك',
      counts,
      h('div', { class: 'tkadd' }, title, h('div', { class: 'tkadd2' }, dueWrap, prRow, h('button', { type: 'button', class: 'btn', onclick: add }, 'أضف'))),
      frow,
      rows.length ? h('div', { class: 'tklist' }, rows) : h('p', { class: 'note' }, filter === 'done' ? 'لسه مفيش مهام خلصت.' : 'مفيش مهام هنا. أضف واحدة من فوق.'),
      h('p', { class: 'note' }, 'كل المهام على جهازك بس — من غير حساب ومن غير سيرفر.'));
  }

  function install() {
    try {
      if (typeof BUILTIN === 'undefined' || typeof MODULES === 'undefined') return;
      BUILTIN.mytasks = build;
      try { TITLES.mytasks = 'مهامي'; } catch (e) {}
      var m = MODULES.tasks;
      if (m && m.secs && m.secs.indexOf('mytasks') < 0) m.secs.unshift('mytasks');
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install);
  else install();
})();
