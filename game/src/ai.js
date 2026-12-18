// The Aurora Warden telegraphs its intent so the player can counter it.
import { foePlayCard, checkEnd, startPlayerTurn } from './state.js';

export function planIntent(state) {
  const foe = state.foe;
  const attacks = foe.hand.filter((card) => card.kind === 'attack');
  const guards = foe.hand.filter((card) => card.kind === 'shield' || card.kind === 'heal');
  let intent;
  if (foe.hp <= 10 && guards.length) {
    intent = { kind: 'guard', label: 'WARDEN WILL GUARD + HEAL', hint: 'Burst now or break the shield next round' };
  } else if (state.player.shield >= 8 && attacks.some((card) => card.id === 'comet')) {
    intent = { kind: 'pierce', label: 'WARDEN WILL PIERCE YOUR SHIELD', hint: 'Comet ignores shield — race the damage' };
  } else if (attacks.length >= 2) {
    const total = attacks.slice(0, 2).reduce((sum, card) => sum + card.power, 0);
    intent = { kind: 'strike', label: `WARDEN WILL STRIKE FOR ~${total}`, hint: 'Play WAVE shield cards to blunt it' };
  } else {
    intent = { kind: 'charge', label: 'WARDEN IS CHARGING A COMBO', hint: 'Same-element cards multiply damage' };
  }
  state.intent = intent;
  return intent;
}

export function runFoeTurn(state) {
  const foe = state.foe;
  foe.energy = Math.min(6, 2 + state.round);
  let budget = foe.energy;
  const sorted = [...foe.hand].sort((a, b) => scoreCard(state, b) - scoreCard(state, a));
  let damage = 0;
  for (const card of sorted) {
    if (card.cost <= budget && foe.played.length < 3) {
      budget -= card.cost;
      damage += foePlayCard(state, card);
    }
  }
  state.banner = damage > 0 ? `Warden hits you for ${damage}!` : 'Warden guards and regroups.';
  state.bannerUntil = performance.now() + 1600;
  checkEnd(state);
  if (state.phase !== 'win' && state.phase !== 'loss') {
    startPlayerTurn(state);
    planIntent(state);
  }
}

function scoreCard(state, card) {
  let score = card.power / card.cost;
  if (state.intent?.kind === 'guard' && (card.kind === 'shield' || card.kind === 'heal')) score += 4;
  if (state.intent?.kind === 'pierce' && card.id === 'comet') score += 5;
  if (state.foe.played.some((played) => played.element === card.element)) score += 2.5;
  if (card.kind === 'attack' && state.player.hp <= card.power) score += 10;
  return score;
}
