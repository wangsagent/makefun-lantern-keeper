/* Inventory strip: the satchel at the bottom of the screen.
   One job: show what Mira carries, let her pick an item up to use. */

import { ITEMS } from './state.js';

/** Draw one item's icon onto a 48x48 canvas. */
export function drawItemIcon(canvas, itemId) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 48, 48);
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (itemId === 'key') {
    ctx.strokeStyle = '#e8c26a';
    ctx.beginPath(); ctx.arc(17, 24, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(26, 24); ctx.lineTo(40, 24); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(35, 24); ctx.lineTo(35, 30); ctx.moveTo(40, 24); ctx.lineTo(40, 30); ctx.stroke();
  } else if (itemId === 'oil') {
    ctx.fillStyle = '#9ab4c0';
    ctx.beginPath();
    ctx.moveTo(12, 40); ctx.lineTo(34, 40); ctx.lineTo(31, 14); ctx.lineTo(15, 14);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5a6a72';
    ctx.beginPath(); ctx.moveTo(31, 18); ctx.lineTo(40, 8); ctx.stroke();
    ctx.beginPath(); ctx.arc(20, 11, 5, 0, Math.PI * 2); ctx.stroke();
  } else if (itemId === 'matches') {
    ctx.fillStyle = '#a83226';
    ctx.fillRect(10, 14, 28, 20);
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(10, 14, 28, 6);
    ctx.strokeStyle = '#e8c26a';
    ctx.beginPath(); ctx.moveTo(16, 40); ctx.lineTo(22, 30); ctx.moveTo(24, 40); ctx.lineTo(30, 30); ctx.stroke();
  } else if (itemId === 'logbook') {
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(10, 12, 28, 24);
    ctx.strokeStyle = '#7a6a4a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(14, 19); ctx.lineTo(34, 19);
    ctx.moveTo(14, 25); ctx.lineTo(34, 25);
    ctx.moveTo(14, 31); ctx.lineTo(28, 31);
    ctx.stroke();
    ctx.strokeStyle = '#5a3a1c';
    ctx.beginPath(); ctx.moveTo(24, 12); ctx.lineTo(24, 36); ctx.stroke();
  }
}

/** Rebuild the satchel's slots from the state. */
export function renderInventory(state, slotsEl, onSelect) {
  slotsEl.innerHTML = '';
  const totalSlots = 6;
  for (let i = 0; i < totalSlots; i++) {
    const itemId = state.inventory[i];
    const slot = document.createElement('div');
    slot.className = 'slot' + (itemId ? ' filled' : '') + (itemId && state.selectedItem === itemId ? ' selected' : '');
    if (itemId) {
      const icon = document.createElement('canvas');
      icon.width = 48;
      icon.height = 48;
      drawItemIcon(icon, itemId);
      slot.appendChild(icon);
      const name = document.createElement('span');
      name.className = 'slot-name';
      name.textContent = ITEMS[itemId].name;
      slot.appendChild(name);
      slot.title = `${ITEMS[itemId].name} — ${ITEMS[itemId].blurb}`;
      slot.setAttribute('aria-label', `${ITEMS[itemId].name}. Click to select it for use.`);
      slot.tabIndex = 0;
      slot.addEventListener('click', (ev) => {
        ev.stopPropagation();
        onSelect(itemId);
      });
    }
    slotsEl.appendChild(slot);
  }
}
