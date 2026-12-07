/* Main: boots the game, runs the loop, wires mouse and keyboard.
   One job: turn clicks into walks and walks into story. */

import { freshState, currentObjective } from './state.js';
import { paintScene } from './scene.js';
import { DialoguePlayer } from './dialogue.js';
import { HOTSPOTS, hotspotAt, labelFor, beginHotspotAction } from './hotspots.js';
import { renderInventory } from './inventory.js';
import { SoundBank } from './audio.js';

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const stage = document.getElementById('stage');
const hoverLabel = document.getElementById('hover-label');
const cursorRing = document.getElementById('cursor-ring');
const dialogueBox = document.getElementById('dialogue');
const speakerEl = document.getElementById('speaker');
const dialogueTextEl = document.getElementById('dialogue-text');
const toastEl = document.getElementById('toast');
const slotsEl = document.getElementById('inventory-slots');
const objectiveEl = document.getElementById('objective-text');
const titleCard = document.getElementById('title-card');
const endingCard = document.getElementById('ending-card');
const beginButton = document.getElementById('begin-button');
const againButton = document.getElementById('again-button');

const state = freshState();
const sounds = new SoundBank();
const dialogue = new DialoguePlayer(dialogueBox, speakerEl, dialogueTextEl);

let pendingAction = null;
let toastTimer = null;
let mouse = { x: -100, y: -100, inside: false };
let lastTime = 0;

/** Show a one-line message near the top of the scene, then fade it. */
function toast(message, ms = 2600) {
  toastEl.textContent = message;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), ms);
}

/** Rebuild the satchel and the objective line after the state changes. */
function refreshInventory() {
  renderInventory(state, slotsEl, (itemId) => {
    state.selectedItem = state.selectedItem === itemId ? null : itemId;
    refreshInventory();
  });
  objectiveEl.textContent = currentObjective(state);
}

/** The lamp burns: beam sweeps, ending card appears. */
function winGame() {
  if (state.won) return;
  state.won = true;
  state.lampLit = true;
  sounds.win();
  objectiveEl.textContent = currentObjective(state);
  setTimeout(() => {
    endingCard.classList.remove('hidden');
  }, 1800);
}

const api = { dialogue, toast, sounds, refreshInventory, winGame };

/** Draw the pulsing golden glints that mark usable hotspots. */
function paintHotspotGlints(t) {
  for (const h of HOTSPOTS) {
    if (!h.visible(state)) continue;
    const pulse = 0.55 + Math.sin(t * 3 + h.x) * 0.35;
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(h.x, h.y, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 217, 138, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(h.x, h.y, 11 + Math.sin(t * 3 + h.x) * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

/** Move Mira toward her target; run the queued action on arrival. */
function updateMira(dt) {
  const dx = state.miraTargetX - state.miraX;
  if (Math.abs(dx) < 4) {
    state.miraX = state.miraTargetX;
    state.miraWalking = false;
    if (pendingAction) {
      const run = pendingAction;
      pendingAction = null;
      run();
    }
    return;
  }
  state.miraWalking = true;
  state.miraFacing = dx > 0 ? 1 : -1;
  state.miraX += Math.sign(dx) * Math.min(Math.abs(dx), 260 * dt);
}

/** One frame: walk, sweep the beam, paint everything. */
function frame(now) {
  const t = now / 1000;
  const dt = Math.min(0.05, (now - lastTime) / 1000 || 0.016);
  lastTime = now;
  if (state.started) updateMira(dt);
  if (state.lampLit) state.beamAngle = -0.9 + (Math.sin(t * 0.35) * 0.7);
  paintScene(ctx, state, t);
  if (state.started && !state.won) paintHotspotGlints(t);
  requestAnimationFrame(frame);
}

/** Canvas point from a mouse event (canvas is 1280x720, stage-scaled). */
function canvasPoint(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * 1280,
    y: ((ev.clientY - rect.top) / rect.height) * 720,
  };
}

canvas.addEventListener('mousemove', (ev) => {
  const p = canvasPoint(ev);
  mouse = { x: p.x, y: p.y, inside: true };
  hoverLabel.style.left = `${ev.clientX - stage.getBoundingClientRect().left}px`;
  hoverLabel.style.top = `${ev.clientY - stage.getBoundingClientRect().top}px`;
  cursorRing.style.left = `${ev.clientX - stage.getBoundingClientRect().left}px`;
  cursorRing.style.top = `${ev.clientY - stage.getBoundingClientRect().top}px`;
  if (!state.started || state.won) {
    hoverLabel.classList.add('hidden');
    cursorRing.classList.add('hidden');
    return;
  }
  const h = hotspotAt(state, p.x, p.y);
  if (h) {
    hoverLabel.textContent = labelFor(state, h);
    hoverLabel.classList.remove('hidden');
    cursorRing.classList.remove('hidden');
    canvas.style.cursor = 'pointer';
  } else {
    hoverLabel.classList.add('hidden');
    cursorRing.classList.add('hidden');
    canvas.style.cursor = state.selectedItem ? 'crosshair' : 'default';
  }
});

canvas.addEventListener('mouseleave', () => {
  mouse.inside = false;
  hoverLabel.classList.add('hidden');
  cursorRing.classList.add('hidden');
});

canvas.addEventListener('click', (ev) => {
  if (!state.started || state.won) return;
  if (dialogue.active) return;
  const p = canvasPoint(ev);
  const h = hotspotAt(state, p.x, p.y);
  if (!h) {
    state.selectedItem = null;
    refreshInventory();
    return;
  }
  pendingAction = beginHotspotAction(state, h, api);
});

/** Clicking the dialogue box advances it; clicking elsewhere does too. */
dialogueBox.addEventListener('click', (ev) => {
  ev.stopPropagation();
  dialogue.advance();
});

document.addEventListener('keydown', (ev) => {
  if (ev.key === ' ' || ev.key === 'Enter') {
    if (dialogue.active) {
      ev.preventDefault();
      dialogue.advance();
    }
  }
  if (ev.key === 'Escape') {
    state.selectedItem = null;
    refreshInventory();
  }
  // Number keys 1-6 select a satchel slot.
  const slotIndex = ['1', '2', '3', '4', '5', '6'].indexOf(ev.key);
  if (slotIndex >= 0 && state.inventory[slotIndex]) {
    const itemId = state.inventory[slotIndex];
    state.selectedItem = state.selectedItem === itemId ? null : itemId;
    refreshInventory();
  }
});

beginButton.addEventListener('click', () => {
  state.started = true;
  sounds.ensure();
  titleCard.classList.add('hidden');
  refreshInventory();
  dialogue.show([
    { speaker: 'Mira', text: 'Evening on the Greyreach. One more night, one more lamp — and the storm is already at the door.' },
  ]);
});

againButton.addEventListener('click', () => {
  const fresh = freshState();
  Object.assign(state, fresh, { started: true });
  endingCard.classList.add('hidden');
  pendingAction = null;
  refreshInventory();
});

/** Small handle for automated play-testing: click a canvas point. */
window.__lantern = {
  state,
  clickAt(x, y) {
    const rect = canvas.getBoundingClientRect();
    const opts = {
      bubbles: true,
      clientX: rect.left + (x / 1280) * rect.width,
      clientY: rect.top + (y / 720) * rect.height,
    };
    canvas.dispatchEvent(new MouseEvent('mousemove', opts));
    canvas.dispatchEvent(new MouseEvent('click', opts));
  },
};

refreshInventory();
requestAnimationFrame(frame);
