// ===== PERSONALIZA AQUÍ =====
const FECHA_INICIO = new Date("2026-03-27T00:00:00"); // desde cuándo son novios
const CARTA = [
  "Para el amor de mi vida:",
  "Gracias por convertirte en mi lugar seguro.",
  "Hoy cumplimos 8 MESESOTES AMORR y estoy tan contento por acompañarte en tu vida, en serio, entre mas pasa el tiempo, es increible como más te amo, no tengo palabras para describir todo lo que siento por ti, solamente estoy para agradecerte cada minuto y segundo que dedicas para mi, estoy tan desesperado por crecer a tu lado y lograr todas nuestras metas y objetivos juntos; Creeme que tienes un novio que da absolutmante todo por ti y creo que aveces lo demuestro, 8 meses en realidad no son nada comparado a la eternidad que nos espera, gracias por hacerme feliz dia con dia, por apoyarme, por entenderme y por estar para mi, TE AMOOOO!!!.",
  "Quiero recordarte que soy la persona más afortunada por tenerte a mi lado, gracias por estos 8 meses otra vez. Te juro con mi vida que siempre estare para ti, te acompañare en cada momento malo o bueno que estes pasando pero siempre apoyandote con todas las ganas del mundo, se que saldremos adelante juntos y formaremos una familia y una vida hermosa mi amor; Perdon por los problemas de ultimamento pero es como todo, se habla, se arregla y todo mejora por amarnos de verdad, creeme que jamas me iré de tu lado y siempre estaré mi amor TE AMOOO!!",
  "Te adoroooo mi reina hermosaaaaa!!"
];
// ============================

const canvas = document.getElementById("arbol");
const ctx = canvas.getContext("2d");
const PALETA = ["#ff1744", "#ff4081", "#f50fa8", "#ff6f00", "#ffd600", "#ffea00", "#ff8a80", "#ff9e40", "#e040fb", "#ff5252"];
let W, H, ramas = [], hojas = [], caidos = [], finRamas = 0;
const inicio = performance.now();

function rng(s) { // aleatorio con semilla (el árbol no cambia al redimensionar)
  return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

function construir() {
  const r = canvas.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
  W = r.width; H = r.height;
  canvas.width = W * dpr; canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const rand = rng(11);
  ramas = []; hojas = []; finRamas = 0;

  // --- Forma de corazón de la copa ---
  const k = Math.min(W * 0.94 / 32, H * 0.64 / 29);
  const cx = W / 2, cy = H * 0.03 + 12 * k;
  const punto = (t, rr) => ({
    x: cx + rr * 16 * Math.pow(Math.sin(t), 3) * k,
    y: cy - rr * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * k
  });

  // --- Ramas: cada una se divide y termina dentro del corazón ---
  const topY = cy + 12 * k, base = Math.min(W * 0.02, H * 0.035);
  const objetivos = [];
  for (let i = 0; i < 34; i++) {
    const p = punto((i + rand() * 0.8) / 34 * Math.PI * 2, 0.55 + rand() * 0.37);
    if (p.y < topY - k) objetivos.push(p);
  }
  const centro = (G) => ({ x: G.reduce((a, p) => a + p.x, 0) / G.length, y: G.reduce((a, p) => a + p.y, 0) / G.length });
  function rama(x, y, x2, y2, w, ini, d, prof) {
    ramas.push({ x, y, x2, y2, w, ini, d, prof });
    finRamas = Math.max(finRamas, ini + d);
  }
  function crecer(x, y, G, ini, w) {
    const c = centro(G), ref = Math.atan2(c.y - y, c.x - x);
    const ang = (p) => { let a = Math.atan2(p.y - y, p.x - x) - ref;
      while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
    G.sort((p, q) => ang(p) - ang(q));
    const m = G.length >> 1;
    for (const sub of [G.slice(0, m), G.slice(m)]) {
      if (!sub.length) continue;
      const g = centro(sub), uno = sub.length === 1;
      const nx = uno ? g.x : x + (g.x - x) * 0.5 + (rand() - 0.5) * k * 2;
      const ny = uno ? g.y : y + (g.y - y) * 0.5 + (rand() - 0.5) * k * 2;
      const ws = Math.max(1.5, w * Math.sqrt(sub.length / G.length));
      const d = Math.max(350, Math.hypot(nx - x, ny - y) * 1.4);
      rama(x, y, nx, ny, ws, ini, d, 1);
      if (!uno) crecer(nx, ny, sub, ini + d, ws);
    }
  }
  rama(cx, H, cx, topY, base, 0, 1600, 0);
  crecer(cx, topY, objetivos, 1600, base * 0.9);

  // --- Hojas: la copa se llena en forma de corazón ---
  const esc = Math.max(0.55, Math.min(1.3, k / 16.5));
  const n = Math.round(Math.max(350, Math.min(1500, 1100 * esc * esc)));
  for (let i = 0; i < n; i++) {
    const rr = rand() < 0.3 ? 0.9 + rand() * 0.12 : Math.sqrt(rand()); // 30% marcan el borde
    const p = punto(rand() * Math.PI * 2, rr);
    hojas.push({
      x: p.x, y: p.y, s: (9 + rand() * 10) * esc, col: PALETA[Math.floor(rand() * PALETA.length)],
      fase: rand() * 6.28, ini: finRamas * 0.75 + rand() * 4000
    });
  }

  // --- Corazones que caen ---
  caidos = Array.from({ length: 10 }, () => nuevoCaido(true));
}

function nuevoCaido(primera) {
  const h = hojas[Math.floor(Math.random() * hojas.length)];
  return { x: h.x, y: primera ? -50 : h.y, s: h.s, col: h.col, v: 0.4 + Math.random() * 0.5,
           fase: Math.random() * 6, espera: primera ? Math.random() * 8000 : 0 };
}

function corazon(x, y, s, rot, color) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = color; ctx.beginPath();
  ctx.moveTo(0, s * 0.9);
  ctx.bezierCurveTo(-s * 1.2, s * 0.1, -s * 0.7, -s * 0.9, 0, -s * 0.35);
  ctx.bezierCurveTo(s * 0.7, -s * 0.9, s * 1.2, s * 0.1, 0, s * 0.9);
  ctx.fill(); ctx.restore();
}

const clamp = (v) => Math.max(0, Math.min(1, v));

function animar(ahora) {
  const t = ahora - inicio;
  ctx.clearRect(0, 0, W, H);

  // ramas creciendo
  ctx.lineCap = "round"; ctx.strokeStyle = "#1fa88a";
  for (const r of ramas) {
    const p = clamp((t - r.ini) / r.d);
    if (p <= 0) continue;
    ctx.lineWidth = r.w; ctx.beginPath(); ctx.moveTo(r.x, r.y);
    ctx.lineTo(r.x + (r.x2 - r.x) * p, r.y + (r.y2 - r.y) * p); ctx.stroke();
  }

  // hojas de corazón con movimiento
  ctx.globalAlpha = 0.92;
  for (const h of hojas) {
    const p = clamp((t - h.ini) / 900);
    if (p <= 0) continue;
    const e = 1 - Math.pow(1 - p, 3);
    corazon(h.x + Math.sin(t / 900 + h.fase) * 3, h.y + Math.cos(t / 1100 + h.fase) * 2,
            h.s * e, Math.sin(t / 700 + h.fase) * 0.4, h.col);
  }

  // corazones que caen
  if (t > finRamas + 4500) {
    for (let i = 0; i < caidos.length; i++) {
      const c = caidos[i];
      if (c.espera > 0) { c.espera -= 16; if (c.espera <= 0) Object.assign(c, nuevoCaido(false)); continue; }
      c.y += c.v; c.x += Math.sin(t / 600 + c.fase) * 0.6;
      if (c.y > H - 8) { caidos[i] = nuevoCaido(false); continue; }
      corazon(c.x, c.y, c.s, Math.sin(t / 500 + c.fase) * 0.6, c.col);
    }
  }
  ctx.globalAlpha = 1;
  requestAnimationFrame(animar);
}

// --- Texto que aparece letra por letra ---
const elTexto = document.getElementById("texto");
const completo = CARTA.join("\n\n");
let i = 0;
function escribir() {
  if (i > completo.length) return;
  elTexto.textContent = completo.slice(0, i++);
  const ult = completo[i - 2];
  setTimeout(escribir, ult === "\n" || ult === "." ? 450 : 55);
}
setTimeout(escribir, 1500);

// --- Contador ---
function contador() {
  const s = Math.max(0, Math.floor((Date.now() - FECHA_INICIO) / 1000));
  document.getElementById("tiempo").innerHTML =
    `<b>${Math.floor(s / 86400)}</b> días <b>${Math.floor(s / 3600) % 24}</b> horas ` +
    `<b>${Math.floor(s / 60) % 60}</b> minutos <b>${s % 60}</b> segundos`;
}
setInterval(contador, 1000); contador();

window.addEventListener("resize", construir);
construir();
requestAnimationFrame(animar);