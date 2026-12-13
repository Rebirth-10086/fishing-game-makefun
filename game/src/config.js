// TIGHTLINE — one decision, repeated: reel, or release before the
// line snaps. Cast far for rarer fish, hook on the bite, then fight:
// holding reels the fish in but drives tension up; releasing lets
// tension fall but gives the fish line. Red tension held too long
// snaps the line. One dusk session, ten species, one journal.

export const VIEW = { width: 1280, height: 720 };
export const WATER_Y = 438; // the surface line
export const DOCK_X = 238; // fisherman stands here
export const SESSION_SECONDS = 180;

export const RULES = {
  chargeSeconds: 1.15, // hold time to full cast power
  biteMinSeconds: 1.1,
  biteMaxSeconds: 3.4,
  hookWindowSeconds: 0.85,
  reelRate: 13.5, // distance per second while holding, fresh fish
  tensionRise: 34, // per second while holding against a calm fish
  tensionFall: 62, // per second while released
  snapGraceSeconds: 0.65, // sustained red tension before the snap
  escapeDistance: 100,
};

// rarity: 0 common, 1 uncommon, 2 rare, 3 legendary
// zone: minimum cast distance (0..100) where the species can bite
export const SPECIES = [
  { id: 'minnow', name: 'Ember Minnow', rarity: 0, zone: 0, strength: 0.55, stamina: 26, surge: 0.5, weight: [0.1, 0.4], value: 6, body: '#f2a65a', belly: '#f7d9a8', fin: '#d97b36', size: 0.62 },
  { id: 'perch', name: 'Sunset Perch', rarity: 0, zone: 0, strength: 0.8, stamina: 40, surge: 0.7, weight: [0.4, 1.1], value: 14, body: '#e8734a', belly: '#f6c177', fin: '#b34a2e', size: 0.8 },
  { id: 'carp', name: 'Dusk Carp', rarity: 0, zone: 12, strength: 1.0, stamina: 58, surge: 0.6, weight: [0.9, 2.4], value: 22, body: '#c98f4e', belly: '#ecd3a3', fin: '#9c6a34', size: 1.0 },
  { id: 'trout', name: 'Glass Trout', rarity: 1, zone: 30, strength: 1.15, stamina: 55, surge: 1.0, weight: [0.7, 1.9], value: 38, body: '#7fb6c9', belly: '#dceef2', fin: '#4d8296', size: 0.95 },
  { id: 'bass', name: 'Reed Bass', rarity: 1, zone: 38, strength: 1.35, stamina: 72, surge: 0.9, weight: [1.2, 3.2], value: 52, body: '#5d8a5a', belly: '#cfdcb0', fin: '#3e5f3c', size: 1.08 },
  { id: 'koi', name: 'Paper Koi', rarity: 1, zone: 45, strength: 1.1, stamina: 64, surge: 1.15, weight: [0.8, 2.0], value: 66, body: '#f3ede0', belly: '#ffffff', fin: '#e05236', size: 1.0 },
  { id: 'pike', name: 'Long Pike', rarity: 2, zone: 58, strength: 1.6, stamina: 88, surge: 1.1, weight: [2.0, 5.0], value: 95, body: '#4a7d74', belly: '#b9d6c8', fin: '#2e554e', size: 1.3 },
  { id: 'sturgeon', name: 'Old Sturgeon', rarity: 2, zone: 68, strength: 1.9, stamina: 130, surge: 0.75, weight: [4.0, 9.0], value: 150, body: '#6b7a8d', belly: '#c3ccd6', fin: '#47536a', size: 1.5 },
  { id: 'moonfish', name: 'Moonfish', rarity: 2, zone: 74, strength: 1.45, stamina: 80, surge: 1.35, weight: [1.0, 2.6], value: 180, body: '#b8c7e8', belly: '#eef2fc', fin: '#7d92c4', size: 1.05 },
  { id: 'golden', name: 'Golden Leviathan', rarity: 3, zone: 82, strength: 2.3, stamina: 170, surge: 1.25, weight: [6.0, 12.0], value: 420, body: '#ffc53d', belly: '#ffe9a8', fin: '#e08a1e', size: 1.75 },
];

export const RARITY_NAMES = ['COMMON', 'UNCOMMON', 'RARE', 'LEGENDARY'];
export const RARITY_COLOURS = ['#bfe3ea', '#7fe3a8', '#7db8ff', '#ffc53d'];
