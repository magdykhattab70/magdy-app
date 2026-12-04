// تذكير شرب المية كل ساعتين (v89+): اهتزاز + إشعار لو التطبيق مفتوح. بيتفعّل من كارت «مية وحركة».
(function () {
  'use strict';
  var KEY = 'waterrem', GAP = 120 * 60000;
  function cfg() { return store.get(KEY, { on: false, last: 0 }); }
  function cupsToday() { var w = store.get('water', { date: '', cups: 0 }); return w.date === today() ? (w.cups || 0) : 0; }
  function ping() {
    var c = cfg(); if (!c.on) return;
    var now = new Date(), hr = now.getHours();
    if (hr < 8 || hr >= 22) return;
    if (cupsToday() >= 8) return;
    if (Date.now() - (c.last || 0) < GAP) return;
    c.last = Date.now(); store.set(KEY, c);
    var msg = 'وقت كوباية مية. شربت ' + ar(cupsToday()) + ' من ٨ النهاردة.';
    try { if (navigator.vibrate) navigator.vibrate([200, 100, 200]); } catch (e) {}
    try { toast(msg); } catch (e) {}
    try { if ('Notification' in window && Notification.permission === 'granted') new Notification('مية', { body: msg, icon: 'icon-192.png' }); } catch (e) {}
  }
  function wrap() {
    var orig = BUILTIN.water; if (!orig || orig.__wr) return false;
    var f = function () {
      var el = orig(); var c = cfg();
      var b = h('button', { type: 'button', class: 'btn wide', 'aria-pressed': String(!!c.on), onclick: function () {
        var k = cfg(); k.on = !k.on; if (k.on) { k.last = Date.now(); try { if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission(); } catch (e) {} }
        store.set(KEY, k); b.textContent = k.on ? 'التذكير شغال: كل ساعتين من ٨ الصبح لـ١٠ بالليل. اضغط للإيقاف' : 'شغّل تذكير شرب المية كل ساعتين';
        b.setAttribute('aria-pressed', String(!!k.on)); } },
        c.on ? 'التذكير شغال: كل ساعتين من ٨ الصبح لـ١٠ بالليل. اضغط للإيقاف' : 'شغّل تذكير شرب المية كل ساعتين');
      el.appendChild(b);
      el.appendChild(h('p', { class: 'note' }, 'التذكير بيشتغل والتطبيق مفتوح. على الآيفون الاهتزاز مش متاح من المتصفح، فبيظهر تنبيه على الشاشة (وإشعار لو سمحت بيه). بيقف لما توصل ٨ أكواب.'));
      return el;
    };
    f.__wr = 1; BUILTIN.water = f; return true;
  }
  if (!wrap()) { setTimeout(wrap, 300); setTimeout(wrap, 1200); }
  window.addEventListener('load', wrap);
  setInterval(ping, 60000);
})();
