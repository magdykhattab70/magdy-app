// تنبيه الخصوصية — سطر واضح في العيادة وفي النسخة الاحتياطية (v77). مابيلمسش أي بيانات موجودة.
(function () {
  var CLINIC = 'المكان ده تجريبي لتنظيم العيادة. متكتبش فيه بيانات مرضى حقيقيين (أسماء أو تليفونات أو ملاحظات كشف)، لأن البيانات بتتخزن على الجهاز من غير تشفير وبتدخل جوه نص النسخة الاحتياطية.';
  var BACKUP = 'النسخة الاحتياطية بتاخد كل حاجة في التطبيق، بما فيها سجلات العيادة، كنص عادي من غير تشفير. متحطهاش في مكان عام أو مشترك.';
  var clinicEl = null, backupEl = null;

  function make(text) {
    var d = document.createElement('div');
    d.className = 'pv-note';
    d.setAttribute('role', 'note');
    d.textContent = text;
    return d;
  }

  function fill(id, text, tag) {
    var list = document.querySelectorAll('#' + id);
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (el.querySelector('.pv-note')) continue;
      var n = make(text);
      el.insertBefore(n, el.firstChild);
      if (tag === 'clinic') clinicEl = n; else backupEl = n;
    }
  }
  function ensure() {
    try { fill('clinic', CLINIC, 'clinic'); } catch (e) {}
    try { fill('backup', BACKUP, 'backup'); } catch (e) {}
  }

  var pending = false;
  function schedule() {
    if (pending) return;
    pending = true;
    setTimeout(function () { pending = false; ensure(); }, 250);
  }

  function watch() {
    ensure();
    try {
      new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch);
  else watch();
  window.addEventListener('load', ensure);
  setTimeout(ensure, 800);
  setTimeout(ensure, 2000);
})();
