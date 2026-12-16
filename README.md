# The Sunspill Regatta — spot Madame Vex's re-paintings

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Abkhas/sunspill-regatta-spot-20261216/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Abkhas/sunspill-regatta-spot-20261216/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)

**Stake 150 on a clean plate — or Madame Vex steals the last 6.**

The regatta binds **1,728 plates** — 12 valleys × 12 dawns × 12 heats —
every dawn painted twice, the second painting re-painted by **Madame Vex,
the Tailwind Thief**, in **13 places**: **22,464 differences** across
**96 kinds** (16 festival objects × 6 ways Vex changes them: re-dyed,
miscounted, mirrored, spirited away, grown or shrunk, set adrift). The
cover counter is computed from the generator data at runtime and reads
**22,464 / 22,464 DIFFERENCES PROVEN**.

Every hunt is a priced decision. Before the plate you may **stake** 0, 60
or 150 embers: a clean plate (no wrong click, Vex steals at most one)
refunds the stake doubled and grows your **chain multiplier** (×1..×4);
a sloppy plate forfeits the stake and breaks the chain. The **forecast
card** names tomorrow's wind and which family will drift, so the stake is
placed with eyes open. Finds pay 50 embers × streak × chain plus the
plate's risk bonus; the **spyglass** circles one region, the **ground
crew** names a kind and its row for embers and 25 seconds, a **ballast
drop** freezes Vex for 40 seconds, and guessing is free — but a wrong
click costs 35 embers, 8 seconds, the streak and the chain. Vex races
her own balloon and steals an unclaimed difference on a timer
(spirited-away kinds first); stolen kinds are struck through in the
regatta log. You choose the next dawn from the board: Meadow Drift (Vex
every 28s, +10% embers), Thermal Climb (19s, +30%, tools +25%) or
Stormfront Rush (13s, +65%, tools +60%, drift kinds creep). Kinds bite
back: mirrored kinds pay half without the spyglass, re-dyed kinds punish
cold guesses, drifted kinds move their click target, resized kinds pay
bonus seconds. Proving all 96 kinds on the regatta chart pays 600 embers
back into the economy.

Every count is derived and audited in code — `node tools/verify.mjs`
regenerates all 1,728 plates and proves 22,464 differences, 96 kinds,
each with a plate id, a kind, a distinct drawn object and in-plate
coordinates: `plates=1728 differences=22464 kinds=96 perPlate=13` —
VERIFY OK.

Play: serve the folder and open `game/index.html` in desktop Chrome.
Click either twin to mark a re-painting · 1 spyglass · 2 ground crew ·
3 ballast drop · 4 guess free · B plate board · L regatta chart ·
H hunt · N next dawn.

MIT licensed. Original art, names and code; no assets, no network.
