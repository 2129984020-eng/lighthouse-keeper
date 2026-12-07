// Everything the player sees, painted on one canvas: the keeper's cottage in a storm, the
// keeper himself, the hotspots with their golden glints, the dialogue bar and the inventory
// strip. The room is drawn at a fixed 1280x720 logical size and scaled to the window; the
// lamplight warms the whole palette as the lamp is lit.

import { FIELD, FONT_BODY, FONT_TITLE, FONT_UI, HOTSPOTS, ITEMS, LAYOUT, PALETTE } from './config.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_PAUSED = 2;

/** Mix two #rrggbb colours by t (0 = first, 1 = second). */
export function mixColor(first, second, t) {
  const a = Number.parseInt(first.slice(1), 16);
  const b = Number.parseInt(second.slice(1), 16);
  const r = Math.round(((a >> 16) & 255) + ((((b >> 16) & 255) - ((a >> 16) & 255)) * t));
  const g = Math.round(((a >> 8) & 255) + ((((b >> 8) & 255) - ((a >> 8) & 255)) * t));
  const bl = Math.round((a & 255) + (((b & 255) - (a & 255)) * t));
  return `rgb(${r},${g},${bl})`;
}

function roundRectPath(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function ellipsePath(ctx, x, y, radiusX, radiusY) {
  ctx.beginPath();
  ctx.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line !== '') lines.push(line);
  return lines;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    scale = Math.min(width / FIELD.width, height / FIELD.height);
    offsetX = (width - FIELD.width * scale) / 2;
    offsetY = (height - FIELD.height * scale) / 2;
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * offsetX, dpr * offsetY);
  }

  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return { x: (clientX - rect.left - offsetX) / scale, y: (clientY - rect.top - offsetY) / scale };
  }

  function palette(state) {
    const cold = PALETTE.cold;
    const warm = PALETTE.warm;
    const glow = state.glow;
    const pick = (key) => mixColor(cold[key], warm[key], glow);
    return {
      wallTop: pick('wallTop'), wallBottom: pick('wallBottom'), floor: pick('floor'),
      floorLine: pick('floorLine'), sky: pick('sky'), sea: pick('sea'), wood: pick('wood'),
      woodDark: pick('woodDark'), brass: pick('brass'), paper: pick('paper'),
      text: pick('text'), muted: pick('muted'),
    };
  }

  function drawRoom(state) {
    const pal = palette(state);
    const wall = ctx.createLinearGradient(0, 0, 0, 520);
    wall.addColorStop(0, pal.wallTop);
    wall.addColorStop(1, pal.wallBottom);
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, FIELD.width, 520);
    // Wainscot band and floorboards.
    ctx.fillStyle = pal.woodDark;
    ctx.fillRect(0, 468, FIELD.width, 52);
    ctx.fillStyle = pal.floor;
    ctx.fillRect(0, 520, FIELD.width, 68);
    ctx.strokeStyle = pal.floorLine;
    ctx.lineWidth = 2;
    for (let y = 536; y <= 584; y += 16) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(FIELD.width, y);
      ctx.stroke();
    }
    for (let x = 120; x < FIELD.width; x += 240) {
      ctx.beginPath();
      ctx.moveTo(x, 520);
      ctx.lineTo(x - 24, 588);
      ctx.stroke();
    }
    drawWindow(state, pal);
    drawPortrait(state, pal);
    drawShelf(state, pal);
    drawRug(state, pal);
    drawChest(state, pal);
    drawKeeper(state, pal);
    drawDesk(state, pal);
    drawLampGlow(state, pal);
    if (state.flash > 0) {
      ctx.fillStyle = `rgba(210,225,255,${(state.flash * 0.16).toFixed(3)})`;
      ctx.fillRect(0, 0, FIELD.width, 588);
    }
  }

  function drawWindow(state, pal) {
    const x = 70;
    const y = 80;
    const width = 230;
    const height = 260;
    // Frame and arch.
    ctx.fillStyle = pal.woodDark;
    ctx.fillRect(x - 10, y - 10, width + 20, height + 20);
    ctx.fillStyle = pal.sky;
    ctx.fillRect(x, y, width, height);
    // Moon and sea.
    ctx.fillStyle = '#e8e4c8';
    ellipsePath(ctx, x + 168, y + 52, 22, 22);
    ctx.fill();
    ctx.fillStyle = pal.sea;
    ctx.fillRect(x, y + 190, width, 70);
    ctx.strokeStyle = 'rgba(200,215,235,0.35)';
    ctx.lineWidth = 2;
    for (let index = 0; index < 3; index += 1) {
      const waveY = y + 205 + index * 18;
      ctx.beginPath();
      ctx.moveTo(x + 12, waveY);
      ctx.quadraticCurveTo(x + 60, waveY - 6, x + 110, waveY);
      ctx.quadraticCurveTo(x + 160, waveY + 6, x + 218, waveY);
      ctx.stroke();
    }
    // A ship on the horizon: faint until the lamp is lit, then its light answers.
    ctx.fillStyle = state.lampLit ? '#0a0f16' : 'rgba(10,15,22,0.55)';
    ctx.beginPath();
    ctx.moveTo(x + 88, y + 188);
    ctx.lineTo(x + 88, y + 158);
    ctx.lineTo(x + 96, y + 158);
    ctx.lineTo(x + 96, y + 188);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 60, y + 188);
    ctx.lineTo(x + 128, y + 188);
    ctx.lineTo(x + 118, y + 200);
    ctx.lineTo(x + 70, y + 200);
    ctx.closePath();
    ctx.fill();
    if (state.lampLit) {
      ctx.fillStyle = '#ffd76a';
      ellipsePath(ctx, x + 92, y + 150, 4, 4);
      ctx.fill();
    }
    // Rain streaks, slid by elapsed time so the frame is fixed for a fixed elapsed.
    ctx.strokeStyle = 'rgba(190,205,230,0.5)';
    ctx.lineWidth = 1.5;
    for (const drop of state.rain) {
      const dx = x + drop.x * width;
      const dy = y + ((drop.y + state.elapsed * drop.speed * 0.12) % 1) * height;
      ctx.beginPath();
      ctx.moveTo(dx, dy);
      ctx.lineTo(dx - 3, dy + drop.length);
      ctx.stroke();
    }
    // Mullions.
    ctx.fillStyle = pal.woodDark;
    ctx.fillRect(x + width / 2 - 4, y, 8, height);
    ctx.fillRect(x, y + height / 2 - 4, width, 8);
    ctx.beginPath();
    ctx.arc(x + width / 2, y, width / 2, Math.PI, 0);
    ctx.fillStyle = pal.woodDark;
    ctx.fill();
  }

  function drawPortrait(state, pal) {
    const x = 1000;
    const y = 95;
    ctx.fillStyle = '#7a5c22';
    ctx.fillRect(x - 8, y - 8, 146, 201);
    ctx.fillStyle = '#1c2430';
    ctx.fillRect(x, y, 130, 185);
    // The stern captain: shoulders, head, cap, beard.
    ctx.fillStyle = '#2e3a4a';
    ctx.beginPath();
    ctx.moveTo(x + 18, y + 185);
    ctx.quadraticCurveTo(x + 65, y + 108, x + 112, y + 185);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c9976b';
    ellipsePath(ctx, x + 65, y + 78, 24, 28);
    ctx.fill();
    ctx.fillStyle = '#ddd6c8';
    ctx.beginPath();
    ctx.moveTo(x + 45, y + 88);
    ctx.quadraticCurveTo(x + 65, y + 128, x + 85, y + 88);
    ctx.quadraticCurveTo(x + 65, y + 100, x + 45, y + 88);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1c2430';
    ctx.fillRect(x + 38, y + 48, 54, 12);
    ctx.fillRect(x + 33, y + 58, 64, 6);
    ctx.fillStyle = '#e8e2d0';
    ellipsePath(ctx, x + 56, y + 74, 3, 3);
    ctx.fill();
    ellipsePath(ctx, x + 74, y + 74, 3, 3);
    ctx.fill();
    // The key glints behind the frame once the portrait has given it up.
    if (state.hasKey) {
      ctx.fillStyle = PALETTE.gold;
      ellipsePath(ctx, x + 118, y + 172, 5, 5);
      ctx.fill();
    }
  }

  function drawShelf(state, pal) {
    ctx.fillStyle = pal.wood;
    ctx.fillRect(850, 238, 170, 12);
    ctx.fillStyle = pal.woodDark;
    ctx.fillRect(858, 250, 10, 18);
    ctx.fillRect(1002, 250, 10, 18);
    // Books on the shelf.
    ctx.fillStyle = '#6d3a2e';
    ctx.fillRect(952, 196, 14, 42);
    ctx.fillStyle = '#2e4a3a';
    ctx.fillRect(968, 200, 14, 38);
    ctx.fillStyle = '#54401e';
    ctx.fillRect(984, 192, 14, 46);
    drawOilCan(920, 190, 1, pal);
  }

  /** The brass oil can, drawn at (cx, cy) as its centre, scaled by `size`. */
  function drawOilCan(cx, cy, size, pal) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(size, size);
    ctx.fillStyle = pal.brass;
    roundRectPath(ctx, -26, -22, 52, 44, 8);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,235,170,0.5)';
    ctx.fillRect(-20, -18, 8, 36);
    // Spout and handle.
    ctx.beginPath();
    ctx.moveTo(24, -12);
    ctx.lineTo(40, -26);
    ctx.lineTo(44, -20);
    ctx.lineTo(26, -2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = pal.brass;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-26, 0, 12, Math.PI / 2, Math.PI * 1.5);
    ctx.stroke();
    ctx.restore();
  }

  function drawRug(state, pal) {
    ctx.fillStyle = state.lampLit ? '#5a2e2e' : '#402222';
    ellipsePath(ctx, 640, 566, 270, 24);
    ctx.fill();
    ctx.strokeStyle = state.lampLit ? '#c9a86a' : '#8a6d4a';
    ctx.lineWidth = 2;
    ellipsePath(ctx, 640, 566, 220, 18);
    ctx.stroke();
    ellipsePath(ctx, 640, 566, 150, 12);
    ctx.stroke();
  }

  function drawChest(state, pal) {
    const x = 430;
    const y = 488;
    ctx.fillStyle = pal.wood;
    if (state.chestOpen) {
      // Lid thrown back, lamplight spilling out.
      ctx.save();
      ctx.translate(x + 100, y + 8);
      ctx.rotate(-0.9);
      ctx.fillRect(-102, -26, 204, 26);
      ctx.restore();
      ctx.fillStyle = 'rgba(255,205,110,0.35)';
      ellipsePath(ctx, x + 102, y + 10, 90, 26);
      ctx.fill();
      ctx.fillStyle = pal.wood;
    }
    roundRectPath(ctx, x, y, 205, 100, 10);
    ctx.fill();
    ctx.strokeStyle = pal.woodDark;
    ctx.lineWidth = 3;
    for (let index = 1; index < 4; index += 1) {
      ctx.beginPath();
      ctx.moveTo(x, y + index * 25);
      ctx.lineTo(x + 205, y + index * 25);
      ctx.stroke();
    }
    // Iron bands and padlock.
    ctx.fillStyle = '#3a3f46';
    ctx.fillRect(x + 30, y, 12, 100);
    ctx.fillRect(x + 163, y, 12, 100);
    if (!state.chestOpen) {
      ctx.fillStyle = PALETTE.gold;
      roundRectPath(ctx, x + 88, y + 34, 30, 26, 5);
      ctx.fill();
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(x + 103, y + 34, 10, Math.PI, 0);
      ctx.stroke();
    } else {
      // The logbook resting on the open chest.
      drawLogbook(x + 103, y - 8, 0.9);
    }
  }

  function drawLogbook(cx, cy, size) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(size, size);
    ctx.fillStyle = '#5a3a22';
    roundRectPath(ctx, -54, -30, 108, 60, 6);
    ctx.fill();
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(-48, -26, 96, 52);
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 1.5;
    for (let index = 0; index < 4; index += 1) {
      ctx.beginPath();
      ctx.moveTo(-42, -16 + index * 11);
      ctx.lineTo(42, -16 + index * 11);
      ctx.stroke();
    }
    ctx.fillStyle = PALETTE.gold;
    ctx.fillRect(-6, -30, 12, 60);
    ctx.restore();
  }

  function drawKeeper(state, pal) {
    const bob = Math.sin(state.elapsed * 1.2) * 2;
    const x = 350;
    const y = 205 + bob;
    // Coat.
    ctx.fillStyle = PALETTE.keeperCoat;
    ctx.beginPath();
    ctx.moveTo(x + 42, y + 60);
    ctx.lineTo(x + 122, y + 60);
    ctx.lineTo(x + 138, y + 330);
    ctx.lineTo(x + 26, y + 330);
    ctx.closePath();
    ctx.fill();
    // Belt and buttons.
    ctx.fillStyle = '#2c3542';
    ctx.fillRect(x + 30, y + 190, 104, 12);
    ctx.fillStyle = PALETTE.gold;
    ellipsePath(ctx, x + 82, y + 196, 6, 6);
    ctx.fill();
    // Arms: one resting, one toward the desk.
    ctx.strokeStyle = PALETTE.keeperCoat;
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 48, y + 80);
    ctx.lineTo(x + 30, y + 190);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 116, y + 80);
    ctx.lineTo(x + 150, y + 170);
    ctx.stroke();
    // Head, beard, cap.
    ctx.fillStyle = PALETTE.keeperSkin;
    ellipsePath(ctx, x + 82, y + 38, 30, 34);
    ctx.fill();
    ctx.fillStyle = PALETTE.keeperBeard;
    ctx.beginPath();
    ctx.moveTo(x + 54, y + 44);
    ctx.quadraticCurveTo(x + 82, y + 108, x + 110, y + 44);
    ctx.quadraticCurveTo(x + 82, y + 62, x + 54, y + 44);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.keeperHat;
    ctx.beginPath();
    ctx.arc(x + 82, y + 14, 32, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(x + 44, y + 12, 76, 8);
    // Eyes and a weathered smile.
    ctx.fillStyle = '#1c2430';
    ellipsePath(ctx, x + 70, y + 34, 3, 3);
    ctx.fill();
    ellipsePath(ctx, x + 94, y + 34, 3, 3);
    ctx.fill();
    ctx.strokeStyle = '#8a5a3a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 82, y + 56, 10, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  function drawDesk(state, pal) {
    const x = 700;
    const y = 440;
    // Desk top and body.
    ctx.fillStyle = pal.wood;
    ctx.fillRect(x, y, 480, 16);
    ctx.fillStyle = pal.woodDark;
    ctx.fillRect(x + 12, y + 16, 456, 104);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 30, y + 34, 180, 54);
    ctx.strokeRect(x + 270, y + 34, 180, 54);
    ctx.fillStyle = PALETTE.gold;
    ellipsePath(ctx, x + 120, y + 61, 5, 5);
    ctx.fill();
    ellipsePath(ctx, x + 360, y + 61, 5, 5);
    ctx.fill();
    // Papers and inkwell.
    ctx.fillStyle = pal.paper;
    ctx.save();
    ctx.translate(x + 90, y - 22);
    ctx.rotate(-0.06);
    ctx.fillRect(-42, -16, 84, 32);
    ctx.restore();
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 1.5;
    for (let index = 0; index < 3; index += 1) {
      ctx.beginPath();
      ctx.moveTo(x + 56, y - 30 + index * 9);
      ctx.lineTo(x + 118, y - 30 + index * 9);
      ctx.stroke();
    }
    ctx.fillStyle = '#1c2430';
    ellipsePath(ctx, x + 200, y - 10, 10, 12);
    ctx.fill();
    ctx.fillStyle = '#2e4a6d';
    ellipsePath(ctx, x + 200, y - 14, 7, 4);
    ctx.fill();
    // Matchbox on the desk.
    ctx.fillStyle = '#a33327';
    roundRectPath(ctx, 762, 408, 76, 44, 4);
    ctx.fill();
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(772, 418, 56, 24);
    ctx.fillStyle = '#a33327';
    ctx.font = 'bold 11px ' + FONT_UI;
    ctx.textAlign = 'center';
    ctx.fillText('MATCHES', 800, 434);
    // The brass lamp on the desk.
    drawLampOnDesk(state, pal);
  }

  function drawLampOnDesk(state, pal) {
    const cx = 926;
    const baseY = 440;
    // Base and stem.
    ctx.fillStyle = pal.brass;
    ellipsePath(ctx, cx, baseY - 6, 34, 8);
    ctx.fill();
    ctx.fillRect(cx - 6, baseY - 66, 12, 60);
    // Glass chimney.
    ctx.fillStyle = state.lampLit ? 'rgba(255,225,150,0.85)' : 'rgba(200,210,220,0.28)';
    ctx.beginPath();
    ctx.moveTo(cx - 16, baseY - 66);
    ctx.quadraticCurveTo(cx - 22, baseY - 100, cx - 12, baseY - 118);
    ctx.lineTo(cx + 12, baseY - 118);
    ctx.quadraticCurveTo(cx + 22, baseY - 100, cx + 16, baseY - 66);
    ctx.closePath();
    ctx.fill();
    // Flame, flickering with elapsed time.
    if (state.lampLit) {
      const flicker = 1 + Math.sin(state.elapsed * 9) * 0.08 + Math.sin(state.elapsed * 23) * 0.05;
      ctx.fillStyle = '#ffd76a';
      ctx.beginPath();
      ctx.ellipse(cx, baseY - 92, 9 * flicker, 16 * flicker, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.ellipse(cx, baseY - 88, 4.5 * flicker, 9 * flicker, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (state.lampFilled) {
      ctx.fillStyle = 'rgba(120,90,30,0.8)';
      ellipsePath(ctx, cx, baseY - 88, 8, 12);
      ctx.fill();
    }
  }

  function drawLampGlow(state, pal) {
    if (state.glow <= 0.13) return;
    const lamp = ctx.createRadialGradient(926, 348, 20, 926, 348, 560);
    lamp.addColorStop(0, `rgba(255,205,110,${(state.glow * 0.34).toFixed(3)})`);
    lamp.addColorStop(0.5, `rgba(255,190,100,${(state.glow * 0.16).toFixed(3)})`);
    lamp.addColorStop(1, 'rgba(255,190,100,0)');
    ctx.fillStyle = lamp;
    ctx.fillRect(0, 0, FIELD.width, 588);
    // Cool vignette while the lamp is dark.
    if (state.glow < 0.5) {
      const dark = ctx.createRadialGradient(640, 300, 220, 640, 300, 720);
      dark.addColorStop(0, 'rgba(8,10,18,0)');
      dark.addColorStop(1, `rgba(8,10,18,${((0.5 - state.glow) * 0.7).toFixed(3)})`);
      ctx.fillStyle = dark;
      ctx.fillRect(0, 0, FIELD.width, 588);
    }
  }

  function drawHotspotMarkers(state) {
    for (const spot of HOTSPOTS) {
      if (spot.needsOpenChest && !state.chestOpen) continue;
      const pulse = 1 + Math.sin(state.elapsed * 3 + spot.marker.x) * 0.12;
      const hovered = state.hoverId === spot.id || state.focusId === spot.id;
      const radius = hovered ? 16 : 11 * pulse;
      ctx.strokeStyle = hovered ? PALETTE.gold : 'rgba(232,183,60,0.85)';
      ctx.lineWidth = hovered ? 3 : 2;
      ctx.beginPath();
      ctx.arc(spot.marker.x, spot.marker.y, radius, 0, Math.PI * 2);
      ctx.stroke();
      // Four-point sparkle.
      ctx.fillStyle = hovered ? '#ffe9a8' : PALETTE.gold;
      ctx.beginPath();
      ctx.moveTo(spot.marker.x, spot.marker.y - 7);
      ctx.lineTo(spot.marker.x + 2, spot.marker.y - 2);
      ctx.lineTo(spot.marker.x + 7, spot.marker.y);
      ctx.lineTo(spot.marker.x + 2, spot.marker.y + 2);
      ctx.lineTo(spot.marker.x, spot.marker.y + 7);
      ctx.lineTo(spot.marker.x - 2, spot.marker.y + 2);
      ctx.lineTo(spot.marker.x - 7, spot.marker.y);
      ctx.lineTo(spot.marker.x - 2, spot.marker.y - 2);
      ctx.closePath();
      ctx.fill();
      if (hovered) {
        ctx.font = `600 15px ${FONT_UI}`;
        const labelWidth = ctx.measureText(spot.label).width + 20;
        const labelX = Math.min(Math.max(spot.marker.x - labelWidth / 2, 8), FIELD.width - labelWidth - 8);
        const labelY = spot.marker.y - radius - 34;
        ctx.fillStyle = 'rgba(20,16,10,0.92)';
        roundRectPath(ctx, labelX, labelY, labelWidth, 26, 6);
        ctx.fill();
        ctx.strokeStyle = PALETTE.gold;
        ctx.lineWidth = 1.5;
        roundRectPath(ctx, labelX, labelY, labelWidth, 26, 6);
        ctx.stroke();
        ctx.fillStyle = '#f4ead2';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(spot.label, labelX + labelWidth / 2, labelY + 14);
      }
    }
  }

  function drawDialogueBar(state) {
    const bar = LAYOUT.dialogue;
    ctx.fillStyle = PALETTE.dialogue;
    roundRectPath(ctx, bar.x, bar.y, bar.width, bar.height, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.dialogueEdge;
    ctx.lineWidth = 1.5;
    roundRectPath(ctx, bar.x, bar.y, bar.width, bar.height, 8);
    ctx.stroke();
    // Speaker's portrait dot.
    ctx.fillStyle = PALETTE.keeperSkin;
    ellipsePath(ctx, bar.x + 30, bar.y + 28, 15, 15);
    ctx.fill();
    ctx.fillStyle = PALETTE.keeperBeard;
    ctx.beginPath();
    ctx.moveTo(bar.x + 18, bar.y + 32);
    ctx.quadraticCurveTo(bar.x + 30, bar.y + 46, bar.x + 42, bar.y + 32);
    ctx.quadraticCurveTo(bar.x + 30, bar.y + 38, bar.x + 18, bar.y + 32);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.keeperHat;
    ctx.beginPath();
    ctx.arc(bar.x + 30, bar.y + 16, 15, Math.PI, 0);
    ctx.fill();
    // Speaker and line; a long line wraps to two smaller lines inside the bar.
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `600 13px ${FONT_UI}`;
    ctx.fillText(state.dialogue.speaker.toUpperCase(), bar.x + 56, bar.y + 20);
    ctx.fillStyle = '#f4ead2';
    ctx.font = `italic 17px ${FONT_BODY}`;
    const lines = wrapText(ctx, state.dialogue.text, bar.width - 76);
    if (lines.length > 1) {
      ctx.font = `italic 14px ${FONT_BODY}`;
      ctx.fillStyle = '#e8dfc8';
      ctx.fillText(lines[0], bar.x + 56, bar.y + 38);
      ctx.fillText(lines[1], bar.x + 56, bar.y + 52);
    } else {
      ctx.fillText(lines[0] ?? '', bar.x + 56, bar.y + 44);
    }
  }

  function drawItemIcon(itemId, x, y, size) {
    const half = size / 2;
    ctx.save();
    ctx.translate(x + half, y + half);
    const s = size / 48;
    ctx.scale(s, s);
    if (itemId === 'oil') {
      ctx.fillStyle = '#d8a83c';
      roundRectPath(ctx, -13, -11, 26, 22, 4);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,235,170,0.55)';
      ctx.fillRect(-10, -9, 4, 18);
      ctx.beginPath();
      ctx.moveTo(12, -6);
      ctx.lineTo(20, -13);
      ctx.lineTo(22, -10);
      ctx.lineTo(13, -1);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#d8a83c';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(-13, 0, 6, Math.PI / 2, Math.PI * 1.5);
      ctx.stroke();
    } else if (itemId === 'matches') {
      ctx.fillStyle = '#a33327';
      roundRectPath(ctx, -14, -8, 28, 18, 3);
      ctx.fill();
      ctx.fillStyle = '#e8dcc0';
      ctx.fillRect(-10, -3, 20, 8);
      ctx.strokeStyle = '#d8c9a8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-6, -8);
      ctx.lineTo(-9, -16);
      ctx.moveTo(4, -8);
      ctx.lineTo(7, -17);
      ctx.stroke();
      ctx.fillStyle = '#c9563c';
      ellipsePath(ctx, -9, -17, 2.5, 2.5);
      ctx.fill();
      ellipsePath(ctx, 7, -18, 2.5, 2.5);
      ctx.fill();
    } else if (itemId === 'key') {
      ctx.strokeStyle = '#d8a83c';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(-8, -4, 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.lineTo(18, -4);
      ctx.moveTo(12, -4);
      ctx.lineTo(12, 4);
      ctx.moveTo(18, -4);
      ctx.lineTo(18, 3);
      ctx.stroke();
    } else if (itemId === 'logbook') {
      drawLogbook(0, 0, 0.42);
    }
    ctx.restore();
  }

  function drawInventoryStrip(state, held) {
    const strip = LAYOUT.inventory;
    ctx.fillStyle = PALETTE.inventory;
    roundRectPath(ctx, strip.x, strip.y, strip.width, strip.height, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.dialogueEdge;
    ctx.lineWidth = 1.5;
    roundRectPath(ctx, strip.x, strip.y, strip.width, strip.height, 8);
    ctx.stroke();
    // Slots, one per item the keeper carries; empty slots stay faint.
    for (let index = 0; index < ITEMS.length; index += 1) {
      const slotX = strip.x + 20 + index * (LAYOUT.slotSize + LAYOUT.slotGap);
      const slotY = strip.y + 6;
      const itemId = held[index];
      ctx.fillStyle = PALETTE.slot;
      roundRectPath(ctx, slotX, slotY, LAYOUT.slotSize, LAYOUT.slotSize, 6);
      ctx.fill();
      if (itemId !== undefined) {
        drawItemIcon(itemId, slotX, slotY, LAYOUT.slotSize);
        if (state.selected === itemId) {
          ctx.strokeStyle = PALETTE.gold;
          ctx.lineWidth = 3;
          roundRectPath(ctx, slotX - 2, slotY - 2, LAYOUT.slotSize + 4, LAYOUT.slotSize + 4, 8);
          ctx.stroke();
        }
        if (state.hoverId !== null && state.hoverId.startsWith('item:') && state.hoverId.slice(5) === itemId) {
          ctx.strokeStyle = 'rgba(232,183,60,0.7)';
          ctx.lineWidth = 2;
          roundRectPath(ctx, slotX - 1, slotY - 1, LAYOUT.slotSize + 2, LAYOUT.slotSize + 2, 7);
          ctx.stroke();
        }
      } else {
        ctx.strokeStyle = 'rgba(120,100,70,0.5)';
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1.5;
        roundRectPath(ctx, slotX + 3, slotY + 3, LAYOUT.slotSize - 6, LAYOUT.slotSize - 6, 5);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    // Hint on the right.
    ctx.fillStyle = '#9a8a6a';
    ctx.font = `13px ${FONT_UI}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('Click a hotspot to use it  ·  Tab cycles  ·  1\u20134 picks an item  ·  Esc pauses', strip.x + strip.width - 20, strip.y + strip.height / 2);
  }

  function drawTitleScreen(state) {
    // Night sea, stars and the lighthouse beam.
    const sea = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    sea.addColorStop(0, '#0d1524');
    sea.addColorStop(0.55, '#101c2e');
    sea.addColorStop(1, '#0a101c');
    ctx.fillStyle = sea;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = 'rgba(232,228,200,0.8)';
    const starRandom = createStarRandom();
    for (let index = 0; index < 90; index += 1) {
      const sx = starRandom() * FIELD.width;
      const sy = starRandom() * 300;
      const sr = 0.6 + starRandom() * 1.4;
      ellipsePath(ctx, sx, sy, sr, sr);
      ctx.fill();
    }
    // Lighthouse on the rocks.
    ctx.fillStyle = '#1c2430';
    ctx.beginPath();
    ctx.moveTo(880, 560);
    ctx.lineTo(920, 240);
    ctx.lineTo(980, 240);
    ctx.lineTo(1020, 560);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8e2d0';
    ctx.fillRect(916, 300, 68, 40);
    ctx.fillRect(908, 380, 84, 40);
    ctx.fillStyle = '#ffd76a';
    ctx.fillRect(922, 200, 56, 40);
    // Rotating beam.
    const angle = state.elapsed * 0.4;
    const beamX = 950 + Math.cos(angle) * 420;
    const beamY = 220 + Math.sin(angle) * 120;
    const beam = ctx.createLinearGradient(950, 220, beamX, beamY);
    beam.addColorStop(0, 'rgba(255,215,106,0.5)');
    beam.addColorStop(1, 'rgba(255,215,106,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(950, 210);
    ctx.lineTo(beamX - 30, beamY - 60);
    ctx.lineTo(beamX + 30, beamY + 60);
    ctx.lineTo(950, 230);
    ctx.closePath();
    ctx.fill();
    // Waves.
    ctx.strokeStyle = 'rgba(160,180,210,0.4)';
    ctx.lineWidth = 2;
    for (let row = 0; row < 4; row += 1) {
      const waveY = 580 + row * 34;
      ctx.beginPath();
      for (let x = 0; x <= FIELD.width; x += 40) {
        const wave = Math.sin((x + state.elapsed * 30) / 90 + row * 2) * 6;
        if (x === 0) ctx.moveTo(x, waveY + wave);
        else ctx.lineTo(x, waveY + wave);
      }
      ctx.stroke();
    }
    // Title.
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f4ead2';
    ctx.font = `bold 64px ${FONT_TITLE}`;
    ctx.fillText('THE LIGHTHOUSE KEEPER', 560, 250);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `italic 24px ${FONT_BODY}`;
    ctx.fillText('a point and click game', 560, 292);
    ctx.fillStyle = '#c9c2ae';
    ctx.font = `17px ${FONT_UI}`;
    ctx.fillText('The storm is coming. The lamp is dark. Light it before the ships come in.', 560, 420);
    ctx.fillStyle = '#f4ead2';
    ctx.font = `600 19px ${FONT_UI}`;
    ctx.fillText('Click or press Space to begin', 560, 470);
    ctx.fillStyle = '#8b93a3';
    ctx.font = `14px ${FONT_UI}`;
    ctx.fillText('Mouse to explore  ·  Tab cycles hotspots  ·  1\u20134 picks an item', 560, 505);
  }

  function createStarRandom() {
    let a = 123456789;
    return function random() {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function drawPauseOverlay() {
    ctx.fillStyle = 'rgba(10,10,16,0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f4ead2';
    ctx.font = `bold 44px ${FONT_TITLE}`;
    ctx.fillText('Paused', FIELD.width / 2, 330);
    ctx.fillStyle = '#c9c2ae';
    ctx.font = `17px ${FONT_UI}`;
    ctx.fillText('Press Esc or click to keep the light', FIELD.width / 2, 372);
  }

  function drawEndingOverlay(state) {
    ctx.fillStyle = 'rgba(10,10,16,0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e8dcc0';
    roundRectPath(ctx, 340, 130, 600, 330, 10);
    ctx.fill();
    ctx.strokeStyle = '#7a5c22';
    ctx.lineWidth = 3;
    roundRectPath(ctx, 340, 130, 600, 330, 10);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#3a2b1e';
    ctx.font = `bold 38px ${FONT_TITLE}`;
    ctx.fillText('THE LIGHT IS LIT', 640, 200);
    ctx.fillStyle = '#5a4a30';
    ctx.font = `italic 19px ${FONT_BODY}`;
    const quote = wrapText(ctx, '\u201cIf the light fails, tell them I kept it burning as long as I could.\u201d', 500);
    let quoteY = 248;
    for (const line of quote) {
      ctx.fillText(line, 640, quoteY);
      quoteY += 26;
    }
    ctx.fillStyle = '#3a2b1e';
    ctx.font = `19px ${FONT_BODY}`;
    ctx.fillText('The ships are safe tonight.', 640, 360);
    ctx.fillStyle = '#8a7a5a';
    ctx.font = `15px ${FONT_UI}`;
    ctx.fillText('Click to play again', 640, 420);
  }

  function draw(state, screen) {
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#0a0d13';
    ctx.fillRect(-offsetX / scale, -offsetY / scale, FIELD.width + (offsetX * 2) / scale, FIELD.height + (offsetY * 2) / scale);
    if (screen === SCREEN_TITLE) {
      drawTitleScreen(state);
      return;
    }
    drawRoom(state);
    drawHotspotMarkers(state);
    drawDialogueBar(state);
    const held = [];
    if (state.hasOil) held.push('oil');
    if (state.hasMatches) held.push('matches');
    if (state.hasKey) held.push('key');
    if (state.hasLogbook) held.push('logbook');
    drawInventoryStrip(state, held);
    if (state.ending) drawEndingOverlay(state);
    if (screen === SCREEN_PAUSED) drawPauseOverlay();
  }

  window.addEventListener('resize', resize);
  resize();

  return { draw, resize, toLogical };
}
