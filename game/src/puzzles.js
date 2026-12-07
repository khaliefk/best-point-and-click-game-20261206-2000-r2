// Puzzles: what happens when Mara acts on a hotspot, with or without a
// held object. Every success follows from the story Ranu tells; every
// failure says why and costs a little tide. The chain, in order:
// hook pulls the shelf box down for the brass key; the key opens the
// drawer for wick and matches; sailcloth takes the fish past the crab;
// the fish moves the cat off the oil; the token buys the shell key;
// the shell key opens the chest for the clapper; wick, oil and flame
// light the lantern; clapper and light let the bell call the ferry.

import { WRONG_USE_TIDE, CRAB_TIDE } from './config.js';
import { say, giveItem, takeItem, hasItem, SCREEN_WIN } from './state.js';
import { openRanuDialogue } from './dialogue.js';
import { itemName } from './inventory.js';
import { sfxPickup, sfxUnlock, sfxSnap, sfxCat, sfxThunk, sfxFlame, sfxBell, sfxWin, sfxClick } from './audio.js';

function wrongUse(state, text) {
  state.stats.wrongUses += 1;
  state.tide = Math.min(1, state.tide + WRONG_USE_TIDE);
  say(state, text);
  sfxThunk();
}

function got(state, itemId, text) {
  giveItem(state, itemId);
  say(state, text || `Got the ${itemName(itemId)}.`);
  sfxPickup();
}

// Plain click on a hotspot, nothing held.
export function interactHotspot(state, hotspot) {
  const f = state.flags;
  switch (hotspot.id) {
    case 'ranu':
      state.dialogue = openRanuDialogue(state);
      sfxClick();
      return;
    case 'hook':
      if (!f.hookTaken) {
        f.hookTaken = true;
        got(state, 'boatHook', 'Got the Boat Hook. Long enough to argue with high shelves.');
      } else say(state, 'The hook rack is empty. The hook is in my hands.');
      return;
    case 'crate':
      if (!f.clothTaken) {
        f.clothTaken = true;
        got(state, 'sailcloth', 'Got the Sailcloth. Thick canvas, kind to fingers.');
      } else say(state, 'Rope, tar, and a smell of old voyages. Nothing else useful.');
      return;
    case 'bucket':
      if (f.fishTaken) { say(state, 'Only the crab remains, glaring. We have an understanding now.'); return; }
      if (state.held === 'sailcloth') { takeFish(state); return; }
      f.crabSnapped = true;
      state.tide = Math.min(1, state.tide + CRAB_TIDE);
      say(state, 'Snap! The crab guards the fish. Bare fingers are a bad plan. Something thick would help.');
      sfxSnap();
      return;
    case 'lantern':
      serviceLantern(state, null);
      return;
    case 'bell':
      ringBell(state);
      return;
    case 'tideGauge': {
      const left = Math.max(0, Math.round((1 - state.tide) * 7 * 10) / 10);
      say(state, `The gauge needle creeps upward. About ${left} minutes of pier left, give or take a crab.`);
      return;
    }
    case 'shelfBox':
      if (f.shelfBoxDown) { say(state, 'The shelf box is down and empty. The brass key was the prize.'); return; }
      if (state.held === 'boatHook') { pullShelfBox(state); return; }
      say(state, 'The box sits far above my reach. I need something long with a hook on it.');
      return;
    case 'drawer':
      if (f.drawerOpen) { say(state, 'The drawer holds twine, hooks, and the memory of a wick.'); return; }
      if (state.held === 'brassKey') { unlockDrawer(state); return; }
      say(state, 'Locked tight. The keyhole is small, brass, and stamped with a wave.');
      sfxThunk();
      return;
    case 'workbench':
      if (!f.catFed) {
        if (state.held === 'silverFish') { feedCat(state); return; }
        say(state, 'Ranu\'s cat sleeps on the oil flask like it is a throne. She would trade it for a fish, I bet.');
        sfxCat();
        return;
      }
      if (!f.oilTaken) {
        f.oilTaken = true;
        got(state, 'oilFlask', 'Got the Oil Flask. The cat allows it. Generous of her.');
        return;
      }
      say(state, 'The cat dreams of fish. The bench smells of tar and lamp oil.');
      return;
    case 'tokenGlint':
      if (!f.tokenTaken) {
        f.tokenTaken = true;
        got(state, 'ferryToken', 'Got the Ferry Token. Brass, wave-stamped, exactly as Ranu described.');
      } else say(state, 'Dust and a button. The token is already in my pocket.');
      return;
    case 'window':
      say(state, 'Through the round window: the pier, the dark lantern, and the tide doing its slow arithmetic.');
      return;
    case 'barrels':
      say(state, 'Barrels of pitch and rope oil. Too thick for a lantern, too heavy to carry. The flask on the bench is the one.');
      return;
    case 'chest':
      if (f.chestOpen) {
        if (!f.clapperTaken) {
          f.clapperTaken = true;
          got(state, 'bellClapper', 'Got the Bell Clapper. The bell\'s iron heart, heavy and cold.');
        } else say(state, 'The chest holds only barnacles and old seawater now.');
        return;
      }
      if (state.held === 'shellKey') { openChest(state); return; }
      say(state, 'Barnacles seal the lid, and the lock is shaped like a spiral shell. Ranu\'s shell key would fit.');
      sfxThunk();
      return;
    case 'pool':
      f.poolRead = true;
      if (f.lanternLit) say(state, 'The pool holds the lantern\'s reflection steady. Even the water believes the ferry will come.');
      else if (f.clapperTaken) say(state, 'In the pool: the bell, whole in reflection, waiting for its heart and its light.');
      else say(state, 'The pool reflects the shrine stone and the bell beyond it. Something glints under the stone\'s shadow: the chest, sealed.');
      return;
    case 'shrineStone':
      say(state, 'Carved deep: "When the light is lit and the heart is home, ring once and the ferry turns."');
      return;
    case 'gullNest':
      f.nestSeen = true;
      say(state, 'A gull guards three speckled eggs and one stolen bottle cap. She has seen everything and tells nothing.');
      return;
    case 'reeds':
      say(state, 'Reeds, mud, and a lost sandal. The tide is already licking the lowest stones.');
      return;
    default:
      say(state, 'Nothing to do there.');
  }
}

// Click with an object held: the use table. Story-correct uses succeed;
// plausible-but-wrong uses explain themselves.
export function useHeldOn(state, hotspot) {
  const item = state.held;
  if (!item) { interactHotspot(state, hotspot); return; }
  const id = hotspot.id;

  if (item === 'boatHook' && id === 'shelfBox') { pullShelfBox(state); return; }
  if (item === 'sailcloth' && id === 'bucket') { takeFish(state); return; }
  if (item === 'brassKey' && id === 'drawer') { unlockDrawer(state); return; }
  if (item === 'silverFish' && id === 'workbench') { feedCat(state); return; }
  if (item === 'shellKey' && id === 'chest') { openChest(state); return; }
  if (item === 'bellClapper' && id === 'bell') { fitClapper(state); return; }
  if (id === 'lantern' && (item === 'lampWick' || item === 'oilFlask' || item === 'matches')) {
    serviceLantern(state, item);
    return;
  }
  if (item === 'ferryToken' && id === 'ranu') {
    state.dialogue = openRanuDialogue(state);
    return;
  }
  if (item === 'boatHook' && id === 'bucket') {
    wrongUse(state, 'The hook just stirs the bucket. The crab approves of the distance, but the fish stays guarded.');
    return;
  }
  if (item === 'sailcloth' && id === 'lantern') {
    wrongUse(state, 'Wiping the lantern glass is kind, but a clean dark lantern still needs wick, oil and flame.');
    return;
  }
  if (item === 'matches' && id === 'bell') {
    wrongUse(state, 'The bell is iron and unimpressed by matches. It wants its clapper, not a fire.');
    return;
  }
  if (item === 'silverFish' && id === 'ranu') {
    wrongUse(state, 'Ranu shakes his head. "For the cat, Mara. I eat at home like a civilised ferryman."');
    return;
  }
  wrongUse(state, `The ${itemName(item)} does not belong on the ${hotspot.name}. Think about what the story asks for.`);
}

function takeFish(state) {
  const f = state.flags;
  if (f.fishTaken) { say(state, 'The crab keeps the empty bucket. Fair enough.'); return; }
  f.fishTaken = true;
  state.held = null;
  got(state, 'silverFish', 'Got the Silver Fish. The crab snaps at the sailcloth and loses with dignity.');
}

function pullShelfBox(state) {
  const f = state.flags;
  if (f.shelfBoxDown) { say(state, 'The box is already down.'); return; }
  f.shelfBoxDown = true;
  state.held = null;
  got(state, 'brassKey', 'The hook catches the box. Down it comes: Got the Brass Key.');
}

function unlockDrawer(state) {
  const f = state.flags;
  if (f.drawerOpen) { say(state, 'Already open.'); return; }
  f.drawerOpen = true;
  f.wickTaken = true;
  f.matchesTaken = true;
  state.held = null;
  giveItem(state, 'lampWick');
  giveItem(state, 'matches');
  say(state, 'The key turns. Inside: a Lamp Wick and a dry box of Matches. Got both.');
  sfxUnlock();
}

function feedCat(state) {
  const f = state.flags;
  if (f.catFed) { say(state, 'The cat is full and merciful. The flask is free to take.'); return; }
  f.catFed = true;
  takeItem(state, 'silverFish');
  say(state, 'The cat accepts the fish, eats like royalty, and vacates the Oil Flask. Click the workbench to take it.');
  sfxCat();
}

function openChest(state) {
  const f = state.flags;
  if (f.chestOpen) { say(state, 'The chest stands open.'); return; }
  f.chestOpen = true;
  state.held = null;
  say(state, 'The shell key turns with a sigh of barnacles. Inside, on wet velvet: the Bell Clapper. Click the chest to take it.');
  sfxUnlock();
}

function fitClapper(state) {
  const f = state.flags;
  if (f.clapperFitted) { say(state, 'The clapper hangs true. The bell is whole.'); return; }
  f.clapperFitted = true;
  takeItem(state, 'bellClapper');
  say(state, 'The clapper seats with a deep iron click. The bell has its heart back. Now it needs the lantern lit.');
  sfxThunk();
}

// Lantern service in any order: wick, oil, then flame. Lighting early
// explains what is missing instead of failing silently.
export function serviceLantern(state, item) {
  const f = state.flags;
  if (f.lanternLit) { say(state, 'The lantern burns steady and gold. The ferry could steer by this.'); return; }
  if (item === 'lampWick') {
    f.lanternWick = true;
    takeItem(state, 'lampWick');
    say(state, 'The wick seats in the burner, trimmed and proud. Now it wants oil.');
    sfxClick();
    return;
  }
  if (item === 'oilFlask') {
    f.lanternOil = true;
    takeItem(state, 'oilFlask');
    say(state, f.lanternWick ? 'Oil fills the font and climbs the wick. One match away from light.' : 'Oil fills the font. Without a wick it is only a shiny puddle, though.');
    sfxClick();
    return;
  }
  if (item === 'matches') {
    if (f.lanternWick && f.lanternOil) {
      f.lanternLit = true;
      takeItem(state, 'matches');
      say(state, 'The match flares, the wick catches, and the pier blooms gold. The lantern is lit!');
      sfxFlame();
    } else if (!f.lanternWick) {
      wrongUse(state, 'A match with no wick is just a small, brief opinion. Fit the wick first.');
    } else {
      wrongUse(state, 'The wick is dry. A dry wick only smokes. Oil first, then flame.');
    }
    return;
  }
  const needs = [];
  if (!f.lanternWick) needs.push('a wick');
  if (!f.lanternOil) needs.push('oil');
  needs.push('a flame');
  say(state, `The lantern is cold. It wants ${needs.join(', ')}. Ranu knows where each sleeps.`);
}

export function ringBell(state) {
  const f = state.flags;
  if (!f.clapperFitted) {
    state.bellSwing = 0.4;
    wrongUse(state, 'Thunk. A bell without a clapper is a hat for sound. The clapper sleeps in the shrine chest.');
    return;
  }
  state.bellSwing = 1;
  sfxBell();
  if (!f.lanternLit) {
    say(state, 'The bell sings across the water, but Ranu shouts: "No light, no ferry! She cannot steer to a sound!" Light the lantern, then ring again.');
    return;
  }
  state.screen = SCREEN_WIN;
  state.dialogue = null;
  state.narration = null;
  sfxWin();
}

// The H key: a ladder of hints that follows the chain, so help always
// points at the next story beat rather than the whole solution.
export function currentHint(state) {
  const f = state.flags;
  if (f.lanternLit && f.clapperFitted) return 'Ring the bell. That is the whole job now.';
  if (f.clapperFitted && !f.lanternLit) {
    if (hasItem(state, 'matches') && f.lanternWick && f.lanternOil) return 'Hold the Matches and click the lantern.';
    if (hasItem(state, 'oilFlask')) return 'Hold the Oil Flask and click the lantern.';
    if (hasItem(state, 'lampWick')) return 'Hold the Lamp Wick and click the lantern.';
    return 'The lantern wants wick, oil, flame. The boathouse holds all three.';
  }
  if (f.clapperTaken) return 'Hold the Bell Clapper and click the ferry bell on the pier.';
  if (f.chestOpen) return 'Click the open chest to take the clapper.';
  if (f.shellKeyGiven) return 'Hold the Shell Key and click the barnacle chest at the sunken shrine.';
  if (f.liedAboutToken && !f.confessed) return 'Ranu knows. Talk to him and tell the truth; he respects the price of it.';
  if (hasItem(state, 'ferryToken')) return 'Take the token to Ranu on the pier and hand it over honestly.';
  if (!f.tokenTaken) return 'Ranu lost a brass token in the boathouse. Look for a glint under the workbench.';
  if (!f.hookTaken) return 'Start on the pier: take the Boat Hook by the kiosk.';
  return 'Talk to Ranu. He tells the whole story if you ask.';
}
