// ===== EDIT YOUR GREETINGS HERE =====
const DEFAULT_MESSAGE = "May your home always be filled with warmth, happiness, love and unforgettable moments. Wishing you a magical Christmas and a wonderful New Year!";
const FAMILY = {                     // special messages: ?name=Dad (the old ?to=dad works too)
  mom:     { name: "Mom",     message: DEFAULT_MESSAGE },
  dad:     { name: "Dad",     message: "Thank you for your strength, your patience and every warm hug. May the New Year bring you health, joy and time to rest. Merry Christmas!" },
  aizere:  { name: "Aizere",  message: DEFAULT_MESSAGE },
  arina:   { name: "Arina",   message: DEFAULT_MESSAGE },
  nikita:  { name: "Nikita",  message: DEFAULT_MESSAGE },
  adiya:   { name: "Adiya",   message: DEFAULT_MESSAGE },
  ayazhan: { name: "Ayazhan", message: DEFAULT_MESSAGE }
};
const NO_NAME = "to you";            // shown when the link has no name from the list
// ====================================

const params = new URLSearchParams(location.search);
const asked = (params.get("name") || params.get("to") || "").trim().toLowerCase();

const preset = Object.hasOwn(FAMILY, asked) ? FAMILY[asked] : null;
const person = preset || { name: NO_NAME, message: DEFAULT_MESSAGE };

const $ = id => document.getElementById(id);

$("name").textContent = person.name;
$("greet").textContent = preset ? `Merry Christmas, ${person.name}` : "Merry Christmas";
$("message").textContent = person.message;

document.title = $("greet").textContent;
const $ = id => document.getElementById(id);
$("name").textContent = person.name;
$("greet").textContent = preset ? `Merry Christmas, ${person.name}` : "Merry Christmas";
$("message").textContent = person.message;
document.title = $("greet").textContent;

const canvas = $("scene"), ctx = canvas.getContext("2d");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const density = Math.min(innerWidth, innerHeight) < 600 ? 0.6 : 1;
const TAU = Math.PI * 2, R = Math.random, rand = (a, b) => a + R() * (b - a);
const clamp = v => Math.max(0, Math.min(1, v));

// Timeline in seconds
const FLY = 1.2, BUILD = 4.4, GROW = 6.6, DONE = BUILD + GROW + 0.6;

// Glyph sprites: every character, in every colour, at 4 light levels
const CHARS = "#@%&*+=ox08;";
const COLORS = [[30,190,110],[130,230,120],[238,196,82],[235,45,55],[255,246,210],[235,80,220],[70,205,255]];
const [GREEN, LIME, GOLD, RED, WHITE, PINK, CYAN] = [0,1,2,3,4,5,6];
const sprites = COLORS.map(c => [0.3, 0.55, 0.85, 1.25].map(l => [...CHARS].map(ch => {
  const s = document.createElement("canvas"); s.width = s.height = 32;
  const g = s.getContext("2d"), col = `rgb(${c.map(v => Math.min(255, v * l))})`;
  g.font = "bold 22px Consolas, monospace"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = g.shadowColor = col; g.shadowBlur = l * 6;
  g.fillText(ch, 16, 17);
  return s;
})));

// ----- Procedural 3D model: every point knows when it lands -----
const points = [];
const add = (x, y, z, c, born, size = 0.038, lit = 1, fly = true) =>
  points.push({ x, y, z, c, born, size, lit, g: R() * CHARS.length | 0, a: Math.atan2(z, x), p: R() * TAU,
    fly: fly && { r: rand(0.25, 1.4), y: rand(0.1, 0.65), r1: Math.hypot(x, z), twist: rand(1.5, 3.5) } });
const polar = (r, a, y, ...rest) => add(Math.cos(a) * r, y, Math.sin(a) * r, ...rest);
const radius = h => 0.82 * Math.pow(1 - h, 0.9) * (1.24 - 0.55 * ((h * 8) % 1)) + 0.015;
const treeY = h => 0.24 + h * 1.72;
const when = h => BUILD + h * GROW + rand(0, 0.2);   // bottom layers land first

for (let i = 0; i < 7500 * density; i++) {          // foliage
  const h = Math.round((1 - Math.sqrt(R())) * 46) / 46, a = R() * TAU;
  const r = radius(h) * rand(0.78, 1) * (1 + 0.09 * Math.sin(a * 11 + h * 40));
  polar(r, a, treeY(h) - r * 0.08, R() < 0.22 ? LIME : R() < 0.06 ? GOLD : GREEN, when(h));
}
for (let i = 0; i < 220; i++) polar(0.09, R() * TAU, rand(0, 0.3), GOLD, rand(3.9, 4.6), 0.035, 0.35); // trunk
for (let i = 0; i < 46; i++) {                      // red and gold baubles
  const h = rand(0.02, 0.85), a = i * 2.4, born = when(h) + 0.4;
  for (let j = 0; j < 9; j++) polar(radius(h) + rand(-.015, .03), a + rand(-.03, .03) / radius(h), treeY(h) + rand(-.022, .022), i % 3 ? RED : GOLD, born, 0.036);
}
for (let i = 0; i < 650 * density; i++) {           // coloured light garland
  const h = i / (650 * density) * 0.92;
  polar(radius(h) * 1.04 + 0.015, h * TAU * 5, treeY(h) + rand(-.012, .012), [PINK, CYAN, GOLD, RED, WHITE][i % 5], when(h) + 0.5, 0.033, 0);
}
// golden platform: rings, blocks and spokes, drawn in a circular sweep
const swept = (r, a, size) => polar(r, a, 0, GOLD, 1 + (a % TAU) / TAU * 1.5 + r * 0.3, size, 0, false);
[1.72, 1.66, 1.42, 1.05, 0.98, 0.55].forEach(r => {
  for (let i = 0; i < r * 420 * density; i++) swept(r, R() * TAU, 0.032);
});
for (let k = 0; k < 24; k++) for (let i = 0; i < 55 * density; i++) swept(rand(1.17, 1.32), (k + rand(0, .6)) / 24 * TAU, 0.032);
for (let k = 0; k < 8; k++) for (let i = 0; i < 45 * density; i++) swept(rand(0.55, 0.98), k / 8 * TAU + rand(0, .03), 0.03);
// gift boxes with ribbons: [x, z, half-width, height, colour]
[[.72,.62,.14,.24,RED], [-.85,.4,.11,.18,PINK], [-.3,-.95,.15,.22,RED], [.95,-.35,.1,.15,CYAN]].forEach(([x, z, w, h, c], n) => {
  for (let i = 0; i < 420 * density; i++) {
    let u = rand(-1, 1), v = R(), face = R() * 5 | 0;
    const ribbon = Math.abs(u) < 0.18 ? GOLD : c, born = DONE - 1 + n * 0.2 + v * 0.3;
    if (face === 4) add(x + u * w, h, z + rand(-w, w), ribbon, born, 0.032);
    else add(x + (face < 2 ? u * w : face === 2 ? w : -w), v * h, z + (face > 1 ? u * w : face ? w : -w), ribbon, born, 0.032);
  }
  for (let i = 0; i < 60; i++) { const t = i / 60 * TAU; add(x + Math.sin(t) * w * .7, h + Math.abs(Math.sin(2 * t)) * .07, z, GOLD, DONE - .5 + n * .2, 0.028); }
});
// golden reindeer drawn as glowing lines: [x1, y1, x2, y2, depth]
const deer = [[-.22,.3,.14,.3,.05],[-.22,.3,.14,.3,-.05],[-.22,.3,-.18,.42,0],[-.18,.42,.12,.42,0],
  [-.22,.3,-.27,0,.06],[-.18,.3,-.14,0,-.06],[.14,.3,.11,0,.06],[.14,.3,.21,0,-.06],
  [.12,.42,.22,.62,0],[.14,.3,.27,.57,0],[.22,.62,.36,.56,0],[.36,.56,.27,.57,0],[-.22,.38,-.29,.46,0],
  [.22,.62,.14,.84,.04],[.17,.74,.08,.8,.04],[.19,.69,.27,.8,.04],[.23,.62,.34,.82,-.04],[.29,.73,.4,.77,-.04]];
deer.forEach(([x1, y1, x2, y2, d]) => {
  for (let i = 0; i <= 26; i++) { const t = i / 26; add(-.55 + x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, 1.02 + d, i % 3 ? GOLD : WHITE, DONE - .4 + t * .4, 0.036, 0); }
});

// ----- Snow, floating gold dust, gathering cloud, click sparks -----
let W, H, S, cx, cy;
const flakes = Array.from({ length: 2200 * density }, () => ({ x: R(), y: R(), r: R() ** 3 * 1.8 + 0.35, v: rand(.01, .045), p: R() * TAU }));
const dust = Array.from({ length: 110 }, () => ({ x: R(), y: R(), v: rand(.008, .025), p: R() * TAU }));
const motes = Array.from({ length: 420 * density | 0 }, () => ({ r: rand(0.1, 1.1), y: rand(0.08, 0.7), a: R() * TAU, v: rand(0.4, 1.4), c: R() < .5 ? GOLD : LIME, g: R() * CHARS.length | 0 }));
let sparks = [];
function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const top = document.querySelector("header").getBoundingClientRect().bottom, room = H - top - 64;
  S = Math.max(40, Math.min(W / 3.75, room / 3.05));
  cx = W / 2; cy = top + 1.17 * S + Math.max(0, (room - 3.05 * S) / 2);
}
addEventListener("resize", resize); resize(); document.fonts.ready.then(resize);

// ----- Camera -----
const PITCH = 0.29, CP = Math.cos(PITCH), SP = Math.sin(PITCH), DIST = 6;
let rot = -2.4, cos = 1, sin = 0;
function project(x, y, z) {
  const rx = x * cos - z * sin, rz = x * sin + z * cos, h = y - 1;
  const depth = rz * CP + h * SP, k = DIST / (DIST - depth);
  return [cx + rx * k * S, cy - (h * CP - rz * SP) * k * S, k, depth];
}
// position of a flying point, u = 0 (in the cloud) to 1 (in place)
function flight(p, u) {
  const e = 1 - (1 - u) ** 3, f = p.fly;
  const r = f.r + (f.r1 - f.r) * e, a = p.a - (1 - e) * f.twist;
  return project(Math.cos(a) * r, f.y + (p.y - f.y) * e, Math.sin(a) * r);
}

// ----- Interaction -----
let glow = 0, boost = 0, drag = null;
function celebrate() {
  boost = 1;
  const [x, y] = project(0, 1.3, 0);
  for (let i = 0; i < 900 * density; i++) {
    const a = R() * TAU, v = rand(40, Math.max(W, H) * 0.9);
    sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: rand(1.2, 3.5), c: R() < .8 ? GOLD : WHITE, g: R() * CHARS.length | 0 });
  }
  $("card").hidden = false; $("open").hidden = true; $("close").focus({ preventScroll: true });
}
function onTree(x, y) {
  const top = project(0, 2.06, 0)[1] - 24, bottom = project(0, 0.2, 0)[1] + 20;
  const t = (y - top) / (bottom - top);
  return t >= 0 && t <= 1 && Math.abs(x - cx) < 24 + t * 0.95 * S;
}
canvas.addEventListener("pointerdown", e => { drag = { x: e.clientX, moved: 0 }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener("pointermove", e => {
  canvas.classList.toggle("hot", onTree(e.clientX, e.clientY));
  if (!drag) return;
  const dx = e.clientX - drag.x; drag.x = e.clientX; drag.moved += Math.abs(dx); rot -= dx * 0.008;
});
canvas.addEventListener("pointerup", e => { if (drag && drag.moved < 8 && onTree(e.clientX, e.clientY)) celebrate(); drag = null; });
canvas.addEventListener("pointercancel", () => drag = null);
$("open").onclick = celebrate;
$("close").onclick = () => { boost = 0; $("card").hidden = true; $("open").hidden = false; };
addEventListener("keydown", e => { if (e.key === "Escape") $("close").onclick(); });

// ----- Animation -----
const buckets = Array.from({ length: 40 }, () => []);
let t = calm ? 20 : 0, last = performance.now();
function halo(x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, "transparent");
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function frame(now) {
  const dt = Math.max(0, Math.min((now - last) / 1000, 0.05)); last = now; t += dt;
  if (!drag) rot += dt * (calm ? 0.05 : 0.04 + 0.26 * clamp((t - DONE) / 2.5));
  cos = Math.cos(rot); sin = Math.sin(rot);
  glow += (boost - glow) * Math.min(1, dt * 2.5);
  const lit = clamp((t - 1) / 3), grown = clamp((t - BUILD) / GROW);
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
  halo(cx, project(0, 0, 0)[1], S * 2.2, `rgba(130,100,45,${lit * (0.24 + glow * 0.2)})`);
  halo(cx, cy, S * 1.3, `rgba(${40 + glow * 150},${110 + glow * 50},60,${grown * (0.2 + glow * 0.18)})`);

  ctx.fillStyle = "#e8efff";
  for (const f of flakes) {
    f.y = (f.y + f.v * dt) % 1;
    ctx.globalAlpha = 0.25 + f.r * 0.3;
    ctx.fillRect(f.x * W + Math.sin(t * .7 + f.p) * 9, f.y * H, f.r, f.r);
  }

  buckets.forEach(b => b.length = 0);
  const trails = [new Path2D(), new Path2D()];       // green, gold
  ctx.globalAlpha = 0.12;                            // alpha for the floor reflection
  for (let n = 0; n < points.length; n++) {
    const p = points[n], age = t - p.born;
    if (age < (p.fly ? -FLY : 0)) continue;
    const flying = p.fly && age < 0, u = 1 + age / FLY;
    const [x, y, k, depth] = flying ? flight(p, u) : project(p.x, p.y, p.z);
    if (flying && n % 2 === 0) {
      const tail = flight(p, Math.max(0, u - 0.09)), path = trails[p.c <= LIME ? 0 : 1];
      path.moveTo(tail[0], tail[1]); path.lineTo(x, y);
    }
    let light = 2;
    if (p.lit) light = Math.max(0, Math.min(3, Math.floor(1.6 - Math.cos(p.a + rot - 2.3) * -1.4 * p.lit + Math.sin(t * 3 + p.p) * 0.45 + glow)));
    else light = Math.sin(t * 4 + p.p) > 0.5 - glow ? 3 : 2;
    if (age >= 0 && age < 0.3) light = 3;            // flash on landing
    const color = glow > 0.3 && p.c <= LIME && p.p < glow * 2.5 ? GOLD : p.c;
    const img = sprites[color][light][p.g], size = Math.max(2.5, p.size * k * S * 1.35);
    buckets[Math.max(0, Math.min(39, (depth + 2) * 10 | 0))].push(img, x, y, size);
    if (!flying && p.fly && n % 4 === 0 && p.y < 1.3) {
      const m = project(p.x, -p.y * 0.45, p.z);
      ctx.drawImage(img, m[0] - size / 2, m[1] - size / 2, size, size);
    }
  }
  ctx.globalAlpha = 1;
  for (const b of buckets) for (let i = 0; i < b.length; i += 4) {
    const s = b[i + 3];
    ctx.drawImage(b[i], b[i + 1] - s / 2, b[i + 2] - s / 2, s, s);
  }

  ctx.globalCompositeOperation = "lighter";
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = "rgba(60,230,130,.35)"; ctx.stroke(trails[0]);
  ctx.strokeStyle = "rgba(255,200,80,.4)"; ctx.stroke(trails[1]);
  const cloud = clamp((t - 2.6) / 1) * (1 - clamp((t - DONE + 2) / 2));
  if (cloud > 0) for (const m of motes) {
    const a = m.a + t * m.v, [x, y] = project(Math.cos(a) * m.r, m.y + Math.sin(t * 2 + m.a) * .05, Math.sin(a) * m.r);
    ctx.globalAlpha = cloud * 0.8;
    ctx.drawImage(sprites[m.c][2][m.g], x - 4, y - 4, 8, 8);
  }
  ctx.globalAlpha = 1;
  if (grown > 0 && grown < 1) {                      // glowing ring that "prints" the tree
    ctx.strokeStyle = "#d8f59a88"; ctx.lineWidth = 2; ctx.beginPath();
    const r = radius(grown) + .12;
    for (let i = 0; i <= 48; i++) { const [x, y] = project(Math.cos(i / 48 * TAU) * r, treeY(grown), Math.sin(i / 48 * TAU) * r); ctx.lineTo(x, y); }
    ctx.stroke();
  }
  if (t > DONE) {                                    // star, with a burst of light as it arrives
    const age = t - DONE, flash = Math.max(0, 1 - age / 1.5);
    const [x, y] = project(0, 2.03, 0), r = S * (0.11 + Math.sin(t * 3) * 0.012 + glow * 0.05 + flash * 0.07) * Math.min(1, age * 1.5);
    halo(x, y, r * (3.5 + glow * 2 + flash * 6), "rgba(255,196,70,.55)");
    ctx.fillStyle = "#ffe9a0"; ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, d = i % 2 ? r * .42 : r; ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); }
    ctx.fill();
    ctx.fillRect(x - r * 2.4, y - .5, r * 4.8, 1); ctx.fillRect(x - .5, y - r * 2.4, 1, r * 4.8);
  }
  ctx.fillStyle = "#ffcf66";
  for (const d of dust) {
    d.y = (d.y - d.v * dt + 1) % 1;
    ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 2 + d.p);
    ctx.beginPath(); ctx.arc(d.x * W + Math.sin(t * .5 + d.p) * 20, d.y * H, 1.6, 0, TAU); ctx.fill();
  }
  sparks = sparks.filter(s => (s.life -= dt) > 0);
  for (const s of sparks) {
    s.vx *= 1 - dt * 1.1; s.vy = s.vy * (1 - dt * 1.1) + 45 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
    ctx.globalAlpha = Math.min(1, s.life);
    ctx.drawImage(sprites[s.c][3][s.g], s.x - 7, s.y - 7, 14, 14);
  }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);