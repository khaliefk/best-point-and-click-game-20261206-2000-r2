// Game state: one plain object every other module reads and the puzzle
// module mutates. Restarting is making a fresh one.

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';
export const SCREEN_LOSE = 'lose';

export const SCENE_PIER = 'pier';
export const SCENE_BOATHOUSE = 'boathouse';
export const SCENE_SHRINE = 'shrine';

// Where Mara may stand in each scene: a floor band and its x limits.
export const WALK_BANDS = {
  pier: { minX: 90, maxX: 1180, minY: 470, maxY: 600 },
  boathouse: { minX: 110, maxX: 1170, minY: 460, maxY: 600 },
  shrine: { minX: 100, maxX: 1160, minY: 450, maxY: 600 },
};

export function createState() {
  return {
    screen: SCREEN_TITLE,
    scene: SCENE_PIER,
    time: 0,
    playTime: 0,
    tide: 0,
    mara: {
      x: 420, y: 540,
      tx: 420, ty: 540,
      walking: false,
      facing: 1,
      walkPhase: 0,
      pending: null, // { kind: 'hotspot', id } or { kind: 'exit', to }
    },
    inventory: [],
    held: null,
    flags: {
      hookTaken: false,
      clothTaken: false,
      fishTaken: false,
      crabSnapped: false,
      shelfBoxDown: false,
      drawerOpen: false,
      wickTaken: false,
      matchesTaken: false,
      catFed: false,
      oilTaken: false,
      tokenTaken: false,
      tokenReturned: false,
      liedAboutToken: false,
      confessed: false,
      trust: 1, // 0 wary, 1 neutral, 2 warm
      metRanu: false,
      shellKeyGiven: false,
      chestOpen: false,
      clapperTaken: false,
      clapperFitted: false,
      lanternWick: false,
      lanternOil: false,
      lanternLit: false,
      poolRead: false,
      nestSeen: false,
    },
    dialogue: null, // { speaker, text, choices: [{ id, label }] }
    narration: null, // { text, until }
    hoverId: null,
    focusId: null, // keyboard Tab focus
    mouse: { x: 640, y: 360 },
    bellSwing: 0,
    ferryX: 1400,
    transition: null, // { t, to, spawnX, spawnY }
    stats: { lies: 0, hints: 0, wrongUses: 0, talks: 0 },
    shot: null,
  };
}

export function say(state, text, seconds = 4.2) {
  state.narration = { text, until: state.time + seconds };
}

export function giveItem(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
}

export function takeItem(state, itemId) {
  const i = state.inventory.indexOf(itemId);
  if (i >= 0) state.inventory.splice(i, 1);
  if (state.held === itemId) state.held = null;
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

// The one-line objective shown under the tide meter. It follows the
// puzzle chain so a stuck player always knows the next story beat.
export function currentObjective(state) {
  if (state.screen === SCREEN_WIN) return 'The ferry is turning toward the pier.';
  if (state.screen === SCREEN_LOSE) return 'The tide covered the pier.';
  const f = state.flags;
  if (f.lanternLit && f.clapperFitted) return 'Objective: ring the ferry bell!';
  if (f.lanternLit) return 'Objective: fit the clapper, then ring the bell.';
  if (f.clapperFitted) return 'Objective: light the pier lantern.';
  if (f.clapperTaken) return 'Objective: fit the clapper to the pier bell.';
  if (f.shellKeyGiven) return 'Objective: open the barnacle chest at the sunken shrine.';
  if (f.tokenTaken && !f.tokenReturned) return 'Objective: bring Ranu his ferry token.';
  if (f.metRanu) return 'Objective: find Ranu\'s ferry token in the boathouse.';
  return 'Objective: talk to Ranu, the ferryman.';
}
