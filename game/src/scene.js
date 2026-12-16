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

// --- backdrop density helpers (identical on both twins: scenery, never a
// claimed difference kind; all positions are fixed formulas, no randomness,
// so Vex's twin can never differ in the backdrop) ---
function miniBalloon(ctx, x, y, s, c) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.ellipse(0, 0, 17, 21, 0, 0, 7); ctx.clip();
  ctx.fillStyle = c; ctx.fillRect(-18, -22, 36, 44);
  ctx.fillStyle = CREAM;
  ctx.fillRect(-13, -22, 6, 44); ctx.fillRect(-3, -22, 6, 44); ctx.fillRect(7, -22, 6, 44);
  ctx.fillStyle = 'rgba(255,255,255,.4)';
  ctx.beginPath(); ctx.ellipse(-7, -9, 5, 10, -0.4, 0, 7); ctx.fill();
  ctx.restore();
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = 'rgba(90,55,20,.85)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.ellipse(0, 0, 17, 21, 0, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-10, 17); ctx.lineTo(-5, 27); ctx.moveTo(10, 17); ctx.lineTo(5, 27); ctx.stroke();
  ctx.fillStyle = '#8a5a2b'; ctx.fillRect(-6, 27, 12, 8);
  ctx.fillStyle = c; ctx.fillRect(-6, 27, 12, 3);
  ctx.restore();
}

function cloudBank(ctx, x, y, s, tint) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = tint;
  for (const [cx, cy, r] of [[-34, 6, 15], [-16, -4, 20], [4, -8, 23], [24, -2, 18], [40, 7, 13]]) {
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
  }
  ctx.fillRect(-46, 2, 94, 13);
  ctx.fillStyle = 'rgba(140,190,225,.45)'; ctx.fillRect(-46, 11, 94, 4);
  ctx.restore();
}

function bunting(ctx, x0, y0, x1, y1, sag, n, phase) {
  ctx.strokeStyle = 'rgba(90,55,20,.8)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + sag, x1, y1); ctx.stroke();
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * ((x0 + x1) / 2) + t * t * x1;
    const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (Math.max(y0, y1) + sag) + t * t * y1;
    ctx.fillStyle = HUES[(i + phase) % 6];
    ctx.beginPath(); ctx.moveTo(x - 7, y); ctx.lineTo(x + 7, y); ctx.lineTo(x, y + 16); ctx.fill();
  }
}

function smallKite(ctx, x, y, s, c, phase) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = 'rgba(60,60,90,.65)'; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.moveTo(0, 14); ctx.quadraticCurveTo(-14, 38, -26, 58); ctx.stroke();
  ctx.fillStyle = c;
  ctx.beginPath(); ctx.moveTo(0, -17); ctx.lineTo(13, 0); ctx.lineTo(0, 17); ctx.lineTo(-13, 0); ctx.fill();
  ctx.fillStyle = CREAM;
  ctx.beginPath(); ctx.moveTo(0, -17); ctx.lineTo(13, 0); ctx.lineTo(0, 0); ctx.fill();
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = HUES[(i + phase) % 6];
    const bx = -5 - i * 5.5, by = 23 + i * 10;
    ctx.beginPath(); ctx.moveTo(bx - 5, by); ctx.lineTo(bx + 5, by); ctx.lineTo(bx, by + 6); ctx.fill();
  }
  ctx.restore();
}

function roundTree(ctx, x, y, s, phase) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#6b4423'; ctx.fillRect(-3, 0, 6, 20);
  const greens = ['#2e8b47', '#3fae5a', '#57b96a', '#2e7d46'];
  for (const [cx, cy, r] of [[-13, -6, 14], [13, -6, 14], [0, -20, 18], [-7, -13, 13], [8, -14, 13]]) {
    ctx.fillStyle = greens[(phase + Math.abs(cx)) % 4];
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
  }
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = HUES[(i + phase) % 6];
    ctx.beginPath(); ctx.arc(-14 + ((i * 11 + phase * 3) % 29), -24 + ((i * 7) % 20), 2.6, 0, 7); ctx.fill();
  }
  ctx.restore();
}

function paintSky(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h * 0.58);
  g.addColorStop(0, '#4fb9ec'); g.addColorStop(0.45, '#8fd8f2');
  g.addColorStop(0.8, '#cdeffd'); g.addColorStop(1, '#ffe9b8');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  // layered cloud banks at three depths, every sky quadrant covered
  cloudBank(ctx, 78, 34, 0.68, 'rgba(255,255,255,.92)');
  cloudBank(ctx, 268, 24, 0.7, 'rgba(255,240,248,.9)');
  cloudBank(ctx, 430, 118, 0.64, 'rgba(255,255,255,.9)');
  cloudBank(ctx, 150, 138, 0.72, 'rgba(255,246,224,.92)');
  cloudBank(ctx, 338, 168, 0.75, 'rgba(255,255,255,.88)');
  cloudBank(ctx, 42, 186, 0.7, 'rgba(255,240,248,.88)');
  cloudBank(ctx, 472, 196, 0.65, 'rgba(255,246,224,.9)');
  // the regatta fleet: four depth rows of striped balloons, varied scale,
  // frame-filling top to bottom (backdrop traffic behind the hero objects)
  const fleet = [
    [28, 30, 0.55], [96, 22, 0.48], [172, 34, 0.6], [248, 20, 0.5], [330, 30, 0.58], [404, 22, 0.5], [478, 34, 0.55],
    [58, 82, 0.72], [196, 74, 0.66], [286, 86, 0.78], [392, 74, 0.64], [466, 88, 0.74],
    [24, 140, 0.9], [176, 128, 0.82], [258, 146, 0.95], [344, 132, 0.84], [478, 146, 0.9],
    [84, 196, 1.05], [214, 190, 0.98], [318, 200, 1.08], [428, 192, 1.0],
  ];
  fleet.forEach(([x, y, s], i) => miniBalloon(ctx, x, y, s, HUES[i % 6]));
  // regatta bunting strung across the whole sky, three swags
  bunting(ctx, -6, 6, 172, 2, 34, 9, 0);
  bunting(ctx, 166, 2, 340, 6, 36, 9, 2);
  bunting(ctx, 334, 6, 506, 2, 34, 9, 4);
  bunting(ctx, -6, 104, 150, 118, 30, 8, 3);
  bunting(ctx, 356, 116, 506, 102, 30, 8, 1);
  // kites with bow tails in the gaps between balloons
  smallKite(ctx, 138, 58, 0.9, '#e8452c', 1);
  smallKite(ctx, 368, 150, 1.0, '#2c7fd4', 3);
  smallKite(ctx, 52, 222, 0.95, '#f2c230', 5);
  smallKite(ctx, 452, 232, 0.9, '#8b4fc4', 2);
  // bird flocks, three chevrons
  ctx.strokeStyle = '#2b4a63'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  const birds = [[150, 44], [176, 54], [202, 44], [300, 118], [326, 128], [352, 118],
    [96, 168], [122, 178], [420, 52], [446, 62], [236, 96], [262, 106]];
  for (const [x, y] of birds) {
    ctx.beginPath(); ctx.arc(x - 6, y, 6, 3.4, 5.8); ctx.arc(x + 6, y, 6, 3.4, 5.8); ctx.stroke();
  }
}

function house(ctx, x, y, wdt, hgt, wall, roof, phase) {
  ctx.fillStyle = wall; ctx.fillRect(x, y, wdt, hgt);
  ctx.fillStyle = roof;
  ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x + wdt / 2, y - hgt * 0.42); ctx.lineTo(x + wdt + 3, y); ctx.fill();
  ctx.strokeStyle = 'rgba(90,40,20,.5)'; ctx.lineWidth = 1.2;
  for (let r = 1; r <= 2; r++) {
    const ry = y - (hgt * 0.42 * r) / 3, rw = (wdt / 2 + 3) * (1 - r / 3.4);
    ctx.beginPath(); ctx.moveTo(x + wdt / 2 - rw, ry); ctx.lineTo(x + wdt / 2 + rw, ry); ctx.stroke();
  }
  ctx.fillStyle = '#b0a090'; ctx.fillRect(x + wdt - 10, y - hgt * 0.34, 6, 12);
  ctx.fillStyle = 'rgba(255,255,255,.8)';
  ctx.beginPath(); ctx.arc(x + wdt - 6, y - hgt * 0.34 - 5, 4, 0, 7);
  ctx.arc(x + wdt - 2, y - hgt * 0.34 - 11, 5, 0, 7); ctx.fill();
  const cols = Math.max(2, Math.round(wdt / 16));
  for (let cxi = 0; cxi < cols; cxi++) {
    for (let r = 0; r < 2; r++) {
      ctx.fillStyle = (cxi + r + phase) % 3 ? '#ffd94d' : '#7ec8e8';
      ctx.fillRect(x + 5 + cxi * ((wdt - 12) / cols), y + 6 + r * (hgt * 0.34), 8, 10);
      ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 1;
      ctx.strokeRect(x + 5 + cxi * ((wdt - 12) / cols), y + 6 + r * (hgt * 0.34), 8, 10);
    }
  }
  ctx.fillStyle = '#7a4a21'; ctx.fillRect(x + wdt / 2 - 5, y + hgt - 15, 10, 15);
  // flower boxes under the windows
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = HUES[(i + phase) % 6];
    ctx.beginPath(); ctx.arc(x + 7 + i * ((wdt - 12) / 3.4), y + hgt - 3, 2.8, 0, 7); ctx.fill();
  }
}

function stall(ctx, x, y, s, c, phase) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#8a5a2b'; ctx.fillRect(-24, 4, 48, 20);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? CREAM : c;
    ctx.beginPath();
    ctx.moveTo(-28 + i * 9.4, -12); ctx.lineTo(-28 + (i + 1) * 9.4, -12);
    ctx.lineTo(-24 + (i + 1) * 8, 4); ctx.lineTo(-24 + i * 8, 4); ctx.fill();
  }
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = HUES[(i + phase) % 6];
    ctx.beginPath(); ctx.arc(-18 + i * 6, 13, 3.6, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#6b4423'; ctx.fillRect(-26, -12, 3, 36); ctx.fillRect(23, -12, 3, 36);
  ctx.restore();
}

function crowdRow(ctx, y, n, phase, s) {
  for (let i = 0; i < n; i++) {
    const x = 10 + i * (480 / (n - 1)) + ((i * 13 + phase * 7) % 7) - 3;
    const yy = y + ((i * 5 + phase) % 3) * 4;
    ctx.fillStyle = HUES[(i + phase) % 6];
    ctx.beginPath(); ctx.arc(x, yy - 6 * s, 3.6 * s, 0, 7); ctx.fill();
    ctx.fillRect(x - 3.2 * s, yy - 3 * s, 6.4 * s, 9 * s);
    ctx.fillStyle = '#f2c230';
    ctx.fillRect(x - 4 * s, yy - 10 * s, 8 * s, 2.4 * s); // festival hat brim
  }
}

function paintLand(ctx, w, h) {
  // raised hills: the village band starts at mid-plate, not a thin strip
  ctx.fillStyle = '#7cc46a';
  ctx.beginPath(); ctx.moveTo(0, 196);
  for (let x = 0; x <= w; x += 50) ctx.quadraticCurveTo(x + 25, 156 + ((x * 7) % 23), x + 50, 188);
  ctx.lineTo(w, 252); ctx.lineTo(0, 252); ctx.fill();
  ctx.fillStyle = '#5da653';
  ctx.beginPath(); ctx.moveTo(0, 222);
  for (let x = 0; x <= w; x += 62) ctx.quadraticCurveTo(x + 31, 194 + ((x * 5) % 17), x + 62, 218);
  ctx.lineTo(w, 266); ctx.lineTo(0, 266); ctx.fill();
  // hilltop trees + distant tents on the ridge
  roundTree(ctx, 30, 186, 0.8, 1); roundTree(ctx, 150, 176, 0.7, 3);
  roundTree(ctx, 262, 184, 0.85, 5); roundTree(ctx, 378, 174, 0.72, 2);
  roundTree(ctx, 484, 184, 0.8, 4);
  // back village row (smaller, higher) — depth behind the main street
  const roofs = ['#c4532e', '#a8432a', '#d4693a', '#b5502f', '#8b4fc4', '#2c7fd4'];
  const walls = ['#fff1d6', '#ffe3ba', '#f7e8c8', '#ffd9c2', '#e8f2ff'];
  for (let i = 0; i < 11; i++) {
    house(ctx, 2 + i * 46, 196 + (i % 3) * 5, 38, 30, walls[i % 5], roofs[i % 6], i);
  }
  // main street: taller houses, two window rows, trees between
  for (let i = 0; i < 9; i++) {
    house(ctx, 4 + i * 56, 232 + (i % 2) * 4, 48, 40, walls[(i + 2) % 5], roofs[(i + 1) % 6], i + 2);
  }
  roundTree(ctx, 56, 250, 0.72, 0); roundTree(ctx, 168, 254, 0.78, 2);
  roundTree(ctx, 278, 248, 0.7, 4); roundTree(ctx, 390, 254, 0.78, 1);
  roundTree(ctx, 486, 250, 0.7, 3);
  // market stalls along the street front
  stall(ctx, 34, 284, 0.8, '#e8452c', 0); stall(ctx, 118, 288, 0.75, '#2c7fd4', 2);
  stall(ctx, 206, 284, 0.8, '#3fae5a', 4); stall(ctx, 300, 288, 0.75, '#f28c28', 1);
  stall(ctx, 386, 284, 0.8, '#8b4fc4', 3); stall(ctx, 468, 288, 0.75, '#e8452c', 5);
  crowdRow(ctx, 306, 32, 1, 0.85);
  // river / harbour band: sparkle, reeds, moored mini-boats
  ctx.fillStyle = '#35a8dd';
  ctx.beginPath(); ctx.moveTo(0, 312);
  ctx.quadraticCurveTo(160, 305, 320, 312); ctx.quadraticCurveTo(430, 318, 500, 311);
  ctx.lineTo(500, 336); ctx.quadraticCurveTo(330, 343, 160, 338); ctx.quadraticCurveTo(60, 334, 0, 340);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2;
  for (let i = 0; i < 16; i++) {
    const x = 12 + i * 31, y = 317 + (i % 3) * 5;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 15, y); ctx.stroke();
  }
  for (let i = 0; i < 5; i++) {
    const x = 44 + i * 104, y = 329 + (i % 2) * 3;
    ctx.fillStyle = HUES[i % 6];
    ctx.beginPath(); ctx.moveTo(x - 17, y); ctx.lineTo(x + 17, y); ctx.lineTo(x + 11, y + 8); ctx.lineTo(x - 11, y + 8); ctx.fill();
    ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 17); ctx.stroke();
    ctx.fillStyle = CREAM;
    ctx.beginPath(); ctx.moveTo(x + 1, y - 16); ctx.lineTo(x + 1, y - 1); ctx.lineTo(x + 13, y - 1); ctx.fill();
  }
  ctx.strokeStyle = '#2e7d46'; ctx.lineWidth = 2;
  for (let i = 0; i < 22; i++) {
    const x = 8 + i * 23;
    ctx.beginPath(); ctx.moveTo(x, 340); ctx.quadraticCurveTo(x + 2, 331, x + 5, 325); ctx.stroke();
  }
  // festival ground: striped tents + crowd in front, full bottom edge
  ctx.fillStyle = '#f7e3ac'; ctx.fillRect(0, 338, w, 22);
  for (let i = 0; i < 6; i++) {
    const x = 26 + i * 86;
    ctx.fillStyle = i % 2 ? CREAM : HUES[i % 6];
    ctx.beginPath(); ctx.moveTo(x - 24, 360); ctx.lineTo(x, 334); ctx.lineTo(x + 24, 360); ctx.fill();
    ctx.fillStyle = HUES[(i + 3) % 6];
    ctx.beginPath(); ctx.moveTo(x, 334); ctx.lineTo(x + 24, 360); ctx.lineTo(x + 9, 360); ctx.fill();
    ctx.fillStyle = '#e8452c';
    ctx.beginPath(); ctx.moveTo(x, 334); ctx.lineTo(x + 12, 337); ctx.lineTo(x, 341); ctx.fill();
  }
  crowdRow(ctx, 357, 36, 3, 0.8);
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
