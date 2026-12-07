// Interface: tide meter, objective line, inventory strip with labelled
// objects, dialogue panel with clickable choices, narration toasts, the
// verb cursor, and the title, win and lose screens. Everything is sized
// to stay readable when a screenshot shrinks to a thumbnail.

import { VIEW_W, VIEW_H, PALETTE, FONT } from './config.js';
import { currentObjective } from './state.js';
import { itemName, cursorSentence } from './inventory.js';
import { hotspotById } from './scenes.js';
import { drawFerry } from './render.js';

export const INVENTORY_Y = 624;
export const SLOT_W = 104;
export const SLOT_H = 88;

export function inventorySlotRect(index) {
  return { x: 16 + index * (SLOT_W + 8), y: INVENTORY_Y + 4, w: SLOT_W, h: SLOT_H };
}

export function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function panel(ctx, x, y, w, h, radius = 14) {
  ctx.fillStyle = PALETTE.panel;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2.4;
  ctx.stroke();
}

export function drawHud(ctx, state) {
  // top bar
  ctx.fillStyle = 'rgba(13,10,28,0.88)';
  ctx.fillRect(0, 0, VIEW_W, 58);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(0, 58, VIEW_W, 3);
  ctx.fillStyle = PALETTE.textWarm;
  ctx.font = FONT.hud;
  ctx.textAlign = 'left';
  ctx.fillText('MARA AND THE SUNKEN BELL', 18, 37);
  // tide meter
  const mx = 800;
  const mw = 330;
  ctx.font = FONT.hud;
  ctx.fillStyle = PALETTE.textWarm;
  ctx.fillText('TIDE', mx - 62, 37);
  ctx.fillStyle = '#1d2a4a';
  ctx.beginPath();
  ctx.roundRect(mx, 16, mw, 26, 8);
  ctx.fill();
  const fillW = mw * state.tide;
  if (fillW > 4) {
    const g = ctx.createLinearGradient(mx, 0, mx + mw, 0);
    g.addColorStop(0, '#3fa7c4');
    g.addColorStop(1, state.tide > 0.75 ? '#d64541' : '#7fd4c1');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(mx, 16, fillW, 26, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = mx + 4; x < mx + fillW - 4; x += 14) {
      ctx.moveTo(x, 29 + Math.sin(state.time * 3 + x * 0.2) * 3);
      ctx.lineTo(x + 8, 29 + Math.sin(state.time * 3 + x * 0.2 + 1) * 3);
    }
    ctx.stroke();
  }
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(mx, 16, mw, 26, 8);
  ctx.stroke();
  const minutesLeft = Math.max(0, (1 - state.tide) * 7);
  ctx.fillStyle = PALETTE.textWarm;
  ctx.fillText(`${minutesLeft.toFixed(1)} min`, mx + mw + 12, 37);
  if (state.dialogue) {
    ctx.font = FONT.small;
    ctx.fillStyle = '#bfe8dd';
    ctx.fillText('tide held while you talk', mx, 78);
  }
  // objective line
  ctx.font = FONT.objective;
  ctx.fillStyle = 'rgba(13,10,28,0.72)';
  const obj = currentObjective(state);
  const ow = ctx.measureText(obj).width + 28;
  ctx.beginPath();
  ctx.roundRect(14, 68, ow, 34, 9);
  ctx.fill();
  ctx.fillStyle = '#ffe9a3';
  ctx.fillText(obj, 28, 91);
  // controls reminder, bottom right above inventory
  ctx.font = FONT.small;
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,243,200,0.75)';
  ctx.fillText('Click walk/use · WASD move · E use · Tab focus · H hint · R restart', VIEW_W - 16, INVENTORY_Y - 10);
  ctx.textAlign = 'left';
}

// One bold icon per object, drawn in its inventory slot.
export function drawItemIcon(ctx, itemId, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  switch (itemId) {
    case 'boatHook':
      ctx.strokeStyle = '#a8763e';
      ctx.beginPath();
      ctx.moveTo(-8, 22);
      ctx.lineTo(6, -18);
      ctx.stroke();
      ctx.strokeStyle = PALETTE.brass;
      ctx.beginPath();
      ctx.arc(9, -20, 8, Math.PI * 0.8, Math.PI * 2.1);
      ctx.stroke();
      break;
    case 'sailcloth':
      ctx.fillStyle = '#e8e2cc';
      ctx.beginPath();
      ctx.moveTo(-22, 14);
      ctx.quadraticCurveTo(0, -20, 22, 14);
      ctx.lineTo(14, 20);
      ctx.lineTo(-14, 20);
      ctx.fill();
      ctx.fillStyle = PALETTE.scarfRed;
      ctx.fillRect(-12, 2, 24, 6);
      break;
    case 'silverFish':
      ctx.fillStyle = '#cfd8e6';
      ctx.beginPath();
      ctx.ellipse(-4, 0, 22, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.lineTo(28, -11);
      ctx.lineTo(28, 11);
      ctx.fill();
      ctx.fillStyle = '#22304a';
      ctx.beginPath();
      ctx.arc(-14, -2, 3.4, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'brassKey':
      ctx.strokeStyle = PALETTE.brass;
      ctx.beginPath();
      ctx.arc(-12, 0, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-3, 0);
      ctx.lineTo(24, 0);
      ctx.moveTo(16, 0);
      ctx.lineTo(16, 10);
      ctx.moveTo(24, 0);
      ctx.lineTo(24, 12);
      ctx.stroke();
      break;
    case 'lampWick':
      ctx.fillStyle = '#e8e2cc';
      ctx.fillRect(-16, -6, 32, 22);
      ctx.strokeStyle = '#b9ac8a';
      ctx.strokeRect(-16, -6, 32, 22);
      ctx.strokeStyle = '#8a6238';
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(0, -20);
      ctx.stroke();
      break;
    case 'matches':
      ctx.fillStyle = '#d64541';
      ctx.fillRect(-20, -8, 40, 22);
      ctx.fillStyle = '#f2e3c8';
      ctx.fillRect(-20, -8, 40, 8);
      ctx.strokeStyle = '#a8763e';
      ctx.beginPath();
      ctx.moveTo(8, -8);
      ctx.lineTo(16, -22);
      ctx.stroke();
      ctx.fillStyle = '#ff9d3c';
      ctx.beginPath();
      ctx.arc(17, -24, 5, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'oilFlask':
      ctx.fillStyle = '#3fa7c4';
      ctx.fillRect(-12, -8, 24, 30);
      ctx.fillRect(-5, -20, 10, 13);
      ctx.fillStyle = '#ffd97a';
      ctx.fillRect(-8, 4, 16, 14);
      ctx.strokeStyle = '#1d4a5a';
      ctx.lineWidth = 3;
      ctx.strokeRect(-12, -8, 24, 30);
      break;
    case 'ferryToken':
      ctx.fillStyle = PALETTE.brass;
      ctx.beginPath();
      ctx.arc(0, 0, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#7a4a2b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-11, 2);
      ctx.quadraticCurveTo(-5, -5, 0, 2);
      ctx.quadraticCurveTo(5, 9, 11, 2);
      ctx.stroke();
      break;
    case 'shellKey':
      ctx.strokeStyle = '#f2c4ce';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(-8, -6, 12, 0, Math.PI * 1.7);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-8, -6, 6, 0, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(2, 2);
      ctx.lineTo(22, 18);
      ctx.moveTo(15, 11);
      ctx.lineTo(22, 8);
      ctx.stroke();
      break;
    case 'bellClapper':
      ctx.strokeStyle = '#5a4632';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(0, -22);
      ctx.lineTo(0, 6);
      ctx.stroke();
      ctx.fillStyle = '#3a3a46';
      ctx.beginPath();
      ctx.arc(0, 14, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.beginPath();
      ctx.arc(-4, 9, 4, 0, Math.PI * 2);
      ctx.fill();
      break;
    default:
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
  }
  ctx.restore();
}

export function drawInventory(ctx, state) {
  ctx.fillStyle = 'rgba(13,10,28,0.92)';
  ctx.fillRect(0, INVENTORY_Y, VIEW_W, VIEW_H - INVENTORY_Y);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(0, INVENTORY_Y, VIEW_W, 3);
  ctx.font = FONT.small;
  ctx.fillStyle = '#bfe8dd';
  ctx.textAlign = 'left';
  if (state.inventory.length === 0) {
    ctx.fillText('Inventory empty. Click glowing spots to pick things up.', 18, INVENTORY_Y + 52);
    return;
  }
  state.inventory.forEach((itemId, i) => {
    const r = inventorySlotRect(i);
    const held = state.held === itemId;
    ctx.fillStyle = held ? 'rgba(232,182,76,0.28)' : 'rgba(255,255,255,0.06)';
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = held ? PALETTE.brass : 'rgba(255,243,200,0.35)';
    ctx.lineWidth = held ? 3.4 : 1.8;
    ctx.stroke();
    drawItemIcon(ctx, itemId, r.x + r.w / 2, r.y + 30);
    ctx.font = '700 13.5px Verdana, sans-serif';
    ctx.fillStyle = held ? '#ffe9a3' : PALETTE.textWarm;
    ctx.textAlign = 'center';
    ctx.fillText(itemName(itemId), r.x + r.w / 2, r.y + 76);
    ctx.font = FONT.small;
    ctx.fillStyle = 'rgba(255,243,200,0.55)';
    ctx.fillText(String((i + 1) % 10), r.x + 12, r.y + 18);
    ctx.textAlign = 'left';
  });
  if (state.held) {
    ctx.font = FONT.small;
    ctx.fillStyle = '#ffe9a3';
    const tx = 16 + state.inventory.length * (SLOT_W + 8) + 10;
    ctx.fillText(`Holding: ${itemName(state.held)}. Click where it belongs, or click it again to put it down.`, tx, INVENTORY_Y + 52);
  }
}

// Dialogue layout: the panel bottom sits just above the inventory strip
// and choices run in a two-column grid, so even a four-choice node never
// covers the objects or the characters' faces.
const DIALOGUE_BOTTOM = 616;
const CHOICE_W = 446;
const CHOICE_H = 36;

function dialogueLayout(ctx, state) {
  const d = state.dialogue;
  const boxW = 940;
  ctx.font = FONT.dialogue;
  const lines = wrapText(ctx, d.text, boxW - 44);
  const rows = Math.ceil(d.choices.length / 2);
  const boxH = 46 + lines.length * 27 + 10 + rows * (CHOICE_H + 6) + 8;
  return { lines, boxH, boxY: DIALOGUE_BOTTOM - boxH, boxX: 170, boxW };
}

let measureCtx = null;
export function dialogueChoiceRects(state) {
  if (!state.dialogue) return [];
  const d = state.dialogue;
  if (!measureCtx) measureCtx = document.createElement('canvas').getContext('2d');
  const { boxY, lines } = dialogueLayout(measureCtx, state);
  const startY = boxY + 46 + lines.length * 27 + 10;
  return d.choices.map((c, i) => ({
    id: c.id,
    x: 190 + (i % 2) * (CHOICE_W + 8),
    y: startY + Math.floor(i / 2) * (CHOICE_H + 6),
    w: CHOICE_W,
    h: CHOICE_H,
  }));
}

export function drawDialogue(ctx, state) {
  if (!state.dialogue) return;
  const d = state.dialogue;
  const { lines, boxH, boxY, boxX, boxW } = dialogueLayout(ctx, state);
  panel(ctx, boxX, boxY, boxW, boxH, 16);
  // speaker chip
  ctx.fillStyle = PALETTE.ranuTeal;
  ctx.beginPath();
  ctx.roundRect(boxX + 18, boxY + 10, 110, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = FONT.label;
  ctx.textAlign = 'center';
  ctx.fillText(d.speaker, boxX + 73, boxY + 31);
  ctx.textAlign = 'left';
  ctx.font = FONT.dialogue;
  ctx.fillStyle = PALETTE.textWarm;
  lines.forEach((line, i) => ctx.fillText(line, boxX + 22, boxY + 68 + i * 27));
  // choices as big buttons in a two-column grid
  const startY = boxY + 46 + lines.length * 27 + 10;
  const rects = d.choices.map((c, i) => ({
    id: c.id,
    x: 190 + (i % 2) * (CHOICE_W + 8),
    y: startY + Math.floor(i / 2) * (CHOICE_H + 6),
    w: CHOICE_W,
    h: CHOICE_H,
  }));
  ctx.font = '600 18.5px Verdana, Geneva, sans-serif';
  rects.forEach((r, i) => {
    const hovered = state.mouse.x >= r.x && state.mouse.x <= r.x + r.w && state.mouse.y >= r.y && state.mouse.y <= r.y + r.h;
    ctx.fillStyle = hovered ? 'rgba(232,182,76,0.3)' : 'rgba(255,255,255,0.07)';
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = hovered ? PALETTE.brass : 'rgba(255,243,200,0.3)';
    ctx.lineWidth = hovered ? 2.6 : 1.6;
    ctx.stroke();
    ctx.fillStyle = hovered ? '#ffe9a3' : PALETTE.textWarm;
    ctx.fillText(`${i + 1}. ${d.choices[i].label}`, r.x + 12, r.y + 24);
  });
}

export function drawNarration(ctx, state) {
  if (!state.narration || state.time > state.narration.until) return;
  ctx.font = FONT.choice;
  const lines = wrapText(ctx, state.narration.text, 860);
  const w = Math.min(920, Math.max(...lines.map((l) => ctx.measureText(l).width)) + 44);
  const h = lines.length * 27 + 24;
  const x = (VIEW_W - w) / 2;
  const y = 112;
  panel(ctx, x, y, w, h, 12);
  ctx.fillStyle = PALETTE.textWarm;
  ctx.textAlign = 'center';
  lines.forEach((line, i) => ctx.fillText(line, VIEW_W / 2, y + 32 + i * 27));
  ctx.textAlign = 'left';
}

export function drawCursor(ctx, state) {
  const { x, y } = state.mouse;
  const hotspot = state.hoverId ? hotspotById(state.scene, state.hoverId) : null;
  const overInventory = y >= INVENTORY_Y;
  const active = hotspot || overInventory || state.dialogue;
  ctx.strokeStyle = active ? PALETTE.brass : 'rgba(255,243,200,0.85)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(x, y, active ? 11 : 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = active ? PALETTE.brass : '#fff3c8';
  ctx.beginPath();
  ctx.arc(x, y, 2.6, 0, Math.PI * 2);
  ctx.fill();
  if (hotspot && state.mouse.y < 440) {
    const label = cursorSentence(state, hotspot);
    ctx.font = FONT.label;
    const w = ctx.measureText(label).width + 26;
    const lx = Math.min(Math.max(x - w / 2, 8), VIEW_W - w - 8);
    // Below the cursor near the top of the scene, so the label never
    // fights the narration pill; above it everywhere else.
    const ly = y < 210 ? y + 22 : y - 52;
    ctx.fillStyle = 'rgba(16,12,32,0.94)';
    ctx.beginPath();
    ctx.roundRect(lx, ly, w, 32, 9);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffe9a3';
    ctx.textAlign = 'center';
    ctx.fillText(label, lx + w / 2, ly + 22);
    ctx.textAlign = 'left';
  }
}

export function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(10,8,26,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.brass;
  ctx.font = FONT.subtitle;
  ctx.fillText('A POINT AND CLICK ADVENTURE', 640, 128);
  ctx.fillStyle = PALETTE.textWarm;
  ctx.font = FONT.title;
  ctx.fillText('Mara and the', 640, 208);
  ctx.fillText('Sunken Bell', 640, 292);
  ctx.font = FONT.subtitle;
  ctx.fillStyle = '#bfe8dd';
  ctx.fillText('Light the lantern. Mend the bell. Beat the tide.', 640, 344);
  panel(ctx, 340, 378, 600, 158, 16);
  ctx.font = FONT.choice;
  ctx.fillStyle = PALETTE.textWarm;
  const lines = [
    'Click to walk. Click glowing spots to use them.',
    'Hold an object, then click where it belongs.',
    'Talk to Ranu: he remembers what you do.',
    'WASD move · E use · Tab focus · H hint · R restart',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 640, 416 + i * 30));
  const pulse = 0.85 + Math.sin(state.time * 3) * 0.15;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.roundRect(490, 560, 300, 54, 12);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 24px Verdana, sans-serif';
  ctx.fillText('START', 640, 596);
  ctx.font = FONT.small;
  ctx.fillStyle = 'rgba(255,243,200,0.8)';
  ctx.fillText('Click or press Enter. Sound starts with your first click.', 640, 644);
  ctx.textAlign = 'left';
}

export function drawWin(ctx, state) {
  drawFerry(ctx, state.ferryX, 448, state.time);
  panel(ctx, 290, 92, 700, 292, 18);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.brass;
  ctx.font = '700 46px Georgia, serif';
  ctx.fillText('The Ferry Turns!', 640, 156);
  ctx.font = FONT.dialogue;
  ctx.fillStyle = PALETTE.textWarm;
  const lines = [
    'Light on the water, a bell in the dark,',
    'and the ferry swings toward the pier.',
    'Ranu laughs: "Told you. Honest hands, quick feet."',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 640, 200 + i * 30));
  const mins = Math.floor(state.playTime / 60);
  const secs = Math.floor(state.playTime % 60);
  ctx.font = FONT.choice;
  ctx.fillStyle = '#bfe8dd';
  ctx.fillText(
    `Time ${mins}:${String(secs).padStart(2, '0')} · Tide left ${Math.round((1 - state.tide) * 100)}% · Lies ${state.stats.lies} · Hints ${state.stats.hints}`,
    640, 308,
  );
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.roundRect(500, 326, 280, 46, 11);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 21px Verdana, sans-serif';
  ctx.fillText('PLAY AGAIN (R)', 640, 356);
  ctx.textAlign = 'left';
}

export function drawLose(ctx, state) {
  ctx.fillStyle = 'rgba(18,52,80,0.45)';
  ctx.fillRect(0, 430, VIEW_W, 290);
  ctx.strokeStyle = 'rgba(191,232,221,0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 0; x <= VIEW_W; x += 26) {
    const y = 434 + Math.sin(state.time * 2 + x * 0.03) * 4;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  panel(ctx, 290, 130, 700, 290, 18);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7fd4c1';
  ctx.font = '700 46px Georgia, serif';
  ctx.fillText('The Tide Wins', 640, 194);
  ctx.font = FONT.dialogue;
  ctx.fillStyle = PALETTE.textWarm;
  const lines = [
    'Water covers the pier boards. The ferry',
    'passes in the dark, and Ranu shakes his head:',
    '"Tomorrow, Mara. The tide keeps no grudges."',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 640, 238 + i * 30));
  ctx.font = FONT.choice;
  ctx.fillStyle = '#bfe8dd';
  ctx.fillText(`Wrong guesses ${state.stats.wrongUses} · Hints used ${state.stats.hints} · Talks ${state.stats.talks}`, 640, 344);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.roundRect(500, 360, 280, 46, 11);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 21px Verdana, sans-serif';
  ctx.fillText('TRY AGAIN (R)', 640, 390);
  ctx.textAlign = 'left';
}
