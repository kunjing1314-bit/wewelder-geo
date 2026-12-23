// WEWELDER static site — small progressive enhancements only.
(function () {
  // Mobile menu
  var btn = document.querySelector(".menu-btn");
  var nav = document.getElementById("nav");
  if (btn && nav) {
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // RFQ form: use a configured Formspree endpoint when present; otherwise open a pre-filled email.
  var form = document.querySelector("form.rfq");
  if (form) {
    form.addEventListener("submit", function (e) {
      var action = form.getAttribute("action") || "";
      if (action.indexOf("formspree.io") !== -1) return;
      e.preventDefault();
      var d = new FormData(form);
      var lines = [];
      d.forEach(function (v, k) { if (k !== "_gotcha") lines.push(k + ": " + v); });
      var subject = "RFQ from website - " + (d.get("company") || d.get("name") || "unknown");
      var body = lines.join("\n");
      window.location.href =
        "mailto:sales@weiching-tech.com?subject=" +
        encodeURIComponent(subject) +
        "&body=" +
        encodeURIComponent(body);
    });
  }

  // Mark external links safely (no opener leak)
  document.querySelectorAll('a[href^="http"]').forEach(function (a) {
    if (a.host !== window.location.host) a.setAttribute("rel", "noopener");
  });
})();
