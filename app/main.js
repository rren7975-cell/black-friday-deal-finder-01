// The deal finder app: hash routes, filter wiring and rendering.
//
//   #/                 the board, with search and filters
//   #/top              the deepest cuts (40% off or more)
//   #/deal/<id>        one deal, with its check details
//   #/methods          how every price was checked
//
// Filter state also lives in the hash query (for example
// #/?store=Best+Buy&minOff=50), so a filtered view is a link you can share
// and a screenshot can show a filter visibly working. window.__shotReady is
// false while a page renders and true once it is on screen, so a screenshot
// script knows when to capture.

import { deals } from './data.js';
import { listPage, topPage, dealPage, methodsPage, missingPage, dealCard } from './views.js';
import { applyFilters } from './filters.js';

const app = document.getElementById('app');

function readFilters(hash) {
  const [, query = ''] = hash.split('?');
  const p = new URLSearchParams(query);
  const minOff = Number(p.get('minOff'));
  return {
    q: p.get('q') ?? '',
    category: p.get('category') ?? '',
    store: p.get('store') ?? '',
    minOff: minOff > 0 ? minOff : '',
    sort: p.get('sort') ?? 'discount',
  };
}

function writeFilters(f) {
  const p = new URLSearchParams();
  if (f.q) p.set('q', f.q);
  if (f.category) p.set('category', f.category);
  if (f.store) p.set('store', f.store);
  if (f.minOff) p.set('minOff', String(f.minOff));
  if (f.sort && f.sort !== 'discount') p.set('sort', f.sort);
  const qs = p.toString();
  history.replaceState(null, '', '#/' + (qs ? `?${qs}` : ''));
}

function renderList(f) {
  app.innerHTML = listPage(f);
  const q = document.getElementById('q');
  const category = document.getElementById('category');
  const store = document.getElementById('store');
  const minOff = document.getElementById('minOff');
  const sort = document.getElementById('sort');

  // Every keystroke or selection re-filters the grid and the count in place,
  // so the controls, the count and the cards always agree with each other.
  const refresh = () => {
    const next = {
      q: q.value,
      category: category.value,
      store: store.value,
      minOff: minOff.value === '' ? '' : Number(minOff.value),
      sort: sort.value,
    };
    writeFilters(next);
    const shown = applyFilters(deals, next);
    const count = document.getElementById('count');
    if (count) count.textContent = `Showing ${shown.length} of ${deals.length} deals`;
    const grid = app.querySelector('.grid');
    const empty = app.querySelector('.empty');
    if (shown.length === 0) {
      if (grid) grid.outerHTML = '<p class="empty">No deal matches those filters. <a href="#/">Clear the filters</a> to see the whole board.</p>';
    } else {
      if (empty) empty.outerHTML = '<div class="grid"></div>';
      const g = app.querySelector('.grid');
      if (g) g.innerHTML = shown.map(dealCard).join('\n');
    }
  };
  q.addEventListener('input', refresh);
  category.addEventListener('change', refresh);
  store.addEventListener('change', refresh);
  minOff.addEventListener('change', refresh);
  sort.addEventListener('change', refresh);
}

function render() {
  window.__shotReady = false;
  const hash = location.hash || '#/';
  const dealMatch = hash.match(/^#\/deal\/([^/?]+)/);
  const topMatch = hash.startsWith('#/top');
  const methodsMatch = hash.startsWith('#/methods');
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : 'Not found'} | Bargain Beacon`;
    app.innerHTML = found ? dealPage(found) : missingPage();
  } else if (topMatch) {
    document.title = 'Deepest cuts — 40% off or more | Bargain Beacon';
    app.innerHTML = topPage();
  } else if (methodsMatch) {
    document.title = 'How prices were checked | Bargain Beacon';
    app.innerHTML = methodsPage();
  } else {
    document.title = 'Bargain Beacon — Black Friday 2026 deals, checked';
    renderList(readFilters(hash));
  }
  document.querySelectorAll('[data-page]').forEach((a) => {
    const page = a.getAttribute('data-page');
    const active =
      (page === 'home' && !topMatch && !methodsMatch && !dealMatch) ||
      (page === 'top' && topMatch) ||
      (page === 'methods' && methodsMatch);
    a.classList.toggle('active', active);
  });
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
