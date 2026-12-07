/* Hotspots: the clickable places in the cottage, and what they do.
   One job: know where things are, what they are called, and how the
   story answers when Mira walks over and uses them. */

import { takeItem, useUpItem } from './state.js';
import { tobinLines, LOOK_LINES, USE_LINES } from './dialogue.js';

/** Every clickable place: where it is, where Mira stands to use it. */
export const HOTSPOTS = [
  { id: 'key', label: 'Brass Key', x: 526, y: 458, r: 42, floorX: 500, visible: (s) => !s.hasKey },
  { id: 'oil', label: 'Oil Can', x: 580, y: 528, r: 38, floorX: 560, visible: (s) => !s.hasOil },
  { id: 'matches', label: 'Matches', x: 1118, y: 250, r: 34, floorX: 1060, visible: (s) => !s.hasMatches },
  { id: 'logbook', label: 'Logbook', x: 430, y: 452, r: 62, floorX: 430, visible: () => true },
  { id: 'tobin', label: 'Old Tobin', x: 640, y: 470, r: 74, floorX: 540, visible: () => true },
  { id: 'door', label: 'Lamp-Room Door', x: 830, y: 400, r: 96, floorX: 830, visible: () => true },
  { id: 'lamp', label: 'Great Lamp', x: 1000, y: 330, r: 96, floorX: 1000, visible: () => true },
  { id: 'window', label: 'Round Window', x: 200, y: 210, r: 118, floorX: 220, visible: () => true },
  { id: 'fireplace', label: 'Fireplace', x: 1180, y: 380, r: 82, floorX: 1060, visible: () => true },
];

/** The hotspot under a canvas point, topmost first (small ones win). */
export function hotspotAt(state, x, y) {
  const live = HOTSPOTS.filter((h) => h.visible(state));
  live.sort((a, b) => a.r - b.r);
  for (const h of live) {
    const dx = x - h.x;
    const dy = y - h.y;
    if (dx * dx + dy * dy <= h.r * h.r) return h;
  }
  return null;
}

/** What the cursor should say about a hotspot right now. */
export function labelFor(state, hotspot) {
  const item = state.selectedItem;
  if (item === 'key' && hotspot.id === 'door' && !state.doorUnlocked) return 'Unlock the door with the brass key';
  if (item === 'oil' && hotspot.id === 'lamp' && !state.lampOiled) return 'Pour oil into the great lamp';
  if (item === 'matches' && hotspot.id === 'lamp' && state.lampOiled && !state.lampLit) return 'Strike a match and light the lamp';
  if (item) return `Use ${itemName(item)} on the ${hotspot.label.toLowerCase()}`;
  switch (hotspot.id) {
    case 'key': return 'Take the brass key';
    case 'oil': return 'Take the oil can';
    case 'matches': return 'Take the matches';
    case 'logbook': return 'Read the logbook';
    case 'tobin': return 'Talk to Old Tobin';
    case 'door': return state.doorUnlocked ? 'Look at the lamp-room door' : 'Try the lamp-room door';
    case 'lamp': return 'Look at the great lamp';
    case 'window': return 'Look out at the sea';
    case 'fireplace': return 'Warm up by the fire';
    default: return hotspot.label;
  }
}

function itemName(itemId) {
  return { key: 'Brass Key', oil: 'Oil Can', matches: 'Matches', logbook: 'Logbook' }[itemId] || itemId;
}

/**
 * Start using a hotspot: Mira walks to it first; the effect runs when she
 * arrives. Returns the arrival callback, or null when nothing happens.
 */
export function beginHotspotAction(state, hotspot, api) {
  state.miraTargetX = hotspot.floorX;
  state.miraFacing = hotspot.floorX >= state.miraX ? 1 : -1;
  state.miraWalking = true;
  return () => performHotspotAction(state, hotspot, api);
}

/** The effect itself, run when Mira reaches the hotspot. */
function performHotspotAction(state, hotspot, api) {
  const { dialogue, toast, sounds } = api;
  const item = state.selectedItem;

  // Using a carried item on something.
  if (item) {
    if (item === 'key' && hotspot.id === 'door' && !state.doorUnlocked) {
      state.doorUnlocked = true;
      sounds.unlock();
      toast(USE_LINES.keyOnDoor);
      return;
    }
    if (item === 'oil' && hotspot.id === 'lamp' && !state.lampOiled) {
      state.lampOiled = true;
      useUpItem(state, 'oil');
      sounds.pour();
      toast(USE_LINES.oilOnLamp);
      api.refreshInventory();
      return;
    }
    if (item === 'matches' && hotspot.id === 'lamp' && state.lampOiled && !state.lampLit) {
      state.lampLit = true;
      useUpItem(state, 'matches');
      sounds.ignite();
      dialogue.show(
        [{ speaker: 'Mira', text: USE_LINES.matchesOnLamp }],
        () => api.winGame(),
      );
      api.refreshInventory();
      return;
    }
    if (item === 'matches' && hotspot.id === 'lamp' && !state.lampOiled) {
      toast(USE_LINES.needOilFirst);
      return;
    }
    if (item === 'key' && hotspot.id === 'door' && state.doorUnlocked) {
      dialogue.show([{ speaker: 'Mira', text: LOOK_LINES.door(state) }]);
      return;
    }
    toast(USE_LINES.wrongItem);
    return;
  }

  // Plain clicks: take, talk, read, look, or try the door and lamp.
  switch (hotspot.id) {
    case 'key':
      takeItem(state, 'key');
      sounds.pickup();
      toast('Brass Key added to your satchel.');
      api.refreshInventory();
      break;
    case 'oil':
      takeItem(state, 'oil');
      sounds.pickup();
      toast('Oil Can added to your satchel.');
      api.refreshInventory();
      break;
    case 'matches':
      takeItem(state, 'matches');
      sounds.pickup();
      toast('Matches added to your satchel.');
      api.refreshInventory();
      break;
    case 'logbook':
      takeItem(state, 'logbook');
      dialogue.show([
        { speaker: 'Mira', text: "The logbook's last entry, in grandfather's hand: 'The light is a promise. Keep it.'" },
      ]);
      api.refreshInventory();
      break;
    case 'tobin': {
      const firstTalk = !state.talkedToTobin;
      state.talkedToTobin = true;
      dialogue.show(tobinLines(state), () => {
        if (firstTalk) toast('Old Tobin remembers everything you do.');
      });
      break;
    }
    case 'door':
      if (state.doorUnlocked) {
        dialogue.show([{ speaker: 'Mira', text: LOOK_LINES.door(state) }]);
      } else if (state.hasKey) {
        state.doorUnlocked = true;
        sounds.unlock();
        toast(USE_LINES.keyOnDoor);
      } else {
        dialogue.show([{ speaker: 'Mira', text: 'Locked tight. The key must be somewhere in this room — Tobin said it was on the table.' }]);
      }
      break;
    case 'lamp':
      dialogue.show([{ speaker: 'Mira', text: LOOK_LINES.lamp(state) }]);
      break;
    case 'window':
      dialogue.show([{ speaker: 'Mira', text: LOOK_LINES.window() }]);
      break;
    case 'fireplace':
      dialogue.show([{ speaker: 'Mira', text: LOOK_LINES.fireplace() }]);
      break;
    default:
      break;
  }
}
