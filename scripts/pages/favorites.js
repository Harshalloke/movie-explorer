// scripts/pages/favorites.js
import { getFavorites, removeFavorite } from '../state.js';
import { MovieCard } from '../ui/components/movieCard.js';

export function FavoritesPage({ root }){
  const favs = getFavorites();

  root.innerHTML = `
    <section class="section">
      <div class="section__header">
        <h2>My Favorites</h2>
        ${favs.length ? `<button id="clearFavs" class="btn">Clear all</button>` : ''}
      </div>
      <div id="fav-grid">
        ${favs.length ? `<div class="media-grid">${favs.map(MovieCard).join('')}</div>`
                      : `<p class="muted">No favorites yet. Browse <a class="link" href="#/discover">Discover</a> or <a class="link" href="#/search">Search</a> to add some.</p>`}
      </div>
    </section>
  `;

  const grid = root.querySelector('#fav-grid');

  if (favs.length){
    root.querySelector('#clearFavs')?.addEventListener('click', () => {
      // remove one-by-one to trigger UI events and keep helpers simple
      for (const m of getFavorites()) removeFavorite(m.imdbID);
      render();
    });

    window.addEventListener('favorites:changed', render, { once:false });
  }

  function render(){
    const list = getFavorites();
    grid.innerHTML = list.length
      ? `<div class="media-grid">${list.map(MovieCard).join('')}</div>`
      : `<p class="muted">No favorites yet. Browse <a class="link" href="#/discover">Discover</a> or <a class="link" href="#/search">Search</a>.</p>`;
  }
}
