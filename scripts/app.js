import { mountHeader } from './ui/header.js';
import { initRouter } from './router.js';
import { toggleFavorite, isFavorite } from './state.js';

(function bootstrap(){
  // mount header + router
  mountHeader(document.getElementById('app-header'));
  initRouter();

  // --- global background orbs (from previous step) ---
  if (!document.querySelector('.bg-orbs')) {
    const orbs = document.createElement('div');
    orbs.className = 'bg-orbs';
    orbs.innerHTML = `
      <div class="bg-orb bg-orb--a"></div>
      <div class="bg-orb bg-orb--b"></div>
    `;
    document.body.prepend(orbs);
  }

  // --- projector preloader control ---
  const pre = document.getElementById('preloader');
  const MIN_SHOW_MS = 1200; // minimum time to feel satisfying

  const started = performance.now();
  // When everything has loaded OR after first route paints, hide preloader.
  const finish = () => {
    const elapsed = performance.now() - started;
    const delay = Math.max(0, MIN_SHOW_MS - elapsed);
    setTimeout(() => {
      pre?.classList.add('is-done');
      // Optional: remove from DOM after the fade
      setTimeout(() => pre?.remove(), 800);
    }, delay);
  };

  // Fallback: hide on window load
  window.addEventListener('load', finish, { once: true });

  // Optional: if your router can signal first paint, call finish() there as well.
  document.addEventListener('click', (e) => {
  const btn = e.target.closest('.fav-btn');
  if (!btn) return;
  e.preventDefault();
  e.stopPropagation();

  const movie = {
    imdbID: btn.dataset.id,
    Title: btn.dataset.title,
    Year: btn.dataset.year,
    Poster: btn.dataset.poster,
    imdbRating: btn.dataset.rating,
    imdbVotes: btn.dataset.votes,
  };
  toggleFavorite(movie);

  // reflect UI state instantly
  btn.classList.toggle('is-active', isFavorite(movie.imdbID));
}, true);
})();
