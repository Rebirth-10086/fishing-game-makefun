// Rendering: one dusk lake, drawn fresh each frame. The sky darkens
// as the session runs down; the rod, line, gauge and fish all read
// the same tension number so the fight is legible at a glance.

import { DOCK_X, RARITY_COLOURS, RARITY_NAMES, SESSION_SECONDS, SPECIES, VIEW, WATER_Y } from './config.js';
import { drawDock, drawFish, drawFisherman, drawReeds, roundedRect } from './art.js';

// Cast/fish distance 0..100 maps onto the water from dock to horizon.
export function distToX(dist) {
  return 415 + dist * 7.55;
}

export function buttonsFor(state) {
  const buttons = [
    { id: 'sound', label: state.muted ? 'SOUND OFF' : 'SOUND ON', x: 1140, y: 14, w: 124, h: 38 },
    { id: 'journal', label: `JOURNAL ${state.journal.size}/10`, x: 986, y: 14, w: 144, h: 38 },
  ];
  if (state.journalOpen) {
    buttons.push({ id: 'close-journal', label: 'CLOSE  ✕', x: 540, y: 612, w: 200, h: 48, primary: true });
    return buttons;
  }
  if (state.mode === 'title') {
    buttons.push({ id: 'start', label: 'START FISHING  ▶', x: 118, y: 520, w: 320, h: 60, primary: true });
  }
  if (state.mode === 'caught' || state.mode === 'lost-fish') {
    buttons.push({ id: 'continue', label: state.timeLeft <= 0 ? 'SEE RESULTS  ▶' : 'CAST AGAIN  ▶', x: 490, y: 540, w: 300, h: 56, primary: true });
  }
  if (state.mode === 'results') {
    buttons.push({ id: 'again', label: 'FISH ANOTHER DUSK  ▶', x: 450, y: 556, w: 380, h: 58, primary: true });
  }
  return buttons;
}

function drawButton(ctx, button) {
  ctx.save();
  if (button.primary) {
    const grad = ctx.createLinearGradient(button.x, button.y, button.x, button.y + button.h);
    grad.addColorStop(0, '#ff9a5c');
    grad.addColorStop(1, '#e05236');
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = 'rgba(16,34,52,0.72)';
  }
  roundedRect(ctx, button.x, button.y, button.w, button.h, 12);
  ctx.fill();
  ctx.strokeStyle = button.primary ? 'rgba(255,255,255,0.9)' : 'rgba(170,220,230,0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 ${button.h > 50 ? 23 : 15}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(button.label, button.x + button.w / 2, button.y + button.h / 2 + 1);
  ctx.restore();
}

function mix(a, b, t) {
  return a.map((v, i) => Math.round(v + (b[i] - v) * t));
}
function rgb(c) {
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

function drawSky(ctx, state) {
  // dusk 0 = golden hour, 1 = nightfall
  const dusk = state.mode === 'title' ? 0.18 : 1 - state.timeLeft / SESSION_SECONDS;
  const top = mix([58, 92, 140], [16, 24, 58], dusk);
  const mid = mix([232, 130, 84], [96, 58, 96], dusk);
  const low = mix([252, 196, 110], [196, 96, 84], dusk);
  const grad = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  grad.addColorStop(0, rgb(top));
  grad.addColorStop(0.58, rgb(mid));
  grad.addColorStop(1, rgb(low));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, WATER_Y);
  // stars fade in
  if (dusk > 0.35) {
    ctx.fillStyle = `rgba(255,255,255,${(dusk - 0.35) * 1.1})`;
    for (let i = 0; i < 70; i++) {
      const sx = (i * 173) % VIEW.width;
      const sy = (i * 97) % 240;
      ctx.fillRect(sx, sy, i % 5 ? 2 : 3, i % 5 ? 2 : 3);
    }
  }
  // sun sinking toward the horizon
  const sunX = 905;
  const sunY = 300 + dusk * 128;
  const sunGrad = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 150);
  sunGrad.addColorStop(0, 'rgba(255,226,160,0.95)');
  sunGrad.addColorStop(0.32, 'rgba(255,180,100,0.55)');
  sunGrad.addColorStop(1, 'rgba(255,160,90,0)');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 150, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe9b0';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 42, 0, Math.PI * 2);
  ctx.fill();
  // clouds
  ctx.fillStyle = 'rgba(70,44,80,0.35)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 263 + state.animTime * (4 + i)) % 1420) - 80;
    const cy = 58 + (i % 3) * 52;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 92, 17, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 52, cy + 8, 66, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // birds heading home
  ctx.strokeStyle = 'rgba(30,30,50,0.75)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const bx = ((state.animTime * 26 + i * 130) % 1500) - 110;
    const by = 96 + i * 22 + Math.sin(state.animTime * 2 + i) * 6;
    const flap = Math.sin(state.animTime * 9 + i * 2) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 11, by + flap);
    ctx.quadraticCurveTo(bx - 4, by - 4, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 4, bx + 11, by + flap);
    ctx.stroke();
  }
  // mountain silhouettes
  ctx.fillStyle = mix([84, 70, 110], [34, 32, 66], dusk) && rgb(mix([84, 70, 110], [34, 32, 66], dusk));
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  const peaks = [[0, 356], [150, 300], [300, 352], [470, 282], [640, 348], [800, 308], [980, 356], [1130, 296], [1280, 350], [1280, WATER_Y]];
  for (const [px, py] of peaks) ctx.lineTo(px, py);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = rgb(mix([52, 52, 88], [22, 24, 50], dusk));
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  const hills = [[0, 402], [210, 368], [430, 404], [660, 372], [900, 406], [1120, 378], [1280, 404], [1280, WATER_Y]];
  for (const [px, py] of hills) ctx.lineTo(px, py);
  ctx.closePath();
  ctx.fill();
  return dusk;
}

function drawWater(ctx, state, dusk) {
  const grad = ctx.createLinearGradient(0, WATER_Y, 0, VIEW.height);
  grad.addColorStop(0, rgb(mix([44, 110, 138], [24, 48, 92], dusk)));
  grad.addColorStop(0.25, rgb(mix([30, 88, 120], [18, 40, 80], dusk)));
  grad.addColorStop(1, rgb(mix([14, 52, 84], [8, 24, 56], dusk)));
  ctx.fillStyle = grad;
  ctx.fillRect(0, WATER_Y, VIEW.width, VIEW.height - WATER_Y);
  // sun glitter path
  ctx.save();
  ctx.globalAlpha = 0.5 - dusk * 0.28;
  for (let i = 0; i < 46; i++) {
    const gy = WATER_Y + 8 + i * 6.2;
    const spread = 26 + i * 3.4;
    const gx = 905 + Math.sin(state.animTime * 2.2 + i * 1.7) * spread * 0.55;
    const gw = 16 + ((i * 37) % 44);
    ctx.fillStyle = i % 3 ? 'rgba(255,205,130,0.5)' : 'rgba(255,235,190,0.75)';
    roundedRect(ctx, gx - gw / 2, gy, gw, 3, 1.5);
    ctx.fill();
  }
  ctx.restore();
  // surface shimmer lines
  ctx.strokeStyle = 'rgba(200,240,250,0.28)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 22; i++) {
    const ly = WATER_Y + 14 + i * 12.5;
    const lx = ((i * 211 + state.animTime * (10 + (i % 4) * 5)) % 1360) - 40;
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(lx + 44 + (i % 5) * 16, ly);
    ctx.stroke();
  }
  // cast zones, readable from the dock
  if (['aim', 'casting', 'waiting', 'bite'].includes(state.mode)) {
    const zones = [[30, 'MID'], [55, 'FAR'], [82, 'DEEP ✦']];
    ctx.font = '800 14px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    for (const [dist, label] of zones) {
      const zx = distToX(dist);
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.setLineDash([7, 8]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(zx, WATER_Y + 6);
      ctx.lineTo(zx, WATER_Y + 120);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.fillText(label, zx, WATER_Y + 140);
    }
  }
  // ambient shadows
  for (const s of state.shadows) {
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.scale(s.dir, 1);
    drawFish(ctx, 0, 0, s.size, s.species, s.phase, 0.16);
    ctx.restore();
  }
  // rings
  for (const r of state.rings) {
    ctx.strokeStyle = `rgba(230,250,255,${Math.max(0, r.life) * 0.75})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(r.x, WATER_Y + 5, r.r * 1.7, r.r * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawBobberAndLine(ctx, state, rodTip) {
  const mode = state.mode;
  let target = null;
  if (mode === 'casting' || mode === 'waiting' || mode === 'bite') {
    target = { x: state.bobber.x, y: state.bobber.y };
    if (mode !== 'casting') {
      const dip = mode === 'bite' ? 13 + Math.sin(state.animTime * 26) * 4 : Math.sin(state.animTime * 2.6) * 2.6;
      target.y = WATER_Y + dip;
    }
  } else if (mode === 'fight' && state.fish) {
    if (state.fish.leapT >= 0) {
      const t = state.fish.leapT;
      target = {
        x: distToX(state.fish.distance) - 46 + t * 92 - 30 * state.fish.species.size,
        y: WATER_Y - Math.sin(t * Math.PI) * 128,
      };
    } else {
      target = { x: distToX(state.fish.distance), y: WATER_Y + 4 };
    }
  }
  if (!target) return;
  // the line: slack curve when tension is low, straight shiver in red
  const tension = mode === 'fight' && state.fish ? state.fish.tension : 12;
  const sag = Math.max(2, 68 - tension * 0.78);
  const shiver = tension > 82 ? Math.sin(state.animTime * 70) * 2.2 : 0;
  ctx.strokeStyle = tension > 82 ? 'rgba(255,220,200,0.95)' : 'rgba(240,248,255,0.8)';
  ctx.lineWidth = tension > 82 ? 2.2 : 1.6;
  ctx.beginPath();
  ctx.moveTo(rodTip.x, rodTip.y);
  ctx.quadraticCurveTo(
    (rodTip.x + target.x) / 2 + shiver,
    Math.max(rodTip.y, target.y) + sag,
    target.x,
    target.y,
  );
  ctx.stroke();
  if (mode === 'casting' || mode === 'waiting' || mode === 'bite') {
    // bobber
    ctx.fillStyle = '#e05236';
    ctx.beginPath();
    ctx.arc(target.x, target.y - 4, 8, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(target.x, target.y - 4, 8, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = '#22303e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(target.x, target.y - 12);
    ctx.lineTo(target.x, target.y - 22);
    ctx.stroke();
    ctx.fillStyle = '#ffc53d';
    ctx.beginPath();
    ctx.arc(target.x, target.y - 24, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }
  if (mode === 'bite') {
    const pulse = 1 + Math.sin(state.animTime * 18) * 0.16;
    ctx.save();
    ctx.translate(target.x, target.y - 74);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#ff5a4e';
    ctx.beginPath();
    ctx.arc(0, 0, 27, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.4;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 38px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', 0, 2);
    ctx.restore();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 21px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PRESS!', target.x, target.y - 118);
  }
}

function drawFightFish(ctx, state) {
  if (state.mode !== 'fight' || !state.fish) return;
  const fish = state.fish;
  const fx = distToX(fish.distance);
  const length = 92 * fish.species.size;
  if (fish.leapT >= 0) {
    const t = fish.leapT;
    const ly = WATER_Y - Math.sin(t * Math.PI) * 128;
    const lx = fx - 46 + t * 92;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(-0.85 + t * 1.7);
    ctx.scale(-1, 1);
    drawFish(ctx, 0, 0, length, fish.species, fish.wiggle, 1);
    ctx.restore();
  } else {
    const thrash = fish.phase === 'surge' ? Math.sin(state.animTime * 21) * 7 : Math.sin(state.animTime * 3.4) * 3;
    ctx.save();
    ctx.translate(fx, WATER_Y + 40 + thrash * 0.4);
    ctx.scale(-1, 1);
    ctx.rotate(Math.sin(fish.wiggle * 0.7) * 0.08);
    drawFish(ctx, 0, 0, length, fish.species, fish.wiggle, 0.82);
    ctx.restore();
    // surface boil above the fish
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 3; i++) {
      const r = 20 + i * 15 + Math.sin(state.animTime * 6 + i) * 4;
      ctx.beginPath();
      ctx.ellipse(fx, WATER_Y + 6, r * 1.6, r * 0.4, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

function drawTensionGauge(ctx, state) {
  if (state.mode !== 'fight' || !state.fish) return;
  const fish = state.fish;
  const x = 340;
  const y = 648;
  const w = 600;
  const h = 30;
  ctx.save();
  ctx.fillStyle = 'rgba(10,26,42,0.78)';
  roundedRect(ctx, x - 16, y - 44, w + 32, 92, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(170,220,230,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 17px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const phaseText = fish.phase === 'surge' ? '>> IT SURGES — RELEASE!' :
    fish.phase === 'warn' ? '⚠ It gathers itself…' :
    state.holding ? 'Reeling… watch the red' : 'Line slack — hold to reel';
  ctx.fillText(phaseText, x, y - 24);
  ctx.textAlign = 'right';
  ctx.fillStyle = fish.tension > 82 ? '#ff5a4e' : '#bfe3ea';
  ctx.font = '900 19px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(`TENSION ${Math.round(fish.tension)}`, x + w, y - 24);
  // track with green/red zones
  const zones = [[0, 34, '#3a6ea5'], [34, 82, '#3fae6a'], [82, 100, '#e05236']];
  for (const [from, to, colour] of zones) {
    ctx.fillStyle = colour;
    ctx.globalAlpha = 0.4;
    ctx.fillRect(x + (from / 100) * w, y, ((to - from) / 100) * w, h);
  }
  ctx.globalAlpha = 1;
  const fillW = (fish.tension / 100) * w;
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#57b6e8');
  grad.addColorStop(0.55, '#57d98a');
  grad.addColorStop(0.82, '#ffb03a');
  grad.addColorStop(1, '#ff5a4e');
  ctx.fillStyle = grad;
  roundedRect(ctx, x, y, Math.max(14, fillW), h, 8);
  ctx.fill();
  if (fish.tension > 82 && Math.sin(state.animTime * 16) > 0) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    roundedRect(ctx, x, y, w, h, 8);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 2;
  roundedRect(ctx, x, y, w, h, 8);
  ctx.stroke();
  // snap countdown pips
  if (fish.redTimer > 0.05) {
    ctx.fillStyle = '#ff5a4e';
    ctx.font = '900 20px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('⚠ LINE SNAPPING ⚠', x + w / 2, y + h + 22);
  }
  // fish stamina + distance, small bars above the gauge
  ctx.textAlign = 'left';
  ctx.font = '700 13.5px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#9fd8dc';
  ctx.fillText('FISH STAMINA', x, y - 44 - 12);
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  roundedRect(ctx, x + 118, y - 62, 170, 11, 5);
  ctx.fill();
  ctx.fillStyle = '#57d98a';
  roundedRect(ctx, x + 118, y - 62, 170 * (fish.stamina / fish.maxStamina), 11, 5);
  ctx.fill();
  ctx.fillStyle = '#9fd8dc';
  ctx.fillText('DISTANCE', x + 316, y - 56);
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  roundedRect(ctx, x + 398, y - 62, 170, 11, 5);
  ctx.fill();
  ctx.fillStyle = fish.distance > 78 ? '#ff5a4e' : '#ffb03a';
  roundedRect(ctx, x + 398, y - 62, 170 * (fish.distance / 100), 11, 5);
  ctx.fill();
  ctx.restore();
}

function drawCastPreview(ctx, state) {
  if (state.mode !== 'aim' || !state.holding || state.charge <= 2) return;
  const tx = distToX(state.charge);
  const pulse = 1 + Math.sin(state.animTime * 8) * 0.12;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,213,128,0.95)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(tx, WATER_Y + 6, 34 * pulse, 10 * pulse, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.setLineDash([4, 7]);
  ctx.beginPath();
  ctx.moveTo(tx, WATER_Y - 66);
  ctx.lineTo(tx, WATER_Y - 8);
  ctx.stroke();
  ctx.setLineDash([]);
  const zone = state.charge >= 82 ? 'DEEP ✦' : state.charge >= 55 ? 'FAR' : state.charge >= 30 ? 'MID' : 'NEAR';
  ctx.fillStyle = '#ffd580';
  ctx.font = '900 19px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(zone, tx, WATER_Y - 82);
  ctx.restore();
}

function drawChargeBar(ctx, state) {
  if (state.mode !== 'aim') return;
  const x = 440;
  const y = 648;
  const w = 520;
  ctx.save();
  ctx.fillStyle = 'rgba(10,26,42,0.78)';
  roundedRect(ctx, x - 16, y - 46, w + 32, 94, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(170,220,230,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 18px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.holding ? 'CAST POWER — release to throw!' : 'Hold SPACE / mouse to charge the cast', x, y - 26);
  const zones = [[0, 30, '#3a6ea5', 'NEAR'], [30, 55, '#3fae6a', 'MID'], [55, 82, '#ffb03a', 'FAR'], [82, 100, '#e05236', 'DEEP ✦']];
  for (const [from, to, colour, label] of zones) {
    ctx.fillStyle = colour;
    ctx.globalAlpha = 0.42;
    ctx.fillRect(x + (from / 100) * w, y, ((to - from) / 100) * w, 30);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 13px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + ((from + to) / 200) * w, y + 40);
    ctx.textAlign = 'left';
  }
  if (state.charge > 0) {
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, '#57b6e8');
    grad.addColorStop(0.6, '#ffb03a');
    grad.addColorStop(1, '#ff5a4e');
    ctx.fillStyle = grad;
    roundedRect(ctx, x, y, Math.max(12, (state.charge / 100) * w), 30, 8);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 2;
  roundedRect(ctx, x, y, w, 30, 8);
  ctx.stroke();
  ctx.restore();
}

function drawHud(ctx, state) {
  if (state.mode === 'title') return;
  ctx.save();
  ctx.fillStyle = 'rgba(10,26,42,0.78)';
  roundedRect(ctx, 16, 14, 430, 54, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(170,220,230,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  const mins = Math.floor(state.timeLeft / 60);
  const secs = Math.floor(state.timeLeft % 60);
  ctx.textBaseline = 'middle';
  ctx.fillStyle = state.timeLeft < 30 ? '#ff8a7a' : '#ffffff';
  ctx.font = '900 26px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`DUSK ${mins}:${String(secs).padStart(2, '0')}`, 34, 42);
  ctx.fillStyle = '#ffd98a';
  ctx.fillText(`★ ${state.score}`, 190, 42);
  ctx.fillStyle = '#bfe3ea';
  ctx.font = '800 20px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(`FISH ${state.catches.length}`, 316, 42);
  ctx.restore();
}

function drawMessage(ctx, state) {
  if (!state.message || state.messageT <= 0) return;
  if (['title', 'caught', 'lost-fish', 'results'].includes(state.mode)) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, state.messageT);
  ctx.font = '700 20px "Trebuchet MS", Verdana, sans-serif';
  const w = ctx.measureText(state.message).width + 48;
  const x = VIEW.width / 2 - w / 2;
  ctx.fillStyle = 'rgba(10,26,42,0.88)';
  roundedRect(ctx, x, 82, w, 44, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(170,220,230,0.7)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.message, VIEW.width / 2, 105);
  ctx.restore();
}

function panel(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = 'rgba(12,28,46,0.93)';
  roundedRect(ctx, x, y, w, h, 22);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,196,120,0.75)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();
}

function drawTitle(ctx, state) {
  ctx.save();
  panel(ctx, 84, 96, 600, 500);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 76px Georgia, "Times New Roman", serif';
  ctx.fillText('TIGHTLINE', 122, 176);
  ctx.fillStyle = '#ffc53d';
  ctx.font = 'italic 700 23px Georgia, "Times New Roman", serif';
  ctx.fillText('Reel it in. Don’t snap the line.', 126, 224);
  ctx.fillStyle = '#eaf4f8';
  ctx.font = '600 20px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('One dusk, ten species. Cast far for rarer fish,', 126, 272);
  ctx.fillText('hook on the bite — then hold to reel and release', 126, 300);
  ctx.fillText('to breathe. Red tension held too long snaps.', 126, 328);
  const rows = [
    ['CAST', 'Hold SPACE / mouse, release to throw'],
    ['HOOK', 'Press the instant the bobber dives'],
    ['FIGHT', 'Hold = reel in · release = tension falls'],
    ['JOURNAL', 'J — 10 species, 4 rarities, one golden legend'],
  ];
  let y = 372;
  for (const [label, text] of rows) {
    ctx.fillStyle = '#ffc53d';
    ctx.font = '800 16.5px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(label, 126, y);
    ctx.fillStyle = '#d7ecf2';
    ctx.font = '600 17.5px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(text, 238, y);
    y += 30;
  }
  if (state.best > 0) {
    ctx.fillStyle = '#9fd8dc';
    ctx.font = '700 16px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(`Best dusk: ★ ${state.best} · Journal ${state.journal.size}/10`, 126, 500);
  }
  ctx.restore();
}

function drawCaught(ctx, state) {
  const c = state.lastCatch;
  if (!c) return;
  ctx.save();
  ctx.fillStyle = 'rgba(8,20,36,0.42)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 400, 128, 480, 396);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const bobY = Math.sin(state.animTime * 2.4) * 6;
  ctx.save();
  ctx.translate(640, 252 + bobY);
  ctx.rotate(Math.sin(state.animTime * 1.8) * 0.06);
  drawFish(ctx, 0, 0, 250 * c.species.size, c.species, state.animTime * 6, 1);
  ctx.restore();
  ctx.fillStyle = RARITY_COLOURS[c.species.rarity];
  ctx.font = '900 19px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(`✦ ${RARITY_NAMES[c.species.rarity]} ✦`, 640, 168);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 42px Georgia, "Times New Roman", serif';
  ctx.fillText(c.species.name, 640, 366);
  ctx.fillStyle = '#d7ecf2';
  ctx.font = '700 23px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(`${c.weight.toFixed(1)} kg · +${c.points} ★`, 640, 412);
  if (c.isNew) {
    ctx.fillStyle = '#ffc53d';
    ctx.font = '900 20px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('✦ NEW JOURNAL ENTRY ✦', 640, 452);
  } else {
    ctx.fillStyle = '#9fd8dc';
    ctx.font = '600 17px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(`Journal ${state.journal.size}/10 · Score ★ ${state.score}`, 640, 452);
  }
  ctx.restore();
}

function drawLost(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,20,36,0.42)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 400, 196, 480, 300);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '64px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(state.loseReason === 'snap' ? '✕' : '~', 640, 268);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 44px Georgia, "Times New Roman", serif';
  ctx.fillText(state.loseReason === 'snap' ? 'THE LINE SNAPPED' : 'IT SLIPPED AWAY', 640, 344);
  ctx.fillStyle = '#d7ecf2';
  ctx.font = '600 19px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(
    state.loseReason === 'snap'
      ? 'Release when it surges — red held too long breaks.'
      : 'Too much slack and it shakes the hook free.',
    640, 392,
  );
  ctx.fillStyle = '#9fd8dc';
  ctx.font = '700 17px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(`Score ★ ${state.score} · ${state.catches.length} fish landed`, 640, 440);
  ctx.restore();
}

function drawResults(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,20,36,0.5)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 360, 92, 560, 440);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffc53d';
  ctx.font = '900 20px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('✦ DUSK OVER ✦', 640, 140);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 64px Georgia, "Times New Roman", serif';
  ctx.fillText(`★ ${state.score}`, 640, 204);
  ctx.fillStyle = '#d7ecf2';
  ctx.font = '700 20px "Trebuchet MS", Verdana, sans-serif';
  const bestLine = state.score >= state.best && state.score > 0 ? '✦ NEW BEST DUSK ✦' : `Best dusk ★ ${state.best}`;
  ctx.fillText(`${state.catches.length} fish landed · Journal ${state.journal.size}/10 · ${bestLine}`, 640, 256);
  // catch list, best first
  const sorted = [...state.catches].sort((a, b) => b.points - a.points).slice(0, 6);
  let y = 306;
  if (!sorted.length) {
    ctx.fillStyle = '#9fd8dc';
    ctx.font = 'italic 600 19px Georgia, serif';
    ctx.fillText('The lake kept its secrets tonight.', 640, y + 30);
  }
  for (const c of sorted) {
    ctx.save();
    ctx.translate(478, y);
    drawFish(ctx, 0, 0, 74 * c.species.size, c.species, state.animTime * 4, 1);
    ctx.restore();
    ctx.textAlign = 'left';
    ctx.fillStyle = RARITY_COLOURS[c.species.rarity];
    ctx.font = '800 18px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(c.species.name, 540, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`${c.weight.toFixed(1)} kg · +${c.points}`, 852, y);
    ctx.textAlign = 'center';
    y += 38;
  }
  ctx.restore();
}

function drawJournal(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,20,36,0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 190, 70, 900, 610);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 40px Georgia, "Times New Roman", serif';
  ctx.fillText('FISH JOURNAL', 640, 122);
  ctx.fillStyle = '#9fd8dc';
  ctx.font = '700 17px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(`${state.journal.size} of 10 species landed — cast farther for the rare ones`, 640, 160);
  SPECIES.forEach((sp, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 268 + col * 448;
    const y = 216 + row * 78;
    const known = state.journal.has(sp.id);
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    roundedRect(ctx, x - 52, y - 34, 420, 68, 12);
    ctx.fill();
    ctx.translate(x + 8, y);
    drawFish(ctx, 0, 0, 92 * Math.min(sp.size, 1.12), sp, state.animTime * 3 + i, known ? 1 : 0.14);
    ctx.restore();
    ctx.textAlign = 'left';
    ctx.fillStyle = known ? '#ffffff' : 'rgba(255,255,255,0.45)';
    ctx.font = '800 19px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(known ? sp.name : '???', x + 78, y - 11);
    ctx.fillStyle = RARITY_COLOURS[sp.rarity];
    ctx.font = '800 13.5px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(`${RARITY_NAMES[sp.rarity]} · ${sp.zone >= 82 ? 'DEEP' : sp.zone >= 55 ? 'FAR' : sp.zone >= 30 ? 'MID' : 'NEAR'} water`, x + 78, y + 15);
    ctx.textAlign = 'center';
  });
  ctx.restore();
}

function drawDangerVignette(ctx, state) {
  if (state.mode !== 'fight' || !state.fish || state.fish.tension < 78) return;
  const closeness = (state.fish.tension - 78) / 22;
  const pulse = 0.6 + Math.sin(state.animTime * 11) * 0.4;
  ctx.save();
  const grad = ctx.createRadialGradient(640, 360, 250, 640, 360, 620);
  grad.addColorStop(0, 'rgba(200,40,30,0)');
  grad.addColorStop(1, `rgba(200,40,30,${(closeness * pulse * 0.5).toFixed(3)})`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.restore();
}

export function drawScene(ctx, state) {
  const dusk = drawSky(ctx, state);
  drawWater(ctx, state, dusk);
  drawReeds(ctx, 336, WATER_Y, 7, state.animTime, 3);
  drawReeds(ctx, 1176, WATER_Y, 8, state.animTime, 11);
  drawDock(ctx, WATER_Y, state.animTime);
  drawFightFish(ctx, state);
  const bend = state.mode === 'fight' && state.fish
    ? 0.2 + (state.fish.tension / 100) * 0.92
    : state.mode === 'aim' && state.holding
      ? 0.12 + (state.charge / 100) * 0.4
      : state.mode === 'bite'
        ? 0.55
        : 0.14;
  const lean = state.mode === 'fight' && state.fish
    ? (state.holding ? -0.7 : 0.35) * (state.fish.tension / 100)
    : 0;
  const rodTip = drawFisherman(ctx, DOCK_X, WATER_Y - 24, bend, lean, state.animTime);
  drawBobberAndLine(ctx, state, rodTip);
  drawCastPreview(ctx, state);
  // particles + floaters
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.6));
    ctx.fillStyle = p.colour;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  for (const f of state.floaters) {
    ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
    ctx.font = '900 30px "Trebuchet MS", Verdana, sans-serif';
    ctx.strokeStyle = 'rgba(10,26,42,0.85)';
    ctx.lineWidth = 5;
    const fy = f.y - (1.7 - f.life) * 36;
    ctx.strokeText(f.text, f.x, fy);
    ctx.fillStyle = f.colour;
    ctx.fillText(f.text, f.x, fy);
  }
  ctx.globalAlpha = 1;
  drawDangerVignette(ctx, state);
  if (!state.journalOpen) {
    drawHud(ctx, state);
    drawChargeBar(ctx, state);
    drawTensionGauge(ctx, state);
  }
  drawMessage(ctx, state);
  if (state.mode === 'title') drawTitle(ctx, state);
  if (state.mode === 'caught') drawCaught(ctx, state);
  if (state.mode === 'lost-fish') drawLost(ctx, state);
  if (state.mode === 'results') drawResults(ctx, state);
  if (state.journalOpen) drawJournal(ctx, state);
  for (const button of buttonsFor(state)) drawButton(ctx, button);
}
