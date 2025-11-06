// scripts/api.js
import { OMDB } from '../config/omdb.js';

const detailCache = new Map(); // imdbID -> movie detail

async function fetchJSON(params = {}) {
  const url = new URL(OMDB.API_BASE);
  url.search = new URLSearchParams({
    apikey: OMDB.API_KEY,
    ...params
  }).toString();

  const res = await fetch(url);
  if (!res.ok) throw new Error(`OMDb HTTP ${res.status}`);
  const data = await res.json();
  if (data.Response === 'False') {
    return { ok: false, error: data.Error || 'Unknown error', raw: data };
  }
  return { ok: true, data, raw: data };
}

export const imgUrl = (poster) =>
  poster && poster !== 'N/A' ? poster : OMDB.IMAGE_PLACEHOLDER;

export const API = {
  searchMovies: (q, page = 1, type = 'movie') =>
    fetchJSON({ s: q, page, type }),

  movie: async (id) => {
    if (detailCache.has(id)) return { ok: true, data: detailCache.get(id) };
    const res = await fetchJSON({ i: id, plot: 'short' });
    if (res.ok) detailCache.set(id, res.data);
    return res;
  },
};
