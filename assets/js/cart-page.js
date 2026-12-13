// ===== Сторінка кошика =====
// Використовує функції з cart.js: getCart(), saveCart(), removeFromCart()

const FREE_SHIPPING_FROM = 35; // безкоштовна доставка від $35
const SHIPPING_PRICE = 4;      // вартість доставки, якщо сума менша

document.addEventListener('DOMContentLoaded', () => {
  const cartBox = document.getElementById('cart');
  const listEl = document.getElementById('cart-list');
  const emptyEl = document.getElementById('cart-empty');

  const escapeHtml = (text) =>
    String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const formatPrice = (value) => '$' + value.toFixed(2);

  // HTML одного товару
  function renderItem(item) {
    const image = item.image ? '../' + item.image : '';
    return `
      <article class="cart-item" data-id="${item.id}">
        <a href="product.html?id=${item.id}" class="cart-item__image">
          <img src="${escapeHtml(image)}" alt="${escapeHtml(item.name)}" onerror="this.remove()">
        </a>

        <div>
          <a href="product.html?id=${item.id}" class="cart-item__name">${escapeHtml(item.name)}</a>
          <p class="cart-item__price">${formatPrice(item.price)} за шт.</p>
        </div>

        <div class="qty">
          <button type="button" data-action="minus" aria-label="Менше">−</button>
          <output>${item.quantity}</output>
          <button type="button" data-action="plus" aria-label="Більше">+</button>
        </div>

        <div class="cart-item__total">${formatPrice(item.price * item.quantity)}</div>

        <button type="button" class="cart-item__remove" data-action="remove" aria-label="Видалити товар">✕</button>
      </article>`;
  }

  // Перемалювати кошик
  function render() {
    const cart = getCart();

    cartBox.hidden = cart.length === 0;
    emptyEl.hidden = cart.length !== 0;
    listEl.innerHTML = cart.map(renderItem).join('');
    // Анімація появи лише при першому показі, а не при кожному кліку
    setTimeout(() => listEl.classList.add('is-static'), 500);

    // Підсумок
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = subtotal >= FREE_SHIPPING_FROM || subtotal === 0 ? 0 : SHIPPING_PRICE;

    document.getElementById('summary-count').textContent = count;
    document.getElementById('summary-subtotal').textContent = formatPrice(subtotal);
    document.getElementById('summary-shipping').textContent = shipping ? formatPrice(shipping) : 'Безкоштовно';
    document.getElementById('cart-total').textContent = formatPrice(subtotal + shipping);

    document.getElementById('summary-hint').textContent = subtotal > 0 && shipping
      ? `Додайте ще на ${formatPrice(FREE_SHIPPING_FROM - subtotal)} — і доставка буде безкоштовною`
      : '';
  }

  // Кліки по кнопках товару (+, −, видалити)
  listEl.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;

    const id = Number(button.closest('.cart-item').dataset.id);
    const cart = getCart();
    const item = cart.find((i) => i.id === id);
    if (!item) return;

    switch (button.dataset.action) {
      case 'plus':
        item.quantity = Math.min(20, item.quantity + 1);
        break;
      case 'minus':
        item.quantity = Math.max(1, item.quantity - 1);
        break;
      case 'remove':
        removeFromCart(id);
        render();
        return;
    }

    saveCart(cart);
    render();
  });

  // Очистити кошик
  document.getElementById('clear-cart').addEventListener('click', () => {
    if (confirm('Видалити всі товари з кошика?')) {
      saveCart([]);
      render();
    }
  });

  render();
});
