// v118: فكرة ٢٧ (حفظ آية بالتكرار مع إخفاء تدريجي) من قائمة الخمسين.
// نص المصحف من مشروع تنزيل (tanzil.net) — عثماني، CC BY 3.0، من غير أي تعديل.
(function () {
  'use strict';
  var installed = false;
  var REP = 7; // عدد التكرارات
  var SHORT = [112, 113, 114, 108, 110, 103, 105, 106, 107, 109, 111, 101, 1];
  function num(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function db() {
    var s = store.get('hifz', null);
    if (!s || typeof s !== 'object') s = {};
    if (!s.s) s.s = 112;
    if (typeof s.a !== 'number') s.a = 0;
    if (typeof s.rep !== 'number') s.rep = 0;
    s.done = s.done || {};
    return s;
  }
  function save(s) { store.set('hifz', s); }
  function refresh() {
    var old = document.getElementById('hifz');
    var fresh = hifzSec();
    if (old && old.parentNode) old.parentNode.replaceChild(fresh, old);
  }
  function surah(n) {
    var q = window.QURAN && window.QURAN.surahs ? window.QURAN.surahs : [];
    for (var i = 0; i < q.length; i++) if (q[i] && q[i].n === n) return q[i];
    return null;
  }

  function hifzSec() {
    var s = db();
    var su = surah(s.s);
    if (!su) {
      return sec('hifz', 'حفظ آية بالتكرار', 'نص المصحف', h('p', { class: 'note' }, 'نص المصحف لسه بيحمّل. اقفل الصفحة وافتحها تاني.'));
    }
    var ayat = su.ayat || [];
    if (s.a >= ayat.length) s.a = 0;
    var text = ayat[s.a] || '';
    var words = text.split(/\s+/).filter(Boolean);
    var pct = Math.min(100, s.rep * 15);
    var marked = words.map(function (w, i) {
      var hide = ((i * 37 + (s.a + 1) * 11 + s.rep * 5) % 100) < pct;
      return h('span', { style: 'display:inline-block;margin:0 3px;' + (hide ? 'opacity:.35' : '') }, hide ? '•••' : w);
    });

    var chips = h('div', { class: 'chips' }, SHORT.map(function (n) {
      var x = surah(n);
      var on = n === s.s;
      return h('button', {
        type: 'button', class: 'chip' + (on ? ' on' : ''),
        onclick: function () { var z = db(); z.s = n; z.a = 0; z.rep = 0; save(z); refresh(); }
      }, (x ? x.name : num(n)));
    }));

    var doneKey = s.s + ':' + (s.a + 1);
    var finished = !!s.done[doneKey];
    var doneCount = Object.keys(s.done).length;

    return sec('hifz', 'حفظ آية بالتكرار', 'الآية بتتخفي كل ما تكرر',
      chips,
      h('div', { style: 'background:rgba(127,127,127,.10);border-radius:16px;padding:14px 16px;margin:10px 0;line-height:2.1;font-size:19px;text-align:center' },
        h('div', { style: 'font-size:12px;opacity:.7;margin-bottom:8px' }, su.name + ' · آية ' + num(s.a + 1) + ' من ' + num(ayat.length)),
        h('div', { dir: 'rtl' }, marked)),
      h('div', { style: 'height:9px;background:rgba(127,127,127,.22);border-radius:6px;overflow:hidden;margin:8px 0' },
        h('div', { style: 'height:100%;width:' + Math.round((Math.min(s.rep, REP) / REP) * 100) + '%;background:' + (s.rep >= REP ? '#2f9e6f' : '#2f7d8a') + ';border-radius:6px' })),
      h('p', { class: 'note', style: 'margin:6px 0 10px' },
        (s.rep >= REP) ? 'اتكررت ' + num(REP) + ' مرات — تقدر تكمل للآية اللي بعدها.' : 'كررت ' + num(Math.min(s.rep, REP)) + ' من ' + num(REP) + ' · متخفي ' + num(pct) + '٪ من الكلمات'),
      h('div', { class: 'lc-row' },
        h('button', {
          type: 'button', class: 'btn main',
          onclick: function () {
            var z = db();
            if (z.rep >= REP) { z.rep = 0; }
            else {
              z.rep++;
              if (z.rep >= REP) z.done[z.s + ':' + (z.a + 1)] = 1;
            }
            save(z); refresh();
          }
        }, s.rep >= REP ? 'كرر تاني من الأول' : 'كررت — كمّل'),
        h('button', {
          type: 'button', class: 'btn',
          onclick: function () {
            var z = db();
            z.a = (z.a + 1) % ayat.length; z.rep = 0;
            save(z); refresh();
          }
        }, 'الآية اللي بعدها'),
        h('button', {
          type: 'button', class: 'btn',
          onclick: function () { var z = db(); z.a = (z.a - 1 + ayat.length) % ayat.length; z.rep = 0; save(z); refresh(); }
        }, 'اللي قبلها')),
      h('p', { class: 'note' }, 'حفظت ' + num(doneCount) + ' آية لحد دلوقتي. الحفظ والتكرار بيتسجلوا على جهازك بس.'),
      h('p', { class: 'note' }, 'النص: مشروع تنزيل (tanzil.net) — رواية عثمانية، رخصة CC BY 3.0، من غير تعديل. ', h('a', { href: 'https://tanzil.net/docs/text_license', target: '_blank', rel: 'noopener', style: 'text-decoration:underline' }, 'رخصة النص')));
  }

  function install() {
    if (installed) return true;
    if (typeof BUILTIN === 'undefined' || typeof MODULES === 'undefined') return false;
    BUILTIN.hifz = hifzSec;
    try { TITLES.hifz = 'حفظ آية بالتكرار'; } catch (e) {}
    try { if (MODULES.faith && MODULES.faith.secs.indexOf('hifz') < 0) MODULES.faith.secs.push('hifz'); } catch (e) {}
    installed = true;
    return true;
  }
  function boot() {
    install();
    setTimeout(install, 0); setTimeout(install, 400); setTimeout(install, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', boot);
})();
