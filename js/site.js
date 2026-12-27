/* Shared by every page: menu, cursor highlight, enquiry form. */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement;
const S = window.SITE;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const el = (tag, props = {}, ...kids) => { const e = document.createElement(tag); for (const k in props) k in e ? e[k] = props[k] : e.setAttribute(k, props[k]); e.append(...kids); return e; };

/* ---------- colour helpers ---------- */
const INK = '#0c1f18';
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const lum = h => { const c = rgb(h).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const readable = bg => ratio(bg, INK) >= ratio(bg, '#ffffff') ? INK : '#ffffff';

$$('[data-brochure]').forEach(a => a.href = (root.dataset.base || '') + S.brochure);
$$('[data-ask]').forEach(a => a.addEventListener('click', () => { try { sessionStorage.setItem('ask', a.dataset.ask); } catch { /* the form simply opens empty */ } }));

/* a link to the form goes straight there, however long the page is */
$$('a[href$="#enquiry"]').forEach(a => a.addEventListener('click', e => { const f = $('#enquiry'); if (!f || a.pathname !== location.pathname) return; e.preventDefault(); toForm(); }));
function toForm() { const f = $('#enquiry'), far = Math.abs(f.getBoundingClientRect().top) > innerHeight * 2; f.scrollIntoView({ behavior: far || calm ? 'instant' : 'smooth' }); }
/* open menus close when you click elsewhere */
document.addEventListener('click', e => $$('.drop[open]').forEach(d => { if (!d.contains(e.target) || e.target.closest('a')) d.open = false; }));
/* header */
{ const top = $('#top'), menu = $('#menu'); const f = () => top.classList.toggle('up', scrollY > 90); addEventListener('scroll', f, { passive: true }); f();
  if (menu) menu.addEventListener('click', e => { if (e.target.closest('a')) menu.open = false; }); }

/* ---------- enquiry form ---------- */
function enquiry(T, start, opt = {}) {
let type = start;
const kept = {};                                          // answers survive a change of product type
const idOf = n => 'd-' + n.toLowerCase().replace(/[^a-z]+/g, '-');
const options = list => [el('option', { value: '', textContent: 'Choose' }), ...list.map(o => Array.isArray(o) ? el('optgroup', { label: o[0] }, ...o[1].map(x => el('option', { value: x, textContent: x }))) : el('option', { value: o, textContent: o }))];
function build() {
  $('#fields').replaceChildren(...T[type].f.map(([n, kind, x]) => {
    const id = idOf(n), core = T[type].core.includes(n), v = typeof x === 'function' ? x(kept) : x;
    const i = kind === 'select' ? el('select', { id, name: n }, ...options(v)) : kind === 'area' ? el('textarea', { id, name: n, rows: 4, placeholder: v }) : el('input', { id, name: n, placeholder: v, autocomplete: 'off' });
    if (core) i.dataset.core = ''; if (kept[n]) i.value = kept[n];
    return el('label', kind === 'area' ? { className: 'wide' } : {}, n, i);
  }));
  status();
}
function setType(t) { type = t; $$('#types input').forEach(r => r.checked = r.value === t); if ($('#f-cat')) $('#f-cat').value = t; build(); }
function setField(n, v) { kept[n] = v; build(); }
if ($('#f-cat')) { $('#f-cat').append(...Object.entries(T).map(([k, t]) => el('option', { value: k, textContent: t.name }))); $('#f-cat').onchange = e => setType(e.target.value); }
else Object.entries(T).forEach(([k, t]) => $('#types').append(el('label', {}, el('input', { type: 'radio', name: 'type', value: k, id: 't-' + k, onchange: () => setType(k) }), t.name)));
const inputs = () => $$('#form input:not([type=radio]):not([name=dg-trap]),#form select:not(#f-cat),#form textarea');
function status() {
  const all = inputs().filter(i => i.name !== 'Notes'), full = all.filter(i => i.value.trim()), core = all.filter(i => 'core' in i.dataset), missing = core.filter(i => !i.value.trim());
  $('#fill').style.width = 100 * full.length / all.length + '%';
  $('#mText').textContent = missing.length ? (missing.length === core.length ? 'Complete it for a 48-hour quotation.' : 'Still needed: ' + missing.map(i => i.name.toLowerCase()).join(', ') + '.')
    : full.length < all.length ? 'Enough for a 48-hour quotation. Fill in the rest for a detailed one.' : 'Complete: detailed quotation in 48 hours.';
  const m = $('#match'); m.replaceChildren();
  if (opt.match) opt.match(m, type, kept);
  if (!m.childNodes.length) m.append(opt.empty || '');
}
$('#form').addEventListener('input', e => {
  const n = e.target.name; if (!n || n === 'type' || n === 'category') return;
  e.target.removeAttribute('aria-invalid'); $('#err').textContent = '';
  if (e.target.closest('#fields')) { kept[n] = e.target.value; if (opt.changed && opt.changed(n, kept)) { build(); $('#' + idOf(n)).focus(); return; } }
  status();
});
$$('[data-type]').forEach(a => a.addEventListener('click', () => { setType(a.dataset.type); if (a.dataset.item) setField(T[a.dataset.type].f[0][0], a.dataset.item); }));

$('#form').onsubmit = async e => {
  e.preventDefault();
  const name = $('#f-name'), mail = $('#f-email'), bad = [];
  if (!name.value.trim()) bad.push([name, 'your name']);
  if (!/^\S+@\S+\.\S+$/.test(mail.value.trim())) bad.push([mail, 'a valid email address']);
  [name, mail].forEach(i => i.toggleAttribute('aria-invalid', false)); bad.forEach(([i]) => i.setAttribute('aria-invalid', 'true'));
  if (bad.length) { $('#err').textContent = 'Please add ' + bad.map(b => b[1]).join(' and ') + ' so we can reply.'; bad[0][0].focus(); return; }
  $('#err').textContent = '';
  const details = [['Category', T[type].name], ...inputs().filter(i => i.value.trim()).map(i => [i.name, i.value.trim()])];
  const subject = (kept[T[type].f[0][0]] || T[type].name) + ' from ' + ($('#f-co').value.trim() || name.value.trim());
  const btn = $('#send'); btn.disabled = true; btn.textContent = 'Sending';
  let ok = false;
  if (S.formKey) try {                                    // no server needed: a form service emails the enquiry
    const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ access_key: S.formKey, from_name: 'Duchas Global website', subject: ($('#f-trap').value ? '[Possible spam] ' : '') + 'Enquiry: ' + subject, email: mail.value.trim(), ...Object.fromEntries(details.filter(d => d[0] !== 'Email')) }) });
    const j = await r.json().catch(() => null); ok = r.ok && !!j && j.success === true;
  } catch { /* shown below */ }
  if (!ok && S.formEndpoint) try {
    const r = await fetch(S.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ name: name.value.trim(), email: mail.value.trim(), subject, details, trap: $('#f-trap').value }) });
    const j = await r.json().catch(() => null); ok = r.ok && !!j && j.ok !== false;       // a page that only looks like success does not count
  } catch { /* shown below */ }
  btn.disabled = false; btn.textContent = 'Send specification';
  const box = $('#after'), text = details.map(d => d.join(': ')).join('\n'), missing = inputs().some(i => 'core' in i.dataset && !i.value.trim());
  box.replaceChildren();
  if (ok) box.append(el('h2', { textContent: 'We have your specification' }), el('p', { textContent: missing ? `Some basics are missing, so we will write to ${mail.value.trim()} first. The 48 hours start when the specification is complete.` : `Your quotation will reach ${mail.value.trim()} within 48 hours.` }), el('div', { className: 'row' }, el('button', { className: 'btn', type: 'button', textContent: 'Send another', onclick: back })));
  else {
    const row = el('div', { className: 'row' }, el('a', { className: 'btn', href: `mailto:${S.email}?subject=${encodeURIComponent('Enquiry: ' + subject)}&body=${encodeURIComponent(text)}`, textContent: 'Open in email' }));
    if (S.whatsapp) row.append(el('a', { className: 'btn', href: `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(text)}`, textContent: 'Send on WhatsApp' }));
    row.append(el('button', { className: 'btn line', type: 'button', textContent: 'Copy text', onclick: ev => navigator.clipboard.writeText(text).then(() => ev.target.textContent = 'Copied', () => ev.target.textContent = 'Select the text and copy it') }), el('button', { className: 'btn line', type: 'button', textContent: 'Back to the form', onclick: back }));
    box.append(el('h2', { textContent: 'Not sent yet. Email it instead.' }), el('p', { textContent: `The form could not reach our server. Send this to ${S.email}.` }), el('pre', { textContent: text }), row);
  }
  $('#form').hidden = true; box.hidden = false; box.focus();
};
function back() { $('#after').hidden = true; $('#form').hidden = false; }

setType(start);
return { setType, setField, kept };
}
