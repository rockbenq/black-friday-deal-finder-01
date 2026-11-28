// HTML for each page, built from the deal data. Every value is escaped before it goes into the page.

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
const saved = (d) => d.was - d.price;
const day = (iso) => new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';

export const categories = [...new Set([])];

export function filterDeals(deals, query, category) {
  const q = query.trim().toLowerCase();
  return deals.filter(
    (d) =>
      (category === '' || d.category === category) &&
      (q === '' || `${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)),
  );
}

export function sortDeals(deals, sort) {
  const out = [...deals];
  if (sort === 'off') out.sort((a, b) => percentOff(b) - percentOff(a));
  else if (sort === 'saved') out.sort((a, b) => saved(b) - saved(a));
  else if (sort === 'price-asc') out.sort((a, b) => a.price - b.price);
  else if (sort === 'price-desc') out.sort((a, b) => b.price - a.price);
  return out;
}

export function rows(deals, query, category, sort) {
  const shown = sortDeals(filterDeals(deals, query, category), sort);
  if (shown.length === 0) return '<li class="empty">No deal matches. Try a different search or category.</li>';
  return shown
    .map(
      (d) => `<li class="card">
  <a class="card-title" href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a>
  <span class="card-store">${escape(d.store)} &middot; ${escape(d.category)}</span>
  <span class="card-price">${usd(d.price)} <s>${usd(d.was)}</s></span>
  <span class="card-off">${percentOff(d)}% off &middot; save ${usd(saved(d))}</span>
</li>`,
    )
    .join('');
}

export function list(deals) {
  const cats = [...new Set(deals.map((d) => d.category))];
  const totalSaved = deals.reduce((sum, d) => sum + saved(d), 0);
  const best = deals.reduce((a, b) => (percentOff(b) > percentOff(a) ? b : a), deals[0]);
  const stores = [...new Set(deals.map((d) => d.store))];
  return `<h1>Black Friday deals</h1>
<p class="lede">Real Black Friday and Cyber Monday prices, checked on the store pages and deal roundups that
re-check them. Every deal shows its store, its sale price, its usual price and when it was checked. All prices
in US dollars.</p>
<p class="stats"><strong>${deals.length} deals</strong> from <strong>${stores.length} stores</strong> &middot;
up to <strong>${percentOff(best)}% off</strong> (${escape(best.title)}) &middot;
<strong>${usd(totalSaved)}</strong> total savings if you bought one of each</p>
<p class="controls"><label>Search <input type="search" id="q" placeholder="AirPods, TV, LEGO&hellip;"></label>
<label>Sort <select id="sort">
<option value="off">Biggest % off</option>
<option value="saved">Biggest saving</option>
<option value="price-asc">Price: low to high</option>
<option value="price-desc">Price: high to low</option>
</select></label></p>
<p class="filters" id="filters">${['', ...cats]
    .map(
      (c) =>
        `<button type="button" data-cat="${escape(c)}" class="${c === '' ? 'active' : ''}">${c === '' ? 'All' : escape(c)}</button>`,
    )
    .join(' ')}</p>
<ul class="deals">${rows(deals, '', '', 'off')}</ul>`;
}

export function deal(d) {
  return `<p><a href="#/">&larr; All deals</a></p>
<h1>${escape(d.title)}</h1>
<p class="deal-off">${percentOff(d)}% off &middot; save ${usd(saved(d))}</p>
<dl>
  <dt>Store</dt><dd>${escape(d.store)}</dd>
  <dt>Category</dt><dd>${escape(d.category)}</dd>
  <dt>Price</dt><dd>${usd(d.price)}, usually ${usd(d.was)} (${percentOff(d)}% off)</dd>
  <dt>Checked</dt><dd>${day(d.checked)}</dd>
  <dt>Read in</dt><dd>${escape(d.source)}</dd>
</dl>
<p><a class="buy" href="${escape(d.url)}" rel="noopener">Find it at ${escape(d.store)} &rarr;</a></p>
<p class="note">Prices change during Black Friday week; the link goes to the store, where the live price is shown.</p>`;
}

export function missing() {
  return `<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
