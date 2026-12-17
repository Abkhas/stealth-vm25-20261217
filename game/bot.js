// Headless bot: for every level it searches the three cover
// gaps over {sprint upwind, wash, cedar smoke, wait for the
// veer} and keeps the cheapest plan that peaks under 60% —
// never noticed. Measured by tools/verify.mjs, never claimed.
(function (root) {
  'use strict';
  function solveLevel(campaign, scent, level) {
    var spent = 0, peak = 0, plan = [];
    for (var g = 0; g < level.gaps.length; g++) {
      var gap = level.gaps[g];
      var kind = campaign.NOSE_KINDS[gap.sniffer ? 1 : 8];
      var options = [
        { move: 'sprint upwind', cost: 0, exposure: 0.32 },
        { move: 'wash $16', cost: 16, exposure: 0.18 },
        { move: 'cedar $22', cost: 22, exposure: 0.12 },
        { move: 'wait for veer', cost: 0, exposure: 0.45 }
      ];
      var best = null;
      for (var o = 0; o < options.length; o++) {
        var opt = options[o];
        // Fraction of the naming time you spend in the ribbon.
        var secs = scent.nameSeconds(kind, level.windDef, 0.8);
        var fill = 100 * (gap.cross * opt.exposure) / secs;
        if (gap.blind >= gap.cross) fill *= 0.55;  // cone turned away
        if (fill <= 60 && (!best || opt.cost < best.cost)) {
          best = { move: opt.move, cost: opt.cost, fill: fill };
        }
      }
      if (!best) return { ok: false, spent: spent, peak: 100, plan: plan };
      spent += best.cost;
      peak = Math.max(peak, best.fill);
      plan.push(best.move);
    }
    return { ok: peak <= 60, spent: spent, peak: peak, plan: plan };
  }
  function solveCampaign(campaign, scent) {
    var t = campaign.totals();
    var done = 0, spent = 0, worstPeak = 0;
    for (var i = 0; i < t.levels; i++) {
      var r = solveLevel(campaign, scent, campaign.levelAt(i));
      if (r.ok) done++;
      spent += r.spent;
      worstPeak = Math.max(worstPeak, r.peak);
    }
    return { done: done, levels: t.levels, spent: spent, worstPeak: worstPeak };
  }
  root.ScentBot = { solveLevel: solveLevel, solveCampaign: solveCampaign };
})(typeof window !== 'undefined' ? window : globalThis);
