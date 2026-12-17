// The House of Noses: named wardens, each a kind with a trait
// you can learn. Petra Vane, Master Nose, names the vial in
// 2.8s; a Dozer only wakes when somebody sneezes.
(function (root) {
  'use strict';
  var ROSTER = [
    { name: 'Petra Vane', kind: 8, color: '#c62c18', hat: '#7a1608',
      line: 'names the vial in 2.8s' },
    { name: 'Bram', kind: 5, color: '#74368c', hat: '#46205c',
      line: 'dozing, wakes on a sneeze' },
    { name: 'Tove', kind: 6, color: '#264a76', hat: '#16304f',
      line: 'watching, cone fixed' },
    { name: 'Ansel', kind: 7, color: '#f68014', hat: '#a85408',
      line: 'searching, losing you' },
    { name: 'Mireille', kind: 1, color: '#2c8048', hat: '#1a5230',
      line: 'sniffs the fountain path' },
    { name: 'Odo', kind: 0, color: '#0a6964', hat: '#06423f',
      line: 'loops the hedge beat' },
    { name: 'Sabel', kind: 2, color: '#b8860b', hat: '#7a5a08',
      line: 'lantern cone, wide and bright' },
    { name: 'Rune', kind: 3, color: '#8c2c50', hat: '#5c1c34',
      line: 'turns fast, in place' },
    { name: 'Ilsa', kind: 4, color: '#445566', hat: '#2c3844',
      line: 'reaches a scent before it fades' },
    { name: 'Noor', kind: 0, color: '#5c6e14', hat: '#3c480c',
      line: 'loops the rose beat' }
  ];
  // Cover level 65 (Fountain Market, East wind): five named
  // noses, huge on screen, countdowns you can plan around.
  function coverWardens() {
    return [
      { roster: 5, x: 150, y: 150, dir: 0.4, state: 'patrolling', note: 'Odo · turns in 3.1s' },
      { roster: 1, x: 330, y: 128, dir: 1.4, state: 'dozing', note: 'Bram · dozing, wakes on a sneeze' },
      { roster: 2, x: 560, y: 150, dir: 2.6, state: 'watching', note: 'Tove · watching' },
      { roster: 0, x: 500, y: 330, dir: 3.4, state: 'sniffing', note: 'Petra Vane · names it in 2.8s' },
      { roster: 4, x: 250, y: 470, dir: -0.6, state: 'patrolling', note: 'Mireille · sniffing the path' }
    ];
  }
  // Patrol beats for any level: deterministic loops around the
  // garden so patience is rewarded and routes can be learned.
  function beatsFor(level, w, h) {
    var beats = [];
    for (var i = 0; i < level.wardens; i++) {
      var cx = w * (0.22 + 0.56 * ((i * 37) % 10) / 10);
      var cy = h * (0.2 + 0.6 * ((i * 53) % 10) / 10);
      var r = 60 + (i % 4) * 28;
      beats.push({
        roster: i % ROSTER.length, cx: cx, cy: cy, r: r,
        phase: i * 1.7, speed: 0.16 + (i % 3) * 0.05,
        state: 'patrolling', sniff: 0
      });
    }
    return beats;
  }
  function beatPose(beat, t) {
    var a = beat.phase + t * beat.speed;
    return {
      x: beat.cx + Math.cos(a) * beat.r,
      y: beat.cy + Math.sin(a) * beat.r * 0.62,
      dir: a + Math.PI / 2
    };
  }
  root.ScentWardens = {
    ROSTER: ROSTER, coverWardens: coverWardens,
    beatsFor: beatsFor, beatPose: beatPose
  };
})(typeof window !== 'undefined' ? window : globalThis);
