/* يعرض كروت الفصول من بنك الأسئلة نفسه الذي تعدّله صفحة التحكم */
(function () {
  "use strict";
  var grid = document.getElementById("cardsGrid");
  if (!grid || typeof CHAPTERS === "undefined" || !CHAPTERS.length) return;
  var icons = {
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v16H6.5A2.5 2.5 0 0 0 4 21.5Z"/><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H13v16h4.5A2.5 2.5 0 0 1 20 21.5Z"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6h12"/><path d="M8 12h12"/><path d="M8 18h12"/><path d="M4 6h.01"/><path d="M4 12h.01"/><path d="M4 18h.01"/></svg>',
    design: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4" width="17" height="16" rx="2"/><path d="M3.5 10h17"/><path d="M9.5 10v10"/></svg>',
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V4"/><path d="M4 20h16"/><rect x="7.5" y="12" width="3" height="5"/><rect x="13" y="8" width="3" height="9"/><rect x="18" y="10" width="3" height="7" opacity=".55"/></svg>'
  };
  var arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 6l-6 6 6 6"/></svg>';

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  var html = "";
  CHAPTERS.forEach(function (c, i) {
    var tf = c.questions.filter(function (q) { return q.type === "tf"; }).length;
    var mcq = c.questions.length - tf;
    html +=
      '<article class="card" style="--accent:' + esc(c.accent || "#8b1635") + '">' +
        '<div class="card-top">' +
          '<span class="card-num">' + esc(c.label || ("الفصل " + c.id)) + "</span>" +
          '<span class="card-icon" aria-hidden="true">' + (icons[c.icon] || icons.book) + "</span>" +
        "</div>" +
        "<h3>" + esc("كويز " + (c.label || ("الفصل " + c.id))) + "</h3>" +
        '<p class="card-sub">' + esc(c.title) + "</p>" +
        '<ul class="card-meta">' +
          "<li>" + c.questions.length + " أسئلة</li>" +
          "<li>10 دقائق</li>" +
          "<li>" + tf + " صح/خطأ · " + mcq + " اختيار</li>" +
        "</ul>" +
        '<a class="btn" href="quiz.html?ch=' + encodeURIComponent(c.id) + '">ابدأ الكويز ' + arrow + "</a>" +
      "</article>";
  });
  grid.innerHTML = html;
})();
