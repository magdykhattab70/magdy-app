// v168: دالة واحدة لحساب مواعيد التطعيم — بتستخدمها الرئيسية وملف البنت وجدول التطعيمات.
// المواعيد كلها من الجدول الرسمي (شهور من تاريخ الميلاد)، والمكمّلات (فيتامين أ وغيره) مش تطعيمات ومش بتدخل في التذكير.
(function () {
  'use strict';
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function parseISO(s) {
    var p = String(s || '').split('-');
    if (p.length !== 3) return null;
    var d = new Date(+p[0], (+p[1]) - 1, +p[2]);
    return isNaN(d.getTime()) ? null : d;
  }
  function mid(d) { var x = new Date(d.getTime()); x.setHours(0, 0, 0, 0); return x; }
  // نزوّد شهور مع تثبيت آخر يوم في الشهر (٣١ يناير + شهر = آخر فبراير، مش ٣ مارس)
  function addMonths(d, m) {
    var y = d.getFullYear(), mo = d.getMonth() + (+m || 0), day = d.getDate();
    var last = new Date(y, mo + 1, 0).getDate();
    return new Date(y, mo, Math.min(day, last));
  }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function daysBetween(a, b) { return Math.round((mid(b) - mid(a)) / 86400000); }

  function table() {
    var VT = (typeof window !== 'undefined') ? window.__VACC : null;
    if (!VT || !Array.isArray(VT.main)) return [];
    return VT.main.filter(function (r) { return r && r[0] && r[2] != null; });
  }

  // أول موعد لسه متسجلش، من التطعيمات بس
  function next(dobISO, given) {
    var dob = parseISO(dobISO);
    if (!dob) return null;
    given = given || {};
    var today = mid(new Date());
    var best = null;
    table().forEach(function (row) {
      if (given[row[0]]) return;
      var due = addMonths(dob, +row[2]);
      if (due < today) return;
      if (!best || due < best.due) best = { id: row[0], name: row[1], months: +row[2], due: due, iso: iso(due) };
    });
    return best;
  }

  // أقرب موعد داخل عدد أيام محددة (افتراضي ٧)
  function soon(dobISO, given, win) {
    var n = next(dobISO, given);
    if (!n) return null;
    var d = daysBetween(new Date(), n.due);
    if (d < 0 || d > (win == null ? 7 : win)) return null;
    n.days = d;
    return n;
  }

  window.__VACCALC = { addMonths: addMonths, dueOf: function (dobISO, months) { var d = parseISO(dobISO); return d ? addMonths(d, months) : null; }, iso: iso, daysBetween: daysBetween, next: next, soon: soon, WINDOW: 7 };
})();
