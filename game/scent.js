// The scent model: your stolen vial perfumes a thick ribbon
// downwind of you. Upwind is safe at a glance (mint); inside
// the pink ribbon a nose names the vial in seconds. The wind
// veers on a timer, so the safe side of the garden moves.
(function (root) {
  'use strict';
  var PX_PER_M = 30;
  // Plume state from how you move and what you spent.
  function plumeFor(windDef, move, effects) {
    var metres = windDef.plume;
    if (move === 'sprint') metres += 2;       // faster, wider ribbon
    if (move === 'crouch') metres -= 2;       // low, thin ribbon
    if (effects.washed > 0) metres = Math.min(metres, 3);
    if (effects.coat > 0) metres = 0;         // scentless, briefly
    if (effects.onion > 0) metres = Math.min(metres, 4);
    return {
      metres: Math.max(0, metres),
      lengthPx: Math.max(0, metres) * PX_PER_M,
      halfWidthPx: 26 + metres * 7 + (move === 'sprint' ? 14 : 0)
    };
  }
  // Is a point inside the ribbon? Returns 0..1 strength:
  // strongest near you, fading to the ribbon's tip.
  function strengthAt(px, py, x, y, windDir, plume) {
    if (plume.lengthPx <= 0) return 0;
    var dx = x - px, dy = y - py;
    var along = dx * Math.cos(windDir) + dy * Math.sin(windDir);
    if (along < 0 || along > plume.lengthPx) return 0;  // upwind = safe
    var across = Math.abs(-dx * Math.sin(windDir) + dy * Math.cos(windDir));
    var widthHere = 18 + (plume.halfWidthPx - 18) * (along / plume.lengthPx);
    if (across > widthHere) return 0;
    return (1 - along / plume.lengthPx * 0.55) * (1 - across / widthHere * 0.4);
  }
  // Seconds for a nose of this kind to name the vial at strength s.
  function nameSeconds(kind, windDef, strength) {
    if (strength <= 0) return Infinity;
    return windDef.nameSecs / (kind.nose * strength);
  }
  // The wind veers: 3s of warning chime, then the ribbon swings
  // 90 degrees and yesterday's safe corner is downwind.
  function windState(windDef, t) {
    var cycle = windDef.veerEvery;
    var phase = t % cycle;
    var veers = Math.floor(t / cycle);
    var dir = windDef.dir + veers * (Math.PI / 2);
    return {
      dir: dir, veers: veers,
      veerIn: cycle - phase,
      warning: cycle - phase <= 3
    };
  }
  // Detection bookkeeping shared by play + bot: peak, near miss
  // (70-99% then recovery), wary (>=50%), caught (100%).
  function meterStep(meter, ratePerSec, dt) {
    var next = Math.max(0, Math.min(100, meter + ratePerSec * dt));
    return {
      meter: next,
      wary: next >= 50,
      caught: next >= 100
    };
  }
  function isNearMiss(peak, meterNow) {
    return peak >= 70 && peak < 100 && meterNow < peak - 12;
  }
  root.ScentModel = {
    PX_PER_M: PX_PER_M, plumeFor: plumeFor, strengthAt: strengthAt,
    nameSeconds: nameSeconds, windState: windState,
    meterStep: meterStep, isNearMiss: isNearMiss
  };
})(typeof window !== 'undefined' ? window : globalThis);
