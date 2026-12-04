// v116: فكرة ٤ (مؤقت النوم) وفكرة ٨ (يوم في صفحة) من قائمة الخمسين.
(function () {
  'use strict';
  var SK = 'mk.sleep';
  function num(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function sdb() { var s = store.get('sleep', null); if (!s || typeof s !== 'object') s = {}; s.days = s.days || {}; return s; }
  function saveS(s) { store.set('sleep', s); }

  // ---- تسجيل وقت آخر استخدام، ومنه بنحسب ساعات النوم ----
  function tick() {
    var s = sdb(); s.last = Date.now(); saveS(s);
  }
  function onOpen() {
    var s = sdb();
    if (s.last) {
      var gap = (Date.now() - s.last) / 3600000;
      if (gap >= 3 && gap <= 16) {
        var d = new Date(s.last);
        var key = ymd(d);
        var h = Math.round(gap * 10) / 10;
        if (!s.days[key] || h > s.days[key]) s.days[key] = h;
      }
    }
    tick();
  }
  function last7() {
    var s = sdb(), out = [], t = new Date();
    for (var i = 6; i >= 0; i--) {
      var d = new Date(t.getFullYear(), t.getMonth(), t.getDate() - i);
      out.push({ d: ymd(d), h: s.days[ymd(d)] || 0 });
    }
    return out;
  }

  function refreshSleep() {
    var old = document.getElementById('sleep');
    if (!old || !old.parentNode) return;
    old.parentNode.replaceChild(sleepSec(), old);
  }
  function sleepSec() {
    var s = sdb(), w = last7();
    var have = w.filter(function (x) { return x.h > 0; });
    var avg = have.length ? have.reduce(function (a, b) { return a + b.h; }, 0) / have.length : 0;
    var lastN = s.days[ymd(new Date(new Date().getTime() - 86400000))] || 0;
    var max = Math.max(8, Math.max.apply(null, w.map(function (x) { return x.h; })));
    var bars = h('div', { style: 'display:flex;gap:6px;align-items:flex-end;height:80px;margin:10px 0' },
      w.map(function (x) {
        var hh = Math.round((x.h / max) * 76);
        return h('div', { style: 'flex:1;display:flex;flex-direction:column;align-items:center;gap:4px' },
          h('div', { style: 'width:100%;background:' + (x.h ? '#2f7d8a' : 'rgba(127,127,127,.25)') + ';height:' + Math.max(3, hh) + 'px;border-radius:6px' }),
          h('small', { style: 'font-size:10px;opacity:.7' }, x.d.slice(5)));
      }));
    return sec('sleep', 'نومك', 'بيتحسب لوحده من آخر مرة استخدمت التطبيق',
      h('div', { class: 'tkgrid' },
        h('div', { class: 'stat' }, h('small', {}, 'آخر ليلة'), h('b', {}, lastN ? num(lastN) + ' س' : '—')),
        h('div', { class: 'stat' }, h('small', {}, 'متوسط الأسبوع'), h('b', {}, avg ? num(Math.round(avg * 10) / 10) + ' س' : '—')),
        h('div', { class: 'stat' }, h('small', {}, 'ليالي مسجلة'), h('b', {}, num(have.length)))),
      bars,
      h('p', { class: 'note' }, 'الطريقة: التطبيق بيسجل وقت آخر استخدام، ولما تفتحه تاني بعد ٣ ساعات أو أكتر بيعتبر الفرق ده نوم. مفيش أي حاجة بتتسجل بره جهازك.'),
      h('p', { class: 'note' }, 'ده تقدير من استخدامك للموبايل، مش قياس للنوم.'),
      h('div', { class: 'lc-row' }, h('button', { type: 'button', class: 'btn', onclick: function () { var z = sdb(); delete z.days[ymd(new Date(Date.now() - 86400000))]; saveS(z); refreshSleep(); } }, 'امسح آخر ليلة')));
  }

  // ---- يوم في صفحة: صورة ملخصة قابلة للمشاركة ----
  function todayData() {
    var w = store.get('water', { date: '', cups: 0 });
    var cups = w.date === ymd(new Date()) ? (w.cups || 0) : 0;
    var a = store.get('ach', { date: '', keys: [] });
    var tasks = a.date === ymd(new Date()) ? (a.keys || []).length : 0;
    var s = sdb();
    var sl = s.days[ymd(new Date(new Date().getTime() - 86400000))] || 0;
    return { cups: cups, tasks: tasks, sleep: sl };
  }
  function drawPage() {
    var d = todayData();
    var c = document.createElement('canvas');
    c.width = 1080; c.height = 1350;
    var x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 1080, 1350);
    g.addColorStop(0, '#12332a'); g.addColorStop(1, '#0b1c17');
    x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
    x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = 3;
    x.strokeRect(48, 48, 984, 1254);
    x.direction = 'rtl'; x.textAlign = 'center';
    x.fillStyle = '#e9f2ec';
    x.font = 'bold 64px "IBM Plex Sans Arabic", system-ui, sans-serif';
    x.fillText('يومي', 540, 190);
    x.font = '36px "IBM Plex Sans Arabic", system-ui, sans-serif';
    x.fillStyle = 'rgba(233,242,236,.75)';
    x.fillText(new Intl.DateTimeFormat('ar-EG', { dateStyle: 'full' }).format(new Date()), 540, 255);
    var rows = [['مية', num(d.cups) + ' كوب'], ['مهام خلصتها', num(d.tasks)], ['نوم آخر ليلة', d.sleep ? num(d.sleep) + ' ساعة' : '—']];
    rows.forEach(function (r, i) {
      var y = 430 + i * 230;
      x.fillStyle = 'rgba(233,242,236,.65)'; x.font = '38px "IBM Plex Sans Arabic", system-ui, sans-serif';
      x.fillText(r[0], 540, y);
      x.fillStyle = '#8fe0c4'; x.font = 'bold 96px "IBM Plex Sans Arabic", system-ui, sans-serif';
      x.fillText(r[1], 540, y + 110);
    });
    x.fillStyle = 'rgba(233,242,236,.5)'; x.font = '30px "IBM Plex Sans Arabic", system-ui, sans-serif';
    x.fillText('من تطبيق د. مجدي', 540, 1240);
    return c;
  }
  function daySec() {
    var d = todayData();
    var msg = h('p', { class: 'note' });
    var img = h('img', { alt: 'صورة اليوم', style: 'width:100%;max-width:320px;border-radius:14px;margin-top:10px;display:none' });
    function make() { return drawPage(); }
    function download() {
      try {
        var c = make(), a = document.createElement('a');
        a.href = c.toDataURL('image/png'); a.download = 'يومي-' + ymd(new Date()) + '.png';
        document.body.appendChild(a); a.click(); a.remove();
        msg.textContent = 'اتنزلت الصورة.';
        img.src = a.href; img.style.display = 'block';
      } catch (e) { msg.textContent = 'المتصفح مش سامح بإنزال الصورة.'; }
    }
    function share() {
      try {
        var c = make();
        c.toBlob(function (blob) {
          if (!blob) { msg.textContent = 'مقدرتش أجهز الصورة.'; return; }
          var file = new File([blob], 'يومي.png', { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            navigator.share({ files: [file], title: 'يومي' }).catch(function () {});
          } else if (navigator.share) {
            navigator.share({ title: 'يومي', text: 'مية: ' + num(d.cups) + ' · مهام: ' + num(d.tasks) }).catch(function () {});
          } else { msg.textContent = 'المشاركة مش مدعومة هنا — استخدم «نزّل الصورة».'; }
        });
      } catch (e) { msg.textContent = 'المشاركة مش مدعومة هنا.'; }
    }
    function preview() {
      try { img.src = make().toDataURL('image/png'); img.style.display = 'block'; } catch (e) {}
    }
    setTimeout(preview, 60);
    return sec('daypage', 'يوم في صفحة', 'صورة واحدة فيها ملخص النهاردة',
      h('div', { class: 'tkgrid' },
        h('div', { class: 'stat' }, h('small', {}, 'مية'), h('b', {}, num(d.cups) + ' كوب')),
        h('div', { class: 'stat' }, h('small', {}, 'مهام'), h('b', {}, num(d.tasks))),
        h('div', { class: 'stat' }, h('small', {}, 'نوم'), h('b', {}, d.sleep ? num(d.sleep) + ' س' : '—'))),
      h('div', { class: 'lc-row' }, h('button', { type: 'button', class: 'btn main', onclick: download }, 'نزّل الصورة'),
        h('button', { type: 'button', class: 'btn', onclick: share }, 'شارك')),
      msg, img,
      h('p', { class: 'note' }, 'الصورة بتتعمل على جهازك من بياناتك، ومفيش أي حاجة بتترفع لأي مكان.'));
  }

  var installed = false;
  function install() {
    if (installed) return true;
    if (typeof BUILTIN === 'undefined' || typeof MODULES === 'undefined') return false;
    BUILTIN.sleep = sleepSec;
    BUILTIN.daypage = daySec;
    try { TITLES.sleep = 'نومك'; TITLES.daypage = 'يوم في صفحة'; } catch (e) {}
    try {
      if (MODULES.health && MODULES.health.secs.indexOf('sleep') < 0) MODULES.health.secs.push('sleep');
      if (MODULES.tools && MODULES.tools.secs.indexOf('daypage') < 0) MODULES.tools.secs.push('daypage');
    } catch (e) {}
    installed = true;
    return true;
  }
  function boot() {
    install();
    setTimeout(install, 0); setTimeout(install, 400); setTimeout(install, 1500);
    try { onOpen(); setInterval(tick, 60000); document.addEventListener('visibilitychange', function () { if (document.hidden) tick(); }); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', boot);
})();
