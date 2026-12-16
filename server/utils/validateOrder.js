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

  if (firstName.length < 2 || firstName.length > 50) {
    errors.firstName = 'Jméno musí mít 2 až 50 znaků.';
  }
  if (lastName.length < 2 || lastName.length > 50) {
    errors.lastName = 'Příjmení musí mít 2 až 50 znaků.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Zadejte e-mail ve správném formátu.';
  }
  if (!/^\d{9,15}$/.test(phoneDigits)) {
    errors.phone = 'Zadejte telefon ve tvaru 9 až 15 číslic.';
  }
  if (address.length < 5 || address.length > 120 || !/[A-Za-zÀ-ž]/.test(address) || !/\d/.test(address)) {
    errors.address = 'Adresa musí obsahovat ulici a číslo popisné.';
  }
  if (!city || city.length > 60) {
    errors.city = 'Město je povinné.';
  }
  if (!/^(?:\d{5}|\d{3}\s\d{2})$/.test(zip)) {
    errors.zip = 'PSČ musí mít 5 číslic, případně mezeru po třetí číslici.';
  }

  return {
    errors,
    customer: {
      firstName,
      lastName,
      email,
      phone,
      address,
      city,
      zip: zip.replace(/\s/g, ''),
    },
  };
}

function validateItems(items) {
  const errors = {};
  if (!Array.isArray(items) || items.length === 0) {
    errors.items = 'Košík je prázdný.';
    return { errors, items: [] };
  }

  const merged = new Map();
  for (const item of items) {
    const productId = String(item && item.productId ? item.productId : '');
    const quantity = Number(item && item.quantity);
    if (!/^[a-f\d]{24}$/i.test(productId)) {
      errors.items = 'Košík obsahuje neznámý produkt.';
      return { errors, items: [] };
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      errors.items = 'Množství musí být celé číslo od 1 do 99.';
      return { errors, items: [] };
    }
    merged.set(productId, (merged.get(productId) || 0) + quantity);
  }

  for (const quantity of merged.values()) {
    if (quantity > 99) {
      errors.items = 'Množství musí být celé číslo od 1 do 99.';
      return { errors, items: [] };
    }
  }

  return {
    errors,
    items: [...merged.entries()].map(([productId, quantity]) => ({ productId, quantity })),
  };
}

function validateOrderInput(body) {
  const customerResult = validateCustomer(body);
  const itemsResult = validateItems(body && body.items);
  return {
    errors: { ...customerResult.errors, ...itemsResult.errors },
    customer: customerResult.customer,
    items: itemsResult.items,
  };
}

module.exports = { validateOrderInput };
