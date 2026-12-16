// Outside-the-game audit: regenerate every plate and prove the counts the
// cover prints. Run: node tools/verify.mjs
import { makePlate, proveCatalogue, PLATES, PER_PLATE } from '../game/src/catalogue.js';

const kinds = new Set();
let differences = 0;
for (let i = 0; i < PLATES; i++) {
  const plate = makePlate(i);
  if (plate.diffs.length !== PER_PLATE) throw new Error(`plate ${i}: ${plate.diffs.length} diffs`);
  const objects = new Set();
  for (const d of plate.diffs) {
    if (d.plate !== i) throw new Error(`plate ${i}: diff plate id ${d.plate}`);
    if (!d.kind || !d.object || !d.family) throw new Error(`plate ${i}: unkinded diff`);
    if (objects.has(d.object)) throw new Error(`plate ${i}: object ${d.object} changed twice`);
    objects.add(d.object);
    if (d.x - d.r < 0 || d.x + d.r > 500 || d.y - d.r < 0 || d.y + d.r > 360) {
      throw new Error(`plate ${i}: ${d.kind} hangs outside the plate at ${d.x},${d.y} r${d.r}`);
    }
    kinds.add(d.kind);
    differences++;
  }
}
const proof = proveCatalogue();
if (proof.differences !== differences || proof.kinds !== kinds.size) {
  throw new Error(`cover counter disagrees: ${JSON.stringify(proof)} vs ${differences}/${kinds.size}`);
}
console.log(`plates=${PLATES} differences=${differences} kinds=${kinds.size} perPlate=${PER_PLATE}`);
console.log('VERIFY OK');
