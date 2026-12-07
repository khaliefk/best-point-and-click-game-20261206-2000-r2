// Rendering: three painted scenes with one dusk palette. Each scene has
// a clear focal point: the gold bell and lantern on the pier, the cat on
// the workbench in the boathouse, the barnacle chest at the shrine. The
// sea rises with the tide, the lantern throws real light once lit, and
// live hotspots sparkle so the usable spots read at a glance.

import { VIEW_W, VIEW_H, PALETTE } from './config.js';
import { sceneHotspots, activeHotspotIds } from './scenes.js';
import { drawMara, drawRanu, drawCat, drawGull } from './characters.js';

function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function paintSky(ctx, time) {
  const g = ctx.createLinearGradient(0, 0, 0, 470);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(1, PALETTE.skyGlow);
  rect(ctx, 0, 0, VIEW_W, 470, g);
  // stars up top
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  for (let i = 0; i < 46; i++) {
    const sx = (i * 173) % VIEW_W;
    const sy = (i * 67) % 190;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(time * 1.4 + i));
    ctx.globalAlpha = tw * 0.8;
    ctx.fillRect(sx, sy, 2.4, 2.4);
  }
  ctx.globalAlpha = 1;
  // moon with halo
  const halo = ctx.createRadialGradient(1080, 92, 8, 1080, 92, 120);
  halo.addColorStop(0, 'rgba(255,240,200,0.5)');
  halo.addColorStop(1, 'rgba(255,240,200,0)');
  rect(ctx, 950, 0, 260, 230, halo);
  circle(ctx, 1080, 92, 34, '#fdf3d0');
  circle(ctx, 1068, 84, 7, '#e8d9a8');
  circle(ctx, 1092, 102, 5, '#e8d9a8');
  // slow clouds
  ctx.fillStyle = 'rgba(30,28,64,0.55)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 380 + time * 7) % (VIEW_W + 320)) - 160;
    const cy = 60 + i * 34;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 110, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 60, cy + 8, 80, 15, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // distant headland and lighthouse silhouette
  ctx.fillStyle = '#23204a';
  ctx.beginPath();
  ctx.moveTo(0, 400);
  ctx.lineTo(180, 340);
  ctx.lineTo(340, 400);
  ctx.lineTo(340, 470);
  ctx.lineTo(0, 470);
  ctx.fill();
  rect(ctx, 128, 268, 20, 84, '#2b2760');
  rect(ctx, 122, 256, 32, 14, '#2b2760');
  circle(ctx, 138, 263, 5, '#ffe9a3');
}

function paintSea(ctx, time, tide) {
  const seaTop = 430 - tide * 46;
  const g = ctx.createLinearGradient(0, seaTop, 0, VIEW_H);
  g.addColorStop(0, PALETTE.seaMid);
  g.addColorStop(1, PALETTE.seaDeep);
  rect(ctx, 0, seaTop, VIEW_W, VIEW_H - seaTop, g);
  // moon glitter path
  ctx.fillStyle = 'rgba(255,233,163,0.5)';
  for (let i = 0; i < 16; i++) {
    const gy = seaTop + 14 + i * 15;
    const gw = 26 + i * 7 + Math.sin(time * 2 + i * 1.7) * 12;
    ctx.fillRect(1080 - gw / 2, gy, gw, 3);
  }
  // wave lines
  ctx.strokeStyle = 'rgba(191,232,221,0.5)';
  ctx.lineWidth = 2.4;
  for (let row = 0; row < 5; row++) {
    ctx.beginPath();
    for (let x = 0; x <= VIEW_W; x += 32) {
      const y = seaTop + 22 + row * 34 + Math.sin(time * 1.6 + x * 0.02 + row) * 4;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  return seaTop;
}

function drawLanternPost(ctx, state, time) {
  const f = state.flags;
  // post and crossarm
  rect(ctx, 152, 240, 16, 280, '#3a2a22');
  rect(ctx, 118, 226, 84, 12, '#3a2a22');
  // lantern cage
  rect(ctx, 128, 238, 64, 86, '#241a2e');
  rect(ctx, 124, 230, 72, 10, PALETTE.brassDark);
  rect(ctx, 124, 322, 72, 10, PALETTE.brassDark);
  if (f.lanternLit) {
    const flicker = 0.9 + Math.sin(time * 9) * 0.06 + Math.sin(time * 23) * 0.04;
    const glow = ctx.createRadialGradient(160, 282, 6, 160, 282, 260 * flicker);
    glow.addColorStop(0, 'rgba(255,217,122,0.85)');
    glow.addColorStop(0.35, 'rgba(255,180,84,0.32)');
    glow.addColorStop(1, 'rgba(255,180,84,0)');
    rect(ctx, -110, 10, 540, 540, glow);
    rect(ctx, 136, 246, 48, 70, '#ffe9a3');
    ctx.fillStyle = '#ff9d3c';
    ctx.beginPath();
    ctx.ellipse(160, 292, 10, 20 + Math.sin(time * 11) * 3, 0, 0, Math.PI * 2);
    ctx.fill();
    circle(ctx, 160, 298, 5, '#fff3c8');
  } else {
    rect(ctx, 136, 246, 48, 70, '#4a4668');
    if (f.lanternWick) rect(ctx, 156, 282, 8, 26, '#e8e2cc');
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(140, 250, 10, 62);
  }
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.strokeRect(128, 238, 64, 86);
}

function drawBellTower(ctx, state, time) {
  const f = state.flags;
  // timber frame
  rect(ctx, 862, 130, 18, 390, '#3a2a22');
  rect(ctx, 1000, 130, 18, 390, '#3a2a22');
  rect(ctx, 842, 108, 196, 24, '#4a3428');
  rect(ctx, 842, 300, 196, 14, '#4a3428');
  ctx.strokeStyle = '#2c1f18';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(880, 300);
  ctx.lineTo(1000, 150);
  ctx.stroke();
  // rope
  ctx.strokeStyle = '#c9a35f';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(990, 140);
  ctx.quadraticCurveTo(1010, 260, 1002, 380);
  ctx.stroke();
  // the bell itself, swinging when rung
  ctx.save();
  ctx.translate(940, 132);
  ctx.rotate(Math.sin(time * 6) * 0.16 * state.bellSwing);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.lineTo(16, 0);
  ctx.quadraticCurveTo(20, 60, 44, 108);
  ctx.lineTo(52, 128);
  ctx.lineTo(-52, 128);
  ctx.quadraticCurveTo(-44, 108, -20, 60);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.ellipse(-18, 62, 9, 34, 0.15, 0, Math.PI * 2);
  ctx.fill();
  rect(ctx, -56, 124, 112, 12, PALETTE.brassDark);
  if (f.clapperFitted) {
    ctx.strokeStyle = '#5a4632';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 60);
    ctx.lineTo(0, 126);
    ctx.stroke();
    circle(ctx, 0, 132, 10, '#3a3a46');
  } else {
    ctx.fillStyle = 'rgba(20,16,31,0.55)';
    ctx.beginPath();
    ctx.ellipse(0, 128, 30, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  if (state.bellSwing > 0.05) {
    ctx.strokeStyle = 'rgba(255,217,122,0.7)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      const r = 90 + i * 34 + Math.sin(time * 6) * 6;
      ctx.globalAlpha = state.bellSwing * (0.8 - i * 0.22);
      ctx.beginPath();
      ctx.arc(940, 230, r, -0.7, 0.7);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(940, 230, r, Math.PI - 0.7, Math.PI + 0.7);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}

function paintPier(ctx, state, time) {
  paintSky(ctx, time);
  const seaTop = paintSea(ctx, time, state.tide);
  const f = state.flags;
  // deck
  const deckY = 500;
  rect(ctx, 0, deckY, VIEW_W, VIEW_H - deckY, PALETTE.deckWood);
  ctx.fillStyle = PALETTE.deckDark;
  for (let x = 0; x < VIEW_W; x += 92) ctx.fillRect(x, deckY, 4, VIEW_H - deckY);
  rect(ctx, 0, deckY, VIEW_W, 8, '#86604a');
  // deck posts into the water
  for (const px of [60, 420, 760, 1120]) rect(ctx, px, deckY + 30, 18, 120, '#3a2a22');
  // water lapping the deck edge as the tide grows
  ctx.fillStyle = 'rgba(29,90,116,0.75)';
  ctx.fillRect(0, deckY + 150 - state.tide * 60, VIEW_W, 70);
  ctx.strokeStyle = 'rgba(191,232,221,0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 0; x <= VIEW_W; x += 28) {
    const y = deckY + 150 - state.tide * 60 + Math.sin(time * 2 + x * 0.03) * 3;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  void seaTop;

  drawLanternPost(ctx, state, time);
  // tide gauge board
  rect(ctx, 252, 300, 46, 140, '#e8e2cc');
  rect(ctx, 258, 312, 34, 116, '#2b2760');
  const gaugeH = 116 * state.tide;
  rect(ctx, 258, 428 - gaugeH, 34, gaugeH, '#3fa7c4');
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 13px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TIDE', 275, 296);
  rect(ctx, 268, 440, 14, 70, '#3a2a22');

  // kiosk with striped awning
  rect(ctx, 312, 380, 230, 140, '#5a3a2c');
  rect(ctx, 300, 362, 254, 22, '#7a4a34');
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? '#d64541' : '#f2e3c8';
    ctx.beginPath();
    ctx.moveTo(296 + i * 44, 362);
    ctx.lineTo(340 + i * 44, 362);
    ctx.lineTo(332 + i * 44, 388);
    ctx.lineTo(304 + i * 44, 388);
    ctx.fill();
  }
  rect(ctx, 330, 410, 80, 60, '#2c2438');
  ctx.fillStyle = '#ffe9a3';
  ctx.font = '700 17px Verdana, sans-serif';
  ctx.fillText('FERRY', 427, 402);
  // boat hook leaning on the kiosk
  if (!f.hookTaken) {
    ctx.strokeStyle = '#a8763e';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(352, 500);
    ctx.lineTo(372, 356);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(374, 350, 11, Math.PI * 0.9, Math.PI * 2.1);
    ctx.stroke();
  }
  // crate and sailcloth
  rect(ctx, 408, 448, 116, 72, '#8a6238');
  ctx.strokeStyle = '#5f4023';
  ctx.lineWidth = 4;
  ctx.strokeRect(408, 448, 116, 72);
  ctx.beginPath();
  ctx.moveTo(408, 448);
  ctx.lineTo(524, 520);
  ctx.moveTo(524, 448);
  ctx.lineTo(408, 520);
  ctx.stroke();
  if (!f.clothTaken) {
    ctx.fillStyle = '#e8e2cc';
    ctx.beginPath();
    ctx.moveTo(420, 448);
    ctx.quadraticCurveTo(466, 418, 514, 448);
    ctx.lineTo(500, 462);
    ctx.lineTo(432, 462);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d64541';
    ctx.fillRect(452, 434, 28, 7);
  }
  // fish bucket with crab
  ctx.fillStyle = '#7d8a99';
  ctx.beginPath();
  ctx.moveTo(712, 478);
  ctx.lineTo(798, 478);
  ctx.lineTo(788, 540);
  ctx.lineTo(722, 540);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d6a78';
  ctx.fillRect(708, 468, 94, 12);
  if (!f.fishTaken) {
    ctx.fillStyle = '#cfd8e6';
    ctx.beginPath();
    ctx.ellipse(742, 466, 20, 9, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(758, 460);
    ctx.lineTo(774, 448);
    ctx.lineTo(772, 468);
    ctx.fill();
    circle(ctx, 736, 463, 3, '#22304a');
    // crab claws over the rim
    ctx.fillStyle = '#d64541';
    circle(ctx, 788, 458, 10, '#d64541');
    circle(ctx, 800, 466, 8, '#d64541');
    ctx.fillStyle = '#fff';
    circle(ctx, 791, 454, 2.6, '#fff');
  }
  drawBellTower(ctx, state, time);
  // boathouse facade and door
  rect(ctx, 1038, 230, 200, 290, '#4a3428');
  ctx.fillStyle = '#33241c';
  ctx.beginPath();
  ctx.moveTo(1026, 232);
  ctx.lineTo(1138, 168);
  ctx.lineTo(1250, 232);
  ctx.closePath();
  ctx.fill();
  rect(ctx, 1092, 320, 92, 200, '#6b4632');
  ctx.strokeStyle = '#3a2a22';
  ctx.lineWidth = 4;
  ctx.strokeRect(1092, 320, 92, 200);
  circle(ctx, 1168, 424, 6, PALETTE.brass);
  rect(ctx, 1064, 262, 148, 34, '#e8e2cc');
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 19px Verdana, sans-serif';
  ctx.fillText('BOATHOUSE', 1138, 286);
  circle(ctx, 1078, 330, 16, '#ffe9a3');
  ctx.strokeStyle = '#3a2a22';
  ctx.strokeRect(1062, 314, 32, 32);
  // sunken steps down to the left
  ctx.fillStyle = '#5d6a78';
  for (let i = 0; i < 4; i++) ctx.fillRect(28 + i * 26, 540 + i * 18, 120 - i * 12, 16);
  ctx.fillStyle = '#e8e2cc';
  ctx.font = '700 15px Verdana, sans-serif';
  ctx.fillText('SHRINE', 92, 532);
  ctx.beginPath();
  ctx.moveTo(60, 556);
  ctx.lineTo(92, 574);
  ctx.lineTo(60, 592);
  ctx.closePath();
  ctx.fillStyle = '#ffe9a3';
  ctx.fill();

  drawRanu(ctx, 612, 532, time, f.trust);
}

function paintBoathouse(ctx, state, time) {
  const f = state.flags;
  // warm plank walls
  rect(ctx, 0, 0, VIEW_W, VIEW_H, '#4a3428');
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let x = 0; x < VIEW_W; x += 86) ctx.fillRect(x, 0, 4, 500);
  rect(ctx, 0, 500, VIEW_W, 220, '#5a4030');
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  for (let x = 0; x < VIEW_W; x += 110) ctx.fillRect(x, 500, 4, 220);
  rect(ctx, 0, 496, VIEW_W, 8, '#7a5a40');
  // hanging lamp
  ctx.strokeStyle = '#241a2e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(640, 0);
  ctx.lineTo(640, 66);
  ctx.stroke();
  const lampGlow = ctx.createRadialGradient(640, 96, 6, 640, 96, 330);
  lampGlow.addColorStop(0, 'rgba(255,217,122,0.5)');
  lampGlow.addColorStop(1, 'rgba(255,217,122,0)');
  rect(ctx, 300, 0, 680, 440, lampGlow);
  ctx.fillStyle = '#2c2438';
  ctx.beginPath();
  ctx.moveTo(606, 96);
  ctx.lineTo(674, 96);
  ctx.lineTo(658, 66);
  ctx.lineTo(622, 66);
  ctx.fill();
  circle(ctx, 640, 100, 11, '#ffe9a3');
  // round window with dusk and moon
  circle(ctx, 210, 190, 86, '#241a2e');
  const winG = ctx.createLinearGradient(0, 110, 0, 270);
  winG.addColorStop(0, PALETTE.skyMid);
  winG.addColorStop(1, PALETTE.skyGlow);
  ctx.fillStyle = winG;
  ctx.beginPath();
  ctx.arc(210, 190, 76, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, 238, 158, 15, '#fdf3d0');
  ctx.fillStyle = PALETTE.seaMid;
  ctx.fillRect(136, 226, 148, 40);
  ctx.strokeStyle = '#7a5a40';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(210, 190, 82, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(210, 108);
  ctx.lineTo(210, 272);
  ctx.moveTo(128, 190);
  ctx.lineTo(292, 190);
  ctx.stroke();
  // high shelf and box
  rect(ctx, 786, 232, 260, 14, '#6b4632');
  rect(ctx, 806, 246, 12, 30, '#4a3428');
  rect(ctx, 1014, 246, 12, 30, '#4a3428');
  if (!f.shelfBoxDown) {
    rect(ctx, 838, 140, 150, 92, '#8a6238');
    ctx.strokeStyle = '#5f4023';
    ctx.lineWidth = 4;
    ctx.strokeRect(838, 140, 150, 92);
    rect(ctx, 838, 176, 150, 8, '#5f4023');
    circle(ctx, 913, 196, 8, PALETTE.brass);
    ctx.fillStyle = '#e8e2cc';
    ctx.font = '700 15px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('KEYS', 913, 168);
  } else {
    rect(ctx, 856, 448, 130, 66, '#8a6238');
    ctx.strokeStyle = '#5f4023';
    ctx.lineWidth = 4;
    ctx.strokeRect(856, 448, 130, 66);
    ctx.save();
    ctx.translate(856, 448);
    ctx.rotate(-0.7);
    rect(ctx, 0, -10, 130, 12, '#a8763e');
    ctx.restore();
  }
  // drawer cabinet
  rect(ctx, 176, 356, 210, 150, '#6b4632');
  ctx.strokeStyle = '#3a2a22';
  ctx.lineWidth = 4;
  ctx.strokeRect(176, 356, 210, 150);
  if (f.drawerOpen) {
    rect(ctx, 196, 386, 170, 58, '#8a6238');
    ctx.strokeRect(196, 386, 170, 58);
    rect(ctx, 206, 396, 150, 38, '#2c2438');
    circle(ctx, 281, 415, 7, PALETTE.brass);
  } else {
    rect(ctx, 196, 386, 170, 58, '#7a5236');
    ctx.strokeRect(196, 386, 170, 58);
    circle(ctx, 281, 408, 9, PALETTE.brass);
    rect(ctx, 278, 408, 6, 14, '#241a2e');
  }
  rect(ctx, 196, 452, 170, 40, '#7a5236');
  ctx.strokeRect(196, 452, 170, 40);
  // workbench, cat, oil flask
  rect(ctx, 452, 416, 296, 22, '#8a6238');
  rect(ctx, 466, 438, 16, 74, '#5f4023');
  rect(ctx, 718, 438, 16, 74, '#5f4023');
  rect(ctx, 452, 470, 296, 10, '#5f4023');
  // tools on the bench
  ctx.strokeStyle = '#9aa7b4';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(486, 412);
  ctx.lineTo(524, 412);
  ctx.stroke();
  circle(ctx, 540, 410, 7, '#7d8a99');
  if (!f.catFed) {
    drawCat(ctx, 640, 396, time, false);
    ctx.fillStyle = 'rgba(20,16,31,0.25)';
    ctx.beginPath();
    ctx.ellipse(640, 420, 52, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    drawCat(ctx, 700, 404, time, true);
    if (!f.oilTaken) {
      // the freed flask, glinting
      rect(ctx, 596, 372, 26, 44, '#3fa7c4');
      rect(ctx, 604, 360, 10, 14, '#2b7d94');
      rect(ctx, 600, 386, 18, 22, '#ffd97a');
      ctx.strokeStyle = '#1d4a5a';
      ctx.lineWidth = 3;
      ctx.strokeRect(596, 372, 26, 44);
    }
    // fish bones, the receipt of the bargain
    ctx.strokeStyle = '#e8e2cc';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(648, 412);
    ctx.lineTo(678, 412);
    ctx.stroke();
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(656 + i * 8, 412);
      ctx.lineTo(652 + i * 8, 404);
      ctx.moveTo(656 + i * 8, 412);
      ctx.lineTo(652 + i * 8, 420);
      ctx.stroke();
    }
  }
  // token glint under the bench
  if (!f.tokenTaken) {
    const pulse = 0.6 + Math.sin(time * 4) * 0.4;
    ctx.globalAlpha = pulse;
    circle(ctx, 592, 552, 9, PALETTE.brass);
    ctx.strokeStyle = '#ffe9a3';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(592, 532);
    ctx.lineTo(592, 572);
    ctx.moveTo(572, 552);
    ctx.lineTo(612, 552);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // barrels
  for (const bx of [786, 864]) {
    ctx.fillStyle = '#7a5236';
    ctx.beginPath();
    ctx.ellipse(bx + 34, 452, 36, 52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3a2a22';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(bx + 34, 452, 36, 52, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx, 436);
    ctx.lineTo(bx + 68, 436);
    ctx.moveTo(bx, 470);
    ctx.lineTo(bx + 68, 470);
    ctx.stroke();
  }
  // door back to the pier, light in the slit
  rect(ctx, 1064, 272, 128, 244, '#6b4632');
  ctx.strokeStyle = '#3a2a22';
  ctx.lineWidth = 5;
  ctx.strokeRect(1064, 272, 128, 244);
  rect(ctx, 1124, 272, 4, 244, '#ffe9a3');
  circle(ctx, 1106, 398, 7, PALETTE.brass);
  rect(ctx, 1080, 292, 96, 30, '#e8e2cc');
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 17px Verdana, sans-serif';
  ctx.fillText('PIER', 1128, 313);
  // net and rope dressing
  ctx.strokeStyle = 'rgba(232,226,204,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(360 + i * 18, 120);
    ctx.quadraticCurveTo(380 + i * 18, 200, 360 + i * 18, 280);
    ctx.stroke();
  }
}

function paintShrine(ctx, state, time) {
  paintSky(ctx, time);
  paintSea(ctx, time, state.tide);
  const f = state.flags;
  // stone platform above the water
  ctx.fillStyle = '#5d6a78';
  ctx.beginPath();
  ctx.moveTo(120, 520);
  ctx.lineTo(1160, 520);
  ctx.lineTo(1220, 640);
  ctx.lineTo(60, 640);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4a5563';
  for (let x = 140; x < 1160; x += 120) ctx.fillRect(x, 520, 5, 120);
  rect(ctx, 120, 512, 1040, 10, '#7d8a99');
  // water creeping over the platform edge
  ctx.fillStyle = 'rgba(29,90,116,0.8)';
  ctx.fillRect(0, 636 - state.tide * 70, VIEW_W, 90);
  // steps up to the pier, left
  ctx.fillStyle = '#6d7b8a';
  for (let i = 0; i < 5; i++) ctx.fillRect(36 + i * 24, 470 - i * 34, 130 - i * 8, 18);
  ctx.fillStyle = '#e8e2cc';
  ctx.font = '700 15px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PIER', 108, 300);
  ctx.fillStyle = '#ffe9a3';
  ctx.beginPath();
  ctx.moveTo(88, 330);
  ctx.lineTo(108, 308);
  ctx.lineTo(128, 330);
  ctx.closePath();
  ctx.fill();
  // shrine stone with carved bell
  ctx.fillStyle = '#6d7b8a';
  ctx.beginPath();
  ctx.moveTo(560, 380);
  ctx.lineTo(560, 220);
  ctx.quadraticCurveTo(640, 150, 720, 220);
  ctx.lineTo(720, 380);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#46525f';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = '#ffe9a3';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(622, 220);
  ctx.lineTo(658, 220);
  ctx.quadraticCurveTo(662, 256, 676, 282);
  ctx.lineTo(604, 282);
  ctx.quadraticCurveTo(618, 256, 622, 220);
  ctx.stroke();
  circle(ctx, 640, 292, 7, '#ffe9a3');
  ctx.fillStyle = '#e8e2cc';
  ctx.font = '600 15px Georgia, serif';
  ctx.fillText('light + heart = ferry', 640, 330);
  // mirror pool with a shimmering bell reflection
  ctx.fillStyle = '#1d5a74';
  ctx.beginPath();
  ctx.ellipse(300, 538, 140, 46, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#bfe8dd';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,217,122,0.85)';
  ctx.lineWidth = 3.4;
  const wob = Math.sin(time * 2.2) * 3;
  ctx.beginPath();
  ctx.moveTo(282 + wob, 512);
  ctx.lineTo(318 + wob, 512);
  ctx.quadraticCurveTo(322 + wob, 532, 332 + wob, 546);
  ctx.lineTo(268 + wob, 546);
  ctx.quadraticCurveTo(278 + wob, 532, 282 + wob, 512);
  ctx.stroke();
  if (f.lanternLit) {
    const glow = ctx.createRadialGradient(300, 530, 4, 300, 530, 130);
    glow.addColorStop(0, 'rgba(255,217,122,0.4)');
    glow.addColorStop(1, 'rgba(255,217,122,0)');
    rect(ctx, 160, 390, 280, 280, glow);
  }
  // barnacle chest
  rect(ctx, 530, 432, 220, 84, '#5a3a2c');
  ctx.strokeStyle = '#33241c';
  ctx.lineWidth = 4;
  ctx.strokeRect(530, 432, 220, 84);
  if (f.chestOpen) {
    ctx.save();
    ctx.translate(530, 432);
    ctx.rotate(-0.9);
    rect(ctx, 0, -34, 220, 34, '#6b4632');
    ctx.strokeRect(0, -34, 220, 34);
    ctx.restore();
    rect(ctx, 544, 444, 192, 30, '#3a1f2e');
    if (!f.clapperTaken) {
      circle(ctx, 640, 452, 17, '#3a3a46');
      rect(ctx, 636, 418, 8, 22, '#5a4632');
      const glint = ctx.createRadialGradient(640, 450, 2, 640, 450, 60);
      glint.addColorStop(0, 'rgba(255,217,122,0.5)');
      glint.addColorStop(1, 'rgba(255,217,122,0)');
      rect(ctx, 580, 390, 120, 120, glint);
    }
  } else {
    ctx.fillStyle = '#6b4632';
    ctx.beginPath();
    ctx.ellipse(640, 432, 110, 30, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#33241c';
    ctx.stroke();
    // spiral shell lock
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(640, 462, 16, 0, Math.PI * 1.6);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(640, 462, 8, 0, Math.PI * 1.8);
    ctx.stroke();
  }
  // barnacles
  ctx.fillStyle = '#cfd8e6';
  for (const [bx, by] of [[548, 500], [716, 492], [560, 440], [700, 448], [640, 508]]) {
    circle(ctx, bx, by, 7, '#cfd8e6');
    circle(ctx, bx, by, 3, '#7d8a99');
  }
  // gull post and nest
  rect(ctx, 962, 290, 14, 230, '#3a2a22');
  ctx.fillStyle = '#8a6238';
  ctx.beginPath();
  ctx.ellipse(969, 282, 58, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  for (const ex of [948, 970, 992]) {
    ctx.fillStyle = '#f2e3c8';
    ctx.beginPath();
    ctx.ellipse(ex, 272, 10, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    circle(ctx, ex - 2, 268, 2, '#b97f2a');
  }
  drawGull(ctx, 969, 238, time);
  // reeds
  ctx.strokeStyle = '#2e7d74';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const rx = 1020 + i * 20;
    const sway = Math.sin(time * 1.8 + i) * 6;
    ctx.beginPath();
    ctx.moveTo(rx, 560);
    ctx.quadraticCurveTo(rx + sway, 500, rx + sway * 1.6, 448 - (i % 3) * 18);
    ctx.stroke();
  }
  ctx.fillStyle = '#7a4a2b';
  for (let i = 0; i < 4; i++) ctx.fillRect(1034 + i * 40, 436 - (i % 2) * 16, 8, 26);
}

// Sparkle marks and outlines for live hotspots; the hovered or
// keyboard-focused one gets a strong gold outline.
export function drawHotspotMarks(ctx, state, time) {
  const active = activeHotspotIds(state);
  for (const h of sceneHotspots(state.scene)) {
    const isHover = state.hoverId === h.id || state.focusId === h.id;
    const isActive = active.has(h.id);
    if (!isActive && !isHover) continue;
    if (isHover) {
      ctx.strokeStyle = PALETTE.brass;
      ctx.lineWidth = 4;
      ctx.setLineDash([]);
      ctx.strokeRect(h.x + 2, h.y + 2, h.w - 4, h.h - 4);
      ctx.fillStyle = 'rgba(232,182,76,0.12)';
      ctx.fillRect(h.x + 2, h.y + 2, h.w - 4, h.h - 4);
    } else if (isActive) {
      ctx.strokeStyle = 'rgba(255,243,200,0.4)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 7]);
      ctx.strokeRect(h.x + 3, h.y + 3, h.w - 6, h.h - 6);
      ctx.setLineDash([]);
    }
    if (isActive) {
      const sx = h.x + h.w - 12;
      const sy = h.y + 14;
      const s = (isHover ? 15 : 11) * (0.75 + Math.sin(time * 3.4 + h.x) * 0.25);
      ctx.fillStyle = '#ffe9a3';
      ctx.beginPath();
      ctx.moveTo(sx, sy - s);
      ctx.lineTo(sx + s * 0.28, sy - s * 0.28);
      ctx.lineTo(sx + s, sy);
      ctx.lineTo(sx + s * 0.28, sy + s * 0.28);
      ctx.lineTo(sx, sy + s);
      ctx.lineTo(sx - s * 0.28, sy + s * 0.28);
      ctx.lineTo(sx - s, sy);
      ctx.lineTo(sx - s * 0.28, sy - s * 0.28);
      ctx.closePath();
      ctx.fill();
    }
  }
}

// The ferry, drawn on the win screen sailing in from the right.
export function drawFerry(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 1.6) * 3);
  ctx.fillStyle = '#2b2760';
  ctx.beginPath();
  ctx.moveTo(-130, 0);
  ctx.lineTo(130, 0);
  ctx.lineTo(96, 42);
  ctx.lineTo(-96, 42);
  ctx.closePath();
  ctx.fill();
  rect(ctx, -70, -52, 140, 52, '#3a3f7d');
  rect(ctx, -20, -86, 16, 36, '#2b2760');
  ctx.fillStyle = '#ffe9a3';
  for (let i = 0; i < 5; i++) ctx.fillRect(-56 + i * 26, -38, 14, 14);
  circle(ctx, -2, -92, 6, '#ffe9a3');
  ctx.strokeStyle = 'rgba(191,232,221,0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-150, 44);
  ctx.quadraticCurveTo(-90, 54, -30, 44);
  ctx.stroke();
  ctx.restore();
}

export function paintScene(ctx, state) {
  const time = state.time;
  if (state.scene === 'boathouse') paintBoathouse(ctx, state, time);
  else if (state.scene === 'shrine') paintShrine(ctx, state, time);
  else paintPier(ctx, state, time);
  const m = state.mara;
  drawMara(ctx, m.x, m.y, m.facing, m.walkPhase, m.walking, time);
  if (state.screen === 'play') drawHotspotMarks(ctx, state, time);
  // gentle vignette to seat the scene
  const v = ctx.createRadialGradient(640, 360, 340, 640, 360, 820);
  v.addColorStop(0, 'rgba(10,8,24,0)');
  v.addColorStop(1, 'rgba(10,8,24,0.32)');
  rect(ctx, 0, 0, VIEW_W, VIEW_H, v);
}
