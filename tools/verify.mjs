// Verify counts, scent rules and the bot campaign.
// Run: node tools/verify.mjs  (exit 1 on any failure)
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
for (const f of ['campaign.js', 'scent.js', 'wardens.js', 'bot.js']) {
  eval(readFileSync(join(here, '..', 'game', f), 'utf8'));
}
const C = globalThis.ScentCampaign, S = globalThis.ScentModel;
const B = globalThis.ScentBot;
let fails = 0;
const check = (name, ok) => {
  console.log((ok ? 'PASS ' : 'FAIL ') + name);
  if (!ok) fails++;
};
const t = C.totals();
console.log(JSON.stringify(t));
check('36 gardens x 4 winds = 144 levels', t.levels === 144);
check('432 medals', t.medals === 432);
check('9 districts, 9 nose kinds', t.districts === 9 && t.kinds === 9);
const cover = C.levelAt(64);
check('cover is level 65 Fountain Market East wind',
  cover.name === 'Fountain Market' && cover.windDef.name === 'East wind');
const plume = S.plumeFor(cover.windDef, 'walk', {});
check('east plume is 9m', plume.metres === 9);
check('upwind point is safe (strength 0)',
  S.strengthAt(300, 300, 120, 300, 0, plume) === 0);
check('downwind point smells',
  S.strengthAt(300, 300, 460, 300, 0, plume) > 0.4);
check('washed plume shrinks to 3m',
  S.plumeFor(cover.windDef, 'walk', { washed: 5 }).metres === 3);
check('coat plume is 0m',
  S.plumeFor(cover.windDef, 'sprint', { coat: 5 }).metres === 0);
const petra = C.NOSE_KINDS[8];
check('Petra names at full strength in ~1.3s, 2.8s nominal',
  Math.abs(S.nameSeconds(petra, cover.windDef, 1) - 2.8 / 2.2) < 0.01);
check('wind veers 90 degrees after one cycle',
  Math.abs(S.windState(cover.windDef, 18).dir - Math.PI / 2) < 1e-9);
check('near miss needs peak 70-99 then recovery',
  S.isNearMiss(87, 60) && !S.isNearMiss(65, 40) && !S.isNearMiss(100, 60));
const bot = B.solveCampaign(C, S);
console.log('bot', JSON.stringify(bot));
check('bot finishes all 144 levels unseen', bot.done === 144);
check('bot peak under 60%', bot.worstPeak <= 60);
process.exit(fails ? 1 : 0);
