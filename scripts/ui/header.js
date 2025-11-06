export function mountHeader(el){
  el.className = 'site-header';
  el.innerHTML = `
    <div class="container header-row">
      <a class="brand" href="#/">
        <span class="brand__logo" aria-hidden="true"></span>
        <span class="brand__name">CineScope</span>
      </a>
      <form id="hdr-search" class="hdr-search" role="search" aria-label="Search movies">
        <input name="q" type="search" placeholder="Search…" autocomplete="off" />
      </form>
      <nav class="nav" aria-label="Primary">
        <a href="#/home">Home</a>
        <a href="#/discover">Discover</a>
        <a href="#/favorites">Favorites</a>
      </nav>
    </div>
  `;
  const form = el.querySelector('#hdr-search');
  form.addEventListener('submit', (e)=>{
    e.preventDefault();
    const q = new FormData(form).get('q')?.toString().trim() || '';
    location.hash = `#/search?q=${encodeURIComponent(q)}&tab=search&page=1`;
  });
}
