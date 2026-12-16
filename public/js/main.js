async function apiGet(path) {
  const response = await fetch(path);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Požadavek selhal.');
  return data;
}

async function apiPost(path, body) {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || 'Požadavek selhal.');
    error.errors = data.errors;
    throw error;
  }
  return data;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function formatPrice(value) {
  return new Intl.NumberFormat('cs-CZ', {
    style: 'currency',
    currency: 'CZK',
    maximumFractionDigits: 0,
  }).format(value);
}

function productCardHtml(product) {
  return `
    <a class="product-card" href="/products/${encodeURIComponent(product._id)}">
      <div class="product-card__media">
        <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}">
      </div>
      <div class="product-card__body">
        <h3>${escapeHtml(product.name)}</h3>
        <p>${formatPrice(product.price)}</p>
      </div>
    </a>
  `;
}

function bindImageFallback(root) {
  root.querySelectorAll('img').forEach((image) => {
    image.addEventListener('error', () => {
      if (image.dataset.fallback === '1') return;
      image.dataset.fallback = '1';
      image.src = '/assets/images/hero.jpg';
    });
  });
}

async function loadPartial(targetId, url) {
  const target = document.getElementById(targetId);
  if (!target) return;
  const response = await fetch(url);
  if (!response.ok) return;
  target.innerHTML = await response.text();
}

document.addEventListener('DOMContentLoaded', async () => {
  await Promise.all([
    loadPartial('site-header', '/components/navbar.html'),
    loadPartial('site-footer', '/components/footer.html'),
  ]);

  const page = document.body.dataset.page;
  document.querySelectorAll('[data-nav]').forEach((link) => {
    if (link.dataset.nav === page) link.setAttribute('aria-current', 'page');
  });

  const toggle = document.querySelector('.nav__toggle');
  const links = document.querySelector('.nav__links');
  toggle?.addEventListener('click', () => {
    const open = links.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  links?.addEventListener('click', (event) => {
    if (!event.target.closest('a')) return;
    links.classList.remove('is-open');
    toggle?.setAttribute('aria-expanded', 'false');
  });

  if (typeof updateCartBadge === 'function') updateCartBadge();
  document.dispatchEvent(new Event('layout:ready'));
});
