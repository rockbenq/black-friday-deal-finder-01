// A deal finder: every deal and a page for each, on hash routes. The deals are in data.js, so the site needs no
// network to show them; each deal links out to its store. The list has a search box, category filters and sorting
// by discount, saving or price.
//
//   #/            the list, with search, filters and sorting
//   #/deal/<id>   one deal
//
// window.__shotReady is false while a page renders and true once it is on screen, so a screenshot script knows when
// to capture.

import { deals } from './data.js';
import { deal, list, missing, rows } from './views.js';

const app = document.getElementById('app');

let query = '';
let category = '';
let sort = 'off';

function refreshList() {
  const shown = app.querySelector('.deals');
  if (shown) shown.innerHTML = rows(deals, query, category, sort);
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Not found'} | Black Friday Deal Finder`;
    app.innerHTML = found ? deal(found) : missing();
  } else {
    document.title = 'Black Friday Deal Finder';
    app.innerHTML = list(deals);
    const search = app.querySelector('#q');
    const sortSelect = app.querySelector('#sort');
    const filters = app.querySelector('#filters');
    search.addEventListener('input', () => {
      query = search.value;
      refreshList();
    });
    sortSelect.addEventListener('change', () => {
      sort = sortSelect.value;
      refreshList();
    });
    filters.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-cat]');
      if (!button) return;
      category = button.dataset.cat;
      filters.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === button));
      refreshList();
    });
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
