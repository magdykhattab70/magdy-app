// وحدة التقويم — شهر كامل + أحداث لكل يوم + نظرة على اللي جاي (كل البيانات على الجهاز)
(function () {
  var KEY = 'mk.events';
  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var WEEK = ['الأحد', 'الاتنين', 'الثلاثا', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
  var HEAD = ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'];

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function keyOf(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function num(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function load() { try { var o = JSON.parse(localStorage.getItem(KEY) || '{}'); return (o && typeof o === 'object') ? o : {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function hijri(d) { try { return new Intl.DateTimeFormat('ar-EG-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(d); } catch (e) { return ''; } }
  function parseKey(k) { var p = String(k).split('-'); return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2])); }
  function newId() { return 'e' + Date.now().toString(36) + Math.floor(Math.random() * 1000); }

  var view = new Date(); view.setDate(1);
  var sel = (typeof today === 'function') ? today() : keyOf(new Date());

  function redraw() {
    try { if (typeof rebuildSection === 'function') rebuildSection('calendar'); if (typeof paint === 'function') paint(); } catch (e) {}
  }

  function eventRow(ev, k) {
    return h('div', { class: 'evrow' },
      h('div', { class: 'evmain' },
        h('b', {}, ev.t || 'بدون عنوان'),
        ev.time ? h('span', { class: 'evtime' }, ev.time) : null),
      h('button', {
        type: 'button', class: 'evdel', 'aria-label': 'حذف', onclick: function () {
          var map = load(); var list = (map[k] || []).filter(function (x) { return x.id !== ev.id; });
          if (list.length) map[k] = list; else delete map[k];
          save(map); redraw();
        }
      }, 'حذف'));
  }

  function dayPanel(map) {
    var d = parseKey(sel);
    var list = (map[sel] || []).slice().sort(function (a, b) { return String(a.time || '').localeCompare(String(b.time || '')); });
    var title = h('input', { type: 'text', class: 'evin', placeholder: 'اسم الحدث (مثال: دكتور الأسنان)', 'aria-label': 'اسم الحدث' });
    var time = h('input', { type: 'time', class: 'evin evin-t', 'aria-label': 'الوقت (اختياري)' });
    var timeWrap = h('label', { class: 'tkdate evdate' }, time, h('span', { class: 'tkdlabel' }, 'الوقت (اختياري)'));
    time.addEventListener('change', function () { timeWrap.classList.toggle('has', !!time.value); });
    function add() {
      var t = String(title.value || '').trim(); if (!t) { try { toast('اكتب اسم الحدث الأول'); } catch (e) {} return; }
      var m = load(); var k = sel; if (!m[k]) m[k] = [];
      m[k].push({ id: newId(), t: t, time: String(time.value || '') });
      save(m); redraw();
    }
    return h('div', { class: 'daybox' },
      h('div', { class: 'dayhead' },
        h('b', {}, WEEK[d.getDay()] + ' ' + num(d.getDate()) + ' ' + MONTHS[d.getMonth()]),
        hijri(d) ? h('span', { class: 'hij' }, hijri(d)) : null),
      list.length ? h('div', { class: 'evlist' }, list.map(function (ev) { return eventRow(ev, sel); }))
        : h('p', { class: 'note' }, 'مفيش أحداث في اليوم ده.'),
      h('div', { class: 'evadd' }, title, timeWrap, h('button', { type: 'button', class: 'btn', onclick: add }, 'أضف')));
  }

  function upcoming(map) {
    var out = [], now = new Date();
    for (var i = 0; i < 14 && out.length < 6; i++) {
      var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
      var k = keyOf(d);
      var list = (map[k] || []).slice().sort(function (a, b) { return String(a.time || '').localeCompare(String(b.time || '')); });
      list.forEach(function (ev) { out.push({ d: d, ev: ev, k: k }); });
    }
    if (!out.length) return h('p', { class: 'note' }, 'مفيش أحداث في الأسبوعين الجايين.');
    return h('div', { class: 'uplist' }, out.map(function (x) {
      return h('button', {
        type: 'button', class: 'uprow', onclick: function () { sel = x.k; view = new Date(x.d.getFullYear(), x.d.getMonth(), 1); redraw(); }
      },
        h('span', { class: 'upd' }, num(x.d.getDate()) + ' ' + MONTHS[x.d.getMonth()]),
        h('span', { class: 'upt' }, (x.ev.time ? x.ev.time + ' · ' : '') + (x.ev.t || 'بدون عنوان')));
    }));
  }

  function build() {
    var map = load();
    var y = view.getFullYear(), mo = view.getMonth();
    var dim = new Date(y, mo + 1, 0).getDate();
    var first = (new Date(y, mo, 1).getDay() + 1) % 7; // الأسبوع يبدأ بالسبت
    var todayK = keyOf(new Date());
    var dueSet = {};
    try { JSON.parse(localStorage.getItem('mk.tasks2') || '[]').forEach(function (t) { if (!t.done && t.due) dueSet[t.due] = 1; }); } catch (e) {}
    var cells = [];
    for (var i = 0; i < first; i++) cells.push(h('span', { class: 'calblank' }));
    for (var d = 1; d <= dim; d++) {
      (function (d) {
        var k = y + '-' + pad(mo + 1) + '-' + pad(d);
        var evs = map[k] || [];
        var cls = 'calday plain' + ((evs.length || dueSet[k]) ? ' dot' : '') + (k === todayK ? ' today' : '') + (k === sel ? ' sel' : '');
        cells.push(h('button', { type: 'button', class: cls, 'aria-label': 'يوم ' + num(d), onclick: function () { sel = k; redraw(); } }, num(d)));
      })(d);
    }
    var total = Object.keys(map).reduce(function (a, k) { return a + (map[k] || []).length; }, 0);
    return sec('calendar', 'التقويم', 'أحداثك اليومية',
      h('div', { class: 'calhead' },
        h('button', { type: 'button', class: 'calnav', 'aria-label': 'الشهر اللي فات', onclick: function () { view = new Date(y, mo - 1, 1); redraw(); } }, '‹'),
        h('b', {}, MONTHS[mo] + ' ' + num(y)),
        h('button', { type: 'button', class: 'calnav', 'aria-label': 'الشهر الجاي', onclick: function () { view = new Date(y, mo + 1, 1); redraw(); } }, '›')),
      h('div', { class: 'calgrid head' }, HEAD.map(function (x) { return h('span', {}, x); })),
      h('div', { class: 'calgrid' }, cells),
      h('div', { class: 'calhead2' },
        h('button', { type: 'button', class: 'btn ghost', onclick: function () { var n = new Date(); view = new Date(n.getFullYear(), n.getMonth(), 1); sel = keyOf(n); redraw(); } }, 'النهاردة')),
      dayPanel(map),
      h('p', { class: 'label', style: 'margin-top:14px' }, 'اللي جاي'),
      upcoming(map),
      h('p', { class: 'note' }, 'عدد الأحداث المحفوظة: ' + num(total) + ' — كلها على جهازك بس، ومش بتتبعت لأي مكان.'));
  }

  function install() {
    try {
      if (typeof BUILTIN === 'undefined') return;
      BUILTIN.calendar = build;
      redraw();
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install);
  else install();
})();
