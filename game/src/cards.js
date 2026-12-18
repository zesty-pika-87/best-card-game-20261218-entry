// Aurora Duel card catalogue: four elements, told apart by colour and shape.
export const ELEMENTS = {
  flame: { name: 'FLAME', shape: 'triangle', color: '#ff5a3c', dark: '#7a1d10', beats: 'leaf' },
  wave:  { name: 'WAVE',  shape: 'drop',     color: '#2ea8ff', dark: '#0d3d66', beats: 'flame' },
  leaf:  { name: 'LEAF',  shape: 'leaf',     color: '#43d17c', dark: '#14532d', beats: 'wave' },
  star:  { name: 'STAR',  shape: 'star',     color: '#ffc93c', dark: '#6b4e00', beats: 'star' },
};

export const CARD_TYPES = [
  { id: 'ember',  name: 'Ember Jab',    element: 'flame', cost: 1, power: 4, kind: 'attack', text: 'Deal 4' },
  { id: 'inferno',name: 'Inferno Arc',  element: 'flame', cost: 3, power: 10, kind: 'attack', text: 'Deal 10' },
  { id: 'spark',  name: 'Spark Chain',  element: 'flame', cost: 2, power: 6, kind: 'attack', text: 'Deal 6, +2 per Flame played' },
  { id: 'tide',   name: 'Tide Guard',   element: 'wave',  cost: 1, power: 5, kind: 'shield', text: 'Gain 5 shield' },
  { id: 'surge',  name: 'Surge Slam',   element: 'wave',  cost: 2, power: 7, kind: 'attack', text: 'Deal 7' },
  { id: 'mist',   name: 'Mist Veil',    element: 'wave',  cost: 2, power: 4, kind: 'shield', text: 'Shield 4, draw 1' },
  { id: 'thorn',  name: 'Thorn Bite',   element: 'leaf',  cost: 1, power: 3, kind: 'attack', text: 'Deal 3, heal 2' },
  { id: 'bloom',  name: 'Bloom Heart',  element: 'leaf',  cost: 2, power: 6, kind: 'heal',   text: 'Heal 6' },
  { id: 'vine',   name: 'Vine Snare',   element: 'leaf',  cost: 2, power: 5, kind: 'attack', text: 'Deal 5, foe -2 power' },
  { id: 'comet',  name: 'Comet Fall',   element: 'star',  cost: 3, power: 9, kind: 'attack', text: 'Deal 9, ignores shield' },
  { id: 'wish',   name: 'Wish Spark',   element: 'star',  cost: 1, power: 2, kind: 'draw',   text: 'Draw 2 cards' },
  { id: 'nova',   name: 'Nova Crown',   element: 'star',  cost: 4, power: 14, kind: 'attack', text: 'Deal 14' },
];

let nextUid = 1;
export function makeDeck(rng) {
  const deck = [];
  for (const type of CARD_TYPES) {
    for (let copy = 0; copy < 3; copy++) deck.push({ ...type, uid: nextUid++ });
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function elementBonus(attackerElement, defenderElement) {
  return ELEMENTS[attackerElement].beats === defenderElement ? 3 : 0;
}
