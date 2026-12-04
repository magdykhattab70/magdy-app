// اسمع (v92): القرآن بتلاوة حقيقية آية بآية (everyayah.com، مشاري العفاسي) بدل صوت الجهاز،
// والنصوص التانية بصوت الجهاز العربي لو موجود، وإلا بصوت جوجل للترجمة، وإلا رسالة واضحة فيها الخطوات.
(function () {
  'use strict';
  var AUD = new Audio(); AUD.preload = 'auto';
  var SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
  var mode = null, queue = [], idx = 0, startTimer = null, gotPlaying = false, unlocked = false;
  var origSpeakText = window.speakText, origStop = window.speakStop;

  function setBtn(label, on) { var b = document.getElementById('speakbtn'); if (b) { b.textContent = label; b.setAttribute('aria-pressed', on ? 'true' : 'false'); } }
  function status(t) { var e = document.getElementById('speakstat'); if (e) { e.textContent = t || ''; e.style.display = t ? 'block' : 'none'; } }
  function pad(n, w) { n = String(n); while (n.length < w) n = '0' + n; return n; }
  function digits(s) { return Number(String(s).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); })); }
  function norm(s) { return String(s || '').replace(/[\s\u200c\u200d\u200e\u200f]+/g, ''); }

  var MAP = null;
  function buildMap() {
    if (MAP) return MAP; MAP = {};
    Q.surahs.forEach(function (S, si) { S.ayat.forEach(function (t, ai) { var k = norm(t); (MAP[k] = MAP[k] || []).push([si + 1, ai + 1]); }); });
    return MAP;
  }
  function parseAyahs(text) {
    var map = buildMap(), out = [], re = /([^﴿]*)﴿([٠-٩0-9]+)﴾/g, m, prev = null;
    var all = String(text || '').replace(/\n+/g, ' ');
    while ((m = re.exec(all))) {
      var words = m[1].trim().split(/\s+/), found = null;
      for (var cut = 0; cut < Math.min(words.length, 14) && !found; cut++) {
        var c = map[norm(words.slice(cut).join(' '))];
        if (c) {
          if (prev) { var ex = c.filter(function (x) { return (x[0] === prev[0] && x[1] === prev[1] + 1) || (x[0] === prev[0] + 1 && x[1] === 1); }); found = ex[0] || c[0]; }
          else { var n = digits(m[2]); found = c.filter(function (x) { return x[1] === n; })[0] || c[0]; }
        }
      }
      if (!found) { prev = null; continue; }
      out.push(found); prev = found;
    }
    return out.slice(0, 80);
  }

  var RECS = { m: ['Abdul_Basit_Murattal_192kbps', 'مرتّل'], j: ['Abdul_Basit_Mujawwad_128kbps', 'مجوّد'] };
  function rec() { var k = store.get('reciter', 'm'); return RECS[k] ? k : 'm'; }
  function ayUrl(x, fb) { return 'https://everyayah.com/data/' + (fb ? 'Abdul_Basit_Murattal_64kbps' : RECS[rec()][0]) + '/' + pad(x[0], 3) + pad(x[1], 3) + '.mp3'; }
  function hl(x) {
    if (window.__mushafHL) { try { window.__mushafHL(x); } catch (e) {} return; }
    try {
      if (!(window.CSS && CSS.highlights && window.Highlight)) return;
      CSS.highlights.delete('ayahplay'); if (!x) return;
      var t = Q.surahs[x[0] - 1].ayat[x[1] - 1], root = document.querySelector('#appview .appbody') || document.body;
      var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) { var i = n.nodeValue.indexOf(t); if (i >= 0) { var r = new Range(); r.setStart(n, i); r.setEnd(n, i + t.length); CSS.highlights.set('ayahplay', new Highlight(r)); var el = n.parentElement; if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; } }
    } catch (e) {}
  }
  function addToggle() {
    var st = document.getElementById('speakstat'); if (!st || document.getElementById('recbtn')) return;
    var b = document.createElement('button'); b.type = 'button'; b.id = 'recbtn'; b.className = 'btn';
    b.style.cssText = 'display:block;margin:4px auto 0;font-size:13px;padding:4px 12px';
    var lab = function () { b.textContent = 'التلاوة: الشيخ عبد الباسط عبد الصمد (' + RECS[rec()][1] + ') · غيّر'; };
    lab(); b.onclick = function () { store.set('reciter', rec() === 'm' ? 'j' : 'm'); lab(); if (mode === 'quran') { var i = idx; queue.forEach(function (q) { q.fb = false; }); playQueue(); } };
    st.parentNode.insertBefore(b, st.nextSibling);
  }
  function stopAll() {
    try { hl(null); } catch (e) {}
    mode = null; queue = []; idx = 0; clearTimeout(startTimer);
    try { AUD.onended = AUD.onerror = AUD.onplaying = AUD.ontimeupdate = null; AUD.pause(); } catch (e) {}
    setBtn('اسمع', false);
  }
  function unlock() {
    if (unlocked) return; unlocked = true;
    try { AUD.src = SILENT; var p = AUD.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
  }
  var STEPS = 'مفيش صوت عربي على الجهاز ومفيش نت يشغّل بديل. آيفون: الإعدادات › تسهيلات الاستخدام › المحتوى المنطوق › الأصوات › العربية. أندرويد: الإعدادات › النظام › اللغات والإدخال › تحويل النص إلى كلام › ثبّت بيانات الصوت العربي.';
  function fail(msg) { stopAll(); setBtn('مفيش صوت عربي على الجهاز', false); status(msg || STEPS); }

  function playQueue(label) {
    if (idx >= queue.length) { stopAll(); status(''); return; }
    var it = queue[idx]; if (it.x) { it.url = ayUrl(it.x, it.fb); hl(it.x); }
    AUD.onplaying = function () { gotPlaying = true; clearTimeout(startTimer); status(it.msg); };
    AUD.onended = function () { idx++; playQueue(label); };
    AUD.onerror = function () { clearTimeout(startTimer); if (mode === 'quran' && it.x && !it.fb) { it.fb = true; playQueue(); return; } if (mode === 'quran') { stopAll(); status('التلاوة محتاجة نت. اتأكد من الاتصال وجرّب تاني.'); } else fail(); };
    AUD.src = it.url; setBtn('وقّف', true); status('بجهّز الصوت...');
    gotPlaying = false; clearTimeout(startTimer);
    startTimer = setTimeout(function () { if (!gotPlaying && mode) { if (mode === 'quran') { stopAll(); status('التلاوة مش راضية تبدأ. اتأكد من النت ومن مفتاح الصامت وجرّب تاني.'); } else fail(); } }, 9000);
    var p; try { p = AUD.play(); } catch (e) { p = null; }
    if (p && p.catch) p.catch(function () { if (mode === 'quran') { stopAll(); status('الجهاز منع الصوت. دوس على «اسمع» بإصبعك وجرّب تاني.'); } else fail(); });
  }
  function playAyahs(list) {
    mode = 'quran'; idx = 0;
    queue = list.map(function (x) { return { x: x, msg: 'بيقرا بصوت الشيخ عبد الباسط: سورة ' + Q.surahs[x[0] - 1].name + '، آية ' + ar(x[1]) }; });
    playQueue();
  }
  function playGoogle(text) {
    var ch = (typeof speakChunks === 'function') ? speakChunks(text) : [];
    if (!ch.length) { status('مفيش كلام أقراه في الصفحة دي.'); return; }
    mode = 'tts'; idx = 0;
    queue = ch.map(function (c, i) { return { url: 'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ar&q=' + encodeURIComponent(c), msg: 'بيقرا (صوت إنترنت): ' + ar(i + 1) + ' من ' + ar(ch.length) }; });
    playQueue();
  }
  function arabicVoice() {
    try { return (speechSynthesis.getVoices() || []).some(function (v) { return /^ar/i.test(v.lang || ''); }); } catch (e) { return false; }
  }

  window.__addRecToggle = addToggle;
  var TRACKS = { 'أذكار الصباح': 'https://archive.org/download/AZKAR_MICHARY/sabah_for_mobile_64kb.mp3', 'أذكار المساء': 'https://archive.org/download/AZKAR_MICHARY/masaa_for_mobile_64kb.mp3' };
  function mmss(t) { t = Math.floor(t || 0); return ar(Math.floor(t / 60)) + ':' + ar(String(t % 60).padStart(2, '0')); }
  function playTrack(url) {
    mode = 'track'; setBtn('وقّف', true); status('بيحمّل تسجيل الأذكار بصوت مشاري العفاسي... (ملف كبير، استنى شوية)');
    AUD.onplaying = function () { gotPlaying = true; clearTimeout(startTimer); };
    AUD.ontimeupdate = function () { if (mode === 'track' && AUD.duration) status('بيقرا بصوت مشاري العفاسي: ' + mmss(AUD.currentTime) + ' من ' + mmss(AUD.duration)); };
    AUD.onended = function () { stopAll(); status(''); };
    AUD.onerror = function () { clearTimeout(startTimer); stopAll(); status('التسجيل محتاج نت وماحملش. اتأكد من الاتصال وجرّب تاني.'); };
    AUD.src = url; gotPlaying = false; clearTimeout(startTimer);
    startTimer = setTimeout(function () { if (!gotPlaying && mode === 'track') status('النت بطيء، التسجيل لسه بيحمّل... لو طوّل دوس وقّف وجرّب تاني.'); }, 12000);
    var p; try { p = AUD.play(); } catch (e) { p = null; }
    if (p && p.catch) p.catch(function () { stopAll(); status('الجهاز منع الصوت. دوس على «اسمع» بإصبعك وجرّب تاني.'); });
  }
  window.speakStop = function () { stopAll(); try { origStop(); } catch (e) {} };
  window.speakText = function (text, btn) {
    if (mode) { window.speakStop(); return; }
    var pr = document.querySelector('#appview .subtabs [aria-pressed=true]'), ptitle = pr ? pr.textContent.trim() : '';
    if (TRACKS[ptitle]) { unlock(); playTrack(TRACKS[ptitle]); return; }
    var ay = (window.__mushafAyahs && window.__mushafAyahs()) || parseAyahs(text); addToggle();
    unlock();
    if (ay.length) { playAyahs(ay); return; }
    var hasSS = ('speechSynthesis' in window) && window.SpeechSynthesisUtterance;
    var go = function () {
      if (mode === 'wait') mode = null;
      if (hasSS && arabicVoice()) { origSpeakText(text, btn); return; }
      playGoogle(text);
    };
    if (hasSS && !(speechSynthesis.getVoices() || []).length) {
      // الأصوات لسه مابتحملتش: استنى لحد ١٫٢ ثانية
      var done = false, fin = function () { if (done) return; done = true; go(); };
      speechSynthesis.addEventListener('voiceschanged', fin, { once: true });
      setTimeout(fin, 1200);
      setBtn('وقّف', true); status('بجهّز الصوت...'); mode = 'wait';
    } else go();
  };
})();

(function () {
  var st = document.createElement('style'); st.textContent = '::highlight(ayahplay){background:rgba(80,200,140,.30);color:inherit}'; document.head.appendChild(st);
  var o = window.openApp;
  if (typeof o === 'function') window.openApp = function (k) { var r = o.apply(this, arguments); if (k === 'quran' || k === 'faith') setTimeout(function () { window.__addRecToggle && window.__addRecToggle(); }, 0); return r; };
})();
