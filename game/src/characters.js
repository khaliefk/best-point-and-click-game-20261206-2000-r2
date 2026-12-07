// Characters: drawn large with bold silhouettes so they read at a glance
// and in a small screenshot. Mara in a yellow coat and red scarf, Ranu
// tall in teal with a wide hat, plus the boathouse cat and the shrine
// gull. All shapes are canvas paths; animation is a walk bob, a scarf
// flutter, a tail sway and an occasional blink.

import { PALETTE } from './config.js';

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function shadow(ctx, x, y, w) {
  ctx.fillStyle = 'rgba(8, 6, 20, 0.35)';
  ctx.beginPath();
  ctx.ellipse(x, y, w, w * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
}

// Mara, about 190px tall, anchored at her feet (x, y).
export function drawMara(ctx, x, y, facing, walkPhase, walking, time) {
  shadow(ctx, x, y + 4, 46);
  const bob = walking ? Math.abs(Math.sin(walkPhase)) * 7 : Math.sin(time * 2) * 1.6;
  const legSwing = walking ? Math.sin(walkPhase) * 16 : 0;
  const top = y - 190 + bob;
  ctx.save();
  ctx.translate(x, 0);
  ctx.scale(facing, 1);
  // boots and legs
  ctx.strokeStyle = '#2c2438';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, top + 138);
  ctx.lineTo(-8 + legSwing, y - 8);
  ctx.moveTo(8, top + 138);
  ctx.lineTo(10 - legSwing, y - 8);
  ctx.stroke();
  ctx.fillStyle = '#1d1626';
  ctx.fillRect(-18 + legSwing, y - 12, 24, 10);
  ctx.fillRect(0 - legSwing, y - 12, 24, 10);
  // yellow raincoat, flared
  ctx.fillStyle = PALETTE.coatYellow;
  ctx.beginPath();
  ctx.moveTo(-26, top + 66);
  ctx.lineTo(26, top + 66);
  ctx.lineTo(36, top + 146);
  ctx.lineTo(-36, top + 146);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.fillRect(-4, top + 66, 7, 80);
  // arms
  ctx.strokeStyle = '#d9a83a';
  ctx.lineWidth = 12;
  const armSwing = walking ? Math.sin(walkPhase) * 10 : 2;
  ctx.beginPath();
  ctx.moveTo(-24, top + 74);
  ctx.lineTo(-34, top + 118 + armSwing);
  ctx.moveTo(24, top + 74);
  ctx.lineTo(34, top + 118 - armSwing);
  ctx.stroke();
  // head and bob haircut
  ellipse(ctx, 0, top + 40, 24, 26, '#f2c49b');
  ctx.fillStyle = '#33222e';
  ctx.beginPath();
  ctx.ellipse(0, top + 30, 27, 24, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-27, top + 28, 9, 34);
  ctx.fillRect(18, top + 28, 9, 34);
  // face: one visible eye reads at small size
  ctx.fillStyle = '#241a20';
  ctx.beginPath();
  ctx.arc(9, top + 42, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a86a4a';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(8, top + 50, 7, 0.25, Math.PI * 0.75);
  ctx.stroke();
  // red scarf, fluttering behind
  const flutter = Math.sin(time * 5 + walkPhase) * 5;
  ctx.fillStyle = PALETTE.scarfRed;
  ctx.fillRect(-18, top + 58, 36, 11);
  ctx.beginPath();
  ctx.moveTo(-16, top + 66);
  ctx.lineTo(-38, top + 78 + flutter);
  ctx.lineTo(-30, top + 96 + flutter);
  ctx.lineTo(-12, top + 72);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Ranu, about 215px tall: teal coat, wide hat, grey beard, rope in hand.
export function drawRanu(ctx, x, y, time, trust) {
  shadow(ctx, x, y + 4, 50);
  const sway = Math.sin(time * 1.3) * 2;
  const top = y - 215;
  ctx.save();
  ctx.translate(x + sway, 0);
  ctx.strokeStyle = '#22303a';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, top + 160);
  ctx.lineTo(-10, y - 8);
  ctx.moveTo(10, top + 160);
  ctx.lineTo(12, y - 8);
  ctx.stroke();
  ctx.fillStyle = '#141c22';
  ctx.fillRect(-22, y - 12, 26, 10);
  ctx.fillRect(2, y - 12, 26, 10);
  // long teal coat
  ctx.fillStyle = PALETTE.ranuTeal;
  ctx.beginPath();
  ctx.moveTo(-30, top + 78);
  ctx.lineTo(30, top + 78);
  ctx.lineTo(38, top + 172);
  ctx.lineTo(-38, top + 172);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.fillRect(-30, top + 78, 10, 94);
  // arms, one holding a rope coil
  ctx.strokeStyle = '#25665e';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(-28, top + 86);
  ctx.lineTo(-40, top + 138);
  ctx.moveTo(28, top + 86);
  ctx.lineTo(42, top + 128);
  ctx.stroke();
  ctx.strokeStyle = '#c9a35f';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(46, top + 140, 14, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(46, top + 140, 8, 0, Math.PI * 2);
  ctx.stroke();
  // head, beard, wide hat
  ellipse(ctx, 0, top + 48, 25, 28, '#c98d5f');
  ctx.fillStyle = '#d9d9e2';
  ctx.beginPath();
  ctx.ellipse(0, top + 68, 17, 18, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#241a20';
  ctx.beginPath();
  ctx.arc(-8, top + 48, 3, 0, Math.PI * 2);
  ctx.arc(9, top + 48, 3, 0, Math.PI * 2);
  ctx.fill();
  if (trust === 0) {
    ctx.strokeStyle = '#5a3a28';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-14, top + 40);
    ctx.lineTo(-3, top + 44);
    ctx.moveTo(15, top + 40);
    ctx.lineTo(4, top + 44);
    ctx.stroke();
  }
  ctx.fillStyle = '#7a4a2b';
  ctx.beginPath();
  ctx.ellipse(0, top + 26, 46, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-24, top + 2, 48, 26);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(-24, top + 20, 48, 6);
  ctx.restore();
}

// The boathouse cat: orange, smug, tail swaying. Sits on the oil flask
// until fed, then beside it.
export function drawCat(ctx, x, y, time, fed) {
  const tail = Math.sin(time * 2.4) * 8;
  ctx.save();
  ctx.translate(x, y);
  ellipse(ctx, 0, 0, 44, 26, '#e08a3c');
  ellipse(ctx, -34, -22, 20, 18, '#e8944a');
  // ears
  ctx.fillStyle = '#e8944a';
  ctx.beginPath();
  ctx.moveTo(-48, -34);
  ctx.lineTo(-44, -52);
  ctx.lineTo(-34, -38);
  ctx.moveTo(-28, -38);
  ctx.lineTo(-20, -52);
  ctx.lineTo(-16, -34);
  ctx.fill();
  // stripes
  ctx.strokeStyle = '#b96a28';
  ctx.lineWidth = 4;
  for (const sx of [-8, 6, 20]) {
    ctx.beginPath();
    ctx.moveTo(sx, -22);
    ctx.lineTo(sx + 3, -6);
    ctx.stroke();
  }
  // tail
  ctx.strokeStyle = '#e08a3c';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(40, -4);
  ctx.quadraticCurveTo(66, -14 + tail, 62, -38 + tail);
  ctx.stroke();
  // eyes: closed while guarding, open and pleased once fed
  ctx.strokeStyle = '#3a2415';
  ctx.lineWidth = 3;
  if (fed) {
    ctx.fillStyle = '#3a2415';
    ctx.beginPath();
    ctx.arc(-40, -24, 3, 0, Math.PI * 2);
    ctx.arc(-26, -24, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-33, -15, 6, 0.2, Math.PI * 0.8);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-45, -24);
    ctx.lineTo(-36, -24);
    ctx.moveTo(-30, -24);
    ctx.lineTo(-21, -24);
    ctx.stroke();
  }
  ctx.restore();
}

// The shrine gull: white body, grey wings, occasional flap.
export function drawGull(ctx, x, y, time) {
  const flap = Math.sin(time * 1.1) > 0.92 ? Math.sin(time * 30) * 10 : 0;
  ctx.save();
  ctx.translate(x, y);
  ellipse(ctx, 0, 0, 40, 22, '#eef1f4');
  ellipse(ctx, 34, -16, 15, 13, '#f7f9fb');
  ctx.fillStyle = '#e8a33c';
  ctx.beginPath();
  ctx.moveTo(47, -16);
  ctx.lineTo(66, -11);
  ctx.lineTo(47, -7);
  ctx.fill();
  ctx.fillStyle = '#22242e';
  ctx.beginPath();
  ctx.arc(38, -19, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b9c4cf';
  ctx.beginPath();
  ctx.ellipse(-6, -8 - flap, 30, 11, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8a33c';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-4, 20);
  ctx.lineTo(-4, 32);
  ctx.moveTo(8, 20);
  ctx.lineTo(8, 32);
  ctx.stroke();
  ctx.restore();
}
