// v124: فكرة ٣٤ من قائمة الخمسين — لحظات مصورة: ألبوم محلي للبنت.
// الصور بتتصغّر وتتحفظ في IndexedDB على الجهاز بس، مفيش أي حاجة بتترفع لأي مكان.
(function () {
  'use strict';
  function num(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  var DB_NAME = 'mk-album', STORE = 'photos';

  function openDb() {
    return new Promise(function (res, rej) {
      if (!window.indexedDB) { rej(new Error('no-idb')); return; }
      var rq = indexedDB.open(DB_NAME, 1);
      rq.onupgradeneeded = function () { rq.result.createObjectStore(STORE, { keyPath: 'id', autoIncrement: true }); };
      rq.onsuccess = function () { res(rq.result); };
      rq.onerror = function () { rej(rq.error || new Error('idb')); };
    });
  }
  function idbAdd(rec) {
    return openDb().then(function (db) {
      return new Promise(function (res, rej) {
        var tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).add(rec);
        tx.oncomplete = function () { db.close(); res(); };
        tx.onerror = function () { db.close(); rej(tx.error); };
      });
    });
  }
  function idbAll() {
    return openDb().then(function (db) {
      return new Promise(function (res, rej) {
        var tx = db.transaction(STORE, 'readonly');
        var rq = tx.objectStore(STORE).getAll();
        rq.onsuccess = function () { db.close(); res(rq.result || []); };
        rq.onerror = function () { db.close(); rej(rq.error); };
      });
    });
  }
  function idbDel(id) {
    return openDb().then(function (db) {
      return new Promise(function (res, rej) {
        var tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).delete(id);
        tx.oncomplete = function () { db.close(); res(); };
        tx.onerror = function () { db.close(); rej(tx.error); };
      });
    });
  }
  function shrink(file, cb) {
    var rd = new FileReader();
    rd.onload = function () {
      var img = new Image();
      img.onload = function () {
        var M = 1000, w = img.width, hgt = img.height;
        if (w > M || hgt > M) { var r = Math.min(M / w, M / hgt); w = Math.round(w * r); hgt = Math.round(hgt * r); }
        var cv = document.createElement('canvas'); cv.width = w; cv.height = hgt;
        cv.getContext('2d').drawImage(img, 0, 0, w, hgt);
        cb(cv.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = function () { cb(null); };
      img.src = rd.result;
    };
    rd.onerror = function () { cb(null); };
    rd.readAsDataURL(file);
  }
  function fmtDate(ts) {
    try { return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(ts)); }
    catch (e) { return ''; }
  }

  function albumSec() {
    var fileInp = h('input', { type: 'file', accept: 'image/*', style: 'display:none' });
    var grid = h('div', { style: 'display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:8px 0' });
    var msg = h('p', { class: 'note', style: 'margin:0' });
    var viewer = null;

    function closeViewer() { if (viewer) { viewer.remove(); viewer = null; } }
    function openViewer(it) {
      closeViewer();
      var armed = false;
      var delBtn = h('button', { type: 'button', class: 'btn', onclick: function () {
        if (!armed) { armed = true; delBtn.textContent = 'متأكد؟ اضغط تاني للمسح'; return; }
        idbDel(it.id).then(function () { toast('اتمسحت'); closeViewer(); refresh(); });
      } }, 'امسح الصورة');
      viewer = h('div', {
        style: 'position:fixed;inset:0;background:rgba(0,0,0,.88);z-index:1200;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:18px',
        onclick: function (e) { if (e.target === viewer) closeViewer(); }
      },
        h('img', { src: it.img, alt: '', style: 'max-width:100%;max-height:70vh;border-radius:12px;object-fit:contain' }),
        h('p', { class: 'note', style: 'color:#fff;margin:0' }, fmtDate(it.ts)),
        h('div', { class: 'lc-row' }, delBtn,
          h('button', { type: 'button', class: 'btn main', onclick: closeViewer }, 'اقفل')));
      document.body.appendChild(viewer);
    }
    function render(items) {
      items.sort(function (a, b) { return b.ts - a.ts; });
      msg.textContent = items.length ? 'عدد اللحظات: ' + num(items.length) : 'لسه مفيش لحظات. ضيف أول صورة من الزرار فوق.';
      grid.replaceChildren.apply(grid, items.map(function (it) {
        return h('button', { type: 'button', style: 'background:none;border:0;padding:0;cursor:pointer', onclick: function () { openViewer(it); } },
          h('img', { src: it.img, alt: '', style: 'width:100%;aspect-ratio:1;object-fit:cover;border-radius:12px;display:block' }));
      }));
    }
    function refresh() {
      idbAll().then(render).catch(function () {
        msg.textContent = 'المتصفح مش سامح بالتخزين المحلي للصور.';
      });
    }
    fileInp.addEventListener('change', function () {
      var f = fileInp.files && fileInp.files[0];
      fileInp.value = '';
      if (!f) return;
      msg.textContent = 'بنجهّز الصورة…';
      shrink(f, function (dataUrl) {
        if (!dataUrl) { msg.textContent = 'الملف ده مش صورة واضحة. جرّب صورة تانية.'; return; }
        idbAdd({ ts: Date.now(), img: dataUrl }).then(function () { toast('اتحفظت اللحظة'); refresh(); })
          .catch(function () { msg.textContent = 'مقدرش أحفظ — ممكن مساحة الجهاز تكون مليانة.'; });
      });
    });
    refresh();
    return sec('album', 'لحظات مصورة', 'ألبوم البنت — الصور على جهازك بس',
      h('div', { class: 'lc-row' },
        h('button', { type: 'button', class: 'btn main', onclick: function () { fileInp.click(); } }, 'ضيف صورة'),
        fileInp),
      msg, grid,
      h('p', { class: 'note' }, 'الصور بتتصغّر وتتخزن على المتصفح ده بس — مفيش أي حاجة بتترفع لأي سيرفر. الصور مش داخلة في «انسخ البيانات» ولا في أي نسخة احتياطية، فاحتفظ بالأصل في الصور.'));
  }

  var installed = false;
  function install() {
    if (installed) return true;
    if (typeof BUILTIN === 'undefined' || typeof MODULES === 'undefined') return false;
    BUILTIN.album = albumSec;
    try { TITLES.album = 'لحظات مصورة'; } catch (e) {}
    try { if (MODULES.family && MODULES.family.secs.indexOf('album') < 0) MODULES.family.secs.push('album'); } catch (e) {}
    installed = true;
    return true;
  }
  function boot() { install(); setTimeout(install, 0); setTimeout(install, 400); setTimeout(install, 1500); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', boot);
})();
