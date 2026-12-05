// إضافات v83: ١٠ أدوات صغيرة جوه الوحدات الموجودة — كلها على الجهاز ومن غير نت.
(function () {
  'use strict';
  var VER = 'v' + (window.__BUILD || '');

  function num2(v) { return Number(v) || 0; }
  function pad(n) { return String(n).padStart(2, '0'); }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseD(s) {
    var m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(s || '').trim());
    if (!m) return null;
    var d = new Date(+m[1], +m[2] - 1, +m[3]);
    return isNaN(d.getTime()) ? null : d;
  }
  function addMonths(d, n) {
    var x = new Date(d.getTime()), day = x.getDate();
    x.setMonth(x.getMonth() + n);
    if (x.getDate() < day) x.setDate(0);
    return x;
  }
  function days(a, b) { return Math.round((b - a) / 86400000); }
  function mKeyOf(iso) { return String(iso || '').slice(0, 7); }
  function arDate(d) { return ar(d.getDate()) + ' / ' + ar(d.getMonth() + 1) + ' / ' + ar(d.getFullYear()); }

  // ===== ١) تقرير الشهر اللي فات (الفلوس) =====
  BUILTIN.prevrep = function () {
    var v = store.get('expenses', { items: [] });
    var items = (v && v.items) || [];
    var curK = mKeyOf(today());
    var d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 1);
    var prevK = ymd(d).slice(0, 7);
    function sum(k) { return items.filter(function (x) { return mKeyOf(x.d) === k; }).reduce(function (a, x) { return a + num2(x.amt); }, 0); }
    function byCat(k) {
      var o = {};
      items.forEach(function (x) { if (mKeyOf(x.d) === k) o[x.cat] = (o[x.cat] || 0) + num2(x.amt); });
      return o;
    }
    var c = sum(curK), p = sum(prevK);
    var body = h('div', {});
    if (!c && !p) {
      body.append(h('p', { class: 'note' }, 'لسه مفيش مصاريف متسجلة في الشهر ده ولا اللي فات، أول ما تسجل هتلاقي المقارنة هنا.'));
      return sec('prevrep', 'الشهر ده مقابل اللي فات', 'مقارنة سريعة', body);
    }
    var diff = p ? Math.round((c - p) / p * 100) : 0;
    var line = p ? (c > p ? 'صرفت أكتر من الشهر اللي فات بـ' + fmt(Math.abs(diff)) + '٪' : c < p ? 'صرفت أقل من الشهر اللي فات بـ' + fmt(Math.abs(diff)) + '٪' : 'صرفت نفس اللي صرفته الشهر اللي فات') : 'مفيش بيانات للشهر اللي فات للمقارنة';
    var catsC = byCat(curK), catsP = byCat(prevK);
    var keys = Object.keys(catsC).concat(Object.keys(catsP)).filter(function (k, i, a) { return a.indexOf(k) === i; });
    var rows = keys.map(function (k) { return { k: k, c: catsC[k] || 0, p: catsP[k] || 0 }; })
      .sort(function (a, b) { return Math.abs(b.c - b.p) - Math.abs(a.c - a.p); }).slice(0, 6);
    body.append(
      h('div', { class: 'grid' },
        h('div', { class: 'stat' }, h('small', {}, 'الشهر ده'), h('b', {}, fmt(c))),
        h('div', { class: 'stat' }, h('small', {}, 'الشهر اللي فات'), h('b', {}, fmt(p)))),
      h('p', { class: 'note' }, line),
      ...rows.map(function (r) {
        var dd = r.c - r.p;
        return h('div', { class: 'row' },
          h('b', {}, r.k),
          h('span', {}, 'كان ' + fmt(r.p) + ' · بقى ' + fmt(r.c)),
          h('span', { style: 'font-weight:700;color:' + (dd > 0 ? '#c9705f' : '#5e8f7e') }, '· ' + (dd === 0 ? 'زي ما هو' : (dd > 0 ? 'زيادة ' + fmt(dd) : 'ناقص ' + fmt(-dd)))));
      }));
    return sec('prevrep', 'الشهر ده مقابل اللي فات', 'مقارنة سريعة', body);
  };

  // ===== ٢) هدف ادخار بشريط تقدم (الفلوس) =====
  BUILTIN.savegoal = function () {
    var g = store.get('savegoal', { name: '', target: 0, saved: 0 });
    var out = h('div', {});
    var draw = function () {
      var pct = g.target > 0 ? Math.min(100, Math.round(num2(g.saved) / num2(g.target) * 100)) : 0;
      var left = Math.max(0, num2(g.target) - num2(g.saved));
      out.replaceChildren(
        h('p', { class: 'big' }, g.name ? g.name : 'من غير اسم'),
        h('div', { class: 'bar', role: 'img', 'aria-label': 'التقدم ' + pct + ' في المية' }, h('span', { style: 'width:' + pct + '%' })),
        h('div', { class: 'grid' },
          h('div', { class: 'stat' }, h('small', {}, 'اتحوش'), h('b', {}, fmt(num2(g.saved)))),
          h('div', { class: 'stat' }, h('small', {}, 'الباقي'), h('b', {}, fmt(left)))),
        h('p', { class: 'note' }, g.target > 0 ? 'خلّصت ' + fmt(pct) + '٪ من الهدف.' : 'اكتب المبلغ اللي بتستهدفه عشان يبدأ الشريط يتحرك.'));
    };
    var amt = h('input', { type: 'text', inputmode: 'decimal' });
    var addBtn = h('button', { type: 'button', class: 'btn main', onclick: function () { var a = num(amt.value); if (a <= 0) return; g.saved = num2(g.saved) + a; store.set('savegoal', g); amt.value = ''; draw(); } }, 'زوّد المبلغ');
    draw();
    return sec('savegoal', 'هدف ادخار', 'بشريط تقدم',
      out,
      field('اسم الهدف (لابتوب، عمرة، أي حاجة)', g.name || '', function (v) { g.name = v; store.set('savegoal', g); draw(); }),
      field('المبلغ اللي بتحوشه', g.target || '', function (v) { g.target = num(v); store.set('savegoal', g); draw(); }, { numeric: true }),
      field('اللي اتحوش لحد دلوقتي', g.saved || '', function (v) { g.saved = num(v); store.set('savegoal', g); draw(); }, { numeric: true }),
      h('label', { class: 'f' }, 'زوّد دفعة', amt), addBtn,
      h('p', { class: 'note' }, 'الأرقام دي على جهازك بس، مفيش أي تحويل بنكي ولا ربط بحساب.'));
  };

  // ===== ٣) حاسبة المية حسب الوزن (الصحة) =====
  BUILTIN.watercalc = function () {
    var st = store.get('watercalc', { kg: 0 });
    var out = h('div', {});
    var draw = function () {
      var kg = num2(st.kg);
      var L = kg ? kg * 0.033 : 0;
      var cups = L ? Math.round(L / 0.25) : 0;
      out.replaceChildren(
        h('div', { class: 'grid' },
          h('div', { class: 'stat' }, h('small', {}, 'المية في اليوم'), h('b', {}, kg ? L.toFixed(1).replace('.', '٫') + ' لتر' : '—')),
          h('div', { class: 'stat' }, h('small', {}, 'كوباية ٢٥٠ مل'), h('b', {}, kg ? fmt(cups) : '—'))),
        h('p', { class: 'note' }, kg ? 'حساب تقريبي على ٣٣ مل لكل كيلو من وزنك. زوّد شوية لو الجو حر أو بتتمرن.' : 'اكتب وزنك وهتلاقي كمية المية المناسبة ليك.'));
    };
    draw();
    return sec('watercalc', 'المية حسب وزنك', 'حساب تقريبي',
      out,
      field('الوزن بالكيلو', st.kg || '', function (v) { st.kg = num(v); store.set('watercalc', st); draw(); }, { numeric: true }),
      h('p', { class: 'note' }, 'الرقم ده تقدير مش وصفة طبية، ولو عندك حالة صحية اسأل الدكتور.'));
  };

  // ===== ٤) مؤقت الراحة بين المجموعات (الصحة) =====
  BUILTIN.resttimer = function () {
    var st = store.get('resttimer', { sec: 45 });
    var left = num2(st.sec), running = false, iv = null;
    var big = h('p', { class: 'big' }, '');
    var bar = h('div', { class: 'bar' }, h('span', { style: 'width:0%' }));
    var startBtn = h('button', { type: 'button', class: 'btn main' }, 'ابدأ');
    var stopBtn = h('button', { type: 'button', class: 'btn' }, 'وقف');
    function paintT() {
      var s = Math.max(0, left);
      big.textContent = ar(Math.floor(s / 60)) + ':' + ar(pad(s % 60));
      bar.firstChild.style.width = (num2(st.sec) ? (1 - s / num2(st.sec)) * 100 : 0) + '%';
    }
    function beep() {
      try {
        var A = window.AudioContext || window.webkitAudioContext;
        if (!A) return;
        var ac = new A(), o = ac.createOscillator(), g = ac.createGain();
        o.connect(g); g.connect(ac.destination);
        o.frequency.value = 880; g.gain.value = 0.12;
        o.start(); setTimeout(function () { o.stop(); try { ac.close(); } catch (e) {} }, 600);
      } catch (e) {}
      try { if (navigator.vibrate) navigator.vibrate([120, 80, 120]); } catch (e) {}
    }
    function stop() { running = false; if (iv) { clearInterval(iv); iv = null; } startBtn.textContent = 'ابدأ'; }
    function start() {
      stop();
      if (!document.getElementById('resttimer')) return;
      left = num2(st.sec); running = true; startBtn.textContent = 'من الأول';
      paintT();
      iv = setInterval(function () {
        if (!document.getElementById('resttimer')) { stop(); return; }
        left -= 1; paintT();
        if (left <= 0) { stop(); beep(); big.textContent = 'خلصت — ارجع للمجموعة'; }
      }, 1000);
    }
    startBtn.addEventListener('click', start);
    stopBtn.addEventListener('click', function () { stop(); left = num2(st.sec); paintT(); });
    paintT();
    return sec('resttimer', 'مؤقت الراحة', 'بين المجموعات',
      big, bar,
      h('div', { class: 'seg' }, ...[45, 60, 90, 120].map(function (s) {
        return h('button', { type: 'button', 'aria-pressed': String(num2(st.sec) === s), onclick: function () { st.sec = s; store.set('resttimer', st); stop(); left = s; paintT(); } }, ar(s) + ' ثانية');
      })),
      h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;margin-top:10px' }, startBtn, stopBtn),
      h('p', { class: 'note' }, 'الصوت والاهتزاز بيشتغلوا وانت في الصفحة؛ لو قفلت الشاشة المؤقت بيقف.'));
  };

  // ===== ٥) جدول تطعيمات الطفل (العيلة) =====
  // المواعيد من الجدول الرسمي المنشور (وزارة الصحة والسكان + يونيسف مصر) وصفحة هيئة الرعاية الصحية المصرية.
  // الحساب كله من تاريخ الميلاد المسجّل في «بيانات البنت» (mk.child.dob). مفيش جرعات ولا نصايح طبية.
  var VACC = [
    ['v0', 'كبد ب — الجرعة الصفرية', 0],
    ['v1a', 'شلل أطفال (فموي) — الجرعة الصفرية', 1],
    ['v1b', 'درن (BCG) — الجرعة الصفرية', 1],
    ['v2', 'شلل أطفال + الخماسي — الجرعة الأولى', 2],
    ['v4', 'شلل أطفال + الخماسي — الجرعة الثانية', 4],
    ['v6', 'شلل أطفال + الخماسي — الجرعة الثالثة', 6],
    ['v9', 'شلل أطفال — الجرعة الرابعة', 9],
    ['v9a', 'فيتامين أ', 9],
    ['v12', 'MMR (حصبة ونكاف وحصبة ألماني) — جرعة السنة', 12],
    ['v12a', 'فيتامين أ', 12],
    ['v18', 'الثلاثي البكتيري — الجرعة المنشطة', 18],
    ['v18m', 'MMR — جرعة ثانية', 18],
    ['v18a', 'فيتامين أ', 18]
  ];
  BUILTIN.vacc = function () {
    var out = h('div', {});
    function pad2(n) { return n < 10 ? '0' + n : '' + n; }
    function isoOf(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
    function draw() {
      var child = store.get('child', {}) || {};
      var vac = store.get('vacc', {}) || {};
      var given = (vac.given && typeof vac.given === 'object') ? vac.given : {};
      var b = parseD(child.dob || '');
      var now = new Date(); now.setHours(0, 0, 0, 0);
      if (!b) {
        out.replaceChildren(
          h('p', { class: 'note' }, 'محتاج تاريخ الميلاد الأول. هو نفسه التاريخ اللي في قسم «عمر البنت والمناسبات»، فلو دخلته هناك هيظهر هنا لوحده.'),
          field('تاريخ الميلاد (سنة-شهر-يوم)', '', function (v) {
            var c = store.get('child', {}) || {};
            c.dob = String(v || '').trim();
            store.set('child', c);
            draw();
          }));
        return;
      }
      var rows = VACC.map(function (v) {
        var due = addMonths(b, v[2]);
        return { k: v[0], t: v[1], due: due, dd: days(now, due) };
      });
      var doneCount = rows.filter(function (r) { return !!given[r.k]; }).length;
      var next = rows.filter(function (r) { return !given[r.k]; })[0];
      var nextLine = !next
        ? 'كل بنود الجدول الأساسي متسجلة كـ«تم». راجع الوحدة الصحية لو في جرعة ناقصة أو منشطة.'
        : next.dd < 0
          ? 'متأخر: ' + next.t + ' — كان ' + arDate(next.due) + ' (عدّى ' + fmt(-next.dd) + ' يوم)'
          : next.dd === 0
            ? 'النهاردة: ' + next.t
            : 'الجاي: ' + next.t + ' — ' + arDate(next.due) + ' (فاضل ' + fmt(next.dd) + ' يوم)';
      out.replaceChildren(
        h('div', { class: 'card' },
          h('h3', {}, 'التقدم'),
          h('div', { class: 'grid' },
            h('div', { class: 'stat' }, h('small', {}, 'متسجل «تم»'), h('b', {}, ar(doneCount) + ' من ' + ar(rows.length))),
            h('div', { class: 'stat' }, h('small', {}, 'تاريخ الميلاد'), h('b', {}, arDate(b)))),
          h('p', { class: 'note' }, nextLine),
          h('p', { class: 'note' }, 'علّم «تم» على اللي أخده فعلاً. أي بند من غير علامة وعدّى ميعاده بيظهر «متأخر».')),
        ...rows.map(function (r) {
          var on = !!given[r.k];
          var chip = on ? 'تم ✓' : r.dd < 0 ? 'متأخر' : r.dd === 0 ? 'النهاردة' : 'بعد ' + fmt(r.dd) + ' يوم';
          var color = on ? 'var(--teal-d)' : r.dd <= 0 ? '#c98a3a' : 'var(--ink3)';
          return h('div', { style: 'display:flex;gap:10px;align-items:center;justify-content:space-between;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.07)' },
            h('div', { style: 'flex:1;min-width:0' },
              h('b', { style: 'display:block;font-size:14px' }, r.t),
              h('small', { class: 'note' }, arDate(r.due) + (on ? ' · اتسجل ' + ar(String(given[r.k]).split('-').reverse().join(' / ')) : ''))),
            h('button', {
              type: 'button', class: 'btn' + (on ? ' main' : ''), style: 'color:' + color + ';min-width:88px',
              'aria-label': (on ? 'امسح تسجيل ' : 'سجّل ') + r.t,
              onclick: function () {
                var v2 = store.get('vacc', {}) || {};
                v2.given = (v2.given && typeof v2.given === 'object') ? v2.given : {};
                if (v2.given[r.k]) { delete v2.given[r.k]; } else { v2.given[r.k] = isoOf(new Date()); }
                store.set('vacc', v2);
                draw();
              }
            }, chip));
        }),
        h('p', { class: 'note' }, 'المصدر: ', link('https://www.unicef.org/egypt/media/11676/file', 'الجدول الزمني لتطعيمات الطفولة — وزارة الصحة والسكان مع يونيسف مصر'), '، وصفحة ', link('https://eha.gov.eg/en/medical-info/children-vaccinations-from-day1-to-18-months/children-vaccinations-from-day1-to-18-months/', 'هيئة الرعاية الصحية المصرية — التطعيمات من يوم الولادة لـ١٨ شهر'), '.'),
        h('p', { class: 'note' }, 'المواعيد محسوبة من تاريخ الميلاد، والوحدة الصحية أو الدكتور هو المرجع النهائي في الميعاد والجرعة. التطعيمات الاختيارية أو الخاصة قرار الدكتور، والتطبيق مش بيدي جرعات ولا نصايح طبية.'),
        h('p', { class: 'note' }, 'بعد كده الجدول المدرسي: الثنائي (دفتيريا وتيتانوس) جرعتين عند ٧ و١٠ سنين، والالتهاب السحائي ٤ جرعات (٤ و٦ و١٢ و١٥ سنة).'));
    }
    draw();
    return sec('vacc', 'تطعيمات الطفل', 'مواعيد من تاريخ الميلاد', out);
  };

  // ===== ٦) حاسبة الحمل (العيلة) =====
  BUILTIN.preg = function () {
    var st = store.get('preg', { lmp: '' });
    var out = h('div', {});
    var draw = function () {
      var l = parseD(st.lmp);
      if (!l) { out.replaceChildren(h('p', { class: 'note' }, 'اكتب أول يوم في آخر دورة بصيغة ٢٠٢٦-٠٣-١٤.')); return; }
      var now = new Date(); now.setHours(0, 0, 0, 0);
      var d = days(l, now);
      if (d < 0) { out.replaceChildren(h('p', { class: 'note' }, 'التاريخ ده في المستقبل.')); return; }
      var w = Math.floor(d / 7), rem = d % 7;
      var due = new Date(l.getTime()); due.setDate(due.getDate() + 280);
      var tri = w < 13 ? 'التالت الأول' : w < 28 ? 'التالت التاني' : 'التالت التالت';
      var pct = Math.min(100, Math.round(d / 280 * 100));
      out.replaceChildren(
        h('div', { class: 'grid' },
          h('div', { class: 'stat' }, h('small', {}, 'الأسبوع'), h('b', {}, ar(w) + ' أسبوع و' + ar(rem) + ' يوم')),
          h('div', { class: 'stat' }, h('small', {}, 'الولادة المتوقعة'), h('b', {}, arDate(due)))),
        h('div', { class: 'bar', role: 'img', 'aria-label': 'التقدم ' + pct + ' في المية' }, h('span', { style: 'width:' + pct + '%' })),
        h('p', { class: 'note' }, tri + ' · خلّصت ' + fmt(pct) + '٪ من المدة. الحساب تقريبي وبيتظبط مع الدكتور بالسونار.'));
    };
    draw();
    return sec('preg', 'حاسبة الحمل', 'أسابيع وموعد الولادة',
      out,
      field('أول يوم في آخر دورة (سنة-شهر-يوم)', st.lmp || '', function (v) { st.lmp = v; store.set('preg', st); draw(); }),
      h('p', { class: 'note' }, 'ده تقدير حسابي بس، ومش بديل عن متابعة الدكتور.'));
  };

  // ===== ٧) سعرات أكل مصري (أدوات) =====
  var EG_FOOD = [
    ['كشري (طبق)', 550], ['فول (طبق)', 250], ['طعمية (٤ حبات)', 240], ['ملوخية (طبق)', 180],
    ['رز (كوباية)', 200], ['مكرونة بشاميل (طبق)', 550], ['فتة (طبق)', 600], ['فراخ مشوية (صدر)', 250],
    ['سمك بلطي (حبة)', 200], ['عيش بلدي (رغيف)', 90], ['جبنة بيضا (٣٠ جرام)', 80], ['بيض (٢ حبة)', 150],
    ['لبن (كوباية)', 120], ['شاي بسكر', 60], ['عصير مانجا (كوباية)', 180], ['بطاطس مقلية (طبق صغير)', 320]
  ];
  BUILTIN.egfood = function () {
    var st = store.get('egfood', { picks: {} });
    var out = h('div', {});
    var draw = function () {
      var total = 0, rows = [];
      EG_FOOD.forEach(function (f, i) {
        var n = num2(st.picks[i]);
        if (n > 0) { total += f[1] * n; rows.push(f[0] + ' × ' + ar(n)); }
      });
      out.replaceChildren(
        h('p', { class: 'big' }, fmt(total) + ' كالوري'),
        h('p', { class: 'note' }, rows.length ? rows.join(' · ') : 'دوس على الأكل اللي أكلته وهيتجمع هنا.'),
        rows.length ? h('button', { type: 'button', class: 'btn', onclick: function () { st.picks = {}; store.set('egfood', st); draw(); } }, 'ابدأ من الأول') : '');
    };
    draw();
    return sec('egfood', 'سعرات أكل مصري', 'احسب اللي أكلته',
      out,
      h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;margin:8px 0' }, ...EG_FOOD.map(function (f, i) {
        return h('button', {
          type: 'button', class: 'btn',
          onclick: function () { st.picks[i] = num2(st.picks[i]) + 1; store.set('egfood', st); draw(); }
        }, f[0] + ' · ' + ar(f[1]));
      })),
      h('p', { class: 'note' }, 'أرقام تقريبية لطبق البيت المصري العادي، وبتختلف حسب الكمية والزيت.'));
  };

  // ===== ٨) ٥ كلمات إنجليزي كل يوم (أدوات) =====
  var WORDS = [
    ['goal', 'هدف', 'My goal is to save money every month.'],
    ['budget', 'ميزانية', 'The budget for this month is tight.'],
    ['receipt', 'إيصال', 'Keep the receipt for the warranty.'],
    ['appointment', 'موعد', 'I have an appointment at nine.'],
    ['shortcut', 'طريق مختصر', 'This road is a shortcut to work.'],
    ['patient', 'مريض / صبور', 'The patient is waiting outside.'],
    ['invoice', 'فاتورة', 'Send me the invoice by email.'],
    ['deadline', 'آخر ميعاد', 'The deadline is next Sunday.'],
    ['improve', 'يحسّن', 'I want to improve my English.'],
    ['habit', 'عادة', 'Reading is a good habit.'],
    ['saving', 'توفير', 'Saving a little every week helps.'],
    ['salary', 'مرتب', 'The salary arrives at the end of the month.'],
    ['borrow', 'يستلف', 'Never borrow money for a phone.'],
    ['repair', 'يصلّح', 'The car needs a repair.'],
    ['delivery', 'توصيل', 'The delivery is late today.'],
    ['schedule', 'جدول', 'My schedule is full tomorrow.'],
    ['weather', 'جو', 'The weather is hot today.'],
    ['healthy', 'صحي', 'Healthy food does not have to be expensive.'],
    ['practice', 'يتدرب', 'Practice English ten minutes a day.'],
    ['mistake', 'غلطة', 'Everyone makes a mistake sometimes.'],
    ['patiently', 'بصبر', 'Wait patiently for the answer.'],
    ['measure', 'يقيس', 'Measure the room before buying furniture.'],
    ['discount', 'خصم', 'Is there a discount for cash?'],
    ['available', 'متاح', 'Is the doctor available today?'],
    ['confirm', 'يأكد', 'Please confirm the booking.'],
    ['remind', 'يفكّر', 'Remind me before the meeting.'],
    ['compare', 'يقارن', 'Compare prices before you buy.'],
    ['enough', 'كفاية', 'That is enough for this week.'],
    ['careful', 'حريص', 'Be careful with the hot water.'],
    ['patient care', 'رعاية المريض', 'Patient care comes first.']
  ];
  BUILTIN.words = function () {
    var st = store.get('words', { known: [] });
    var di = Math.floor(Date.now() / 86400000);
    var start = (di * 5) % WORDS.length;
    var picks = [];
    for (var i = 0; i < 5; i++) picks.push((start + i) % WORDS.length);
    var out = h('div', {});
    var draw = function () {
      out.replaceChildren(...picks.map(function (idx) {
        var w = WORDS[idx], known = st.known.indexOf(idx) >= 0;
        return h('div', { class: 'row' },
          h('b', { dir: 'ltr', style: 'text-align:left' }, w[0]),
          h('span', {}, w[1] + ' — ' + w[2]),
          h('button', {
            type: 'button', class: 'btn', 'aria-pressed': String(known),
            onclick: function () {
              st.known = known ? st.known.filter(function (x) { return x !== idx; }) : st.known.concat([idx]);
              store.set('words', st); draw();
            }
          }, known ? 'متعلّمة ✓' : 'علّمها'));
      }));
    };
    draw();
    return sec('words', 'كلمات إنجليزي', '٥ كل يوم',
      out,
      h('p', { class: 'note' }, 'الكلمات بتتغير كل يوم لوحدها. اللي بتعلّمه بيتحفظ على جهازك.'));
  };

  // ===== ٩) مولد عناوين (أدوات) =====
  var TPL = [
    '٥ حاجات عن {k} محدش بيقولها',
    '{k}: ابدأ إزاي في ٣ خطوات',
    'ليه {k} بيفرق أكتر ما تتخيل',
    'أخطاء شائعة في {k} وابعد عنها',
    '{k} في ٦٠ ثانية',
    'كل اللي محتاج تعرفه عن {k} في صفحة واحدة',
    '{k} خطوة بخطوة للمبتدئين',
    'أرخص طريقة تبدأ بيها {k}'
  ];
  BUILTIN.titles = function () {
    var st = store.get('titles', { k: '' });
    var out = h('div', {});
    var draw = function () {
      var k = (st.k || '').trim();
      if (!k) { out.replaceChildren(h('p', { class: 'note' }, 'اكتب موضوع الفيديو وهتطلع لك ٨ عناوين جاهزة.')); return; }
      out.replaceChildren(...TPL.map(function (t) {
        var title = t.replace('{k}', k);
        return h('div', { class: 'row' },
          h('b', { style: 'font-weight:600' }, title),
          h('button', {
            type: 'button', class: 'btn',
            onclick: function () {
              try {
                if (navigator.clipboard) navigator.clipboard.writeText(title);
              } catch (e) {}
            }
          }, 'انسخ'));
      }));
    };
    draw();
    return sec('titles', 'مولد عناوين', 'أفكار لعناوين الفيديوهات',
      out,
      field('الموضوع', st.k || '', function (v) { st.k = v; store.set('titles', st); draw(); }),
      h('p', { class: 'note' }, 'العناوين دي مسودة تبدأ بيها، وعدّلها على مزاجك.'));
  };

  // ===== ١٠) تذكير النسخة الاحتياطية (أدوات) =====
  BUILTIN.backupremind = function () {
    var st = store.get('lastbackup', { d: '' });
    var out = h('div', {});
    var draw = function () {
      var last = parseD(st.d);
      var now = new Date(); now.setHours(0, 0, 0, 0);
      var since = last ? days(last, now) : null;
      out.replaceChildren(
        h('p', { class: 'big' }, since === null ? 'مفيش نسخة متسجلة' : since === 0 ? 'عملت نسخة النهاردة' : 'آخر نسخة قبل ' + fmt(since) + ' يوم'),
        h('p', { class: 'note' }, since !== null && since >= 7 ? 'عدّى أسبوع، وقتها تعمل نسخة احتياطية من آخر الصفحة.' : 'النسخة الاحتياطية بتطلع نص واحد فيه كل بياناتك — خزّنه في مكان أمين بره الموبايل.'),
        h('button', {
          type: 'button', class: 'btn main',
          onclick: function () { st.d = today(); store.set('lastbackup', st); draw(); }
        }, 'عملت نسخة النهاردة'));
    };
    draw();
    return sec('backupremind', 'النسخة الاحتياطية', 'آخر نسخة عملتها امتى',
      out,
      h('p', { class: 'note' }, 'التطبيق مش بيعمل نسخة لوحده — الزرار ده بيسجل إنك عملت واحدة، والتصدير نفسه من آخر الصفحة.'));
  };

  // ===== التركيب: إضافة التابات للوحدات الموجودة + تحديث رقم النسخة =====
  function install() {
    if (typeof BUILTIN !== 'object' || typeof MODULES !== 'object') return false;
    var add = {
      money: ['prevrep', 'savegoal'],
      health: ['watercalc', 'resttimer'],
      family: ['vacc', 'preg'],
      tools: ['egfood', 'words', 'titles', 'backupremind']
    };
    Object.keys(add).forEach(function (m) {
      if (!MODULES[m] || !MODULES[m].secs) return;
      add[m].forEach(function (id) { if (MODULES[m].secs.indexOf(id) < 0) MODULES[m].secs.push(id); });
    });
    var T = { prevrep: 'الشهر ده مقابل اللي فات', savegoal: 'هدف ادخار', watercalc: 'المية حسب وزنك', resttimer: 'مؤقت الراحة', vacc: 'تطعيمات الطفل', preg: 'حاسبة الحمل', egfood: 'سعرات أكل مصري', words: 'كلمات إنجليزي', titles: 'مولد عناوين', backupremind: 'النسخة الاحتياطية' };
    if (typeof TITLES === 'object') Object.keys(T).forEach(function (k) { if (!TITLES[k]) TITLES[k] = T[k]; });
    try {
      var mo = new MutationObserver(function () {
        var ps = document.querySelectorAll('p.note');
        for (var i = 0; i < ps.length; i++) {
          var t = ps[i].textContent || '';
          if (t.indexOf('النسخة v') === 0 && t.indexOf(VER) < 0) ps[i].textContent = t.replace(/v\d+/, VER);
        }
      });
      mo.observe(document.body, { childList: true, subtree: true });
    } catch (e) {}
    return true;
  }
  if (!install()) { setTimeout(install, 300); setTimeout(install, 1200); }
  window.addEventListener('load', install);
})();
