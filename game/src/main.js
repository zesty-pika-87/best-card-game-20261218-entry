// Aurora Duel entry point: wires state, AI, rendering and input together.
import { newMatch, playSelected, drawCards } from './state.js';
import { planIntent, runFoeTurn } from './ai.js';
import { render } from './render.js';
import { stagePoint, cardAt, buttonAt } from './input.js';
import { chime, fanfare } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let state = newMatch();
const shot = new URLSearchParams(location.search).get('shot');

function stageForScreenshot(name) {
  state = newMatch(424242);
  if (name === 'title') { state.phase = 'title'; return; }
  state.phase = 'player';
  state.round = 3;
  state.player.hp = 24; state.player.shield = 5;
  state.player.energy = 4; state.player.maxEnergy = 5;
  state.foe.hp = 19; state.foe.shield = 4;
  planIntent(state);
  if (name === 'cover') {
    const flames = state.player.hand.filter((card) => card.element === 'flame');
    const pick = flames.length >= 2 ? flames.slice(0, 2) : state.player.hand.slice(0, 2);
    pick.forEach((card) => state.selected.add(card.uid));
    state.banner = 'COMBO x1.5 ready — counter the Warden!';
    state.bannerUntil = performance.now() + 60000;
  }
  if (name === 'win') {
    state.foe.hp = 0; state.player.hp = 17; state.phase = 'win'; state.winner = 'player';
  }
  if (name === 'loss') {
    state.player.hp = 0; state.foe.hp = 12; state.phase = 'loss'; state.winner = 'foe';
  }
}

if (shot) stageForScreenshot(shot);

function startDuel() {
  state = newMatch((Math.random() * 1e9) | 0);
  state.phase = 'player';
  planIntent(state);
  chime(784, 0.18);
}

function toggleCard(index) {
  const card = state.player.hand[index];
  if (!card) return;
  if (state.selected.has(card.uid)) state.selected.delete(card.uid);
  else state.selected.add(card.uid);
  chime(state.selected.has(card.uid) ? 880 : 520, 0.07);
}

function endTurn() {
  if (state.phase !== 'player') return;
  state.phase = 'foe';
  state.selected.clear();
  setTimeout(() => {
    runFoeTurn(state);
    if (state.phase === 'loss') chime(196, 0.4);
    if (state.phase === 'win') fanfare();
  }, 650);
}

canvas.addEventListener('mousemove', (event) => {
  state.hover = cardAt(state, stagePoint(canvas, event));
});

canvas.addEventListener('click', (event) => {
  const point = stagePoint(canvas, event);
  if (state.phase === 'title' || state.phase === 'win' || state.phase === 'loss') {
    if (buttonAt(point) === 'main') startDuel();
    return;
  }
  if (state.phase !== 'player') return;
  const button = buttonAt(point);
  if (button === 'play') {
    if (playSelected(state)) {
      chime(1046, 0.16);
      if (state.phase === 'win') fanfare();
    }
    return;
  }
  if (button === 'end') { endTurn(); return; }
  const index = cardAt(state, point);
  if (index >= 0) toggleCard(index);
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'r' || event.key === 'R') { startDuel(); return; }
  if (state.phase === 'title' && (event.key === 'Enter' || event.key === ' ')) { startDuel(); return; }
  if (state.phase !== 'player') return;
  const num = Number(event.key);
  if (num >= 1 && num <= 7) toggleCard(num - 1);
  if (event.key === 'Enter') playSelected(state);
  if (event.key === ' ') { event.preventDefault(); endTurn(); }
});

function frame(now) {
  render(ctx, state, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__auroraDuel = { get state() { return state; }, drawCards };
