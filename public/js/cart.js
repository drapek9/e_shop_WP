const CART_KEY = 'gymshirt-cart';

function getCart() {
  try {
    const parsed = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCart(items) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  updateCartBadge();
}

function addToCart(product, quantity = 1, size = '') {
  const items = getCart();
  const existing = items.find((item) => item.productId === product._id);
  const nextQuantity = Math.min(99, (existing ? existing.quantity : 0) + quantity);
  if (existing) {
    existing.quantity = nextQuantity;
    if (size) existing.size = size;
  } else {
    items.push({
      productId: product._id,
      name: product.name,
      price: product.price,
      image: product.image,
      size,
      quantity: nextQuantity,
    });
  }
  saveCart(items);
}

function changeQuantity(productId, delta) {
  const items = getCart().flatMap((item) => {
    if (item.productId !== productId) return [item];
    const quantity = item.quantity + delta;
    if (quantity < 1) return [item];
    return [{ ...item, quantity: Math.min(99, quantity) }];
  });
  saveCart(items);
}

function removeFromCart(productId) {
  saveCart(getCart().filter((item) => item.productId !== productId));
}

function clearCart() {
  saveCart([]);
}

async function syncCartWithCatalog() {
  const items = getCart();
  if (!items.length) return { removed: [], refreshed: false };
  let products;
  try {
    products = await apiGet('/api/products');
  } catch {
    return { removed: [], refreshed: false };
  }

  const byId = new Map(products.map((product) => [String(product._id), product]));
  const byName = new Map(products.map((product) => [product.name, product]));
  const removed = [];
  const next = new Map();
  let refreshed = false;

  items.forEach((item) => {
    const product = byId.get(String(item.productId)) || byName.get(item.name);
    if (!product) {
      removed.push(item.name);
      return;
    }
    if (String(item.productId) !== String(product._id)) refreshed = true;
    const existing = next.get(String(product._id));
    const quantity = Math.min(99, (existing ? existing.quantity : 0) + Number(item.quantity || 1));
    next.set(String(product._id), {
      productId: product._id,
      name: product.name,
      price: product.price,
      image: product.image,
      size: item.size || (existing && existing.size) || '',
      quantity,
    });
  });

  const synced = [...next.values()];
  if (removed.length || refreshed || synced.length !== items.length) saveCart(synced);
  return { removed, refreshed };
}

function cartCount(items = getCart()) {
  return items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
}

function cartTotal(items = getCart()) {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function updateCartBadge() {
  const badge = document.querySelector('#cart-count');
  if (!badge) return;
  badge.textContent = String(cartCount());
}

function renderCartPage() {
  const list = document.querySelector('#cart-items');
  const summary = document.querySelector('#cart-summary');
  if (!list || !summary) return;
  const items = getCart();

  if (!items.length) {
    list.innerHTML = '<p class="status">Košík je prázdný.</p><a class="btn" href="/products">Zpět k produktům</a>';
    summary.hidden = true;
    return;
  }

  summary.hidden = false;
  document.querySelector('#cart-subtotal').textContent = formatPrice(cartTotal(items));
  document.querySelector('#cart-total').textContent = formatPrice(cartTotal(items));
  list.innerHTML = items.map((item) => `
    <li class="cart-item">
      <img src="${escapeHtml(item.image)}" alt="">
      <div>
        <h2>${escapeHtml(item.name)}</h2>
        ${item.size ? `<p>Velikost ${escapeHtml(item.size)}</p>` : ''}
        <p>${formatPrice(item.price)}</p>
        <div class="qty">
          <button type="button" data-dec="${escapeHtml(item.productId)}" aria-label="Snížit množství">−</button>
          <span>${Number(item.quantity)}</span>
          <button type="button" data-inc="${escapeHtml(item.productId)}" aria-label="Zvýšit množství">+</button>
        </div>
      </div>
      <div>
        <p>${formatPrice(item.price * item.quantity)}</p>
        <button class="btn btn--ghost" type="button" data-remove="${escapeHtml(item.productId)}">Odebrat</button>
      </div>
    </li>
  `).join('');
  bindImageFallback(list);
}

function cartSyncMessage(result) {
  if (result.removed.length) {
    return `Z košíku jsem odebral položky, které už v nabídce nejsou: ${result.removed.join(', ')}.`;
  }
  if (result.refreshed) {
    return 'Košík měl trička ze starší nabídky. Navázal jsem je na aktuální produkty, objednávku můžeš poslat znovu.';
  }
  return '';
}

document.addEventListener('DOMContentLoaded', async () => {
  const list = document.querySelector('#cart-items');
  if (!list) return;
  const result = await syncCartWithCatalog();
  const message = cartSyncMessage(result);
  if (message) {
    const note = document.createElement('p');
    note.className = 'notice';
    note.textContent = message;
    list.before(note);
  }
  renderCartPage();
  list.addEventListener('click', (event) => {
    const inc = event.target.closest('[data-inc]');
    const dec = event.target.closest('[data-dec]');
    const remove = event.target.closest('[data-remove]');
    if (inc) changeQuantity(inc.dataset.inc, 1);
    if (dec) changeQuantity(dec.dataset.dec, -1);
    if (remove) removeFromCart(remove.dataset.remove);
    if (inc || dec || remove) renderCartPage();
  });
});
