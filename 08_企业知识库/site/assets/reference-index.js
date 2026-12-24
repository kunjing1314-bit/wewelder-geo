// WEWELDER six-column reference table: local filtering and pagination only.
(function () {
  "use strict";
  var form = document.getElementById("reference-filters");
  var tbody = document.getElementById("reference-tbody");
  if (!form || !tbody) return;
  var PAGE_SIZE = 25;
  var allRows = Array.prototype.slice.call(tbody.querySelectorAll("tr[data-reference-row]"));
  var entries = allRows.map(function (row) {
    var cells = row.cells ? Array.prototype.slice.call(row.cells) : [];
    var text = cells.map(function (cell) { return cell.textContent || ""; }).join(" ");
    return {
      row: row,
      reference: cells[0] ? (cells[0].textContent || "").trim() : "",
      haystack: clean(text),
      compact: compact(text),
      legacy: "",
      brand: cells[1] && cells[1].querySelector("strong") ? cells[1].querySelector("strong").textContent.trim() : "",
      process: row.getAttribute("data-process") || "",
      gin: cells[3] && cells[3].textContent.trim() ? "assigned" : "blank"
    };
  });
  var search = document.getElementById("reference-search-input");
  var brand = document.getElementById("reference-brand-filter");
  var process = document.getElementById("reference-process-filter");
  var gin = document.getElementById("reference-gin-filter");
  var clear = document.getElementById("reference-clear");
  var status = document.getElementById("reference-status");
  var empty = document.getElementById("reference-empty");
  var tableWrap = tbody.closest ? tbody.closest(".table-wrap") : document.querySelector(".reference-table-wrap");
  var pager = document.getElementById("reference-pager");
  var prev = document.getElementById("reference-prev");
  var next = document.getElementById("reference-next");
  var pageInfo = document.getElementById("reference-page-info");
  var cardPanel = document.querySelector(".reference-product-links");
  var cardElements = cardPanel ? Array.prototype.slice.call(cardPanel.querySelectorAll("[data-product-card]")) : [];
  var cardEntries = cardElements.map(function (card) {
    var text = card.getAttribute("data-search") || card.textContent || "";
    return { card: card, haystack: clean(text), compact: compact(card.getAttribute("data-compact") || text) };
  });
  var currentPage = 1;
  var filtered = entries.slice();
  var lastVisible = [];
  var visibleProductCards = 0;

  function clean(value) {
    var text = String(value || "");
    if (text.normalize) text = text.normalize("NFKC");
    return text.toLocaleLowerCase().replace(/\s+/g, " ").trim();
  }
  function compact(value) {
    return String(value || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  }
  function setSelect(select, value) {
    if (!select) return;
    var match = Array.prototype.some.call(select.options, function (option) { return option.value === value; });
    select.value = match ? value : "";
  }
  function readUrl() {
    var params = new URLSearchParams(window.location.search);
    search.value = params.get("q") || "";
    setSelect(brand, params.get("brand") || "");
    setSelect(process, params.get("process") || "");
    setSelect(gin, params.get("gin") || "");
    var requestedPage = parseInt(params.get("page") || "1", 10);
    currentPage = requestedPage > 0 ? requestedPage : 1;
  }
  function writeUrl() {
    if (!window.history || !window.history.replaceState) return;
    try {
      var url = new URL(window.location.href);
      var values = { q: search.value.trim(), brand: brand.value, process: process.value, gin: gin.value };
      Object.keys(values).forEach(function (key) {
        if (values[key]) url.searchParams.set(key, values[key]);
        else url.searchParams.delete(key);
      });
      if (currentPage > 1) url.searchParams.set("page", String(currentPage));
      else url.searchParams.delete("page");
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    } catch (error) {
      // Filtering must still work if a browser restricts history updates.
    }
  }
  function applyFilters() {
    var query = clean(search.value);
    var terms = query.split(" ").filter(Boolean);
    var selectedBrand = brand.value;
    var selectedProcess = process.value;
    var selectedGin = gin.value;
    filtered = entries.filter(function (entry) {
      if (selectedBrand && entry.brand !== selectedBrand) return false;
      if (selectedProcess && entry.process !== selectedProcess) return false;
      if (selectedGin && entry.gin !== selectedGin) return false;
      return terms.every(function (term) {
        var short = compact(term);
        var hay = entry.legacy ? entry.haystack + " " + entry.legacy : entry.haystack;
        var comp = entry.legacyCompact ? entry.compact + " " + entry.legacyCompact : entry.compact;
        return hay.indexOf(term) !== -1 || (short && comp.indexOf(short) !== -1);
      });
    });
    visibleProductCards = 0;
    cardEntries.forEach(function (entry) {
      var match = terms.every(function (term) {
        var short = compact(term);
        return entry.haystack.indexOf(term) !== -1 || (short && entry.compact.indexOf(short) !== -1);
      });
      entry.card.hidden = !match;
      if (match) visibleProductCards += 1;
    });
    if (cardPanel) cardPanel.hidden = cardEntries.length > 0 && visibleProductCards === 0;
  }
  function render() {
    var total = filtered.length;
    var pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (currentPage > pages) currentPage = pages;
    if (currentPage < 1) currentPage = 1;
    var start = (currentPage - 1) * PAGE_SIZE;
    var end = Math.min(start + PAGE_SIZE, total);
    var visible = new Set(filtered.slice(start, end).map(function (entry) { return entry.row; }));
    entries.forEach(function (entry) { entry.row.hidden = !visible.has(entry.row); });
    lastVisible = filtered.slice(start, end);
    var hasFilter = clean(search.value) !== "" || brand.value !== "" || process.value !== "" || gin.value !== "";
    if (total) {
      status.textContent = "Showing " + (start + 1).toLocaleString("en-US") + "–" + end.toLocaleString("en-US") + " of " + total.toLocaleString("en-US") + (hasFilter ? " matching" : "") + (total === 1 ? " reference row." : " reference rows.");
    } else {
      status.textContent = visibleProductCards > 0
        ? "0 matching reference rows; " + visibleProductCards + (visibleProductCards === 1 ? " product page matches" : " product pages match") + " in the product panel above."
        : "No reference rows match the current filters.";
    }
    status.setAttribute("data-result-count", String(total));
    empty.hidden = total !== 0 || visibleProductCards > 0;
    if (tableWrap) tableWrap.hidden = total === 0;
    pager.hidden = total <= PAGE_SIZE;
    prev.disabled = currentPage <= 1;
    next.disabled = currentPage >= pages || total === 0;
    pageInfo.textContent = "Page " + currentPage + " of " + pages;
    clear.hidden = !hasFilter;
  }
  function update(resetPage) {
    if (resetPage) currentPage = 1;
    applyFilters();
    render();
    writeUrl();
  }
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    update(false);
  });
  search.addEventListener("input", function () { update(true); });
  search.addEventListener("search", function () { update(true); });
  brand.addEventListener("change", function () { update(true); });
  process.addEventListener("change", function () { update(true); });
  gin.addEventListener("change", function () { update(true); });
  clear.addEventListener("click", function () {
    search.value = "";
    brand.value = "";
    process.value = "";
    gin.value = "";
    update(true);
    search.focus();
  });
  prev.addEventListener("click", function () {
    if (currentPage > 1) {
      currentPage -= 1;
      render();
      writeUrl();
      form.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
  next.addEventListener("click", function () {
    if (currentPage * PAGE_SIZE < filtered.length) {
      currentPage += 1;
      render();
      writeUrl();
      form.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
  window.addEventListener("popstate", function () {
    readUrl();
    applyFilters();
    render();
  });
  readUrl();
  applyFilters();
  render();
  // Legacy WCH-MIG-... codes are an optional search alias only (never displayed as
  // GINs). Load them asynchronously so static HTML stays free of duplicate text.
  if (window.fetch) {
    window.fetch("data/wch-cross-reference.json", { credentials: "same-origin" }).then(function (res) {
      return res && res.ok ? res.json() : null;
    }).then(function (data) {
      if (!data || !Array.isArray(data.mappings)) return;
      var byBrandRef = Object.create(null);
      data.mappings.forEach(function (m) {
        if (!m.legacy_wch_reference || !Array.isArray(m.original_part_numbers)) return;
        m.original_part_numbers.forEach(function (ref) {
          var key = String(m.reference_brand) + "|" + String(ref);
          byBrandRef[key] = m.legacy_wch_reference;
        });
      });
      entries.forEach(function (entry) {
        var legacy = byBrandRef[entry.brand + "|" + entry.reference];
        if (legacy) {
          entry.legacy = clean(legacy);
          entry.legacyCompact = compact(legacy);
        }
      });
      applyFilters();
      render();
    }).catch(function () {
      // Core search over visible table cells works without this optional alias map.
    });
  }
  window.WEWELDER_REFERENCE_INDEX = {
    totalRows: allRows.length,
    visibleRows: function () { return lastVisible.slice(); },
    visibleProductCards: function () { return visibleProductCards; },
    pageSize: PAGE_SIZE
  };
})();
