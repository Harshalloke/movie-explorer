export const qs = (sel, root=document) => root.querySelector(sel);
export const qsa = (sel, root=document) => [...root.querySelectorAll(sel)];
export const clear = (el) => (el.innerHTML = '');

export function skeletonGrid(count=12){
  return `
    <div class="media-grid">
      ${Array.from({length: count}).map(()=>`
        <div class="movie-card is-skel">
          <div class="movie-card__poster skel"></div>
          <div class="movie-card__meta">
            <div class="skel skel-line" style="width:70%"></div>
            <div class="skel skel-line" style="width:40%"></div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

export function mountGrid(root, html){
  root.innerHTML = html;
}
