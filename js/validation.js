// Клиентская проверка формы заявки. Сообщения выводятся в DOM, без alert().
document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('#order-form');
  if (!form) return;
  const status = document.querySelector('#form-status');
  const fields = {
    name: form.querySelector('[name="name"]'),
    email: form.querySelector('[name="email"]'),
    phone: form.querySelector('[name="phone"]'),
    agreement: form.querySelector('[name="agreement"]')
  };

  function showError(field, message) {
    const error = form.querySelector(`[data-error-for="${field.name}"]`);
    field.setAttribute('aria-invalid', 'true');
    if (error) error.textContent = message;
  }

  function clearError(field) {
    const error = form.querySelector(`[data-error-for="${field.name}"]`);
    field.removeAttribute('aria-invalid');
    if (error) error.textContent = '';
  }

  Object.values(fields).forEach(field => {
    if (!field) return;
    field.addEventListener('input', () => clearError(field));
    field.addEventListener('change', () => clearError(field));
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    let isValid = true;
    const name = fields.name.value.trim();
    const email = fields.email.value.trim();
    const phone = fields.phone.value.trim();

    Object.values(fields).forEach(field => { if (field) clearError(field); });
    if (name.length < 2) { showError(fields.name, 'Введите имя (не менее 2 символов).'); isValid = false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      showError(fields.email, 'Введите корректный e-mail.'); isValid = false;
    }
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 15) {
      showError(fields.phone, 'Телефон должен содержать от 10 до 15 цифр.'); isValid = false;
    }
    if (!fields.agreement.checked) { showError(fields.agreement, 'Необходимо согласие на обработку данных.'); isValid = false; }

    if (!isValid) {
      if (status) { status.textContent = 'Проверьте поля, отмеченные ошибками.'; status.className = 'form-status form-status--error'; }
      return;
    }

    const submitButton = form.querySelector('[type="submit"]');
    if (submitButton) { submitButton.disabled = true; submitButton.textContent = 'Отправка…'; }
    // Имитация успешной отправки: серверная часть в рамках КР4 не требуется.
    window.setTimeout(() => {
      if (status) { status.textContent = `Спасибо, ${name}! Заявка подготовлена. Мы свяжемся с вами.`; status.className = 'form-status form-status--success'; }
      form.reset();
      if (submitButton) { submitButton.disabled = false; submitButton.textContent = 'Отправить заявку'; }
    }, 500);
  });
});
