/* Game state: flags, inventory and the story's progress.
   One job: hold what has happened and what the player carries. */

export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', blurb: 'Heavy, warm, and cut for the lamp-room door.' },
  oil: { id: 'oil', name: 'Oil Can', blurb: 'Sloshes, half full, smelling of lamp oil.' },
  matches: { id: 'matches', name: 'Matches', blurb: 'A waxed box, three sticks left.' },
  logbook: { id: 'logbook', name: 'Logbook', blurb: "Grandfather's hand: 'The light is a promise. Keep it.'" },
};

export function freshState() {
  return {
    started: false,
    won: false,
    // Story flags, in the order the evening unfolds.
    talkedToTobin: false,
    hasKey: false,
    doorUnlocked: false,
    hasOil: false,
    lampOiled: false,
    hasMatches: false,
    lampLit: false,
    logbookRead: false,
    // Inventory: item ids in the order they were picked up.
    inventory: [],
    selectedItem: null,
    // Mira's position on the floor line (canvas x), and where she walks to.
    miraX: 300,
    miraTargetX: 300,
    miraFacing: 1,
    miraWalking: false,
    // Beam sweep angle once the lamp is lit (radians, animated).
    beamAngle: -0.5,
    // Dialogue queue currently showing, if any.
    dialogue: null,
  };
}

/** Add an item to the satchel (once only) and mirror the flag. */
export function takeItem(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
  if (itemId === 'key') state.hasKey = true;
  if (itemId === 'oil') state.hasOil = true;
  if (itemId === 'matches') state.hasMatches = true;
  if (itemId === 'logbook') state.logbookRead = true;
}

/** Remove an item from the satchel (used up by the puzzle). */
export function useUpItem(state, itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
  if (state.selectedItem === itemId) state.selectedItem = null;
}

/** Whether Mira already carries an item. */
export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

/** The current objective line, following the story's progress. */
export function currentObjective(state) {
  if (state.lampLit) return 'The light is lit. The ships are safe.';
  if (state.lampOiled) return 'Strike a match and light the great lamp.';
  if (state.doorUnlocked) return 'Carry oil up to the great lamp.';
  if (state.hasKey) return 'Unlock the lamp-room door with the brass key.';
  if (state.talkedToTobin) return 'Find the lamp-room key on the table.';
  return 'Talk to Old Tobin by the fire.';
}
