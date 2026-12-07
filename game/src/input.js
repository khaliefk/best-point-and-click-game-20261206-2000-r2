// Input: mouse and keyboard, both first-class. Clicking walks and uses;
// WASD or arrows walk directly, E uses the nearest hotspot, Tab cycles
// focus between hotspots, number keys pick dialogue lines and inventory
// objects, H asks for a hint, R restarts, Esc backs out.

import { VIEW_W, VIEW_H } from './config.js';
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_WIN, SCREEN_LOSE } from './state.js';
import { hotspotAt, sceneHotspots } from './scenes.js';
import { inventorySlotRect, dialogueChoiceRects, INVENTORY_Y } from './ui.js';
import { ensureAudio } from './audio.js';

export const keysDown = new Set();

function toGameCoords(canvas, event) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - r.left) / r.width) * VIEW_W,
    y: ((event.clientY - r.top) / r.height) * VIEW_H,
  };
}

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function attachInput(canvas, state, api) {
  canvas.addEventListener('pointermove', (event) => {
    const p = toGameCoords(canvas, event);
    state.mouse.x = p.x;
    state.mouse.y = p.y;
  });

  canvas.addEventListener('pointerdown', (event) => {
    ensureAudio();
    const p = toGameCoords(canvas, event);
    state.mouse.x = p.x;
    state.mouse.y = p.y;
    if (state.screen === SCREEN_TITLE) {
      api.startGame();
      return;
    }
    if (state.screen === SCREEN_WIN || state.screen === SCREEN_LOSE) {
      if (inRect(p.x, p.y, { x: 500, y: 326, w: 280, h: 46 }) || inRect(p.x, p.y, { x: 500, y: 360, w: 280, h: 46 })) {
        api.restart();
      }
      return;
    }
    if (state.screen !== SCREEN_PLAY) return;
    if (state.dialogue) {
      const rects = dialogueChoiceRects(state);
      for (const r of rects) {
        if (inRect(p.x, p.y, r)) {
          api.chooseDialogue(r.id);
          return;
        }
      }
      return;
    }
    if (p.y >= INVENTORY_Y) {
      for (let i = 0; i < state.inventory.length; i++) {
        if (inRect(p.x, p.y, inventorySlotRect(i))) {
          api.toggleHeld(i);
          return;
        }
      }
      return;
    }
    const hotspot = hotspotAt(state.scene, p.x, p.y);
    if (hotspot) api.activateHotspot(hotspot);
    else api.walkTo(p.x, p.y);
  });

  window.addEventListener('keydown', (event) => {
    ensureAudio();
    const key = event.key;
    if (key === 'Tab') {
      event.preventDefault();
      if (state.screen === SCREEN_PLAY && !state.dialogue) api.cycleFocus();
      return;
    }
    keysDown.add(key.toLowerCase());
    if (state.screen === SCREEN_TITLE) {
      if (key === 'Enter' || key === ' ') api.startGame();
      return;
    }
    if (state.screen === SCREEN_WIN || state.screen === SCREEN_LOSE) {
      if (key.toLowerCase() === 'r' || key === 'Enter') api.restart();
      return;
    }
    if (state.screen !== SCREEN_PLAY) return;
    if (state.dialogue) {
      const n = Number(key);
      if (n >= 1 && n <= state.dialogue.choices.length) {
        api.chooseDialogue(state.dialogue.choices[n - 1].id);
      } else if (key === 'Enter' || key === ' ') {
        api.chooseDialogue(state.dialogue.choices[0].id);
      } else if (key === 'Escape') {
        state.dialogue = null;
      }
      return;
    }
    switch (key.toLowerCase()) {
      case 'e':
        api.interactNearest();
        break;
      case 'enter': {
        const focused = sceneHotspots(state.scene).find((h) => h.id === state.focusId);
        if (focused) api.activateHotspot(focused);
        else api.interactNearest();
        break;
      }
      case 'h':
        api.hint();
        break;
      case 'r':
        api.restart();
        break;
      case 'escape':
        state.held = null;
        state.focusId = null;
        state.mara.pending = null;
        state.mara.walking = false;
        break;
      default: {
        const n = Number(key);
        if (n >= 1 && n <= 10) api.toggleHeld((n - 1) % 10);
      }
    }
  });

  window.addEventListener('keyup', (event) => {
    keysDown.delete(event.key.toLowerCase());
  });
}
