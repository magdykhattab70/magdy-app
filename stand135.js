// v135: تذكير الحركة — كل فترة يفتكّر يقف وياخد دقيقة حركة (لضهره ولقعدة المكتب).
// مؤقّت جوه التطبيق، شغال أوفلاين، وبيعدّ مرات القيام النهاردة. مفيش أي نص طبي.
(function () {
  'use strict';
  if (typeof BUILTIN === 'undefined') return;
  var KEY = 'stand';
  function num(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function keyOf(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function nowKey() { return keyOf(new Date()); }
  function db() {
    var s = store.get(KEY, null);
    if (!s || typeof s !== 'object') s = {};
    s.every = s.every || 45;
    s.days = s.days || {};
    return s;
  }
  function save(s) { store.set(KEY, s); }
  function clock(ts) { var d = new Date(ts), h = d.getHours(), m = d.getMinutes(); return num(h % 12 || 12) + ':' + num(pad(m)) + ' ' + (h < 12 ? 'ص' : 'م'); }
  function minsLeft(s) {
    if (!s.on || !s.last) return 0;
    return Math.max(0, Math.round((s.last + s.every * 60000 - Date.now()) / 60000));
  }
  var MOVES = [
    'قف وامشي في المكان دقيقة',
    'مد إيديك لفوق وشد جسمك ١٠ ثواني',
    'لف كتفك ١٠ مرات ورا وقدّام',
    'ميّل حوضك لورا شوية واقعد على كرسي وانت مسنود ١٠ مرات',
    'امشي لحد المطبخ واشرب كوباية مية'
  ];
  var timers = {};

  function standSec() {
    var s = db();
    var out = h('div', {});
    var stat = h('div', {});
    var routineBox = h('div', {});
    var every = h('select', { 'aria-label': 'كل كام دقيقة' }, [30, 45, 60, 90].map(function (m) { return h('option', { value: String(m) }, 'كل ' + num(m) + ' دقيقة'); }));
    every.value = String(s.every || 45);
    every.addEventListener('change', function () { var z = db(); z.every = Number(every.value) || 45; if (z.on) z.last = Date.now(); save(z); draw(); });

    function todayCount() { var z = db(); return z.days[nowKey()] || 0; }
    function drawRoutine() {
      routineBox.replaceChildren(
        h('div', { class: 'era' }, 'دقيقة حركة'),
        ...MOVES.map(function (m, i) { return h('div', { class: 'row', style: 'padding:8px 0' }, h('b', {}, num(i + 1) + '. ' + m)); })
      );
    }
    function draw() {
      var z = db();
      var left = minsLeft(z);
      stat.replaceChildren(
        h('div', { class: 'grid' },
          h('div', { class: 'stat' }, h('small', {}, 'القيام النهاردة'), h('b', {}, num(todayCount()))),
          h('div', { class: 'stat' }, h('small', {}, z.on ? 'الباقي' : 'الحالة'), h('b', {}, z.on ? num(left) + ' دقيقة' : 'واقف'))),
        z.on && z.last ? h('p', { class: 'note' }, 'آخر مرة قمت فيها: ' + clock(z.last) + ' · التذكير كل ' + num(z.every) + ' دقيقة') : h('p', { class: 'note' }, 'شغّل التذكير وانت على المكتب، وهيفتكّرك تقف كل فترة.')
      );
      out.replaceChildren();
    }
    function start() {
      var z = db(); z.on = true; z.last = Date.now(); save(z); arm(); draw(); toast('التذكير شغال');
    }
    function stop() {
      var z = db(); z.on = false; save(z); disarm(); draw(); toast('اتوقف');
    }
    function arm() {
      disarm();
      timers.t = setInterval(function () {
        var z = db();
        if (!z.on) return;
        if (Date.now() - z.last >= z.every * 60000) { nudge(); }
        draw();
      }, 20000);
    }
    function disarm() { if (timers.t) { clearInterval(timers.t); timers.t = null; } }
    function nudge() {
      try { if (navigator.vibrate) navigator.vibrate([120, 80, 120]); } catch (e) {}
      var bar = h('div', { class: 'callout', style: 'position:fixed;left:12px;right:12px;bottom:76px;z-index:9999;background:linear-gradient(160deg,#1d4a4a,#0c1a1c);border:1px solid rgba(127,240,210,.5);box-shadow:0 22px 40px -18px rgba(0,0,0,.95)' },
        h('b', {}, 'وقت القيام · ضهرك'),
        h('p', { class: 'note', style: 'color:var(--ink);margin:4px 0 8px' }, MOVES[Math.floor(Math.random() * MOVES.length)]),
        h('div', { style: 'display:flex;gap:8px' },
          h('button', { type: 'button', class: 'btn main', onclick: function () { done(); bar.remove(); } }, 'قمت ✓'),
          h('button', { type: 'button', class: 'btn', onclick: function () { bar.remove(); snooze(); } }, 'بعد ١٠ دقايق')));
      document.body.appendChild(bar);
      setTimeout(function () { if (bar.parentNode) bar.remove(); }, 120000);
    }
    function done() {
      var z = db(); z.last = Date.now(); var k = nowKey(); z.days[k] = (z.days[k] || 0) + 1; save(z); draw(); toast('اتسجلت');
    }
    function snooze() { var z = db(); z.last = Date.now() - (z.every - 10) * 60000; save(z); draw(); }

    drawRoutine();
    if (s.on) arm();
    setTimeout(draw, 0);
    return sec('stand', 'تذكير الحركة', 'قف كل شوية',
      h('p', { class: 'note' }, 'بيفتكّرك تقف وتتحرك وانت شغال. المؤقّت بيشتغل والتطبيق مفتوح، والعدّ بيتسجل على جهازك.'),
      stat,
      h('label', { class: 'f' }, 'التذكير', every),
      h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;margin:10px 0' },
        h('button', { type: 'button', class: 'btn main', onclick: start }, 'ابدأ التذكير'),
        h('button', { type: 'button', class: 'btn', onclick: stop }, 'وقّف'),
        h('button', { type: 'button', class: 'btn', onclick: function () { done(); } }, 'قمت دلوقتي')),
      routineBox,
      h('p', { class: 'note' }, 'ده تنظيم وقت وتذكير حركة بس، مش تمرين علاجي ولا تشخيص. لو في وجع مستمر، الدكتور هو المرجع.'));
  }

  BUILTIN.stand = standSec;
  try { TITLES.stand = 'تذكير الحركة'; } catch (e) {}
  try { if (typeof AREAS !== 'undefined' && AREAS.health && AREAS.health.secs.indexOf('stand') < 0) AREAS.health.secs.push('stand'); } catch (e) {}
  try { if (typeof MODULES !== 'undefined' && MODULES.health && MODULES.health.secs.indexOf('stand') < 0) MODULES.health.secs.push('stand'); } catch (e) {}
})();
