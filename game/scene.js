// Scene rendering: a bright noon perfume market. Wardens and
// you are HUGE and colour-distinct; the safe side is mint
// (upwind), your scent is one thick pink ribbon downwind.
// Safety reads at a glance, even as a thumbnail.
(function (root) {
  'use strict';
  var INK = '#2b1e10', CREAM = '#fff8e6', MINT = '#bfe8c8',
    PINK = 'rgba(240,90,140,0.42)', SAND = '#f2d69e', SAND2 = '#e8c486',
    HEDGE = '#3e8a3a', TEAL = '#0a6964', RED = '#c62c18', GOLD = '#e9b224';

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function pill(ctx, x, y, text, bg, fg, size) {
    ctx.font = 'bold ' + (size || 15) + 'px sans-serif';
    var w = ctx.measureText(text).width + 22;
    ctx.fillStyle = bg || CREAM; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    rr(ctx, x - w / 2, y, w, (size || 15) + 13, 9); ctx.fill(); ctx.stroke();
    ctx.fillStyle = fg || INK; ctx.textAlign = 'left';
    ctx.fillText(text, x - w / 2 + 11, y + (size || 15) + 3);
    return w;
  }
  function floor(ctx, x0, y0, x1, y1) {
    for (var ty = y0; ty < y1; ty += 46)
      for (var tx = x0; tx < x1; tx += 46) {
        ctx.fillStyle = ((tx / 46 | 0) + (ty / 46 | 0)) % 2 ? SAND : SAND2;
        ctx.fillRect(tx, ty, Math.min(46, x1 - tx), Math.min(46, y1 - ty));
      }
  }
  // The mint safe wash: everything upwind of you. One glance
  // tells a new player where to stand.
  function safeWash(ctx, px, py, windDir, x0, y0, x1, y1) {
    ctx.save();
    ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
    ctx.translate(px, py); ctx.rotate(windDir);
    ctx.fillStyle = 'rgba(120,220,150,0.34)';
    ctx.fillRect(-900, -700, 900, 1400);
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = '#2c8048'; ctx.lineWidth = 4; ctx.setLineDash([12, 8]);
    ctx.beginPath();
    var nx = Math.cos(windDir + Math.PI / 2), ny = Math.sin(windDir + Math.PI / 2);
    ctx.moveTo(px - nx * 700, py - ny * 700);
    ctx.lineTo(px + nx * 700, py + ny * 700);
    ctx.stroke(); ctx.restore();
  }
  // One thick pink ribbon: your scent, arriving before you.
  function plume(ctx, px, py, windDir, plumeDef, label) {
    if (plumeDef.lengthPx <= 0) return;
    var ex = px + Math.cos(windDir) * plumeDef.lengthPx;
    var ey = py + Math.sin(windDir) * plumeDef.lengthPx;
    var nx = Math.cos(windDir + Math.PI / 2), ny = Math.sin(windDir + Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.quadraticCurveTo(
      px + Math.cos(windDir) * plumeDef.lengthPx * 0.55 + nx * plumeDef.halfWidthPx,
      py + Math.sin(windDir) * plumeDef.lengthPx * 0.55 + ny * plumeDef.halfWidthPx,
      ex, ey);
    ctx.quadraticCurveTo(
      px + Math.cos(windDir) * plumeDef.lengthPx * 0.55 - nx * plumeDef.halfWidthPx,
      py + Math.sin(windDir) * plumeDef.lengthPx * 0.55 - ny * plumeDef.halfWidthPx,
      px, py);
    ctx.fillStyle = PINK; ctx.fill();
    ctx.strokeStyle = '#d63a72'; ctx.lineWidth = 3; ctx.stroke();
    if (label) {
      var mx = px + Math.cos(windDir) * plumeDef.lengthPx * 0.52;
      var my = py + Math.sin(windDir) * plumeDef.lengthPx * 0.52;
      pill(ctx, mx, my - 14, label, '#ffe3ee', '#8c1440', 16);
    }
  }
  function cone(ctx, x, y, dir, length, half) {
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.arc(x, y, length, dir - half, dir + half); ctx.closePath();
    ctx.fillStyle = 'rgba(246,170,30,0.38)'; ctx.fill();
    ctx.strokeStyle = 'rgba(198,44,24,0.85)'; ctx.lineWidth = 3; ctx.stroke();
  }
  function hedge(ctx, x, y, w, h) {
    ctx.fillStyle = HEDGE; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    rr(ctx, x, y, w, h, 20); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#57a84e';
    for (var i = 0; i < w * h / 900; i++) {
      var cx = x + 14 + ((i * 47) % Math.max(20, w - 28));
      var cy = y + 12 + ((i * 31) % Math.max(16, h - 24));
      ctx.beginPath(); ctx.arc(cx, cy, 8, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#f6c8d8';
    for (var j = 0; j < w / 34; j++) {
      ctx.beginPath();
      ctx.arc(x + 20 + j * 34, y + h / 2 + ((j % 2) ? 8 : -8), 5, 0, 7);
      ctx.fill();
    }
  }
  function awning(ctx, x, y, w, h, c1, c2) {
    for (var i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? c1 : c2;
      ctx.fillRect(x + w * i / 6, y, w / 6, h);
    }
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(x, y, w, h);
  }
  function crate(ctx, x, y, s) {
    ctx.fillStyle = '#ac763e'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.fillRect(x, y, s, s); ctx.strokeRect(x, y, s, s);
    ctx.strokeStyle = '#784e24';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + s, y + s);
    ctx.moveTo(x + s, y); ctx.lineTo(x, y + s); ctx.stroke();
  }
  function fountain(ctx, x, y, r) {
    ctx.fillStyle = '#7ec8e3'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#bfe8f5';
    ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = GOLD;
    ctx.beginPath(); ctx.arc(x, y, 10, 0, 7); ctx.fill(); ctx.stroke();
  }
  // A warden you cannot miss: 76px across, big hat, big nose,
  // a sniff arc over the head that fills as she names you.
  function warden(ctx, x, y, dir, color, hat, sniff, dozing) {
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath(); ctx.ellipse(x, y + 34, 36, 10, 0, 0, 7); ctx.fill();
    ctx.fillStyle = color; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, 38, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd9b0';
    ctx.beginPath(); ctx.arc(x, y - 6, 21, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = hat;
    ctx.beginPath(); ctx.arc(x, y - 14, 24, Math.PI, 0); ctx.fill(); ctx.stroke();
    ctx.fillRect(x - 30, y - 16, 60, 7); ctx.strokeRect(x - 30, y - 16, 60, 7);
    var nx = x + Math.cos(dir) * 24, ny = y - 4 + Math.sin(dir) * 14;
    ctx.fillStyle = '#f2a65a';
    ctx.beginPath(); ctx.arc(nx, ny, 8, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(x - 8, y - 8, 3, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 8, y - 8, 3, 0, 7); ctx.fill();
    if (dozing) {
      ctx.font = 'bold 22px sans-serif'; ctx.fillStyle = '#264a76';
      ctx.fillText('z z', x + 26, y - 30);
    }
    if (sniff > 0) {
      ctx.strokeStyle = '#d8d8d8'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(x, y - 6, 48, -2.4, -0.7); ctx.stroke();
      ctx.strokeStyle = sniff > 0.7 ? RED : '#f68014';
      ctx.beginPath();
      ctx.arc(x, y - 6, 48, -2.4, -2.4 + 1.7 * Math.min(1, sniff));
      ctx.stroke();
    }
  }
  // You: teal, huge, the $500 vial glowing pink on your back.
  function player(ctx, x, y, crouch) {
    var r = crouch ? 30 : 36;
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath(); ctx.ellipse(x, y + 32, 34, 10, 0, 0, 7); ctx.fill();
    ctx.fillStyle = TEAL; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd9b0';
    ctx.beginPath(); ctx.arc(x, y - 8, 19, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#123f3c';
    ctx.beginPath(); ctx.arc(x, y - 16, 21, Math.PI, 0); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff5c96'; ctx.strokeStyle = INK;
    rr(ctx, x + 16, y + 2, 20, 30, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = GOLD; ctx.fillRect(x + 21, y - 6, 10, 9);
    ctx.strokeRect(x + 21, y - 6, 10, 9);
  }
  function vialIcon(ctx, x, y, s) {
    ctx.fillStyle = '#ff5c96'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    rr(ctx, x - s / 2, y - s / 2, s, s * 1.4, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = GOLD; ctx.fillRect(x - 7, y - s / 2 - 12, 14, 12);
    ctx.strokeRect(x - 7, y - s / 2 - 12, 14, 12);
  }
  root.ScentScene = {
    INK: INK, CREAM: CREAM, MINT: MINT, RED: RED, GOLD: GOLD, TEAL: TEAL,
    rr: rr, pill: pill, floor: floor, safeWash: safeWash, plume: plume,
    cone: cone, hedge: hedge, awning: awning, crate: crate,
    fountain: fountain, warden: warden, player: player, vialIcon: vialIcon
  };
})(typeof window !== 'undefined' ? window : globalThis);
