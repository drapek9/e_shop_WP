async function renderProducts(target, path, emptyText) {
  try {
    const products = await apiGet(path);
    if (!products.length) {
      target.innerHTML = `<p class="status">${emptyText}</p>`;
      return;
    }
    target.innerHTML = products.map(productCardHtml).join('');
    bindImageFallback(target);
  } catch {
    target.innerHTML = '<p class="status">Kolekci se nepodařilo načíst. Zkuste to prosím znovu.</p>';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const popular = document.querySelector('#popular');
  const catalog = document.querySelector('#catalog');
  if (popular) renderProducts(popular, '/api/products/popular', 'V nabídce zatím nic není.');
  if (catalog) renderProducts(catalog, '/api/products', 'Kolekce je momentálně prázdná.');
});
