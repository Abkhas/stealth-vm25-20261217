// YOUR SCENT ARRIVES BEFORE YOU — campaign data: 36 perfume
// gardens x 4 winds. Every headline count is summed from this
// file by tools/verify.mjs; no total is ever typed twice.
(function (root) {
  'use strict';
  var DISTRICTS = [
    'Jasmine Rows', 'Cedar Court', 'The Washhouse', 'Rose Arcade',
    'Fountain Market', 'Amber Steps', 'The Glass Orangery',
    'Saffron Yard', 'Petra Vane Reach'
  ];
  var GARDEN_NAMES = [
    'First Sniff', 'Jasmine Gate', 'Wet Stone Court', 'Awning Row',
    'Cedar Shade', 'Fountain Bend', 'Washhouse Lane', 'Rose Steps',
    'Amber Court', 'Market of Bottles', 'Saffron Lane', 'Glass Court',
    'Orangery Yard', 'Perfume Arcade', 'The Long Hedge', 'Vial Court',
    'Fountain Market', 'Cedar Arcade', 'Rosewater Lane', 'Amber Arcade',
    'The Sneeze Court', 'Wash Court', 'Jasmine Arcade', 'Saffron Steps',
    'Orangery Reach', 'The Pink Ribbon', 'Cedar Reach', 'Rose Reach',
    'Fountain Reach', 'Amber Reach', 'Captain Petra Court',
    'The Master Nose', 'Vane Garden', 'The Last Vial',
    'Petra Vane Reach', 'The $500 Vial'
  ];
  // Winds change the rules, not just the arrow: plume reach, veer
  // timer and naming speed all move, so one garden plays 4 ways.
  var WINDS = [
    { name: 'East wind', dir: 0, plume: 9, veerEvery: 18, nameSecs: 2.8 },
    { name: 'South wind', dir: Math.PI / 2, plume: 10, veerEvery: 16, nameSecs: 2.6 },
    { name: 'West wind', dir: Math.PI, plume: 11, veerEvery: 15, nameSecs: 2.4 },
    { name: 'North wind', dir: -Math.PI / 2, plume: 12, veerEvery: 14, nameSecs: 2.2 }
  ];
  var NOSE_KINDS = [
    { kind: 'Patroller', trait: 'loops a fixed beat', nose: 1.0, cone: 1.0, search: 6 },
    { kind: 'Sniffer', trait: 'smells the plume 2x as far', nose: 2.0, cone: 0.9, search: 6 },
    { kind: 'Lantern', trait: 'wide bright cone', nose: 1.0, cone: 1.35, search: 5 },
    { kind: 'Sweeper', trait: 'turns in place, fast', nose: 1.1, cone: 1.0, search: 5 },
    { kind: 'Vialkeeper', trait: 'reaches a scent before it fades', nose: 1.4, cone: 1.0, search: 8 },
    { kind: 'Dozer', trait: 'sleeps, wakes on a sneeze', nose: 0.6, cone: 0.8, search: 4 },
    { kind: 'Watcher', trait: 'stands still, cone never moves', nose: 1.2, cone: 1.2, search: 7 },
    { kind: 'Searcher', trait: 'sniff meter decays slowest', nose: 1.3, cone: 1.0, search: 11 },
    { kind: 'Petra Vane, Master Nose', trait: 'names the vial in 2.8s', nose: 2.2, cone: 1.25, search: 12 }
  ];
  var TOOLS = [
    { name: 'Wash', price: 16, gain: 'plume shrinks to 3m for 10s', loss: 'lose the $60 medal' },
    { name: 'Cedar smoke', price: 22, gain: 'wardens sneeze, cones shut 3s', loss: 'search +2s after' },
    { name: 'Onion rub', price: 28, gain: 'your scent reads as kitchen', loss: 'you move at crouch speed' },
    { name: 'Rose water', price: 35, gain: 'plume points at the fountain', loss: 'every nose hears ring 3' },
    { name: 'Borrowed coat', price: 44, gain: '5s scentless sprint', loss: 'then one loud sneeze' },
    { name: 'Fountain key', price: 55, gain: 'opens the side gate', loss: 'the gate chime tolls once' }
  ];
  // Deterministic per-garden layout (seeded, no Math.random):
  // wardens, hides, vial value, and the three cover gaps the
  // headless bot solves with wash / cedar / upwind sprint.
  function gardenParams(i) {
    var wardens = 3 + Math.floor(i / 5);              // 3..10
    var hides = 4 + (i % 5);                          // 4..8
    var vial = 200 + i * 20 + (i % 4) * 15;           // $200..$945
    var gaps = [];
    for (var g = 0; g < 3; g++) {
      var blind = 2.8 + ((i * 7 + g * 13) % 24) / 10; // 2.8..5.1s blind window
      var cross = 2.6 + ((i * 3 + g * 5) % 13) / 10;  // sprint crossing
      gaps.push({ blind: blind, cross: cross, sniffer: (i + g) % 4 === 0 });
    }
    return { wardens: wardens, hides: hides, vial: vial, gaps: gaps };
  }
  function levelAt(index) {
    var garden = Math.floor(index / 4), wind = index % 4;
    var p = gardenParams(garden);
    return {
      index: index, garden: garden, wind: wind,
      name: GARDEN_NAMES[garden],
      district: DISTRICTS[Math.floor(garden / 4)],
      windDef: WINDS[wind], wardens: p.wardens, hides: p.hides,
      vial: p.vial, gaps: p.gaps, par: 42 + garden
    };
  }
  function totals() {
    var t = { gardens: GARDEN_NAMES.length, winds: WINDS.length,
      districts: DISTRICTS.length, kinds: NOSE_KINDS.length,
      levels: 0, medals: 0, shifts: 0, hides: 0, vialDollars: 0 };
    for (var i = 0; i < t.gardens * t.winds; i++) {
      var lv = levelAt(i);
      t.levels++; t.medals += 3; t.shifts += lv.wardens;
      t.hides += lv.hides; t.vialDollars += lv.vial;
    }
    return t;
  }
  root.ScentCampaign = {
    DISTRICTS: DISTRICTS, GARDEN_NAMES: GARDEN_NAMES, WINDS: WINDS,
    NOSE_KINDS: NOSE_KINDS, TOOLS: TOOLS,
    gardenParams: gardenParams, levelAt: levelAt, totals: totals
  };
})(typeof window !== 'undefined' ? window : globalThis);
