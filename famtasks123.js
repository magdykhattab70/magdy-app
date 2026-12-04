// v123: فكرة ٣٦ من قائمة الخمسين — مهام العيلة المشتركة: توزيع مهام البيت على الأفراد، محلية على الجهاز.
(function () {
  'use strict';
  function num(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }

  function db() {
    var d = store.get('famtasks', null);
    if (!d || typeof d !== 'object') d = {};
    d.items = d.items || [];
    return d;
  }
  function save(d) { store.set('famtasks', d); }

  function famtasksSec() {
    var wh = h('input', { type: 'text', placeholder: 'المهمة (مثلًا: غسيل المواعين)' });
    var ow = h('input', { type: 'text', placeholder: 'مين؟ (مثلًا: مجدي)' });
    var listBox = h('div', {});
    var stats = h('div', {});

    function refresh() {
      var d = db();
      var open = d.items.filter(function (x) { return !x.done; });
      var done = d.items.filter(function (x) { return x.done; });
      var people = [];
      d.items.forEach(function (x) { if (people.indexOf(x.ow) < 0) people.push(x.ow); });
      stats.replaceChildren(h('div', { class: 'tkgrid' },
        h('div', { class: 'stat' }, h('small', {}, 'المتبقي'), h('b', {}, num(open.length))),
        h('div', { class: 'stat' }, h('small', {}, 'خلص'), h('b', {}, num(done.length))),
        h('div', { class: 'stat' }, h('small', {}, 'الأفراد'), h('b', {}, num(people.length)))));
      var kids = [];
      if (!d.items.length) kids.push(h('p', { class: 'note' }, 'لسه مفيش مهام. ضيف أول مهمة وحدد مين هيعملها.'));
      people.forEach(function (p) {
        var mine = open.filter(function (x) { return x.ow === p; });
        if (!mine.length) return;
        kids.push(h('div', { class: 'era' }, p + ' (' + num(mine.length) + ')'));
        mine.forEach(function (x) {
          kids.push(h('div', { class: 'goal', style: 'display:flex;gap:10px;align-items:center' },
            h('button', { type: 'button', class: 'btn', style: 'padding:6px 10px', onclick: function () {
              var z = db(); z.items.forEach(function (y) { if (y.id === x.id) y.done = true; }); save(z); refresh();
            } }, '○'),
            h('b', { style: 'min-width:0;flex:1' }, x.t),
            h('button', { type: 'button', class: 'btn', style: 'padding:6px 10px', onclick: function () {
              var z = db(); z.items = z.items.filter(function (y) { return y.id !== x.id; }); save(z); refresh();
            } }, 'امسح')));
        });
      });
      if (done.length) {
        kids.push(h('div', { class: 'era' }, 'اللي خلص'));
        kids.push(h('div', { class: 'lc-row' },
          h('button', { type: 'button', class: 'btn', onclick: function () {
            var z = db(); z.items = z.items.filter(function (y) { return !y.done; }); save(z); refresh();
          } }, 'امسح اللي خلص كله')));
        done.slice().reverse().slice(0, 10).forEach(function (x) {
          kids.push(h('div', { class: 'row' },
            h('b', { style: 'flex:1;min-width:0;opacity:.65' }, x.t),
            h('span', { class: 'note', style: 'margin:0' }, x.ow),
            h('button', { type: 'button', class: 'btn', style: 'padding:4px 10px', onclick: function () {
              var z = db(); z.items.forEach(function (y) { if (y.id === x.id) y.done = false; }); save(z); refresh();
            } }, 'رجّعه')));
        });
      }
      listBox.replaceChildren.apply(listBox, kids);
    }
    function add() {
      var t = (wh.value || '').trim(), o = (ow.value || '').trim();
      if (!t) { toast('اكتب المهمة'); return; }
      if (!o) { toast('اكتب مين هيعملها'); return; }
      var z = db();
      z.items.push({ id: 'f' + Date.now() + Math.random().toString(36).slice(2, 6), t: t, ow: o, done: false });
      save(z); wh.value = '';
      toast('اتسجلت'); refresh();
    }
    wh.addEventListener('keydown', function (e) { if (e && e.key === 'Enter') add(); });
    refresh();
    return sec('famtasks', 'مهام العيلة', 'وزّع مهام البيت على الأفراد وتابع مين خلص إيه',
      h('div', { class: 'goal' },
        h('label', { class: 'f' }, 'المهمة', wh),
        h('label', { class: 'f' }, 'مين هيعملها', ow),
        h('button', { type: 'button', class: 'btn main wide', onclick: add }, 'ضيف')),
      stats, listBox,
      h('p', { class: 'note' }, 'البيانات كلها على جهازك. المهام متقسمة حسب الاسم، وكل واحد يعلّم على اللي خلصه.'));
  }

  var installed = false;
  function install() {
    if (installed) return true;
    if (typeof BUILTIN === 'undefined' || typeof MODULES === 'undefined') return false;
    BUILTIN.famtasks = famtasksSec;
    try { TITLES.famtasks = 'مهام العيلة'; } catch (e) {}
    try { if (MODULES.family && MODULES.family.secs.indexOf('famtasks') < 0) MODULES.family.secs.push('famtasks'); } catch (e) {}
    installed = true;
    return true;
  }
  function boot() { install(); setTimeout(install, 0); setTimeout(install, 400); setTimeout(install, 1500); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', boot);
})();
