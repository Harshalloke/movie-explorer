// scripts/ui/components/movieCard.js
import { imgUrl } from '../../api.js';
import { isFavorite } from '../../state.js';

function formatVotes(v = '') {
  const n = parseInt(String(v).replace(/,/g, ''), 10);
  if (!Number.isFinite(n)) return '';
  if (n >= 1_000_000) return (n/1_000_000).toFixed(1).replace(/\.0$/,'') + 'M';
  if (n >= 1_000) return (n/1_000).toFixed(1).replace(/\.0$/,'') + 'K';
  return String(n);
}

export function MovieCard(m) {
  const title = m?.Title || 'Untitled';
  const year = m?.Year || '—';
  const imdbID = m?.imdbID || '';
  const poster = imgUrl(m?.Poster);
  const rating = m?.imdbRating && m.imdbRating !== 'N/A' ? Number(m.imdbRating).toFixed(1) : null;
  const votes = m?.imdbVotes && m.imdbVotes !== 'N/A' ? formatVotes(m.imdbVotes) : null;

  const favActive = imdbID && isFavorite(imdbID) ? 'is-active' : '';

  const wrapperStart = imdbID ? `<a class="movie-card" href="#/movie/${imdbID}" aria-label="${title}">`
                              : `<div class="movie-card" role="group" aria-label="${title}">`;
  const wrapperEnd = imdbID ? `</a>` : `</div>`;

  return `
    <div class="card-wrap">
      ${wrapperStart}
        <img class="movie-card__poster" loading="lazy" decoding="async"
             src="${poster}" alt="${title}" />
        <div class="movie-card__meta">
          <h3 class="movie-card__title">${title}</h3>
          <div class="movie-card__row">
            <span class="badge">${year}</span>
            ${rating ? `<span class="badge badge--rate">★ ${rating}${votes ? ` · ${votes}` : ''}</span>` : ''}
          </div>
        </div>
      ${wrapperEnd}
      <button class="fav-btn ${favActive}"
              aria-label="Toggle favorite"
              title="Toggle favorite"
              data-id="${imdbID}"
              data-title="${title.replace(/"/g,'&quot;')}"
              data-year="${year}"
              data-poster="${poster}"
              data-rating="${m?.imdbRating || ''}"
              data-votes="${m?.imdbVotes || ''}">♥</button>
    </div>
  `;
}
