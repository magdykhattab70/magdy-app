// v122: فكرة ١٧ من قائمة الخمسين — خطة تمرين أسبوعية جاهزة بـ٣ مستويات (مبتدئ/متوسط/متقدم).
// بيانات ثابتة + علامة إنجاز لكل تمرين + مؤقت جلسة بسيط. كل التمارين في البيت من غير معدات.
(function () {
  'use strict';
  function num(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  var DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

  // مفتاح اليوم = new Date().getDay() — ٠ الأحد ... ٦ السبت
  var LEVELS = {
    'مبتدئ': {
      hint: '٣ أيام تمرين في الأسبوع + مشي خفيف. الأهم الثبات، مش السرعة.',
      days: {
        0: { t: 'مشي', ex: [['مشي سريع', '١٥ دقيقة']] },
        1: { t: 'راحة', ex: [] },
        2: { t: 'جسم كامل خفيف', ex: [['سكوات', '٣ مجموعات × ٨ عدات'], ['ضغط على الركب', '٣ × ٦'], ['بلانك', '٣ × ٢٠ ثانية'], ['مشي في المكان', '٥ دقايق']] },
        3: { t: 'مشي', ex: [['مشي سريع', '١٥ دقيقة']] },
        4: { t: 'راحة', ex: [] },
        5: { t: 'جسم كامل خفيف', ex: [['سكوات', '٣ × ٨'], ['ضغط على الركب', '٣ × ٦'], ['بلانك', '٣ × ٢٠ ثانية'], ['إطالة خفيفة', '٥ دقايق']] },
        6: { t: 'جسم كامل خفيف', ex: [['سكوات', '٣ × ٨'], ['ضغط على الركب', '٣ × ٦'], ['بلانك', '٣ × ٢٠ ثانية'], ['مشي في المكان', '٥ دقايق']] }
      }
    },
    'متوسط': {
      hint: '٤ أيام تمرين في الأسبوع + مشي. كل يوم مجموعة عضلية مختلفة.',
      days: {
        0: { t: 'رجل', ex: [['سكوات', '٤ × ١٢'], ['لانجز قدام', '٣ × ١٠ لكل رجل'], ['رفع الكعب', '٣ × ١٥'], ['جسر المؤخرة', '٣ × ١٢']] },
        1: { t: 'مشي', ex: [['مشي سريع', '٢٠ دقيقة']] },
        2: { t: 'ضهر وبطن', ex: [['سوبرمان', '٣ × ١٢'], ['بيرد دوج', '٣ × ١٠ لكل ناحية'], ['كرانش', '٣ × ١٥'], ['بلانك جانبي', '٣ × ٢٠ ثانية لكل ناحية']] },
        3: { t: 'راحة', ex: [] },
        4: { t: 'جسم كامل', ex: [['بيربي من غير قفز', '٣ × ٨'], ['ضغط', '٣ × ١٠'], ['سكوات', '٣ × ١٥'], ['بلانك', '٣ × ٣٠ ثانية']] },
        5: { t: 'مشي طويل', ex: [['مشي سريع', '٢٥ دقيقة']] },
        6: { t: 'صدر ودراع', ex: [['ضغط', '٤ × ١٠'], ['ضغط ضيق', '٣ × ٨'], ['ضغط واسع', '٣ × ١٠'], ['بلانك', '٣ × ٣٠ ثانية']] }
      }
    },
    'متقدم': {
      hint: '٦ أيام في الأسبوع. سخّن كويس قبل كل يوم، والراحة يوم الجمعة.',
      days: {
        0: { t: 'رجل', ex: [['سكوات', '٥ × ٢٠'], ['سكوات بلغاري', '٤ × ١٠ لكل رجل'], ['لانجز لورا', '٣ × ١٢ لكل رجل'], ['رفع الكعب', '٤ × ٢٠']] },
        1: { t: 'ضهر', ex: [['سوبرمان', '٤ × ١٥'], ['بيرد دوج', '٤ × ١٠ لكل ناحية'], ['جسر المؤخرة', '٤ × ١٥'], ['بلانك', '٣ × ٤٥ ثانية']] },
        2: { t: 'دراع وكتف', ex: [['ضغط بايك', '٤ × ١٠'], ['ضغط ضيق', '٤ × ١٢'], ['غطس على كرسي', '٣ × ١٢'], ['بلانك جانبي', '٣ × ٣٠ ثانية لكل ناحية']] },
        3: { t: 'بطن', ex: [['كرانش', '٤ × ٢٠'], ['رفع الرجل', '٤ × ١٢'], ['بلانك', '٣ × ٦٠ ثانية'], ['تسلق الجبل', '٣ × ٣٠']] },
        4: { t: 'كارديو', ex: [['بيربي', '٥ × ١٠'], ['قفز جاك', '٤ × ٣٠'], ['جري في المكان', '٥ × دقيقة'], ['تسلق الجبل', '٣ × ٤٠']] },
        5: { t: 'راحة', ex: [] },
        6: { t: 'صدر', ex: [['ضغط', '٥ × ١٥'], ['ضغط واسع', '٤ × ١٢'], ['ضغط دايموند', '٣ × ١٠'], ['بلانك', '٣ × ٤٥ ثانية']] }
      }
    }
  };
  var LEVEL_NAMES = ['مبتدئ', 'متوسط', 'متقدم'];

  function db() {
    var d = store.get('gymplan', null);
    if (!d || typeof d !== 'object') d = {};
    if (LEVEL_NAMES.indexOf(d.level) < 0) d.level = 'مبتدئ';
    d.done = d.done || {};
    return d;
  }
  function save(d) { store.set('gymplan', d); }

  function gymplanSec() {
    var d = db();
    var todayKey = ymd(new Date()) + '|' + d.level;
    var dayIdx = new Date().getDay();
    var box = h('div', {});
    var timerBox = h('div', {});
    var t0 = 0, tInt = null;

    function todayLog() {
      var z = db();
      z.done[todayKey] = z.done[todayKey] || { ex: {}, mins: 0 };
      return z;
    }
    function stopTimer(record) {
      if (tInt) { clearInterval(tInt); tInt = null; }
      if (record && t0) {
        var mins = Math.round((Date.now() - t0) / 60000);
        if (mins >= 1) { var z = todayLog(); z.done[todayKey].mins = (z.done[todayKey].mins || 0) + mins; save(z); }
      }
      t0 = 0;
    }
    function drawTimer() {
      var running = !!tInt;
      var elapsed = t0 ? Math.floor((Date.now() - t0) / 1000) : 0;
      var mm = Math.floor(elapsed / 60), ss = elapsed % 60;
      timerBox.replaceChildren(h('div', { class: 'lc-row', style: 'align-items:center' },
        h('button', {
          type: 'button', class: 'btn' + (running ? '' : ' main'), onclick: function () {
            if (running) { stopTimer(true); } else { t0 = Date.now(); tInt = setInterval(drawTimer, 1000); }
            drawTimer(); draw();
          }
        }, running ? 'خلّصت — سجّل الجلسة' : 'ابدأ مؤقت التمرين'),
        h('span', { class: 'note', style: 'margin:0' }, running ? 'شغال: ' + num(mm) + ':' + (ss < 10 ? '٠' : '') + num(ss) : 'المؤقت بيحسب مدة الجلسة وتتسجل مع اليوم.')));
    }
    function draw() {
      var z = todayLog();
      var L = LEVELS[z.level];
      var day = L.days[dayIdx] || { t: 'راحة', ex: [] };
      var log = z.done[todayKey];
      var ticked = day.ex.filter(function (_, i) { return log.ex[i]; }).length;
      var pct = day.ex.length ? Math.round(ticked / day.ex.length * 100) : 0;
      var kids = [
        h('div', { class: 'goal' },
          h('div', { class: 'goalhead' }, h('b', {}, day.t + ' — ' + DAYS[dayIdx]), h('span', { class: 'note', style: 'margin:0' }, day.ex.length ? num(ticked) + ' من ' + num(day.ex.length) : 'راحة')),
          day.ex.length ? h('div', { class: 'bar' }, h('span', { style: 'width:' + pct + '%' })) : null,
          log.mins ? h('p', { class: 'note' }, 'مدة التمرين النهاردة: ' + num(log.mins) + ' دقيقة') : null)
      ];
      day.ex.forEach(function (ex, i) {
        var on = !!log.ex[i];
        kids.push(h('div', { class: 'goal', style: 'display:flex;gap:10px;align-items:center' },
          h('button', {
            type: 'button', class: 'btn' + (on ? ' main' : ''), style: 'padding:6px 10px', onclick: function () {
              var zz = todayLog(); zz.done[todayKey].ex[i] = !on; save(zz); draw();
            }
          }, on ? '✓' : '○'),
          h('div', { style: 'min-width:0;flex:1' }, h('b', {}, ex[0]), h('p', { class: 'note', style: 'margin:0' }, ex[1]))));
      });
      if (day.ex.length && ticked === day.ex.length) kids.push(h('p', { class: 'note', style: 'color:var(--ink)' }, 'يومك كامل — برافو. خد راحتك بكرة.'));
      kids.push(h('p', { class: 'note' }, L.hint));
      box.replaceChildren.apply(box, kids);
    }
    function weekRows() {
      var z = db(), L = LEVELS[z.level];
      return Object.keys(L.days).map(function (k) {
        var i = +k, day = L.days[i];
        var dk = ymd(new Date(Date.now() + (i - dayIdx) * 86400000)) + '|' + z.level;
        var lg = z.done[dk];
        var st = i === dayIdx ? 'النهاردة' : (!day.ex.length ? 'راحة' : (lg && day.ex.every(function (_, j) { return lg.ex[j]; }) ? 'تم ✓' : num(day.ex.length) + ' تمارين'));
        return h('div', { class: 'row' + (i === dayIdx ? ' star' : '') },
          h('b', { style: 'flex:1;min-width:0' }, DAYS[i] + ' · ' + day.t), h('span', {}, st));
      });
    }
    var weekBox = h('div', {});
    function drawWeek() { weekBox.replaceChildren.apply(weekBox, weekRows()); }
    draw(); drawTimer(); drawWeek();
    return sec('gymplan', 'خطة التمرين الأسبوعية', '٣ مستويات — كل التمارين في البيت من غير معدات',
      seg(LEVEL_NAMES.map(function (l) { return [l, l]; }), d.level, function (v) {
        stopTimer(false); var z = db(); z.level = v; save(z);
        todayKey = ymd(new Date()) + '|' + z.level; draw(); drawTimer(); drawWeek();
      }),
      box, timerBox,
      h('div', { class: 'era' }, 'الأسبوع كله'), weekBox,
      h('p', { class: 'note' }, 'لو حاسيت بألم في الضهر أو الركبة، وقّف وارجع لدكتور. الخطة عامة ومش بديل عن استشارة طبية.'));
  }

  var installed = false;
  function install() {
    if (installed) return true;
    if (typeof BUILTIN === 'undefined' || typeof MODULES === 'undefined') return false;
    BUILTIN.gymplan = gymplanSec;
    try { TITLES.gymplan = 'خطة التمرين'; } catch (e) {}
    try { if (MODULES.health && MODULES.health.secs.indexOf('gymplan') < 0) MODULES.health.secs.push('gymplan'); } catch (e) {}
    installed = true;
    return true;
  }
  function boot() { install(); setTimeout(install, 0); setTimeout(install, 400); setTimeout(install, 1500); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', boot);
})();
