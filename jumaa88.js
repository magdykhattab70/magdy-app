// تاب «يوم الجمعة» (v88): سورة الكهف من المصحف المدمج + نصوص حرفية بمصادرها. مفيش أي نص مكتوب بالرأي.
(function () {
  'use strict';
  var PER = 10;
  var H_SALAWAT = {
    t: 'إِنَّ مِنْ أَفْضَلِ أَيَّامِكُمْ',
    full: 'إنَّ من أفضلِ أيامِكم يومَ الجمعةِ فيه خُلِقَ آدمُ وفيه قُبِضَ وفيه النَّفخةُ وفيه الصَّعقةُ فأكثِروا عليَّ من الصلاةِ فيه فإنَّ صلاتَكم معروضةٌ عليَّ',
    ref: 'سنن أبي داود (١٠٤٧)، صحّحه الألباني. المصدر: الموسوعة الحديثية، dorar.net'
  };
  var HADITHS = [
    { t: 'فضل قراءة الكهف', x: 'مَن قرأَ سورةَ الكَهفِ في يومِ الجمعةِ؛ أضاءَ لهُ منَ النُّورِ ما بينَ الجُمعتَينِ', r: 'رواه البيهقي (٦٢٠٩) عن أبي سعيد الخدري، وحسّنه الألباني في هداية الرواة (٢١١٦). المصدر: dorar.net', u: 'https://dorar.net/h/gZ5Ve63f' },
    { t: 'الإكثار من الصلاة على النبي ﷺ', x: 'إنَّ مِن أفضلِ أيَّامِكم يومَ الجمعةِ فيهِ خُلِقَ آدمُ وفيهِ قُبِضَ وفيهِ النَّفخةُ وفيهِ الصَّعقةُ فأكْثِروا عليَّ منَ الصَّلاةِ فيهِ فإنَّ صلاتَكم معروضةٌ عليَّ', r: 'رواه أبو داود (١٠٤٧) عن أوس بن أوس، وصحّحه الألباني. المصدر: dorar.net', u: 'https://dorar.net/hadith/sharh/76407' },
    { t: 'ساعة الاستجابة', x: 'فِيهِ سَاعَةٌ لاَ يُوَافِقُهَا عَبْدٌ مُسْلِمٌ وَهْوَ قَائِمٌ يُصَلِّي يَسْأَلُ اللَّهَ تَعَالَى شَيْئًا إِلاَّ أَعْطَاهُ إِيَّاهُ وَأَشَارَ بِيَدِهِ يُقَلِّلُهَا', r: 'رواه البخاري (٩٣٥) ومسلم (٨٥٢) عن أبي هريرة. المصدر: hadits.net', u: 'https://hadits.net/ar/bukhari:935' },
    { t: 'أين تُلتمس ساعة الاستجابة', x: 'يومُ الجمعةِ ثِنتا عَشرةَ - يريدُ - ساعةً لا يوجَدُ مسلِمٌ يسألُ اللَّهَ عزَّ وجلَّ شيئًا إلَّا آتاهُ اللَّهُ عزَّ وجلَّ فالتمِسوها آخرَ ساعةٍ بعدَ العصرِ', r: 'رواه أبو داود (١٠٤٨) عن جابر بن عبد الله، وصحّحه الألباني. المصدر: dorar.net', u: 'https://dorar.net/hadith/sharh/113776' }
  ];

  function aTxt(n) { return ar(n); }
  function kahf() { return Q.surahs[17]; }
  function pageCount() { return Math.ceil(kahf().ayat.length / PER); }

  function state() { return store.get('jumaa', { kahf: 0, sal: 0, salDate: '' }); }

  function build() {
    var S = state();
    if (S.salDate !== today()) { S.sal = 0; S.salDate = today(); store.set('jumaa', S); }
    var page = Math.min(S.kahf || 0, pageCount() - 1);
    var reader = h('div', {});
    function drawReader() {
      var K = kahf(), from = page * PER, to = Math.min(K.ayat.length, from + PER);
      var txt = h('p', { class: 'txt', lang: 'ar', style: 'line-height:2.3;font-size:21px' });
      for (var i = from; i < to; i++) {
        txt.appendChild(document.createTextNode(K.ayat[i] + ' '));
        txt.appendChild(h('span', { class: 'anum' }, '﴿' + aTxt(i + 1) + '﴾ '));
      }
      reader.replaceChildren(
        h('div', { class: 'cnt', style: 'justify-content:space-between' },
          h('span', { class: 'note', style: 'margin:0' }, 'سورة الكهف · الآيات ' + aTxt(from + 1) + '–' + aTxt(to)),
          h('span', { class: 'note', style: 'margin:0' }, aTxt(page + 1) + ' من ' + aTxt(pageCount()))),
        txt,
        h('div', { class: 'readnav' },
          h('button', { type: 'button', class: 'btn', onclick: function () { page = Math.min(pageCount() - 1, page + 1); S.kahf = page; store.set('jumaa', S); drawReader(); } }, 'التالية ›'),
          h('button', { type: 'button', class: 'reset', onclick: function () { page = 0; S.kahf = 0; store.set('jumaa', S); drawReader(); } }, 'من الأول'),
          h('button', { type: 'button', class: 'btn', onclick: function () { page = Math.max(0, page - 1); S.kahf = page; store.set('jumaa', S); drawReader(); } }, '‹ السابقة')),
        h('p', { class: 'note' }, 'النص حرفي من المصحف الموجود في الموقع (Tanzil، الرسم العثماني). مكان وقوفك بيتحفظ على جهازك.'));
    }
    drawReader();

    // ساعة الاستجابة من مواقيت الصلاة اللي في التطبيق
    var tt = null;
    try { tt = prayerTimesFor(new Date().getFullYear(), new Date().getMonth() + 1, new Date().getDate()); } catch (e) {}
    var isFri = new Date().getDay() === 5;
    var hour = tt && tt.asr != null && tt.maghrib != null
      ? h('p', { class: 'txt', style: 'font-size:17px' }, 'النهاردة بعد العصر (' + fmtClock(tt.asr) + ') لحد الغروب (' + fmtClock(tt.maghrib) + ').')
      : null;

    var sal = h('div', {});
    function drawSal() {
      var items = ITEMS.filter(function (i) { return i.id === 53 || i.id === 54; });
      var done = S.sal || 0;
      sal.replaceChildren(
        h('p', { class: 'txt dhikrtxt', lang: 'ar' }, items[0].t),
        h('p', { class: 'note' }, link('https://sunnah.com/hisn:53', 'المصدر (حصن المسلم)')),
        h('button', { type: 'button', class: 'tap wide', onclick: function () { S.sal = (S.sal || 0) + 1; store.set('jumaa', S); advanceCue(sal.querySelector('.tap')); drawSal(); } },
          'صليت: ' + aTxt(done)),
        h('div', { class: 'readnav' },
          h('button', { type: 'button', class: 'reset', onclick: function () { S.sal = 0; store.set('jumaa', S); drawSal(); } }, 'إعادة')));
    }
    drawSal();

    var hadithCards = HADITHS.map(function (d) {
      return h('div', { class: 'row', style: 'display:block;margin-top:12px' },
        h('p', { class: 'label', style: 'margin:0 0 6px' }, d.t),
        h('p', { class: 'txt', lang: 'ar', style: 'font-size:18px;line-height:2.1' }, d.x),
        h('p', { class: 'note' }, d.r + ' · ', link(d.u, 'فتح المصدر')));
    });

    var ayaJ = Q.surahs[61];
    return h('div', {},
      sec('jumaa', 'يوم الجمعة', isFri ? 'النهاردة الجمعة' : 'للجمعة الجاية', reader),
      sec('jumaa-sal', 'الصلاة على النبي ﷺ', 'عداد النهاردة', sal,
        h('p', { class: 'note' }, 'الصيغة من حصن المسلم (sunnah.com/hisn). العداد بيبدأ من الأول كل يوم.')),
      sec('jumaa-hour', 'ساعة الاستجابة', 'الدعاء بعد العصر', hour,
        h('p', { class: 'note' }, 'الوقت محسوب من مواقيت الصلاة اللي في التطبيق، وسند التماسها آخر ساعة بعد العصر في آخر حديث تحت.')),
      sec('jumaa-h', 'أحاديث الجمعة', 'بنصها وتخريجها', ...hadithCards),
      sec('jumaa-j', 'سورة ' + ayaJ.name, 'الآيتان ٩ و١٠',
        h('p', { class: 'txt', lang: 'ar', style: 'font-size:20px;line-height:2.3' },
          ayaJ.ayat[8] + ' ', h('span', { class: 'anum' }, '﴿' + aTxt(9) + '﴾ '), ayaJ.ayat[9] + ' ', h('span', { class: 'anum' }, '﴿' + aTxt(10) + '﴾')),
        h('p', { class: 'note' }, 'النص حرفي من المصحف الموجود في الموقع (Tanzil).')),
      h('p', { class: 'note', style: 'text-align:center' }, 'المصادر: القرآن من Tanzil. الأحاديث من الموسوعة الحديثية (dorar.net) وصحيح البخاري. الصلاة على النبي من حصن المسلم (sunnah.com/hisn). مفيش أي نص مكتوب بالاجتهاد، وأي حاجة ماتأكدتش منها حرفيًا اتشالت.'));
  }

  function install() {
    if (typeof BUILTIN !== 'object' || typeof MODULES !== 'object') return false;
    BUILTIN.jumaa = build;
    if (MODULES.faith.secs.indexOf('jumaa') < 0) MODULES.faith.secs.push('jumaa');
    if (typeof TITLES === 'object') TITLES.jumaa = 'يوم الجمعة';
    return true;
  }
  if (!install()) { setTimeout(install, 300); setTimeout(install, 1200); }
  window.addEventListener('load', install);
})();
