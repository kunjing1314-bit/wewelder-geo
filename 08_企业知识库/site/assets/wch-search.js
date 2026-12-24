// WEWELDER WCH cross-reference search. No data leaves the browser.
(function () {
  "use strict";

  var form = document.getElementById("wch-filters");
  var input = document.getElementById("wch-search-input");
  var process = document.getElementById("wch-process-filter");
  var brand = document.getElementById("wch-brand-filter");
  var status = document.getElementById("wch-results-status");
  var body = document.getElementById("wch-results-body");
  var previous = document.getElementById("wch-prev");
  var next = document.getElementById("wch-next");
  var pageStatus = document.getElementById("wch-page-status");
  if (!form || !input || !process || !brand || !status || !body || !previous || !next || !pageStatus) return;

  var PAGE_SIZE = 25;
  var mappings = [];
  var filtered = [];
  var page = 1;
  var loadPromise = null;
  var debounce = null;

  function text(value) {
    return String(value == null ? "" : value);
  }

  function normalise(value) {
    return text(value).normalize("NFKC").toLocaleLowerCase("en-US").trim();
  }

  function compact(value) {
    return normalise(value).replace(/[^a-z0-9]/g, "");
  }

  function cell(row, value, className) {
    var td = document.createElement("td");
    if (className) td.className = className;
    td.textContent = text(value);
    row.appendChild(td);
    return td;
  }

  function addCodeLine(parent, value) {
    var code = document.createElement("code");
    code.textContent = text(value);
    parent.appendChild(code);
    parent.appendChild(document.createElement("br"));
  }

  function sourceInfo(record) {
    var records = Array.isArray(record.source_records) ? record.source_records : [];
    var fragment = document.createDocumentFragment();
    var label = document.createElement("span");
    label.className = "verification-label";
    label.textContent = "Engineering verification required";
    fragment.appendChild(label);
    if (records.length) {
      var first = records[0] || {};
      var raw = Array.isArray(first.raw_record) ? first.raw_record : [];
      var documentId = text(raw[6]).trim();
      var sourceText = documentId || first.source_type || "Source record";
      var line = document.createElement("small");
      line.className = "source-line";
      if (documentId) {
        var anchor = document.createElement("a");
        anchor.href = "catalog.html?brand=" + encodeURIComponent(record.reference_brand) + "#document-" + encodeURIComponent(documentId);
        anchor.textContent = text(sourceText) + " · catalog";
        line.appendChild(anchor);
      } else {
        var source = document.createElement("span");
        source.textContent = text(sourceText) + " · source extract (no catalog document ID)";
        line.appendChild(source);
      }
      line.appendChild(document.createTextNode(records.length > 1 ? " · +" + (records.length - 1) + " more source records" : ""));
      fragment.appendChild(line);
    }
    return fragment;
  }

  function renderRows() {
    body.replaceChildren();
    var start = (page - 1) * PAGE_SIZE;
    var visible = filtered.slice(start, start + PAGE_SIZE);
    if (!visible.length) {
      var emptyRow = document.createElement("tr");
      var empty = cell(emptyRow, "No WCH references match. Try a shorter number or clear a filter; the CSV and JSON downloads remain available above.");
      empty.colSpan = 5;
      body.appendChild(emptyRow);
      return;
    }
    visible.forEach(function (record) {
      var row = document.createElement("tr");
      var wch = cell(row, "", "wch-code");
      addCodeLine(wch, record.wch_reference);
      if (wch.lastChild) wch.removeChild(wch.lastChild);
      cell(row, record.reference_brand);
      var originals = cell(row, "");
      var sourceReferences = Array.isArray(record.source_references) ? record.source_references :
        (Array.isArray(record.original_part_numbers) ? record.original_part_numbers : []).map(function (value) {
          return { value: value, part_number_basis: record.part_number_basis || "source_part_number", catalog_sku_only: false };
        });
      sourceReferences.forEach(function (reference) {
        addCodeLine(originals, reference.value);
        if (reference.catalog_sku_only) {
          var warning = document.createElement("small");
          warning.className = "source-line";
          warning.textContent = "Catalog SKU — not a verified ESAB OEM part number";
          originals.appendChild(warning);
        }
      });
      if (originals.lastChild && originals.lastChild.tagName === "BR") originals.removeChild(originals.lastChild);
      var basis = document.createElement("small");
      basis.className = "source-line";
      basis.textContent = "Number basis: " + text(record.part_number_basis || "source_part_number");
      originals.appendChild(basis);
      cell(row, record.process);
      var names = Array.isArray(record.product_names) ? record.product_names : [];
      var product = cell(row, names[0] || "Reference record");
      var chineseNames = (Array.isArray(record.source_records) ? record.source_records : []).map(function (source) {
        var raw = source && Array.isArray(source.raw_record) ? source.raw_record : [];
        return text(raw[9]).trim();
      }).filter(function (name, index, values) { return name && values.indexOf(name) === index; });
      if (chineseNames.length) {
        var chinese = document.createElement("small");
        chinese.className = "source-line";
        chinese.lang = "zh-CN";
        chinese.textContent = chineseNames.slice(0, 3).join(" / ");
        product.appendChild(chinese);
      }
      if (names.length > 1) {
        var aliases = document.createElement("small");
        aliases.className = "source-line";
        aliases.textContent = "+" + (names.length - 1) + " additional source description" + (names.length === 2 ? "" : "s");
        product.appendChild(aliases);
      }
      product.appendChild(sourceInfo(record));
      body.appendChild(row);
    });
  }

  function syncUrl() {
    if (!window.history || !window.history.replaceState) return;
    var url = new URL(window.location.href);
    if (input.value.trim()) url.searchParams.set("q", input.value.trim()); else url.searchParams.delete("q");
    if (process.value) url.searchParams.set("process", process.value); else url.searchParams.delete("process");
    if (brand.value) url.searchParams.set("brand", brand.value); else url.searchParams.delete("brand");
    if (page > 1) url.searchParams.set("page", String(page)); else url.searchParams.delete("page");
    window.history.replaceState(null, "", url.pathname + (url.search ? url.search : "") + url.hash);
  }

  function render() {
    var totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (page > totalPages) page = totalPages;
    if (page < 1) page = 1;
    status.textContent = filtered.length + " WCH reference" + (filtered.length === 1 ? "" : "s") + " found. Showing " +
      (filtered.length ? ((page - 1) * PAGE_SIZE + 1) + "–" + Math.min(page * PAGE_SIZE, filtered.length) : "0") +
      " of " + filtered.length + ". Compatibility requires engineering verification.";
    pageStatus.textContent = "Page " + page + " of " + totalPages;
    previous.disabled = page <= 1;
    next.disabled = page >= totalPages || !filtered.length;
    renderRows();
    syncUrl();
  }

  function prepare(record) {
    var sourceValues = (Array.isArray(record.source_records) ? record.source_records : []).reduce(function (values, source) {
      var raw = source && Array.isArray(source.raw_record) ? source.raw_record : [];
      return values.concat(raw.reduce(function flatten(items, value) {
        return items.concat(Array.isArray(value) ? value.reduce(flatten, []) : text(value));
      }, []));
    }, []);
    record.__search = normalise([
      record.wch_reference,
      record.reference_brand,
      record.process,
      (record.original_part_numbers || []).join(" "),
      record.part_number_basis,
      JSON.stringify(record.source_references || []),
      (record.product_names || []).join(" "),
      sourceValues.join(" ")
    ].join(" "));
    record.__compact = compact(record.__search);
    return record;
  }

  function applyFilters(resetPage) {
    // A process/brand change or submitted search is an explicit query update.
    // Cancel any stale debounce so it cannot reset the results to page 1 after
    // the user has started paging through the newly filtered matches.
    if (resetPage !== false) {
      window.clearTimeout(debounce);
      page = 1;
    }
    var query = normalise(input.value);
    var terms = query.split(/\s+/).filter(Boolean);
    filtered = mappings.filter(function (record) {
      if (process.value && record.process !== process.value) return false;
      if (brand.value && record.reference_brand !== brand.value) return false;
      return terms.every(function (term) {
        return record.__search.indexOf(term) !== -1 || (compact(term).length >= 2 && record.__compact.indexOf(compact(term)) !== -1);
      });
    });
    render();
  }

  function scheduleFilters() {
    window.clearTimeout(debounce);
    debounce = window.setTimeout(function () { applyFilters(true); }, 120);
  }

  function load() {
    if (loadPromise) return loadPromise;
    if (window.location.protocol === "file:") {
      status.textContent = "Open the hosted site to search interactively, or use the CSV and JSON downloads above.";
      return Promise.resolve(false);
    }
    status.textContent = "Loading the WCH index…";
    loadPromise = window.fetch("/data/wch-cross-reference.json", { credentials: "same-origin" })
      .then(function (response) {
        if (!response.ok) throw new Error("WCH index returned HTTP " + response.status);
        return response.json();
      })
      .then(function (payload) {
        if (!payload || !Array.isArray(payload.mappings)) throw new Error("WCH index has an invalid mappings array");
        mappings = payload.mappings.map(prepare);
        applyFilters(false);
        return true;
      })
      .catch(function (error) {
        status.textContent = "The interactive index could not be loaded (" + error.message + "). Use the CSV or JSON download above.";
        loadPromise = null;
        return false;
      });
    return loadPromise;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    load().then(function (ok) { if (ok) applyFilters(true); });
  });
  input.addEventListener("input", function () { load().then(function (ok) { if (ok) scheduleFilters(); }); });
  [process, brand].forEach(function (control) {
    control.addEventListener("change", function () { load().then(function (ok) { if (ok) applyFilters(true); }); });
  });
  previous.addEventListener("click", function () { page -= 1; render(); });
  next.addEventListener("click", function () { page += 1; render(); });

  var params = new URLSearchParams(window.location.search);
  input.value = params.get("q") || "";
  if (["MIG", "TIG"].indexOf(params.get("process")) !== -1) process.value = params.get("process");
  var requestedBrand = params.get("brand") || "";
  if (requestedBrand && Array.prototype.some.call(brand.options, function (option) { return option.value === requestedBrand; })) brand.value = requestedBrand;
  page = Math.max(1, Number.parseInt(params.get("page") || "1", 10) || 1);
  if (input.value || process.value || brand.value || page > 1) load();
})();
