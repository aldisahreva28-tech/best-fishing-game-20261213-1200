// Lantern Tide — the lake: spots, times of day, fish, and gear.
// Data only; the rules that use it live in fishing.js.

export const TIMES = [
  { id: 'dawn',  label: 'Dawn',  sky: ['#2e4a6b', '#e8906f', '#ffd9a0'], sun: '#ffb37a', water: ['#3d6e8f', '#274b63'], glow: 0.55 },
  { id: 'day',   label: 'Day',   sky: ['#7ec8e3', '#bfe8f2', '#eafaf4'], sun: '#fff3b0', water: ['#4fa3c4', '#2e6f92'], glow: 0.12 },
  { id: 'dusk',  label: 'Dusk',  sky: ['#3b3663', '#c65d7b', '#ffb37a'], sun: '#ff9d6f', water: ['#46557f', '#2c3557'], glow: 0.8 },
  { id: 'night', label: 'Night', sky: ['#0d1830', '#1d2f52', '#33507a'], sun: '#e8eef7', water: ['#1d3350', '#122238'], glow: 1.0 },
];

export const SPOTS = [
  {
    id: 'reedbed', name: 'Reedbed Shallows', depth: 'shallow, weedy',
    blurb: 'Warm shallows among the reeds. Small fish, quick bites.',
    biteSpeed: 1.25, rarityBoost: 0.0,
    hills: '#3f6b4f', reeds: true, pier: false,
  },
  {
    id: 'channel', name: 'Lantern Channel', depth: 'deep channel',
    blurb: 'The old ferry channel, marked by lanterns. Bigger fish cruise here.',
    biteSpeed: 0.95, rarityBoost: 0.10,
    hills: '#35586b', reeds: false, pier: false,
  },
  {
    id: 'pier', name: 'Sunken Pier', depth: 'snags and shadow',
    blurb: 'A drowned pier. Slow bites, but legends hide under the planks.',
    biteSpeed: 0.72, rarityBoost: 0.22,
    hills: '#2e4a52', reeds: true, pier: true,
  },
];

// body: [back, belly, fin] colours; shape tweaks the drawn fish.
export const SPECIES = [
  { id: 'minnow',   name: 'Ember Minnow',    rarity: 0, kg: [0.05, 0.3],  value: 3,   fight: 0.25, body: ['#e8833a', '#ffd9a0', '#c65d2e'], shape: 'slim',
    spots: ['reedbed'], times: ['dawn', 'day', 'dusk'], note: 'A living coal with fins.' },
  { id: 'perch',    name: 'Striped Perch',   rarity: 0, kg: [0.2, 0.9],   value: 6,   fight: 0.4,  body: ['#5b8c5a', '#e8e4c8', '#3f6b4f'], shape: 'deep', stripes: true,
    spots: ['reedbed', 'channel'], times: ['day', 'dusk'], note: 'Bold stripes, bolder appetite.' },
  { id: 'dace',     name: 'Silver Dace',     rarity: 0, kg: [0.1, 0.5],   value: 5,   fight: 0.35, body: ['#9db8c4', '#f2f7f7', '#6f93a5'], shape: 'slim',
    spots: ['reedbed', 'channel', 'pier'], times: ['dawn', 'day'], note: 'Flashes like a dropped coin.' },
  { id: 'catfish',  name: 'Mudwhisker',      rarity: 1, kg: [0.8, 3.2],   value: 14,  fight: 0.65, body: ['#5a5a6e', '#b8b4a8', '#3e3e4f'], shape: 'broad', whiskers: true,
    spots: ['channel', 'pier'], times: ['dusk', 'night'], note: 'All whiskers and patience.' },
  { id: 'pike',     name: 'Reed Pike',       rarity: 1, kg: [0.7, 2.8],   value: 16,  fight: 0.75, body: ['#4a7a4a', '#d8e4b8', '#2e5a3a'], shape: 'long', spotsPattern: true,
    spots: ['reedbed', 'pier'], times: ['dawn', 'dusk'], note: 'A green arrow in the weeds.' },
  { id: 'koi',      name: 'Paper Koi',       rarity: 2, kg: [0.5, 1.8],   value: 34,  fight: 0.55, body: ['#f2ede2', '#ffffff', '#e8833a'], shape: 'deep', patches: true,
    spots: ['channel'], times: ['dawn', 'day'], note: 'Someone\'s escaped garden treasure.' },
  { id: 'eel',      name: 'Lantern Eel',     rarity: 2, kg: [0.4, 1.6],   value: 38,  fight: 0.85, body: ['#2e4a6b', '#7ec8e3', '#ffd9a0'], shape: 'eel', glow: true,
    spots: ['channel', 'pier'], times: ['night'], note: 'It carries its own small moon.' },
  { id: 'sturgeon', name: 'Old Sturgeon',    rarity: 3, kg: [3.0, 9.0],   value: 90,  fight: 1.0,  body: ['#6e7a8a', '#cfd6da', '#4a5566'], shape: 'broad', plates: true,
    spots: ['channel', 'pier'], times: ['dusk', 'night'], note: 'Older than the pier. Maybe older than the lake.' },
  { id: 'mooncarp', name: 'Mooncarp',        rarity: 3, kg: [1.2, 4.0],   value: 120, fight: 0.9,  body: ['#c9d4e8', '#ffffff', '#8fa8cc'], shape: 'deep', glow: true, patches: true,
    spots: ['pier'], times: ['night'], note: 'Caught once a generation, if the stories hold.' },
];

export const RARITY_LABEL = ['Common', 'Uncommon', 'Rare', 'Legendary'];
export const RARITY_STARS = ['★', '★★', '★★★', '★★★★'];

export const GEAR = {
  rod: [
    { name: 'Bamboo Rod',    price: 0,   reel: 1.0,  cast: 1.0 },
    { name: 'Willow Rod',    price: 60,  reel: 1.25, cast: 1.1 },
    { name: 'Carbon Rod',    price: 180, reel: 1.55, cast: 1.22 },
    { name: 'Lantern Rod',   price: 450, reel: 1.95, cast: 1.38 },
  ],
  line: [
    { name: 'Twine Line',    price: 0,   tensionCap: 100 },
    { name: 'Braided Line',  price: 50,  tensionCap: 125 },
    { name: 'Silk Line',     price: 160, tensionCap: 155 },
    { name: 'Moonthread',    price: 400, tensionCap: 195 },
  ],
  bait: [
    { name: 'Bread Crumb',   price: 0,   bite: 1.0,  rarity: 0.0 },
    { name: 'River Worm',    price: 40,  bite: 1.3,  rarity: 0.05 },
    { name: 'Glow Grub',     price: 130, bite: 1.6,  rarity: 0.12 },
    { name: 'Star Moth',     price: 340, bite: 2.0,  rarity: 0.22 },
  ],
};

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id);
}
