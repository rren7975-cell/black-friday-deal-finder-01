// Filtering and sorting for the deal list. A filter is a plain object:
// { q, category, store, minOff, sort }. All matching is case-insensitive and
// every filter is optional, so the full board is the default view.

import { percentOff, saved } from './format.js';

export function applyFilters(deals, f) {
  const q = (f.q ?? '').trim().toLowerCase();
  let out = deals.filter((d) => {
    if (f.category && d.category !== f.category) return false;
    if (f.store && d.store !== f.store) return false;
    if (f.minOff && percentOff(d) < f.minOff) return false;
    if (q && !`${d.title} ${d.store} ${d.category} ${d.verdict}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const by = f.sort ?? 'discount';
  const cmp = {
    discount: (a, b) => percentOff(b) - percentOff(a) || saved(b) - saved(a),
    saving: (a, b) => saved(b) - saved(a) || percentOff(b) - percentOff(a),
    price: (a, b) => a.price - b.price || percentOff(b) - percentOff(a),
    store: (a, b) => a.store.localeCompare(b.store) || percentOff(b) - percentOff(a),
  }[by] ?? ((a, b) => percentOff(b) - percentOff(a));
  return [...out].sort(cmp);
}

export function boardStats(deals) {
  const totalSaved = deals.reduce((s, d) => s + saved(d), 0);
  const best = deals.reduce((m, d) => (percentOff(d) > percentOff(m) ? d : m), deals[0]);
  const newLows = deals.filter((d) => d.verdict === 'new low').length;
  return {
    count: deals.length,
    stores: new Set(deals.map((d) => d.store)).size,
    categories: new Set(deals.map((d) => d.category)).size,
    totalSaved,
    best,
    newLows,
  };
}
