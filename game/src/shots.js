// Screenshot staging: ?shot=cover|title|puzzle|win puts the game into a
// real mid-story moment so screenshots are honest renders of play, each
// readable when shrunk: a painted scene, characters, live hotspots, a
// dialogue line, and an inventory strip with objects in it.

import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, giveItem, say } from './state.js';
import { openRanuDialogue } from './dialogue.js';

function midStory(state) {
  const f = state.flags;
  f.hookTaken = true;
  f.clothTaken = true;
  f.metRanu = true;
  f.shelfBoxDown = true;
  f.drawerOpen = true;
  f.wickTaken = true;
  f.matchesTaken = true;
  giveItem(state, 'boatHook');
  giveItem(state, 'sailcloth');
  giveItem(state, 'brassKey');
}

export function applyShot(state, shotName) {
  state.shot = shotName;
  const f = state.flags;
  if (shotName === 'title') {
    state.screen = SCREEN_TITLE;
    state.tide = 0.12;
    state.mara.x = 470;
    state.mara.y = 540;
    return;
  }
  if (shotName === 'puzzle') {
    state.screen = SCREEN_PLAY;
    state.scene = 'boathouse';
    state.tide = 0.22;
    state.playTime = 96;
    f.hookTaken = true;
    f.clothTaken = true;
    f.fishTaken = true;
    f.metRanu = true;
    giveItem(state, 'boatHook');
    giveItem(state, 'sailcloth');
    giveItem(state, 'silverFish');
    state.held = 'boatHook';
    state.mara.x = 800;
    state.mara.y = 538;
    state.mara.facing = 1;
    state.mouse.x = 915;
    state.mouse.y = 170;
    state.hoverId = 'shelfBox';
    say(state, 'The box is too high to reach by hand. The hook might argue otherwise.', 60);
    return;
  }
  if (shotName === 'win') {
    state.screen = SCREEN_WIN;
    state.scene = 'pier';
    state.tide = 0.38;
    state.playTime = 264;
    midStory(state);
    f.fishTaken = true;
    f.catFed = true;
    f.oilTaken = true;
    f.tokenTaken = true;
    f.tokenReturned = true;
    f.shellKeyGiven = true;
    f.trust = 2;
    f.chestOpen = true;
    f.clapperTaken = true;
    f.clapperFitted = true;
    f.lanternWick = true;
    f.lanternOil = true;
    f.lanternLit = true;
    giveItem(state, 'shellKey');
    state.bellSwing = 1;
    state.ferryX = 740;
    state.mara.x = 800;
    state.mara.y = 538;
    state.mara.facing = 1;
    return;
  }
  // cover: the pier at the story's hinge. Ranu asks about the token in
  // Mara's hand; the bell waits under the cursor; four objects ride in
  // the inventory strip.
  state.screen = SCREEN_PLAY;
  state.scene = 'pier';
  state.tide = 0.34;
  state.playTime = 150;
  midStory(state);
  f.tokenTaken = true;
  giveItem(state, 'ferryToken');
  state.mara.x = 478;
  state.mara.y = 542;
  state.mara.facing = 1;
  state.mouse.x = 940;
  state.mouse.y = 226;
  state.hoverId = 'bell';
  state.dialogue = openRanuDialogue(state);
}
