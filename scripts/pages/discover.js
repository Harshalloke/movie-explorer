// scripts/pages/discover.js
import { API } from '../api.js';
import { MovieCard } from '../ui/components/movieCard.js';
import { skeletonGrid } from '../ui/render.js';

// Curated seed terms to approximate "popular/top/new" on OMDb
const POPULAR_TERMS = [
  'avengers','batman','spider','iron man','captain america','thor','guardians',
  'fast','furious','john wick','mission impossible','jurassic','transformers',
  'harry potter','star wars','pirates','black panther','deadpool','superman','joker'
];

const TOP_TERMS = [
  'shawshank','godfather','dark knight','pulp fiction','inception','interstellar',
  'fight club','parasite','forrest gump','matrix','goodfellas','whiplash','se7en','gladiator'
];

// Use broad terms, then filter by year >= minYear
const BROAD_TERMS = ['the','a','man','love','city','world','war','king','night','day'];

const GENRE_MAP = {
  Action: ['action','avengers','batman','john wick','mission'],
  Adventure: ['adventure','jurassic','pirates','indiana jones','uncharted'],
  Animation: ['animation','toy story','frozen','shrek','pixar'],
  Comedy: ['comedy','funny','buddy','hangover','superbad'],
  Crime: ['crime','godfather','heat','goodfellas'],
  Drama: ['drama','forrest gump','shawshank','green mile'],
  Fantasy: ['fantasy','harry potter','hobbit','lord of the rings'],
  Horror: ['horror','conjuring','annabelle','it','insidious'],
  Mystery: ['mystery','se7en','gone girl','shutter island'],
  Romance: ['romance','love','notebook','pride and prejudice'],
  SciFi: ['sci-fi','alien','matrix','interstellar','arrival','blade runner'],
  Thriller: ['thriller','gone girl','prisoners','se7en'],
};

export function DiscoverPage({ root, query }) {
  const mode = query.mode || 'popular'; // popular | top | new | genre
  const genre = query.genre || 'Action';
  const minYear = Math.max(1900, Number(query.minYear) || (new Date().getFullYear() - 2)); // last 2 years default for "new"
  const page = Math.max(1, Number(query.page) || 1);

  root.innerHTML = `
    <section class="section">
      <div class="section__header">
        <h2>Discover</h2>
      </div>

      <div class="discover-toolbar" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:12px">
        <label style="display:flex;gap:8px;align-items:center">
          <span class="muted" style="font-size:13px">Category</span>
          <select id="mode" class="btn" style="padding:8px 10px">
            <option value="popular" ${mode==='popular'?'selected':''}>Popular</option>
            <option value="top" ${mode==='top'?'selected':''}>Top Rated</option>
            <option value="new" ${mode==='new'?'selected':''}>New Releases</option>
            <option value="genre" ${mode==='genre'?'selected':''}>By Genre</option>
          </select>
        </label>

        <label style="display:flex;gap:8px;align-items:center">
          <span class="muted" style="font-size:13px">Genre</span>
          <select id="genre" class="btn" style="padding:8px 10px">
            ${Object.keys(GENRE_MAP).map(g=>`<option value="${g}" ${genre===g?'selected':''}>${g}</option>`).join('')}
          </select>
        </label>

        <label style="display:flex;gap:8px;align-items:center">
          <span class="muted" style="font-size:13px">Min Year</span>
          <input id="minYear" class="btn" type="number" min="1900" max="${new Date().getFullYear()}" value="${minYear}"
                 style="padding:8px 10px;width:110px">
        </label>

        <div style="margin-left:auto" class="muted" id="meta"></div>
      </div>

      <div id="grid">${skeletonGrid(18)}</div>

      <div style="display:flex;justify-content:center;margin-top:14px">
        <button id="loadMore" class="btn">Load more</button>
      </div>
    </section>
  `;


  const $grid = root.querySelector('#grid');
  const $meta = root.querySelector('#meta');
  const $mode = root.querySelector('#mode');
  const $genre = root.querySelector('#genre');
  const $minYear = root.querySelector('#minYear');
  const $more = root.querySelector('#loadMore');

  // Category changes: just update mode and reset page
  $mode.addEventListener('change', () => {
    const params = new URLSearchParams({ mode: $mode.value, page: '1' });
    if ($mode.value === 'genre') params.set('genre', $genre.value);
    if ($mode.value === 'new') params.set('minYear', String($minYear.value || minYear));
    location.hash = `#/discover?${params.toString()}`;
  });

  // Changing genre should switch to "genre" mode automatically
  $genre.addEventListener('change', () => {
    const params = new URLSearchParams(location.hash.split('?')[1] || '');
    params.set('mode', 'genre');
    params.set('genre', $genre.value);
    params.set('page', '1');
    location.hash = `#/discover?${params.toString()}`;
  });

  // Changing min year should switch to "new" mode automatically (debounced)
  let yTimer;
  $minYear.addEventListener('input', () => {
    clearTimeout(yTimer);
    yTimer = setTimeout(() => {
      const y = Math.max(1900, Math.min(new Date().getFullYear(), Number($minYear.value)||minYear));
      const params = new URLSearchParams(location.hash.split('?')[1] || '');
      params.set('mode', 'new');
      params.set('minYear', String(y));
      params.set('page', '1');
      location.hash = `#/discover?${params.toString()}`;
    }, 300);
  });

  // Load more keeps current mode/filters and bumps page
  $more.addEventListener('click', () => {
    const params = new URLSearchParams(location.hash.split('?')[1] || '');
    const next = Math.max(1, Number(params.get('page')||'1') + 1);
    params.set('page', String(next));
    location.hash = `#/discover?${params.toString()}`;
  });

  // ------- data pipeline -------
  (async () => {
    const seeds = pickSeeds(mode, genre);
    $meta.textContent = labelText(mode, genre, minYear, page);

    // Fetch all seed queries for this "page" (we map page -> OMDb page)
    const responses = await Promise.all(
      seeds.map(term => API.searchMovies(term, page, 'movie').catch(()=>({ok:false})))
    );

    // Merge & de-duplicate by imdbID
    const map = new Map();
    for (const r of responses) {
      if (r && r.ok) {
        const arr = Array.isArray(r.data.Search) ? r.data.Search : [];
        for (const it of arr) if (!map.has(it.imdbID)) map.set(it.imdbID, it);
      }
    }
    let base = Array.from(map.values());

    // Filter for "new" by year
    if (mode === 'new') {
      base = base.filter(x => toNum(x.Year) >= minYear);
    }

    if (!base.length) {
      $grid.innerHTML = `<p class="muted">No titles found. Try another category.</p>`;
      return;
    }

    // Enrich with details (ratings/votes/genres) using cache
    const details = await Promise.all(base.map(x => API.movie(x.imdbID).catch(()=>({ok:false}))));

    let enriched = base.map((item, i) => {
      const d = (details[i] && details[i].ok) ? details[i].data : {};
      return { ...item, ...d };
    });

    // For genre mode, strictly filter by genre match
    if (mode === 'genre') {
      enriched = enriched.filter(m => String(m.Genre||'').toLowerCase().includes(genre.toLowerCase()));
    }

    // Rank
    const ranked = enriched.sort((a,b) => discoverScore(b, mode) - discoverScore(a, mode));

    // Render
    $grid.innerHTML = `
      <div class="media-grid">
        ${ranked.slice(0, 24).map(MovieCard).join('')}
      </div>
    `;
  })().catch(err => {
    console.error('Discover error:', err);
    $grid.innerHTML = `<p class="muted">Something went wrong. Please try again.</p>`;
  });
}

// ------- helpers -------
function pickSeeds(mode, genre) {
  if (mode === 'popular') return POPULAR_TERMS;
  if (mode === 'top') return TOP_TERMS;
  if (mode === 'new') return BROAD_TERMS;
  if (mode === 'genre') return GENRE_MAP[genre] || ['movie'];
  return ['movie'];
}

function toNum(x){ const n = parseInt(String(x).slice(0,4), 10); return Number.isFinite(n)?n:0; }
function toVotes(v=''){ const n = parseInt(String(v).replace(/,/g,''), 10); return Number.isFinite(n)?n:0; }
function toRating(r=''){ const n = parseFloat(r); return Number.isFinite(n)?n:0; }

// Score tuned by mode
function discoverScore(m, mode){
  const rating = toRating(m.imdbRating);          // 0..10
  const votes = toVotes(m.imdbVotes);             // popularity proxy
  const year  = toNum(m.Year);
  const yearN = (year - 1960) / (new Date().getFullYear() - 1960);

  if (mode === 'popular'){
    // votes heavy, then rating, then some recency
    return 0.55 * normLog(votes) + 0.35 * (rating/10) + 0.10 * clamp01(yearN);
  }
  if (mode === 'top'){
    // rating heavy, then votes
    return 0.65 * (rating/10) + 0.30 * normLog(votes) + 0.05 * clamp01(yearN);
  }
  if (mode === 'new'){
    // recency + rating + some votes
    return 0.50 * clamp01(yearN) + 0.35 * (rating/10) + 0.15 * normLog(votes);
  }
  // genre: balanced
  return 0.45 * (rating/10) + 0.40 * normLog(votes) + 0.15 * clamp01(yearN);
}

function normLog(v){
  // log scale votes from 10^1 .. 10^6
  const x = Math.log10(Math.max(1, v));
  return (x - 1) / (6 - 1);
}
function clamp01(x){ return Math.max(0, Math.min(1, x)); }

function labelText(mode, genre, minYear, page){
  if (mode === 'popular') return `Popular franchises · Page ${page}`;
  if (mode === 'top') return `Top rated picks · Page ${page}`;
  if (mode === 'new') return `New releases since ${minYear} · Page ${page}`;
  if (mode === 'genre') return `${genre} · Page ${page}`;
  return `Discover · Page ${page}`;
}
