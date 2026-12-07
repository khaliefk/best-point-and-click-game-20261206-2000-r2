// Ranu's dialogue: a small branching tree with memory. He remembers the
// ferry token, a lie about it, and an honest return, and his later lines
// change with what Mara has actually done. Tide holds still while a
// dialogue is open, so reading is never punished.

import { giveItem, takeItem, hasItem } from './state.js';

function node(text, choices) {
  return { speaker: 'Ranu', text, choices };
}

function continueChoice(id = 'close') {
  return [{ id, label: 'Continue' }];
}

export function openRanuDialogue(state) {
  const f = state.flags;
  state.stats.talks += 1;
  if (!f.metRanu) {
    f.metRanu = true;
    return node(
      'Mara. The ferry comes at full dark, and look at us: a cold lantern and a bell with no voice. ' +
      'The clapper is locked in the shrine chest, and my shell key stays with me until my ferry token comes home. Fair trade, eh?',
      [
        { id: 'askBell', label: 'Why is the clapper locked away?' },
        { id: 'askLantern', label: 'How do I light the lantern?' },
        { id: 'askToken', label: 'Where did you lose the token?' },
        { id: 'close', label: 'I will get to work.' },
      ],
    );
  }
  if (f.liedAboutToken && !f.confessed) {
    return node(
      'Still no token, Mara? My cat saw you pocket something shiny under my bench. I am too old to chase lies, and the tide is too fast for them.',
      [
        { id: 'confess', label: 'You are right. I took it. I am sorry.' },
        { id: 'close', label: 'I need to think.' },
      ],
    );
  }
  if (hasItem(state, 'ferryToken') && !f.tokenReturned) {
    return node(
      'That glint in your hand. Is that my token, Mara?',
      [
        { id: 'returnToken', label: 'Yes. I found it under your bench.' },
        { id: 'lieToken', label: 'No. I have not seen any token.' },
        { id: 'close', label: 'Not now.' },
      ],
    );
  }
  if (f.lanternLit && f.clapperFitted) {
    return node('Light and voice both ready. Ring her, Mara. The ferry is listening.', continueChoice());
  }
  if (f.lanternLit) {
    return node('Good light. Now the bell needs its clapper, or the ferry hears nothing.', continueChoice());
  }
  if (f.clapperFitted) {
    return node('The bell has its voice back. Give the ferry a light to steer by, then ring.', continueChoice());
  }
  if (f.shellKeyGiven) {
    return node(
      'The shell key opens the barnacle chest down the sunken steps. Mind the gull. She thinks the shrine is hers.',
      [
        { id: 'askLantern', label: 'Remind me about the lantern.' },
        { id: 'close', label: 'On my way.' },
      ],
    );
  }
  return node(
    'My token, Mara. Brass, stamped with a wave. Last I held it, I was mending nets in the boathouse.',
    [
      { id: 'askLantern', label: 'How do I light the lantern?' },
      { id: 'close', label: 'I will look.' },
    ],
  );
}

// Applies a chosen line: mutates flags and inventory, returns the next
// node or null to close. The lie is remembered in flags.liedAboutToken
// and stats.lies; confessing repairs trust and unlocks the shell key.
export function applyRanuChoice(state, choiceId) {
  const f = state.flags;
  switch (choiceId) {
    case 'askBell':
      return node(
        'Storm season. I lock the clapper in the shrine chest so the wind cannot ring false alarms. ' +
        'The chest opens with my shell key, and the shell key travels when my token does.',
        [
          { id: 'askToken', label: 'Where did you lose the token?' },
          { id: 'askLantern', label: 'How do I light the lantern?' },
          { id: 'close', label: 'Understood.' },
        ],
      );
    case 'askLantern':
      return node(
        'A lantern wants three things: a wick, oil, and a flame. The wick and matches sleep in my locked drawer. ' +
        'The oil flask sits on the workbench, under my cat. She guards it like a dragon. A fish might change her mind.',
        [
          { id: 'askToken', label: 'And your token?' },
          { id: 'close', label: 'Wick, oil, flame. Got it.' },
        ],
      );
    case 'askToken':
      return node(
        'Brass disc, wave stamped on it. I dropped it mending nets, somewhere in the boathouse. ' +
        'Bring it back and the shell key is yours. That is the whole bargain.',
        continueChoice(),
      );
    case 'returnToken': {
      takeItem(state, 'ferryToken');
      f.tokenReturned = true;
      f.shellKeyGiven = true;
      f.trust = 2;
      giveItem(state, 'shellKey');
      return node(
        'Ha! My token. Honest hands, Mara. Take the shell key: the barnacle chest at the sunken shrine holds the clapper. ' +
        'And take this advice free: the mirror pool there shows what the tide is hiding.',
        continueChoice(),
      );
    }
    case 'lieToken': {
      f.liedAboutToken = true;
      f.trust = 0;
      state.stats.lies += 1;
      return node(
        'Hm. Then the shiny thing in your pocket is a very round, very brass coincidence. ' +
        'Come back when your tongue catches up with your hands.',
        continueChoice(),
      );
    }
    case 'confess': {
      takeItem(state, 'ferryToken');
      f.tokenReturned = true;
      f.confessed = true;
      f.shellKeyGiven = true;
      f.trust = 1;
      giveItem(state, 'shellKey');
      return node(
        'There. That cost you something, and I respect the price. Token home, shell key yours. ' +
        'The clapper waits in the barnacle chest at the shrine. No more shortcuts, eh?',
        continueChoice(),
      );
    }
    default:
      return null;
  }
}
