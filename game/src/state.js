// Aurora Duel match state and turn rules.
import { makeDeck, elementBonus } from './cards.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function duelist(name, rng) {
  return {
    name, hp: 30, maxHp: 30, shield: 0, energy: 3, maxEnergy: 3,
    deck: makeDeck(rng), hand: [], discard: [], played: [], weakened: 0,
  };
}

export function newMatch(seed = 20261218) {
  const rng = mulberry32(seed);
  const state = {
    rng, round: 1, phase: 'title', selected: new Set(), hover: -1,
    player: duelist('YOU', rng), foe: duelist('AURORA WARDEN', rng),
    banner: '', bannerUntil: 0, log: [], intent: null, winner: null,
    shake: 0, flash: null, startedAt: performance.now(),
  };
  drawCards(state.player, 5);
  drawCards(state.foe, 5);
  return state;
}

export function drawCards(who, count) {
  for (let i = 0; i < count; i++) {
    if (who.deck.length === 0) { who.deck = who.discard.splice(0); }
    if (who.deck.length && who.hand.length < 7) who.hand.push(who.deck.pop());
  }
}

export function comboMultiplier(playedCards) {
  const counts = {};
  for (const card of playedCards) counts[card.element] = (counts[card.element] || 0) + 1;
  const best = Math.max(0, ...Object.values(counts));
  return best >= 3 ? 2 : best === 2 ? 1.5 : 1;
}

export function selectedCards(state) {
  return state.player.hand.filter((card) => state.selected.has(card.uid));
}

export function selectedCost(state) {
  return selectedCards(state).reduce((sum, card) => sum + card.cost, 0);
}

function applyDamage(state, target, amount, ignoreShield = false) {
  let left = amount;
  if (!ignoreShield && target.shield > 0) {
    const absorbed = Math.min(target.shield, left);
    target.shield -= absorbed; left -= absorbed;
  }
  target.hp = Math.max(0, target.hp - left);
  state.shake = Math.min(14, 4 + amount);
  state.flash = { who: target === state.player ? 'player' : 'foe', until: performance.now() + 350 };
  return left;
}

export function playSelected(state) {
  const cards = selectedCards(state);
  if (!cards.length || selectedCost(state) > state.player.energy) return false;
  state.player.energy -= selectedCost(state);
  const mult = comboMultiplier([...state.player.played, ...cards]);
  let total = 0;
  for (const card of cards) {
    state.player.hand = state.player.hand.filter((held) => held.uid !== card.uid);
    state.player.played.push(card);
    if (card.kind === 'attack') {
      let power = card.power;
      if (card.id === 'spark') power += 2 * state.player.played.filter((c) => c.element === 'flame').length;
      power = Math.round(power * mult) + elementBonus(card.element, state.foe.played.at(-1)?.element || 'star');
      total += applyDamage(state, state.foe, power, card.id === 'comet');
      if (card.id === 'thorn') state.player.hp = Math.min(state.player.maxHp, state.player.hp + 2);
      if (card.id === 'vine') state.foe.weakened += 2;
    } else if (card.kind === 'shield') {
      state.player.shield += Math.round(card.power * mult);
      if (card.id === 'mist') drawCards(state.player, 1);
    } else if (card.kind === 'heal') {
      state.player.hp = Math.min(state.player.maxHp, state.player.hp + Math.round(card.power * mult));
    } else if (card.kind === 'draw') {
      drawCards(state.player, 2);
    }
  }
  state.selected.clear();
  state.banner = mult > 1 ? `COMBO x${mult} — ${total} damage through!` : `You strike for ${total}!`;
  state.bannerUntil = performance.now() + 1600;
  checkEnd(state);
  return true;
}

export function checkEnd(state) {
  if (state.foe.hp <= 0) { state.phase = 'win'; state.winner = 'player'; }
  else if (state.player.hp <= 0) { state.phase = 'loss'; state.winner = 'foe'; }
}

export function foePlayCard(state, card) {
  state.foe.hand = state.foe.hand.filter((held) => held.uid !== card.uid);
  state.foe.played.push(card);
  const mult = comboMultiplier(state.foe.played);
  if (card.kind === 'attack') {
    const power = Math.max(1, Math.round(card.power * mult) - state.foe.weakened);
    return applyDamage(state, state.player, power, card.id === 'comet');
  }
  if (card.kind === 'shield') state.foe.shield += Math.round(card.power * mult);
  if (card.kind === 'heal') state.foe.hp = Math.min(state.foe.maxHp, state.foe.hp + card.power);
  if (card.kind === 'draw') drawCards(state.foe, 2);
  return 0;
}

export function startPlayerTurn(state) {
  state.round += 1;
  state.player.maxEnergy = Math.min(6, state.player.maxEnergy + 1);
  state.player.energy = state.player.maxEnergy;
  state.player.played = []; state.foe.played = []; state.foe.weakened = 0;
  drawCards(state.player, 2);
  drawCards(state.foe, 1);
  state.phase = 'player';
}
