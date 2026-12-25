{
const P = window.PIGMENTS, R = window.RESINS;
const world = i => { const [fam, name, , , , , shade, tint] = P[i]; return { i, title: (fam + ' ' + name).toUpperCase(), shade, tint, type: ratio(shade, tint) < 1.7 ? INK : shade }; };

/* ---------- pigment state: one shade colours the whole site ---------- */
const first = P.findIndex(p => p[1] === '170');
const fams = [...new Set(P.map(p => p[0]))];
const star = { Red: '170', Orange: '13', Yellow: '183', Green: '7', Blue: '15:1', Violet: '23' };
const starOf = f => P.findIndex(p => p[0] === f && p[1] === star[f]);
let cur = -1, gl = null;
const strips = P.map(p => { const i = el('i'); i.style.setProperty('--c', p[6]); $('#strips').append(i); return i; });
const slider = $('#shade');

function pick(i, from) {
  if (i === cur) return;
  const old = cur; cur = i;
  const w = world(i), p = P[i];
  root.style.setProperty('--shade', w.shade); root.style.setProperty('--tint', w.tint);
  root.style.setProperty('--on', readable(w.shade)); root.style.setProperty('--fg', readable(w.tint));
  strips.forEach((s, k) => { const d = Math.abs(k - i); s.className = d < 3 ? 'n' + d : ''; });
  slider.value = i; slider.setAttribute('aria-valuetext', 'Pigment ' + p[0] + ' ' + p[1]);
  $('#sName').textContent = 'Pigment ' + p[0] + ' ' + p[1];
  $('#sData').replaceChildren(...[['C.I. No.', p[2]], ['Light, inks', p[3]], ['Weather, paints', p[4]], ['Heat, paints', p[5] + ' °C']].map(([a, b]) => el('div', {}, el('dt', { textContent: a }), el('dd', { textContent: b }))));
  $('.fall b').textContent = w.title;
  if (gl) gl.go(w, old < 0);
}
let chosen = -1;                                         // the visitor's own pick, kept for the rest of the page
slider.oninput = () => { chosen = +slider.value; pick(chosen); };

/* ---------- hero: one small shader, no 3D library ----------
   Two ray-traced pictures of the same powder heap, lit from the left and from the right,
   are mixed as the pointer moves, then coloured with the chosen pigment. */
function hero() {
  const cv = $('#gl'), g = cv.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
  if (!g) return null;
  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;varying vec2 v;
uniform sampler2D L,Rr,TA,TB;uniform vec2 res;uniform float k,mx;uniform vec4 heap;
uniform vec3 bA,tA,sA,bB,tB,sB;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
vec3 ground(vec3 b,vec3 t,vec3 s,sampler2D T){
  vec3 c=mix(b,b*b*1.02+.0,.10*(1.-v.y));
  return mix(c,t,texture2D(T,v).a);}
vec3 powder(vec3 s,vec3 b,float l){
  vec3 dark=s*s*mix(.16,.42,l)+s*.05;
  vec3 c=mix(dark,s,smoothstep(.05,.62,l));
  return mix(c,mix(s,min(b*1.06+.03,1.),.62),smoothstep(.55,.98,l));}
void main(){
  vec2 px=v*res;
  vec2 o=vec2(heap.x+heap.z*.5,heap.y+heap.w*.42);
  float R=length(res);
  float d=length(px-o)/R+(fb(px/R*7.)-.5)*.34+(fb(px/R*46.)-.5)*.05;
  float e=mix(-.32,1.08,k);
  float grain=(h(floor(px*.7))-.5);
  float inn=smoothstep(e+.012,e-.012,d+grain*.055);
  float band=smoothstep(e-.30,e-.02,d+grain*.12)*inn;
  vec3 cA=ground(bA,tA,sA,TA),cB=ground(bB,tB,sB,TB);
  cB=mix(cB,sB*(.72+.5*fb(px/R*30.)),band*(1.-step(.999,k)));
  vec2 q=(px-heap.xy)/heap.zw;
  vec4 a=vec4(0.);float l=0.;
  if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec2 uv=vec2(q.x,1.-q.y);vec4 x=texture2D(L,uv),y=texture2D(Rr,uv);a=mix(x,y,mx);l=a.a>.01?a.r/max(a.a,.001):0.;a.a*=smoothstep(0.,.05,q.x)*smoothstep(1.,.95,q.x);}
  vec3 pc=mix(powder(sA,bA,l),powder(sB,bB,l),inn);
  vec3 c=mix(cA,cB,inn);
  c=mix(c,pc,a.a);
  gl_FragColor=vec4(c,1.);}`;
  const PV = 'attribute vec4 a;attribute vec2 b;uniform vec2 res;uniform float t,sz;uniform vec4 heap;varying float al;varying float li;void main(){vec2 o=heap.xy+heap.zw*vec2(.5+a.x*.16,.44+abs(a.x)*-.05);float s=t*b.y;vec2 q=o+heap.w*(a.yz*s-vec2(0.,1.05)*s*s);al=smoothstep(1.6,.7,s)*step(.001,t);li=a.w;gl_Position=vec4(q/res*2.-1.,0.,1.);gl_PointSize=b.x*sz;}';
  const PF = 'precision mediump float;varying float al;varying float li;uniform vec3 s,b;void main(){vec2 p=gl_PointCoord-.5;float r=length(p);if(r>.5)discard;vec3 c=mix(s*s*.6+s*.1,mix(s,b,.35),smoothstep(-.4,.5,-p.x-p.y+li*.5));gl_FragColor=vec4(c,al*smoothstep(.5,.4,r));}';
  const prog = (a, b) => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, a], [g.FRAGMENT_SHADER, b]]) { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(x)); g.attachShader(p, x); } g.linkProgram(p); return p; };
  const A = prog(VS, FS), B = prog(PV, PF), U = (p, n) => g.getUniformLocation(p, n);
  const u = {}; for (const n of ['L', 'Rr', 'TA', 'TB', 'res', 'k', 'mx', 'heap', 'bA', 'tA', 'sA', 'bB', 'tB', 'sB']) u[n] = U(A, n);
  const w = {}; for (const n of ['res', 't', 'sz', 'heap', 's', 'b']) w[n] = U(B, n);
  const quad = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, quad); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  const N = innerWidth < 900 ? 700 : 1700, dat = new Float32Array(N * 6), rnd = Math.random;
  for (let i = 0; i < N; i++) { const an = (rnd() - .5) * 2.5, sp = .5 + rnd() ** 2 * 1.9; dat.set([rnd() * 2 - 1, Math.sin(an) * sp * 1.25, Math.cos(an) * sp, rnd(), 1.4 + rnd() ** 5 * 11, .75 + rnd() * .6], i * 6); }
  const pts = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, pts); g.bufferData(g.ARRAY_BUFFER, dat, g.STATIC_DRAW);
  const tex = unit => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + unit); g.bindTexture(g.TEXTURE_2D, t); for (const [a, b] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, b); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); return t; };
  const T = [tex(0), tex(1), tex(2), tex(3)];
  const up = (unit, src, flip) => { g.activeTexture(g.TEXTURE0 + unit); g.bindTexture(g.TEXTURE_2D, T[unit]); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, flip); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src); };

  let W = 1, H = 1, D = 1, heap = [0, 0, 1, 1], a = null, b = null, t0 = 0, busy = false, mx = .22, wantMx = .22, seen = true, ready = 0;
  const tc = el('canvas'), c2 = tc.getContext('2d');
  function word(txt) {                                   // the giant shade name, fitted to the screen
    tc.width = W; tc.height = H; c2.clearRect(0, 0, W, H);
    const wide = innerWidth > 900, box = W - 2 * Math.max(W * .04, 18 * D), top = ($('#top').offsetHeight + 8) * D, maxH = wide ? Math.max(H * .2, Math.min(H * .44, (Math.min(leadTop(), $('.spec').getBoundingClientRect().top - cv.getBoundingClientRect().top) - 14) * D - top)) : H * .2;
    c2.font = '800 200px "Archivo C","Arial Narrow",Impact,sans-serif';
    const full = c2.measureText(txt).width, cap = 200 * .69, sy = Math.min(maxH / cap, box / full * 1.3), sx = Math.min(box / full, sy * 1.5);
    const gap = (box / sx - full) / Math.max(1, txt.length - 1);          // short names spread out instead of stretching
    c2.save(); c2.translate((W - box) / 2, top + cap * sy); c2.scale(sx, sy); c2.fillStyle = '#000';
    [...txt].forEach((ch, i) => c2.fillText(ch, c2.measureText(txt.slice(0, i + 1)).width - c2.measureText(ch).width + gap * i, 0)); c2.restore(); return tc;
  }
  const leadTop = () => $('.lead').getBoundingClientRect().top - cv.getBoundingClientRect().top;
  function size() {
    const r = cv.getBoundingClientRect(); D = Math.min(devicePixelRatio || 1, innerWidth > 900 ? 1.75 : 2);
    W = cv.width = Math.max(1, Math.round(r.width * D)); H = cv.height = Math.max(1, Math.round(r.height * D)); g.viewport(0, 0, W, H);
    if (innerWidth > 900) { const x0 = $('.lead').getBoundingClientRect().right - 14, x1 = $('.spec').getBoundingClientRect().left - 4, hw = Math.min((x1 - x0) * D / .99, H * 1.14), hh = hw * .56; heap = [(x0 + x1) / 2 * D - hw / 2, 92 * D, hw, hh]; }
    else { const lt = leadTop(), free = lt - ($('.spec').getBoundingClientRect().bottom - r.top), hw = Math.min(W * 1.42, Math.max(free, 150) / .8 / .56 * D), hh = hw * .56; heap = [W / 2 - hw / 2, H - (lt - 4) * D, hw, hh]; }
    if (b) { if (a) up(2, word(a.title), true); up(3, word(b.title), true); }
    draw(performance.now());
  }
  const DUR = 1500;
  function draw(now) {
    if (!b || ready < 1) return;
    const k = a ? clamp((now - t0) / DUR) : 1, ease = 1 - (1 - k) ** 2.2;
    mx += (wantMx - mx) * (calm ? 1 : .09);
    g.disable(g.BLEND); g.useProgram(A); g.bindBuffer(g.ARRAY_BUFFER, quad); g.enableVertexAttribArray(0); g.disableVertexAttribArray(1); g.bindAttribLocation(A, 0, 'p');
    const la = g.getAttribLocation(A, 'p'); g.enableVertexAttribArray(la); g.vertexAttribPointer(la, 2, g.FLOAT, false, 0, 0);
    g.uniform1i(u.L, 0); g.uniform1i(u.Rr, 1); g.uniform1i(u.TA, 2); g.uniform1i(u.TB, 3); g.uniform2f(u.res, W, H); g.uniform1f(u.k, k >= 1 ? 1 : ease); g.uniform1f(u.mx, mx); g.uniform4fv(u.heap, heap);
    const o = a || b; g.uniform3fv(u.bA, rgb(o.tint)); g.uniform3fv(u.tA, rgb(o.type)); g.uniform3fv(u.sA, rgb(o.shade)); g.uniform3fv(u.bB, rgb(b.tint)); g.uniform3fv(u.tB, rgb(b.type)); g.uniform3fv(u.sB, rgb(b.shade));
    g.drawArrays(g.TRIANGLES, 0, 3);
    if (a && k < 1 && !calm) {
      g.enable(g.BLEND); g.blendFunc(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA); g.useProgram(B); g.bindBuffer(g.ARRAY_BUFFER, pts);
      const x = g.getAttribLocation(B, 'a'), y = g.getAttribLocation(B, 'b'); g.enableVertexAttribArray(x); g.enableVertexAttribArray(y); g.vertexAttribPointer(x, 4, g.FLOAT, false, 24, 0); g.vertexAttribPointer(y, 2, g.FLOAT, false, 24, 16);
      g.uniform2f(w.res, W, H); g.uniform1f(w.t, k * 1.9); g.uniform1f(w.sz, D); g.uniform4fv(w.heap, heap); g.uniform3fv(w.s, rgb(b.shade)); g.uniform3fv(w.b, rgb(b.tint)); g.drawArrays(g.POINTS, 0, N);
    }
    if (k >= 1) a = null;
  }
  function loop(now) { draw(now); if (seen && (a || Math.abs(wantMx - mx) > .003)) requestAnimationFrame(loop); else busy = false; }
  const kick = () => { if (!busy && seen) { busy = true; requestAnimationFrame(loop); } };
  const load = (unit, src) => new Promise((ok, no) => { const im = new Image(); im.onload = () => { up(unit, im, false); ok(); }; im.onerror = no; im.src = src; });
  const sm = innerWidth * Math.min(devicePixelRatio || 1, 2) < 1100 ? '-s' : '';
  load(0, `assets/powder-l${sm}.webp`).then(() => { up(1, el('canvas', { width: 1, height: 1 }), false); ready = 1; mx = wantMx = 0; draw(performance.now()); return load(1, `assets/powder-r${sm}.webp`); })
    .then(() => { ready = 2; wantMx = .3; kick(); }).catch(() => root.classList.add('nogl'));
  if (matchMedia('(hover:hover)').matches) $('#hero').addEventListener('pointermove', e => { if (ready > 1) { wantMx = clamp(e.clientX / innerWidth * 1.3 - .15); kick(); } });
  new IntersectionObserver(x => { seen = x[0].isIntersecting; if (seen) { draw(performance.now()); kick(); } }).observe(cv);
  cv.addEventListener('webglcontextlost', () => root.classList.add('nogl'));
  document.fonts.load('800 40px "Archivo C"').then(size, () => {});
  const ro = new ResizeObserver(size); ro.observe(cv);
  return { go(s, instant) { if (b && !instant && !calm) { a = b; up(2, word(a.title), true); t0 = performance.now(); } b = s; up(3, word(b.title), true); if (calm || instant) draw(performance.now()); kick(); } };
}
try { gl = hero(); } catch (e) { console.error(e); }
if (!gl) { root.classList.add('nogl'); }
const flat = () => { if (root.classList.contains('nogl')) $('.fall img').src = 'assets/powder-l-s.webp'; };
flat(); new MutationObserver(flat).observe(root, { attributeFilter: ['class'] });

/* ---------- resin finder ---------- */
const uses = [['Wood', /\bwood/i], ['Vehicle refinish', /refinish|automo|auto (body )?paint|car /i], ['Plastic and FRP', /\bplastic\b|FRP/], ['Metal', /\bmetals?\b|galvanised/i], ['Stoving enamel', /stoving/i], ['NC lacquer', /NC lacquer/], ['Road marking', /road/i], ['Tile and concrete', /tile|concrete/i]];
function use(k) {
  const hit = R.filter(r => uses[k][1].test(r[3])), show = hit.slice(0, 5);
  $$('#uses button').forEach((b, i) => b.setAttribute('aria-pressed', i === k));
  $('#count').textContent = hit.length === 1 ? '1 grade fits' : hit.length > 5 ? `${hit.length} grades fit, 5 shown` : `${hit.length} grades fit`;
  $('#grades').replaceChildren(...show.map(r => el('li', {}, el('b', { textContent: r[1] }), el('span', { className: 'fam', textContent: r[0] }), el('span', { textContent: 'NVM ' + r[2] + (r[2] === '-' ? '' : '%') }), el('a', { href: '#enquiry', textContent: 'Ask', ariaLabel: 'Ask about ' + r[1], onclick: () => { form.setType('resin'); form.setField('Resin family', r[0]); form.setField('Grade', r[1]); } }))));
}
uses.forEach(([n], i) => $('#uses').append(el('button', { type: 'button', textContent: n, onclick: () => use(i) })));
use(0);

/* ---------- paint plant capacity ---------- */
const cap = [['Thinners', 150, 'KL'], ['Paint and primer', 130, 'KL'], ['Clears', 40, 'KL'], ['PU activator', 40, 'KL'], ['Epoxy activator', 15, 'KL'], ['Putty and filler', 25, 'MT']];
const capC = ['Blue', 'Red', 'Orange', 'Yellow', 'Violet', 'Green'].map(f => P[starOf(f)][6]);
cap.forEach(([n, v, x], i) => { const bar = el('i'); bar.style.setProperty('--w', v / 1.5 + '%'); bar.style.setProperty('--c', capC[i]); $('#cap').append(el('div', {}, el('span', { textContent: n }), bar, el('b', { textContent: v + ' ' + x }))); });

/* ---------- 48 hours: one strip of colour per hour ---------- */
const hourBars = Array.from({ length: 48 }, (_, i) => { const b = el('i'); b.style.setProperty('--c', P[Math.round(i * 49 / 47)][6]); $('#bars').append(b); return b; });

/* ---------- journey: flat pictures placed with the same projection they were rendered with ---------- */
const K = .42, SN = .5, CS = .8660254, BASE = 9, UN = 28;
const proj = (x, y, z) => [x + K * y, y * SN + z * CS + BASE];
const cam = $('.cam'), things = [];
const put = (src, box, z, more = {}) => { const e = more.el || el('img', { loading: 'lazy', decoding: 'async', alt: '', src: 'assets/' + src + '.webp' }); e.style.zIndex = z; cam.append(e); const o = { e, box, x: 0, y: 0, z: 0, ...more }; things.push(o); return o; };
const Q1 = 34, OFF = 128, Q2 = OFF + 2, HOME = OFF + 44, SY = 9.3, SLOT = 6.85, DECK = 2.4, BED = 1.23, SX = .3;
for (let i = 0; i < 46; i++) { const f = el('div', { className: 'foam' }); const w = 1 + (i * 37 % 10) / 4; put('', [0, w, 0, .06], 0, { el: f, x: 20 + (i * 61.7) % 118, y: -16 + (i * 23.3) % 62, z: 0 }); }
const ship = put('ship', [-20.5, 21.5, -4.2, 12.6], 1, { y: SY });
put('india', [-26, 50, -9, 19], 2); put('buyer', [-19, 66, -9, 19], 2, { x: OFF });
put('belt', [-3.4, 3.6, -1, 2], 3, { x: -5.7 });
const goods = [0, 1, 2, 3, 4, 5].map(i => put(['drum', 'sack', 'card'][i % 3], [[-.8, .9, -.5, 1.5], [-.9, 1, -.5, 1.1], [-.8, .9, -.5, 1.2]][i % 3], 4, { z: 1.25 }));
const t1 = put('truck', [-5, 7.2, -1.9, 4.2], 5), t1e = put('truckE', [-5, 7.2, -1.9, 4.2], 5), t2 = put('truck', [-5, 7.2, -1.9, 4.2], 5), t2e = put('truckE', [-5, 7.2, -1.9, 4.2], 5);
const kb = el('div', { className: 'kbox' }, el('img', { src: 'assets/box.webp', alt: '' })); kb.style.webkitMaskImage = kb.style.maskImage = 'url(assets/box.webp)';
const kbox = put('', [-3.6, 4, -.9, 3], 6, { el: kb }), klabel = put('', [0, 6, 0, 1.3], 7, { el: el('div', { className: 'klabel', innerHTML: '<svg viewBox="0 0 520 104" width="100%" height="100%" aria-hidden="true"><text x="0" y="88" textLength="520" lengthAdjust="spacingAndGlyphs" font-size="118" fill="currentColor">DUCHAS GLOBAL</text></svg>' }) });
const cables = [-1.5, 1.5].map(() => put('', [0, .08, 0, 1], 7, { el: el('div', { className: 'cable' }) }));
put('craneF', [24 - Q1, 46 - Q1, -3, 22], 8, { x: Q1 }); put('craneF', [24 - Q1, 46 - Q1, -3, 22], 8, { x: Q2 });
let un = 1, ww = 1;
const place = o => { const [a, b] = proj(o.x, o.y, o.z); o.e.style.transform = `translate3d(${(a + o.box[0]) * un}px,${-(b + o.box[2]) * un}px,0)`; };
function scale() {
  const r = $('#world').getBoundingClientRect(); un = r.height / UN; ww = r.width / un;
  things.forEach(o => { o.e.style.width = (o.box[1] - o.box[0]) * un + 'px'; o.e.style.height = (o.box[3] - o.box[2]) * un + 'px'; place(o); });
  klabel.e.style.width = 4.9 * un + 'px'; klabel.e.style.height = .98 * un + 'px'; lastT = -1; trip(tripT);
}
const capAt = [0, .13, .31, .46, .72, .87], caps = $$('#caps>div');
let tripT = 0, lastT = -1;
const show = (o, v) => o.e.style.visibility = v ? 'visible' : 'hidden';
function crane(u) {                                     // 0 on the truck, 1 on the deck
  const up = 8.2, z = u < .5 ? mix(BED, up, seg(u, .05, .38)) : mix(DECK, up, 1 - seg(u, .7, .97)); return [z, mix(0, SLOT, seg(u, .33, .75))];
}
function trip(t) {
  if (t === lastT) return; lastT = t;
  const d1 = seg(t, .11, .31) * Q1, u1 = clamp((t - .32) / .14), sail = seg(t, .47, .72), u2 = 1 - clamp((t - .73) / .13), d2 = seg(t, .87, 1);
  ship.x = mix(Q1, Q2, sail) + SX; place(ship);
  let x, y = 0, z = BED;
  if (t < .47) { x = d1; [z, y] = crane(u1); } else if (t < .73) { x = ship.x - SX; y = SLOT; z = DECK; } else { x = mix(Q2, HOME, d2); [z, y] = crane(u2); }
  t1.x = t1e.x = d1; t2.x = t2e.x = mix(Q2, HOME, d2); [t1, t1e, t2, t2e].forEach(place);
  show(t1, u1 < .05); show(t1e, u1 >= .05); show(t2, t > .73 && u2 < .05); show(t2e, !(t > .73 && u2 < .05));
  Object.assign(kbox, { x, y, z }); place(kbox);
  const [lx, ly] = proj(x, y - 1.2, z); klabel.e.style.transform = `translate3d(${(lx - 2.45) * un}px,${-(ly + .62) * un}px,0)`;
  const hook = (u1 > .02 && u1 < .99) || (t > .73 && u2 > .02 && u2 < .99);
  cables.forEach((c, i) => { show(c, hook); if (hook) { const [cx, top] = proj(x + (i ? 1.5 : -1.5), y, 12.4), [, bot] = proj(x, y, z + 2.5); c.e.style.height = Math.max(0, top - bot) * un + 'px'; c.e.style.transform = `translate3d(${cx * un}px,${-bot * un}px,0)`; } });
  goods.forEach((o, i) => { const k = (t / .1 * 2.2 + 6 - i) / 6 % 1; o.x = mix(-8.1, -1.6, k); place(o); show(o, t < .108); });
  const [cx] = proj(x, y * .5, 0), half = ww / 2, c = clamp(cx + 1.5, half - 25.6, Math.max(half, 193.5 - half));
  cam.style.transform = `translate3d(${(half - c) * un}px,0,0)`;
  let n = 0; capAt.forEach((a, i) => { if (t >= a) n = i; }); caps.forEach((e, i) => e.classList.toggle('on', i === n));
}

/* ---------- scroll ---------- */
const prog = s => { const r = s.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };
let famNow = -1, smooth = 0, ticking = false;
function onScroll() {
  const left = $('#hero').getBoundingClientRect().bottom < 180; $('#top').classList.toggle('on', left);
  const f = Math.min(fams.length - 1, Math.floor(prog($('#hero')) * fams.length * .999));
  if (left) { famNow = -1; pick(chosen >= 0 ? chosen : first); }
  else if (f !== famNow) { const back = famNow < 0 && cur >= 0; famNow = f; if (!back) pick(starOf(fams[f])); }
  const h = prog($('#source')), n = calm ? 48 : clamp(h * 1.25) * 48;
  hourBars.forEach((b, i) => b.style.transform = `scaleY(${clamp(n - i)})`); $('#hrs').textContent = Math.round(n) || 1;
  if (!calm) { const r = $('.tins').getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) $('.tins .full').style.transform = `translateY(${clamp((innerHeight - r.top) / (innerHeight + r.height)) * -13}%)`; }
  tripT = prog($('#delivery')); if (!ticking) { ticking = true; requestAnimationFrame(glide); }
}
function glide() { smooth = calm || Math.abs(tripT - smooth) < .0004 ? tripT : smooth + (tripT - smooth) * .14; trip(smooth); if (smooth !== tripT) requestAnimationFrame(glide); else ticking = false; }


/* ---------- enquiry form for this page ---------- */
const pigNames = P.map(p => 'Pigment ' + p[0] + ' ' + p[1]);
const grades = k => { const f = k['Resin family']; return R.filter(r => !f || f === 'Not sure' || r[0] === f).map(r => r[1]).concat('Not sure'); };
const form = enquiry({
  pigment: { name: 'Pigment', core: ['Pigment', 'Used in'], f: [
    ['Pigment', 'select', () => [...fams.map(x => [x, pigNames.filter((_, i) => P[i][0] === x)]), ['Not listed', ['Another pigment']]]],
    ['Used in', 'select', ['Printing inks', 'Paints and coatings', 'Plastics', 'Textiles', 'Other']],
    ['Light fastness needed', 'select', ['Not sure', '3 or more', '5 or more', '6 or more', '7 or more']],
    ['Heat it must survive', 'text', '200 °C'], ['Packing', 'text', '25 kg bags'], ['C.I. number or shade to match', 'text', 'C.I. 12475']] },
  resin: { name: 'Resin', core: ['Resin family', 'Used on'], f: [
    ['Resin family', 'select', () => [...new Set(R.map(r => r[0]))].concat('Not sure')], ['Grade', 'select', grades],
    ['Used on', 'text', 'Vehicle refinish, 2-pack PU'], ['Solids (NVM) needed', 'text', '58-62%'], ['Solvent or viscosity limits', 'text', 'Xylene, medium viscosity'], ['Packing', 'text', '200 kg drums']] },
  paint: { name: 'Paint', core: ['Type of coating', 'Surface'], f: [
    ['Type of coating', 'select', ['Automotive', 'Industrial and protective', 'Refinish', 'Specialty', 'Not sure']], ['Surface', 'text', 'Mild steel, ABS'],
    ['System', 'text', 'Epoxy primer, PU top coat'], ['Shade', 'text', 'RAL 5010'], ['Finish', 'select', ['Gloss', 'Semi-gloss', 'Matt', 'Metallic', 'Not sure']], ['Pack size', 'text', '4 L cans']] }
}, 'pigment', {
  match(m, type, kept) {
    if (type === 'pigment') {
      const i = pigNames.indexOf(kept.Pigment);
      if (i >= 0) { const p = P[i], sw = el('div', { className: 'sw' }, ...[[p[6], 'Full shade'], [p[7], 'Tint']].map(([c, n]) => { const s = el('i', { textContent: n }); s.style.setProperty('--c', c); s.style.setProperty('--t', readable(c)); return s; })); m.append(sw, el('b', { textContent: pigNames[i] + ' is in our range' }), 'We confirm stock with the quotation.'); }
      else if (kept.Pigment) m.append(el('b', { textContent: 'We will source it' }), 'Add the C.I. number or describe the shade.');
    } else if (type === 'resin') { const r = R.find(x => x[1] === kept.Grade); if (r) m.append(el('b', { textContent: r[1] + ' is in our range' }), `${r[3]}.`); }
  },
  changed(n, kept) { if (n === 'Resin family') { kept.Grade = ''; return true; } if (n === 'Pigment') { const i = pigNames.indexOf(kept.Pigment); if (i >= 0) { chosen = i; pick(i); } } }
});
$('#askShade').onclick = () => { chosen = cur; form.setType('pigment'); form.setField('Pigment', pigNames[cur]); };
/* a product chosen on another page */
try { const a = sessionStorage.getItem('ask'); if (a) { sessionStorage.removeItem('ask'); const i = pigNames.indexOf(a), r = R.find(x => x[1] === a); if (i >= 0) { chosen = i; form.setField('Pigment', a); } else if (r) { form.setType('resin'); form.setField('Resin family', r[0]); form.setField('Grade', a); } else if (a === 'paint' || a === 'resin') form.setType(a); } } catch { /* nothing to restore */ }

new ResizeObserver(scale).observe($('#world'));
addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);
onScroll(); if (cur < 0) pick(first); smooth = tripT; scale();
}
