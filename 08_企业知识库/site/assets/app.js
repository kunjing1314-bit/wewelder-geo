// WEWELDER static site — small progressive enhancements only.
(function () {
  "use strict";

  function toArray(list) {
    return Array.prototype.slice.call(list || []);
  }

  function closest(element, selector) {
    if (!element) return null;
    if (element.closest) return element.closest(selector);
    var node = element.parentElement;
    while (node) {
      if (node.matches && node.matches(selector)) return node;
      node = node.parentElement;
    }
    return null;
  }

  // Mobile menu
  var btn = document.querySelector(".menu-btn");
  var nav = document.getElementById("nav");
  if (btn && nav) {
    var setMenuOpen = function (open) {
      nav.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    };
    if (!btn.hasAttribute("aria-controls")) btn.setAttribute("aria-controls", "nav");
    btn.addEventListener("click", function () {
      setMenuOpen(!nav.classList.contains("open"));
    });
    nav.addEventListener("click", function (event) {
      if (closest(event.target, "a")) setMenuOpen(false);
    });
    document.addEventListener("click", function (event) {
      if (nav.classList.contains("open") && !nav.contains(event.target) && !btn.contains(event.target)) {
        setMenuOpen(false);
      }
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("open")) {
        setMenuOpen(false);
        btn.focus();
      }
    });
  }

  // RFQ form: use a configured Formspree endpoint when present; otherwise open a pre-filled email.
  // Search/filter forms share the RFQ layout class, but must never open an email.
  var form = document.querySelector('form.rfq:not([role="search"]):not(#product-filters)');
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
