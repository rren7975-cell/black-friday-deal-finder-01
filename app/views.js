// HTML for every page, built from the deal data. Every value that came from
// the data is escaped before it goes into the page, and every discount shown is
// computed from the deal's own two prices, so the numbers on screen always add
// up. Pages:
//   #/            the board: search, filters, sort, every deal as a card
//   #/top         the deepest cuts first (40% off or more)
//   #/deal/<id>   one deal, with its check details and any other-store price
//   #/methods     how each price was found and checked

import { deals, stores, categories } from './data.js';
import { escape, usd, percentOff, saved, shortDate, shortTime, verdictLabel } from './format.js';
import { applyFilters, boardStats } from './filters.js';

export function dealCard(d) {
  const pct = percentOff(d);
  return `<article class="card">
  <div class="card-top"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></div>
  <h3><a href="#/deal/${escape(d.id)}">${escape(d.title)}</a></h3>
  <p class="price-line"><span class="price">${usd(d.price)}</span> <s class="was">${usd(d.was)}</s> <span class="off">−${pct}%</span></p>
  <p class="save-line">You save ${usd(saved(d))}</p>
  <p class="verdict verdict-${d.verdict.replace(/ /g, '-')}">${verdictLabel(d.verdict)}</p>
  <p class="checked">Price checked ${shortDate(d.checked)}, ${shortTime(d.checked)} · ${escape(d.source)}</p>
  <p class="card-links"><a class="btn" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} ↗</a> <a class="details" href="#/deal/${escape(d.id)}">Details</a></p>
</article>`;
}

function filterBar(f) {
  const opt = (list, current, allLabel) =>
    `<option value="">${allLabel}</option>` +
    list.map((v) => `<option value="${escape(v)}"${v === current ? ' selected' : ''}>${escape(v)}</option>`).join('');
  return `<section class="filters" aria-label="Search and filter deals">
  <label class="search-label">Search <input id="q" type="search" placeholder="Try “headphones”, “TV”, “Dyson”…" value="${escape(f.q ?? '')}" autocomplete="off"></label>
  <label>Category <select id="category">${opt(categories, f.category, 'All categories')}</select></label>
  <label>Store <select id="store">${opt(stores, f.store, 'All stores')}</select></label>
  <label>Discount <select id="minOff">
    <option value="">Any discount</option>
    <option value="30"${f.minOff === 30 ? ' selected' : ''}>30% off or more</option>
    <option value="40"${f.minOff === 40 ? ' selected' : ''}>40% off or more</option>
    <option value="50"${f.minOff === 50 ? ' selected' : ''}>50% off or more</option>
  </select></label>
  <label>Sort by <select id="sort">
    <option value="discount"${f.sort === 'discount' ? ' selected' : ''}>Biggest discount</option>
    <option value="saving"${f.sort === 'saving' ? ' selected' : ''}>Biggest saving ($)</option>
    <option value="price"${f.sort === 'price' ? ' selected' : ''}>Lowest price</option>
    <option value="store"${f.sort === 'store' ? ' selected' : ''}>Store A–Z</option>
  </select></label>
</section>`;
}

export function listPage(f) {
  const stats = boardStats(deals);
  const shown = applyFilters(deals, f);
  const cards = shown.map(dealCard).join('\n');
  return `<section class="hero">
  <h1>Black Friday 2026, checked deal by deal</h1>
  <p class="lede">${stats.count} real deals from ${stats.stores} stores, checked on Black Friday itself — every price read in a deals source that names the store, with the check time on the card. No made-up prices, no placeholders.</p>
  <p class="stats"><strong>${stats.count} deals</strong> · <strong>${stats.stores} stores</strong> · <strong>${stats.categories} categories</strong> · <strong>${stats.newLows} new lows</strong> · <strong>${usd(Math.round(stats.totalSaved))} total savings</strong> · deepest cut <strong>−${percentOff(stats.best)}%</strong> (${escape(stats.best.title)})</p>
  <p class="top-link"><a href="#/top">See the deepest cuts first — 40% off or more →</a></p>
</section>
${filterBar(f)}
<p class="count" id="count" role="status">Showing ${shown.length} of ${deals.length} deals</p>
${shown.length === 0
    ? '<p class="empty">No deal matches those filters. <a href="#/">Clear the filters</a> to see the whole board.</p>'
    : `<div class="grid">${cards}</div>`}
<p class="fineprint">Prices were checked ${shortDate(deals[0].checked)} and can move during the sale — always confirm the price at the store before you buy. Store links open the store's own search for the product.</p>`;
}

export function topPage() {
  const top = applyFilters(deals, { minOff: 40, sort: 'discount' });
  return `<section class="hero">
  <h1>The deepest cuts: 40% off or more</h1>
  <p class="lede">${top.length} of the ${deals.length} deals on this board cut the price by at least 40%. They are sorted by discount, biggest first.</p>
</section>
<p class="count">Showing ${top.length} of ${deals.length} deals</p>
<div class="grid">${top.map(dealCard).join('\n')}</div>
<p class="fineprint"><a href="#/">← Back to all deals</a></p>`;
}

export function dealPage(d) {
  const pct = percentOff(d);
  const compare = (d.alsoAt ?? [])
    .map(
      (a) => `<li>${escape(a.store)}: <strong>${usd(a.price)}</strong> — <a href="${escape(a.url)}" target="_blank" rel="noopener">check at ${escape(a.store)} ↗</a></li>`,
    )
    .join('');
  return `<p class="back"><a href="#/">← All deals</a></p>
<article class="detail">
  <div class="card-top"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></div>
  <h1>${escape(d.title)}</h1>
  <p class="price-line big"><span class="price">${usd(d.price)}</span> <s class="was">${usd(d.was)}</s> <span class="off">−${pct}%</span></p>
  <p class="save-line">You save ${usd(saved(d))} off the usual price of ${usd(d.was)}.</p>
  <p class="verdict verdict-${d.verdict.replace(/ /g, '-')}">${verdictLabel(d.verdict)}</p>
  <p class="note">${escape(d.note)}</p>
  <dl class="facts">
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Discount</dt><dd>${pct}% off — save ${usd(saved(d))}</dd>
    <dt>Price checked</dt><dd>${shortDate(d.checked)}, ${shortTime(d.checked)}</dd>
    <dt>Where the price was read</dt><dd>${escape(d.source)}</dd>
  </dl>
  ${compare ? `<h2>Same product at another store</h2><ul class="compare">${compare}</ul>` : ''}
  <p><a class="btn" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} ↗</a></p>
  <p class="fineprint">Prices move during Black Friday. The price above is the one the source reported when it was checked; confirm it on the store page before you buy.</p>
</article>`;
}

export function methodsPage() {
  const stats = boardStats(deals);
  return `<section class="hero">
  <h1>How every price was checked</h1>
  <p class="lede">This board was built on Black Friday itself, ${shortDate(deals[0].checked)}, by reading live deals roundups that name the store and the price for each item — ${escape(stores.join(', '))} — and recording the price, the usual price, the source and the check time for every deal. Nothing was invented and nothing was carried over from an earlier sale.</p>
</section>
<section class="methods">
  <h2>What “checked” means here</h2>
  <ol>
    <li><strong>Read, don't guess.</strong> Each deal's price comes from a deals source that names the store (a live Black Friday roundup dated ${shortDate(deals[0].checked)}), and the source is printed on the deal's card.</li>
    <li><strong>Both prices, every time.</strong> Sale price and usual price are shown together, and the discount is computed from those two numbers — so the maths always adds up.</li>
    <li><strong>An honest verdict.</strong> “New low” is only used where the source reported the lowest price it had tracked; deep cuts are “strong price”; small cuts say so plainly instead of dressing up as bargains.</li>
    <li><strong>Store links you can open.</strong> Every deal links to the store's own search for the product, so you can check the live price yourself before buying.</li>
    <li><strong>Prices move.</strong> Black Friday prices change through the day. The check time is on each card; if the store shows a different price now, the store is right and this board is out of date.</li>
  </ol>
  <h2>The board at a glance</h2>
  <p>${stats.count} deals · ${stats.stores} stores (${escape(stores.join(', '))}) · ${stats.categories} categories · ${stats.newLows} new lows · ${usd(Math.round(stats.totalSaved))} in total savings if you bought one of everything.</p>
  <h2>Sources used</h2>
  <ul>
    <li>Black Friday Deals Diary 2026 (updated Nov 27)</li>
    <li>CNN Underscored — Best Buy Black Friday deals (Nov 26)</li>
    <li>Tom's Guide — Black Friday live coverage (Nov 27)</li>
    <li>Redmond Pie — 100+ Black Friday tech deals (Nov 27)</li>
    <li>Topsave — Black Friday 2026 deals (Nov 26)</li>
    <li>DealNews — eBay Black Friday deals (Nov 27)</li>
    <li>Slickdeals — Costco Black Friday deals, Nov 27–30 wave</li>
    <li>Kart Deals — live Black Friday list (Nov 26–27)</li>
    <li>Black Friday Deals 2026 roundups (Nov 24–26)</li>
  </ul>
  <p class="fineprint">Deal Finder is an independent roundup, not affiliated with Amazon, Best Buy, Walmart, Target, Costco or eBay. Store names are used only to say where each deal was found.</p>
</section>`;
}

export function missingPage() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
