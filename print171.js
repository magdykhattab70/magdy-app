// v171: زر «اطبع» في شريط الرجوع — بيطبع القسم اللي انت فيه أو يحفظه PDF من شيت المشاركة.
(function () {
  'use strict';
  if (typeof h !== 'function') return;

  function css() {
    if (document.getElementById('p171css')) return;
    var s = document.createElement('style');
    s.id = 'p171css';
    s.textContent = [
      '#print171{margin-inline-start:auto;padding:6px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:inherit;font:inherit;font-size:13px}',
      '@media print{',
      ' html,body,#appview,main,#sections{background:#fff !important;color:#000 !important}',
      ' #hero.top,header#hero,nav.tabbar,.tabbar,#backrow,#ach,#homeapps,#menu,.subtabs,.treeStrip,#treeStrip,#backupNudge,#off165,#q162top,#p165toast,#print171{display:none !important}',
      ' section{display:none !important}',
      ' section.printme{display:block !important;border:0 !important;background:#fff !important;color:#000 !important;box-shadow:none !important;padding:0 !important;margin:0 !important}',
      ' section.printme *{color:#000 !important;background:transparent !important;border-color:#bbb !important;text-shadow:none !important}',
      '}'
    ].join('\n');
    document.head.appendChild(s);
  }

  function visibleSection() {
    var all = document.querySelectorAll('section');
    for (var i = 0; i < all.length; i++) {
      var s = all[i];
      if (!s.id) continue;
      if (s.offsetParent === null) continue;
      if (s.getBoundingClientRect().height < 40) continue;
      return s;
    }
    return null;
  }

  function markEl(sec) {
    if (!sec) return null;
    Array.prototype.forEach.call(document.querySelectorAll('section.printme'), function (s) { s.classList.remove('printme'); });
    sec.classList.add('printme');
    return sec;
  }

  function inlinePrint() {
    var sec = document.getElementById('vacc');
    if (!sec || document.getElementById('print171v')) return;
    sec.appendChild(h('button', { type: 'button', id: 'print171v', class: 'btn', style: 'margin-top:8px', onclick: function () {
      markEl(sec);
      try { window.print(); } catch (e) {}
    } }, 'اطبع الجدول أو احفظه PDF'));
  }

  function mark() {
    var sec = visibleSection();
    if (!sec) return null;
    Array.prototype.forEach.call(document.querySelectorAll('section.printme'), function (s) { s.classList.remove('printme'); });
    sec.classList.add('printme');
    return sec;
  }

  function btn() {
    var row = document.getElementById('backrow');
    if (!row || document.getElementById('print171')) return;
    row.appendChild(h('button', { type: 'button', id: 'print171', onclick: function () {
      var sec = mark();
      if (!sec) return;
      try { window.print(); } catch (e) {}
    } }, 'اطبع'));
    window.addEventListener('afterprint', function () {
      Array.prototype.forEach.call(document.querySelectorAll('section.printme'), function (s) { s.classList.remove('printme'); });
    });
  }

  function tickAll() { try { btn(); } catch (e) {} try { inlinePrint(); } catch (e) {} }
  function boot() { try { css(); } catch (e) {} tickAll(); setInterval(tickAll, 1500); document.addEventListener('click', function () { setTimeout(tickAll, 120); }, true); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 0);
  window.addEventListener('load', tickAll);
  try { window.__print171 = { mark: mark, inline: inlinePrint }; } catch (e) {}
})();
