// وحدة الملاحظات والتذكير — ملاحظات بعنوان ونص، تثبيت، بحث، وتذكير بتاريخ ووقت
(function () {
  var KEY = 'mk.notes2';
  var SEEN = 'mk.notes2.seen';
  var q = '';

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function num(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function load() { try { var a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function save(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} }
  function newId() { return 'n' + Date.now().toString(36) + Math.floor(Math.random() * 1000); }
  function nowKey() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function MONTHS() { return ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']; }
  function remLabel(rem) {
    if (!rem) return null;
    var p = rem.split('T'), d = p[0].split('-'), t = (p[1] || '').split(':');
    var s = num(Number(d[2])) + ' ' + MONTHS()[Number(d[1]) - 1];
    if (t[0]) s += ' · ' + num(Number(t[0])) + ':' + (t[1] || '00');
    return s;
  }
  function rerender() {
    try {
      var app = document.getElementById('appview');
      if (app) { var b = app.querySelector('.appbody'); if (b && BUILTIN.mynotes) b.replaceChildren(BUILTIN.mynotes()); return; }
      if (typeof rebuildSection === 'function') rebuildSection('notes');
      if (typeof paint === 'function') paint();
    } catch (e) {}
  }

  function build() {
    var all = load();
    var t = h('input', { type: 'text', class: 'tkin', placeholder: 'عنوان الملاحظة', 'aria-label': 'عنوان الملاحظة' });
    var body = h('textarea', { class: 'tkin ntarea', rows: 3, placeholder: 'اكتب اللي عايز تفتكره...', 'aria-label': 'نص الملاحظة' });
    var remD = h('input', { type: 'date', class: 'tkin tkin-d', 'aria-label': 'تاريخ التذكير (اختياري)' });
    var remT = h('input', { type: 'time', class: 'tkin tkin-d', 'aria-label': 'وقت التذكير (اختياري)' });
    var dWrap = h('label', { class: 'tkdate' }, remD, h('span', { class: 'tkdlabel' }, 'تاريخ التذكير'));
    var tWrap = h('label', { class: 'tkdate' }, remT, h('span', { class: 'tkdlabel' }, 'وقت التذكير'));
    remD.addEventListener('change', function () { dWrap.classList.toggle('has', !!remD.value); });
    remT.addEventListener('change', function () { tWrap.classList.toggle('has', !!remT.value); });

    function add() {
      var title = String(t.value || '').trim(), text = String(body.value || '').trim();
      if (!title && !text) { try { toast('اكتب عنوان أو نص الأول'); } catch (e) {} return; }
      var rem = remD.value ? (remD.value + 'T' + (remT.value || '09:00')) : '';
      var arr = load();
      arr.unshift({ id: newId(), t: title || 'ملاحظة', body: text, pin: false, rem: rem, at: nowKey() });
      save(arr); rerender();
    }
    function togglePin(n) { var a = load(); a.forEach(function (x) { if (x.id === n.id) x.pin = !x.pin; }); save(a); rerender(); }
    function del(n) { save(load().filter(function (x) { return x.id !== n.id; })); rerender(); }

    var list = all.filter(function (n) {
      if (!q) return true;
      var s = (n.t + ' ' + n.body).toLowerCase();
      return s.indexOf(q.toLowerCase()) >= 0;
    });
    list.sort(function (a, b) {
      if (!!a.pin !== !!b.pin) return a.pin ? -1 : 1;
      return String(b.at).localeCompare(String(a.at));
    });

    var rows = list.map(function (n) {
      var due = n.rem && n.rem <= nowKey();
      return h('div', { class: 'ntrow' + (n.pin ? ' pinned' : '') },
        h('div', { class: 'nthead' },
          h('b', {}, n.t),
          h('div', { class: 'ntacts' },
            h('button', { type: 'button', class: 'ntbtn', 'aria-pressed': String(!!n.pin), onclick: function () { togglePin(n); } }, n.pin ? 'مثبتة' : 'تثبيت'),
            h('button', { type: 'button', class: 'ntbtn del', onclick: function () { del(n); } }, 'حذف'))),
        n.body ? h('p', { class: 'ntbody' }, n.body) : null,
        n.rem ? h('span', { class: 'tkflag' + (due ? ' late' : '') }, 'تذكير: ' + remLabel(n.rem)) : null);
    });

    var search = h('input', { type: 'search', class: 'tkin', placeholder: 'دوّر في الملاحظات', 'aria-label': 'بحث', value: q });
    search.addEventListener('input', function () {
      q = search.value;
      var v = document.getElementById('appview');
      if (v) { var b = v.querySelector('.appbody'); if (b) { b.replaceChildren(BUILTIN.mynotes()); var s2 = b.querySelector('input[type=search]'); if (s2) { s2.focus(); s2.setSelectionRange(s2.value.length, s2.value.length); } } }
    });

    var dueNow = all.filter(function (n) { return n.rem && n.rem <= nowKey(); });
    return sec('mynotes', 'ملاحظاتي', 'اكتب، ثبّت، وفكّرني',
      dueNow.length ? h('div', { class: 'callout' }, 'عندك ' + num(dueNow.length) + ' تذكير فات موعده: ' + dueNow.map(function (n) { return n.t; }).join(' · ')) : null,
      h('div', { class: 'tkadd' },
        t,
        body,
        h('div', { class: 'tkadd2' }, dWrap, tWrap, h('button', { type: 'button', class: 'btn', onclick: add }, 'احفظ'))),
      h('div', { class: 'ntsearch' }, search),
      rows.length ? h('div', { class: 'ntlist' }, rows) : h('p', { class: 'note' }, q ? 'مفيش ملاحظات فيها الكلمة دي.' : 'مفيش ملاحظات لسه.'),
      h('p', { class: 'note' }, 'كل الملاحظات على جهازك بس.'));
  }

  // تنبيه مرة واحدة عند فتح التطبيق لو فيه تذكير فات موعده
  function checkReminders() {
    try {
      var seen = {};
      try { seen = JSON.parse(localStorage.getItem(SEEN) || '{}') || {}; } catch (e) { seen = {}; }
      var due = load().filter(function (n) { return n.rem && n.rem <= nowKey() && !seen[n.id]; });
      if (!due.length) return;
      due.forEach(function (n) { seen[n.id] = 1; });
      try { localStorage.setItem(SEEN, JSON.stringify(seen)); } catch (e) {}
      var msg = 'تذكير: ' + due[0].t + (due.length > 1 ? ' (+' + num(due.length - 1) + ')' : '');
      if (typeof toast === 'function') toast(msg);
    } catch (e) {}
  }

  function install() {
    try {
      if (typeof BUILTIN === 'undefined' || typeof MODULES === 'undefined') return;
      BUILTIN.mynotes = build;
      try { TITLES.mynotes = 'ملاحظاتي'; } catch (e) {}
      var m = MODULES.notes;
      if (m && m.secs && m.secs.indexOf('mynotes') < 0) m.secs.unshift('mynotes');
      setTimeout(checkReminders, 1200);
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install);
  else install();
})();
