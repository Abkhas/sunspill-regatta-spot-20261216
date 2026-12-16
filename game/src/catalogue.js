// The Sunspill Regatta catalogue: every plate the festival binds, generated
// deterministically so the cover counter, the verifier and the hunt itself
// all count the same differences. 12 valleys x 12 dawns x 12 heats = 1,728
// plates; Madame Vex re-paints 13 objects on each twin, so the regatta
// proves 22,464 differences across 96 kinds (16 festival objects, each
// changed 6 ways). Nothing here is claimed: proveCatalogue() recounts the
// generated data, and tools/verify.mjs asserts it from outside the game.

export const VALLEYS = [
  'Ambermere', 'Kitefall', 'Sunspill', 'Thistledown', 'Bramblewick', 'Lowmarsh',
  'Copperfield', 'Windrose', 'Petalford', 'Gorsehollow', 'Millpond', 'Highmeadow',
];
export const DAWNS = [
  'First Light', 'Rose Hour', 'Honey Sky', 'Pale Gold', 'Mist Burning',
  'Apricot', 'Clear Bell', 'Long Shadow', 'Warm Updraft', 'Brightening',
  'Full Sun', 'Regatta Noon',
];
export const HEATS = 12;
export const PLATES = VALLEYS.length * DAWNS.length * HEATS; // 1,728
export const PER_PLATE = 13;

// The 16 drawn festival objects Vex can re-paint. Slot = home position in a
// 500x360 plate; the seeded jitter moves each object a little per plate so
// no two dawns hang the same picture, but both twins share the jitter.
export const OBJECTS = [
  { id: 'envelope', name: 'hero balloon envelope', x: 118, y: 96, r: 44 },
  { id: 'basket', name: 'hero balloon basket', x: 118, y: 168, r: 17 },
  { id: 'burner', name: 'burner flame', x: 118, y: 146, r: 11 },
  { id: 'pennant', name: 'pennant string', x: 300, y: 44, r: 30 },
  { id: 'spire', name: 'chapel spire', x: 412, y: 128, r: 24 },
  { id: 'windmill', name: 'windmill sails', x: 58, y: 196, r: 30 },
  { id: 'boat', name: 'river boat', x: 330, y: 292, r: 30 },
  { id: 'bridge', name: 'stone bridge arch', x: 238, y: 284, r: 32 },
  { id: 'awning', name: 'market awning', x: 150, y: 262, r: 30 },
  { id: 'haystack', name: 'haystack', x: 448, y: 262, r: 24 },
  { id: 'pine', name: 'festival pine', x: 36, y: 286, r: 24 },
  { id: 'roof', name: 'cottage roof', x: 286, y: 210, r: 28 },
  { id: 'window', name: 'cottage window', x: 286, y: 240, r: 13 },
  { id: 'sun', name: 'rising sun', x: 458, y: 52, r: 26 },
  { id: 'cloud', name: 'cloud bank', x: 226, y: 62, r: 34 },
  { id: 'kite', name: 'child\u2019s kite', x: 368, y: 92, r: 18 },
];

// The 6 ways Vex re-paints an object. Each family bites mechanically in the
// hunt (see economy.js): mirrored pays half without the spyglass, re-dyed
// punishes a cold guess, drifted creeps away from the click, vanished is
// stolen first, miscounted is what the ground crew can name, resized pays
// bonus seconds when found.
export const FAMILIES = [
  { id: 'redyed', verb: 're-dyed' },
  { id: 'miscounted', verb: 'miscounted' },
  { id: 'mirrored', verb: 'mirrored' },
  { id: 'vanished', verb: 'spirited away' },
  { id: 'resized', verb: 'grown or shrunk' },
  { id: 'drifted', verb: 'set adrift' },
];

export const KINDS = OBJECTS.length * FAMILIES.length; // 96
export const DIFFERENCES = PLATES * PER_PLATE; // 22,464

// Small seeded RNG (mulberry32): same plate index, same dawn, every run.
export function rng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function plateName(index) {
  const valley = VALLEYS[Math.floor(index / (DAWNS.length * HEATS)) % VALLEYS.length];
  const dawn = DAWNS[Math.floor(index / HEATS) % DAWNS.length];
  const heat = (index % HEATS) + 1;
  return `${valley} \u00b7 ${dawn} \u00b7 heat ${heat}`;
}

// Build one plate: 13 differences on 13 distinct drawn objects. Object
// choice steps by 5 (coprime with 16, so the 13 picks never collide);
// family choice rotates with the plate so every one of the 96 object x
// family kinds is proven somewhere in the catalogue.
export function makePlate(index) {
  const rand = rng(0x5eed0000 + index * 7919);
  const diffs = [];
  for (let j = 0; j < PER_PLATE; j++) {
    const object = OBJECTS[(index + j * 5) % OBJECTS.length];
    const family = FAMILIES[(Math.floor(index / OBJECTS.length) + j * 2 + (index % 3)) % FAMILIES.length];
    const jx = Math.round((rand() - 0.5) * 14);
    const jy = Math.round((rand() - 0.5) * 10);
    diffs.push({
      plate: index,
      slot: j,
      object: object.id,
      objectName: object.name,
      family: family.id,
      kind: `${object.id}:${family.id}`,
      kindLabel: `${object.name} ${family.verb}`,
      x: Math.max(object.r, Math.min(500 - object.r, object.x + jx)),
      y: Math.max(object.r, Math.min(360 - object.r, object.y + jy)),
      r: object.r,
      hue: Math.floor(rand() * 6),
    });
  }
  // Every object on the plate (changed or not) gets its jittered home, so
  // the scene painter and the click test agree on where things hang.
  const homes = {};
  const rand2 = rng(0x5eed0000 + index * 7919);
  for (let j = 0; j < PER_PLATE; j++) { rand2(); rand2(); rand2(); }
  for (const object of OBJECTS) {
    const hit = diffs.find((d) => d.object === object.id);
    homes[object.id] = hit
      ? { x: hit.x, y: hit.y, r: object.r, hue: hit.hue }
      : {
          x: Math.max(object.r, Math.min(500 - object.r, object.x + Math.round((rand2() - 0.5) * 12))),
          y: Math.max(object.r, Math.min(360 - object.r, object.y + Math.round((rand2() - 0.5) * 8))),
          r: object.r,
          hue: Math.floor(rand2() * 6),
        };
  }
  return { index, name: plateName(index), diffs, homes };
}

// Recount the whole catalogue from the generator data. The cover counter
// prints this, never a typed number.
export function proveCatalogue() {
  const kinds = new Set();
  let differences = 0;
  for (let i = 0; i < PLATES; i++) {
    const plate = makePlate(i);
    differences += plate.diffs.length;
    for (const d of plate.diffs) kinds.add(d.kind);
  }
  return { plates: PLATES, differences, kinds: kinds.size, perPlate: PER_PLATE };
}
