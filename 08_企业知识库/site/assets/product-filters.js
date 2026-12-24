// Brand and process filter for the Products page. Loaded as an external file so the strict CSP needs no unsafe-inline.
(() => {
  const form = document.getElementById("product-filters");
  const search = document.getElementById("product-search");
  const process = document.getElementById("product-process");
  const status = document.getElementById("product-search-status");
  const noResults = document.getElementById("product-no-results");
  const cards = Array.from(document.querySelectorAll("[data-brand-card]"));
  const groups = Array.from(document.querySelectorAll("[data-brand-group]"));
  if (!form || !search || !process || !status || !noResults) return;

  form.addEventListener("submit", (event) => event.preventDefault());
  const filterBrands = () => {
    const query = search.value.trim().toLocaleLowerCase("en-US").normalize("NFKC");
    const terms = query.split(/\s+/).filter(Boolean);
    const selectedProcess = process.value;
    let visible = 0;

    for (const card of cards) {
      const searchText = card.getAttribute("data-search") || "";
      const processes = (card.getAttribute("data-processes") || "").split(" ");
      const matches = terms.every((term) => searchText.includes(term)) && (!selectedProcess || processes.includes(selectedProcess));
      card.hidden = !matches;
      if (matches) visible += 1;
    }
    for (const group of groups) {
      group.hidden = !Array.from(group.querySelectorAll("[data-brand-card]")).some((card) => !card.hidden);
    }
    status.textContent = query || selectedProcess ? "Showing " + visible + " of " + cards.length + " brands." : "Showing all " + cards.length + " brands.";
    noResults.hidden = visible !== 0;
  };

  search.addEventListener("input", filterBrands);
  process.addEventListener("change", filterBrands);
  filterBrands();
})();
