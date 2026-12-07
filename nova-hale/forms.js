// Brief form: per-field messages, a summary on submit and a success state.
// Demo only: nothing is sent anywhere.

const MESSAGES = {
  name: { valueMissing: 'Please tell me your name.' },
  email: {
    valueMissing: 'I need an email address to reply to.',
    typeMismatch: 'That email looks incomplete, for example name@studio.com.',
  },
  type: { valueMissing: 'Choose the kind of project, even if it is a rough fit.' },
  message: {
    valueMissing: 'A sentence or two about the project is enough.',
    tooShort: 'A little more, please: at least 20 characters.',
  },
};

function messageFor(field) {
  const v = field.validity;
  const set = MESSAGES[field.name] || {};
  if (v.valid) return '';
  if (v.valueMissing) return set.valueMissing || 'This field is needed.';
  if (v.typeMismatch) return set.typeMismatch || 'Please check the format.';
  if (v.tooShort) return set.tooShort || 'This is a little short.';
  return 'Please check this field.';
}

export function initBriefForms() {
  document.querySelectorAll('form[data-form]').forEach((form) => {
    const done = document.getElementById(form.dataset.done);
    const summary = form.querySelector('.form-error');
    const fields = [...form.querySelectorAll('input, select, textarea')];
    const touched = new Set();

    const show = (field) => {
      const msg = messageFor(field);
      const out = document.getElementById(`${field.id}-error`);
      if (out) {
        out.textContent = msg;
        out.hidden = !msg;
      }
      if (msg) field.setAttribute('aria-invalid', 'true');
      else field.removeAttribute('aria-invalid');
      return !msg;
    };

    fields.forEach((field) => {
      field.addEventListener('blur', () => {
        if (field.value.trim() !== '' || touched.has(field)) { touched.add(field); show(field); }
      });
      field.addEventListener('input', () => { if (touched.has(field)) show(field); });
      field.addEventListener('change', () => { if (touched.has(field)) show(field); });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      fields.forEach((f) => touched.add(f));
      const invalid = fields.filter((f) => !show(f));
      if (invalid.length) {
        summary.textContent = invalid.length === 1
          ? 'One thing to fix before sending.'
          : `${invalid.length} things to fix before sending.`;
        summary.hidden = false;
        invalid[0].focus();
        return;
      }
      summary.hidden = true;
      const first = (form.elements.name.value || '').trim().split(/\s+/)[0];
      done.querySelector('[data-done-name]').textContent = first ? `, ${first}` : '';
      form.hidden = true;
      done.hidden = false;
      done.focus();
    });

    done.querySelector('[data-form-reset]').addEventListener('click', () => {
      form.reset();
      touched.clear();
      fields.forEach((f) => {
        f.removeAttribute('aria-invalid');
        const out = document.getElementById(`${f.id}-error`);
        if (out) out.hidden = true;
      });
      done.hidden = true;
      form.hidden = false;
      form.elements.name.focus();
    });
  });
}
