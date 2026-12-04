// v122: فكرة ٣١ من قائمة الخمسين — أدعية من القرآن مصنّفة.
// النص بيتسحب حرفيًا من بيانات المصحف الموجودة في الموقع نفسه (Tanzil، الرسم العثماني)،
// من غير أي إعادة صياغة، ومع سطر المصدر والرخصة ظاهر تحت.
(function () {
  'use strict';
  function num(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }

  // [سورة، من آية، إلى آية]
  var DUAS = [
    { c: 'للهِمّ والضيق', s: 21, a: 87, e: 87, n: 'دعاء سيدنا يونس عليه السلام في بطن الحوت' },
    { c: 'للهِمّ والضيق', s: 21, a: 83, e: 83, n: 'دعاء سيدنا أيوب عليه السلام' },
    { c: 'للهِمّ والضيق', s: 3, a: 173, e: 173, n: 'قالها المؤمنون لما قيل لهم إن الناس قد جمعوا لكم' },
    { c: 'للرزق والبركة', s: 28, a: 24, e: 24, n: 'دعاء سيدنا موسى عليه السلام' },
    { c: 'للرزق والبركة', s: 2, a: 201, e: 201, n: 'سؤال الخير في الدنيا والآخرة' },
    { c: 'للوالدين', s: 17, a: 24, e: 24, n: 'أمرنا الله بالإحسان إليهما قبلها' },
    { c: 'للوالدين', s: 14, a: 41, e: 41, n: 'من دعاء سيدنا إبراهيم عليه السلام' },
    { c: 'للذرية والعيلة', s: 25, a: 74, e: 74, n: 'دعاء عباد الرحمن' },
    { c: 'للذرية والعيلة', s: 3, a: 38, e: 38, n: 'دعاء سيدنا زكريا عليه السلام' },
    { c: 'للعلم والمذاكرة', s: 20, a: 114, e: 114, n: 'سؤال الزيادة من العلم' },
    { c: 'للعلم والمذاكرة', s: 20, a: 25, e: 28, n: 'دعاء سيدنا موسى عليه السلام' },
    { c: 'للتوبة', s: 7, a: 23, e: 23, n: 'دعاء سيدنا آدم وسيدتنا حواء عليهما السلام' },
    { c: 'للتوبة', s: 3, a: 147, e: 147, n: 'دعاء المؤمنين للثبات والمغفرة' },
    { c: 'للثبات', s: 2, a: 250, e: 250, n: 'دعاء المؤمنين عند لقاء الصعاب' },
    { c: 'للحماية', s: 23, a: 97, e: 98, n: 'التعوذ من الشياطين' }
  ];

  function textOf(d) {
    var Q = window.QURAN;
    if (!Q || !Q.surahs || !Q.surahs[d.s - 1]) return null;
    var S = Q.surahs[d.s - 1];
    var parts = [];
    for (var i = d.a; i <= d.e; i++) {
      var t = S.ayat[i - 1];
      if (!t) return null;
      parts.push(t.replace(/^۞\s*/, '') + ' ﴿' + num(i) + '﴾');
    }
    return { t: parts.join(' '), name: S.name };
  }
  function refOf(d, name) {
    return 'سورة ' + name + '، ' + (d.a === d.e ? 'آية ' + num(d.a) : 'الآيات ' + num(d.a) + '–' + num(d.e)) + '.';
  }

  function duasSec() {
    var cat = 'الكل';
    var cats = ['الكل'];
    DUAS.forEach(function (d) { if (cats.indexOf(d.c) < 0) cats.push(d.c); });
    var chips = h('div', { class: 'tkfilter', style: 'flex-wrap:wrap;white-space:normal' });
    var listBox = h('div', {});
    function drawChips() {
      chips.replaceChildren.apply(chips, cats.map(function (c) {
        return h('button', { type: 'button', class: 'subtab', 'aria-pressed': String(c === cat), onclick: function () { cat = c; drawChips(); draw(); } }, c);
      }));
    }
    function draw() {
      var kids = [];
      DUAS.filter(function (d) { return cat === 'الكل' || d.c === cat; }).forEach(function (d) {
        var r = textOf(d);
        if (!r) return;
        kids.push(h('div', { class: 'goal' },
          h('p', { class: 'note', style: 'margin:0 0 4px' }, d.n),
          h('p', { class: 'qtxt', lang: 'ar', style: 'margin:2px 0 6px' }, r.t),
          h('div', { class: 'lc-row', style: 'align-items:center' },
            h('span', { class: 'note', style: 'margin:0;flex:1' }, refOf(d, r.name)),
            h('button', { type: 'button', class: 'btn', style: 'padding:6px 12px', onclick: function (ev) {
              var b = ev && ev.currentTarget;
              var plain = r.t + ' — ' + refOf(d, r.name);
              var done = function () { if (b) b.textContent = 'اتنسخ ✓'; toast('اتنسخ الدعاء'); };
              try {
                if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(plain).then(done, function () { toast('المتصفح مش سامح بالنسخ'); });
                else toast('المتصفح مش سامح بالنسخ');
              } catch (e) { toast('المتصفح مش سامح بالنسخ'); }
            } }, 'انسخ الدعاء'))));
      });
      if (!kids.length) kids.push(h('p', { class: 'note' }, 'نص المصحف لسه بيحمّل… جرّب تاني بعد ثانية.'));
      listBox.replaceChildren.apply(listBox, kids);
    }
    drawChips(); draw();
    return sec('duas', 'أدعية من القرآن', 'أدعية مصنّفة بالمناسبة، نصها حرفي من المصحف',
      chips, listBox,
      h('p', { class: 'note' }, 'النص حرفي من المصحف الموجود في الموقع نفسه (مشروع Tanzil، الرسم العثماني، CC BY 3.0) — ',
        h('a', { href: 'https://tanzil.net/docs/text_license', target: '_blank', rel: 'noopener noreferrer' }, 'رخصة النص'), '.'));
  }

  var installed = false;
  function install() {
    if (installed) return true;
    if (typeof BUILTIN === 'undefined' || typeof MODULES === 'undefined') return false;
    BUILTIN.duas = duasSec;
    try { TITLES.duas = 'أدعية من القرآن'; } catch (e) {}
    try { if (MODULES.faith && MODULES.faith.secs.indexOf('duas') < 0) MODULES.faith.secs.push('duas'); } catch (e) {}
    installed = true;
    return true;
  }
  function boot() { install(); setTimeout(install, 0); setTimeout(install, 400); setTimeout(install, 1500); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', boot);
})();
