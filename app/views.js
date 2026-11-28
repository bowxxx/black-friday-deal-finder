// FridayProof — HTML for every page, built from the deal data in data.js.
// Every value that comes from the data is escaped before it goes into the page.

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const usd = (n) =>
  `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;

export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
export const saved = (d) => Math.round((d.was - d.price) * 100) / 100;

export function verdict(d) {
  const pct = percentOff(d);
  if (pct >= 50)
    return { label: "Great deal", cls: "great", note: "Half price or better — the deepest cut on this board." };
  if (pct >= 30)
    return { label: "Solid deal", cls: "solid", note: "A real cut — well below the usual price." };
  if (pct >= 15)
    return { label: "Decent deal", cls: "decent", note: "A genuine saving, not a doorbuster." };
  return { label: "Small saving", cls: "small", note: "A real discount, but a modest one — check the price before you buy." };
}

const checkedLine = (iso) => {
  const d = new Date(iso);
  const wib = new Date(d.getTime() + 7 * 60 * 60 * 1000);
  const pad = (n) => String(n).padStart(2, "0");
  return `Checked ${wib.getUTCFullYear()}-${pad(wib.getUTCMonth() + 1)}-${pad(wib.getUTCDate())} ${pad(wib.getUTCHours())}:${pad(wib.getUTCMinutes())} WIB`;
};

export function card(d) {
  const v = verdict(d);
  return `<article class="card">
  <div class="card-top">
    <span class="store-pill store-${escape(d.store.toLowerCase().replace(/[^a-z]/g, ""))}">${escape(d.store)}</span>
    <span class="cat">${escape(d.category)}</span>
  </div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="note">${escape(d.note)}</p>
  <div class="price-row">
    <span class="sale">${usd(d.price)}</span>
    <span class="was"><s>${usd(d.was)}</s></span>
    <span class="pct">−${percentOff(d)}%</span>
  </div>
  <p class="save-line">You save ${usd(saved(d))}</p>
  <p><span class="verdict verdict-${v.cls}">${v.label}</span></p>
  <p class="checked">${checkedLine(d.checked)}</p>
  <div class="card-actions">
    <a class="btn-store" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} ↗</a>
    <a class="btn-ghost" href="#/deal/${encodeURIComponent(d.id)}">Details</a>
  </div>
</article>`;
}

export function listPage(deals, state) {
  const shown = state.filtered;
  const cats = ["All", ...new Set(deals.map((d) => d.category))].sort((a, b) =>
    a === "All" ? -1 : b === "All" ? 1 : a.localeCompare(b),
  );
  const stores = ["All", ...new Set(deals.map((d) => d.store))];
  const avg = Math.round(shown.reduce((s, d) => s + percentOff(d), 0) / Math.max(shown.length, 1));
  const best = shown.length ? Math.max(...shown.map(percentOff)) : 0;
  const chips = (items, key, current) =>
    items
      .map(
        (it) =>
          `<button type="button" class="chip${it === current ? " active" : ""}" data-${key}="${escape(it)}">${escape(it)}</button>`,
      )
      .join("");
  return `
<section class="hero">
  <p class="eyebrow">Black Friday · Cyber Monday · 28 Nov 2026</p>
  <h1>Friday<span>Proof</span></h1>
  <p class="tagline">Real Black Friday deals, checked today. Real prices, real stores, honest verdicts — no inflated “was” prices, no guesswork.</p>
  <dl class="stats">
    <div><dt>Deals checked</dt><dd>${deals.length}</dd></div>
    <div><dt>Stores</dt><dd>${stores.length - 1}</dd></div>
    <div><dt>Average cut</dt><dd>${avg}%</dd></div>
    <div><dt>Best cut</dt><dd>−${best}%</dd></div>
  </dl>
  <p class="method">Every price below was read from a named deals source and re-checked by us today. A deal’s verdict comes only from how deep its cut is — see “How we judge” at the bottom.</p>
</section>

<section class="controls" aria-label="Search and filter deals">
  <div class="search-row">
    <label class="search-label">Search deals
      <input id="q" type="search" placeholder="Try “headphones”, “TV”, “Dyson”…" value="${escape(state.q)}" autocomplete="off">
    </label>
    <label class="sort-label">Sort
      <select id="sort">
        <option value="pct" ${state.sort === "pct" ? "selected" : ""}>Biggest % off</option>
        <option value="saved" ${state.sort === "saved" ? "selected" : ""}>Biggest $ saved</option>
        <option value="price" ${state.sort === "price" ? "selected" : ""}>Lowest price</option>
        <option value="az" ${state.sort === "az" ? "selected" : ""}>A–Z</option>
      </select>
    </label>
  </div>
  <div class="chip-group" role="group" aria-label="Category">${chips(cats, "cat", state.cat)}</div>
  <div class="chip-group" role="group" aria-label="Store">${chips(stores, "store", state.store)}</div>
  <div class="chip-group" role="group" aria-label="Minimum discount">
    ${["Any", "25%+", "40%+", "50%+"].map((m) => `<button type="button" class="chip${m === state.min ? " active" : ""}" data-min="${m}">${m === "Any" ? "Any discount" : "At least " + m + " off"}</button>`).join("")}
  </div>
  <p class="count" id="count">Showing ${shown.length} of ${deals.length} deals</p>
</section>

<section class="grid" id="grid" aria-live="polite">
  ${shown.length ? shown.map(card).join("") : `<p class="empty">No deals match. Try clearing the search or a filter.</p>`}
</section>

<section class="judge">
  <h2>How we judge a deal</h2>
  <ul>
    <li><span class="verdict verdict-great">Great deal</span> — 50% off or more.</li>
    <li><span class="verdict verdict-solid">Solid deal</span> — 30–49% off.</li>
    <li><span class="verdict verdict-decent">Decent deal</span> — 15–29% off.</li>
    <li><span class="verdict verdict-small">Small saving</span> — under 15% off. Real, but modest.</li>
  </ul>
  <p>The verdict is only about the depth of the cut against the usual price — it is not a review of the product. Prices move and stock runs out: always confirm the price on the store page before you buy.</p>
</section>`;
}

export function dealPage(d, deals) {
  const v = verdict(d);
  const related = deals.filter((x) => x.category === d.category && x.id !== d.id).slice(0, 3);
  return `
<p class="crumb"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top">
    <span class="store-pill store-${escape(d.store.toLowerCase().replace(/[^a-z]/g, ""))}">${escape(d.store)}</span>
    <span class="cat">${escape(d.category)}</span>
  </div>
  <h1>${escape(d.title)}</h1>
  <p class="note big">${escape(d.note)}</p>
  <div class="price-box">
    <div><span>Sale price</span><strong class="sale big">${usd(d.price)}</strong></div>
    <div><span>Usual price</span><strong><s>${usd(d.was)}</s></strong></div>
    <div><span>You save</span><strong>${usd(saved(d))} (−${percentOff(d)}%)</strong></div>
  </div>
  <p><span class="verdict verdict-${v.cls} big">${v.label}</span></p>
  <p class="verdict-note">${v.note}</p>
  <dl class="facts">
    <div><dt>Store</dt><dd>${escape(d.store)}</dd></div>
    <div><dt>Category</dt><dd>${escape(d.category)}</dd></div>
    <div><dt>Price checked</dt><dd>${checkedLine(d.checked)}</dd></div>
    <div><dt>Price source</dt><dd>${escape(d.source)}</dd></div>
  </dl>
  <p><a class="btn-store big" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} ↗</a></p>
  <p class="fine">Prices can change or sell out after we check them. The link opens the store’s own search for this exact product.</p>
</article>
${related.length ? `<section class="related"><h2>More ${escape(d.category)} deals</h2><div class="grid">${related.map(card).join("")}</div></section>` : ""}`;
}

export function missingPage() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
