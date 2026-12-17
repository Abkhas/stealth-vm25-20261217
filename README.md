# YOUR SCENT ARRIVES BEFORE YOU

[![make.fun](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm25-20261217/rank.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm25-20261217/reward.svg)](https://make.fun/c/best-stealth-game-20261216-1200)

**Your stolen vial perfumes a pink ribbon 9 metres downwind —
your scent arrives before you do. Stay upwind, in the mint.**

A top-down stealth game in the noon perfume gardens: **36 gardens
x 4 winds = 144 levels, 9 districts, 9 nose kinds, 432 medals,
880 warden shifts, 856 hides, $82,440 of vials** (summed from
the campaign data by `tools/verify.mjs`, never typed twice).
The wind carries your scent downwind in one thick ribbon you
can read at a glance: mint is safe (upwind), pink is where a
nose names the vial. Each wind moves the rules — plume reach
9m to 12m, veer timer 18s to 14s, naming speed 2.8s to 2.2s —
and the wind **veers 90 degrees on a timer** with a 3-second
chime warning, so yesterday's safe corner becomes downwind.

In level 65, Fountain Market in an East wind, you carry the
**$500 vial** with a $118 purse at a near-miss 87% smelled:
**sprint upwind for 4s** on the mint side, **wash for $16**
and lose the $60 medal, or **cedar smoke for $22** so the
wardens sneeze and search 2s longer after. Caught downwind,
the $500 vial is Petra Vane's — the Master Nose names it in
2.8 seconds. Five named noses hold the garden: Odo turns in
3.1s, Bram dozes and wakes on a sneeze, Tove watches with a
fixed cone, Petra sniffs the ribbon, Mireille works the path.
Nine nose kinds play differently — Sniffers smell the plume
twice as far, Dozers wake only on a sneeze, Searchers decay
slowest, Petra names fastest. Six priced tools each carry a
loss: wash $16, cedar $22, onion $28, rose water $35, borrowed
coat $44, fountain key $55. Peaking at 70–99% is a near miss —
*a sneeze, heard not seen* — and the watch turns WARY; finishing
under 70% is *never noticed* and earns the third medal. Every
level ends in a debrief report card. A headless bot searching
sprint-upwind / wash / cedar / wait-for-veer per cover gap
finishes **all 144 levels never noticed**, spends $1,456 across
the campaign and never peaks above 58.5% — measured, not claimed.
Sniffs, sneezes and the veer chime are synthesized in code.

Play: WASD or arrows move, Shift sprint (plume widens), C
crouch (plume thins), 1–6 tools, E exit, G almanac, T next
wind, R retry. Serve the folder and open `game/index.html` in
a desktop browser; no network, no build. Verify counts, scent
rules and the bot campaign with `node tools/verify.mjs`;
re-render the screenshots with `python3 tools/render-screenshots.py`.
