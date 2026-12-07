/* Painted scene: every brush stroke of the cottage, drawn on canvas.
   One job: draw the room, the lighthouse through the window, Mira, and
   the lamp's light — nothing here knows about clicks or story. */

const W = 1280;
const H = 720;
const FLOOR_Y = 560;

/** Soft vertical gradient helper. */
function vgrad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

/** Draw the dusk sky, sea and lighthouse seen through the round window. */
function paintWindowView(ctx, lit) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(200, 210, 118, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = vgrad(ctx, 0, 90, 0, 330, [
    [0, '#2c3a5e'], [0.55, '#7a5a6e'], [1, '#c97e4e'],
  ]);
  ctx.fillRect(80, 90, 240, 240);
  // Early stars pricking through the dusk.
  ctx.fillStyle = 'rgba(255, 255, 240, 0.85)';
  for (const [sx, sy, sr] of [[120, 120, 1.6], [160, 104, 1.2], [210, 132, 1.8], [270, 108, 1.3], [300, 150, 1.5], [140, 168, 1.1]]) {
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  // Low sun sinking into the sea.
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.arc(255, 268, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 179, 71, 0.35)';
  ctx.beginPath();
  ctx.arc(255, 268, 44, 0, Math.PI * 2);
  ctx.fill();
  // Sea.
  ctx.fillStyle = '#2e4a63';
  ctx.fillRect(80, 268, 240, 62);
  ctx.strokeStyle = 'rgba(255, 200, 120, 0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(95 + i * 18, 282 + i * 10);
    ctx.lineTo(185 + i * 22, 282 + i * 10);
    ctx.stroke();
  }
  // The lighthouse on its rock, with its own small lamp.
  ctx.fillStyle = '#1c2438';
  ctx.beginPath();
  ctx.moveTo(120, 268); ctx.lineTo(150, 268); ctx.lineTo(160, 226); ctx.lineTo(140, 226);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(138, 196, 24, 32);
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(134, 190, 32, 8);
  ctx.fillStyle = lit ? '#ffe9a8' : '#8a7a5a';
  ctx.fillRect(140, 196, 20, 12);
  if (lit) {
    ctx.fillStyle = 'rgba(255, 233, 168, 0.25)';
    ctx.beginPath();
    ctx.moveTo(160, 202); ctx.lineTo(320, 170); ctx.lineTo(320, 236); ctx.lineTo(160, 206);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

/** The great lamp: brass housing on its pedestal, dark until lit. */
function paintGreatLamp(ctx, state, t) {
  const x = 1000;
  const y = 300;
  // Pedestal and pipe.
  ctx.fillStyle = '#4a3420';
  ctx.fillRect(x - 34, y + 78, 68, 130);
  ctx.fillStyle = '#6b4a2a';
  ctx.fillRect(x - 44, y + 66, 88, 16);
  ctx.fillStyle = '#5a3d22';
  ctx.fillRect(x - 6, y + 30, 12, 40);
  // Brass housing.
  ctx.fillStyle = vgrad(ctx, x - 52, y - 40, x + 52, y + 70, [
    [0, '#e8c26a'], [0.5, '#a87c2e'], [1, '#6e4d16'],
  ]);
  ctx.beginPath();
  ctx.moveTo(x - 52, y + 66); ctx.lineTo(x - 44, y - 28);
  ctx.lineTo(x + 44, y - 28); ctx.lineTo(x + 52, y + 66);
  ctx.closePath(); ctx.fill();
  // Glass panes.
  ctx.fillStyle = state.lampLit ? '#fff3c4' : '#3d3428';
  ctx.fillRect(x - 34, y - 18, 68, 72);
  ctx.strokeStyle = '#5a3d16';
  ctx.lineWidth = 4;
  ctx.strokeRect(x - 34, y - 18, 68, 72);
  ctx.beginPath();
  ctx.moveTo(x, y - 18); ctx.lineTo(x, y + 54);
  ctx.moveTo(x - 34, y + 18); ctx.lineTo(x + 34, y + 18);
  ctx.stroke();
  // Cap and chimney.
  ctx.fillStyle = '#7a5a22';
  ctx.beginPath();
  ctx.moveTo(x - 50, y - 28); ctx.lineTo(x, y - 62); ctx.lineTo(x + 50, y - 28);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4a3420';
  ctx.fillRect(x - 8, y - 78, 16, 18);
  if (state.lampLit) {
    // Flame and warm glow.
    const flicker = 1 + Math.sin(t * 9) * 0.06 + Math.sin(t * 23) * 0.04;
    const glow = ctx.createRadialGradient(x, y + 14, 8, x, y + 14, 190 * flicker);
    glow.addColorStop(0, 'rgba(255, 220, 120, 0.55)');
    glow.addColorStop(1, 'rgba(255, 200, 90, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y + 14, 190 * flicker, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffdf7a';
    ctx.beginPath();
    ctx.ellipse(x, y + 18, 10 * flicker, 22 * flicker, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff6cf';
    ctx.beginPath();
    ctx.ellipse(x, y + 24, 5, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Mira, the apprentice keeper: teal dress, amber bun, readable silhouette. */
function paintMira(ctx, state, t) {
  const x = state.miraX;
  const bob = state.miraWalking ? Math.sin(t * 12) * 3 : Math.sin(t * 2) * 1.2;
  const dir = state.miraFacing;
  ctx.save();
  ctx.translate(x, FLOOR_Y + bob);
  ctx.scale(dir, 1);
  // Shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2 - bob, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Dress: teal, flared to the floor.
  ctx.fillStyle = '#2e6f6a';
  ctx.beginPath();
  ctx.moveTo(-8, -118); ctx.lineTo(8, -118);
  ctx.lineTo(30, 0); ctx.lineTo(-30, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3d8a84';
  ctx.beginPath();
  ctx.moveTo(-8, -118); ctx.lineTo(8, -118);
  ctx.lineTo(14, -78); ctx.lineTo(-14, -78);
  ctx.closePath(); ctx.fill();
  // Apron sash.
  ctx.fillStyle = '#e8d9a8';
  ctx.fillRect(-14, -86, 28, 6);
  // Arms.
  ctx.strokeStyle = '#2e6f6a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -108); ctx.lineTo(-20, -76);
  ctx.moveTo(6, -108); ctx.lineTo(20, -76);
  ctx.stroke();
  // Head and amber bun.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(0, -136, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c97e2e';
  ctx.beginPath();
  ctx.arc(0, -142, 15, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(2, -156, 8, 0, Math.PI * 2);
  ctx.fill();
  // A small lantern she carries at her side.
  ctx.strokeStyle = '#3a2a16';
  ctx.lineWidth = 3;
  ctx.strokeRect(14, -66, 12, 16);
  ctx.fillStyle = state.lampLit ? '#ffe9a8' : '#8a7a5a';
  ctx.fillRect(16, -63, 8, 10);
  ctx.restore();
}

/** Old Tobin by the fire: broad shoulders, grey beard, flat cap. */
function paintTobin(ctx, state, t) {
  const x = 640;
  const y = FLOOR_Y;
  const sway = Math.sin(t * 1.4) * 1.5;
  ctx.save();
  ctx.translate(x + sway, y);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 40, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Greatcoat.
  ctx.fillStyle = '#5a4632';
  ctx.beginPath();
  ctx.moveTo(-14, -128); ctx.lineTo(14, -128);
  ctx.lineTo(26, -6); ctx.lineTo(-26, -6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6e5844';
  ctx.fillRect(-14, -128, 28, 10);
  // Arms folded.
  ctx.strokeStyle = '#4a3826';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-12, -112); ctx.lineTo(10, -92);
  ctx.moveTo(12, -112); ctx.lineTo(-10, -92);
  ctx.stroke();
  // Head, beard, cap.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -146, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8d2c4';
  ctx.beginPath();
  ctx.moveTo(-14, -140); ctx.quadraticCurveTo(0, -108, 14, -140);
  ctx.quadraticCurveTo(0, -132, -14, -140);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3a2c1c';
  ctx.beginPath();
  ctx.arc(0, -156, 16, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-18, -158, 36, 5);
  // Pipe smoke curl.
  ctx.strokeStyle = 'rgba(220, 220, 220, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(16, -132);
  ctx.quadraticCurveTo(26, -150, 20, -168);
  ctx.quadraticCurveTo(16, -180, 24, -192);
  ctx.stroke();
  ctx.restore();
}

/** Fireplace with a living fire on the right wall. */
function paintFireplace(ctx, t) {
  const x = 1180;
  const y = 430;
  ctx.fillStyle = '#6e6258';
  ctx.fillRect(x - 70, y - 150, 140, 150);
  ctx.fillStyle = '#8a7a6a';
  ctx.fillRect(x - 78, y - 158, 156, 16);
  ctx.fillStyle = '#2a1c12';
  ctx.fillRect(x - 46, y - 96, 92, 96);
  // Logs and flame.
  ctx.fillStyle = '#4a2c14';
  ctx.fillRect(x - 30, y - 22, 60, 10);
  ctx.fillRect(x - 26, y - 32, 52, 10);
  const flicker = 1 + Math.sin(t * 11) * 0.12 + Math.sin(t * 27) * 0.06;
  const glow = ctx.createRadialGradient(x, y - 40, 6, x, y - 40, 120 * flicker);
  glow.addColorStop(0, 'rgba(255, 170, 60, 0.5)');
  glow.addColorStop(1, 'rgba(255, 140, 40, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y - 40, 120 * flicker, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff9a2e';
  ctx.beginPath();
  ctx.moveTo(x - 22, y - 24);
  ctx.quadraticCurveTo(x - 26, y - 70 * flicker, x, y - 78 * flicker);
  ctx.quadraticCurveTo(x + 26, y - 70 * flicker, x + 22, y - 24);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 24);
  ctx.quadraticCurveTo(x - 14, y - 52 * flicker, x, y - 56 * flicker);
  ctx.quadraticCurveTo(x + 14, y - 52 * flicker, x + 12, y - 24);
  ctx.closePath(); ctx.fill();
  // Mantel: matches box and a candle.
  ctx.fillStyle = '#a83226';
  ctx.fillRect(x - 62, y - 178, 34, 12);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(x - 62, y - 182, 34, 4);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(x + 34, y - 190, 8, 26);
  ctx.fillStyle = '#ffdf7a';
  ctx.beginPath();
  ctx.ellipse(x + 38, y - 196, 3, 6, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** The lamp-room door, arched, with a brass keyhole. */
function paintLampRoomDoor(ctx, state) {
  const x = 830;
  const y = 250;
  ctx.fillStyle = '#3a2412';
  ctx.beginPath();
  ctx.moveTo(x - 62, 560); ctx.lineTo(x - 62, y + 40);
  ctx.quadraticCurveTo(x - 62, y - 40, x, y - 40);
  ctx.quadraticCurveTo(x + 62, y - 40, x + 62, y + 40);
  ctx.lineTo(x + 62, 560);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7a5a30';
  ctx.lineWidth = 5;
  ctx.stroke();
  // Planks and iron bands.
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.lineWidth = 2;
  for (const dx of [-30, 0, 30]) {
    ctx.beginPath(); ctx.moveTo(x + dx, y - 20); ctx.lineTo(x + dx, 556); ctx.stroke();
  }
  ctx.strokeStyle = '#2a2a2a';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(x - 60, y + 120); ctx.lineTo(x + 60, y + 120); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 60, y + 300); ctx.lineTo(x + 60, y + 300); ctx.stroke();
  // Keyhole and handle.
  ctx.fillStyle = '#e8c26a';
  ctx.beginPath(); ctx.arc(x + 34, y + 210, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(x + 31, y + 210, 6, 12);
  ctx.beginPath(); ctx.arc(x - 34, y + 210, 10, 0, Math.PI * 2); ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 4; ctx.stroke();
  if (state.doorUnlocked) {
    ctx.fillStyle = 'rgba(255, 220, 140, 0.14)';
    ctx.beginPath();
    ctx.moveTo(x - 62, 560); ctx.lineTo(x - 62, y + 40);
    ctx.quadraticCurveTo(x - 62, y - 40, x, y - 40);
    ctx.quadraticCurveTo(x + 62, y - 40, x + 62, y + 40);
    ctx.lineTo(x + 62, 560);
    ctx.closePath(); ctx.fill();
  }
}

/** The table with the brass key and the logbook. */
function paintTable(ctx, state) {
  const x = 430;
  const y = 470;
  ctx.fillStyle = '#5a3a1c';
  ctx.fillRect(x - 130, y, 260, 14);
  ctx.fillStyle = '#4a2e16';
  ctx.fillRect(x - 118, y + 14, 12, 76);
  ctx.fillRect(x + 106, y + 14, 12, 76);
  // Logbook, open.
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.moveTo(x - 84, y - 26); ctx.lineTo(x - 14, y - 26); ctx.lineTo(x - 14, y - 2); ctx.lineTo(x - 84, y - 2);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 14, y - 26); ctx.lineTo(x + 56, y - 26); ctx.lineTo(x + 56, y - 2); ctx.lineTo(x - 14, y - 2);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7a6a4a';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(x - 78, y - 20 + i * 7); ctx.lineTo(x - 20, y - 20 + i * 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 8, y - 20 + i * 7); ctx.lineTo(x + 50, y - 20 + i * 7); ctx.stroke();
  }
  // Brass key on the table, unless already taken.
  if (!state.hasKey) {
    ctx.save();
    ctx.translate(x + 96, y - 10);
    ctx.rotate(-0.25);
    ctx.strokeStyle = '#e8c26a';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-14, 0, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(16, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(10, 7); ctx.moveTo(16, 0); ctx.lineTo(16, 7); ctx.stroke();
    ctx.restore();
  }
  // Oil can by the table leg, unless already taken.
  if (!state.hasOil) {
    ctx.save();
    ctx.translate(x + 150, y + 62);
    ctx.fillStyle = '#7a8a92';
    ctx.beginPath();
    ctx.moveTo(-16, 0); ctx.lineTo(16, 0); ctx.lineTo(12, -34); ctx.lineTo(-12, -34);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5a6a72';
    ctx.fillRect(-16, -6, 32, 6);
    ctx.strokeStyle = '#5a6a72';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(12, -30); ctx.lineTo(26, -44); ctx.stroke();
    ctx.beginPath(); ctx.arc(-4, -36, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
}

/** The sweeping beam once the lamp burns, seen through the window. */
function paintBeam(ctx, state) {
  if (!state.lampLit) return;
  const originX = 200;
  const originY = 202;
  const angle = state.beamAngle;
  ctx.save();
  ctx.beginPath();
  ctx.arc(200, 210, 118, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = 'rgba(255, 240, 180, 0.35)';
  ctx.beginPath();
  ctx.moveTo(originX, originY);
  const dx = Math.cos(angle) * 260;
  const dy = Math.sin(angle) * 260;
  const px = -dy * 0.22;
  const py = dx * 0.22;
  ctx.lineTo(originX + dx + px, originY + dy + py);
  ctx.lineTo(originX + dx - px, originY + dy - py);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

/** Full scene render: walls, floor, furniture, people, light. */
export function paintScene(ctx, state, t) {
  // Walls.
  ctx.fillStyle = vgrad(ctx, 0, 0, 0, H, [[0, '#4a3420'], [0.7, '#3a2817'], [1, '#2c1e10']]);
  ctx.fillRect(0, 0, W, H);
  // Wooden planks.
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.lineWidth = 2;
  for (let y = 40; y < 560; y += 56) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  // Wainscot rail.
  ctx.fillStyle = '#2a1a0c';
  ctx.fillRect(0, 470, W, 10);
  // Floor.
  ctx.fillStyle = vgrad(ctx, 0, 560, 0, 720, [[0, '#6b4a26'], [1, '#4a3016']]);
  ctx.fillRect(0, 560, W, 160);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
  for (let x = 60; x < W; x += 130) {
    ctx.beginPath(); ctx.moveTo(x, 560); ctx.lineTo(x - 40, 720); ctx.stroke();
  }
  // Rug under the table.
  ctx.fillStyle = '#7a2e2e';
  ctx.beginPath();
  ctx.ellipse(430, 600, 190, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9a94f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(430, 600, 168, 26, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Round window (frame, view, beam) on the left wall.
  ctx.fillStyle = '#2a1a0c';
  ctx.beginPath(); ctx.arc(200, 210, 130, 0, Math.PI * 2); ctx.fill();
  paintWindowView(ctx, state.lampLit);
  paintBeam(ctx, state);
  ctx.strokeStyle = '#7a5a30';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(200, 210, 122, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(200, 88); ctx.lineTo(200, 332);
  ctx.moveTo(78, 210); ctx.lineTo(322, 210);
  ctx.stroke();

  // Hanging lantern over the table.
  ctx.strokeStyle = '#2a1a0c';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(430, 0); ctx.lineTo(430, 96); ctx.stroke();
  ctx.fillStyle = '#3a2a16';
  ctx.fillRect(414, 96, 32, 40);
  ctx.fillStyle = '#ffdf7a';
  ctx.fillRect(418, 102, 24, 28);
  const lanternGlow = ctx.createRadialGradient(430, 116, 4, 430, 116, 90);
  lanternGlow.addColorStop(0, 'rgba(255, 220, 120, 0.28)');
  lanternGlow.addColorStop(1, 'rgba(255, 220, 120, 0)');
  ctx.fillStyle = lanternGlow;
  ctx.beginPath(); ctx.arc(430, 116, 90, 0, Math.PI * 2); ctx.fill();

  paintTable(ctx, state);
  paintLampRoomDoor(ctx, state);
  paintGreatLamp(ctx, state, t);
  paintFireplace(ctx, t);
  paintTobin(ctx, state, t);
  paintMira(ctx, state, t);

  // Warm evening vignette.
  const vig = ctx.createRadialGradient(640, 340, 260, 640, 360, 760);
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, 'rgba(10, 5, 2, 0.5)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  // Lit lamp washes the room gold.
  if (state.lampLit) {
    const wash = ctx.createRadialGradient(1000, 330, 20, 1000, 330, 520);
    wash.addColorStop(0, 'rgba(255, 220, 120, 0.16)');
    wash.addColorStop(1, 'rgba(255, 220, 120, 0)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, W, H);
  }
}
