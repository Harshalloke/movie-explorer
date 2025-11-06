// scripts/pages/home.js
import { API } from '../api.js';
import { MovieCard } from '../ui/components/movieCard.js';
import { skeletonGrid } from '../ui/render.js';

export function HomePage({ root }){
  root.innerHTML = `
    <section class="section">
      <div class="section__header">
        <h2>Popular Movies</h2>
      </div>
      <div id="home-popular">${skeletonGrid(12)}</div>
    </section>

    <section class="section">
      <div class="section__header">
        <h2>Classic Hits</h2>
      </div>
      <div id="home-classics">${skeletonGrid(12)}</div>
    </section>
  `;

  const $popular  = root.querySelector('#home-popular');
  const $classics = root.querySelector('#home-classics');

  // Gentler to OMDb: run queries sequentially with a tiny pause
  const POPULAR_TERMS = ['avengers','batman','spider','john wick','fast'];
  const CLASSIC_TERMS = ['godfather','shawshank','pulp fiction','matrix','inception'];

  loadSection($popular, POPULAR_TERMS);
  loadSection($classics, CLASSIC_TERMS);
}

async function loadSection(container, terms){
  try{
    const uniq = new Map(); // imdbID -> item

    for (const term of terms){
      // Try to fetch up to 2 pages for this term, with retries
      const pages = [1, 2];
      for (const pg of pages){
        const res = await fetchWithRetry(() => API.searchMovies(term, pg, 'movie'), 3, 350);
        if (res && res.ok){
          const arr = Array.isArray(res.data.Search) ? res.data.Search : [];
          for (const it of arr){
            if (it && it.imdbID && !uniq.has(it.imdbID)) uniq.set(it.imdbID, it);
          }
        }
        // tiny pause between calls to be gentle to OMDb
        await delay(220);
        if (uniq.size >= 24) break;
      }
      if (uniq.size >= 24) break;
      // small pause between terms
      await delay(180);
    }

    const list = Array.from(uniq.values()).slice(0, 18);
    if (!list.length){
      container.innerHTML = `<p class="muted">No titles available right now. Try again shortly.</p>`;
      return;
    }

    container.innerHTML = `
      <div class="media-grid">
        ${list.map(MovieCard).join('')}
      </div>
    `;
  } catch (err){
    // console.error('Home load error:', err);
    container.innerHTML = `<p class="muted">No titles available right now. Please try again.</p>`;
  }
}

// ---- helpers (module-scope so they aren't re-created each call) ----
function delay(ms){ return new Promise(r => setTimeout(r, ms)); }

async function fetchWithRetry(fn, tries=3, baseDelay=300){
  let lastErr = null;
  for (let i=0; i<tries; i++){
    try{
      const res = await fn();
      if (res && res.ok) return res;
      lastErr = res?.error || 'OMDb error';
    } catch (e){
      lastErr = e;
    }
    const wait = baseDelay * Math.pow(2, i) + Math.random()*120;
    await delay(wait);
  }
  return { ok:false, error: lastErr || 'Unknown error' };
}
