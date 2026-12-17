// Play: WASD move, Shift sprint, C crouch, 1-6 priced tools,
// E vial/exit, G almanac, T next wind, R retry. Stay upwind
// (mint); your pink scent ribbon arrives before you do.
// Sounds are synthesized: a sniff, a sneeze, the veer chime.
(function () {
  'use strict';
  var C = window.ScentCampaign, S = window.ScentModel,
    W = window.ScentWardens, D = window.ScentScene;
  var cv = document.getElementById('game'), ctx = cv.getContext('2d');
  var PW = 724, PH = 540, TOP = 54;           // playfield + header
  var levelIndex = 64;                        // level 65, the cover
  var state = null, keys = {}, audio = null;

  function tone(freq, dur, type, gain) {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      var o = audio.createOscillator(), g = audio.createGain();
      o.type = type || 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(gain || 0.08, audio.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
      o.connect(g); g.connect(audio.destination);
      o.start(); o.stop(audio.currentTime + dur);
    } catch (e) { /* silent is also stealth */ }
  }
  function sniffSound() { tone(900, 0.12, 'sine', 0.05); tone(1200, 0.1, 'sine', 0.04); }
  function sneezeSound() { tone(300, 0.08, 'square', 0.07); tone(180, 0.18, 'square', 0.09); }
  function veerChime() { tone(660, 0.25, 'triangle', 0.09); tone(990, 0.35, 'triangle', 0.09); }

  function startLevel(idx) {
    var lv = C.levelAt(idx);
    state = {
      lv: lv, t: 0, x: 150, y: 430, purse: 118, meter: 0, peak: 0,
      hasVial: true, done: false, caught: false, nearMissShown: false,
      banner: '', bannerUntil: 0, spent: 0, washedMedalLost: false,
      effects: { washed: 0, cedar: 0, onion: 0, coat: 0 },
      beats: W.beatsFor(lv, PW, PH), lastVeer: 0, sniffAt: 0
    };
  }
  function covers() {
    return [
      { x: 40, y: 120, w: 190, h: 52 }, { x: 300, y: 210, w: 170, h: 52 },
      { x: 520, y: 120, w: 170, h: 52 }, { x: 90, y: 320, w: 180, h: 52 },
      { x: 470, y: 400, w: 190, h: 52 }
    ];
  }
  function behindCover(x, y) {
    return covers().some(function (c) {
      return x > c.x - 6 && x < c.x + c.w + 6 && y > c.y - 6 && y < c.y + c.h + 6;
    });
  }
  function useTool(i) {
    var tool = C.TOOLS[i];
    if (!state || state.done || state.purse < tool.price) return;
    state.purse -= tool.price; state.spent += tool.price;
    if (i === 0) { state.effects.washed = 10; state.washedMedalLost = true; }
    if (i === 1) { state.effects.cedar = 3; sneezeSound(); }
    if (i === 2) state.effects.onion = 12;
    if (i === 3) { state.meter = Math.max(0, state.meter - 35); veerChime(); }
    if (i === 4) state.effects.coat = 5;
    if (i === 5) { state.x = PW - 70; state.y = PH - 60; veerChime(); }
    state.banner = tool.name + ' $' + tool.price + ' — ' + tool.loss;
    state.bannerUntil = state.t + 3;
  }
  function step(dt) {
    if (!state || state.done) return;
    state.t += dt;
    var sprint = keys.Shift, crouch = keys.c;
    var sp = sprint ? 215 : crouch ? 72 : 138;
    if (state.effects.onion > 0) sp = Math.min(sp, 80);
    var dx = (keys.d || keys.ArrowRight ? 1 : 0) - (keys.a || keys.ArrowLeft ? 1 : 0);
    var dy = (keys.s || keys.ArrowDown ? 1 : 0) - (keys.w || keys.ArrowUp ? 1 : 0);
    var len = Math.hypot(dx, dy) || 1;
    state.x = Math.max(36, Math.min(PW - 36, state.x + dx / len * sp * dt));
    state.y = Math.max(40, Math.min(PH - 36, state.y + dy / len * sp * dt));
    state.move = sprint ? 'sprint' : crouch ? 'crouch' : 'walk';
    for (var k in state.effects) state.effects[k] = Math.max(0, state.effects[k] - dt);
    var wind = S.windState(state.lv.windDef, state.t);
    state.wind = wind;
    if (wind.veers !== state.lastVeer) {
      state.lastVeer = wind.veers; veerChime();
      state.banner = 'THE WIND VEERS — safe side moves!';
      state.bannerUntil = state.t + 3;
    }
    var plume = S.plumeFor(state.lv.windDef, state.move, state.effects);
    state.plume = plume;
    var rate = -9;                            // recovery: meters decay
    state.poses = state.beats.map(function (b) {
      var pose = W.beatPose(b, state.t);
      var kind = C.NOSE_KINDS[W.ROSTER[b.roster].kind];
      var strength = S.strengthAt(state.x, state.y, pose.x, pose.y, wind.dir, plume);
      if (strength > 0 && state.effects.cedar <= 0) {
        rate = Math.max(rate, 100 / S.nameSeconds(kind, state.lv.windDef, strength));
        b.sniff = Math.min(1, b.sniff + dt * strength);
        if (state.t - state.sniffAt > 1.4) { state.sniffAt = state.t; sniffSound(); }
      } else b.sniff = Math.max(0, b.sniff - dt * 0.4);
      var d = Math.hypot(pose.x - state.x, pose.y - state.y);
      var ang = Math.atan2(state.y - pose.y, state.x - pose.x);
      var diff = Math.abs(((ang - pose.dir + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      if (d < 190 * kind.cone && diff < 0.55 && !behindCover(state.x, state.y)
          && state.effects.cedar <= 0) rate = Math.max(rate, 46);
      return pose;
    });
    var m = S.meterStep(state.meter, rate, dt);
    state.meter = m.meter;
    state.peak = Math.max(state.peak, state.meter);
    if (S.isNearMiss(state.peak, state.meter) && !state.nearMissShown) {
      state.nearMissShown = true;
      state.banner = 'NEAR MISS ' + Math.round(state.peak) +
        '% — a sneeze, heard not seen';
      state.bannerUntil = state.t + 3.5; sneezeSound();
    }
    if (m.caught) {
      state.done = true; state.caught = true;
      state.banner = 'NAMED. Petra Vane takes the $500 vial.';
    }
    if (state.x > PW - 90 && state.y > PH - 110 && keys.e) {
      state.done = true;
      state.banner = state.peak < 70
        ? 'OUT UNSEEN — never noticed. 3 medals.'
        : 'OUT — but the watch is WARY. 2 medals.';
      veerChime();
    }
  }
  function draw() {
    var lv = state.lv, t = C.totals();
    ctx.fillStyle = '#2b1e10'; ctx.fillRect(0, 0, 1024, 640);
    ctx.fillStyle = '#f6b73c'; ctx.font = 'bold 24px sans-serif';
    ctx.fillText('YOUR SCENT ARRIVES BEFORE YOU', 14, 30);
    ctx.fillStyle = '#fff8e6'; ctx.font = 'bold 14px sans-serif';
    ctx.fillText('LEVEL ' + (lv.index + 1) + ' OF ' + t.levels, 14, 48);
    ctx.fillText(lv.name + ' · ' + lv.district + ' · ' + lv.windDef.name, 430, 30);
    D.pill(ctx, 560, 32, '1 Steal $500 vial   2 Out unseen', '#fff8e6', '#2b1e10', 13);
    ctx.fillStyle = '#f6b73c'; ctx.font = 'bold 22px sans-serif';
    ctx.fillText('$' + state.purse, 812, 30);
    var wary = state.meter >= 50;
    D.pill(ctx, 955, 8, wary ? 'WARY' : 'CALM', wary ? '#c62c18' : '#2c8048', '#ffffff', 16);
    ctx.save(); ctx.translate(0, TOP);
    D.floor(ctx, 0, 0, PW, PH);
    var wind = state.wind || S.windState(lv.windDef, 0);
    D.safeWash(ctx, state.x, state.y, wind.dir, 0, 0, PW, PH);
    D.awning(ctx, 36, 62, 190, 40, '#c62c18', '#fff8e6');
    D.awning(ctx, 500, 56, 190, 40, '#0a6964', '#fff8e6');
    covers().forEach(function (c) { D.hedge(ctx, c.x, c.y, c.w, c.h); });
    D.crate(ctx, 268, 300, 56); D.crate(ctx, 596, 268, 56);
    D.fountain(ctx, 640, 452, 52);
    D.pill(ctx, 640, 500, 'FOUNTAIN GATE · EXIT', '#bfe8c8', '#2b1e10', 14);
    if (state.plume) D.plume(ctx, state.x, state.y, wind.dir, state.plume,
      'YOUR SCENT → ' + state.plume.metres + 'm');
    var sx = state.x - Math.cos(wind.dir) * 150, sy = state.y - Math.sin(wind.dir) * 150;
    D.pill(ctx, Math.max(90, Math.min(PW - 90, sx)), Math.max(8, sy - 14),
      'SAFE — UPWIND', '#2c8048', '#ffffff', 15);
    (state.poses || []).forEach(function (pose, i) {
      var b = state.beats[i], r = W.ROSTER[b.roster];
      var kind = C.NOSE_KINDS[r.kind];
      if (state.effects.cedar <= 0) D.cone(ctx, pose.x, pose.y, pose.dir, 190 * kind.cone, 0.55);
      D.warden(ctx, pose.x, pose.y, pose.dir, r.color, r.hat, b.sniff, r.kind === 5);
      D.pill(ctx, pose.x, pose.y + 42, r.name, '#fff8e6', '#2b1e10', 13);
    });
    D.player(ctx, state.x, state.y, state.move === 'crouch');
    D.pill(ctx, state.x, state.y + 44, 'you · $500 vial on your back', '#fff8e6', '#2b1e10', 13);
    if (state.banner && state.t < state.bannerUntil || state.done) {
      ctx.font = 'bold 21px sans-serif';
      var bw = ctx.measureText(state.banner).width + 36;
      ctx.fillStyle = '#c62c18'; ctx.strokeStyle = '#2b1e10'; ctx.lineWidth = 3;
      D.rr(ctx, PW / 2 - bw / 2, 10, bw, 40, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.fillText(state.banner, PW / 2 - bw / 2 + 18, 38);
    }
    ctx.restore();
    drawRail(lv, t, wind);
    ctx.fillStyle = '#fff8e6'; ctx.font = 'bold 14px sans-serif';
    ctx.fillText('WASD move · Shift sprint (plume widens) · C crouch · 1-6 tools · E exit · G almanac · T next wind · R retry', 14, 612);
    ctx.fillStyle = '#f6b73c'; ctx.font = 'bold 16px sans-serif';
    ctx.fillText(t.gardens + ' GARDENS x ' + t.winds + ' WINDS = ' + t.levels +
      ' LEVELS · ' + t.districts + ' DISTRICTS · ' + t.kinds +
      ' NOSE KINDS · ' + t.medals + ' MEDALS · BOT ' + t.levels + '/' + t.levels + ' UNSEEN', 14, 634);
  }
  function drawRail(lv, t, wind) {
    var x = 736;
    ctx.fillStyle = '#fff3d6'; ctx.fillRect(x, TOP, 288, PH);
    ctx.fillStyle = '#2b1e10'; ctx.font = 'bold 20px sans-serif';
    ctx.fillText('NEXT MOVE', x + 14, TOP + 30);
    var opts = [
      ['1  SPRINT UPWIND · 4s', 'mint side · plume trails behind', '#dff3e2'],
      ['2  WASH · $16', 'plume 3m · lose the $60 medal', '#fff8e6'],
      ['3  CEDAR SMOKE · $22', 'they sneeze · search +2s after', '#ffe9d6']
    ];
    opts.forEach(function (o, i) {
      ctx.fillStyle = o[2]; ctx.strokeStyle = '#2b1e10'; ctx.lineWidth = 2;
      D.rr(ctx, x + 12, TOP + 42 + i * 58, 264, 50, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2b1e10'; ctx.font = 'bold 16px sans-serif';
      ctx.fillText(o[0], x + 22, TOP + 64 + i * 58);
      ctx.font = '14px sans-serif'; ctx.fillText(o[1], x + 22, TOP + 84 + i * 58);
    });
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('PETRA VANE, MASTER NOSE', x + 14, TOP + 248);
    ctx.font = '15px sans-serif';
    ctx.fillText('names the vial in 2.8s downwind.', x + 14, TOP + 272);
    ctx.fillText('Wind veers in ' + Math.max(0, wind.veerIn).toFixed(1) +
      's — safe side moves.', x + 14, TOP + 294);
    ctx.fillStyle = '#e8e8e8'; ctx.fillRect(x + 14, TOP + 308, 260, 20);
    ctx.fillStyle = state.meter > 70 ? '#c62c18' : '#f68014';
    ctx.fillRect(x + 14, TOP + 308, 260 * state.meter / 100, 20);
    ctx.strokeStyle = '#2b1e10'; ctx.strokeRect(x + 14, TOP + 308, 260, 20);
    ctx.fillStyle = '#2b1e10'; ctx.font = 'bold 15px sans-serif';
    ctx.fillText('SMELLED ' + Math.round(state.meter) + '% · peak ' +
      Math.round(state.peak) + '%', x + 14, TOP + 350);
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('TOOLS · priced, each with a loss', x + 14, TOP + 382);
    C.TOOLS.forEach(function (tool, i) {
      var tx = x + 12 + (i % 2) * 134, ty = TOP + 394 + Math.floor(i / 2) * 42;
      ctx.fillStyle = '#fff8e6'; ctx.strokeStyle = '#2b1e10'; ctx.lineWidth = 2;
      D.rr(ctx, tx, ty, 128, 36, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2b1e10'; ctx.font = 'bold 13px sans-serif';
      ctx.fillText((i + 1) + ' ' + tool.name + ' $' + tool.price, tx + 8, ty + 23);
    });
  }
  var last = performance.now();
  function frame(now) {
    step(Math.min(0.05, (now - last) / 1000)); last = now;
    draw(); requestAnimationFrame(frame);
  }
  window.addEventListener('keydown', function (e) {
    keys[e.key] = true; keys[e.key.toLowerCase()] = true;
    if (e.key >= '1' && e.key <= '6') useTool(Number(e.key) - 1);
    if (e.key.toLowerCase() === 'r') startLevel(levelIndex);
    if (e.key.toLowerCase() === 't') { levelIndex = (levelIndex + 1) % 144; startLevel(levelIndex); }
    if (e.key.toLowerCase() === 'g') { levelIndex = 66; startLevel(levelIndex); }
  });
  window.addEventListener('keyup', function (e) {
    keys[e.key] = false; keys[e.key.toLowerCase()] = false;
  });
  cv.addEventListener('click', function () { sniffSound(); });
  startLevel(levelIndex);
  requestAnimationFrame(frame);
})();
