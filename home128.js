// الرئيسية الجديدة: كروت مجسمة متراكبة + بانوهات حالة + أزرار الاستخدام اليومي.
// الفكرة: البحث فوق، ٣ بانوهات حالة، كارت المجموعة بعمق وطبقات، شريط مفضلة، شبكة أزرار يومية.
// كل حاجة بتتنفذ من نفس دوال التطبيق (showSection / showArea / openApp) — مفيش نسخة تانية للبيانات.
(function () {
  var GI = { home: 'home', money: 'money', faith: 'mosque', health: 'dumbbell', learn: 'openbook', family: 'family', media: 'film', football: 'ball', history: 'column', track: 'chart', tools: 'calc', play: 'games' };
  var ORDER = ['money', 'faith', 'health', 'family', 'learn', 'track', 'tools', 'media', 'football', 'history', 'home'];
  var DAILY = ['salah', 'water', 'expenses', 'baby', 'am', 'workout', 'calendar', 'calc'];
  var GS = [], cur = 0, deck = null, chipsEl = null, panelsEl = null, timer = null, lastSwipe = 0;

  function groups() {
    var out = [];
    ORDER.forEach(function (k) { if (AREAS[k]) out.push(mk(k)); });
    Object.keys(AREAS).forEach(function (k) { if (ORDER.indexOf(k) < 0) out.push(mk(k)); });
    return out;
  }
  function mk(k) { return { k: k, t: AREAS[k].t, ic: GI[k] || AREAS[k].icon || 'grid', secs: AREAS[k].secs }; }
  function totalSections() {
    var seen = {};
    Object.keys(AREAS).forEach(function (k) { AREAS[k].secs.forEach(function (id) { seen[id] = 1; }); });
    return Object.keys(seen).length;
  }

  function style() {
    var st = document.createElement('style');
    st.id = 'h5style';
    st.textContent = [
      '.hero .heroimg{height:172px !important}',
      '.h5{position:relative;margin:0 -12px 6px;padding:14px 14px 18px;border-radius:0 0 30px 30px;overflow:hidden;background:radial-gradient(120% 70% at 50% 0%,#173f42 0%,#0e1619 52%,#0a0f12 100%);box-shadow:0 24px 40px -28px rgba(10,20,20,.7)}',
      '.h5 *{box-sizing:border-box}',
      '.h5-halo{position:absolute;top:-120px;left:50%;transform:translateX(-50%);width:460px;height:300px;border-radius:50%;background:radial-gradient(closest-side,rgba(64,214,178,.32),rgba(64,214,178,0) 70%);pointer-events:none}',
      '.h5-search{position:relative;display:flex;align-items:center;gap:10px;width:100%;margin:0 0 12px;padding:13px 14px;border-radius:18px;border:1px solid rgba(255,255,255,.16);background:linear-gradient(180deg,rgba(255,255,255,.12),rgba(255,255,255,.03));color:#cfe4df;font:inherit;font-size:13.5px;text-align:right;box-shadow:0 18px 30px -18px rgba(0,0,0,.9),inset 0 1px 0 rgba(255,255,255,.22),inset 0 -2px 6px rgba(0,0,0,.5)}',
      '.h5-search svg{width:19px;height:19px;flex:none;color:#7ff0d2}',
      '.h5-search .ph{flex:1;color:#87a6a1}',
      '.h5-search .cnt{font-size:10.5px;font-weight:800;color:#0a1416;background:linear-gradient(180deg,#7ff0d2,#2fb69a);padding:3px 8px;border-radius:999px;box-shadow:0 6px 14px -6px rgba(47,182,154,.8)}',
      '.h5-now{position:relative;overflow:hidden;margin:0 0 10px;padding:12px 13px;border-radius:20px;border:1px solid rgba(255,255,255,.14);background:linear-gradient(160deg,#2f4a4c 0%,#1a2a2c 55%,#121c1f 100%);box-shadow:0 22px 34px -22px rgba(0,0,0,.95),inset 0 1px 0 rgba(255,255,255,.22),inset 0 -12px 22px rgba(0,0,0,.5)}',
      '.h5-now.pray{background:linear-gradient(160deg,#4a4227 0%,#2a2718 55%,#191710 100%);border-color:rgba(255,205,110,.35)}',
      '.h5-now-hd{display:flex;align-items:center;justify-content:space-between;font-size:10.5px;color:#9db8b3;margin-bottom:8px}',
      '.h5-now-time{color:#7ff0d2;font-weight:700}',
      '.h5-now.pray .h5-now-time{color:#ffd479}',
      '.h5-now-row{display:flex;align-items:center;gap:10px}',
      '.h5-now-txt{flex:1;text-align:right;background:none;border:0;font:inherit;color:#f2fbf9;padding:0}',
      '.h5-now-txt b{display:block;font-size:16px;line-height:1.35}',
      '.h5-now-txt i{display:block;font-style:normal;font-size:10.5px;color:#9db8b3;margin-top:2px}',
      '.h5-check{flex:none;display:grid;place-items:center;width:46px;height:46px;border-radius:15px;border:1px solid rgba(255,255,255,.18);background:linear-gradient(180deg,#3a4a52,#202c33);box-shadow:0 6px 0 #0c1215,0 16px 22px -14px rgba(0,0,0,.95),inset 0 1px 0 rgba(255,255,255,.26);color:#7ff0d2}',
      '.h5-check:active{transform:translateY(3px);box-shadow:0 3px 0 #0c1215,inset 0 1px 0 rgba(255,255,255,.2)}',
      '.h5-check svg{width:24px;height:24px}',
      '.h5-check.on{background:linear-gradient(180deg,#8bf3d8,#2fb69a);color:#08201b;border-color:transparent;transform:translateY(3px)}',
      '.h5-now-ft{display:flex;align-items:center;justify-content:space-between;margin-top:9px;font-size:10px;color:#8fb0aa}',
      '.h5-now-cat{font-size:9.5px;font-weight:800;color:#0b1b18;background:linear-gradient(180deg,#8bf3d8,#2fb69a);padding:2px 8px;border-radius:999px;box-shadow:0 4px 10px -6px rgba(47,182,154,.9)}',
      '.h5-bar{position:relative;height:7px;margin:10px 0 0;border-radius:99px;background:linear-gradient(180deg,#0a1316,#142226);box-shadow:inset 0 2px 4px rgba(0,0,0,.75),0 1px 0 rgba(255,255,255,.06);overflow:hidden}',
      '.h5-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(180deg,#8bf3d8,#2fb69a);box-shadow:inset 0 1px 0 rgba(255,255,255,.65),0 0 10px rgba(47,182,154,.6);transition:width .35s ease}',
      '.h5-now.pop{animation:h5pop .32s ease}',
      '@keyframes h5pop{from{transform:scale(.984);opacity:.65}to{transform:scale(1);opacity:1}}',
      '.h5-skip{background:none;border:0;font:inherit;font-size:10.5px;color:#cfe4df;text-decoration:underline;padding:4px 2px}',
      '.h5-panels{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}',
      '.h5-panel{position:relative;overflow:hidden;min-height:82px;border-radius:16px;padding:10px 9px 9px;text-align:right;font:inherit;color:#eef7f5;border:1px solid rgba(255,255,255,.11);background:linear-gradient(165deg,#2c444b 0%,#1a262c 60%,#141d22 100%);box-shadow:0 18px 26px -18px rgba(0,0,0,.95),inset 0 1px 0 rgba(255,255,255,.2),inset 0 -10px 18px rgba(0,0,0,.45)}',
      '.h5-panel:after{content:"";position:absolute;top:-45%;left:-25%;width:150%;height:80%;background:radial-gradient(closest-side,rgba(255,255,255,.13),transparent 70%);pointer-events:none}',
      '.h5-panel .lb{display:flex;align-items:center;gap:4px;font-size:10.5px;color:#9db8b3;white-space:nowrap}',
      '.h5-panel .lb svg{width:13px;height:13px;flex:none}',
      '.h5-panel b{display:block;margin-top:4px;font-size:13.5px;color:#f2fbf9;letter-spacing:.2px;white-space:nowrap}',
      '.h5-panel i{display:block;font-style:normal;font-size:10px;color:#9db8b3;margin-top:2px;white-space:nowrap}',
      '.h5-hint{display:flex;align-items:center;justify-content:space-between;margin:16px 2px 6px;font-size:11px;color:#8fb0aa}',
      '.h5-deck{position:relative;height:206px;perspective:1000px}',
      '.h5-card{position:absolute;top:0;left:2%;right:2%;height:196px;border-radius:22px}',
      '.h5-card.c1{transform-origin:50% 0;transform:translateY(-30px) scale(.89);opacity:.5}',
      '.h5-card.c2{transform-origin:50% 0;transform:translateY(-15px) scale(.945);opacity:.8}',
      '.h5-card.c3{transform:rotateX(3deg) rotateY(-5deg);animation:h5in .34s cubic-bezier(.2,.9,.3,1.1)}',
      '.h5-card.c1>*, .h5-card.c2>*{visibility:hidden}',
      '@keyframes h5in{from{opacity:.35;transform:rotateX(3deg) rotateY(-5deg) translateY(10px) scale(.97)}to{opacity:1;transform:rotateX(3deg) rotateY(-5deg) translateY(0) scale(1)}}',
      '.h5-face{height:100%;border-radius:22px;padding:13px;background:linear-gradient(160deg,#2b3f47 0%,#17242a 55%,#111a1f 100%);border:1px solid rgba(255,255,255,.1);box-shadow:0 30px 50px -26px rgba(0,0,0,.95),inset 0 1px 0 rgba(255,255,255,.2),inset 0 -14px 26px rgba(0,0,0,.55)}',
      '.h5-chead{display:flex;align-items:center;gap:9px;margin-bottom:10px}',
      '.h5-chead .ic{display:grid;place-items:center;width:34px;height:34px;border-radius:12px;flex:none;color:#0c1a18;background:linear-gradient(180deg,#8bf3d8,#33b99c);box-shadow:0 8px 16px -8px rgba(51,185,156,.9),inset 0 1px 0 rgba(255,255,255,.7)}',
      '.h5-chead .ic svg{width:19px;height:19px}',
      '.h5-chead b{display:block;font-size:14.5px;color:#f0faf8}',
      '.h5-chead i{display:block;font-style:normal;font-size:10px;color:#87a6a1}',
      '.h5-tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}',
      '.h5-tile{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 3px 8px;border-radius:15px;font:inherit;color:#d9ebe7;border:1px solid rgba(255,255,255,.09);background:linear-gradient(180deg,#31474f,#1b2930);box-shadow:0 12px 18px -12px rgba(0,0,0,.9),inset 0 1px 0 rgba(255,255,255,.22),inset 0 -6px 12px rgba(0,0,0,.45)}',
      '.h5-tile:active{transform:translateY(1px)}',
      '.h5-tile svg{width:22px;height:22px;color:#7ff0d2}',
      '.h5-tile span{font-size:9.8px;line-height:1.25;text-align:center}',
      '.h5-more{display:block;width:100%;margin-top:9px;padding:8px;border-radius:13px;font:inherit;font-size:11.5px;font-weight:700;color:#0c1a18;border:0;background:linear-gradient(180deg,#7ff0d2,#2fb69a);box-shadow:0 10px 18px -12px rgba(47,182,154,.9),inset 0 1px 0 rgba(255,255,255,.6)}',
      '.h5-chips{display:flex;gap:8px;overflow-x:auto;padding:12px 2px 4px;-webkit-mask-image:linear-gradient(to left,#000 88%,rgba(0,0,0,.2));mask-image:linear-gradient(to left,#000 88%,rgba(0,0,0,.2))}',
      '.h5-chip{flex:0 0 auto;display:flex;align-items:center;gap:6px;padding:8px 12px;border-radius:999px;font:inherit;font-size:11.5px;color:#cfe4df;border:1px solid rgba(255,255,255,.13);background:linear-gradient(180deg,rgba(255,255,255,.1),rgba(255,255,255,.02));box-shadow:inset 0 1px 0 rgba(255,255,255,.2)}',
      '.h5-chip svg{width:15px;height:15px;color:#7ff0d2}',
      '.h5-chip[aria-pressed=true]{color:#1b1305;border-color:transparent;background:linear-gradient(180deg,#ffd479,#c98f2a);box-shadow:0 8px 16px -8px rgba(255,190,80,.7),inset 0 1px 0 rgba(255,255,255,.7)}',
      '.h5-chip[aria-pressed=true] svg{color:#1b1305}',
      '.h5-chips{scrollbar-width:none}',
      '.h5-chips::-webkit-scrollbar{display:none;height:0}',
      '.h5-keys{display:grid;grid-template-columns:repeat(4,1fr);gap:9px;margin-top:12px}',
      '.h5-key{position:relative;display:flex;flex-direction:column;align-items:center;gap:7px;padding:12px 3px 10px;border-radius:16px;font:inherit;color:#e2eaf0;border:1px solid rgba(255,255,255,.1);background:linear-gradient(180deg,#39434f,#1c222b);box-shadow:0 5px 0 #0c1015,0 18px 24px -16px rgba(0,0,0,.95),inset 0 1px 0 rgba(255,255,255,.26)}',
      '.h5-key:active{transform:translateY(3px);box-shadow:0 2px 0 #0c1015,0 10px 16px -14px rgba(0,0,0,.95),inset 0 1px 0 rgba(255,255,255,.26)}',
      '.h5-key svg{width:22px;height:22px;color:#a8d8cd}',
      '.h5-key span{font-size:10px;line-height:1.2;text-align:center}',
      '.h5-all{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-top:14px;padding:14px;border-radius:18px;font:inherit;font-size:13.5px;font-weight:800;color:#04110d;border:0;background:linear-gradient(180deg,#3ad0ad,#1d8f77);box-shadow:0 22px 34px -20px rgba(58,208,173,.9),inset 0 1px 0 rgba(255,255,255,.6),inset 0 -6px 14px rgba(0,0,0,.2)}',
      '.h5-all svg{width:19px;height:19px}',
      '#hero{position:relative;overflow:visible;background:transparent;border:0;box-shadow:none;min-height:212px;box-sizing:border-box;padding-bottom:34px}',
      '.hero .heroimg{display:none !important}',
      '.h5-hero-bg{position:absolute;inset:0;border-radius:0 0 34px 34px;overflow:hidden;background:radial-gradient(58% 52% at 88% 0%,rgba(64,214,178,.32),transparent 62%),radial-gradient(46% 40% at 6% 100%,rgba(255,205,110,.18),transparent 72%),linear-gradient(180deg,#102a2c 0%,#0c1a1c 52%,#080f11 100%);box-shadow:0 26px 44px -30px rgba(0,0,0,.95),inset 0 1px 0 rgba(255,255,255,.07)}',
      '.h5-hero-bg:after{content:"";position:absolute;left:0;right:0;bottom:0;height:2px;background:linear-gradient(90deg,transparent,rgba(127,240,210,.5),transparent)}',
      '.h5-av{position:absolute;right:18px;bottom:-30px;width:86px;height:86px;border-radius:50%;overflow:hidden;border:2px solid rgba(255,255,255,.68);box-shadow:0 18px 30px -12px rgba(0,0,0,.95),0 0 0 8px rgba(9,17,19,.95),0 0 34px rgba(64,214,178,.55);z-index:5}',
      '.h5-av img{width:100%;height:100%;object-fit:cover;object-position:50% 16%;transform:scale(1.6)}',
      '@media (prefers-reduced-motion: reduce){.h5-card.c3{animation:none}}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function searchRow() {
    return h('button', { type: 'button', class: 'h5-search', onclick: function () { openApp('tools'); } },
      svgIcon('search', 'h5si'),
      h('span', { class: 'ph' }, 'دوّر في كل حاجة… قسم، كتاب، ذكر، دوا'),
      h('span', { class: 'cnt' }, fmt(totalSections())));
  }

  // ===== اعمل إيه دلوقتي: خطة يوم كاملة بمهام متنوعة من كل جوانب حياته =====
  var CATS = {
    pray: { t: 'صلاة' }, dhikr: { t: 'ذكر وقرآن' }, quran: { t: 'قرآن' }, water: { t: 'مية' },
    food: { t: 'أكل' }, move: { t: 'حركة' }, health: { t: 'صحة' }, family: { t: 'العيلة' },
    wife: { t: 'مراتك' }, kid: { t: 'بنتك' }, work: { t: 'الشغل' }, clinic: { t: 'العيادة' },
    learn: { t: 'تعلم' }, money: { t: 'فلوس' }, home: { t: 'البيت' }, social: { t: 'قرايب وناس' },
    content: { t: 'محتوى' }, read: { t: 'قراءة' }, fun: { t: 'راحة' }, sleep: { t: 'نوم' }, self: { t: 'نفسك' }
  };
  // كل مهمة: i المعرّف، c النوع، t النص، s المصدر، o القسم اللي بتفتحه، p أوقات اليوم المسموحة (m صبح، d وسط، a عصر، e مسا، n ليل)
  var POOL = [
    { i: 'q1', c: 'quran', t: 'قرآن النهاردة: صفحتين', s: 'المصحف', o: 'quran', p: ['m', 'd'] },
    { i: 'q2', c: 'quran', t: 'مراجعة حفظ آية', s: 'حفظ بالتكرار', o: 'hifz', p: ['m', 'd'] },
    { i: 'd1', c: 'dhikr', t: 'تسبيح ١٠٠ مرة', s: 'عدّاد التسبيح', o: 'tasbeeh', p: ['m', 'd', 'a', 'e'] },
    { i: 'd2', c: 'dhikr', t: 'دعاء من القرآن', s: 'أدعية من القرآن', o: 'duas', p: ['m', 'e'] },
    { i: 'd3', c: 'dhikr', t: 'ورد القرآن', s: 'قسم القرآن', o: 'wird', p: ['m', 'd', 'e'] },
    { i: 'd4', c: 'dhikr', t: 'استغفار ١٠٠ مرة', s: 'عدّاد التسبيح', o: 'tasbeeh', p: ['a', 'e'] },
    { i: 'f1', c: 'food', t: 'سناك خفيف', s: 'من غير سكر', o: 'meals', p: ['d', 'a'] },
    { i: 'f2', c: 'food', t: 'جهّز أكل بكرة', s: 'المطبخ', o: 'food', p: ['e'] },
    { i: 'f3', c: 'food', t: 'شوف وجبات البيت النهاردة', s: 'الوجبات', o: 'lunch', p: ['m', 'd'] },
    { i: 'f4', c: 'food', t: 'فاكهة أو مكسرات', s: 'سناك صحي', o: 'meals', p: ['a'] },
    { i: 'm1', c: 'move', t: 'حركة ٥ دقايق', s: 'قف واتحرك', o: 'workout', p: ['m', 'd', 'a'] },
    { i: 'm2', c: 'move', t: 'مشي ١٠ دقايق', s: 'بعد الشغل', o: 'workout', p: ['a', 'e'] },
    { i: 'm3', c: 'move', t: 'تمرين النهاردة من الخطة', s: 'خطة التمرين', o: 'gymplan', p: ['d', 'a'] },
    { i: 'm4', c: 'move', t: 'تمدد ٣ دقايق', s: 'تمارين الظهر', o: 'back', p: ['m', 'd'] },
    { i: 'm5', c: 'move', t: 'طلع السلم بدل الأسانسير', s: 'حركة صغيرة', o: 'workout', p: ['m', 'd', 'a'] },
    { i: 'h1', c: 'health', t: 'سجل وزنك', s: 'متابعة الوزن', o: 'weight', p: ['m'] },
    { i: 'h2', c: 'health', t: 'سجل مزاجك', s: 'المزاج', o: 'mood', p: ['e'] },
    { i: 'h3', c: 'health', t: '٥ دقايق تركيز', s: 'تمرين التركيز', o: 'focus', p: ['m', 'd'] },
    { i: 'h4', c: 'health', t: 'دقيقة تنفس', s: 'تمرين التنفس', o: 'breath', p: ['d', 'a', 'e'] },
    { i: 'h5', c: 'health', t: 'راجع جدول الجرعات', s: 'جدول جرعات الدوا', o: 'doses', p: ['m', 'e'] },
    { i: 'fa1', c: 'family', t: 'وقت مع البنت من غير موبايل ١٥ دقيقة', s: 'قسم البنت', o: 'kid', p: ['a', 'e'] },
    { i: 'fa2', c: 'family', t: 'لعبة مع البنت', s: 'وقت العيلة', o: 'familyfun', p: ['e'] },
    { i: 'fa3', c: 'family', t: 'قراية قصة للبنت', s: 'قسم البنت', o: 'kid', p: ['e', 'n'] },
    { i: 'fa4', c: 'family', t: 'شوف مهام العيلة مين عليه إيه', s: 'مهام العيلة', o: 'famtasks', p: ['m', 'd'] },
    { i: 'fa5', c: 'family', t: 'حاجة للبيت من مهام العيلة', s: 'مهام العيلة', o: 'famtasks', p: ['d', 'a'] },
    { i: 'w1', c: 'wife', t: 'كلمة حلوة لمراتك', s: 'قسم مراتك', o: 'wife', p: ['m', 'd'] },
    { i: 'w2', c: 'wife', t: 'اسألها إيه اللي محتاجاه النهاردة', s: 'قسم مراتك', o: 'wife', p: ['d', 'e'] },
    { i: 'w3', c: 'wife', t: 'خطة خروجة صغيرة', s: 'قسم مراتك', o: 'wife', p: ['e', 'n'] },
    { i: 'w4', c: 'wife', t: 'ساعدها في حاجة في البيت', s: 'قسم مراتك', o: 'wife', p: ['a', 'e'] },
    { i: 'k1', c: 'kid', t: 'راجع حضانة/واجب البنت', s: 'قسم المدرسة', o: 'school', p: ['d'] },
    { i: 'k2', c: 'kid', t: 'لعبة ١٠ دقايق مع البنت', s: 'قسم البنت', o: 'kid', p: ['d', 'a'] },
    { i: 'k3', c: 'kid', t: 'صورة للبنت تنضم للحظات', s: 'لحظات مصورة', o: 'album', p: ['e'] },
    { i: 'k4', c: 'kid', t: 'شوف مواعيد تطعيمات البنت', s: 'التطعيمات', o: 'vacc', p: ['m'] },
    { i: 'wo1', c: 'work', t: 'راجع مهام العيادة', s: 'العيادة', o: 'clinic', p: ['m', 'd'] },
    { i: 'wo2', c: 'work', t: 'كلم مريض متابع', s: 'العيادة', o: 'clinic', p: ['d', 'a'] },
    { i: 'wo3', c: 'work', t: 'راجع مواعيد بكرة', s: 'التقويم', o: 'calendar', p: ['e', 'n'] },
    { i: 'wo4', c: 'work', t: 'خطة بكرة', s: 'خطة اليوم', o: 'myplan', p: ['e', 'n'] },
    { i: 'wo5', c: 'work', t: 'اقفل مهمة من القايمة', s: 'المهام', o: 'mytasks', p: ['m', 'd', 'a'] },
    { i: 'l1', c: 'learn', t: 'مراجعة بطاقات', s: 'البطاقات', o: 'cards', p: ['m', 'd'] },
    { i: 'l2', c: 'learn', t: 'اقرا بحث أو مقال ١٠ دقايق', s: 'القراءة', o: 'reading', p: ['d', 'a'] },
    { i: 'l3', c: 'learn', t: 'ملاحظة جديدة في ملاحظاتي', s: 'ملاحظاتي', o: 'mynotes', p: ['m', 'd', 'a'] },
    { i: 'l4', c: 'learn', t: 'فكرة جديدة تتكتب', s: 'الأفكار', o: 'ideas', p: ['e'] },
    { i: 'mo1', c: 'money', t: 'سجل مصاريف النهاردة', s: 'المصاريف', o: 'expenses', p: ['e'] },
    { i: 'mo2', c: 'money', t: 'راجع ميزانية الأسبوع', s: 'ميزانية الأسبوع', o: 'wbudget', p: ['e'] },
    { i: 'mo3', c: 'money', t: 'شوف الأقساط', s: 'الأقساط', o: 'debts', p: ['m', 'd'] },
    { i: 'mo4', c: 'money', t: 'حسبة الزكاة', s: 'الزكاة', o: 'zakat', p: ['e'] },
    { i: 'mo5', c: 'money', t: 'راجع هدف الفلوس', s: 'الأهداف', o: 'goal', p: ['m', 'd'] },
    { i: 'ho1', c: 'home', t: 'رتّب حاجة صغيرة في البيت', s: 'مهام العيلة', o: 'famtasks', p: ['d', 'a'] },
    { i: 'ho2', c: 'home', t: 'مواعين أو غسيل', s: 'مهام العيلة', o: 'famtasks', p: ['d', 'e'] },
    { i: 'ho3', c: 'home', t: 'شوف حاجة محتاجة تصليح', s: 'مهام العيلة', o: 'famtasks', p: ['a', 'e'] },
    { i: 'ho4', c: 'home', t: 'رتّب مكان الشغل', s: 'المهام', o: 'mytasks', p: ['d', 'a'] },
    { i: 'so1', c: 'social', t: 'اتصل بقريب', s: 'العيلة', o: 'family', p: ['a', 'e'] },
    { i: 'so2', c: 'social', t: 'اطمن على صاحب', s: 'العيلة', o: 'family', p: ['e'] },
    { i: 'so3', c: 'social', t: 'حدد زيارة أو عزومة', s: 'التقويم', o: 'calendar', p: ['e'] },
    { i: 'so4', c: 'social', t: 'رد على الرسايل المهمة', s: 'ملاحظاتي', o: 'notes', p: ['m', 'd'] },
    { i: 'co1', c: 'content', t: 'فكرة بوست', s: 'مخطط المحتوى', o: 'fb', p: ['d'] },
    { i: 'co2', c: 'content', t: 'اكتب بوست قصير', s: 'مخطط المحتوى', o: 'fb', p: ['a', 'e'] },
    { i: 'co3', c: 'content', t: 'صورة أو تصميم للبوست', s: 'الصور', o: 'images', p: ['e'] },
    { i: 'co4', c: 'content', t: 'خطة محتوى الأسبوع', s: 'مخطط المحتوى', o: 'fb', p: ['m'] },
    { i: 'r1', c: 'read', t: 'اقرا ١٠ صفحات', s: 'القراءة', o: 'reading', p: ['d', 'e'] },
    { i: 'r2', c: 'read', t: 'كتاب من المكتبة', s: 'فهرس المكتبة', o: 'libcat', p: ['e'] },
    { i: 'r3', c: 'read', t: 'كتاب صوتي ١٠ دقايق', s: 'الرف', o: 'shelf', p: ['a'] },
    { i: 'fu1', c: 'fun', t: '١٠ دقايق راحة من غير شاشة', s: 'تمرين التنفس', o: 'breath', p: ['d', 'a'] },
    { i: 'fu2', c: 'fun', t: 'حلقة من مسلسل', s: 'أفلام ومسلسلات', o: 'cinema', p: ['e', 'n'] },
    { i: 'fu3', c: 'fun', t: 'لعبة كورة', s: 'الكورة', o: 'games', p: ['e'] },
    { i: 'fu4', c: 'fun', t: 'شوف ترتيب الدوري', s: 'الدوريات', o: 'leagues', p: ['m', 'd'] },
    { i: 'sl1', c: 'sleep', t: 'سجل نوم امبارح', s: 'نومك', o: 'sleep', p: ['m'] },
    { i: 'se1', c: 'self', t: 'نية اليوم', s: 'النية', o: 'intention', p: ['m'] },
    { i: 'se2', c: 'self', t: 'امتنان ٣ حاجات', s: 'الامتنان', o: 'gratitude', p: ['e'] },
    { i: 'se3', c: 'self', t: 'سؤال المراجعة', s: 'سؤال اليوم', o: 'question', p: ['e', 'n'] },
    { i: 'se4', c: 'self', t: 'صفحة اليوم', s: 'يوم في صفحة', o: 'daypage', p: ['n'] },
    { i: 'se5', c: 'self', t: 'مراجعة العادات', s: 'العادات', o: 'habits', p: ['e'] },
    { i: 'se6', c: 'self', t: 'شوف الأهداف', s: 'الأهداف', o: 'goals', p: ['m'] }
  ];
  // أوقات اليوم اللي بتتملى بمهام متنوعة (بالدقايق)
  var SLOTS = [400, 440, 520, 545, 615, 680, 725, 770, 880, 905, 975, 1015, 1085, 1135, 1205, 1235, 1265, 1305, 1325, 1360];

  function nowKey() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function nowState() {
    var st = null;
    try { st = JSON.parse(localStorage.getItem('mk.now') || 'null'); } catch (e) { st = null; }
    if (!st || st.date !== nowKey()) st = { date: nowKey(), done: {}, skip: {} };
    if (!st.done) st.done = {};
    if (!st.skip) st.skip = {};
    return st;
  }
  function saveNow(st) { try { localStorage.setItem('mk.now', JSON.stringify(st)); } catch (e) {} }

  // ===== تعليم الصلاة: مصدر واحد =====
  // الكارت وقسم «صلواتي» بيقروا ويكتبوا في نفس التخزين، وأي تعليم بيتحسب في شريط الإنجاز.
  var PRAY_IDS = { fajr: 0, dhuhr: 1, asr: 2, maghrib: 3, isha: 4 };
  function markSalah(i, on) {
    try {
      var all = store.get('salah', { days: {} }) || { days: {} };
      if (!all.days) all.days = {};
      var dd = all.days[today()] || [0, 0, 0, 0, 0];
      dd[i] = on ? 1 : 0;
      all.days[today()] = dd;
      store.set('salah', all);
      if (typeof credit === 'function') credit('sl' + i, on);
    } catch (e) {}
  }

  // ---- مزامنة الأذكار والورد: علامة واحدة في أي مكان = مسجّلة في كل مكان ----
  function deckItems(kind) {
    try { if (typeof dhikrSet === 'function') return dhikrSet(kind) || []; } catch (e) {}
    return [];
  }
  function deckDone(kind) {
    var it = deckItems(kind); if (!it.length) return false;
    var v = stg(kind, { date: '', c: {} });
    if (!v || v.date !== today()) return false;
    for (var i = 0; i < it.length; i++) { if ((v.c[it[i].id] || 0) < it[i].n) return false; }
    return true;
  }
  function markDeck(kind, on) {
    var it = deckItems(kind);
    if (!it.length) return false;
    var v = { date: today(), c: {} };
    if (on) it.forEach(function (x) { v.c[x.id] = x.n; });
    try { store.set(kind, v); } catch (e) {}
    try { if (typeof credit === 'function') credit(kind, !!on); } catch (e) {}
    return it.length > 0;
  }
  function wirdPer() {
    var w = stg('wird', { per: '5' });
    var raw = String(w.per == null ? '5' : w.per).replace(/[\u0660-\u0669]/g, function (d) { return String('\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'.indexOf(d)); });
    var n = Math.round(Number(raw));
    return (n > 0) ? n : 5;
  }
  function wirdDone() {
    var w = stg('wird', { per: '5', done: 0 });
    return w.date === today() && (Number(w.done) || 0) >= wirdPer();
  }
  function markWird(on) {
    var w = stg('wird', { per: '5' }); w.date = today(); w.done = on ? wirdPer() : 0;
    try { store.set('wird', w); } catch (e) {}
    try { if (typeof credit === 'function') credit('wird', !!on); } catch (e) {}
  }

  function lsj(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function stg(k, d) { try { return store.get(k, d); } catch (e) { return d; } }
  function waterCups() { var w = stg('water', { date: '', cups: 0 }); return w.date === today() ? (w.cups || 0) : 0; }
  function rnd(seed) {
    return function () {
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function period(m) { return m < 660 ? 'm' : m < 900 ? 'd' : m < 1080 ? 'a' : m < 1260 ? 'e' : 'n'; }

  function dayPlan() {
    var d = new Date(), items = [], T = null;
    try { T = prayerTimesFor(d.getFullYear(), d.getMonth() + 1, d.getDate()); } catch (e) { T = null; }
    var cups = waterCups();
    function add(id, at, t, s, o, c, fx) { if (at == null) return; items.push({ id: id, at: at, t: t, s: s, o: o || null, c: c || 'self', fx: !!fx }); }

    // ١) المواعيد الثابتة: صلاة، أذكار، أكل، شغل، نوم
    if (T) {
      add('fajr', T.fajr, 'صلاة الفجر', 'من مواقيت التطبيق', 'salah', 'pray', 1);
      add('am', T.fajr + 25, 'أذكار الصباح', 'قسم الأذكار', 'am', 'dhikr', 1);
      add('dhuhr', T.dhuhr, 'صلاة الظهر', 'من مواقيت التطبيق', 'salah', 'pray', 1);
      add('asr', T.asr, 'صلاة العصر', 'من مواقيت التطبيق', 'salah', 'pray', 1);
      add('maghrib', T.maghrib, 'صلاة المغرب', 'من مواقيت التطبيق', 'salah', 'pray', 1);
      add('pm', T.maghrib + 20, 'أذكار المساء', 'قسم الأذكار', 'pm', 'dhikr', 1);
      add('isha', T.isha, 'صلاة العشاء', 'من مواقيت التطبيق', 'salah', 'pray', 1);
    }
    add('breakfast', 480, 'فطار', 'قبل ما تبدأ', 'meals', 'food', 1);
    add('work1', 570, 'بلوك شغل ٤٥ دقيقة', 'من غير موبايل', 'clinic', 'work', 1);
    add('lunch', 810, 'غدا', 'وجبة واحدة كفاية', 'meals', 'food', 1);
    add('rest1', 855, 'راحة ١٠ دقايق', 'ابعد عن الشاشة', 'breath', 'fun', 1);
    add('work2', 930, 'بلوك شغل تاني', 'أصعب مهمة لسه واقفة', 'mytasks', 'work', 1);
    add('dinner', 1170, 'عشا خفيف', 'متتقلش قبل النوم', 'meals', 'food', 1);
    add('wind', 1350, 'جهّز للنوم', 'اقفل الشاشة وحدد ميعاد النوم', 'sleep', 'sleep', 1);
    add('sleep', 1380, 'نوم', '٧ ساعات على الأقل', 'sleep', 'sleep', 1);

    // ٢) مهام من بيانات التطبيق نفسها
    if (cups < 8) {
      [630, 750, 960, 1110].forEach(function (at, n) {
        add('water' + (n + 1), at, 'كوباية مية', 'المية النهاردة: ' + fmt(cups) + ' من ٨', 'water', 'water');
      });
    }
    var open = (lsj('mk.tasks2', []) || []).filter(function (x) { return x && !x.done; });
    if (open.length) {
      var t0 = open[0];
      add('task:' + (t0.id || t0.t), 565, 'اقفل: ' + (t0.t || t0.title || 'مهمة'), 'من مهامك المفتوحة (' + fmt(open.length) + ')', 'mytasks', 'work');
    }
    var fam = (stg('famtasks', { items: [] }).items || []).filter(function (x) { return x && !x.done; });
    if (fam.length) add('fam:' + (fam[0].id || fam[0].t), 1000, 'مهمة البيت: ' + fam[0].t, 'من مهام العيلة · ' + (fam[0].ow || ''), 'famtasks', 'home');
    // ٢هـ) الدوا: مفيش أي جرعة بالاسم أو بميعاد في الكارت. الرابط المحايد لجدول الجرعات بس،
    // والجدول نفسه هو المرجع. مفيش أي حساب لجرعة فايتة ولا اقتراح لتعويضها.
    var expToday = (stg('expenses', { items: [] }).items || []).some(function (x) { return x && x.d === today(); });
    if (!expToday) add('exp', 1300, 'سجل مصاريف النهاردة', 'مفيش مصاريف متسجلة النهاردة', 'expenses', 'money');

    // ٢د) مناسبة قريبة خلال ٧ أيام (تذكير محايد، من غير أي تعليق)
    try {
      var occ = (stg('occas', {}) || {}).items || [];
      var nd = new Date(), t2 = new Date(nd.getFullYear(), nd.getMonth(), nd.getDate());
      var soonO = null, soonOD = null;
      occ.forEach(function (it) {
        if (soonO || !it || !it.date) return;
        var pp = String(it.date).split('-');
        if (pp.length !== 3) return;
        var d0 = new Date(+pp[0], (+pp[1]) - 1, +pp[2]);
        var when = new Date(t2.getFullYear(), d0.getMonth(), d0.getDate());
        if (it.yearly && when < t2) when = new Date(t2.getFullYear() + 1, d0.getMonth(), d0.getDate());
        var dd = Math.round((when - t2) / 86400000);
        if (dd >= 0 && dd <= 7) { soonO = it; soonOD = dd; }
      });
      if (soonO) add('occ:' + (soonO.id || soonO.n), 660, 'مناسبة قريبة: ' + soonO.n, soonOD === 0 ? 'النهاردة — راجع عدّاد المناسبات' : 'بعد ' + fmt(soonOD) + ' يوم — راجع عدّاد المناسبات', 'occas', 'family', 1);
    } catch (e) {}

    // ٢ج) يوم الجمعة: تذكير واحد بملخص الأسبوع
    if (new Date().getDay() === 5) add('wk:sum', 700, 'ملخص الأسبوع', 'أرقام الأسبوع اللي سجلتها', 'weeklysum', 'money', 1);

    // ٢ب) تذكير محايد واحد: راجع كارت التطعيم. من التطعيمات بس (المكمّلات مش داخلة)، ونفس حساب الجدول.
    try {
      var chd = stg('child', {}) || {};
      var gv = (stg('vacc', {}) || {}).given2 || {};
      var CALC = (typeof window !== 'undefined') ? window.__VACCALC : null;
      var sn = CALC ? CALC.soon(chd.dob, gv, CALC.WINDOW) : null;
      if (sn) add('vacc:' + sn.id, 620, 'راجع كارت التطعيم', sn.days === 0 ? 'في موعد في الجدول النهاردة — الكارت أو الوحدة الصحية هي المرجع' : 'في موعد في الجدول بعد ' + fmt(sn.days) + ' يوم — الكارت أو الوحدة الصحية هي المرجع', 'vacc', 'health', 1);
    } catch (e) {}

    // ٣) باقي اليوم: مهام متنوعة بتتغير كل يوم، ومن غير نوعين ورا بعض
    var seed = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
    var r = rnd(seed), bag = POOL.slice();
    for (var i = bag.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var tmp = bag[i]; bag[i] = bag[j]; bag[j] = tmp; }
    var used = {}, prevC = null, counts = {};
    SLOTS.forEach(function (at) {
      var p = period(at), best = null, bs = null;
      for (var k = 0; k < bag.length; k++) {
        var it = bag[k];
        if (used[it.i]) continue;
        if (it.p && it.p.indexOf(p) < 0) continue;
        var sc = counts[it.c] || 0;
        if (it.c === prevC) sc += 100;
        if (bs === null || sc < bs) { best = it; bs = sc; }
      }
      if (!best) return;
      used[best.i] = 1; prevC = best.c;
      counts[best.c] = (counts[best.c] || 0) + 1;
      add(best.i, at, best.t, best.s, best.o, best.c);
    });
    items.sort(function (a, b) { return a.at - b.at; });
    settle(items);
    dedupe(items);
    return items;
  }
  // مفيش مهمتين في نفس الدقيقة: اللي مش ثابت بيتأخر ٥ دقايق
  function settle(items) {
    for (var pass = 0; pass < 3; pass++) {
      var moved = false;
      for (var i = 1; i < items.length; i++) {
        if (items[i].at === items[i - 1].at && !items[i].fx) { items[i].at = items[i - 1].at + 5; moved = true; }
      }
      items.sort(function (a, b) { return a.at - b.at; });
      if (!moved) break;
    }
  }
  // منع إن نوعين متشابهين ييجوا ورا بعض: بتبديل محتوى مهمتين من غير ما يتغير وقتهم
  function dedupe(items) {
    for (var i = 1; i < items.length; i++) {
      if (items[i].c !== items[i - 1].c) continue;
      var a = items[i].fx ? (items[i - 1].fx ? null : items[i - 1]) : items[i];
      if (!a) continue;
      var ai = items.indexOf(a);
      for (var j = 0; j < items.length; j++) {
        var b = items[j];
        if (b === a || b.fx) continue;
        if (Math.abs(j - ai) < 2) continue;
        if (b.c === items[ai].c) continue;
        if (items[ai - 1] && b.c === items[ai - 1].c) continue;
        if (items[ai + 1] && b.c === items[ai + 1].c) continue;
        ['id', 't', 's', 'o', 'c'].forEach(function (k) { var t = a[k]; a[k] = b[k]; b[k] = t; });
        break;
      }
    }
  }

  function pickNow() {
    var st = nowState(), items = dayPlan();
    var d = new Date(), nowMin = d.getHours() * 60 + d.getMinutes();
    var salahDay = [];
    try { var sa = store.get('salah', { days: {} }) || {}; salahDay = (sa.days || {})[today()] || []; } catch (e) { salahDay = []; }
    var alive = items.filter(function (i) {
      if (st.done[i.id] || st.skip[i.id]) return false;
      if (PRAY_IDS.hasOwnProperty(i.id) && salahDay[PRAY_IDS[i.id]]) return false;
      if ((i.id === 'am' || i.id === 'pm') && deckDone(i.id)) return false;
      if (i.o === 'wird' && wirdDone()) return false;
      return true;
    });
    var doneN = items.filter(function (i) { return st.done[i.id]; }).length;
    // ١) الصلاة في وقتها: من الأذان لحد ٤٥ دقيقة بعده، وبتاخد الأولوية على أي اقتراح تاني
    var prayNow = alive.filter(function (i) { return i.c === 'pray' && i.at <= nowMin && (nowMin - i.at) <= 45; });
    if (prayNow.length) return { pick: prayNow[prayNow.length - 1], total: items.length, done: doneN, nowMin: nowMin };
    // ٢) تذكير زيارة التطعيم / مناسبة قريبة / ملخص أسبوع (مش بيظهر غير لو ميعاده قريب)
    function pinOf(pref) { return alive.filter(function (i) { return String(i.id).indexOf(pref) === 0; })[0]; }
    var pin = pinOf('vacc:') || pinOf('occ:') || pinOf('wk:');
    if (pin) return { pick: pin, total: items.length, done: doneN, nowMin: nowMin };
    var near = alive.filter(function (i) { return i.at <= nowMin && (nowMin - i.at) <= 240; });
    var later = alive.filter(function (i) { return i.at > nowMin; });
    // الأحدث اللي ميعاده جه (مش الأقدم)، وبعده اللي جاي
    var pick = near.length ? near[near.length - 1] : (later.length ? later[0] : (alive.length ? alive[0] : null));
    var doneN = items.filter(function (i) { return st.done[i.id]; }).length;
    return { pick: pick, total: items.length, done: doneN, nowMin: nowMin };
  }
  function openTarget(o) {
    if (!o) return;
    try { if (typeof BUILTIN !== 'undefined' && BUILTIN[o]) { showSection(o); return; } } catch (e) {}
    try { if (typeof MODULES !== 'undefined' && MODULES[o]) { openApp(o); return; } } catch (e) {}
    try { openApp('tools'); } catch (e) {}
  }
  function refreshNow() {
    var old = document.getElementById('h5now');
    if (!old) return;
    var fresh = nowCard();
    fresh.classList.add('pop');
    old.replaceWith(fresh);
  }
  function doneNow(id, btn, it) {
    var st = nowState(); st.done[id] = 1; saveNow(st);
    if (PRAY_IDS.hasOwnProperty(id)) markSalah(PRAY_IDS[id], true);
    else if (id === 'am' || id === 'pm') markDeck(id, true);
    else if (it && it.o === 'wird') markWird(true);
    else { try { if (typeof credit === 'function') credit('sg' + id, true); } catch (e) {} }
    if (btn) { btn.classList.add('on'); btn.setAttribute('aria-checked', 'true'); }
    setTimeout(refreshNow, 320);
  }
  function skipNow(id) { var st = nowState(); st.skip[id] = 1; saveNow(st); refreshNow(); }

  function nowCard() {
    var r = pickNow(), p = r.pick;
    var box = h('div', { class: 'h5-now', id: 'h5now' });
    if (!p) {
      box.append(h('div', { class: 'h5-now-hd' }, h('span', {}, 'اعمل إيه دلوقتي'), h('span', { class: 'h5-now-time' }, 'خلصت النهاردة')),
        h('div', { class: 'h5-now-row' }, h('div', { class: 'h5-now-txt' }, h('b', {}, 'مفيش حاجة واقفة'), h('i', {}, 'كل مهام النهاردة اتسجلت'))),
        h('div', { class: 'h5-now-ft' }, h('button', { type: 'button', class: 'h5-skip', onclick: function () { openTarget('doses'); } }, 'راجع جدول الجرعات')));
      box.dataset.nid = '';
      return box;
    }
    if (p.c === 'pray') box.classList.add('pray');
    box.dataset.nid = p.id;
    var pct = Math.round((r.done / Math.max(1, r.total)) * 100);
    var cat = CATS[p.c] ? CATS[p.c].t : '';
    var soon = p.at > r.nowMin;
    box.append(
      h('div', { class: 'h5-now-hd' },
        h('span', {}, 'اعمل إيه دلوقتي'),
        h('span', { class: 'h5-now-time' }, (cat ? cat + ' · ' : '') + (soon ? 'بعدين ' : '') + fmtClock(p.at))),
      h('div', { class: 'h5-now-row' },
        h('button', { type: 'button', class: 'h5-now-txt', onclick: function () { openTarget(p.o); } },
          h('b', {}, p.t), h('i', {}, p.s)),
        h('button', { type: 'button', class: 'h5-check', role: 'checkbox', 'aria-checked': 'false', 'aria-label': 'خلصت: ' + p.t, onclick: function (ev) { doneNow(p.id, ev.currentTarget, p); } },
          svgIcon('check', 'h5ci'))),
      h('div', { class: 'h5-bar', 'aria-hidden': 'true' }, h('i', { style: 'width:' + pct + '%' })),
      h('div', { class: 'h5-now-ft' },
        h('span', {}, 'خلصت ' + fmt(r.done) + ' من ' + fmt(r.total) + ' النهاردة'),
        h('button', { type: 'button', class: 'h5-skip', onclick: function () { openTarget('doses'); } }, 'راجع جدول الجرعات'),
        h('button', { type: 'button', class: 'h5-skip', onclick: function () { skipNow(p.id); } }, 'تخطّى')));
    return box;
  }

  function panels() {
    var box = h('div', { class: 'h5-panels' });
    var np = null;
    try { np = nextPrayer(new Date()); } catch (e) { np = null; }
    box.append(h('button', { type: 'button', class: 'h5-panel', onclick: function () { showSection('salah'); } },
      h('span', { class: 'lb' }, svgIcon('mosque', 'h5pi'), 'الصلاة'),
      h('b', {}, np ? fmtClock(np.at) : '—'),
      h('i', {}, np ? (PRAYER_NAMES[np.key] + (np.tomorrow ? ' بكرة' : '')) : '')));

    var cups = 0;
    try { var w = store.get('water', { date: '', cups: 0 }); cups = (w.date === today()) ? (w.cups || 0) : 0; } catch (e) {}
    box.append(h('button', { type: 'button', class: 'h5-panel', onclick: function () { showSection('water'); } },
      h('span', { class: 'lb' }, svgIcon('drop', 'h5pi'), 'المية'),
      h('b', {}, fmt(cups) + ' كوباية'),
      h('i', {}, cups ? 'النهاردة' : 'لسه مفيش')));

    var open = 0, late = 0;
    try {
      var all = JSON.parse(localStorage.getItem('mk.tasks2') || '[]');
      var td = today();
      all.forEach(function (t) { if (!t.done) { open++; if (t.due && t.due < td) late++; } });
    } catch (e) {}
    box.append(h('button', { type: 'button', class: 'h5-panel', onclick: function () { openApp('tasks'); } },
      h('span', { class: 'lb' }, svgIcon('check', 'h5pi'), 'المهام'),
      h('b', {}, fmt(open) + ' مفتوحة'),
      h('i', {}, late ? fmt(late) + ' متأخرة' : 'مفيش متأخر')));
    panelsEl = box;
    return box;
  }

  function deckCard(g, cls) {
    return h('div', { class: 'h5-card ' + cls },
      h('div', { class: 'h5-face' },
        h('div', { class: 'h5-chead' },
          h('span', { class: 'ic' }, svgIcon(g.ic, 'h5ci')),
          h('div', {}, h('b', {}, g.t), h('i', {}, fmt(g.secs.length) + ' قسم'))),
        h('div', { class: 'h5-tiles' }, g.secs.slice(0, 4).map(function (id) {
          return h('button', { type: 'button', class: 'h5-tile', onclick: function () { go(id); } },
            svgIcon(id, 'h5ti'), h('span', {}, titleOf(id)));
        })),
        h('button', { type: 'button', class: 'h5-more', onclick: function () { showArea(g.k); } },
          'كل أقسام المجموعة · ' + fmt(g.secs.length))));
  }

  function drawChips() {
    chipsEl.replaceChildren.apply(chipsEl, GS.map(function (g, i) {
      return h('button', { type: 'button', class: 'h5-chip', 'aria-pressed': String(i === cur), onclick: function () { cur = i; drawDeck(); } },
        svgIcon(g.ic, 'h5gi'), h('span', {}, g.t));
    }));
  }
  function drawDeck() {
    var n = GS.length;
    deck.replaceChildren(deckCard(GS[(cur + 2) % n], 'c1'), deckCard(GS[(cur + 1) % n], 'c2'), deckCard(GS[cur], 'c3'));
    drawChips();
    try { localStorage.setItem('h5.grp', GS[cur].k); } catch (e) {}
  }
  function swipe(dx) {
    if (Math.abs(dx) < 34) return;
    var now = Date.now();
    if (now - lastSwipe < 350) return;
    lastSwipe = now;
    cur = (cur + (dx < 0 ? 1 : GS.length - 1)) % GS.length;
    drawDeck();
  }

  function usage() { try { return JSON.parse(localStorage.getItem('h5.use') || '{}') || {}; } catch (e) { return {}; } }
  function bump(id) { try { var u = usage(); u[id] = (u[id] || 0) + 1; localStorage.setItem('h5.use', JSON.stringify(u)); } catch (e) {} }
  function go(id) { bump(id); showSection(id); }
  // الأزرار اليومية بتترتب حسب اللي بيتفتح أكتر، وبترجع لترتيبها الافتراضي لو مفيش استخدام.
  function keys() {
    var u = usage();
    var list = DAILY.slice().sort(function (a, b) { return (u[b] || 0) - (u[a] || 0); });
    return h('div', { class: 'h5-keys' }, list.map(function (id) {
      return h('button', { type: 'button', class: 'h5-key', onclick: function () { go(id); } },
        svgIcon(id, 'h5ki'), h('span', {}, titleOf(id)));
    }));
  }

  window.__h5 = { plan: dayPlan, pick: pickNow, state: nowState };
  window.homeMenu = function () {
    style();
    GS = groups();
    try {
      var sg = localStorage.getItem('h5.grp');
      for (var i = 0; i < GS.length; i++) if (GS[i].k === sg) { cur = i; break; }
    } catch (e) {}
    // هيرو بتدرّج غامق + هالة، وصورة الوش في دايرة على الحافة (من غير صورة الكرسي)
    var heroEl = document.getElementById('hero');
    if (heroEl) {
      var ob = heroEl.querySelector('.h5-hero-bg'); if (ob) ob.remove();
      var oa = heroEl.querySelector('.h5-av'); if (oa) oa.remove();
      heroEl.appendChild(h('div', { class: 'h5-hero-bg' }));
      if (typeof HERO_PHOTO !== 'undefined') heroEl.appendChild(h('div', { class: 'h5-av' }, h('img', { src: HERO_PHOTO, alt: '' })));
      Array.prototype.forEach.call(heroEl.children, function (c) {
        if (!c.classList || c.classList.contains('h5-hero-bg') || c.classList.contains('h5-av')) return;
        c.style.position = 'relative'; c.style.zIndex = '3';
      });
    }
    var wrap = h('div', { class: 'h5', id: 'h5' });
    wrap.append(h('div', { class: 'h5-halo' }));
    wrap.append(searchRow());
    wrap.append(nowCard());
    wrap.append(panels());
    wrap.append(h('div', { class: 'h5-hint' },
      h('span', {}, 'المجموعات · اسحب الكارت'),
      h('span', { class: 'h5-dots', id: 'h5dots' }, fmt(cur + 1) + ' / ' + fmt(GS.length))));
    deck = h('div', { class: 'h5-deck' });
    var sx = null;
    deck.addEventListener('pointerdown', function (e) { sx = e.clientX; });
    deck.addEventListener('pointerup', function (e) { if (sx === null) return; var dx = e.clientX - sx; sx = null; swipe(dx); });
    deck.addEventListener('touchstart', function (e) { if (e.touches && e.touches[0]) sx = e.touches[0].clientX; }, { passive: true });
    deck.addEventListener('touchend', function (e) { if (sx === null || !e.changedTouches || !e.changedTouches[0]) return; var dx = e.changedTouches[0].clientX - sx; sx = null; swipe(dx); });
    wrap.append(deck);
    chipsEl = h('div', { class: 'h5-chips' });
    wrap.append(chipsEl);
    wrap.append(keys());
    wrap.append(h('button', { type: 'button', class: 'h5-all', onclick: function () { showArea('more'); } },
      svgIcon('grid', 'h5ai'), 'كل الأقسام · ' + fmt(totalSections()) + ' قسم في ' + fmt(GS.length) + ' مجموعات'));
    drawDeck();

    if (timer) clearInterval(timer);
    timer = setInterval(function () {
      if (!document.getElementById('h5')) return;
      var box = document.getElementById('h5now');
      var r = pickNow();
      if (box && (box.dataset.nid || '') !== (r.pick ? r.pick.id : '')) refreshNow();
      if (panelsEl && panelsEl.parentNode) panelsEl.replaceWith(panels());
    }, 45000);
    return wrap;
  };

  // التركيب: بنحط الرئيسية الجديدة جوه #menu (اللي paint بتظهره/تخفيه)،
  // وبعدين نراقبه: unify93 بيفضّي #menu عن قصد، فبنرجّعها تاني.
  function fill() {
    var m = document.getElementById('menu');
    if (!m || m.querySelector('#h5')) return false;
    try { m.append(window.homeMenu()); return true; }
    catch (e) { console.error('home128', e); return false; }
  }
  function mount() {
    var main = document.querySelector('main');
    if (!main) return;
    var m = document.getElementById('menu');
    if (m && main.firstElementChild !== m) main.insertBefore(m, main.firstElementChild);
    var achEl = document.getElementById('ach');
    var apps = document.getElementById('homeapps');
    if (achEl && apps && achEl.nextElementSibling !== apps) achEl.after(apps);
    var pc = document.getElementById('prayercard');
    if (pc) pc.remove();
    fill();
    var host = document.getElementById('menu');
    if (host && !host.__h5watch) {
      host.__h5watch = 1;
      new MutationObserver(function () {
        if (!host.querySelector('#h5')) setTimeout(fill, 30);
      }).observe(host, { childList: true });
    }
  }
  window.__h5mount = mount;
  document.addEventListener('DOMContentLoaded', mount);
  window.addEventListener('load', mount);
  // شبكة أمان: لو التطبيق بنى الرئيسية بعدنا بأي ترتيب، بنحاول تاني لحد ما تظهر.
  var tries = 0;
  (function tick() {
    if (document.getElementById('h5')) return;
    if (document.getElementById('menu')) mount();
    if (document.getElementById('h5') || ++tries > 60) return;
    setTimeout(tick, 100);
  })();
})();
