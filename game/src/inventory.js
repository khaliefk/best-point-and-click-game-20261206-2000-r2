// Inventory: what Mara can carry. Each object has a story job; the chain
// runs hook to key to drawer, cloth to fish to cat to oil, token to shell
// key to clapper. Nothing combines at random.

export const ITEMS = {
  boatHook: { name: 'Boat Hook', blurb: 'Long pole, brass hook. Reaches what hands cannot.' },
  sailcloth: { name: 'Sailcloth', blurb: 'Thick canvas. Kind to fingers, rude to crab claws.' },
  silverFish: { name: 'Silver Fish', blurb: 'Still shining. A certain cat would approve.' },
  brassKey: { name: 'Brass Key', blurb: 'Small, heavy, stamped with a wave.' },
  lampWick: { name: 'Lamp Wick', blurb: 'Dry cotton wick, trimmed and ready.' },
  matches: { name: 'Matches', blurb: 'A dry box of matches. Keep them that way.' },
  oilFlask: { name: 'Oil Flask', blurb: 'Lamp oil, full to the neck.' },
  ferryToken: { name: 'Ferry Token', blurb: 'Brass disc with a wave. Ranu is missing this.' },
  shellKey: { name: 'Shell Key', blurb: 'A key carved from a spiral shell. Opens the shrine chest.' },
  bellClapper: { name: 'Bell Clapper', blurb: 'Iron heart of the ferry bell. Heavy for its size.' },
};

export function itemName(itemId) {
  return ITEMS[itemId] ? ITEMS[itemId].name : itemId;
}

export function itemBlurb(itemId) {
  return ITEMS[itemId] ? ITEMS[itemId].blurb : '';
}

// Cursor sentence for a held item over a hotspot: "Use Boat Hook on
// High Shelf Box". With nothing held, the hotspot's own verb speaks.
export function cursorSentence(state, hotspot) {
  if (!hotspot) return state.held ? `Use ${itemName(state.held)}` : '';
  if (state.held) return `Use ${itemName(state.held)} on ${hotspot.name}`;
  return `${hotspot.verb} ${hotspot.name}`;
}
