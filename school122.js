// v122: فكرة ٣٣ من قائمة الخمسين — مذكرة المدرسة: واجبات وامتحانات بتواريخ، محلية على الجهاز.
(function () {
  'use strict';
  function num(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function diff(a, b) { return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000); }

  function db() {
    var d = store.get('school', null);
    if (!d || typeof d !== 'object') d = {};
    d.items = d.items || [];
    return d;
  }
  function save(d) { store.set('school', d); }

  function dueBadge(due) {
    if (!due) return '';
    var dl = diff(ymd(new Date()), due);
    if (dl < 0) return 'فات من ' + num(-dl) + ' يوم';
    if (dl === 0) return 'النهاردة';
    if (dl === 1) return 'بكرة';
    return 'فاضل ' + num(dl) + ' يوم';
  }

  function schoolSec() {
    var sj = h('input', { type: 'text', placeholder: 'المادة (مثلًا: رياضيات)' });
    var wh = h('input', { type: 'text', placeholder: 'المطلوب (واجب ص ١٢ / امتحان الوحدة)' });
    var du = h('input', { type: 'date' });
    var listBox = h('div', {});
    var stats = h('div', {});

    function refresh() {
      var d = db();
      var open = d.items.filter(function (x) { return !x.done; }).sort(function (a, b) {
        return (a.due || '9999') < (b.due || '9999') ? -1 : 1;
      });
      var done = d.items.filter(function (x) { return x.done; });
      stats.replaceChildren(h('div', { class: 'tkgrid' },
        h('div', { class: 'stat' }, h('small', {}, 'المتبقي'), h('b', {}, num(open.length))),
        h('div', { class: 'stat' }, h('small', {}, 'خلص'), h('b', {}, num(done.length)))));
      var kids = [];
      if (!d.items.length) kids.push(h('p', { class: 'note' }, 'لسه مفيش حاجة مسجلة. ضيف أول واجب أو امتحان من الفورم فوق.'));
      open.forEach(function (x) {
        var late = x.due && diff(ymd(new Date()), x.due) < 0;
        kids.push(h('div', { class: 'goal', style: 'display:flex;gap:10px;align-items:center' },
          h('button', { type: 'button', class: 'btn', style: 'padding:6px 10px', onclick: function () {
            var z = db(); z.items.forEach(function (y) { if (y.id === x.id) y.done = true; }); save(z); refresh();
          } }, '○'),
          h('div', { style: 'min-width:0;flex:1' },
            h('b', {}, x.sj + (x.w ? ' — ' + x.w : '')),
            h('p', { class: 'note', style: 'margin:0' + (late ? ';color:#b3261e' : '') }, x.due ? x.due + ' · ' + dueBadge(x.due) : 'من غير تاريخ')),
          h('button', { type: 'button', class: 'btn', style: 'padding:6px 10px', onclick: function () {
            var z = db(); z.items = z.items.filter(function (y) { return y.id !== x.id; }); save(z); refresh();
          } }, 'امسح')));
      });
      if (done.length) {
        kids.push(h('div', { class: 'era' }, 'اللي خلص'));
        done.slice().reverse().forEach(function (x) {
          kids.push(h('div', { class: 'row' },
            h('b', { style: 'flex:1;min-width:0;opacity:.65' }, x.sj + (x.w ? ' — ' + x.w : '')),
            h('button', { type: 'button', class: 'btn', style: 'padding:4px 10px', onclick: function () {
              var z = db(); z.items.forEach(function (y) { if (y.id === x.id) y.done = false; }); save(z); refresh();
            } }, 'رجّعه')));
        });
      }
      listBox.replaceChildren.apply(listBox, kids);
    }
    function add() {
      var a = (sj.value || '').trim(), b = (wh.value || '').trim();
      if (!a && !b) { toast('اكتب المادة أو المطلوب'); return; }
      var z = db();
      z.items.push({ id: 'x' + Date.now() + Math.random().toString(36).slice(2, 6), sj: a || 'عام', w: b, due: du.value || '', done: false });
      save(z); sj.value = ''; wh.value = ''; du.value = '';
      toast('اتسجلت'); refresh();
    }
    refresh();
    return sec('school', 'مذكرة المدرسة', 'الواجبات والامتحانات في مكان واحد',
      h('div', { class: 'goal' },
        h('label', { class: 'f' }, 'المادة', sj),
        h('label', { class: 'f' }, 'المطلوب', wh),
        h('label', { class: 'f' }, 'التسليم / الامتحان', du),
        h('button', { type: 'button', class: 'btn main wide', onclick: add }, 'ضيف')),
      stats, listBox,
      h('p', { class: 'note' }, 'البيانات كلها على جهازك. اللي فات ميعاده بيظهر بالأحمر.'));
  }

  var installed = false;
  function install() {
    if (installed) return true;
    if (typeof BUILTIN === 'undefined' || typeof MODULES === 'undefined') return false;
    BUILTIN.school = schoolSec;
    try { TITLES.school = 'مذكرة المدرسة'; } catch (e) {}
    try { if (MODULES.family && MODULES.family.secs.indexOf('school') < 0) MODULES.family.secs.push('school'); } catch (e) {}
    installed = true;
    return true;
  }
  function boot() { install(); setTimeout(install, 0); setTimeout(install, 400); setTimeout(install, 1500); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', boot);
})();
