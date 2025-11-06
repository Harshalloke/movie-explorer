// scripts/state.js
const KEY = 'favorites:v1';

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; }
  catch { return []; }
}
function save(list) { localStorage.setItem(KEY, JSON.stringify(list)); }

let favs = load(); // array of {imdbID, Title, Year, Poster, imdbRating?, imdbVotes?}

export function getFavorites(){ return [...favs]; }
export function isFavorite(id){ return favs.some(x => x.imdbID === id); }

export function addFavorite(movie){
  if (!movie?.imdbID) return;
  if (isFavorite(movie.imdbID)) return;
  const mini = {
    imdbID: movie.imdbID,
    Title: movie.Title || 'Untitled',
    Year: movie.Year || '',
    Poster: movie.Poster || 'N/A',
    imdbRating: movie.imdbRating || '',
    imdbVotes: movie.imdbVotes || '',
  };
  favs.unshift(mini);
  save(favs);
  window.dispatchEvent(new CustomEvent('favorites:changed', { detail: { type:'add', id: mini.imdbID } }));
}

export function removeFavorite(id){
  const prev = favs.length;
  favs = favs.filter(x => x.imdbID !== id);
  if (favs.length !== prev){
    save(favs);
    window.dispatchEvent(new CustomEvent('favorites:changed', { detail: { type:'remove', id } }));
  }
}

export function toggleFavorite(movie){
  if (!movie?.imdbID) return;
  isFavorite(movie.imdbID) ? removeFavorite(movie.imdbID) : addFavorite(movie);
}
