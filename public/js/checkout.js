const FIELD_NAMES = ['firstName', 'lastName', 'email', 'phone', 'address', 'city', 'zip'];

function validateCustomer(input) {
  const source = input || {};
  const errors = {};
  const firstName = String(source.firstName ?? '').trim();
  const lastName = String(source.lastName ?? '').trim();
  const email = String(source.email ?? '').trim().toLowerCase();
  const phone = String(source.phone ?? '').trim();
  const phoneDigits = phone.replace(/[\s+()-]/g, '');
  const address = String(source.address ?? '').trim();
  const city = String(source.city ?? '').trim();
  const zip = String(source.zip ?? '').trim();

  if (firstName.length < 2 || firstName.length > 50) errors.firstName = 'Jméno musí mít 2 až 50 znaků.';
  if (lastName.length < 2 || lastName.length > 50) errors.lastName = 'Příjmení musí mít 2 až 50 znaků.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Zadejte e-mail ve správném formátu.';
  if (!/^\d{9,15}$/.test(phoneDigits)) errors.phone = 'Zadejte telefon ve tvaru 9 až 15 číslic.';
  if (address.length < 5 || address.length > 120 || !/[A-Za-zÀ-ž]/.test(address) || !/\d/.test(address)) {
    errors.address = 'Adresa musí obsahovat ulici a číslo popisné.';
  }
  if (!city || city.length > 60) errors.city = 'Město je povinné.';
  if (!/^(?:\d{5}|\d{3}\s\d{2})$/.test(zip)) errors.zip = 'PSČ musí mít 5 číslic, případně mezeru po třetí číslici.';
  return { errors };
}

function showFieldErrors(errors) {
  const formError = document.querySelector('#form-error');
  formError.hidden = !errors.items;
  formError.textContent = errors.items || '';
  for (const name of FIELD_NAMES) {
    const slot = document.querySelector(`[data-error-for="${name}"]`);
    const input = document.querySelector(`[name="${name}"]`);
    if (!slot || !input) continue;
    slot.textContent = errors[name] || '';
    input.setAttribute('aria-invalid', errors[name] ? 'true' : 'false');
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  const form = document.querySelector('#order-form');
  const empty = document.querySelector('#checkout-empty');
  if (!form) return;

  const result = await syncCartWithCatalog();
  const message = cartSyncMessage(result);
  if (message) {
    const note = document.createElement('p');
    note.className = 'notice';
    note.textContent = message;
    form.prepend(note);
  }

  if (!getCart().length) {
    form.hidden = true;
    empty.hidden = false;
    return;
  }

  document.querySelector('#checkout-total').textContent = formatPrice(cartTotal());

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    await syncCartWithCatalog();
    document.querySelector('#checkout-total').textContent = formatPrice(cartTotal());
    const data = Object.fromEntries(new FormData(form));
    const { errors } = validateCustomer(data);
    if (!getCart().length) errors.items = 'Košík je prázdný.';
    showFieldErrors(errors);
    if (Object.keys(errors).length) return;

    const submitButton = form.querySelector('[type="submit"]');
    submitButton.disabled = true;
    try {
      const result = await apiPost('/api/orders', {
        ...data,
        items: getCart().map((item) => ({ productId: item.productId, quantity: item.quantity })),
      });
      clearCart();
      form.hidden = true;
      document.querySelector('#checkout-summary').hidden = true;
      const success = document.querySelector('#order-success');
      success.hidden = false;
      success.innerHTML = `
        <p class="eyebrow">Hotovo</p>
        <h1>Objednávka je uložená</h1>
        <p>Celkem ${formatPrice(result.total)}. Číslo objednávky: ${escapeHtml(result.orderId)}.</p>
        <a class="btn" href="/products">Zpět k produktům</a>
      `;
    } catch (error) {
      showFieldErrors(error.errors || { items: error.message || 'Objednávku se nepodařilo uložit.' });
      submitButton.disabled = false;
    }
  });
});
