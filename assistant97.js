// v97: المساعد كأيقونة عايمة على كل الشاشات. مكوّن واحد متركّب مرة واحدة، وبيفتح نفس BUILTIN.ai.
(function () {
  'use strict';
  var panel, body, fab, inst, orig;
  function css() {
    var st = document.createElement('style');
    st.textContent = '#qfab{bottom:calc(env(safe-area-inset-bottom,0px) + 108px) !important}#aifab{position:fixed;left:14px;bottom:calc(env(safe-area-inset-bottom,0px) + 176px);z-index:1001;width:54px;height:54px;border-radius:18px;border:1px solid rgba(255,255,255,.5);background:linear-gradient(165deg,rgba(255,255,255,.4) 0%,rgba(255,255,255,0) 48%),linear-gradient(160deg,#8d83c9,#4e4690);box-shadow:0 8px 18px -6px rgba(40,30,90,.55),inset 0 1px 0 rgba(255,255,255,.7),inset 0 -3px 6px rgba(20,10,60,.3);display:flex;align-items:center;justify-content:center;padding:0;color:#fff}' +
      '#aifab svg{width:30px;height:30px;stroke:#fff;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 2px 2px rgba(20,10,60,.45))}#aifab:active{transform:scale(.94)}' +
      'body:has(#qsheet.on) #aifab,body:has(#aipanel.on) #aifab,body:has(#qfab.open) #aifab{opacity:0;pointer-events:none}' +
      '#aipanel{position:fixed;inset:0;z-index:1200;background:rgba(0,0,0,.45);display:none}#aipanel.on{display:block}' +
      '#aipanel .aisheet{position:absolute;left:0;right:0;bottom:0;top:7vh;background:var(--bg,#f6f8f6);color:var(--ink,#1c2622);border-radius:24px 24px 0 0;display:flex;flex-direction:column;box-shadow:0 -10px 30px rgba(0,0,0,.35)}' +
      '[data-theme=dark] #aipanel .aisheet{background:#171e1b;color:#eef2ef}#aipanel .aihead{display:flex;align-items:center;justify-content:space-between;padding:12px 16px;font-weight:700}#aipanel .aibody{overflow:auto;padding:0 12px calc(env(safe-area-inset-bottom,0px) + 16px);-webkit-overflow-scrolling:touch}';
    document.head.appendChild(st);
  }
  function open() {
    if (!inst) { inst = orig(); body.appendChild(inst); }
    panel.classList.add('on'); panel.setAttribute('aria-hidden', 'false');
  }
  function close() { panel.classList.remove('on'); panel.setAttribute('aria-hidden', 'true'); }
  function install() {
    if (typeof BUILTIN !== 'object' || !BUILTIN.ai || typeof svgIcon !== 'function' || typeof h !== 'function' || !document.body) return false;
    if (document.getElementById('aifab')) return true;
    css(); orig = BUILTIN.ai;
    BUILTIN.ai = function () { return sec('ai', 'مساعد ذكي', 'المساعد', h('p', { class: 'note' }, 'المساعد متاح من الأيقونة العايمة على أي شاشة.'), h('button', { type: 'button', class: 'btn main', onclick: open }, 'افتح المساعد')); };
    fab = h('button', { type: 'button', id: 'aifab', 'aria-label': 'المساعد', onclick: open }, svgIcon('ai'));
    body = h('div', { class: 'aibody' });
    panel = h('div', { id: 'aipanel', 'aria-hidden': 'true', onclick: function (e) { if (e.target === panel) close(); } },
      h('div', { class: 'aisheet', role: 'dialog', 'aria-label': 'المساعد' },
        h('div', { class: 'aihead' }, h('span', {}, 'المساعد'), h('button', { type: 'button', class: 'btn', 'aria-label': 'إغلاق', onclick: close }, 'إغلاق')), body));
    document.body.append(fab, panel);
    return true;
  }
  var n = 0; (function t() { if (install() || ++n > 80) return; setTimeout(t, 100); })();
})();
