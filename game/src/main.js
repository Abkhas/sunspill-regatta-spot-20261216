// The Sunspill Regatta hunt screen: twin dawn plates, the proven-global
// counter computed from the catalogue at runtime, numbered priced options,
// Madame Vex's steal race, the stake/forecast/chain decisions, and the
// 96-kind regatta chart. Screens: hunt (cover), plate board, chart.
import { makePlate, proveCatalogue, PLATES } from './catalogue.js';
import { drawPlate, PLATE_W, PLATE_H } from './scene.js';
import {
  TIERS, TOOLS, STAKES, WRONG_COST, WRONG_SECONDS, CHART_REWARD,
  toolPrice, findPay, settleStake, forecastFor, vexStealTarget,
} from './economy.js';

const cv = document.getElementById('cv');
const ctx = cv.getContext('2d');
const proof = proveCatalogue(); // the cover counter is this, never typed
const fmt = (n) => n.toLocaleString('en-US');

const S = {
  screen: 'hunt', plateIndex: 731, tier: TIERS[1], stake: 150,
  embers: 640, streak: 4, chain: 3, clock: 96, stealIn: 11,
  found: new Set(), stolen: new Set(), wrong: 0, spyglass: null,
  spyglassed: new Set(), frozen: 0, chart: new Set(), settled: false,
  message: 'Click either twin where Vex re-painted the dawn.',
  shot: new URLSearchParams(location.search).get('shot'),
};
let plate = makePlate(S.plateIndex);

function loadPlate(index, tier, stake) {
  S.plateIndex = ((index % PLATES) + PLATES) % PLATES;
  plate = makePlate(S.plateIndex);
  S.tier = tier; S.stake = stake;
  S.found = new Set(); S.stolen = new Set(); S.wrong = 0;
  S.spyglass = null; S.spyglassed = new Set(); S.frozen = 0;
  S.clock = 180; S.stealIn = tier.stealEvery; S.settled = false;
  S.embers -= stake;
  S.message = stake
    ? `Stake ${stake} embers down: clean plate refunds ${stake * 2}, sloppy forfeits it.`
    : 'No stake. Vex is already racing you.';
}

function left() { return plate.diffs.length - S.found.size - S.stolen.size; }

function settleIfDone() {
  if (left() > 0 || S.settled) return;
  S.settled = true;
  const { clean, refund } = settleStake({ stake: S.stake, wrongClicks: S.wrong, stolen: S.stolen.size });
  S.embers += refund;
  S.chain = clean ? Math.min(4, S.chain + 1) : 1;
  for (const slot of S.found) S.chart.add(plate.diffs[slot].kind);
  if (S.chart.size >= proof.kinds) S.embers += CHART_REWARD;
  S.message = clean
    ? `Clean plate! Stake refunded x2 (+${refund}), chain grows to x${S.chain}. Press N for the next dawn.`
    : `Plate closed sloppy: stake forfeited, chain back to x1. Press N for the next dawn.`;
}

function markFound(diff) {
  S.found.add(diff.slot);
  S.streak += 1;
  const pay = findPay({
    streak: S.streak, chain: S.chain, tier: S.tier,
    family: diff.family, spyglassed: S.spyglassed.has(diff.slot),
  });
  S.embers += pay;
  if (diff.family === 'resized') S.clock += 10;
  S.message = `Found: ${diff.kindLabel} (+${pay} embers${diff.family === 'resized' ? ', +10s' : ''}). ${left()} still hidden.`;
  settleIfDone();
}

function wrongClick() {
  S.wrong += 1; S.streak = 0; S.chain = 1;
  S.embers = Math.max(0, S.embers - WRONG_COST);
  S.clock = Math.max(0, S.clock - WRONG_SECONDS);
  S.message = `Wrong guess: \u2212${WRONG_COST} embers, \u2212${WRONG_SECONDS}s, streak and chain broken. Stake now at risk.`;
}

function useTool(tool) {
  const price = toolPrice(tool, S.tier);
  if (tool.id === 'guess') { S.message = 'Guessing is free. A wrong click is not.'; return; }
  if (S.embers < price) { S.message = `Not enough embers for ${tool.name} (${price}).`; return; }
  const open = plate.diffs.filter((d) => !S.found.has(d.slot) && !S.stolen.has(d.slot));
  if (!open.length) return;
  S.embers -= price;
  if (tool.id === 'spyglass') {
    const target = open[Math.floor(open.length / 2)];
    S.spyglass = { x: target.x, y: target.y };
    for (const d of open) {
      if (Math.hypot(d.x - target.x, d.y - target.y) < 58) S.spyglassed.add(d.slot);
    }
    S.message = `Spyglass (\u2212${price}): gold ring on Vex\u2019s twin. Mirrored kinds inside pay full.`;
  } else if (tool.id === 'crew') {
    const target = open[0];
    const row = target.y < 120 ? 'sky row' : target.y < 240 ? 'village row' : 'ground row';
    S.clock += 25;
    S.message = `Ground crew (\u2212${price}, +25s): \u201cLook for a ${target.kindLabel}, ${row}.\u201d`;
  } else if (tool.id === 'ballast') {
    S.frozen = 40;
    S.message = `Ballast drop (\u2212${price}): Vex is frozen for 40s. Hunt greedily.`;
  }
}

function vexSteals() {
  const target = vexStealTarget(plate.diffs, S.found, S.stolen);
  if (!target) return;
  S.stolen.add(target.slot);
  S.message = `Madame Vex stole the ${target.kindLabel}! ${left()} left, she has ${S.stolen.size} of 13.`;
  settleIfDone();
}

// ---------- drawing ----------
function chip(x, y, w, text, fill, ink = '#2b1c08') {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, 26, 8); ctx.fill();
  ctx.fillStyle = ink; ctx.font = `bold ${text.length > 24 ? 12 : 14}px system-ui`; ctx.textAlign = 'center';
  ctx.fillText(text, x + w / 2, y + 18);
}

function drawHeader(skipHeadline) {
  // dense dark bands like the paid class: teal counter band, red headline
  // band, bunting along the seam. Numbers/headline unchanged.
  ctx.fillStyle = '#fff3d6'; ctx.fillRect(0, 0, 1024, 640);
  ctx.fillStyle = '#0f4c5c'; ctx.fillRect(0, 0, 1024, 66);
  ctx.fillStyle = '#ffe9b8'; ctx.font = '900 19px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('THE SUNSPILL', 14, 28);
  ctx.fillStyle = '#ffd94d'; ctx.font = '900 15px system-ui';
  ctx.fillText('REGATTA', 14, 50);
  ctx.fillStyle = '#ffffff'; ctx.font = '900 32px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(`${fmt(proof.differences)} / ${fmt(proof.differences)} DIFFERENCES PROVEN`, 498, 38);
  ctx.fillStyle = '#ffe9b8'; ctx.font = 'bold 15px system-ui';
  ctx.fillText(`${fmt(proof.plates)} PLATES \u00b7 ${proof.kinds} KINDS \u00b7 ${proof.perPlate} PER PLATE \u00b7 VERIFIER OK`, 498, 60);
  chip(856, 6, 154, `${fmt(S.embers)} EMBERS`, '#ffd94d');
  chip(856, 36, 154, `STAKE ${S.stake} \u00b7 CHAIN x${S.chain} \u00b7 x${Math.min(5, S.streak)}`, '#ffc4a3');
  if (skipHeadline) {
    ctx.fillStyle = '#b32318'; ctx.fillRect(0, 66, 1024, 10);
    return;
  }
  ctx.fillStyle = '#b32318'; ctx.fillRect(0, 66, 1024, 32);
  ctx.fillStyle = '#ffffff'; ctx.font = '900 22px system-ui'; ctx.textAlign = 'center';
  const headline = S.stake
    ? `STAKE ${S.stake} ON A CLEAN PLATE \u2014 OR MADAME VEX STEALS THE LAST ${left()}`
    : `HUNT THE LAST ${left()} \u2014 OR MADAME VEX STEALS THE PLATE`;
  ctx.fillText(headline, 512, 88);
}

function drawLog(x, y, w) {
  ctx.fillStyle = '#fff6e0'; ctx.strokeStyle = '#a86a1e'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.roundRect(x, y, w, 118, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7a2d12'; ctx.font = '900 14px system-ui'; ctx.textAlign = 'left';
  ctx.fillText(`REGATTA LOG \u00b7 ${S.found.size} FOUND \u00b7 ${left()} LEFT OF 13`, x + 10, y + 20);
  ctx.font = '12.5px system-ui';
  let row = 0;
  for (const d of plate.diffs) {
    if (row >= 6) break;
    const state = S.found.has(d.slot) ? 'found' : S.stolen.has(d.slot) ? 'stolen' : null;
    if (!state) continue;
    const ly = y + 36 + row * 11.5;
    ctx.fillStyle = state === 'found' ? '#1d7a3a' : '#b03a2e';
    ctx.fillText(`${state === 'found' ? '\u2713' : '\u2717'} ${d.kindLabel}`, x + 10, ly);
    if (state === 'stolen') {
      ctx.strokeStyle = '#b03a2e'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(x + 8, ly - 4); ctx.lineTo(x + 8 + ctx.measureText(`\u2717 ${d.kindLabel}`).width, ly - 4); ctx.stroke();
    }
    row++;
  }
  ctx.fillStyle = '#6b4a1e'; ctx.font = 'italic 12px system-ui';
  ctx.fillText(`${plate.name} \u00b7 ${S.tier.name}`, x + 10, y + 110);
}

function drawOptions(x, y) {
  TOOLS.forEach((tool, i) => {
    const ox = x + (i % 2) * 152, oy = y + Math.floor(i / 2) * 62;
    ctx.fillStyle = ['#dff2ff', '#e2f6e4', '#ffe9c9', '#ffe3ba'][i];
    ctx.strokeStyle = '#c98f3d'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(ox, oy, 144, 56, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#8c1d0f'; ctx.font = '900 15px system-ui'; ctx.textAlign = 'left';
    const price = toolPrice(tool, S.tier);
    ctx.fillText(`${tool.key} ${tool.name}`, ox + 9, oy + 20);
    ctx.fillStyle = '#2b1c08'; ctx.font = 'bold 14px system-ui';
    ctx.fillText(price ? `${price} EMBERS` : 'FREE', ox + 9, oy + 38);
    ctx.fillStyle = '#6b4a1e'; ctx.font = '11px system-ui';
    ctx.fillText(tool.note, ox + 9, oy + 51);
  });
}

function drawForecast(x, y, w) {
  const fc = forecastFor(S.plateIndex);
  ctx.fillStyle = '#e8f6ff'; ctx.strokeStyle = '#2c7fd4'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, 56, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#144a75'; ctx.font = '900 14px system-ui'; ctx.textAlign = 'left';
  ctx.fillText(`FORECAST: ${fc.wind.toUpperCase()} \u00b7 tomorrow ${fc.family} kinds drift`, x + 10, y + 21);
  ctx.font = 'bold 13px system-ui'; ctx.fillStyle = '#2b3c4c';
  ctx.fillText(S.message.length > 58 ? S.message.slice(0, 57) + '\u2026' : S.message, x + 10, y + 42);
}

function drawVexRace(x, y, w) {
  ctx.fillStyle = '#ffe9e2'; ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, 56, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#8c1d0f'; ctx.font = '900 14px system-ui'; ctx.textAlign = 'left';
  ctx.fillText(S.frozen > 0 ? `MADAME VEX FROZEN ${Math.ceil(S.frozen)}s` : `MADAME VEX STEALS IN ${Math.ceil(S.stealIn)}s`, x + 10, y + 20);
  ctx.fillStyle = '#f3d9c8'; ctx.fillRect(x + 10, y + 27, w - 20, 11);
  const frac = S.frozen > 0 ? 0 : 1 - S.stealIn / S.tier.stealEvery;
  ctx.fillStyle = '#c0392b'; ctx.fillRect(x + 10, y + 27, (w - 20) * Math.max(0, Math.min(1, frac)), 11);
  ctx.fillStyle = '#6b4a1e'; ctx.font = 'bold 12.5px system-ui';
  ctx.fillText(`RIVAL HAS STOLEN ${S.stolen.size} OF 13 \u00b7 CLOCK ${Math.ceil(S.clock)}s \u00b7 ${left()} LEFT`, x + 10, y + 51);
}

function drawFooter() {
  ctx.fillStyle = '#7a2d12'; ctx.fillRect(0, 606, 1024, 34);
  ctx.fillStyle = '#ffe9b8'; ctx.font = 'bold 13.5px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(
    `${fmt(proof.plates)} plates \u00b7 ${fmt(proof.differences)} proven differences \u00b7 ${proof.kinds} kinds \u00b7 13 per plate \u00b7 node tools/verify.mjs \u00b7 click a twin \u00b7 1 spyglass 2 crew 3 ballast B board L chart N next`,
    512, 628);
}

function drawHunt() {
  drawHeader();
  const marks = { found: S.found, stolen: S.stolen, spyglass: S.spyglass, driftPhase: 0.5 };
  // live-state chips row (derived state, same formula class as paid sheets)
  chip(14, 100, 232, `${fmt(proof.plates)} PLATES \u00b7 ${proof.kinds} KINDS \u00b7 13 EACH`, '#7a4a21', '#ffe9b8');
  chip(254, 100, 130, `${left()} LEFT OF 13`, '#1d7a3a', '#ffffff');
  chip(392, 100, 224, `RIVAL HAS STOLEN ${S.stolen.size} OF 13`, '#c0392b', '#ffffff');
  chip(624, 100, 196, `${fmt(S.embers)} EMBERS \u00b7 STREAK x${Math.min(5, S.streak)}`, '#f2c230');
  chip(828, 100, 182, `VEX IN ${Math.ceil(S.stealIn)}s \u00b7 ${Math.ceil(S.clock)}s`, '#2c7fd4', '#ffffff');
  const PS = 0.96;
  for (const [px, side] of [[14, 'true'], [522, 'vex']]) {
    ctx.save(); ctx.translate(px, 130); ctx.scale(PS, PS);
    drawPlate(ctx, 0, 0, plate, side, marks);
    ctx.restore();
  }
  chip(22, 136, 210, 'TRUE DAWN \u00b7 CLICK EITHER PLATE', '#144a75', '#ffffff');
  chip(792, 136, 210, 'MADAME VEX\u2019S RE-PAINTING', '#8c1d0f', '#ffffff');
  drawLog(6, 482, 300);
  drawOptions(314, 482);
  drawForecast(622, 482, 392);
  drawVexRace(622, 544, 392);
  drawFooter();
}

function wrap(text, x, y, w, lh, maxLines) {
  ctx.textAlign = 'left';
  const words = text.split(' ');
  let line = '', lines = 0;
  for (const word of words) {
    if (ctx.measureText(`${line} ${word}`).width > w && line) {
      ctx.fillText(line, x, y + lines * lh); lines++; line = word;
      if (lines >= maxLines) return;
    } else line = line ? `${line} ${word}` : word;
  }
  if (line && lines < maxLines) ctx.fillText(line, x, y + lines * lh);
}

function drawBoard() {
  drawHeader(true);
  ctx.fillStyle = '#7a2d12'; ctx.font = '900 24px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('CHOOSE THE NEXT DAWN \u2014 RISK SETS VEX\u2019S SPEED AND YOUR PAY', 512, 122);
  TIERS.forEach((tier, i) => {
    const x = 22 + i * 336, y = 140;
    const preview = makePlate(S.plateIndex + 1 + i * 37);
    ctx.fillStyle = '#fffaf0'; ctx.strokeStyle = '#c98f3d'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.roundRect(x, y, 316, 420, 14); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.translate(x + 8, y + 52); ctx.scale(300 / PLATE_W, 300 / PLATE_W);
    drawPlate(ctx, 0, 0, preview, 'vex', { found: new Set([1, 4]), stolen: new Set([9]), driftPhase: 0.5 });
    ctx.restore();
    ctx.fillStyle = '#8c1d0f'; ctx.font = '900 21px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(`${i + 1} ${tier.name.toUpperCase()}`, x + 158, y + 34);
    ctx.fillStyle = '#2b1c08'; ctx.font = 'bold 14.5px system-ui';
    wrap(tier.blurb, x + 18, y + 292, 282, 19, 2);
    ctx.fillStyle = '#6b4a1e'; ctx.font = '13.5px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(preview.name, x + 158, y + 340);
    ctx.fillText(`stake 0 / 60 / 150 \u00b7 clean refunds x2`, x + 158, y + 362);
    const fc = forecastFor(preview.index);
    ctx.fillText(`forecast: ${fc.wind}, ${fc.family} drifts`, x + 158, y + 384);
  });
  drawFooter();
}

function drawChart() {
  drawHeader(true);
  ctx.fillStyle = '#7a2d12'; ctx.font = '900 24px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(`REGATTA CHART \u2014 ${S.chart.size} OF ${proof.kinds} KINDS PROVEN \u00b7 COMPLETE = +${CHART_REWARD} EMBERS`, 512, 122);
  const families = ['redyed', 'miscounted', 'mirrored', 'vanished', 'resized', 'drifted'];
  const objects = ['envelope', 'basket', 'burner', 'pennant', 'spire', 'windmill', 'boat', 'bridge',
    'awning', 'haystack', 'pine', 'roof', 'window', 'sun', 'cloud', 'kite'];
  families.forEach((fam, r) => {
    ctx.fillStyle = '#8c1d0f'; ctx.font = '900 13px system-ui'; ctx.textAlign = 'right';
    ctx.fillText(fam.toUpperCase(), 118, 158 + r * 66);
    objects.forEach((obj, c) => {
      const x = 128 + c * 55, y = 136 + r * 66;
      const proven = S.chart.has(`${obj}:${fam}`);
      ctx.fillStyle = proven ? '#ffd94d' : '#f3e2c2';
      ctx.strokeStyle = '#c98f3d'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(x, y, 50, 56, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = proven ? '#7a2d12' : '#a98a5a';
      ctx.font = 'bold 10px system-ui'; ctx.textAlign = 'center';
      ctx.fillText(obj, x + 25, y + 24);
      ctx.font = '900 16px system-ui';
      ctx.fillText(proven ? '\u2713' : '\u00b7', x + 25, y + 46);
    });
  });
  ctx.fillStyle = '#6b4a1e'; ctx.font = 'bold 14px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('16 festival objects x 6 ways Vex re-paints them = 96 kinds. Every kind is proven in the catalogue; find each once to fill the chart.', 512, 566);
  drawFooter();
}

function draw() {
  if (S.screen === 'board') drawBoard();
  else if (S.screen === 'chart') drawChart();
  else drawHunt();
}

// ---------- input ----------
cv.addEventListener('click', (ev) => {
  if (S.screen !== 'hunt') return;
  const rect = cv.getBoundingClientRect();
  const mx = (ev.clientX - rect.left) * (1024 / rect.width);
  const my = (ev.clientY - rect.top) * (640 / rect.height);
  for (const px of [14, 522]) {
    const lx = (mx - px) / 0.96, ly = (my - 130) / 0.96;
    if (lx < 0 || lx > PLATE_W || ly < 0 || ly > PLATE_H) continue;
    const hit = plate.diffs.find((d) => !S.found.has(d.slot) && !S.stolen.has(d.slot)
      && Math.hypot(d.x - lx, d.y - ly) < d.r + 9);
    if (hit) markFound(hit); else wrongClick();
    draw();
    return;
  }
});

addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (k === 'b') S.screen = 'board';
  else if (k === 'l') S.screen = 'chart';
  else if (k === 'h') S.screen = 'hunt';
  else if (k === 'n') { loadPlate(S.plateIndex + 1, S.tier, STAKES[1]); S.screen = 'hunt'; }
  else if (S.screen === 'board' && ['1', '2', '3'].includes(k)) {
    loadPlate(S.plateIndex + 1, TIERS[Number(k) - 1], S.stake); S.screen = 'hunt';
  } else {
    const tool = TOOLS.find((t) => t.key === k);
    if (tool && S.screen === 'hunt') useTool(tool);
  }
  draw();
});

// ---------- shot presets: mid-hunt live state, never a cold menu ----------
function preset() {
  if (!S.shot) return;
  if (S.shot === 'cover' || S.shot === 'hunt2') {
    const storm = S.shot === 'hunt2';
    loadPlate(storm ? 1204 : 731, storm ? TIERS[2] : TIERS[1], storm ? 60 : 150);
    S.embers = storm ? 512 : 640;
    S.chain = storm ? 2 : 3; S.streak = storm ? 3 : 4;
    S.clock = storm ? 74 : 96; S.stealIn = storm ? 5 : 11;
    for (const slot of (storm ? [0, 3, 5, 8] : [0, 2, 4, 6, 8])) {
      S.found.add(slot); S.chart.add(plate.diffs[slot].kind);
    }
    for (const slot of (storm ? [10, 11, 12] : [11, 12])) S.stolen.add(slot);
    const open = plate.diffs.find((d) => !S.found.has(d.slot) && !S.stolen.has(d.slot));
    S.spyglass = { x: open.x, y: open.y };
    S.spyglassed.add(open.slot);
    S.message = storm
      ? 'Stormfront drift creeps: ballast freezes Vex, guessing breaks chain.'
      : 'Spyglass ring live: one wrong click forfeits stake 150.';
  } else if (S.shot === 'board') {
    S.screen = 'board';
  } else if (S.shot === 'chart') {
    S.screen = 'chart';
    const all = [];
    for (let i = 0; i < 40 && all.length < 61; i++) {
      for (const d of makePlate(i * 13).diffs) if (!all.includes(d.kind)) all.push(d.kind);
    }
    S.chart = new Set(all.slice(0, 61));
  }
}
preset();
draw();

// live timers (frozen in shot mode so screenshots are the state above)
let last = performance.now();
function tick(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!S.shot && S.screen === 'hunt' && left() > 0) {
    S.clock = Math.max(0, S.clock - dt);
    if (S.frozen > 0) S.frozen -= dt;
    else {
      S.stealIn -= dt;
      if (S.stealIn <= 0) { vexSteals(); S.stealIn = S.tier.stealEvery; }
    }
    draw();
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
