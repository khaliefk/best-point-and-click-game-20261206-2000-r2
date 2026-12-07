// Scene data: every hotspot in the three scenes. A hotspot is a rectangle
// Mara can click, the verb the cursor shows, and the spot she walks to
// before she acts. Puzzle outcomes live in puzzles.js; this file is only
// geography, so the outline reads like a map of the game.

export const HOTSPOTS = {
  pier: [
    { id: 'lantern', x: 96, y: 150, w: 130, h: 260, verb: 'Look at', name: 'Pier Lantern', walkX: 250, walkY: 520 },
    { id: 'tideGauge', x: 240, y: 290, w: 70, h: 150, verb: 'Read', name: 'Tide Gauge', walkX: 320, walkY: 520 },
    { id: 'hook', x: 330, y: 340, w: 60, h: 150, verb: 'Take', name: 'Boat Hook', walkX: 400, walkY: 530 },
    { id: 'crate', x: 400, y: 410, w: 130, h: 110, verb: 'Search', name: 'Crate and Sailcloth', walkX: 470, walkY: 540 },
    { id: 'ranu', x: 545, y: 270, w: 140, h: 260, verb: 'Talk to', name: 'Ranu the Ferryman', walkX: 500, walkY: 540 },
    { id: 'bucket', x: 705, y: 450, w: 100, h: 90, verb: 'Reach into', name: 'Fish Bucket', walkX: 690, walkY: 545 },
    { id: 'bell', x: 855, y: 110, w: 170, h: 260, verb: 'Look at', name: 'Ferry Bell', walkX: 850, walkY: 530 },
    { id: 'shrineSteps', x: 30, y: 530, w: 150, h: 110, verb: 'Go to', name: 'Sunken Steps', walkX: 150, walkY: 560, exit: 'shrine', spawnX: 220, spawnY: 540 },
    { id: 'boathouseDoor', x: 1050, y: 240, w: 150, h: 290, verb: 'Enter', name: 'Boathouse', walkX: 1050, walkY: 540, exit: 'boathouse', spawnX: 1090, spawnY: 540 },
  ],
  boathouse: [
    { id: 'window', x: 110, y: 100, w: 200, h: 180, verb: 'Look through', name: 'Round Window', walkX: 240, walkY: 520 },
    { id: 'drawer', x: 170, y: 360, w: 220, h: 130, verb: 'Open', name: 'Locked Drawer', walkX: 300, walkY: 530 },
    { id: 'workbench', x: 460, y: 320, w: 280, h: 180, verb: 'Look at', name: 'Workbench and Cat', walkX: 560, walkY: 540 },
    { id: 'tokenGlint', x: 540, y: 525, w: 110, h: 60, verb: 'Pick up', name: 'Glint under the Bench', walkX: 580, walkY: 555 },
    { id: 'shelfBox', x: 800, y: 105, w: 230, h: 130, verb: 'Reach for', name: 'High Shelf Box', walkX: 880, walkY: 530 },
    { id: 'barrels', x: 770, y: 400, w: 190, h: 130, verb: 'Search', name: 'Oil Barrels', walkX: 840, walkY: 540 },
    { id: 'pierDoor', x: 1050, y: 270, w: 150, h: 260, verb: 'Leave to', name: 'the Pier', walkX: 1050, walkY: 540, exit: 'pier', spawnX: 1020, spawnY: 540 },
  ],
  shrine: [
    { id: 'pierSteps', x: 30, y: 280, w: 160, h: 220, verb: 'Climb to', name: 'the Pier', walkX: 210, walkY: 530, exit: 'pier', spawnX: 210, spawnY: 550 },
    { id: 'pool', x: 170, y: 470, w: 260, h: 120, verb: 'Look into', name: 'Mirror Pool', walkX: 320, walkY: 555 },
    { id: 'shrineStone', x: 545, y: 160, w: 190, h: 210, verb: 'Read', name: 'Shrine Stone', walkX: 600, walkY: 520 },
    { id: 'chest', x: 510, y: 380, w: 260, h: 130, verb: 'Open', name: 'Barnacle Chest', walkX: 620, walkY: 540 },
    { id: 'gullNest', x: 895, y: 170, w: 170, h: 140, verb: 'Look at', name: 'Gull Nest', walkX: 920, walkY: 530 },
    { id: 'reeds', x: 1010, y: 420, w: 190, h: 140, verb: 'Part', name: 'Tall Reeds', walkX: 1000, walkY: 545 },
  ],
};

export function sceneHotspots(scene) {
  return HOTSPOTS[scene] || [];
}

export function hotspotById(scene, id) {
  return sceneHotspots(scene).find((h) => h.id === id) || null;
}

export function hotspotAt(scene, x, y) {
  const list = sceneHotspots(scene);
  for (let i = list.length - 1; i >= 0; i--) {
    const h = list[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

// Which hotspots sparkle right now: the ones the story still needs.
// Taken or finished spots stop sparkling so the eye goes to live work.
export function activeHotspotIds(state) {
  const f = state.flags;
  const active = new Set();
  if (state.scene === 'pier') {
    active.add('lantern');
    active.add('bell');
    active.add('ranu');
    if (!f.hookTaken) active.add('hook');
    if (!f.clothTaken) active.add('crate');
    if (!f.fishTaken) active.add('bucket');
    active.add('boathouseDoor');
    active.add('shrineSteps');
  } else if (state.scene === 'boathouse') {
    if (!f.shelfBoxDown) active.add('shelfBox');
    if (!f.drawerOpen) active.add('drawer');
    if (!f.catFed || !f.oilTaken) active.add('workbench');
    if (!f.tokenTaken) active.add('tokenGlint');
    active.add('pierDoor');
  } else if (state.scene === 'shrine') {
    if (!f.chestOpen) active.add('chest');
    active.add('pool');
    active.add('shrineStone');
    active.add('pierSteps');
  }
  return active;
}
