// v170: زرار «انسخ الجدول كنص» في قسم التطعيمات (الإعدادات فيها نسخة التطبيق وزر التحديث أصلاً)
(function () {
  'use strict';
  if (typeof h !== 'function') return;

  function toast(msg) {
    var t = document.getElementById('p165toast');
    if (!t) { t = h('div', { id: 'p165toast' }); document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(t.__tm);
    t.__tm = setTimeout(function () { t.classList.remove('on'); }, 2200);
  }

  function copyText(txt, okMsg) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(function () { toast(okMsg); }, function () { toast('مقدرتش أنسخ — جرّب تختار النص بإيدك'); });
      } else { toast('مقدرتش أنسخ — جرّب تختار النص بإيدك'); }
    } catch (e) { toast('مقدرتش أنسخ'); }
  }

  function vaccCopy() {
    var sec = document.getElementById('vacc');
    if (!sec || document.getElementById('copy169')) return;
    var btn = h('button', { type: 'button', class: 'btn', id: 'copy169', style: 'margin-top:10px', onclick: function () {
      var CALC = window.__VACCALC, VT = window.__VACC;
      if (!CALC || !VT) { toast('الجدول مش محمّل'); return; }
      var ch = {}; try { ch = store.get('child', {}) || {}; } catch (e) {}
      var given = {}; try { given = (store.get('vacc', {}) || {}).given2 || {}; } catch (e) {}
      var lines = ['جدول التطعيمات — من الجدول الرسمي، والكارت أو الوحدة الصحية هي المرجع'];
      if (ch.dob) lines.push('تاريخ الميلاد: ' + ch.dob);
      (VT.main || []).forEach(function (r) {
        var due = ch.dob ? CALC.dueOf(ch.dob, r[2]) : null;
        lines.push('• ' + r[1] + ' — ' + (due ? CALC.iso(due) : 'من تاريخ الميلاد') + (given[r[0]] ? ' — اتاخد' : ''));
      });
      copyText(lines.join('\n'), 'اتنسخ جدول التطعيمات');
    } }, 'انسخ الجدول كنص');
    sec.appendChild(btn);
  }

  function tick() { try { vaccCopy(); } catch (e) {} }
  function start() {
    tick();
    setInterval(tick, 1500);
    document.addEventListener('click', function () { setTimeout(tick, 120); }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
  try { window.__tools169 = { tick: tick }; } catch (e) {}
})();
