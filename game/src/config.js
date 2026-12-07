// Mara and the Sunken Bell: shared constants.
// One dusk palette drives every scene so the pier, the boathouse and the
// sunken shrine read as one place at one hour.

export const VIEW_W = 1280;
export const VIEW_H = 720;

// The tide covers the pier in seven minutes of play. Wrong guesses and
// bare-hand crab grabs push it forward; talking holds it still.
export const TIDE_SECONDS = 420;
export const WRONG_USE_TIDE = 6 / TIDE_SECONDS;
export const CRAB_TIDE = 5 / TIDE_SECONDS;
export const HINT_TIDE = 2 / TIDE_SECONDS;

export const WALK_SPEED = 300; // pixels per second
export const INTERACT_RANGE = 190;

export const PALETTE = {
  skyTop: '#1b1f4b',
  skyMid: '#3a3f7d',
  skyGlow: '#e8875a',
  seaDeep: '#123a52',
  seaMid: '#1d5a74',
  seaFoam: '#bfe8dd',
  deckWood: '#6b4632',
  deckDark: '#4a2e20',
  brass: '#e8b64c',
  brassDark: '#b97f2a',
  lanternGlow: '#ffd97a',
  coatYellow: '#f2c14e',
  scarfRed: '#d64541',
  ranuTeal: '#2e7d74',
  ink: '#14101f',
  panel: 'rgba(16, 12, 32, 0.92)',
  panelEdge: '#e8b64c',
  textWarm: '#fff3c8',
  textSoft: '#d8d2f0',
};

export const FONT = {
  title: '700 84px Georgia, "Times New Roman", serif',
  subtitle: '600 26px Georgia, "Times New Roman", serif',
  hud: '700 19px Verdana, Geneva, sans-serif',
  objective: '600 20px Verdana, Geneva, sans-serif',
  dialogue: '400 23px Georgia, "Times New Roman", serif',
  choice: '600 20px Verdana, Geneva, sans-serif',
  label: '700 18px Verdana, Geneva, sans-serif',
  small: '600 15px Verdana, Geneva, sans-serif',
};
