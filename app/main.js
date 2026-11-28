// FridayProof — the deal finder. Hash routes:
//
//   #/            the board: search, category / store / discount filters, sort
//   #/deal/<id>   one deal, with its price breakdown and verdict
//
// All deals live in data.js, so the site needs no network to work. Filters
// re-render only the grid and the count, so typing stays fast.
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from "./data.js";
import { card, dealPage, listPage, missingPage, percentOff, saved } from "./views.js";

const app = document.getElementById("app");

const state = { q: "", cat: "All", store: "All", min: "Any", sort: "pct", filtered: deals };

const MIN_PCT = { Any: 0, "25%+": 25, "40%+": 40, "50%+": 50 };

function applyFilters() {
  const q = state.q.trim().toLowerCase();
  let out = deals.filter((d) => {
    if (state.cat !== "All" && d.category !== state.cat) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (percentOff(d) < MIN_PCT[state.min]) return false;
    if (q && !`${d.title} ${d.store} ${d.category} ${d.note}`.toLowerCase().includes(q)) return false;
    return true;
  });
  if (state.sort === "pct") out = [...out].sort((a, b) => percentOff(b) - percentOff(a));
  else if (state.sort === "saved") out = [...out].sort((a, b) => saved(b) - saved(a));
  else if (state.sort === "price") out = [...out].sort((a, b) => a.price - b.price);
  else if (state.sort === "az") out = [...out].sort((a, b) => a.title.localeCompare(b.title));
  state.filtered = out;
}

function refreshGrid() {
  const grid = document.getElementById("grid");
  const count = document.getElementById("count");
  if (!grid) return;
  grid.innerHTML = state.filtered.length
    ? state.filtered.map(card).join("")
    : `<p class="empty">No deals match. Try clearing the search or a filter.</p>`;
  if (count) count.textContent = `Showing ${state.filtered.length} of ${deals.length} deals`;
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | FridayProof`;
    app.innerHTML = found ? dealPage(found, deals) : missingPage();
  } else {
    document.title = "FridayProof — Black Friday deals, checked today";
    app.innerHTML = listPage(deals, state);
    const q = document.getElementById("q");
    q.addEventListener("input", () => {
      state.q = q.value;
      applyFilters();
      refreshGrid();
    });
    document.getElementById("sort").addEventListener("change", (e) => {
      state.sort = e.target.value;
      applyFilters();
      refreshGrid();
    });
    app.querySelectorAll("[data-cat]").forEach((b) =>
      b.addEventListener("click", () => {
        state.cat = b.dataset.cat;
        app.querySelectorAll("[data-cat]").forEach((x) => x.classList.toggle("active", x === b));
        applyFilters();
        refreshGrid();
      }),
    );
    app.querySelectorAll("[data-store]").forEach((b) =>
      b.addEventListener("click", () => {
        state.store = b.dataset.store;
        app.querySelectorAll("[data-store]").forEach((x) => x.classList.toggle("active", x === b));
        applyFilters();
        refreshGrid();
      }),
    );
    app.querySelectorAll("[data-min]").forEach((b) =>
      b.addEventListener("click", () => {
        state.min = b.dataset.min;
        app.querySelectorAll("[data-min]").forEach((x) => x.classList.toggle("active", x === b));
        applyFilters();
        refreshGrid();
      }),
    );
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

applyFilters();
window.addEventListener("hashchange", render);
render();
