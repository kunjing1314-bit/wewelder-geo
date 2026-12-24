// WEWELDER static site — small progressive enhancements only.
(function () {
  "use strict";

  function toArray(list) {
    return Array.prototype.slice.call(list || []);
  }

  function normalize(value) {
    var text = String(value == null ? "" : value);
    if (text.normalize) text = text.normalize("NFKC");
    return text.toLocaleLowerCase().replace(/\s+/g, " ").trim();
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

  // Catalog availability/source badges: semantic classes from visible text only.
  var sourceBadges = document.querySelectorAll(".tag");
  sourceBadges.forEach(function (badge) {
    var status = normalize(badge.textContent);
    var className = "";
    if (status === "available") className = "is-available";
    if (status === "web archive") className = "is-web-archive";
    if (status === "external link") className = "is-external";
    if (status === "pending") className = "is-pending";
    if (!className) return;
    badge.classList.add("source-badge", className);
    badge.setAttribute("data-source-status", status);
  });

  // Catalog search, source filtering and pagination. All controls are optional;
  // rendering uses only DOM/textContent and counts derived from actual cards.
  var catalogCards = toArray(document.querySelectorAll("[data-catalog-card]"));
  var catalogSearch = document.getElementById("catalog-search-input");
  var catalogSource = document.getElementById("catalog-source-filter");
  var catalogStatus = document.getElementById("catalog-results-status");
  var catalogPagination = document.getElementById("catalog-pagination");

  if (catalogCards.length && catalogStatus && catalogPagination) {
    var catalogNoResults = document.getElementById("catalog-no-results");
    var catalogToolbar = document.querySelector(".catalog-toolbar");
    var configuredPageSize = parseInt(catalogPagination.getAttribute("data-page-size"), 10);
    var pageSize = configuredPageSize > 0 && configuredPageSize <= 100 ? configuredPageSize : 12;
    var currentPage = 1;
    var catalogSections = [];
    var catalogParams = new URLSearchParams(window.location.search);
    var selectedBrand = normalize(catalogParams.get("brand"));
    var selectedBrandLabel = textForLabel(catalogParams.get("brand"));
    var selectedCatalogCardId = "";
    var catalogTarget = null;
    try {
      catalogTarget = window.location.hash ? document.getElementById(decodeURIComponent(window.location.hash.slice(1))) : null;
    } catch (error) {
      catalogTarget = null;
    }

    catalogStatus.setAttribute("aria-live", "polite");
    catalogStatus.setAttribute("aria-atomic", "true");
    if (!catalogStatus.hasAttribute("role")) catalogStatus.setAttribute("role", "status");

    var catalogEntries = catalogCards.map(function (card) {
      var section = closest(card, "section");
      if (section && catalogSections.indexOf(section) === -1) catalogSections.push(section);
      var badgeText = toArray(card.querySelectorAll(".tag")).map(function (badge) {
        return badge.textContent;
      }).join(" ");
      var rows = toArray(card.querySelectorAll("[data-doc-row]"));
      if (!rows.length) rows = toArray(card.querySelectorAll("tbody tr"));
      return {
        card: card,
        section: section,
        brand: normalize(card.getAttribute("data-brand")),
        rows: rows.map(function (row) {
          return {
            element: row,
            searchText: normalize(
              (card.getAttribute("data-brand") || "") + " " +
              (row.getAttribute("data-search") || "") + " " + row.textContent
            ),
            sourceText: normalize((row.getAttribute("data-status") || "") + " " + row.textContent)
          };
        }),
        searchText: normalize(
          (card.getAttribute("data-search") || "") + " " +
          (card.getAttribute("data-brand") || "") + " " + card.textContent
        ),
        sourceText: normalize((card.getAttribute("data-status") || "") + " " + badgeText)
      };
    });
    var totalDocuments = catalogEntries.reduce(function (sum, entry) {
      return sum + entry.rows.length;
    }, 0);

    function textForLabel(value) {
      return String(value == null ? "" : value).replace(/\s+/g, " ").trim();
    }

    var clearCatalog = document.querySelector("[data-catalog-clear]");
    if (!clearCatalog && (catalogSearch || catalogSource)) {
      clearCatalog = document.createElement("button");
      clearCatalog.type = "button";
      clearCatalog.className = "filter-reset";
      clearCatalog.textContent = "Clear filters";
      clearCatalog.setAttribute("data-catalog-clear", "");
      var clearActions = document.createElement("div");
      clearActions.className = "filter-actions";
      clearActions.appendChild(clearCatalog);
      var clearHost = catalogToolbar || closest(catalogSearch || catalogSource, "form");
      if (clearHost) clearHost.appendChild(clearActions);
    }

    function appendPageItem(list, content, className) {
      var item = document.createElement("li");
      if (className) content.classList.add(className);
      item.appendChild(content);
      list.appendChild(item);
      return content;
    }

    function scrollToCatalogResults() {
      var target = catalogToolbar || catalogStatus;
      if (!target || !target.scrollIntoView) return;
      var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }

    function focusPageButton() {
      var currentButton = catalogPagination.querySelector('[data-page="' + currentPage + '"]');
      if (!currentButton) return;
      try {
        currentButton.focus({ preventScroll: true });
      } catch (error) {
        currentButton.focus();
      }
    }

    function makePageButton(list, label, page, options) {
      var settings = options || {};
      var button = document.createElement("button");
      button.type = "button";
      button.className = "page-btn";
      button.textContent = label;
      button.setAttribute("data-page", String(page));
      button.setAttribute("aria-label", settings.ariaLabel || ("Page " + page));
      if (settings.current) button.setAttribute("aria-current", "page");
      button.disabled = Boolean(settings.disabled);
      button.addEventListener("click", function () {
        if (button.disabled || page === currentPage) return;
        currentPage = page;
        renderCatalog();
        scrollToCatalogResults();
        focusPageButton();
      });
      appendPageItem(list, button);
    }

    function renderPagination(totalPages, totalResults) {
      while (catalogPagination.firstChild) {
        catalogPagination.removeChild(catalogPagination.firstChild);
      }
      catalogPagination.hidden = totalResults === 0 || totalPages <= 1;
      if (catalogPagination.hidden) return;

      catalogPagination.classList.add("pagination");
      catalogPagination.setAttribute("aria-label", "Catalog pages");
      if (catalogPagination.tagName !== "NAV") catalogPagination.setAttribute("role", "navigation");

      var pageInfo = document.createElement("span");
      pageInfo.className = "page-info";
      pageInfo.textContent = "Page " + currentPage + " of " + totalPages;
      catalogPagination.appendChild(pageInfo);

      var list = document.createElement("ul");
      list.className = "pagination-list";
      catalogPagination.appendChild(list);

      makePageButton(list, "Previous", currentPage - 1, {
        ariaLabel: "Previous page",
        disabled: currentPage === 1
      });

      var pages = [1, currentPage - 1, currentPage, currentPage + 1, totalPages]
        .filter(function (page, index, values) {
          return page >= 1 && page <= totalPages && values.indexOf(page) === index;
        })
        .sort(function (a, b) { return a - b; });
      var previousPage = 0;
      pages.forEach(function (page) {
        if (previousPage && page - previousPage > 1) {
          var ellipsis = document.createElement("span");
          ellipsis.className = "pagination-ellipsis";
          ellipsis.textContent = "…";
          ellipsis.setAttribute("aria-hidden", "true");
          appendPageItem(list, ellipsis);
        }
        makePageButton(list, String(page), page, { current: page === currentPage });
        previousPage = page;
      });

      makePageButton(list, "Next", currentPage + 1, {
        ariaLabel: "Next page",
        disabled: currentPage === totalPages
      });
    }

    function renderCatalog() {
      var query = normalize(catalogSearch ? catalogSearch.value : "");
      var selectedSource = normalize(catalogSource ? catalogSource.value : "");
      var terms = query ? query.split(" ") : [];
      var matchingDocuments = 0;
      var matchingEntries = [];
      catalogEntries.forEach(function (entry) {
        var visibleRows = 0;
        // A document hash addresses one exact card. Same-named cards can exist
        // in both Full Catalogs and Reference Documents, so never widen a
        // deep-linked document back to every card carrying that brand.
        var matchesBrand = selectedCatalogCardId ? entry.card.id === selectedCatalogCardId : (!selectedBrand || entry.brand === selectedBrand);
        entry.rows.forEach(function (row) {
          var matchesRowSource = !selectedSource || row.sourceText.indexOf(selectedSource) !== -1;
          var matchesRow = matchesBrand && matchesRowSource && (!terms.length || terms.every(function (term) {
            return row.searchText.indexOf(term) !== -1;
          }));
          row.element.hidden = !matchesRow;
          if (matchesRow) visibleRows += 1;
        });
        // Fallback for future non-table cards; current catalog uses document rows.
        var matchesCard = !terms.length || terms.every(function (term) {
          return entry.searchText.indexOf(term) !== -1;
        });
        var matchesCardSource = !selectedSource || entry.sourceText.indexOf(selectedSource) !== -1;
        if (entry.rows.length ? visibleRows > 0 : matchesBrand && matchesCard && matchesCardSource) {
          matchingEntries.push(entry);
          matchingDocuments += entry.rows.length ? visibleRows : 1;
        }
      });
      var totalGroups = matchingEntries.length;
      var totalPages = Math.max(1, Math.ceil(totalGroups / pageSize));
      var targetEntryIndex = catalogTarget ? matchingEntries.findIndex(function (entry) {
        return entry.card === catalogTarget || entry.card.contains(catalogTarget);
      }) : -1;
      if (targetEntryIndex >= 0) currentPage = Math.floor(targetEntryIndex / pageSize) + 1;
      currentPage = Math.min(Math.max(currentPage, 1), totalPages);
      var start = (currentPage - 1) * pageSize;

      catalogEntries.forEach(function (entry) { entry.card.hidden = true; });
      matchingEntries.slice(start, start + pageSize).forEach(function (entry) { entry.card.hidden = false; });
      catalogSections.forEach(function (section) {
        section.hidden = !catalogEntries.some(function (entry) {
          return entry.section === section && !entry.card.hidden;
        });
      });

      catalogStatus.textContent = "Showing " + totalGroups + " of " + catalogEntries.length +
        " brand groups · " + matchingDocuments + " of " + totalDocuments + " documents." +
        (selectedBrand ? " Brand filter: " + selectedBrandLabel + "." : "") +
        (totalGroups ? "" : " Try a different search or availability filter.");
      catalogStatus.setAttribute("data-result-count", String(matchingDocuments));
      catalogStatus.setAttribute("data-result-groups", String(totalGroups));
      if (catalogNoResults) catalogNoResults.hidden = totalGroups !== 0;
      if (clearCatalog) clearCatalog.hidden = !query && !selectedSource && !selectedBrand;
      renderPagination(totalPages, totalGroups);
      if (catalogTarget && targetEntryIndex >= 0) {
        toArray(document.querySelectorAll(".is-catalog-target")).forEach(function (row) {
          row.classList.remove("is-catalog-target");
        });
        catalogTarget.classList.add("is-catalog-target");
        // revealCatalogDeepLink owns focusing and scrolling. Keeping only the
        // visual marker here avoids a queued callback reading a cleared global.
        catalogTarget = null;
      }
    }

    function filterCatalogFromFirstPage() {
      currentPage = 1;
      renderCatalog();
    }

    if (catalogSearch) {
      catalogSearch.addEventListener("input", filterCatalogFromFirstPage);
      catalogSearch.addEventListener("search", filterCatalogFromFirstPage);
    }
    if (catalogSource) catalogSource.addEventListener("change", filterCatalogFromFirstPage);

    var catalogForm = closest(catalogSearch || catalogSource, "form");
    if (!catalogForm && catalogToolbar && catalogToolbar.tagName === "FORM") catalogForm = catalogToolbar;
    if (catalogForm) {
      catalogForm.addEventListener("submit", function (event) {
        event.preventDefault();
        filterCatalogFromFirstPage();
      });
    }
    if (clearCatalog) {
      clearCatalog.addEventListener("click", function () {
        if (catalogSearch) catalogSearch.value = "";
        if (catalogSource) catalogSource.value = "";
        selectedBrand = "";
        selectedBrandLabel = "";
        selectedCatalogCardId = "";
        catalogTarget = null;
        if (window.history && window.history.replaceState) {
          var url = new URL(window.location.href);
          url.searchParams.delete("brand");
          url.hash = "";
          window.history.replaceState(null, "", url.pathname + (url.search ? url.search : ""));
        }
        filterCatalogFromFirstPage();
        if (catalogSearch) catalogSearch.focus();
        else if (catalogSource) catalogSource.focus();
      });
    }

    function revealCatalogDeepLink() {
      var parameters = new URLSearchParams(window.location.search);
      var requestedBrand = parameters.get("brand");
      selectedBrand = normalize(requestedBrand);
      selectedBrandLabel = textForLabel(requestedBrand);
      var fragment = "";
      try {
        fragment = decodeURIComponent(window.location.hash.replace(/^#/, ""));
      } catch (error) {
        fragment = "";
      }
      var target = fragment ? document.getElementById(fragment) : null;
      var targetCard = target ? closest(target, "[data-catalog-card]") : null;
      var entryIndex = targetCard ? catalogEntries.findIndex(function (entry) {
        return entry.card === targetCard;
      }) : -1;
      if (entryIndex < 0 && requestedBrand) {
        var normalizedBrand = normalize(requestedBrand).replace(/^brand-/, "");
        entryIndex = catalogEntries.findIndex(function (entry) {
          return normalize(entry.card.getAttribute("data-brand")) === normalizedBrand;
        });
      }
      if (entryIndex < 0) {
        catalogTarget = null;
        selectedCatalogCardId = "";
        currentPage = 1;
        renderCatalog();
        return;
      }
      if (catalogSearch) catalogSearch.value = "";
      if (catalogSource) catalogSource.value = "";
      var entry = catalogEntries[entryIndex];
      // The document hash is authoritative. A combined source card such as
      // Miller / Weldcraft must remain visible for either WCH brand query.
      selectedBrand = normalize(entry.card.getAttribute("data-brand"));
      selectedBrandLabel = textForLabel(entry.card.getAttribute("data-brand"));
      selectedCatalogCardId = entry.card.id;
      catalogTarget = target && entry.card.contains(target) ? target : entry.card;
      currentPage = Math.floor(entryIndex / pageSize) + 1;
      renderCatalog();
      if (!target || !entry.card.contains(target)) target = entry.card;
      if (entry.card.hidden || target.hidden) return;
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      try {
        target.focus({ preventScroll: true });
      } catch (error) {
        target.focus();
      }
      target.scrollIntoView({ block: target === entry.card ? "start" : "center" });
    }

    renderCatalog();
    revealCatalogDeepLink();
    window.addEventListener("hashchange", revealCatalogDeepLink);
    window.addEventListener("popstate", revealCatalogDeepLink);
  }
})();
