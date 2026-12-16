// Painting one dawn plate: a balloon regatta over a festival valley, drawn
// twice. The left twin is the true dawn; the right twin is Madame Vex's
// re-painting, with 13 objects changed. Every quadrant carries drawn
// content (sky traffic, village, patchwork fields, river, festival ground)
// so differences hide inside real objects, never in empty space.

const HUES = ['#e8452c', '#f28c28', '#f2c230', '#3fae5a', '#2c7fd4', '#8b4fc4'];
const CREAM = '#fff6e0';

function variantFor(diff, driftPhase) {
  const v = { hueShift: 0, countShift: 0, flip: 1, scale: 1, dx: 0, dy: 0, present: true };
  if (!diff) return v;
  if (diff.family === 'redyed') v.hueShift = 3;
  if (diff.family === 'miscounted') v.countShift = 2;
  if (diff.family === 'mirrored') v.flip = -1;
  if (diff.family === 'vanished') v.present = false;
  if (diff.family === 'resized') v.scale = 0.6;
  if (diff.family === 'drifted') { v.dx = 30 + driftPhase * 6; v.dy = -16; }
  return v;
}

function paintSky(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h * 0.62);
  g.addColorStop(0, '#8fd8f2'); g.addColorStop(0.55, '#cdeffd'); g.addColorStop(1, '#ffe9b8');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  // distant small balloons, festival traffic in every sky quadrant
  const spots = [[196, 118, '#f28c28'], [330, 150, '#3fae5a'], [452, 168, '#8b4fc4'], [36, 64, '#2c7fd4'], [262, 96, '#e8452c']];
  for (const [x, y, c] of spots) {
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.ellipse(x, y, 13, 16, 0, 0, 7); ctx.fill();
    ctx.fillStyle = CREAM; ctx.fillRect(x - 3, y - 16, 6, 32);
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(x - 5, y + 20, 10, 7);
    ctx.strokeStyle = 'rgba(90,60,30,.7)'; ctx.beginPath();
    ctx.moveTo(x - 8, y + 12); ctx.lineTo(x - 5, y + 20);
    ctx.moveTo(x + 8, y + 12); ctx.lineTo(x + 5, y + 20); ctx.stroke();
  }
  // birds
  ctx.strokeStyle = '#33506b'; ctx.lineWidth = 2;
  for (const [x, y] of [[160, 40], [186, 52], [404, 36], [64, 128]]) {
    ctx.beginPath(); ctx.arc(x - 6, y, 6, 3.4, 5.8); ctx.arc(x + 6, y, 6, 3.4, 5.8); ctx.stroke();
  }
}

function paintLand(ctx, w, h) {
  // hills
  ctx.fillStyle = '#7cc46a';
  ctx.beginPath(); ctx.moveTo(0, 206);
  for (let x = 0; x <= w; x += 50) ctx.quadraticCurveTo(x + 25, 168 + ((x * 7) % 23), x + 50, 200);
  ctx.lineTo(w, 250); ctx.lineTo(0, 250); ctx.fill();
  ctx.fillStyle = '#5da653';
  ctx.beginPath(); ctx.moveTo(0, 232);
  for (let x = 0; x <= w; x += 62) ctx.quadraticCurveTo(x + 31, 204 + ((x * 5) % 17), x + 62, 228);
  ctx.lineTo(w, 262); ctx.lineTo(0, 262); ctx.fill();
  // village rooftops row (backdrop; spire/roof/window objects sit in it)
  const roofs = ['#c4532e', '#a8432a', '#d4693a', '#b5502f'];
  for (let i = 0; i < 9; i++) {
    const x = 8 + i * 56, y = 224 + (i % 3) * 6;
    ctx.fillStyle = ['#fff1d6', '#ffe3ba', '#f7e8c8'][i % 3];
    ctx.fillRect(x, y, 44, 30);
    ctx.fillStyle = roofs[i % 4];
    ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x + 22, y - 16); ctx.lineTo(x + 47, y); ctx.fill();
    ctx.fillStyle = '#7a4a21';
    ctx.fillRect(x + 8, y + 10, 8, 10); ctx.fillRect(x + 28, y + 10, 8, 10);
    ctx.fillRect(x + 18, y + 16, 9, 14);
  }
  // patchwork fields
  const fields = ['#f2c230', '#8fd45e', '#e8a13c', '#6fbf73', '#f7d154', '#57a85e'];
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = fields[i];
    ctx.beginPath();
    ctx.moveTo(i * 86 - 10, 360); ctx.lineTo(i * 86 + 26, 272);
    ctx.lineTo(i * 86 + 92, 272); ctx.lineTo(i * 86 + 82, 360); ctx.fill();
    ctx.strokeStyle = 'rgba(90,70,20,.35)'; ctx.lineWidth = 1;
    for (let r = 0; r < 4; r++) {
      ctx.beginPath(); ctx.moveTo(i * 86 + 2 + r * 4, 292 + r * 18);
      ctx.lineTo(i * 86 + 84 - r * 2, 292 + r * 18); ctx.stroke();
    }
  }
  // river band with sparkle
  ctx.fillStyle = '#4db6e2';
  ctx.beginPath(); ctx.moveTo(0, 306);
  ctx.quadraticCurveTo(160, 292, 320, 304); ctx.quadraticCurveTo(430, 312, 500, 300);
  ctx.lineTo(500, 322); ctx.quadraticCurveTo(330, 334, 160, 324); ctx.quadraticCurveTo(60, 318, 0, 326);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const x = 18 + i * 42, y = 308 + (i % 3) * 5;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 16, y); ctx.stroke();
  }
  // festival ground strip + crowd
  ctx.fillStyle = '#f7e3ac'; ctx.fillRect(0, 334, w, 26);
  for (let i = 0; i < 26; i++) {
    const x = 12 + i * 19, y = 344 + (i % 2) * 7;
    ctx.fillStyle = HUES[i % 6];
    ctx.beginPath(); ctx.arc(x, y - 5, 3.4, 0, 7); ctx.fill();
    ctx.fillRect(x - 3, y - 2, 6, 8);
  }
}

// --- the 16 object painters. Each takes its home + Vex's variant. ---
const PAINTERS = {
  envelope(ctx, o, v) {
    const c = HUES[(o.hue + v.hueShift) % 6];
    const stripes = 5 + v.countShift;
    ctx.save(); ctx.translate(o.x + v.dx, o.y + v.dy); ctx.scale(v.flip * v.scale, v.scale);
    ctx.beginPath(); ctx.ellipse(0, 0, 40, 46, 0, 0, 7); ctx.clip();
    ctx.fillStyle = c; ctx.fillRect(-42, -48, 84, 96);
    ctx.fillStyle = CREAM;
    for (let i = 0; i < stripes; i++) ctx.fillRect(-42 + (84 / stripes) * i + 3, -48, 84 / stripes / 2.4, 96);
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(-15, -18, 13, 22, -0.4, 0, 7); ctx.fill();
    ctx.restore();
    ctx.save(); ctx.translate(o.x + v.dx, o.y + v.dy); ctx.scale(v.scale, v.scale);
    ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 0, 40, 46, 0, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-24, 38); ctx.lineTo(-9, 62); ctx.moveTo(24, 38); ctx.lineTo(9, 62); ctx.stroke();
    ctx.restore();
  },
  basket(ctx, o, v) {
    ctx.save(); ctx.translate(o.x + v.dx, o.y + v.dy); ctx.scale(v.flip * v.scale, v.scale);
    ctx.fillStyle = HUES[(o.hue + v.hueShift) % 6];
    ctx.beginPath(); ctx.moveTo(-16, -10); ctx.lineTo(16, -10); ctx.lineTo(12, 12); ctx.lineTo(-12, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(90,55,20,.8)'; ctx.lineWidth = 1.6;
    const slats = 4 + v.countShift;
    for (let i = 0; i < slats; i++) { ctx.beginPath(); ctx.moveTo(-14 + i * (28 / slats), -10); ctx.lineTo(-11 + i * (22 / slats), 12); ctx.stroke(); }
    ctx.fillStyle = '#33506b'; ctx.beginPath(); ctx.arc(-4, -15, 5, 0, 7); ctx.fill();
    ctx.fillStyle = '#e8452c'; ctx.beginPath(); ctx.arc(6, -14, 4.4, 0, 7); ctx.fill();
    ctx.restore();
  },
  burner(ctx, o, v) {
    ctx.save(); ctx.translate(o.x + v.dx, o.y + v.dy); ctx.scale(v.flip * v.scale, v.scale);
    ctx.fillStyle = '#5b6670'; ctx.fillRect(-7, 2, 14, 7);
    const flames = 1 + Math.max(0, v.countShift);
    for (let i = 0; i < flames; i++) {
      const fx = (i - (flames - 1) / 2) * 8;
      ctx.fillStyle = HUES[(1 + v.hueShift) % 6];
      ctx.beginPath(); ctx.moveTo(fx - 5, 3); ctx.quadraticCurveTo(fx, -16, fx + 5, 3); ctx.fill();
      ctx.fillStyle = '#ffe27a';
      ctx.beginPath(); ctx.moveTo(fx - 2.6, 3); ctx.quadraticCurveTo(fx, -8, fx + 2.6, 3); ctx.fill();
    }
    ctx.restore();
  },
  pennant(ctx, o, v) {
    ctx.save(); ctx.translate(o.x + v.dx, o.y + v.dy); ctx.scale(v.flip * v.scale, v.scale);
    ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-52, -14); ctx.quadraticCurveTo(0, 12, 52, -14); ctx.stroke();
    const flags = 7 + v.countShift;
    for (let i = 0; i < flags; i++) {
      const t = i / (flags - 1), x = -52 + t * 104, y = -14 + Math.sin(t * Math.PI) * 13;
      ctx.fillStyle = HUES[(i + o.hue + v.hueShift) % 6];
      ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.lineTo(x + 6, y); ctx.lineTo(x, y + 15); ctx.fill();
    }
    ctx.restore();
  },
  spire(ctx, o, v) {
    ctx.save(); ctx.translate(o.x + v.dx, o.y + v.dy); ctx.scale(v.flip * v.scale, v.scale);
    ctx.fillStyle = '#fff1d6'; ctx.fillRect(-13, 6, 26, 44);
    ctx.fillStyle = HUES[(4 + v.hueShift) % 6];
    ctx.beginPath(); ctx.moveTo(-16, 8); ctx.lineTo(0, -38); ctx.lineTo(16, 8); ctx.fill();
    ctx.strokeStyle = '#f2c230'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -46); ctx.lineTo(0, -34); ctx.moveTo(-5, -41); ctx.lineTo(5, -41); ctx.stroke();
    ctx.fillStyle = '#33506b';
    const wins = 2 + v.countShift;
    for (let i = 0; i < wins; i++) ctx.fillRect(-4, 14 + i * 13, 8, 9);
    ctx.fillStyle = '#e8452c';
    ctx.beginPath(); ctx.moveTo(0, -38); ctx.lineTo(15, -33); ctx.lineTo(0, -28); ctx.fill();
    ctx.restore();
  },
  windmill(ctx, o, v) {
    ctx.save(); ctx.translate(o.x + v.dx, o.y + v.dy); ctx.scale(v.flip * v.scale, v.scale);
    ctx.fillStyle = '#f7e8c8';
    ctx.beginPath(); ctx.moveTo(-13, 52); ctx.lineTo(-8, -6); ctx.lineTo(8, -6); ctx.lineTo(13, 52); ctx.fill();
    ctx.fillStyle = '#a8432a';
    ctx.beginPath(); ctx.moveTo(-11, -6); ctx.lineTo(0, -20); ctx.lineTo(11, -6); ctx.fill();
    const sails = 4 + v.countShift;
    ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 3;
    for (let i = 0; i < sails; i++) {
      const a = (i / sails) * Math.PI * 2 + 0.5;
      ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(Math.cos(a) * 30, -12 + Math.sin(a) * 30); ctx.stroke();
      ctx.fillStyle = HUES[(o.hue + v.hueShift) % 6];
      ctx.save(); ctx.translate(Math.cos(a) * 24, -12 + Math.sin(a) * 24); ctx.rotate(a);
      ctx.fillRect(0, -5, 13, 10); ctx.restore();
    }
    ctx.fillStyle = '#33506b'; ctx.beginPath(); ctx.arc(0, -12, 4.5, 0, 7); ctx.fill();
    ctx.restore();
  },
  boat(ctx, o, v) {
    ctx.save(); ctx.translate(o.x + v.dx, o.y + v.dy); ctx.scale(v.flip * v.scale, v.scale);
    ctx.fillStyle = HUES[(o.hue + v.hueShift) % 6];
    ctx.beginPath(); ctx.moveTo(-30, 6); ctx.lineTo(30, 6); ctx.lineTo(20, 18); ctx.lineTo(-20, 18); ctx.fill();
    ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(0, -30); ctx.stroke();
    ctx.fillStyle = CREAM;
    ctx.beginPath(); ctx.moveTo(2, -29); ctx.lineTo(2, 2); ctx.lineTo(24, 2); ctx.fill();
    ctx.fillStyle = '#e8452c';
    ctx.beginPath(); ctx.moveTo(-2, -29); ctx.lineTo(-2, 2); ctx.lineTo(-19, 2); ctx.fill();
    ctx.fillStyle = '#fff';
    const ports = 3 + v.countShift;
    for (let i = 0; i < ports; i++) { ctx.beginPath(); ctx.arc(-16 + i * (32 / ports), 11, 3, 0, 7); ctx.fill(); }
    ctx.restore();
  },
  bridge(ctx, o, v) {
    ctx.save(); ctx.translate(o.x + v.dx, o.y + v.dy); ctx.scale(v.flip * v.scale, v.scale);
    ctx.fillStyle = '#c9b18c';
    ctx.beginPath(); ctx.moveTo(-46, 16); ctx.quadraticCurveTo(0, -22, 46, 16);
    ctx.lineTo(46, 26); ctx.quadraticCurveTo(0, -8, -46, 26); ctx.fill();
    ctx.fillStyle = '#4db6e2';
    const arches = 2 + Math.max(0, v.countShift - 1);
    for (let i = 0; i < arches; i++) {
      const x = arches === 1 ? 0 : -22 + i * (44 / (arches - 1 || 1));
      ctx.beginPath(); ctx.ellipse(x, 18, 13, 11, 0, Math.PI, 0); ctx.fill();
    }
    ctx.strokeStyle = '#8a6f45'; ctx.lineWidth = 2;
    for (let i = 0; i < 7; i++) {
      const x = -42 + i * 14, y = -2 - Math.sin((i / 6) * Math.PI) * 12;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 9); ctx.stroke();
    }
    ctx.fillStyle = HUES[(o.hue + v.hueShift) % 6];
    ctx.beginPath(); ctx.arc(0, -18, 5, 0, 7); ctx.fill();
    ctx.restore();
  },
  awning(ctx, o, v) {
    ctx.save(); ctx.translate(o.x + v.dx, o.y + v.dy); ctx.scale(v.flip * v.scale, v.scale);
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(-30, 8, 60, 22);
    ctx.fillStyle = '#fff1d6'; ctx.fillRect(-30, 8, 60, 5);
    const stripes = 6 + v.countShift;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 ? CREAM : HUES[(o.hue + v.hueShift) % 6];
      ctx.beginPath();
      ctx.moveTo(-34 + i * (68 / stripes), -12); ctx.lineTo(-34 + (i + 1) * (68 / stripes), -12);
      ctx.lineTo(-30 + (i + 1) * (60 / stripes), 8); ctx.lineTo(-30 + i * (60 / stripes), 8); ctx.fill();
    }
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = HUES[(i + 2) % 6];
      ctx.beginPath(); ctx.arc(-22 + i * 9, 20, 4.4, 0, 7); ctx.fill();
    }
    ctx.restore();
  },
  haystack(ctx, o, v) {
    ctx.save(); ctx.translate(o.x + v.dx, o.y + v.dy); ctx.scale(v.flip * v.scale, v.scale);
    ctx.fillStyle = HUES[(2 + v.hueShift) % 6];
    ctx.beginPath(); ctx.moveTo(-24, 22); ctx.quadraticCurveTo(-20, -20, 0, -26);
    ctx.quadraticCurveTo(20, -20, 24, 22); ctx.fill();
    ctx.strokeStyle = 'rgba(150,100,20,.75)'; ctx.lineWidth = 2;
    const bands = 3 + v.countShift;
    for (let i = 0; i < bands; i++) {
      ctx.beginPath(); ctx.moveTo(-22 + i * 3, 14 - i * 11);
      ctx.quadraticCurveTo(0, 4 - i * 11, 22 - i * 3, 14 - i * 11); ctx.stroke();
    }
    ctx.strokeStyle = '#6b4423';
    ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(0, -36); ctx.stroke();
    ctx.fillStyle = '#e8452c';
    ctx.beginPath(); ctx.moveTo(0, -36); ctx.lineTo(13, -32); ctx.lineTo(0, -28); ctx.fill();
    ctx.restore();
  },
  pine(ctx, o, v) {
    ctx.save(); ctx.translate(o.x + v.dx, o.y + v.dy); ctx.scale(v.flip * v.scale, v.scale);
    ctx.fillStyle = '#6b4423'; ctx.fillRect(-3, 16, 7, 16);
    const tiers = 3 + Math.max(0, v.countShift - 1);
    for (let i = 0; i < tiers; i++) {
      ctx.fillStyle = ['#2e7d46', '#359653', '#3fae5a'][i % 3];
      if (v.hueShift) ctx.fillStyle = HUES[(i + v.hueShift) % 6];
      const wdt = 26 - i * 5, y = 18 - i * 15;
      ctx.beginPath(); ctx.moveTo(-wdt, y); ctx.lineTo(0, y - 24); ctx.lineTo(wdt, y); ctx.fill();
    }
    ctx.fillStyle = '#f2c230'; ctx.beginPath(); ctx.arc(0, -34, 4, 0, 7); ctx.fill();
    ctx.restore();
  },
  roof(ctx, o, v) {
    ctx.save(); ctx.translate(o.x + v.dx, o.y + v.dy); ctx.scale(v.flip * v.scale, v.scale);
    ctx.fillStyle = '#fff1d6'; ctx.fillRect(-26, 2, 52, 34);
    ctx.fillStyle = HUES[(o.hue + v.hueShift) % 6];
    ctx.beginPath(); ctx.moveTo(-31, 4); ctx.lineTo(0, -22); ctx.lineTo(31, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(90,40,20,.55)'; ctx.lineWidth = 1.6;
    const rows = 3 + v.countShift;
    for (let i = 1; i < rows; i++) {
      const y = 4 - i * (24 / rows), wdt = 31 * (1 - i / rows);
      ctx.beginPath(); ctx.moveTo(-wdt, y); ctx.lineTo(wdt, y); ctx.stroke();
    }
    ctx.fillStyle = '#b0a090'; ctx.fillRect(14, -20, 8, 16);
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    ctx.beginPath(); ctx.arc(18, -26, 5, 0, 7); ctx.arc(23, -33, 6.5, 0, 7); ctx.fill();
    ctx.restore();
  },
  window(ctx, o, v) {
    ctx.save(); ctx.translate(o.x + v.dx, o.y + v.dy); ctx.scale(v.flip * v.scale, v.scale);
    ctx.fillStyle = '#7a4a21'; ctx.fillRect(-11, -13, 22, 26);
    ctx.fillStyle = HUES[(4 + v.hueShift) % 6]; ctx.fillRect(-8, -10, 16, 20);
    ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 2;
    const panes = 2 + v.countShift;
    for (let i = 1; i < panes; i++) {
      ctx.beginPath(); ctx.moveTo(-8 + i * (16 / panes), -10); ctx.lineTo(-8 + i * (16 / panes), 10); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.stroke();
    ctx.fillStyle = '#e8452c';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-7 + i * 7, 15, 3.2, 0, 7); ctx.fill(); }
    ctx.restore();
  },
  sun(ctx, o, v) {
    ctx.save(); ctx.translate(o.x + v.dx, o.y + v.dy); ctx.scale(v.flip * v.scale, v.scale);
    ctx.strokeStyle = '#f2a81d'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    const rays = 8 + v.countShift * 2;
    for (let i = 0; i < rays; i++) {
      const a = (i / rays) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 24, Math.sin(a) * 24);
      ctx.lineTo(Math.cos(a) * 33, Math.sin(a) * 33); ctx.stroke();
    }
    ctx.fillStyle = v.hueShift ? HUES[(o.hue + v.hueShift) % 6] : '#ffd94d';
    ctx.beginPath(); ctx.arc(0, 0, 21, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(-6, -6, 8, 0, 7); ctx.fill();
    ctx.restore();
  },
  cloud(ctx, o, v) {
    ctx.save(); ctx.translate(o.x + v.dx, o.y + v.dy); ctx.scale(v.flip * v.scale, v.scale);
    ctx.fillStyle = v.hueShift ? '#ffd9e8' : '#ffffff';
    const puffs = 4 + v.countShift;
    for (let i = 0; i < puffs; i++) {
      const x = -30 + i * (60 / (puffs - 1 || 1)), r = 13 + (i % 3) * 5;
      ctx.beginPath(); ctx.arc(x, 4 - (i % 2) * 7, r, 0, 7); ctx.fill();
    }
    ctx.fillRect(-34, 0, 68, 13);
    ctx.fillStyle = 'rgba(160,200,230,.5)'; ctx.fillRect(-34, 9, 68, 4);
    ctx.restore();
  },
  kite(ctx, o, v) {
    ctx.save(); ctx.translate(o.x + v.dx, o.y + v.dy); ctx.scale(v.flip * v.scale, v.scale);
    ctx.strokeStyle = 'rgba(60,60,90,.7)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(0, 16); ctx.quadraticCurveTo(-16, 44, -30, 66); ctx.stroke();
    const c = HUES[(o.hue + v.hueShift) % 6];
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(15, 0); ctx.lineTo(0, 20); ctx.lineTo(-15, 0); ctx.fill();
    ctx.fillStyle = CREAM;
    ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(15, 0); ctx.lineTo(0, 0); ctx.fill();
    const bows = 3 + v.countShift;
    for (let i = 0; i < bows; i++) {
      ctx.fillStyle = HUES[(i + o.hue) % 6];
      const x = -6 - i * 6, y = 26 + i * 11;
      ctx.beginPath(); ctx.moveTo(x - 5, y); ctx.lineTo(x + 5, y); ctx.lineTo(x, y + 6); ctx.fill();
    }
    ctx.restore();
  },
};

export const PLATE_W = 500;
export const PLATE_H = 360;

// Draw one twin. side 'true' paints the dawn as it was; side 'vex' applies
// her 13 changes. Found differences ring green on both twins, stolen ring
// grey-red, the spyglass region rings gold.
export function drawPlate(ctx, px, py, plate, side, marks) {
  ctx.save();
  ctx.translate(px, py);
  ctx.beginPath(); ctx.rect(0, 0, PLATE_W, PLATE_H); ctx.clip();
  paintSky(ctx, PLATE_W, PLATE_H);
  paintLand(ctx, PLATE_W, PLATE_H);
  const byObject = {};
  for (const d of plate.diffs) byObject[d.object] = d;
  for (const id of Object.keys(plate.homes)) {
    const diff = side === 'vex' ? byObject[id] : null;
    const v = variantFor(diff, marks.driftPhase || 0);
    if (!v.present) continue;
    PAINTERS[id](ctx, plate.homes[id], v);
  }
  if (marks.spyglass && side === 'vex') {
    ctx.strokeStyle = '#f2a81d'; ctx.lineWidth = 4;
    ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.arc(marks.spyglass.x, marks.spyglass.y, 58, 0, 7); ctx.stroke();
    ctx.setLineDash([]);
  }
  for (const d of plate.diffs) {
    if (marks.found.has(d.slot)) ring(ctx, d, '#1d9e4b', '\u2713');
    else if (marks.stolen.has(d.slot)) ring(ctx, d, '#c0392b', '\u2717');
  }
  ctx.restore();
  ctx.strokeStyle = '#5b4326'; ctx.lineWidth = 3;
  ctx.strokeRect(px, py, PLATE_W, PLATE_H);
}

function ring(ctx, d, color, glyph) {
  ctx.strokeStyle = color; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(d.x, d.y, Math.min(30, d.r + 4), 0, 7); ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(d.x + Math.min(30, d.r + 4) * 0.72, d.y - Math.min(30, d.r + 4) * 0.72, 9, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(glyph, d.x + Math.min(30, d.r + 4) * 0.72, d.y - Math.min(30, d.r + 4) * 0.72 + 4);
}
