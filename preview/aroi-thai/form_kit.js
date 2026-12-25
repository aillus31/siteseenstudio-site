/* Quote form kit for Site Seen Studio previews (Dec 24, 2026). No libraries.
   <form data-kit> around it, then per field:
     <label for="ph">Phone</label>
     <input id="ph" name="phone" type="tel" inputmode="tel" autocomplete="tel" data-check="phone" required>
   data-check: phone, email, name (or leave it off and use data-need="Tell us the town" on a required field).
   Style .kit-err (message), [aria-invalid="true"] (field) and .is-ok (right answer) to match the site.
   Your own send code: form.addEventListener('kit:ok', e => ...e.detail is the answers...).
   While a real request runs, call form.kitBusy(true, 'Sending') and then form.kitBusy(false). Never show steps that aren't happening. */
(function () {
  const digits = v => { let d = v.replace(/\D/g, ''); if (d.length > 10 && d[0] === '1') d = d.slice(1); return d; };
  const pretty = d => d.length > 10 ? d : d.length > 6 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : d.length > 3 ? `(${d.slice(0, 3)}) ${d.slice(3)}` : d;
  const checks = {
    phone: v => { const n = digits(v).length; return !n ? 'Add a phone number so we can reach you.' : n < 10 ? `That number is ${10 - n} digit${n === 9 ? '' : 's'} short.` : n > 10 ? 'That number has too many digits.' : ''; },
    email: v => !v ? 'Add an email so we can reach you.' : !v.includes('@') ? 'That email is missing the @.' : !/^\S+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? 'Check the part after the @, like gmail.com.' : '',
    name: v => v ? '' : 'Add your name.'
  };
  function problem(f) {
    const v = f.value.trim();
    if (!v && !f.required) return '';
    if (checks[f.dataset.check]) return checks[f.dataset.check](v);
    return !v && f.required ? (f.dataset.need || 'This one is needed.') : '';
  }
  function show(f, msg) {
    let e = document.getElementById(f.id + '-err');
    if (!e) {
      e = Object.assign(document.createElement('p'), { id: f.id + '-err', className: 'kit-err' });
      e.setAttribute('aria-live', 'polite');
      f.after(e);
      f.setAttribute('aria-describedby', ((f.getAttribute('aria-describedby') || '') + ' ' + e.id).trim());
    }
    e.textContent = msg; e.hidden = !msg;
    msg ? f.setAttribute('aria-invalid', 'true') : f.removeAttribute('aria-invalid');
    f.classList.toggle('is-ok', !msg && !!f.value.trim());
  }
  function formatPhone(f) {
    const at = f.selectionStart, before = f.value.slice(0, at).replace(/\D/g, '').length, end = at === f.value.length;
    const raw = f.value.replace(/\D/g, ''), d = digits(f.value), cut = raw.length - d.length;
    f.value = pretty(d);
    if (end) return;
    let need = Math.max(0, before - cut), i = 0;
    while (need && i < f.value.length) if (/\d/.test(f.value[i++])) need--;
    f.setSelectionRange(i, i);
  }
  document.querySelectorAll('form[data-kit]').forEach(form => {
    form.noValidate = true;
    const fields = [...form.querySelectorAll('input,select,textarea')].filter(f => f.id && !/radio|checkbox|hidden/.test(f.type));
    fields.forEach(f => {
      let seen = false;                                   // no message until they have left the field once
      f.addEventListener('blur', () => { if (f.value.trim() || seen) { seen = true; show(f, problem(f)); } });
      f.addEventListener('input', ev => {
        if (f.dataset.check === 'phone' && !/^delete/.test(ev.inputType || '')) formatPhone(f);
        if (seen || !problem(f)) show(f, problem(f));     // the message goes the moment it's fixed
      });
      f.kitTouch = () => { seen = true; const p = problem(f); show(f, p); return p; };
    });
    const btn = form.querySelector('[type=submit]'), label = btn && btn.innerHTML;
    form.kitBusy = (on, text) => { if (!btn) return; btn.disabled = on; btn.setAttribute('aria-busy', on); btn.innerHTML = on ? (text || 'Sending') : label; };
    form.addEventListener('submit', ev => {
      ev.preventDefault();
      const bad = fields.filter(f => f.kitTouch());
      if (bad.length) { bad[0].focus(); bad[0].scrollIntoView({ block: 'center' }); return; }
      form.dispatchEvent(new CustomEvent('kit:ok', { detail: Object.fromEntries(new FormData(form)) }));
    });
  });
})();
