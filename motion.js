/* Movement only. The page works without this file.
   1 liquid edges between sections   2 the earphone cable   3 tilting cards and bag   4 3D photos */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS = 'http://www.w3.org/2000/svg';
const svg = (tag, attrs, parent) => {
  const el = document.createElementNS(NS, tag);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  if (parent) parent.append(el);
  return el;
};
const pointer = { x: -999, y: -999 };
addEventListener('pointermove', (e) => { pointer.x = e.clientX; pointer.y = e.clientY; wake(); }, { passive: true });

/* ---------- 1. liquid edges: each edge is a row of points on springs ---------- */
const POINTS = 11;
const waves = $$('main > section, #creator, #journey, #contact').map((sec, n) => {
  const box = svg('svg', { class: 'wave', viewBox: '0 0 1000 100', preserveAspectRatio: 'none', 'aria-hidden': 'true' });
  const path = svg('path', {}, box);
  sec.prepend(box);
  // resting shape: a slow swell, different for every section
  const rest = Array.from({ length: POINTS }, (_, i) => 62 + 24 * Math.sin(i * 0.72 + n * 1.9));
  return { box, path, rest, y: [...rest], v: new Array(POINTS).fill(0), n };
});
function drawWave(w) {
  const step = 1000 / (POINTS - 1);
  let d = `M0 101V${w.y[0].toFixed(1)}`;
  for (let i = 0; i < POINTS - 1; i++) d += `C${(i + 0.5) * step} ${w.y[i].toFixed(1)} ${(i + 0.5) * step} ${w.y[i + 1].toFixed(1)} ${(i + 1) * step} ${w.y[i + 1].toFixed(1)}`;
  w.path.setAttribute('d', d + 'V101Z');
}
waves.forEach(drawWave);
function moveWaves(speed) {
  let busy = false;
  waves.forEach((w) => {
    const r = w.box.getBoundingClientRect();
    if (r.bottom < -80 || r.top > innerHeight + 80) return;
    const px = (pointer.x - r.left) / r.width * (POINTS - 1), py = (pointer.y - r.top) / r.height * 100;
    const near = py > -90 && py < 170;
    for (let i = 0; i < POINTS; i++) {
      let f = (w.rest[i] - w.y[i]) * 0.045;                                        // spring back
      f += ((w.y[i - 1] ?? w.y[i]) + (w.y[i + 1] ?? w.y[i]) - 2 * w.y[i]) * 0.06;  // pull on neighbours
      f -= speed * 0.055 * (0.6 + 0.4 * Math.sin(i * 1.7 + w.n));                  // scrolling sloshes it
      if (near) f += (py - w.y[i]) * 0.09 * Math.exp(-((i - px) ** 2) / 1.4);      // the pointer drags it
      w.v[i] = (w.v[i] + f) * 0.9;
      w.y[i] = Math.max(-45, Math.min(99, w.y[i] + w.v[i]));
      if (Math.abs(w.v[i]) > 0.03) busy = true;
    }
    drawWave(w);
  });
  return busy;
}

/* ---------- 2. earphone cable: leaves the bag, swaps sides at every edge, ends at the play button ---------- */
const cable = svg('svg', { id: 'cable', 'aria-hidden': 'true' }, document.body);
const lines = ['a', 'b'].map((c) => svg('path', { class: c }, cable));
const head = svg('circle', { r: 7 }, cable);
let samples = [], total = 0, drawn = 0;
function layCable() {
  const W = document.documentElement.clientWidth, top = scrollY;
  const at = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + top, b: r.bottom + top }; };
  const edge = Math.max(9, Math.min(26, W * 0.018)), bag = at($('#scanner')), plug = at($('#plug'));
  let side = 1, x = W - edge, d = `M${bag.x} ${bag.b - 14}`;
  waves.forEach((w, i) => {
    const y = w.box.parentElement.getBoundingClientRect().top + top;
    if (i === 0) d += `C${bag.x} ${bag.b + 60} ${x} ${y - 60} ${x} ${y + 60}`;
    else {
      const to = side > 0 ? edge : W - edge;
      d += `L${x} ${y - 70}C${x} ${y + 30} ${to} ${y - 60} ${to} ${y + 40}`;
      x = to; side = -side;
    }
  });
  const py = plug.y + 38;
  d += `L${x} ${py - 150}C${x} ${py} ${x} ${py} ${plug.x + (x > plug.x ? 44 : -44)} ${py}`;
  cable.style.height = document.body.scrollHeight + 'px';
  cable.setAttribute('height', document.body.scrollHeight);
  lines.forEach((l) => l.setAttribute('d', d));
  total = lines[0].getTotalLength();
  samples = [];
  let low = 0;
  for (let i = 0; i <= 500; i++) { const y = lines[0].getPointAtLength(total * i / 500).y; low = Math.max(low, y); samples.push(low); }
  drawn = Math.min(drawn, total);
  paintCable();
}
function paintCable() {
  lines.forEach((l) => { l.style.strokeDasharray = `${drawn} ${total + 20}`; });
  const p = lines[0].getPointAtLength(drawn);
  head.setAttribute('cx', p.x); head.setAttribute('cy', p.y);
}
function moveCable() {
  const end = scrollY + innerHeight >= document.body.scrollHeight - 4;
  const y = scrollY + innerHeight * 0.68;
  let i = samples.findIndex((s) => s > y);
  if (i < 0 || end || calm) i = 500;
  const goal = total * i / 500;
  drawn += (goal - drawn) * (calm ? 1 : 0.11);
  paintCable();
  return Math.abs(goal - drawn) > 1;
}
let laying;
new ResizeObserver(() => { clearTimeout(laying); laying = setTimeout(() => { layCable(); wake(); }, 120); }).observe(document.body);

/* ---------- one animation loop for everything; it sleeps when nothing moves ---------- */
let last = scrollY, speed = 0, running = false;
function wake() { if (!running) { running = true; requestAnimationFrame(tick); } }
function tick() {
  speed = speed * 0.75 + (scrollY - last) * 0.25;
  last = scrollY;
  let busy = moveCable();
  if (!calm) {
    busy = moveWaves(Math.max(-60, Math.min(60, speed))) || busy;
    document.documentElement.style.setProperty('--v', Math.max(-7, Math.min(7, -speed * 0.16)).toFixed(2));
    busy = moveFlow() || busy || Math.abs(speed) > 0.2;
  } else busy = moveFlow() || busy;
  if (busy) requestAnimationFrame(tick); else running = false;
}
addEventListener('scroll', wake, { passive: true });

/* ---------- 3. cards tilt, things in the bag shift by depth ---------- */
if (!calm && matchMedia('(hover: hover)').matches) {
  $$('.card, .tree').forEach((c) => {
    c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * 7 + 'deg');
      c.style.setProperty('--rx', (0.5 - (e.clientY - r.top) / r.height) * 7 + 'deg');
    });
    c.addEventListener('pointerleave', () => { c.style.setProperty('--ry', '0deg'); c.style.setProperty('--rx', '0deg'); });
  });
  const bag = $('#scanner');
  addEventListener('pointermove', (e) => {
    if (scrollY > innerHeight) return;
    const r = bag.getBoundingClientRect();
    bag.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    bag.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  }, { passive: true });
}

/* ---------- 4. 3D photos ----------
   To add a photo: copy a line. crop = which part to show [x, y, width, height], 0 to 1.
   near = what stands closer to the viewer, as ovals [centre x, centre y, radius x, radius y, height]. Leave it empty for a flat photo. */
const PHOTOS = [
  { src: 'assets/xhs-cover.webp', crop: [0, 0.04, 1, 0.75], near: [[0.39, 0.3, 0.19, 0.36, 0.7], [0.4, 1, 0.34, 0.5, 0.45]], href: 'https://xhslink.com/m/3FowPAoOYvh', cap: ['小红书：书包里究竟有什么，559 赞', 'Xiaohongshu: what is in my school bag, 559 likes'] },
  { src: 'assets/shopee-award.jpg', crop: [0.045, 0.1335, 0.862, 0.223], near: [[0.79, 0.52, 0.1, 0.46, 0.85], [0.42, 0.42, 0.3, 0.2, 0.4]], cap: ['Shopee Malaysia 宝藏内容大奖，奖品 DJI Osmo Pocket 4', 'Shopee Malaysia creator award. The prize: a DJI Osmo Pocket 4'] },
  { src: 'assets/starsight-poster.jpg', crop: [0, 0, 1, 1], near: [[0.56, 0.42, 0.13, 0.26, 0.8], [0.28, 0.82, 0.32, 0.16, 0.4]], href: 'https://starsightmy.vercel.app/', cap: ['StarSight：一张照片搭出的 3D 婚礼', 'StarSight: a 3D wedding from one photo'] },
  { say: ['包里到底<br>有什么？', 'What is really<br>in the bag?'], href: 'https://v.douyin.com/mgUn1rQCqwk/', cap: ['抖音：女大学生的翻包记', 'Douyin: a student empties her bag'] }
];
const flow = $('#flow');
let lang = document.documentElement.lang.startsWith('zh') ? 0 : 1;
let pos = 0, aim = 0, drag = null, tiltX = 0, tiltY = 0;

const VERT = 'attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;u.y=1.-u.y;gl_Position=vec4(p,0,1);}';
const FRAG = `precision mediump float;varying vec2 u;uniform sampler2D t;uniform vec4 crop;uniform vec2 tilt;uniform vec4 o1,o2;uniform vec2 h;
float depth(vec2 q){vec2 a=(q-o1.xy)/o1.zw,b=(q-o2.xy)/o2.zw;return h.x*exp(-dot(a,a)*dot(a,a))+h.y*exp(-dot(b,b)*dot(b,b));}
void main(){vec2 q=(u-.5)*.93+.5;vec2 s=q;for(int i=0;i<5;i++)s=q-tilt*(depth(s)-.3)*.06;gl_FragColor=texture2D(t,crop.xy+clamp(s,0.,1.)*crop.zw);}`;
function photo3d(shot, p) { // returns a function that redraws the photo for the current tilt
  const canvas = document.createElement('canvas');
  canvas.width = 1120; canvas.height = 630;
  const gl = canvas.getContext('webgl', { antialias: false });
  const img = new Image();
  img.src = p.src; img.alt = p.cap[lang];
  if (!gl) { shot.append(img); return () => {}; }
  shot.append(canvas);
  const prog = gl.createProgram();
  [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]].forEach(([type, code]) => {
    const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(prog, s);
  });
  gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'p');
  gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0);
  const u = (n) => gl.getUniformLocation(prog, n), a = p.near[0] || [0, 0, 1, 1, 0], b = p.near[1] || [0, 0, 1, 1, 0];
  gl.uniform4f(u('crop'), ...p.crop); gl.uniform4f(u('o1'), ...a.slice(0, 4)); gl.uniform4f(u('o2'), ...b.slice(0, 4)); gl.uniform2f(u('h'), a[4], b[4]);
  const tilt = u('tilt');
  let ready = false;
  const draw = (x, y) => { if (ready) { gl.uniform2f(tilt, x, y); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } };
  img.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
    ready = true; draw(tiltX, tiltY);
  };
  return draw;
}
const shots = PHOTOS.map((p) => {
  const el = document.createElement('div');
  el.className = 'shot' + (p.say ? ' say' : '');
  flow.append(el);
  return { el, p, draw: p.src ? photo3d(el, p) : null };
});
const N = shots.length;
const front = () => ((Math.round(aim) % N) + N) % N;
function caption() {
  const p = PHOTOS[front()], a = $('#flowLink');
  a.textContent = p.cap[lang];
  if (p.href) a.href = p.href; else a.removeAttribute('href');
  shots.forEach((s) => { if (s.p.say) s.el.innerHTML = s.p.say[lang]; });
}
function placeFlow() {
  shots.forEach(({ el, draw }, i) => {
    let off = (((i - pos) % N) + N) % N;
    if (off > N / 2) off -= N;
    const far = Math.min(Math.abs(off), 2), focus = Math.max(0, 1 - far);
    el.style.transform = `translate3d(${off * 46}%,0,${-far * 260}px) rotateY(${-off * 34 + tiltX * 16 * focus}deg) rotateX(${-tiltY * 12 * focus}deg)`;
    el.style.zIndex = Math.round(20 - far * 5);
    el.style.filter = `brightness(${1 - far * 0.32})`;
    el.style.opacity = far > 1.6 ? Math.max(0, (2 - far) / 0.4) : 1;
    if (draw && far < 1.5) draw(tiltX * focus - off * 0.8, tiltY * focus);
  });
}
function moveFlow() {
  const r = flow.getBoundingClientRect();
  if (r.bottom < -100 || r.top > innerHeight + 100) return false;
  let gx = 0, gy = 0;
  if (!calm) {
    const inside = pointer.y > r.top - 60 && pointer.y < r.bottom + 60 && pointer.x > 0;
    gx = inside ? Math.max(-1, Math.min(1, (pointer.x - r.left - r.width / 2) / (r.width / 2))) : Math.max(-1, Math.min(1, (r.top + r.height / 2 - innerHeight / 2) / innerHeight * 1.4)); // no mouse: scrolling tilts it
    gy = inside ? Math.max(-1, Math.min(1, (pointer.y - r.top - r.height / 2) / (r.height / 2))) : gx * 0.5;
  }
  const k = calm ? 1 : 0.13;
  tiltX += (gx - tiltX) * k; tiltY += (gy - tiltY) * k; pos += (aim - pos) * k;
  placeFlow();
  return Math.abs(gx - tiltX) + Math.abs(gy - tiltY) + Math.abs(aim - pos) > 0.004;
}
const turn = (n) => { aim = Math.round(aim) + n; caption(); wake(); };
$('#flowPrev').onclick = () => turn(-1);
$('#flowNext').onclick = () => turn(1);
flow.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, from: aim }; flow.setPointerCapture(e.pointerId); });
flow.addEventListener('pointermove', (e) => { if (drag) { aim = drag.from - (e.clientX - drag.x) / (flow.clientWidth * 0.45); wake(); } });
['pointerup', 'pointercancel'].forEach((n) => flow.addEventListener(n, () => { if (drag) { drag = null; aim = Math.round(aim); caption(); wake(); } }));
document.addEventListener('langchange', (e) => { lang = e.detail === 'zh' ? 0 : 1; caption(); });

caption(); placeFlow(); layCable(); wake();
