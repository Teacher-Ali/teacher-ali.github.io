/* يحمّل الأسئلة المنشورة من صفحة التحكم (content.json) إن وُجدت وصلحت، وإلا يبقى بنك الأسئلة الأصلي */
(function () {
  "use strict";

  function clean(list) {
    if (!Array.isArray(list) || !list.length) return null;
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (!c || typeof c.id === "undefined" || !c.title) return null;
      if (!Array.isArray(c.questions) || !c.questions.length) return null;
      var qs = [];
      for (var j = 0; j < c.questions.length; j++) {
        var q = c.questions[j];
        if (!q || (q.type !== "tf" && q.type !== "mcq")) return null;
        if (typeof q.q !== "string" || !q.q.trim()) return null;
        if (typeof q.answer === "undefined" || q.answer === null) return null;
        if (q.type === "mcq" && (!Array.isArray(q.options) || q.options.length < 2)) return null;
        qs.push(q);
      }
      out.push({
        id: c.id,
        label: c.label || ("الفصل " + c.id),
        title: c.title,
        short: c.short || c.title,
        accent: c.accent || "#8b1635",
        icon: c.icon || "book",
        questions: qs
      });
    }
    return out;
  }

  window.TALI_cleanChapters = clean;

  window.CONTENT_READY = fetch("content.json?t=" + Date.now(), { cache: "no-store" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (data) {
      if (!data || !data.chapters) return false;
      var list = clean(data.chapters);
      if (!list || typeof CHAPTERS === "undefined") return false;
      CHAPTERS.length = 0;
      for (var i = 0; i < list.length; i++) CHAPTERS.push(list[i]);
      return true;
    })
    .catch(function () { return false; });
})();
