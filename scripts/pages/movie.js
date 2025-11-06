// scripts/pages/movie.js
import { API, imgUrl } from '../api.js';
import { MovieCard } from '../ui/components/movieCard.js';
import { skeletonGrid } from '../ui/render.js';

export function MoviePage({ root, params }) {
  const id = params?.id || '';
  if (!id) {
    root.innerHTML = `<section class="section"><p class="muted">Invalid movie ID.</p></section>`;
    return;
  }

root.innerHTML = `
  <section class="section">
    <a class="link" href="javascript:history.back()">← Back</a>
  </section>

  <section class="section details">
    <div class="details__poster skel"></div>
    <div class="details__body">
      <div class="skel skel-line" style="width:60%;height:22px;margin-bottom:8px"></div>
      <div class="skel skel-line" style="width:40%;height:16px;margin-bottom:14px"></div>
      <div class="details__chips">
        <span class="chip skel" style="width:80px;height:28px"></span>
        <span class="chip skel" style="width:100px;height:28px"></span>
        <span class="chip skel" style="width:70px;height:28px"></span>
      </div>
      <p class="muted" style="margin-top:12px">Loading plot…</p>
    </div>
  </section>

  <section class="section" id="cast"></section>

  <section class="section">
    <h3 style="margin:0 0 10px">More like this</h3>
    <div id="more-like">${skeletonGrid(8)}</div>
  </section>
`;


  const $poster = root.querySelector('.details__poster');
  const $body   = root.querySelector('.details__body');
  const $cast   = root.querySelector('#cast');
  const $more   = root.querySelector('#more-like');

  API.movie(id).then(res => {
    if (!res.ok) {
      $body.innerHTML = `<p class="muted">⚠️ ${res.error}</p>`;
      $poster.className = 'details__poster';
      return;
    }

    const m = res.data;
    const title = m.Title || 'Untitled';
    const year  = m.Year || '';
    const poster = imgUrl(m.Poster);

    // Poster
    $poster.className = 'details__poster';
    $poster.innerHTML = `<img src="${poster}" alt="${title}" loading="lazy" decoding="async">`;

    // Ratings (IMDb / Rotten Tomatoes / Metacritic)
    const ratings = Array.isArray(m.Ratings) ? m.Ratings : [];
    const ratingsHTML = ratings.map(r => `
      <span class="rating">${r.Source}: <strong>${r.Value}</strong></span>
    `).join('');

    // Info chips
    const chips = [
      m.Runtime, m.Rated, m.Released, m.Genre
    ].filter(Boolean).map(x => `<span class="chip">${x}</span>`).join('');

    // Trailer link (YouTube search)
    const ytQuery = encodeURIComponent(`${title} ${year} trailer`);
    const trailerHref = `https://www.youtube.com/results?search_query=${ytQuery}`;

    // Body
    $body.innerHTML = `
      <h1 class="details__title">${title} ${year ? `(${year})` : ''}</h1>
      <div class="details__byline">
        ${m.Director ? `<span>Director: <strong>${m.Director}</strong></span>` : ''}
        ${m.Writer ? `<span>Writer: <strong>${m.Writer}</strong></span>` : ''}
      </div>

      <div class="details__chips">${chips}</div>

      ${ratingsHTML ? `<div class="details__ratings">${ratingsHTML}</div>` : ''}

      <p class="details__plot">${m.Plot || 'No plot available.'}</p>

      <div class="details__actions">
        <a class="btn btn--primary" href="${trailerHref}" target="_blank" rel="noopener">▶ Watch Trailer</a>
        ${m.Website && m.Website !== 'N/A' ? `<a class="btn" href="${m.Website}" target="_blank" rel="noopener">Official Site</a>` : ''}
        <a class="btn" href="https://www.imdb.com/title/${m.imdbID}/" target="_blank" rel="noopener">IMDb Page</a>
      </div>
    `;

    // Cast
    const castList = (m.Actors && m.Actors !== 'N/A') ? m.Actors.split(',').map(s => s.trim()) : [];
    $cast.innerHTML = castList.length ? `
      <h3 style="margin:0 0 10px">Top Billed Cast</h3>
      <div class="cast-grid">
        ${castList.map(name => `
          <div class="cast-card" title="${name}">
            <div class="cast-avatar" aria-hidden="true">${initials(name)}</div>
            <div class="cast-name">${name}</div>
          </div>
        `).join('')}
      </div>
    ` : '';

    // More like this — use first genre token or first word of title
    const genreKey = (m.Genre || '').split(',')[0]?.trim();
    const fallbackKey = (m.Title || '').split(' ')[0];
    const key = genreKey || fallbackKey || 'movie';

    API.searchMovies(key, 1, 'movie').then(rr => {
      if (!rr.ok) {
        $more.innerHTML = `<p class="muted">Could not load related titles.</p>`;
        return;
      }
      const pool = (rr.data.Search || []).filter(x => x.imdbID !== m.imdbID);
      if (!pool.length) {
        $more.innerHTML = `<p class="muted">No similar titles available.</p>`;
        return;
      }
      $more.innerHTML = `
        <div class="media-grid">
          ${pool.slice(0, 12).map(MovieCard).join('')}
        </div>
      `;
    }).catch(()=> $more.innerHTML = `<p class="muted">Could not load related titles.</p>`);
  }).catch(err => {
    console.error('Movie details error', err);
    $body.innerHTML = `<p class="muted">Network error. Please try again.</p>`;
    $poster.className = 'details__poster';
  });
}

// Small util for avatar initials
function initials(name='') {
  return name.split(' ').slice(0,2).map(s => s[0]).join('').toUpperCase();
}
