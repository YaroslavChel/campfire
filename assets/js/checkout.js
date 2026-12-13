// ===== Доставка й оплата =====
// Показує товари з кошика, рахує суму з доставкою та промокодом,
// перевіряє дані доставки й оформлює замовлення.
// Використовує функції з cart.js: getCart(), saveCart()

const FREE_SHIPPING_FROM = 35; // безкоштовна доставка від $35
const SHIPPING_PRICE = 4;      // вартість доставки, якщо сума менша

// Промокоди (приклад): знижка у відсотках. Змініть на свої.
const PROMO_CODES = {
  CAMPFIRE10: 10,
  WELCOME5: 5,
};

const ORDERS_KEY = 'campfire-orders';

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('checkout-form');
  const emptyEl = document.getElementById('checkout-empty');
  const doneEl = document.getElementById('checkout-done');
  const listEl = document.getElementById('order-list');
  const promoInput = document.getElementById('promo-input');
  const promoMsg = document.getElementById('promo-msg');

  let discountPercent = 0;
  let promoCode = '';

  const escapeHtml = (text) =>
    String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const formatPrice = (value) => '$' + value.toFixed(2);

  const cart = getCart();

  // Якщо кошик порожній — показуємо повідомлення замість форми
  if (cart.length === 0) {
    form.hidden = true;
    emptyEl.hidden = false;
    return;
  }

  // ----- Список товарів -----
  listEl.innerHTML = cart.map((item) => `
    <li class="order-item">
      <div class="order-item__image">
        <img src="../${escapeHtml(item.image || '')}" alt="" onerror="this.remove()">
      </div>
      <div class="order-item__info">
        <div class="order-item__name">${escapeHtml(item.name)}</div>
        <div class="order-item__qty">${item.quantity} × ${formatPrice(item.price)}</div>
      </div>
      <div class="order-item__price">${formatPrice(item.price * item.quantity)}</div>
    </li>`).join('');

  // ----- Підсумок -----
  function getTotals() {
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const discount = Math.round(subtotal * discountPercent) / 100;
    const afterDiscount = subtotal - discount;
    const shipping = afterDiscount >= FREE_SHIPPING_FROM ? 0 : SHIPPING_PRICE;
    return { subtotal, discount, shipping, total: afterDiscount + shipping };
  }

  function renderTotals() {
    const t = getTotals();
    document.getElementById('sum-subtotal').textContent = formatPrice(t.subtotal);
    document.getElementById('sum-discount').textContent = '−' + formatPrice(t.discount);
    document.getElementById('sum-discount-row').hidden = t.discount === 0;
    document.getElementById('sum-shipping').textContent = t.shipping ? formatPrice(t.shipping) : 'Безкоштовно';
    document.getElementById('order-total').textContent = formatPrice(t.total);
  }

  // ----- Промокод -----
  function applyPromo() {
    const code = promoInput.value.trim().toUpperCase();
    promoMsg.className = 'promo__msg';

    if (!code) {
      promoMsg.textContent = 'Введіть промокод';
      promoMsg.classList.add('is-error');
      return;
    }

    if (PROMO_CODES[code]) {
      discountPercent = PROMO_CODES[code];
      promoCode = code;
      promoMsg.textContent = `Промокод застосовано: −${discountPercent}%`;
      promoMsg.classList.add('is-ok');
    } else {
      discountPercent = 0;
      promoCode = '';
      promoMsg.textContent = 'Такого промокоду не існує';
      promoMsg.classList.add('is-error');
    }
    renderTotals();
  }

  document.getElementById('promo-apply').addEventListener('click', applyPromo);
  promoInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault(); // щоб Enter не відправляв усю форму
      applyPromo();
    }
  });

  // ----- Перевірка даних доставки -----
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const rules = {
    fullname: (v) => (v.length < 3 ? 'Введіть ім’я та прізвище' : ''),
    phone: (v) => (v.replace(/\D/g, '').length < 10 ? 'Введіть коректний номер телефону' : ''),
    email: (v) => (!EMAIL_RE.test(v) ? 'Введіть коректну електронну пошту' : ''),
    city: (v) => (v.length < 2 ? 'Вкажіть місто' : ''),
    address: (v) => (v.length < 5 ? 'Вкажіть адресу або відділення' : ''),
  };

  // ----- Дані картки (лише для Visa та Mastercard) -----
  const cardBox = document.getElementById('card-fields');
  const paymentMethod = () => form.elements.payment.value;
  const isCardPayment = () => ['Visa', 'Mastercard'].includes(paymentMethod());

  // Перевірка номера за алгоритмом Луна (відсіює випадково набрані номери)
  function luhnValid(digits) {
    let sum = 0;
    for (let i = 0; i < digits.length; i++) {
      let n = Number(digits[digits.length - 1 - i]);
      if (i % 2 === 1) {
        n *= 2;
        if (n > 9) n -= 9;
      }
      sum += n;
    }
    return sum % 10 === 0;
  }

  const isVisa = (d) => d.startsWith('4');
  const isMastercard = (d) => {
    const two = Number(d.slice(0, 2));
    const four = Number(d.slice(0, 4));
    return (two >= 51 && two <= 55) || (four >= 2221 && four <= 2720);
  };

  const cardRules = {
    cardname: (v) => (v.length < 3 ? 'Введіть ім’я, як на картці' : ''),
    cardnumber: (v) => {
      const d = v.replace(/\D/g, '');
      if (d.length !== 16 || !luhnValid(d)) return 'Введіть коректний номер картки (16 цифр)';
      if (paymentMethod() === 'Visa' && !isVisa(d)) return 'Цей номер не належить Visa';
      if (paymentMethod() === 'Mastercard' && !isMastercard(d)) return 'Цей номер не належить Mastercard';
      return '';
    },
    cardexp: (v) => {
      const m = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(v);
      if (!m) return 'Формат: ММ/РР';
      // картка діє до кінця вказаного місяця
      const expired = new Date(2000 + Number(m[2]), Number(m[1]), 1) <= new Date();
      return expired ? 'Термін дії картки минув' : '';
    },
    cardcvv: (v) => (!/^\d{3}$/.test(v) ? '3 цифри' : ''),
  };

  const allRules = { ...rules, ...cardRules };

  // Показуємо поля картки лише для Visa / Mastercard
  function toggleCardFields() {
    cardBox.hidden = !isCardPayment();
  }
  form.querySelectorAll('input[name="payment"]').forEach((radio) =>
    radio.addEventListener('change', toggleCardFields)
  );
  toggleCardFields();

  // Автоформатування: номер — групами по 4, термін — ММ/РР, CVV — лише цифри
  form.elements.cardnumber.addEventListener('input', (e) => {
    e.target.value = e.target.value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
  });
  form.elements.cardexp.addEventListener('input', (e) => {
    const d = e.target.value.replace(/\D/g, '').slice(0, 4);
    e.target.value = d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d;
  });
  form.elements.cardcvv.addEventListener('input', (e) => {
    e.target.value = e.target.value.replace(/\D/g, '').slice(0, 3);
  });

  function showError(field, text) {
    form.querySelector(`[data-error="${field}"]`).textContent = text;
    form.elements[field].closest('.field').classList.toggle('has-error', Boolean(text));
  }

  form.addEventListener('input', (event) => {
    if (allRules[event.target.name]) showError(event.target.name, '');
  });

  // ----- Оформлення замовлення -----
  form.addEventListener('submit', (event) => {
    event.preventDefault();

    let valid = true;
    let firstBad = null;
    const activeRules = isCardPayment() ? allRules : rules;
    for (const field of Object.keys(activeRules)) {
      const error = activeRules[field](form.elements[field].value.trim());
      showError(field, error);
      if (error && valid) firstBad = form.elements[field];
      if (error) valid = false;
    }
    if (!valid) {
      firstBad.focus();
      return;
    }

    const totals = getTotals();
    const orderNumber = 'CF-' + Date.now().toString().slice(-7);

    const order = {
      number: orderNumber,
      date: new Date().toISOString(),
      customer: {
        fullname: form.elements.fullname.value.trim(),
        phone: form.elements.phone.value.trim(),
        email: form.elements.email.value.trim(),
        city: form.elements.city.value.trim(),
        address: form.elements.address.value.trim(),
      },
      payment: form.elements.payment.value,
      promoCode,
      items: cart,
      totals,
    };

    // Поки немає сервера — зберігаємо замовлення в браузері
    try {
      const orders = JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
      orders.push(order);
      localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    } catch {
      // localStorage недоступний — просто продовжуємо
    }

    saveCart([]); // очищаємо кошик
    form.hidden = true;
    document.getElementById('order-number').textContent = orderNumber;
    doneEl.hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  renderTotals();
});
