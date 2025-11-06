export function Pagination({ page, totalPages, onPage }){
  const prev = Math.max(1, page - 1);
  const next = Math.min(totalPages, page + 1);
  return `
    <div class="pagination">
      <button class="btn" data-page="${prev}" ${page===1?'disabled':''}>Prev</button>
      <span class="pagination__info">Page ${page} / ${totalPages}</span>
      <button class="btn" data-page="${next}" ${page===totalPages?'disabled':''}>Next</button>
    </div>
  `;
}

export function bindPagination(container, handler){
  container.addEventListener('click', (e)=>{
    const b = e.target.closest('button[data-page]');
    if (!b) return;
    const p = Number(b.dataset.page);
    if (Number.isFinite(p)) handler(p);
  });
}
