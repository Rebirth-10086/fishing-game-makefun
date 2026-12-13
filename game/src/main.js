// TIGHTLINE — state machine and the fight. Hold to reel, release to
// breathe: tension is the whole game. The rod, the line, the gauge
// and the fish all read the same number.

import { RULES, SESSION_SECONDS, SPECIES, WATER_Y } from './config.js';
import { createAudio } from './audio.js';
import { buttonsFor, drawScene, distToX } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const audio = createAudio();

const state = {
  mode: 'title', // title | aim | casting | waiting | bite | fight | caught | lost-fish | results
  journalOpen: false,
  muted: false,
  animTime: 0,
  timeLeft: SESSION_SECONDS,
  score: 0,
  catches: [],
  journal: new Set(),
  best: 0,
  holding: false,
  charge: 0,
  castDist: 0,
  bobber: null,
  biteTimer: 0,
  biteWindow: 0,
  nibbleT: 0,
  fish: null,
  lastCatch: null,
  loseReason: '',
  endTimer: 0,
  message: '',
  messageT: 0,
  particles: [],
  rings: [],
  floaters: [],
  shadows: [],
  clickTimer: 0,
  creakTimer: 0,
};
try {
  state.best = Number(localStorage.getItem('tightline-best') || 0);
  const saved = JSON.parse(localStorage.getItem('tightline-journal') || '[]');
  for (const id of saved) state.journal.add(id);
} catch { /* fresh journal */ }

// Ambient fish shadows cruising under the surface.
for (let i = 0; i < 7; i++) {
  state.shadows.push({
    x: 420 + Math.random() * 780,
    y: WATER_Y + 46 + Math.random() * 190,
    dir: Math.random() < 0.5 ? 1 : -1,
    speed: 14 + Math.random() * 26,
    size: 44 + Math.random() * 66,
    species: SPECIES[i % SPECIES.length],
    phase: Math.random() * 9,
  });
}

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

function showMessage(text, seconds = 2.4) {
  state.message = text;
  state.messageT = seconds;
}

function splash(x, count, power = 1) {
  for (let i = 0; i < count; i++) {
    state.particles.push({
      x: x + (Math.random() - 0.5) * 26,
      y: WATER_Y + 2,
      vx: (Math.random() - 0.5) * 130 * power,
      vy: -(90 + Math.random() * 190) * power,
      life: 0.55 + Math.random() * 0.5,
      size: 2 + Math.random() * 3.6,
      colour: Math.random() < 0.4 ? '#ffffff' : '#aee6f5',
    });
  }
  state.rings.push({ x, r: 6, life: 1 });
}

function addFloater(x, y, text, colour) {
  state.floaters.push({ x, y, text, colour, life: 1.7 });
}

function startSession() {
  state.mode = 'aim';
  state.journalOpen = false;
  state.timeLeft = SESSION_SECONDS;
  state.score = 0;
  state.catches = [];
  state.fish = null;
  state.bobber = null;
  state.charge = 0;
  showMessage('Hold SPACE or mouse to charge the cast — far water, rarer fish.', 3.4);
  announce('Dusk session started. Hold to charge a cast, release to throw.');
  audio.unlock();
  audio.click();
}

function releaseCast() {
  state.castDist = Math.round(state.charge);
  const targetX = distToX(state.castDist);
  state.bobber = { x: 430, y: 250, tx: targetX, t: 0, dur: 0.55 + state.castDist / 160 };
  state.mode = 'casting';
  state.charge = 0;
  audio.cast();
}

function bobberLands() {
  state.mode = 'waiting';
  state.biteTimer = RULES.biteMinSeconds + Math.random() * (RULES.biteMaxSeconds - RULES.biteMinSeconds);
  state.nibbleT = state.biteTimer * (0.45 + Math.random() * 0.3);
  splash(state.bobber.tx, 14, 0.7);
  audio.plip();
  const zone = state.castDist >= 82 ? 'DEEP water — something big lives here…' :
    state.castDist >= 55 ? 'Far cast. Watch the bobber…' :
    state.castDist >= 30 ? 'Mid water. Watch the bobber…' : 'Near cast. Watch the bobber…';
  showMessage(zone, 2.2);
}

function pickSpecies() {
  const eligible = SPECIES.filter((s) => s.zone <= state.castDist);
  const weights = eligible.map((s) => {
    const rarityWeight = [100, 46, 17, 4.5][s.rarity];
    const depth = Math.max(0, state.castDist - s.zone);
    // Deep casts genuinely pay: rare fish gain weight fast with
    // depth, commons fade — far water is a real choice, not a tax.
    const depthBonus = s.rarity === 0
      ? Math.max(0.25, 1 - depth / 130)
      : 1 + depth / (s.rarity === 3 ? 16 : s.rarity === 2 ? 22 : 38);
    return rarityWeight * depthBonus;
  });
  let roll = Math.random() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < eligible.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return eligible[i];
  }
  return eligible[0];
}

function hookFish() {
  const species = pickSpecies();
  const weight = species.weight[0] + Math.random() * (species.weight[1] - species.weight[0]);
  state.fish = {
    species,
    weight,
    distance: Math.max(26, state.castDist),
    tension: 34,
    stamina: species.stamina,
    maxStamina: species.stamina,
    phase: 'calm',
    phaseT: 1.4 + Math.random() * 1.2,
    redTimer: 0,
    leapT: -1,
    wiggle: 0,
  };
  state.mode = 'fight';
  splash(distToX(state.fish.distance), 30, 1.25);
  audio.hook();
  showMessage(`Hooked! Something ${species.rarity >= 2 ? 'BIG' : 'lively'} — hold to reel, release to breathe!`, 2.6);
  announce('Fish hooked. Hold to reel in, release when tension is in the red.');
}

function resolveCatch() {
  const fish = state.fish;
  const midWeight = (fish.species.weight[0] + fish.species.weight[1]) / 2;
  const points = Math.round(fish.species.value * (fish.weight / midWeight));
  const isNew = !state.journal.has(fish.species.id);
  state.journal.add(fish.species.id);
  try { localStorage.setItem('tightline-journal', JSON.stringify([...state.journal])); } catch { /* private mode */ }
  state.score += points;
  state.catches.push({ species: fish.species, weight: fish.weight, points });
  state.lastCatch = { species: fish.species, weight: fish.weight, points, isNew };
  state.mode = 'caught';
  state.endTimer = 0;
  splash(392, 44, 1.5);
  audio.caught(fish.species.rarity);
  announce(`Caught a ${fish.species.name}, ${fish.weight.toFixed(1)} kilograms, ${points} points.`);
}

function resolveLoss(reason) {
  state.loseReason = reason;
  state.mode = 'lost-fish';
  state.endTimer = 0;
  if (reason === 'snap') {
    audio.snap();
    splash(distToX(state.fish.distance), 26, 1.1);
    addFloater(distToX(state.fish.distance), WATER_Y - 70, 'SNAP!', '#ff5a4e');
    announce('The line snapped. The fish got away.');
  } else {
    audio.escape();
    addFloater(distToX(state.fish.distance), WATER_Y - 70, 'It slipped away…', '#bfe3ea');
    announce('The fish escaped with too much line.');
  }
}

function backToAim() {
  state.fish = null;
  state.bobber = null;
  state.charge = 0;
  if (state.timeLeft <= 0) {
    state.mode = 'results';
    if (state.score > state.best) {
      state.best = state.score;
      try { localStorage.setItem('tightline-best', String(state.best)); } catch { /* ignore */ }
    }
    announce(`Dusk over. Score ${state.score} from ${state.catches.length} fish.`);
  } else {
    state.mode = 'aim';
  }
}

function updateFight(dt) {
  const fish = state.fish;
  const sp = fish.species;
  fish.wiggle += dt * (fish.phase === 'surge' ? 17 : 9);
  fish.phaseT -= dt;
  if (fish.phaseT <= 0) {
    if (fish.phase === 'calm') {
      fish.phase = 'warn';
      fish.phaseT = 0.5;
      splash(distToX(fish.distance), 10, 0.8);
    } else if (fish.phase === 'warn') {
      fish.phase = 'surge';
      fish.phaseT = (1.1 + Math.random() * 1.1) * sp.surge;
      if (Math.random() < 0.72) fish.leapT = 0;
      audio.splash(true);
    } else {
      fish.phase = 'calm';
      fish.phaseT = (1.7 + Math.random() * 1.6) / sp.surge;
    }
  }
  if (fish.leapT >= 0) {
    fish.leapT += dt / 0.85;
    if (fish.leapT >= 1) {
      fish.leapT = -1;
      splash(distToX(fish.distance), 24, 1.2);
      audio.splash(false);
    }
  }
  const staminaFactor = 0.5 + 0.5 * (fish.stamina / fish.maxStamina);
  const phasePull = fish.phase === 'surge' ? 1.95 : fish.phase === 'warn' ? 1.25 : 0.78;
  const pull = sp.strength * phasePull * staminaFactor;

  if (state.holding) {
    fish.tension += RULES.tensionRise * pull * dt;
    const reel = RULES.reelRate * (fish.phase === 'surge' ? 0.32 : 1) * (fish.tension > 86 ? 0.55 : 1);
    fish.distance -= reel * dt;
    const inGreen = fish.tension >= 34 && fish.tension <= 82;
    fish.stamina -= (inGreen ? 8.5 : 4) * dt;
    state.clickTimer -= dt;
    if (state.clickTimer <= 0) {
      state.clickTimer = Math.max(0.05, 0.22 - fish.tension / 620);
      audio.reelClick(fish.tension);
    }
  } else {
    fish.tension -= RULES.tensionFall * dt;
    fish.distance += (fish.phase === 'surge' ? 10.5 * pull : 2.1 * pull) * dt;
    fish.stamina = Math.min(fish.maxStamina, fish.stamina + 1.4 * dt);
  }
  fish.stamina = Math.max(0, fish.stamina);
  fish.tension = Math.max(0, Math.min(100, fish.tension));
  fish.distance = Math.max(0, fish.distance);

  if (fish.tension > 84) {
    state.creakTimer -= dt;
    if (state.creakTimer <= 0) {
      state.creakTimer = 0.34;
      audio.creak();
    }
  }
  if (fish.tension >= 99.5) {
    fish.redTimer += dt;
    if (fish.redTimer >= RULES.snapGraceSeconds) {
      resolveLoss('snap');
      return;
    }
  } else {
    fish.redTimer = Math.max(0, fish.redTimer - dt * 2.2);
  }
  if (fish.distance <= 1.5) resolveCatch();
  else if (fish.distance >= RULES.escapeDistance) resolveLoss('escape');
}

function update(dt) {
  state.animTime += dt;
  state.messageT = Math.max(0, state.messageT - dt);
  for (const p of state.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 620 * dt;
    p.life -= dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0 && p.y < WATER_Y + 26);
  for (const r of state.rings) {
    r.r += 54 * dt;
    r.life -= dt * 0.85;
  }
  state.rings = state.rings.filter((r) => r.life > 0);
  for (const f of state.floaters) f.life -= dt;
  state.floaters = state.floaters.filter((f) => f.life > 0);
  for (const s of state.shadows) {
    s.x += s.dir * s.speed * dt;
    s.phase += dt * 5;
    if (s.x > 1260) s.dir = -1;
    if (s.x < 380) s.dir = 1;
  }
  if (state.journalOpen) return;

  const timed = ['aim', 'casting', 'waiting', 'bite', 'fight'].includes(state.mode);
  if (timed) state.timeLeft = Math.max(0, state.timeLeft - dt);

  if (state.mode === 'aim') {
    if (state.holding) {
      state.charge = Math.min(100, state.charge + (100 / RULES.chargeSeconds) * dt);
    }
  } else if (state.mode === 'casting') {
    const b = state.bobber;
    b.t += dt / b.dur;
    if (b.t >= 1) {
      b.x = b.tx;
      b.y = WATER_Y;
      bobberLands();
    } else {
      b.x = 430 + (b.tx - 430) * b.t;
      b.y = 250 + (WATER_Y - 250) * b.t - Math.sin(b.t * Math.PI) * 150;
    }
  } else if (state.mode === 'waiting') {
    state.biteTimer -= dt;
    state.nibbleT -= dt;
    if (state.nibbleT <= 0 && state.biteTimer > 0.35) {
      state.nibbleT = 0.7 + Math.random() * 0.8;
      state.rings.push({ x: state.bobber.tx, r: 4, life: 0.8 });
      audio.plip();
    }
    if (state.biteTimer <= 0) {
      state.mode = 'bite';
      state.biteWindow = RULES.hookWindowSeconds;
      splash(state.bobber.tx, 18, 0.9);
      audio.bite();
      announce('Bite! Press now to hook the fish.');
    }
  } else if (state.mode === 'bite') {
    state.biteWindow -= dt;
    if (state.biteWindow <= 0) {
      showMessage('Too slow — it spat the hook. Cast again.', 2.2);
      audio.escape();
      backToAim();
    }
  } else if (state.mode === 'fight') {
    updateFight(dt);
  } else if (state.mode === 'caught' || state.mode === 'lost-fish') {
    state.endTimer += dt;
  }
}

// ---- Input -----------------------------------------------------------

function pressDown() {
  audio.unlock();
  if (state.journalOpen) return;
  if (state.mode === 'bite') {
    state.holding = true;
    const perfect = state.biteWindow > 0.55;
    hookFish();
    if (perfect && state.fish) {
      state.fish.tension = 16;
      state.fish.stamina = Math.max(1, state.fish.stamina - 6);
      addFloater(distToX(state.fish.distance), WATER_Y - 96, 'PERFECT HOOK!', '#ffc53d');
      showMessage('Perfect hook! The fish starts tired and the line is slack.', 2.4);
    }
    return;
  }
  if (state.mode === 'waiting') {
    showMessage('You yanked the bobber out — no fish yet. Patience!', 2.2);
    audio.plip();
    backToAim();
    return;
  }
  state.holding = true;
}

function pressUp() {
  if (state.mode === 'aim' && state.holding && state.charge > 4) {
    releaseCast();
  }
  state.holding = false;
}

function handleButton(id) {
  audio.unlock();
  if (id === 'sound') {
    state.muted = audio.toggleMute();
    return;
  }
  audio.click();
  if (id === 'start' || id === 'again') startSession();
  else if (id === 'journal') state.journalOpen = !state.journalOpen;
  else if (id === 'close-journal') state.journalOpen = false;
  else if (id === 'continue') backToAim();
  else if (id === 'title') {
    state.mode = 'title';
    state.journalOpen = false;
  }
}

window.addEventListener('keydown', (event) => {
  const k = event.key.toLowerCase();
  if (k === ' ' || k === 'arrowdown') event.preventDefault();
  if (event.repeat) return;
  if (k === ' ') {
    if (state.mode === 'title' || state.mode === 'results') startSession();
    else if (state.mode === 'caught' || state.mode === 'lost-fish') backToAim();
    else pressDown();
  } else if (k === 'enter') {
    if (state.mode === 'title' || state.mode === 'results') startSession();
    else if (state.mode === 'caught' || state.mode === 'lost-fish') backToAim();
  } else if (k === 'j' || k === 'tab') {
    event.preventDefault();
    state.journalOpen = !state.journalOpen;
  } else if (k === 'm') {
    handleButton('sound');
  } else if (k === 'r') {
    if (state.mode !== 'title') startSession();
  } else if (k === 'escape') {
    if (state.journalOpen) state.journalOpen = false;
  }
});

window.addEventListener('keyup', (event) => {
  if (event.key === ' ') pressUp();
});

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

canvas.addEventListener('mousedown', (event) => {
  const point = canvasPoint(event);
  const button = buttonsFor(state).find(
    (b) => point.x >= b.x && point.x <= b.x + b.w && point.y >= b.y && point.y <= b.y + b.h,
  );
  if (button) {
    handleButton(button.id);
    return;
  }
  if (state.mode === 'caught' || state.mode === 'lost-fish') {
    backToAim();
    return;
  }
  if (state.mode === 'title' || state.mode === 'results') return;
  pressDown();
});

window.addEventListener('mouseup', () => pressUp());

// Play-test hook: scripted playthroughs read (never write) the state.
window.TIGHTLINE_STATE = state;

let lastTimestamp = performance.now();
function frame(timestamp) {
  const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
  lastTimestamp = timestamp;
  update(dt);
  drawScene(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
