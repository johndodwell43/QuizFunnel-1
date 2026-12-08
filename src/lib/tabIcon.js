// Animated tab icon: the offer page's smiley face (same eyes and smile as .why-smile-face, viewBox 32x26)
// on a glossy Klyros-blue tile with a white trim. Loop: the eyes pop in, a light runs around the trim, the smile draws itself and bounces, a light sheen
// sweeps across with a sparkle, the eyes blink, then it holds and repeats.
// Frames are drawn once into PNG data URLs and cycled in <link rel="icon">. Visible tab ~14 fps;
// a background tab gets ~1 tick a second from the browser, so it jumps frames to keep moving.
// Reduced motion: one still frame.
const SIZE = 64;
const FRAMES = 44;
const HOLD = 12;
const SMILE = 'M5 14.5 Q16 27 27 14.5';
const SMILE_LEN = 30;

const clamp = (v) => Math.max(0, Math.min(1, v));
const seg = (i, a, b) => clamp((i - a) / (b - a));
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const backOut = (t) => { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

function drawFrame(ctx, i) {
  const s = SIZE;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, s, s);

  // tile: deep diagonal gradient
  roundRect(ctx, 0, 0, s, s, 17);
  const g = ctx.createLinearGradient(0, 0, s, s);
  g.addColorStop(0, '#4f8cff');
  g.addColorStop(0.55, '#2563eb');
  g.addColorStop(1, '#1736a8');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  ctx.clip();
  // soft top gloss
  const gl = ctx.createLinearGradient(0, 0, 0, s * 0.55);
  gl.addColorStop(0, 'rgba(255,255,255,0.28)');
  gl.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gl;
  ctx.fillRect(0, 0, s, s * 0.55);
  // sheen sweep (frames 20-29)
  const sw = seg(i, 20, 29);
  if (sw > 0 && sw < 1) {
    const x = -30 + sw * 124;
    const sh = ctx.createLinearGradient(x - 14, 0, x + 14, 0);
    sh.addColorStop(0, 'rgba(255,255,255,0)');
    sh.addColorStop(0.5, 'rgba(255,255,255,0.38)');
    sh.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.setTransform(1, 0, -0.45, 1, 14, 0);
    ctx.fillStyle = sh;
    ctx.fillRect(x - 14, 0, 28, s);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  // crisp white trim around the edge, plus a light that runs once around it (frames 8-30)
  roundRect(ctx, 1.5, 1.5, s - 3, s - 3, 15.5);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.stroke();
  const run = seg(i, 8, 30);
  if (run > 0 && run < 1) {
    const per = 4 * (s - 3) - 8 * 15.5 + 2 * Math.PI * 15.5;
    const len = 46, fade = Math.sin(run * Math.PI);
    ctx.setLineDash([len, per]);
    ctx.lineDashOffset = -run * per;
    ctx.lineWidth = 3;
    ctx.strokeStyle = `rgba(255,255,255,${0.55 + fade * 0.45})`;
    ctx.shadowColor = 'rgba(255,255,255,0.9)';
    ctx.shadowBlur = 6;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
  }
  ctx.restore();

  // face, with a soft shadow for depth
  const k = 1.5;
  const bounce = Math.sin(seg(i, 12, 19) * Math.PI) * 0.09;
  const ox = (s - 32 * k) / 2, oy = (s - 26 * k * (1 + bounce)) / 2 + 2.5;
  ctx.setTransform(k, 0, 0, k * (1 + bounce), ox, oy);
  ctx.shadowColor = 'rgba(6,18,64,0.45)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 1.5;
  ctx.fillStyle = '#fff';
  ctx.strokeStyle = '#fff';

  const pop = backOut(seg(i, 0, 6));
  const bl = seg(i, 32, 37);
  const blink = 1 - Math.sin(bl * Math.PI) * 0.85;
  if (pop > 0) {
    for (const x of [10.5, 21.5]) {
      ctx.beginPath();
      ctx.ellipse(x, 7 + (1 - blink) * 2.2, 2.7 * pop, Math.max(0.3, 4 * pop * blink), 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const d = easeOut(seg(i, 3, 13));
  if (d > 0) {
    ctx.lineWidth = 3.8;
    ctx.lineCap = 'round';
    ctx.setLineDash([SMILE_LEN * d, SMILE_LEN]);
    ctx.stroke(new Path2D(SMILE));
    ctx.setLineDash([]);
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.shadowColor = 'transparent';

  // sparkle that flashes as the sheen passes
  const sp = Math.sin(seg(i, 23, 31) * Math.PI);
  if (sp > 0.03) {
    const cx = 51, cy = 13, r = 2 + sp * 7;
    ctx.fillStyle = `rgba(255,255,255,${0.4 + sp * 0.6})`;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r); ctx.quadraticCurveTo(cx, cy, cx + r, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy + r); ctx.quadraticCurveTo(cx, cy, cx - r, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy - r);
    ctx.fill();
  }
}

export function startTabIcon(doc = document, win = window) {
  try {
    const canvas = doc.createElement('canvas');
    canvas.width = canvas.height = SIZE;
    const ctx = canvas.getContext('2d');
    if (!ctx || typeof Path2D === 'undefined') return;
    const frames = [];
    for (let i = 0; i < FRAMES; i++) { drawFrame(ctx, i); frames.push(canvas.toDataURL('image/png')); }
    let link = doc.querySelector('link[rel="icon"]');
    if (!link) { link = doc.createElement('link'); link.rel = 'icon'; doc.head.appendChild(link); }
    link.type = 'image/png';
    const still = win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still) { link.href = frames[FRAMES - 1]; return; }
    let i = 0;
    win.setInterval(() => {
      i = (i + (doc.hidden ? 5 : 1)) % (FRAMES + HOLD);
      link.href = frames[Math.min(i, FRAMES - 1)];
    }, 70);
  } catch (_) { /* keep the static icon */ }
}
