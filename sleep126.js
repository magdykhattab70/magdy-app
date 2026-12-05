// v126: دورات النوم — امتى تصحى لو نمت دلوقتي، أو امتى تنام لو عايز تصحى في وقت معين.
// حساب بسيط على دورات النوم (٩٠ دقيقة) + ١٥ دقيقة تقديرية للدخول في النوم. مفيش أي نصايح طبية.
(function () {
  'use strict';
  function num(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function two(n) { return n < 10 ? '0' + n : '' + n; }
  var FALL = 15, CYCLE = 90;
  function clock(ts) {
    var d = new Date(ts), h = d.getHours(), m = d.getMinutes(), ap = h < 12 ? 'ص' : 'م', h12 = h % 12 || 12;
    return num(h12) + ':' + num(two(m)) + ' ' + ap;
  }
  function dayNote(ts) {
    var d = new Date(ts), n = new Date();
    if (d.getDate() === n.getDate()) return 'النهاردة';
    return 'بكرة';
  }
  function durLabel(mins) {
    var h = Math.floor(mins / 60), m = mins % 60;
    if (!m) return num(h) + ' ساعة';
    return num(h) + ' ساعة و' + num(m) + ' دقيقة';
  }
  function row(ts, cycles) {
    return h('div', { style: 'display:flex;justify-content:space-between;gap:8px;padding:10px 12px;border-radius:12px;background:rgba(127,127,127,.10);margin:6px 0' },
      h('b', {}, clock(ts) + ' · ' + dayNote(ts)),
      h('span', { class: 'note', style: 'margin:0' }, num(cycles) + ' دورات · ' + durLabel(cycles * CYCLE)));
  }

  function sleepSec() {
    var out1 = h('div', {});
    var out2 = h('div', {});
    var tm = h('input', { type: 'time' });
    var now = new Date();
    tm.value = two((now.getHours() + 8) % 24) + ':' + two(now.getMinutes());

    function wakeOptions() {
      var base = Date.now() + FALL * 60000, kids = [h('p', { class: 'note', style: 'margin:0 0 4px' }, 'لو نمت دلوقتي (بعد ١٥ دقيقة تقديرية للدخول في النوم)، تصحى في واحد من دول:')];
      [6, 5, 4, 3].forEach(function (c) { kids.push(row(base + c * CYCLE * 60000, c)); });
      out1.replaceChildren.apply(out1, kids);
    }
    function bedOptions() {
      var parts = (tm.value || '').split(':');
      if (parts.length < 2) { toast('اختار وقت الصحوة'); return; }
      var w = new Date(); w.setHours(+parts[0], +parts[1], 0, 0);
      var kids = [h('p', { class: 'note', style: 'margin:0 0 4px' }, 'عشان تصحى ' + clock(w.getTime()) + '، نام في واحد من دول:')];
      [6, 5, 4, 3].forEach(function (c) {
        var bed = w.getTime() - FALL * 60000 - c * CYCLE * 60000;
        kids.push(h('div', { style: 'display:flex;justify-content:space-between;gap:8px;padding:10px 12px;border-radius:12px;background:rgba(127,127,127,.10);margin:6px 0' },
          h('b', {}, clock(bed)), h('span', { class: 'note', style: 'margin:0' }, num(c) + ' دورات · ' + durLabel(c * CYCLE + FALL) + ' في السرير')));
      });
      out2.replaceChildren.apply(out2, kids);
    }

    return sec('sleepcyc', 'دورات النوم', 'احسب مواعيد النوم والصحوة على دورات ٩٠ دقيقة',
      h('div', { class: 'goal' }, h('button', { type: 'button', class: 'btn main wide', onclick: wakeOptions }, 'هنام دلوقتي')),
      out1,
      h('div', { class: 'goal', style: 'margin-top:16px' },
        h('label', { class: 'f' }, 'هصحى الساعة', tm),
        h('button', { type: 'button', class: 'btn wide', onclick: bedOptions }, 'احسب وقت النوم')),
      out2,
      h('p', { class: 'note' }, 'الحساب على دورات نوم ٩٠ دقيقة و١٥ دقيقة تقديرية للدخول في النوم. لو بتصحى تعبان على طول، جرّب عدد دورات أقل أو أكثر وشوف اللي يناسبك.'));
  }

  var installed = false;
  function install() {
    if (installed) return true;
    if (typeof BUILTIN === 'undefined' || typeof MODULES === 'undefined') return false;
    BUILTIN.sleepcyc = sleepSec;
    try { TITLES.sleepcyc = 'دورات النوم'; } catch (e) {}
    try { if (MODULES.health && MODULES.health.secs.indexOf('sleepcyc') < 0) MODULES.health.secs.push('sleepcyc'); } catch (e) {}
    installed = true;
    return true;
  }
  function boot() { install(); setTimeout(install, 0); setTimeout(install, 400); setTimeout(install, 1500); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', boot);
})();
