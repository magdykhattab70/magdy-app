// v163: زر «فوق» بسيط يظهر لما تنزل في الصفحة (البحث موجود أصلاً في الرئيسية)
(function () {
  'use strict';
  if (typeof h !== 'function') return;
  function style() {
    if (document.getElementById('q162css')) return;
    var s = document.createElement('style');
    s.id = 'q162css';
    s.textContent = '#q162top{position:fixed;inset-inline-start:12px;bottom:96px;z-index:40;width:44px;height:44px;border-radius:50%;display:none;align-items:center;justify-content:center;border:1px solid rgba(255,255,255,.18);background:rgba(18,18,22,.86);color:#fff;font-size:19px;line-height:1;backdrop-filter:blur(6px);box-shadow:0 6px 18px rgba(0,0,0,.45)}#q162top.on{display:flex}';
    document.head.appendChild(s);
  }
  function boot() {
    if (document.getElementById('q162top')) return;
    style();
    var b = h('button', { type: 'button', id: 'q162top', 'aria-label': 'فوق', onclick: function () { window.scrollTo({ top: 0, behavior: 'smooth' }); } }, '↑');
    document.body.appendChild(b);
    window.addEventListener('scroll', function () {
      b.classList.toggle('on', window.scrollY > 700);
    }, { passive: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 0);
})();
