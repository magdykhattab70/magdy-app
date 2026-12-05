// v146: نسخة احتياطية كملف — تصدير كل بيانات التطبيق في ملف JSON على الموبايل، واستيرادها من ملف.
// نفس مخزن التطبيق (store.all/store.set). مفيش أي رفع لأي سيرفر.
(function () {
  'use strict';
  if (typeof BUILTIN === 'undefined') return;
  function num(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function stamp() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function fmtSize(n) { return n > 1024 * 1024 ? num((n / 1048576).toFixed(1)) + ' ميجا' : num(Math.round(n / 1024)) + ' كيلو'; }

  function payload() {
    var all = {};
    try { all = store.all() || {}; } catch (e) { all = {}; }
    return {
      app: 'magdy-app',
      at: new Date().toISOString(),
      build: (typeof window.__BUILD !== 'undefined' ? window.__BUILD : null),
      private: true,
      encrypted: false,
      note: 'ملف خاص وغير مشفّر — فيه سجلات التطبيق النصية بس، من غير صور. أي حد يفتحه يقدر يقرا اللي فيه، فخليه على جهازك.',
      photos: 'not included',
      data: all
    };
  }

  function backupFileSec() {
    var out = h('div', {});
    function draw() {
      var all = {};
      try { all = store.all() || {}; } catch (e) {}
      var keys = Object.keys(all);
      var size = 0;
      try { size = JSON.stringify(all).length; } catch (e) {}
      var last = store.get('lastFileExport', 0);
      var msg = h('p', { class: 'note' });
      var lastStat = h('b', {}, last ? num(new Date(last).toLocaleDateString('ar-EG')) : 'لسه مفيش');
      var picked = null;
      var preview = h('div', {});
      var confirmBtn = h('button', {
        type: 'button', class: 'btn main', style: 'display:none',
        onclick: function () {
          if (!picked) return;
          var snap = payload();
          store.set('preRestore', snap);
          var n = 0;
          Object.keys(picked.data).forEach(function (k) { store.set(k, picked.data[k]); n++; });
          msg.textContent = 'تم ✓ — رجّعت ' + num(n) + ' مجموعة بيانات. بعمل تحديث للصفحة...';
          setTimeout(function () { location.reload(); }, 700);
        }
      }, 'استورد الملف دلوقتي');

      function doExport() {
        var p = payload();
        var txt = JSON.stringify(p);
        var name = 'magdy-backup-private-' + stamp() + '.json';
        var ok = false;
        try {
          var blob = new Blob([txt], { type: 'application/json' });
          var url = URL.createObjectURL(blob);
          var a = h('a', { href: url, download: name, style: 'display:none' });
          document.body.appendChild(a);
          a.click();
          setTimeout(function () { try { document.body.removeChild(a); URL.revokeObjectURL(url); } catch (e) {} }, 4000);
          ok = true;
        } catch (e) { ok = false; }
        store.set('lastFileExport', Date.now());
        try { lastStat.textContent = num(new Date().toLocaleDateString('ar-EG')); } catch (e) {}
        msg.textContent = ok
          ? 'الملف ' + name + ' نزل — اسمه مكتوب فيه private. لو المتصفح فتح شيت المشاركة، اختار «حفظ في ملفات» ومتبعتوش في شات.'
          : 'المتصفح منع التنزيل. جرّب تفتح التطبيق من سفاري وكرّر.';
      }

      function readFile(file) {
        if (!file) return;
        var r = new FileReader();
        r.onload = function () {
          var o = null;
          try { o = JSON.parse(String(r.result || '')); } catch (e) { o = null; }
          if (!o || typeof o !== 'object' || !o.data || typeof o.data !== 'object') {
            preview.replaceChildren(h('p', { class: 'note' }, 'الملف ده مش نسخة احتياطية من التطبيق.'));
            confirmBtn.style.display = 'none';
            return;
          }
          picked = o;
          try { fileName.textContent = (file && file.name) ? String(file.name) : 'ملف مختار'; } catch (e) {}
          var at = String(o.at || '').slice(0, 10);
          var n = Object.keys(o.data).length;
          preview.replaceChildren(
            h('div', { class: 'card' },
              h('h3', {}, 'الملف اللي اخترته'),
              h('div', { class: 'grid' },
                h('div', { class: 'stat' }, h('small', {}, 'تاريخ النسخة'), h('b', {}, at ? num(at.split('-').reverse().join(' / ')) : 'مش مكتوب')),
                h('div', { class: 'stat' }, h('small', {}, 'عدد المجموعات'), h('b', {}, num(n))),
                h('div', { class: 'stat' }, h('small', {}, 'نسخة التطبيق'), h('b', {}, o.build ? num(String(o.build)) : '—'))),
              h('p', { class: 'note' }, 'لو استوردت، البيانات الحالية هتتستبدل باللي في الملف. هعمل نسخة من الحالية الأول في مكان لوحدها لو احتجت ترجع.')));
          confirmBtn.style.display = '';
        };
        r.readAsText(file);
      }

      var fileName = h('span', { class: 'note', style: 'margin-inline-start:8px' }, 'مفيش ملف مختار');
      var fileIn = h('input', { type: 'file', accept: '.json,application/json', 'aria-label': 'اختار ملف النسخة الاحتياطية', style: 'position:absolute;left:-9999px;width:1px;height:1px;opacity:0' });
      var pickBtn = h('button', { type: 'button', class: 'btn', onclick: function () { fileIn.click(); } }, 'اختار ملف من الموبايل');
      fileIn.addEventListener('change', function () { readFile(fileIn.files && fileIn.files[0]); });

      out.replaceChildren(
        h('div', { class: 'card' },
          h('h3', {}, 'صدّر ملف'),
          h('p', { class: 'note' }, 'بينزل ملف JSON صغير فيه سجلات التطبيق: المصاريف، المهام، الأكل، التطعيمات، المناسبات، الملاحظات. الصور مش داخلة فيه.'),
          h('p', { class: 'note', style: 'color:var(--ink)' }, 'الملف ده خاص بيك وغير مشفّر: نص عادي، أي حد يفتحه يقدر يقرا اللي فيه. سيبه في «ملفات» على جهازك، ومتبعتوش في شات ولا على إيميل.'),
          h('div', { class: 'grid' },
            h('div', { class: 'stat' }, h('small', {}, 'عدد المجموعات'), h('b', {}, num(keys.length))),
            h('div', { class: 'stat' }, h('small', {}, 'الحجم'), h('b', {}, fmtSize(size))),
            h('div', { class: 'stat' }, h('small', {}, 'آخر تصدير'), lastStat)),
          h('button', { type: 'button', class: 'btn main', style: 'margin-top:10px', onclick: doExport }, 'نزّل ملف النسخة'),
          msg),
        h('div', { class: 'card', style: 'margin-top:10px' },
          h('h3', {}, 'استرجع من ملف'),
          h('p', { class: 'note' }, 'اختار الملف اللي نزّلته قبل كده. مش هيحصل أي حاجة غير لما تدوس «استورد الملف دلوقتي».'),
          h('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:8px 0' }, pickBtn, fileName, fileIn),
          preview,
          confirmBtn),
        h('p', { class: 'note' }, 'الملف فيه السجلات النصية بس. الصور في «لحظات مصورة» مش داخلة فيه — بتتحفظ في مخزن منفصل على المتصفح، فاحتفظ بالأصل في تطبيق الصور.'),
        h('p', { class: 'note' }, 'الملف بيتعمل على جهازك، ومفيش أي حاجة بتترفع لأي سيرفر. ومش مشفّر — متحطّوش في مكان عام.'));
    }
    draw();
    return out;
  }

  BUILTIN.backupfile = backupFileSec;
  try { TITLES.backupfile = 'نسخة احتياطية كملف'; } catch (e) {}
  try { if (typeof AREAS !== 'undefined' && AREAS.settings && AREAS.settings.secs.indexOf('backupfile') < 0) AREAS.settings.secs.push('backupfile'); } catch (e) {}
  try { if (typeof MODULES !== 'undefined' && MODULES.settings && MODULES.settings.secs.indexOf('backupfile') < 0) MODULES.settings.secs.push('backupfile'); } catch (e) {}
})();
