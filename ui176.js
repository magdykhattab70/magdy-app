// v176: تلات حاجات صغيرة — (١) كارت حالة البيانات في الإعدادات (المساحة + آخر نسخة)،
// (٢) التبويب النشط بيتوسّط نفسه في شريط التبويبات، (٣) شريط تقدّم رفيع لتحت الهيدر في الصفحات الطويلة.
// كله محلي: مفيش أي نداء شبكة، ومفيش أي لمس للبيانات المحفوظة.
(function () {
  'use strict';
  if (window.__ui176) return;
  window.__ui176 = true;
  if (typeof h !== 'function') return;

  function num(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function kb(n) { return n >= 1048576 ? num((n / 1048576).toFixed(1)) + ' ميجا' : num(Math.max(1, Math.round(n / 1024))) + ' كيلو'; }
  function allData() { try { return store.all() || {}; } catch (e) { return {}; } }

  // ---------- (١) كارت حالة البيانات في الإعدادات ----------
  function dataCard() {
    var all = allData();
    var size = 0;
    try { size = JSON.stringify(all).length; } catch (e) { size = 0; }
    var cap = 5 * 1048576; // المتصفح بيدي حوالي ٥ ميجا للتخزين المحلي
    var pct = Math.min(100, Math.round(size / cap * 100));
    var last = Number(store.get('lastFileExport', 0)) || Number(store.get('lastExport', 0)) || 0;
    var lastTxt = last ? num(new Date(last).toLocaleDateString('ar-EG')) : 'لسه مفيش نسخة محفوظة';
    var bar = h('div', { style: 'height:8px;border-radius:999px;background:rgba(255,255,255,.10);overflow:hidden;margin:8px 0 6px' },
      h('div', { style: 'height:100%;width:' + Math.max(2, pct) + '%;border-radius:999px;background:linear-gradient(90deg,#5ad1a8,#3f9f7d)' }));
    return h('div', { class: 'card', id: 'ui176data', style: 'margin-top:14px' },
      h('b', {}, 'حالة البيانات على الجهاز'),
      h('p', { class: 'note', style: 'margin:6px 0 0' }, 'المساحة المستخدمة: ' + kb(size) + ' من حوالي ٥ ميجا (' + num(pct) + '٪)'),
      bar,
      h('p', { class: 'note', style: 'margin:0' }, 'آخر نسخة احتياطية: ' + lastTxt),
      h('p', { class: 'note', style: 'margin:6px 0 0' }, 'النسخة الاحتياطية ملف خاص وغير مشفّر، وفيه السجلات النصية بس من غير صور.'));
  }

  function fillSettings() {
    var list = document.querySelectorAll('section#settings');
    if (!list.length) return;
    var target = null;
    for (var i = list.length - 1; i >= 0; i--) {
      if (list[i].getBoundingClientRect().height > 40) { target = list[i]; break; }
    }
    if (!target) target = list[list.length - 1];
    var olds = document.querySelectorAll('#ui176data');
    for (var j = 0; j < olds.length; j++) {
      if (olds[j].parentElement !== target) { try { olds[j].remove(); } catch (e) {} }
    }
    if (target.querySelector('#ui176data')) return;
    try { target.appendChild(dataCard()); } catch (e) {}
  }

  // ---------- (٢) توسيط أي زرار جوه صف بيتزحلق أفقي ----------
  function scrollerOf(el) {
    var n = el && el.parentElement;
    while (n && n !== document.body) {
      var ox = '';
      try { ox = getComputedStyle(n).overflowX; } catch (e) { ox = ''; }
      if ((ox === 'auto' || ox === 'scroll') && n.scrollWidth > n.clientWidth + 8) return n;
      n = n.parentElement;
    }
    return null;
  }

  function centerIn(el) {
    var c = scrollerOf(el);
    if (!c) return false;
    return centerInRow(c, el);
  }

  function centerInRow(c, el) {
    try { el.scrollIntoView({ block: 'nearest', inline: 'center' }); return true; } catch (e) {}
    var cr = c.getBoundingClientRect(), er = el.getBoundingClientRect();
    var dx = (er.left - cr.left) - (c.clientWidth - er.width) / 2;
    var max = c.scrollWidth - c.clientWidth;
    var rtl = false;
    try { rtl = getComputedStyle(c).direction === 'rtl'; } catch (e2) {}
    c.scrollLeft = rtl ? Math.max(-max, Math.min(0, c.scrollLeft - dx)) : Math.max(0, Math.min(max, c.scrollLeft + dx));
    return true;
  }

  function centerActive() {
    var all = document.querySelectorAll('*');
    for (var i = 0; i < all.length; i++) {
      var n = all[i];
      if (n.scrollWidth <= n.clientWidth + 8) continue;
      var ox = '';
      try { ox = getComputedStyle(n).overflowX; } catch (e) { continue; }
      if (ox !== 'auto' && ox !== 'scroll') continue;
      var act = n.querySelector('[aria-pressed="true"]');
      if (act) centerInRow(n, act);
    }
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var b = t.closest('button,[aria-pressed]');
    if (!b) return;
    setTimeout(function () { centerIn(b); }, 60);
    setTimeout(centerActive, 180);
  }, true);

  // ---------- (٤) تأكيد قبل تنضيف الكاش ----------
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var b = t.closest('button');
    if (!b) return;
    var txt = (b.textContent || '').trim();
    if (txt.indexOf('امسح الكاش') !== 0) return;
    if (b.dataset.ui176ok === '1') { b.dataset.ui176ok = ''; return; }
    e.preventDefault();
    e.stopPropagation();
    b.dataset.ui176ok = '1';
    b.textContent = 'متأكد؟ دوس تاني';
    setTimeout(function () {
      if (b.dataset.ui176ok === '1') { b.dataset.ui176ok = ''; b.textContent = txt; }
    }, 7000);
  }, true);

  // ---------- (٣) شريط تقدّم ----------
  function bar() {
    var b = document.getElementById('ui176prog');
    if (b) return b;
    b = h('div', { id: 'ui176prog', style: 'position:fixed;top:0;left:0;right:0;height:3px;z-index:9999;background:transparent;pointer-events:none' },
      h('div', { id: 'ui176progfill', style: 'height:100%;width:0;background:linear-gradient(90deg,#5ad1a8,#8fb8ff);transition:width .08s linear' }));
    document.body.appendChild(b);
    return b;
  }

  function updateProg() {
    var b = bar();
    var fill = b.firstChild;
    var doc = document.documentElement;
    var max = (doc.scrollHeight - window.innerHeight);
    var long = max > window.innerHeight * 0.8;
    b.style.display = long ? 'block' : 'none';
    var p = long ? Math.min(100, Math.max(0, Math.round(window.scrollY / max * 100))) : 0;
    fill.style.width = p + '%';
  }

  var lastSection = '';
  function tick() {
    try { fillSettings(); } catch (e) {}
    try {
      var vis = document.querySelector('section');
      var all = document.querySelectorAll('section');
      var cur = '';
      for (var i = 0; i < all.length; i++) {
        if (all[i].offsetParent === null) continue;
        if (all[i].getBoundingClientRect().height < 40) continue;
        cur = all[i].id || '';
        break;
      }
      if (cur && cur !== lastSection) { lastSection = cur; centerActive(); }
    } catch (e) {}
    try { updateProg(); } catch (e) {}
  }

  window.addEventListener('scroll', function () { try { updateProg(); } catch (e) {} }, { passive: true });
  window.addEventListener('resize', function () { try { updateProg(); } catch (e) {} });
  window.addEventListener('load', tick);
  setTimeout(tick, 300);
  setInterval(tick, 1200);
  document.addEventListener('click', function () { setTimeout(tick, 150); }, true);

  try { window.__ui176api = { dataCard: dataCard, centerActive: centerActive, centerIn: centerIn, updateProg: updateProg }; } catch (e) {}
})();
