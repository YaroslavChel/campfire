// ===== Сторінка контактів: форма зворотного зв'язку =====
// Перевіряє поля й показує повідомлення про успіх.
// Повідомлення зберігаються в localStorage (поки немає сервера).
// Щоб надсилати на пошту, у функції submitMessage() замініть збереження на fetch() до вашого сервера.

const MESSAGES_KEY = 'campfire-messages';

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('feedback-form');
  const successEl = document.getElementById('form-success');

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  // Правила перевірки: повертають текст помилки або порожній рядок
  const rules = {
    name: (v) => (v.length < 2 ? 'Введіть ім’я (мінімум 2 символи)' : ''),
    email: (v) => (!EMAIL_RE.test(v) ? 'Введіть коректну електронну пошту' : ''),
    message: (v) => (v.length < 10 ? 'Повідомлення занадто коротке (мінімум 10 символів)' : ''),
  };

  function showError(field, text) {
    form.querySelector(`[data-error="${field}"]`).textContent = text;
    form.elements[field].closest('.field').classList.toggle('has-error', Boolean(text));
  }

  function validate() {
    let valid = true;
    for (const field of Object.keys(rules)) {
      const error = rules[field](form.elements[field].value.trim());
      showError(field, error);
      if (error) valid = false;
    }
    return valid;
  }

  // Збереження повідомлення
  function submitMessage(data) {
    try {
      const all = JSON.parse(localStorage.getItem(MESSAGES_KEY)) || [];
      all.push({ ...data, date: new Date().toISOString() });
      localStorage.setItem(MESSAGES_KEY, JSON.stringify(all));
    } catch {
      // localStorage недоступний — просто показуємо успіх
    }
  }

  // Прибираємо помилку, коли людина починає виправляти поле
  form.addEventListener('input', (event) => {
    const field = event.target.name;
    if (rules[field]) showError(field, '');
    successEl.hidden = true;
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!validate()) return;

    submitMessage({
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim(),
      message: form.elements.message.value.trim(),
    });

    form.reset();
    successEl.hidden = false;
  });
});
