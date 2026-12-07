// Mara and the Sunken Bell: boot and game loop.
// Click to walk and use, talk to Ranu, light the pier lantern and ring
// the ferry bell before the tide covers the pier. Three scenes (pier,
// boathouse, sunken shrine), a branching ferryman who remembers a lie,
// and a puzzle chain told by the story itself.

import { VIEW_W, VIEW_H, TIDE_SECONDS, WALK_SPEED, INTERACT_RANGE, HINT_TIDE } from './config.js';
import { createState, SCREEN_PLAY, SCREEN_WIN, SCREEN_LOSE, WALK_BANDS, say } from './state.js';
import { hotspotAt, hotspotById, sceneHotspots } from './scenes.js';
import { interactHotspot, useHeldOn, currentHint } from './puzzles.js';
import { applyRanuChoice } from './dialogue.js';
import { paintScene } from './render.js';
import { drawHud, drawInventory, drawDialogue, drawNarration, drawCursor, drawTitle, drawWin, drawLose } from './ui.js';
import { attachInput, keysDown } from './input.js';
import { applyShot } from './shots.js';
import { sfxStep, sfxClick } from './audio.js';
import { itemBlurb } from './inventory.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const statusEl = document.getElementById('status');

let state = createState();
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
if (shotName) applyShot(state, shotName);

function clampToBand(x, y) {
  const band = WALK_BANDS[state.scene];
  return {
    x: Math.min(Math.max(x, band.minX), band.maxX),
    y: Math.min(Math.max(y, band.minY), band.maxY),
  };
}

function walkTo(x, y, pending = null) {
  const target = clampToBand(x, y);
  state.mara.tx = target.x;
  state.mara.ty = target.y;
  state.mara.pending = pending;
  const dist = Math.hypot(target.x - state.mara.x, target.y - state.mara.y);
  state.mara.walking = dist > 6;
  if (!state.mara.walking) arrive();
}

function activateHotspot(hotspot) {
  if (state.dialogue || state.transition) return;
  state.focusId = hotspot.id;
  const dist = Math.hypot(hotspot.walkX - state.mara.x, hotspot.walkY - state.mara.y);
  if (dist < 42) {
    doHotspot(hotspot);
  } else {
    walkTo(hotspot.walkX, hotspot.walkY, { kind: 'hotspot', id: hotspot.id });
  }
}

function doHotspot(hotspot) {
  state.mara.facing = hotspot.walkX >= state.mara.x ? 1 : -1;
  if (hotspot.exit) {
    state.transition = { t: 0, to: hotspot.exit, spawnX: hotspot.spawnX, spawnY: hotspot.spawnY };
    sfxClick();
    return;
  }
  if (state.held) useHeldOn(state, hotspot);
  else interactHotspot(state, hotspot);
}

function arrive() {
  state.mara.walking = false;
  const pending = state.mara.pending;
  state.mara.pending = null;
  if (pending && pending.kind === 'hotspot') {
    const hotspot = hotspotById(state.scene, pending.id);
    if (hotspot) doHotspot(hotspot);
  }
}

function chooseDialogue(choiceId) {
  const next = applyRanuChoice(state, choiceId);
  state.dialogue = next;
  sfxClick();
}

function toggleHeld(index) {
  const itemId = state.inventory[index];
  if (!itemId) return;
  if (state.held === itemId) {
    state.held = null;
  } else {
    state.held = itemId;
    say(state, itemBlurb(itemId), 3.2);
  }
  sfxClick();
}

function interactNearest() {
  if (state.dialogue) return;
  let best = null;
  let bestDist = Infinity;
  for (const h of sceneHotspots(state.scene)) {
    const d = Math.hypot(h.walkX - state.mara.x, h.walkY - state.mara.y);
    if (d < bestDist) {
      bestDist = d;
      best = h;
    }
  }
  if (best && bestDist <= INTERACT_RANGE + 220) activateHotspot(best);
}

function cycleFocus() {
  const list = sceneHotspots(state.scene);
  const idx = list.findIndex((h) => h.id === state.focusId);
  const next = list[(idx + 1) % list.length];
  state.focusId = next.id;
  state.hoverId = next.id;
}

function hint() {
  state.stats.hints += 1;
  state.tide = Math.min(1, state.tide + HINT_TIDE);
  say(state, currentHint(state), 5.5);
}

function startGame() {
  if (state.screen !== 'title') return;
  state.screen = SCREEN_PLAY;
  say(state, 'Dusk. The ferry comes at full dark. Ranu is waiting by the bell.', 5);
}

function restart() {
  // Mutate in place: the input layer holds this same object.
  const shot = state.shot;
  Object.assign(state, createState());
  state.screen = SCREEN_PLAY;
  if (shot) state.shot = shot;
  say(state, 'A new dusk. The tide starts over; so does Mara.', 4);
}

const api = {
  startGame,
  restart,
  activateHotspot,
  walkTo: (x, y) => walkTo(x, y),
  chooseDialogue,
  toggleHeld,
  interactNearest,
  cycleFocus,
  hint,
};
attachInput(canvas, state, api);

function updateKeyboardWalk(dt) {
  if (state.screen !== SCREEN_PLAY || state.dialogue || state.transition) return;
  let dx = 0;
  let dy = 0;
  if (keysDown.has('a') || keysDown.has('arrowleft')) dx -= 1;
  if (keysDown.has('d') || keysDown.has('arrowright')) dx += 1;
  if (keysDown.has('w') || keysDown.has('arrowup')) dy -= 1;
  if (keysDown.has('s') || keysDown.has('arrowdown')) dy += 1;
  if (dx === 0 && dy === 0) return;
  const len = Math.hypot(dx, dy);
  const target = clampToBand(state.mara.x + (dx / len) * WALK_SPEED * dt, state.mara.y + (dy / len) * WALK_SPEED * dt * 0.55);
  state.mara.x = target.x;
  state.mara.y = target.y;
  state.mara.tx = target.x;
  state.mara.ty = target.y;
  state.mara.walking = true;
  state.mara.pending = null;
  if (dx !== 0) state.mara.facing = dx > 0 ? 1 : -1;
  state.mara.walkPhase += dt * 11;
}

let stepTimer = 0;

function update(dt) {
  state.time += dt;
  if (state.screen === SCREEN_PLAY) {
    state.playTime += dt;
    if (!state.dialogue) state.tide = Math.min(1, state.tide + dt / TIDE_SECONDS);
    if (state.tide >= 1 && state.screen === SCREEN_PLAY) {
      state.screen = SCREEN_LOSE;
      state.dialogue = null;
      state.narration = null;
      state.mara.walking = false;
    }
  }
  // walking toward a target
  const m = state.mara;
  if (m.walking && !state.dialogue && !state.transition) {
    const dx = m.tx - m.x;
    const dy = m.ty - m.y;
    const dist = Math.hypot(dx, dy);
    const step = WALK_SPEED * dt;
    if (dist <= step || dist < 4) {
      m.x = m.tx;
      m.y = m.ty;
      arrive();
    } else {
      m.x += (dx / dist) * step;
      m.y += (dy / dist) * step * 0.8;
      if (dx !== 0) m.facing = dx > 0 ? 1 : -1;
      m.walkPhase += dt * 11;
      stepTimer += dt;
      if (stepTimer > 0.34) {
        stepTimer = 0;
        sfxStep();
      }
    }
  }
  updateKeyboardWalk(dt);
  if (state.bellSwing > 0) state.bellSwing = Math.max(0, state.bellSwing - dt * 0.22);
  if (state.screen === SCREEN_WIN && state.ferryX > 700) state.ferryX -= dt * 46;
  // scene transition fade
  if (state.transition) {
    state.transition.t += dt / 0.45;
    if (state.transition.t >= 0.5 && state.scene !== state.transition.to) {
      state.scene = state.transition.to;
      state.mara.x = state.transition.spawnX;
      state.mara.y = state.transition.spawnY;
      state.mara.tx = state.mara.x;
      state.mara.ty = state.mara.y;
      state.focusId = null;
    }
    if (state.transition.t >= 1) state.transition = null;
  }
  // hover from mouse, unless a shot staged it
  if (!state.shot) {
    const h = state.screen === SCREEN_PLAY ? hotspotAt(state.scene, state.mouse.x, state.mouse.y) : null;
    state.hoverId = h ? h.id : state.focusId;
  }
  if (state.narration && statusEl) statusEl.textContent = state.narration.text;
}

function render() {
  paintScene(ctx, state);
  if (state.screen === 'title') {
    drawTitle(ctx, state);
    return;
  }
  drawHud(ctx, state);
  drawInventory(ctx, state);
  if (state.screen === SCREEN_PLAY) {
    drawDialogue(ctx, state);
    drawNarration(ctx, state);
    drawCursor(ctx, state);
  }
  if (state.screen === SCREEN_WIN) drawWin(ctx, state);
  if (state.screen === SCREEN_LOSE) drawLose(ctx, state);
  if (state.transition) {
    const t = state.transition.t;
    const alpha = t < 0.5 ? t * 2 : (1 - t) * 2;
    ctx.fillStyle = `rgba(10,8,24,${alpha * 0.92})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
}

let last = performance.now();
let frames = 0;
function loop(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  update(dt);
  render();
  frames += 1;
  if (state.shot && frames > 4) window.__shotReady = true;
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// Test hooks: the same functions the input layer calls, so a headless
// playthrough exercises the real puzzle code.
window.__game = {
  get state() { return state; },
  act(id) {
    const hotspot = hotspotById(state.scene, id);
    if (!hotspot) return `no hotspot ${id} in ${state.scene}`;
    state.mara.x = hotspot.walkX;
    state.mara.y = hotspot.walkY;
    doHotspot(hotspot);
    if (state.transition) {
      state.scene = state.transition.to;
      state.mara.x = state.transition.spawnX;
      state.mara.y = state.transition.spawnY;
      state.transition = null;
    }
    return 'ok';
  },
  hold(itemId) { state.held = itemId; },
  choose(id) { chooseDialogue(id); },
  start() { startGame(); },
  restart() { restart(); },
};
