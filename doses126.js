// v197: جدول جرعات الدوا — تنظيم مواعيد الجرعات بس (مفيش أي جرعات أو نصائح طبية).
// كل حاجة على الجهاز. الجرعة نفسها والكمية من الدكتور أو الصيدلي.
// v197: تاريخ + وقت لأول جرعة، تأكيد قبل تعليم الجرعة، وتراجع عن آخر جرعة.
(function () {
  'use strict';
  function num(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function two(n) { return n < 10 ? '0' + n : '' + n; }
  function db() { var d = store.get('doses', null); if (!d || typeof d !== 'object') d = {}; d.items = d.items || []; return d; }
  function save(d) { store.set('doses', d); }
  function fmtT(ts) { var dt = new Date(ts), h = dt.getHours(), m = dt.getMinutes(), ap = h < 12 ? 'ص' : 'م', h12 = h % 12 || 12; return num(h12) + ':' + num(two(m)) + ' ' + ap; }
  function fmtD(ts) { try { return new Intl.DateTimeFormat('ar-EG', { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(ts)); } catch (e) { return ''; } }
  function isoDay(dt) { return dt.getFullYear() + '-' + two(dt.getMonth() + 1) + '-' + two(dt.getDate()); }
  function left(ts) {
    var d = ts - Date.now();
    if (d < 0) return 'فات ميعادها';
    var m = Math.round(d / 60000), h = Math.floor(m / 60), mm = m % 60;
    if (h >= 24) { var dd = Math.floor(h / 24); return num(dd) + ' يوم و' + num(h % 24) + ' ساعة'; }
    if (h) return num(h) + ' ساعة و' + num(mm) + ' دقيقة';
    return num(mm) + ' دقيقة';
  }
  function times(it) {
    var out = [], step = it.everyH * 3600000, n = Math.round(it.days * 24 / it.everyH);
    for (var i = 0; i < n; i++) out.push(it.start + i * step);
    return out;
  }
  function nextIdx(it) {
    var ts = times(it);
    for (var i = 0; i < ts.length; i++) if (!it.taken[i]) return i;
    return -1;
  }
  function lastTaken(it) {
    var best = -1;
    for (var k in it.taken) if (it.taken[k]) { var n = +k; if (n > best) best = n; }
    return best;
  }
  var pendingId = null; // الجرعة اللي مستنية تأكيد

  function dosesSec() {
    var nm = h('input', { type: 'text', placeholder: 'اسم الدوا (مثلًا: مضاد حيوي)' });
    // التاريخ بقى بقوائم عربية (يوم / شهر / سنة) عشان مايتكتبش شهر/يوم بالغلط
    var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    var todayD = new Date();
    var dSel = h('select', {}, Array.from({ length: 31 }, function (_, i) { return h('option', { value: String(i + 1) }, num(i + 1)); }));
    var mSel = h('select', {}, MONTHS.map(function (m, i) { return h('option', { value: String(i) }, m); }));
    var ySel = h('select', {}, [todayD.getFullYear() - 1, todayD.getFullYear(), todayD.getFullYear() + 1].map(function (y) { return h('option', { value: String(y) }, num(y)); }));
    dSel.value = String(todayD.getDate()); mSel.value = String(todayD.getMonth()); ySel.value = String(todayD.getFullYear());
    var dt = h('div', { style: 'display:flex;gap:6px' }, dSel, mSel, ySel);
    function pickDate() {
      var y = +ySel.value, m = +mSel.value, d = +dSel.value;
      var d0 = new Date(y, m, d);
      if (d0.getDate() !== d) { // ٣١ في شهر ناقص → آخر يوم في الشهر
        var last = new Date(y, m + 1, 0).getDate();
        dSel.value = String(last); d = last; d0 = new Date(y, m, d);
      }
      return d0;
    }
    // الوقت كمان بقوائم عربية: ساعة / دقيقة / ص-م
    var hSel = h('select', {}, Array.from({ length: 12 }, function (_, i) { return h('option', { value: String(i + 1) }, num(i + 1)); }));
    var minSel = h('select', {}, Array.from({ length: 60 }, function (_, i) { return h('option', { value: two(i) }, num(i)); }));
    var apSel = h('select', {}, [h('option', { value: 'am' }, 'ص'), h('option', { value: 'pm' }, 'م')]);
    var now0 = new Date();
    hSel.value = String(now0.getHours() % 12 || 12); minSel.value = two(now0.getMinutes()); apSel.value = now0.getHours() < 12 ? 'am' : 'pm';
    var tm = h('div', { style: 'display:flex;gap:6px' }, hSel, minSel, apSel);
    function pickTime() { return { h: (+hSel.value % 12) + (apSel.value === 'pm' ? 12 : 0), m: +minSel.value }; }
    var ev = h('select', {}, [4, 6, 8, 12, 24].map(function (x) { return h('option', { value: String(x) }, 'كل ' + num(x) + ' ساعة'); }));
    var dy = h('select', {}, [1, 2, 3, 5, 7, 10].map(function (x) { return h('option', { value: String(x) }, num(x) + ' يوم'); }));
    var box = h('div', {});

    function add() {
      var name = (nm.value || '').trim();
      if (!name) { toast('اكتب اسم الدوا الأول'); return; }
      var pd = pickDate(), pt = pickTime();
      if (isNaN(pd.getTime())) { toast('التاريخ أو الوقت مش مظبوط'); return; }
      var d0 = new Date(pd.getFullYear(), pd.getMonth(), pd.getDate(), pt.h, pt.m, 0, 0);
      var d = db();
      d.items.push({
        id: 'd' + Date.now() + Math.random().toString(36).slice(2, 5),
        name: name, everyH: +ev.value, days: +dy.value, start: d0.getTime(), taken: {}
      });
      save(d); nm.value = ''; pendingId = null; refresh();
      toast('اتضاف الجدول');
    }

    function take(it, ni) {
      if (pendingId !== it.id) { pendingId = it.id; refresh(); toast('دوسة تانية عشان تتسجل'); return; }
      pendingId = null;
      var d = db();
      var t = d.items.filter(function (x) { return x.id === it.id; })[0];
      if (!t) return;
      t.taken[ni] = true; save(d); refresh(); toast('اتسجلت');
    }

    function undo(it) {
      var d = db();
      var t = d.items.filter(function (x) { return x.id === it.id; })[0];
      if (!t) return;
      var li = lastTaken(t);
      if (li < 0) return;
      delete t.taken[li]; save(d); pendingId = null; refresh(); toast('اتراجعت عن آخر جرعة');
    }

    function card(it) {
      var ts = times(it), ni = nextIdx(it), doneCount = 0;
      for (var k in it.taken) if (it.taken[k]) doneCount++;
      var head = h('p', { style: 'margin:0 0 4px;font-weight:700' }, it.name);
      var sub = h('p', { class: 'note', style: 'margin:0' }, 'كل ' + num(it.everyH) + ' ساعة لمدة ' + num(it.days) + ' يوم — ' + num(doneCount) + ' من ' + num(ts.length) + ' جرعة اتاخدت');
      var start = h('p', { class: 'note', style: 'margin:2px 0 0' }, 'أول جرعة: ' + fmtD(it.start) + ' الساعة ' + fmtT(it.start));
      var nx;
      if (ni < 0) nx = h('p', { class: 'note', style: 'margin:6px 0 0' }, 'خلصت كل الجرعات ✓');
      else nx = h('p', { class: 'note', style: 'margin:6px 0 0' }, 'الجاية: ' + fmtD(ts[ni]) + ' الساعة ' + fmtT(ts[ni]) + ' — باقي ' + left(ts[ni]));
      var wait = pendingId === it.id;
      var btns = h('div', { class: 'lc-row', style: 'margin-top:8px' },
        ni >= 0 ? h('button', { type: 'button', class: 'btn main', onclick: function () { take(it, ni); } }, wait ? 'متأكد؟ دوسة تانية' : 'خدت الجرعة') : null,
        doneCount > 0 ? h('button', { type: 'button', class: 'btn', onclick: function () { undo(it); } }, 'تراجع') : null,
        h('button', { type: 'button', class: 'btn', onclick: function () { var d = db(); d.items = d.items.filter(function (x) { return x.id !== it.id; }); save(d); pendingId = null; refresh(); toast('اتمسح'); } }, 'امسح'));
      var warn = wait ? h('p', { class: 'note', style: 'margin:6px 0 0;font-weight:700' }, 'هنسجل الجرعة اللي فاتت (' + fmtD(ts[ni]) + ' الساعة ' + fmtT(ts[ni]) + '). اضغط «متأكد؟» لو خلاص خدتها.') : null;
      return h('div', { style: 'background:rgba(127,127,127,.10);border-radius:14px;padding:12px;margin:8px 0' }, head, sub, start, nx, warn, btns);
    }

    function refresh() {
      var d = db();
      if (!d.items.length) { box.replaceChildren(h('p', { class: 'note' }, 'مفيش أدوية متسجلة. ضيف أول دوا من فوق.')); return; }
      box.replaceChildren.apply(box, d.items.map(card));
    }
    refresh();
    setInterval(function () { if (document.getElementById('doses') && document.getElementById('doses').offsetParent) refresh(); }, 60000);

    return sec('doses', 'جدول جرعات الدوا', 'مواعيد الجرعات في مكان واحد — الجرعة نفسها من الدكتور',
      h('div', { class: 'goal' },
        h('label', { class: 'f' }, 'الدوا', nm),
        h('label', { class: 'f' }, 'تاريخ أول جرعة (يوم / شهر / سنة)', dt),
        h('label', { class: 'f' }, 'وقت أول جرعة (ساعة / دقيقة)', tm),
        h('label', { class: 'f' }, 'التكرار', ev),
        h('label', { class: 'f' }, 'المدة', dy),
        h('button', { type: 'button', class: 'btn main wide', onclick: add }, 'ضيف')),
      box,
      h('p', { class: 'note' }, 'الأداة دي بتنظّم المواعيد بس. الجرعة والكمية ومدة العلاج من الدكتور أو الصيدلي — لو نسيت جرعة أو الدوا خلص، اسألهم.'));
  }

  var installed = false;
  function install() {
    if (installed) return true;
    if (typeof BUILTIN === 'undefined' || typeof MODULES === 'undefined') return false;
    BUILTIN.doses = dosesSec;
    try { TITLES.doses = 'جدول جرعات الدوا'; } catch (e) {}
    try { if (MODULES.family && MODULES.family.secs.indexOf('doses') < 0) MODULES.family.secs.push('doses'); } catch (e) {}
    installed = true;
    return true;
  }
  function boot() { install(); setTimeout(install, 0); setTimeout(install, 400); setTimeout(install, 1500); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', boot);
})();
