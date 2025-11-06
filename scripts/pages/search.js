// scripts/pages/search.js
import { API } from '../api.js';
import { MovieCard } from '../ui/components/movieCard.js';
import { Pagination, bindPagination } from '../ui/components/pagination.js';
import { skeletonGrid } from '../ui/render.js';

export function SearchPage({ root, query }) {
  const q = (query.q || '').trim();
  const page = Math.max(1, Number(query.page) || 1);
  const sort = query.sort || 'smart'; // smart | rating | votes | year | title

  root.innerHTML = `
    <section class="section">
      <form id="search-form" class="search-inline" role="search">
        <input id="search-input" type="search" placeholder="Search movies..." value="${q}" />
        <button class="btn btn--primary" type="submit">Search</button>
      </form>

      <div class="toolbar" style="display:flex;gap:10px;align-items:center;justify-content:space-between;margin:6px 0 12px">
        <div id="meta" class="muted"></div>
        <label style="display:flex;gap:8px;align-items:center">
          <span class="muted" style="font-size:13px">Sort by</span>
          <select id="sort-select" class="btn" style="padding:8px 10px">
            <option value="smart" ${sort==='smart'?'selected':''}>Top picks (Smart)</option>
            <option value="rating" ${sort==='rating'?'selected':''}>IMDb Rating</option>
            <option value="votes" ${sort==='votes'?'selected':''}>IMDb Votes</option>
            <option value="year" ${sort==='year'?'selected':''}>Year</option>
            <option value="title" ${sort==='title'?'selected':''}>Title</option>
          </select>
        </label>
      </div>

      <div id="results">${q ? skeletonGrid(10) : `<p class="muted">Try searching for a movie title…</p>`}</div>
      <div id="pager"></div>
    </section>
  `;

  const $results = root.querySelector('#results');
  const $pager = root.querySelector('#pager');
  const $meta = root.querySelector('#meta');

  // Submit search
  root.querySelector('#search-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const value = root.querySelector('#search-input').value.trim();
    if (!value) {
      $results.innerHTML = `<p class="muted">Please enter a search term.</p>`;
      $pager.innerHTML = '';
      $meta.textContent = '';
      return;
    }
    const params = new URLSearchParams({ q: value, page: '1', sort });
    location.hash = `#/search?${params.toString()}`;
  });

  // Change sort
  root.querySelector('#sort-select').addEventListener('change', (e) => {
    const params = new URLSearchParams(location.hash.split('?')[1] || '');
    params.set('sort', e.target.value);
    params.set('page', params.get('page') || '1');
    location.hash = `#/search?${params.toString()}`;
  });

  if (!q) return;

  // ---- plural/singular tolerant search ----
  const variants = queryVariants(q);
  Promise.all(variants.map(v => API.searchMovies(v, page, 'movie').catch(()=>({ok:false})))).then(async (responses) => {
    // merge results + totals
    let totalResults = 0;
    const map = new Map(); // imdbID -> item
    responses.forEach(r => {
      if (r && r.ok) {
        const arr = Array.isArray(r.data.Search) ? r.data.Search : [];
        totalResults = Math.max(totalResults, Number(r.data.totalResults || 0)); // rough max
        for (const it of arr) {
          if (!map.has(it.imdbID)) map.set(it.imdbID, it);
        }
      }
    });
    const baseList = Array.from(map.values());

    $meta.textContent = baseList.length
      ? `Showing top matches for “${q}”`
      : `No results for “${q}”`;

    if (!baseList.length) {
      $results.innerHTML = `<p class="muted">No results for “${q}”.</p>`;
      $pager.innerHTML = '';
      return;
    }

    // Fetch details (ratings/votes) with cache
    const details = await Promise.all(baseList.map(x => API.movie(x.imdbID).catch(()=>({ok:false}))));

    const enriched = baseList.map((item, i) => {
      const d = (details[i] && details[i].ok) ? details[i].data : {};
      return { ...item, ...d };
    });

    // Smart rank (plural-insensitive)
    const ranked = enriched.sort((a,b) => score(b,q) - score(a,q));

    // User-selected sort
    if (sort === 'rating') {
      ranked.sort((a,b) => num(b.imdbRating) - num(a.imdbRating));
    } else if (sort === 'votes') {
      ranked.sort((a,b) => numVotes(b.imdbVotes) - numVotes(a.imdbVotes));
    } else if (sort === 'year') {
      ranked.sort((a,b) => num(a.Year) - num(b.Year)).reverse();
    } else if (sort === 'title') {
      ranked.sort((a,b) => (a.Title||'').localeCompare(b.Title||''));
    }

    // Render
    $results.innerHTML = `
      <div class="media-grid">
        ${ranked.map(MovieCard).join('')}
      </div>
    `;

    // Pagination: OMDb gives 10 per page per variant; we can’t know merged total exactly.
    // Keep existing paging by selected page; user can navigate pages and we’ll re-merge.
    const totalPages = Math.max(1, Math.ceil((totalResults || ranked.length) / 10));
    if (totalPages > 1) {
      $pager.innerHTML = Pagination({ page, totalPages, onPage: () => {} });
      bindPagination($pager, (nextPage) => {
        const params = new URLSearchParams(location.hash.split('?')[1] || '');
        params.set('page', String(nextPage));
        location.hash = `#/search?${params.toString()}`;
      });
    } else {
      $pager.innerHTML = '';
    }
  }).catch(err => {
    console.error('Search fetch error:', err);
    $meta.textContent = 'Network error.';
    $results.innerHTML = `<p class="muted">Network error. Please try again.</p>`;
    $pager.innerHTML = '';
  });
}

/* ---------- helpers: plural-insensitive search & scoring ---------- */
function normalize(s=''){
  return s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();
}
function stemToken(tok=''){
  // super-light stemmer to collapse simple plurals:
  // movies -> movie, avengers -> avenger, cities -> city
  if (tok.endsWith('ies') && tok.length > 4) return tok.slice(0,-3)+'y';
  if (tok.endsWith('es') && tok.length > 3) return tok.slice(0,-2);
  if (tok.endsWith('s') && tok.length > 3) return tok.slice(0,-1);
  return tok;
}
function singularVariant(q=''){
  const n = normalize(q);
  const toks = n.split(' ').map(stemToken);
  return toks.join(' ');
}
function queryVariants(q=''){
  const n = normalize(q);
  const s = singularVariant(q);
  const set = new Set([n, s]);
  return Array.from(set).filter(Boolean);
}

function norm(x, min, max) {
  const n = (x - min) / (max - min || 1);
  return isFinite(n) ? Math.max(0, Math.min(1, n)) : 0;
}
function num(x){ const n = parseFloat(x); return Number.isFinite(n) ? n : 0; }
function numVotes(v=''){ return num(String(v).replace(/,/g,'')); }

function titleScore(title='', q='') {
  const t = normalize(title).split(' ').map(stemToken);
  const s = normalize(q).split(' ').map(stemToken);
  if (!t.length || !s.length) return 0;

  const tJoined = t.join(' ');
  const sJoined = s.join(' ');
  if (tJoined === sJoined) return 1.0;            // exact (after stemming)
  if (tJoined.startsWith(sJoined)) return 0.92;   // starts with
  if (tJoined.includes(sJoined)) return 0.8;      // contains

  const inter = s.filter(w => t.includes(w)).length;
  return inter ? 0.65 + 0.1 * Math.min(inter / s.length, 1) : 0.0;
}
function score(m, q) {
  const rating = num(m.imdbRating);               // 0..10
  const votes = numVotes(m.imdbVotes);            // popularity proxy
  const year = num(m.Year);
  const ts = titleScore(m.Title, q);

  const ratingN = rating / 10;                    // 0..1
  const votesN = norm(Math.log10(Math.max(1, votes)), 1, 6); // log scale
  const yearN = norm(year, 1960, new Date().getFullYear());

  // Weighted sum: title match > rating > votes > recency
  return 0.5*ts + 0.27*ratingN + 0.18*votesN + 0.05*yearN;
}
