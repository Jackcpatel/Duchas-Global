{
/* Categories, the words that lead to them, and their form fields. */
const C = {
  engineering: { name: 'Engineering goods', re: /gear|bearing|shaft|piston|bolt|nut\b|nuts\b|screw|fasten|cast|forg|valve|flange|spare|auto ?part|spring|bush|tool|metal|steel|alumin|brass|pipe|weld/i, core: ['Product', 'Material or grade'], f: [
    ['Product', 'text', 'Spur gear'], ['Material or grade', 'text', 'EN8, 20MnCr5, SS 316'], ['Size or drawing number', 'text', 'Drawing DG-104, module 3'], ['Tolerance or standard', 'text', 'ISO 1328 grade 7'], ['Surface finish', 'text', 'Zinc plated'], ['Packing', 'text', 'Wooden crate']] },
  agri: { name: 'Agri commodities', re: /grain|rice|wheat|maize|corn|pulse|lentil|chana|chickpea|seed|moringa|cotton|onion|garlic|agri|flour|millet|soy|guar|psyllium|neem|sugar|tea|coffee|nut kernel|cashew|peanut|groundnut/i, core: ['Product', 'Grade or quality'], f: [
    ['Product', 'text', 'Moringa leaf powder'], ['Grade or quality', 'text', 'Food grade, 80 mesh'], ['Moisture limit', 'text', '7% max'], ['Residue or microbial limits', 'text', 'As per EU limits'], ['Packing', 'text', '25 kg bags'], ['Certificates your market needs', 'text', 'Phytosanitary, organic']] },
  spices: { name: 'Spices', re: /spice|turmeric|chil|pepper|cumin|coriander|cinnamon|cassia|cardamom|clove|ginger|fenugreek|fennel|masala|curry|nutmeg|mustard/i, core: ['Spice', 'Form'], f: [
    ['Spice', 'text', 'Turmeric'], ['Form', 'select', ['Whole', 'Ground', 'Crushed', 'Blend', 'Other']], ['Quality marker', 'text', 'Curcumin 3% min, ASTA 80'], ['Mesh size', 'text', '60 mesh'], ['Residue or microbial limits', 'text', 'As per EU limits, steam sterilised'], ['Packing', 'text', '25 kg bags, 500 g retail']] },
  pharma: { name: 'Pharmaceuticals', re: /pharma|tablet|capsule|medicine|drug|syrup|api\b|excipient|vitamin|supplement|nutra|ointment|antibiotic|paracetamol|vaccine/i, core: ['Product and strength', 'Dosage form'], f: [
    ['Product and strength', 'text', 'Paracetamol 500 mg'], ['Dosage form', 'select', ['Tablet', 'Capsule', 'Liquid', 'Injection', 'Cream or ointment', 'Raw material (API)', 'Supplement', 'Other']], ['Standard', 'select', ['Not sure', 'IP', 'BP', 'USP', 'Ph. Eur.']], ['Is it registered in your country?', 'select', ['Yes', 'No', 'In process', 'Not sure']], ['Your import licence', 'text', 'Held, or in process'], ['Pack size', 'text', '10 x 10 blister']] },
  surgical: { name: 'Surgical equipment', re: /surg|scissor|forcep|glove|syringe|needle|hospital|medical|dressing|bandage|scalpel|catheter|mask|suture|gauze|stethoscope/i, core: ['Product', 'Sterile or non-sterile'], f: [
    ['Product', 'text', 'Mayo scissors, 17 cm'], ['Sterile or non-sterile', 'select', ['Sterile', 'Non-sterile', 'Not sure']], ['Material', 'text', 'Stainless steel, nitrile'], ['Sizes', 'text', 'M and L'], ['Approval your market needs', 'text', 'CE, ISO 13485'], ['Packing', 'text', 'Box of 100']] },
  machinery: { name: 'Machinery', re: /machin|motor|pump|gearbox|compressor|conveyor|mixer|packag|generator|crusher|press\b|lathe|cnc|boiler|dryer|mill\b|blower|fan\b/i, core: ['Machine', 'Capacity or output'], f: [
    ['Machine', 'text', 'Three-phase induction motor'], ['Capacity or output', 'text', '7.5 kW, 1440 rpm'], ['Power supply', 'text', '415 V, 50 Hz, 3 phase'], ['What it will do', 'text', 'Drive a conveyor'], ['Approval your market needs', 'text', 'CE, IE3'], ['Spares and installation', 'text', '2 years of spares']] },
  electronics: { name: 'Electronics', re: /electron|pcb|circuit|chip|cable|harness|led\b|transformer|connector|capacitor|sensor|switch|battery|charger|solar|inverter|relay|wire/i, core: ['Product or part number', 'Rating'], f: [
    ['Product or part number', 'text', 'Control board, rev C'], ['Rating', 'text', '24 V DC, 5 A'], ['Files you can send', 'select', ['Gerber and BOM', 'Drawing', 'Sample', 'None yet']], ['Operating conditions', 'text', '-20 to 70 °C, IP65'], ['Approval your market needs', 'text', 'CE, RoHS'], ['Packing', 'text', 'Anti-static trays']] },
  chemicals: { name: 'Chemicals', re: /chemical|solvent|\bacid\b|caustic|soda\b|surfactant|adhesive|additive|dye\b|dyes\b|titanium|zinc oxide|polymer|chloride|sulphate|sulfate/i, core: ['Product', 'Grade or purity'], f: [
    ['Product', 'text', 'Zinc oxide'], ['Grade or purity', 'text', '99.5% min'], ['CAS number', 'text', '1314-13-2'], ['Used for', 'text', 'Rubber compounding'], ['Packing', 'text', '25 kg bags'], ['Documents your market needs', 'text', 'SDS, COA']] },
  other: { name: 'Something else', re: /$^/, core: ['Product', 'Specification'], f: [
    ['Product', 'text', ''], ['Used for', 'text', ''], ['Specification', 'area', 'Grade, size, purity, standard or drawing number'], ['Packing', 'text', ''], ['Certificates your market needs', 'text', '']] }
};
const keys = Object.keys(C);
const form = enquiry(C, 'engineering', {});

/* ---------- the box: it stays, and its goods, the words and the colour change ---------- */
const says = $$('.tell'), goods = $$('#goods img'), stops = $$('.stop'), show = $('#show'), stage = $('#stage'), box = $('#box');
const order = says.map(s => s.dataset.k), tint = k => says[Math.max(0, order.indexOf(k))].style.getPropertyValue('--bg');
const load = k => { const g = goods.find(g => g.dataset.k === k); if (g && g.dataset.src) { g.src = g.dataset.src; delete g.dataset.src; } return g; };
let at = 0, filled = 'mix';
function fill(k) {                                        // change what is in the box
  if (k === filled) return; filled = k; const g = load(k);
  goods.forEach(x => x.classList.remove('on')); stage.style.setProperty('--bg', tint(k));
  if (!calm) { box.classList.remove('hop'); void box.offsetWidth; box.classList.add('hop'); }
  (g.decode ? g.decode().catch(() => {}) : Promise.resolve()).then(() => { if (filled === k) g.classList.add('on'); });
}
function turn(i) {                                        // roll the words to category i
  if (i !== at) { says.forEach((s, n) => { s.classList.toggle('on', n === i); s.classList.toggle('next', n > i); }); at = i; }
  fill(i ? order[i] : wanted() || 'mix'); load(order[i + 1]);
}
const name = $('#name'), match = v => v ? keys.find(k => C[k].re.test(v)) || 'other' : '';
const wanted = () => { const k = match(name.value.trim()); return order.includes(k) ? k : ''; };
name.oninput = () => { const k = match(name.value.trim()); $('#nameHint').textContent = !k ? '' : k === 'other' ? 'Not on our list. Send it anyway.' : C[k].name; if (!at) fill(wanted() || 'mix'); };
$('#nameForm').onsubmit = e => { e.preventDefault(); const v = name.value.trim(), k = match(v); if (k) { form.setType(k); form.setField(C[k].f[0][0], v); } wear(); toForm(); };
says.forEach((s, n) => s.classList.toggle('next', n > 0));
function look() {
  const y = innerHeight * .45; let i = 0; stops.forEach((s, n) => { if (s.getBoundingClientRect().top < y) i = n; }); turn(i);
  $('#top').classList.toggle('on', show.getBoundingClientRect().bottom < 60);
}
addEventListener('scroll', look, { passive: true }); addEventListener('resize', look);
/* the form wears the colour of the chosen category */
const wear = () => { const k = $('#f-cat').value, c = order.includes(k) ? tint(k) : '#f7b183'; root.style.setProperty('--shade', c); root.style.setProperty('--on', readable(c)); };
$('#f-cat').addEventListener('change', wear); $$('[data-type]').forEach(a => a.addEventListener('click', wear)); wear(); look();
}
