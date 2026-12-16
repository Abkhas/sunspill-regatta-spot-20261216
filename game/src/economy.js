// The regatta economy: every hunt is a priced decision with a loss.
// Embers are earned by finds and spent on tools; a stake wagered before the
// plate is refunded double on a clean hunt and forfeited on a sloppy one;
// the dawn forecast names tomorrow's drifting family, and clean plates
// chain a multiplier that one wrong click breaks. Madame Vex races her own
// balloon across the top of the plate and steals whatever you leave.

export const TIERS = [
  { id: 'meadow', name: 'Meadow Drift', stealEvery: 28, bonus: 0.10, toolScale: 1.0,
    blurb: 'Vex steals every 28s \u00b7 +10% embers' },
  { id: 'thermal', name: 'Thermal Climb', stealEvery: 19, bonus: 0.30, toolScale: 1.25,
    blurb: 'Vex steals every 19s \u00b7 +30% embers \u00b7 tools +25%' },
  { id: 'storm', name: 'Stormfront Rush', stealEvery: 13, bonus: 0.65, toolScale: 1.6,
    blurb: 'Vex steals every 13s \u00b7 +65% embers \u00b7 tools +60% \u00b7 drift creeps' },
];

// The four numbered options on the cover. Prices are real: the hunt charges
// exactly these, scaled by the plate tier.
export const TOOLS = [
  { key: '1', id: 'spyglass', name: 'SPYGLASS', price: 45, note: 'circles one region' },
  { key: '2', id: 'crew', name: 'GROUND CREW', price: 20, note: 'names a kind, +25s' },
  { key: '3', id: 'ballast', name: 'BALLAST DROP', price: 90, note: 'freezes Vex 40s' },
  { key: '4', id: 'guess', name: 'GUESS FREE', price: 0, note: 'wrong = \u221235, \u22128s, chain \u2717' },
];

export const STAKES = [0, 60, 150]; // wagered before the plate; clean = refund x2
export const FIND_PAY = 50;
export const WRONG_COST = 35;
export const WRONG_SECONDS = 8;
export const CHART_REWARD = 600; // proving all 96 kinds, paid back into the economy

export function toolPrice(tool, tier) {
  return Math.round(tool.price * tier.toolScale);
}

// A find pays base x streak (x1..x5) x chain (x1..x4) plus the tier bonus.
// Mirrored kinds pay half unless the spyglass circled them first: Vex
// counts on you guessing at a reflection.
export function findPay({ streak, chain, tier, family, spyglassed }) {
  let pay = FIND_PAY * Math.min(5, streak) * Math.min(4, chain);
  pay = Math.round(pay * (1 + tier.bonus));
  if (family === 'mirrored' && !spyglassed) pay = Math.round(pay / 2);
  return pay;
}

// Clean = no wrong click and Vex stole at most one. Clean refunds the
// stake doubled and grows the chain; anything else forfeits the stake.
export function settleStake({ stake, wrongClicks, stolen }) {
  const clean = wrongClicks === 0 && stolen <= 1;
  return { clean, refund: clean ? stake * 2 : 0, forfeit: clean ? 0 : stake };
}

// Tomorrow's forecast: the family that will drift on the next plate, read
// off the plate index so the forecast card and the hunt never disagree.
// Betting a stake into a forecast you have read is the chain decision.
const FORECAST_FAMILIES = ['drifted', 'mirrored', 'redyed', 'vanished', 'miscounted', 'resized'];
export function forecastFor(plateIndex) {
  const family = FORECAST_FAMILIES[(plateIndex + 1) % FORECAST_FAMILIES.length];
  const wind = ['tailwind', 'crosswind', 'headwind'][(plateIndex + 1) % 3];
  return { family, wind };
}

// Which difference Vex steals next: spirited-away kinds first (she hides
// what is already missing), then the longest-unclaimed.
export function vexStealTarget(diffs, found, stolen) {
  const open = diffs.filter((d) => !found.has(d.slot) && !stolen.has(d.slot));
  if (!open.length) return null;
  return open.find((d) => d.family === 'vanished') || open[open.length - 1];
}
