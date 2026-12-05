// v167: شريط «مفيش نت»
(function () {
  'use strict';
  if (typeof h !== 'function' || typeof store === 'undefined') return;

  function css() {
    if (document.getElementById('p165css')) return;
    var s = document.createElement('style');
    s.id = 'p165css';
    s.textContent = [
      '#off165{position:fixed;top:0;left:0;right:0;z-index:60;display:none;padding:7px 12px;text-align:center;font-size:13px;background:#7a2f2f;color:#fff}',
      '#off165.on{display:block}',
      '#p165toast{position:fixed;bottom:110px;left:50%;transform:translateX(-50%);z-index:70;padding:9px 16px;border-radius:999px;background:rgba(20,20,24,.92);color:#fff;font-size:13px;border:1px solid rgba(255,255,255,.16);display:none}',
      '#p165toast.on{display:block}'
    ].join('\n');
    document.head.appendChild(s);
  }

  function toast(msg) {
    var t = document.getElementById('p165toast');
    if (!t) { t = h('div', { id: 'p165toast' }); document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(t.__tm);
    t.__tm = setTimeout(function () { t.classList.remove('on'); }, 1800);
  }

  function known(id) {
    try {
      if (!id) return false;
      if (typeof TITLES !== 'undefined' && TITLES[id]) return true;
      if (typeof SECTIONS !== 'undefined' && SECTIONS.indexOf(id) >= 0) return true;
      if (typeof BUILTIN !== 'undefined' && typeof BUILTIN[id] === 'function') return true;
    } catch (e) {}
    return false;
  }
  function secId() {
    var hsh = String(location.hash || '').replace(/^#/, '');
    if (known(hsh)) return hsh;
    var secs = document.querySelectorAll('#sections > section');
    for (var i = 0; i < secs.length; i++) { if (secs[i].style.display !== 'none' && known(secs[i].id)) return secs[i].id; }
    return '';
  }
  function openSection(id) {
    var t = nameOf(id);
    var btns = document.querySelectorAll('button.menubtn');
    for (var j = 0; j < btns.length; j++) {
      var lab = btns[j].querySelector('.t');
      if (lab && lab.textContent.trim() === t) { btns[j].click(); return true; }
    }
    try { location.hash = id; } catch (e) {}
    return false;
  }
  function nameOf(id) {
    try { return titleOf(id) || id; } catch (e) { return id; }
  }

  // ١) شريط مفيش نت
  function offline() {
    var bar = h('div', { id: 'off165', role: 'status' }, 'مفيش نت — كل حاجة محفوظة على الجهاز وهتتحدّث لوحدها لما الشبكة ترجع');
    document.body.appendChild(bar);
    function sync() { bar.classList.toggle('on', navigator.onLine === false); }
    window.addEventListener('online', function () { sync(); toast('النت رجع'); });
    window.addEventListener('offline', sync);
    sync();
  }

  function boot() {
    try { css(); } catch (e) {}
    try { offline(); } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 0);
  try { window.__p165 = { sec: secId }; } catch (e) {}
})();
