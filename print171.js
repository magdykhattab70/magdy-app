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
      ' body{background:#fff !important;color:#000 !important}',
      ' #tabbar,.tabbar,#backrow,.navtab,#ach,#homeapps,#menu,#hero,.substrip,#substrip,#treeStrip,#backupNudge,#off165,#q162top,#p165toast,#print171{display:none !important}',
      ' main>*{display:none !important}',
      ' main>#sections{display:block !important}',
      ' #sections>section{display:none !important}',
      ' #sections>section.printme{display:block !important;border:0 !important;background:#fff !important;color:#000 !important;box-shadow:none !important;padding:0 !important}',
      ' #sections>section.printme *{color:#000 !important;background:transparent !important;border-color:#bbb !important}',
      '}'
    ].join('\n');
    document.head.appendChild(s);
  }

  function visibleSection() {
    var secs = document.querySelectorAll('#sections > section');
    for (var i = 0; i < secs.length; i++) { if (secs[i].offsetParent !== null && secs[i].id) return secs[i]; }
    return null;
  }

  function mark() {
    var sec = visibleSection();
    if (!sec) return null;
    Array.prototype.forEach.call(document.querySelectorAll('#sections > section.printme'), function (s) { s.classList.remove('printme'); });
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
      Array.prototype.forEach.call(document.querySelectorAll('#sections > section.printme'), function (s) { s.classList.remove('printme'); });
    });
  }

  function boot() { try { css(); } catch (e) {} try { btn(); } catch (e) {} }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 0);
  window.addEventListener('load', function () { try { btn(); } catch (e) {} });
  try { window.__print171 = { mark: mark }; } catch (e) {}
})();
