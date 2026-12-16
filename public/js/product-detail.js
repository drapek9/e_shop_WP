const SIZE_GUIDE = [
  ['XS', '86–90', '66'],
  ['S', '91–96', '68'],
  ['M', '97–102', '70'],
  ['L', '103–108', '72'],
  ['XL', '109–114', '74'],
  ['XXL', '115–122', '76'],
];

function listHtml(items) {
  return (items || []).map((item) => `<li>${escapeHtml(item)}</li>`).join('');
}

function detailHtml(product, related) {
  const details = product.details || {};
  const sizes = Array.isArray(details.sizes) && details.sizes.length ? details.sizes : ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  const relatedHtml = related.map((item) => productCardHtml(item)).join('');

  return `
    <div class="detail">
      <div class="detail__media">
        <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}">
      </div>
      <div class="detail__buy">
        ${details.badge ? `<p class="eyebrow">${escapeHtml(details.badge)}</p>` : ''}
        <h1>${escapeHtml(product.name)}</h1>
        ${details.fit ? `<p class="detail__fit">${escapeHtml(details.fit)}</p>` : ''}
        <p class="price">${formatPrice(product.price)}</p>
        ${details.collectionTitle ? `
          <aside class="detail__collection">
            <h2>${escapeHtml(details.collectionTitle)}</h2>
            <p>${escapeHtml(details.collectionText || '')}</p>
          </aside>
        ` : ''}
        ${details.color ? `<p class="detail__color">${escapeHtml(details.color)}</p>` : ''}
        <div class="detail__size-head">
          <p id="size-label">Vyberte velikost</p>
          <button class="text-btn" type="button" id="size-guide-open">Tabulka velikostí</button>
        </div>
        <div class="size-grid" role="radiogroup" aria-labelledby="size-label">
          ${sizes.map((size) => `<button class="size-option" type="button" role="radio" aria-checked="false" data-size="${escapeHtml(size)}">${escapeHtml(size)}</button>`).join('')}
        </div>
        <div class="size-guide" id="size-guide" hidden>
          <table>
            <caption>Orientační míry v centimetrech, měřeno naplocho.</caption>
            <thead><tr><th>Velikost</th><th>Hrudník</th><th>Délka</th></tr></thead>
            <tbody>
              ${SIZE_GUIDE.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('')}
            </tbody>
          </table>
        </div>
        <button class="btn detail__add" id="add-to-cart" type="button">Vložit do košíku</button>
        <p class="notice" id="added-notice" aria-live="polite"></p>
        <ul class="detail__usps">
          <li>Doprava po České republice zdarma.</li>
          <li>Objednávku odešleme následující pracovní den.</li>
          <li>Vrácení do 14 dnů, tričko nesmí být nošené.</li>
        </ul>
        <div class="detail__accordion">
          <details open>
            <summary>Popis</summary>
            <div>
              ${details.headline ? `<h2>${escapeHtml(details.headline)}</h2>` : ''}
              <p>${escapeHtml(product.description)}</p>
              ${details.features ? `<ul>${listHtml(details.features)}</ul>` : ''}
              <h3>Střih a velikost</h3>
              <p>${escapeHtml(details.fit || product.category)}</p>
              ${details.modelInfo ? `<p>${escapeHtml(details.modelInfo)}</p>` : ''}
              <h3>Materiál a péče</h3>
              ${details.material ? `<p>${escapeHtml(details.material)}</p>` : ''}
              ${details.care ? `<p>${escapeHtml(details.care)}</p>` : ''}
              ${details.sku ? `<p class="detail__sku">Kód produktu: ${escapeHtml(details.sku)}</p>` : ''}
            </div>
          </details>
          <details>
            <summary>Doprava a vrácení</summary>
            <div>
              <p>Po České republice posíláme zdarma. Balík odchází následující pracovní den.</p>
              <p>Nevhodnou velikost můžete vrátit do 14 dnů. Tričko musí být nenošené, s visačkou.</p>
            </div>
          </details>
          <details>
            <summary>Sdílet</summary>
            <div>
              <button class="text-btn" type="button" id="copy-link">Zkopírovat odkaz na produkt</button>
              <p class="notice" id="copy-notice" aria-live="polite"></p>
            </div>
          </details>
        </div>
      </div>
    </div>
    ${details.featureFacts ? `
      <ul class="detail__facts">
        ${details.featureFacts.map((fact) => `<li>${escapeHtml(fact)}</li>`).join('')}
      </ul>
    ` : ''}
    ${relatedHtml ? `
      <section class="detail__related">
        <h2>Mohlo by se hodit</h2>
        <div class="product-grid">${relatedHtml}</div>
      </section>
    ` : ''}
  `;
}

document.addEventListener('DOMContentLoaded', async () => {
  const root = document.querySelector('#product');
  const id = window.location.pathname.split('/').filter(Boolean).pop();
  if (!id || id === 'products') {
    root.innerHTML = '<p class="status">Produkt nebyl zadán.</p>';
    return;
  }

  try {
    const [product, allProducts] = await Promise.all([
      apiGet(`/api/products/${encodeURIComponent(id)}`),
      apiGet('/api/products'),
    ]);
    document.title = `${product.name} — gymshirt`;
    const related = allProducts.filter((item) => item._id !== product._id).slice(0, 4);
    root.innerHTML = detailHtml(product, related);
    bindImageFallback(root);

    let selectedSize = '';
    root.querySelectorAll('[data-size]').forEach((button) => {
      button.addEventListener('click', () => {
        selectedSize = button.dataset.size;
        root.querySelectorAll('[data-size]').forEach((option) => {
          const active = option === button;
          option.classList.toggle('is-selected', active);
          option.setAttribute('aria-checked', active ? 'true' : 'false');
        });
        document.querySelector('#added-notice').textContent = '';
      });
    });

    document.querySelector('#size-guide-open').addEventListener('click', () => {
      const guide = document.querySelector('#size-guide');
      guide.hidden = !guide.hidden;
    });

    document.querySelector('#add-to-cart').addEventListener('click', () => {
      const notice = document.querySelector('#added-notice');
      if (!selectedSize) {
        notice.textContent = 'Nejdřív vyberte velikost.';
        return;
      }
      addToCart(product, 1, selectedSize);
      notice.textContent = `Velikost ${selectedSize} je v košíku.`;
    });

    document.querySelector('#copy-link').addEventListener('click', async () => {
      const notice = document.querySelector('#copy-notice');
      try {
        await navigator.clipboard.writeText(window.location.href);
        notice.textContent = 'Odkaz je zkopírovaný.';
      } catch {
        notice.textContent = window.location.href;
      }
    });
  } catch (error) {
    root.innerHTML = `<p class="status">${escapeHtml(error.message || 'Produkt se nepodařilo načíst.')}</p>`;
  }
});
