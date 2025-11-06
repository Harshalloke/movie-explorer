import { LandingPage } from './pages/landing.js';
import { HomePage } from './pages/home.js';
import { SearchPage } from './pages/search.js';
import { MoviePage } from './pages/movie.js';
import { DiscoverPage } from './pages/discover.js';
import { FavoritesPage } from './pages/favorites.js';

const routes = {
  '/': LandingPage,
  '/landing': LandingPage,
  '/home': HomePage,
  '/discover': DiscoverPage,
  '/search': SearchPage,
  '/favorites': FavoritesPage, 
};

function parseHash(){
  const hash = location.hash || '#/';
  const [rawPath, queryString] = hash.slice(1).split('?');
  const path = '/' + rawPath.replace(/^\/?/, '');
  const query = Object.fromEntries(new URLSearchParams(queryString || ''));
  return { path, query };
}

export function initRouter(){
  const render = () => {
    const { path, query } = parseHash();
    if (path.startsWith('/movie/')) {
      const id = path.split('/')[2];
      return MoviePage({ root: document.getElementById('app-root'), query, params: { id } });
    }
    const Page = routes[path] || LandingPage;
    Page({ root: document.getElementById('app-root'), query });
  };
  window.addEventListener('hashchange', render);
  render();
}
