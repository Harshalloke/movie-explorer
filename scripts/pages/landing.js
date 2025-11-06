export function LandingPage({ root }){
  root.innerHTML = `
    <section class="hero">
      <div class="grid">
        <div class="hero__left">
          <span class="hero__eyebrow">🎬 Explore. Search. Save.</span>
          <h1 class="hero__title">Discover trending & top-rated movies with a beautiful, fast UI.</h1>
          <p class="hero__subtitle">
            Search across the OMDB catalog, view cast and trailers, and build your personal list.
            No sign-in. No trackers. Just cinema.
          </p>

          <form class="searchBox" id="lp-search" role="search" aria-label="Search movies">
            <input id="lp-input" name="q" type="search" placeholder="Search movies (e.g., Oppenheimer)" autocomplete="off" />
            <button class="btn btn--primary" type="submit">Search</button>
          </form>

          <div class="hero__actions">
            <a class="btn btn--ghost" href="#/home" title="Coming soon">Browse Trending</a>
            <a class="btn btn--ghost" href="#/favorites" title="Coming soon">View Favorites</a>
          </div>

          <div class="hero__stats">
            <div class="stat">⚡ Fast SPA</div>
            <div class="stat">🧩 Modular JS</div>
            <div class="stat">🌙 Dark Mode Ready</div>
          </div>
        </div>

        <div class="hero__right" aria-hidden="true">
          <div class="hero__slides" id="lp-slides" aria-hidden="true"></div>
          
        </div>
      </div>
    </section>

    <section class="features">
      <div class="features__grid">
        <article class="card">
          <div class="card__icon"></div>
          <div>
            <h3>Trending & Top-Rated</h3>
            <p>Curated feeds with pagination and lazy-loaded posters for snappy browsing.</p>
          </div>
        </article>
        <article class="card">
          <div class="card__icon"></div>
          <div>
            <h3>Smart Search</h3>
            <p>Debounced queries, filters, and clean empty states that guide users.</p>
          </div>
        </article>
        <article class="card">
          <div class="card__icon"></div>
          <div>
            <h3>Rich Details</h3>
            <p>Cast, trailers, similar picks — all in one immersive details view.</p>
          </div>
        </article>
      </div>
    </section>
  `;

  const form = root.querySelector('#lp-search');
  const input = root.querySelector('#lp-input');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = input.value.trim();
    const target = q ? `#/search?q=${encodeURIComponent(q)}&page=1` : '#/search';
    location.hash = target; // router will render Search page later
  });

   // --- Slideshow: blended movie posters in hero__right (smooth crossfade) ---
  const slideRoot = root.querySelector('#lp-slides');

  // Replace these with your TMDB poster URLs later
  const posters = [
    'https://image.tmdb.org/t/p/w500/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg',
    'https://image.tmdb.org/t/p/w500/d5NXSklXo0qyIYkgV94XAgMIckC.jpg',
    'https://image.tmdb.org/t/p/w600_and_h900_bestv2/q719jXXEzOoYaps6babgKnONONX.jpg',
    'https://image.tmdb.org/t/p/w600_and_h900_bestv2/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
    'https://image.tmdb.org/t/p/w600_and_h900_bestv2/fqldf2t8ztc9aiwn3k6mlX3tvRT.jpg',
    'https://image.tmdb.org/t/p/w600_and_h900_bestv2/4ssDuvEDkSArWEdyBl2X5EHvYKU.jpg'
  ].filter(Boolean);

  if (slideRoot && posters.length){
    // Double buffer: 2 <img> elements that we swap for buttery crossfades
    const imgA = document.createElement('img');
    const imgB = document.createElement('img');
    imgA.className = 'hero__slide';
    imgB.className = 'hero__slide';
    imgA.alt = imgB.alt = '';
    imgA.decoding = imgB.decoding = 'async';
    imgA.loading = imgB.loading = 'lazy';
    slideRoot.append(imgA, imgB);

    let aVisible = true;     // which buffer is currently visible
    let index = 0;

    // Preload helper to avoid flashes
    const preload = src => new Promise(res => {
      const im = new Image();
      im.decoding = 'async';
      im.onload = () => res(src);
      im.onerror = () => res(null);
      im.src = src;
    });

    // Initial mount
    (async () => {
      const first = await preload(posters[index]);
      if (first) imgA.src = first;
      requestAnimationFrame(() => imgA.classList.add('is-visible'));
    })();
    

    const DURATION = 4500;   // time each slide stays before switching
    const FADE_MS = 1200;    // crossfade duration (keep in sync with CSS)

    const tick = async () => {
      index = (index + 1) % posters.length;
      const nextSrc = await preload(posters[index]);
      if (!nextSrc) return setTimeout(tick, DURATION); // skip if failed

      const show = aVisible ? imgB : imgA;
      const hide = aVisible ? imgA : imgB;

      // Set next image on the hidden buffer
      show.src = nextSrc;

      // Force reflow so transitions apply reliably
      // eslint-disable-next-line no-unused-expressions
      show.offsetHeight;

      // Crossfade + slow pan (Ken Burns via transform transition)
      hide.classList.remove('is-visible');
      show.classList.add('is-visible');

      aVisible = !aVisible;
      setTimeout(() => setTimeout(tick, DURATION - FADE_MS), FADE_MS);
    };

    // Start the loop
    setTimeout(tick, DURATION);
  }

}
