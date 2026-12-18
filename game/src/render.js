// Screenshot-first rendering: every rubric element readable in one frame.
import { ELEMENTS } from './cards.js';
import { comboMultiplier, selectedCards, selectedCost } from './state.js';

export const W = 1280;
export const H = 720;
export const CARD_W = 132;
export const CARD_H = 184;

export function handLayout(count) {
  const gap = 14;
  const total = count * CARD_W + (count - 1) * gap;
  const startX = (W - total) / 2;
  return Array.from({ length: count }, (_, i) => ({ x: startX + i * (CARD_W + gap), y: 492 }));
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, value, x, y, size, color = '#ffffff', align = 'center', weight = 800) {
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

function drawShape(ctx, shape, cx, cy, size, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  if (shape === 'triangle') {
    ctx.moveTo(cx, cy - size); ctx.lineTo(cx + size, cy + size); ctx.lineTo(cx - size, cy + size);
  } else if (shape === 'drop') {
    ctx.moveTo(cx, cy - size);
    ctx.bezierCurveTo(cx + size, cy, cx + size * 0.7, cy + size, cx, cy + size);
    ctx.bezierCurveTo(cx - size * 0.7, cy + size, cx - size, cy, cx, cy - size);
  } else if (shape === 'leaf') {
    ctx.moveTo(cx - size, cy + size);
    ctx.quadraticCurveTo(cx - size, cy - size, cx + size, cy - size);
    ctx.quadraticCurveTo(cx + size, cy + size, cx - size, cy + size);
  } else {
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? size : size * 0.45;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
  }
  ctx.closePath();
  ctx.fill();
}

export function drawCard(ctx, card, x, y, scale = 1, opts = {}) {
  const w = CARD_W * scale;
  const h = CARD_H * scale;
  const el = ELEMENTS[card.element];
  const lift = opts.selected ? -26 : opts.hover ? -12 : 0;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 6;
  const grad = ctx.createLinearGradient(x, y + lift, x, y + lift + h);
  grad.addColorStop(0, '#fff8e7');
  grad.addColorStop(1, '#e8d9b8');
  roundRect(ctx, x, y + lift, w, h, 14 * scale);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = opts.selected ? 6 : 3;
  ctx.strokeStyle = opts.selected ? '#ffe45e' : el.dark;
  ctx.stroke();
  roundRect(ctx, x + 7 * scale, y + lift + 7 * scale, w - 14 * scale, 34 * scale, 9 * scale);
  ctx.fillStyle = el.color;
  ctx.fill();
  text(ctx, el.name, x + w / 2, y + lift + 24 * scale, 19 * scale, '#10202b');
  drawShape(ctx, el.shape, x + w / 2, y + lift + 78 * scale, 30 * scale, el.color);
  text(ctx, String(card.power), x + w / 2, y + lift + 78 * scale, 44 * scale, '#ffffff');
  ctx.strokeStyle = '#10202b'; ctx.lineWidth = 1;
  text(ctx, card.name.toUpperCase(), x + w / 2, y + lift + 122 * scale, 16 * scale, '#24313d');
  const words = card.text.split(' ');
  let line = ''; let lineY = y + lift + 144 * scale;
  for (const word of words) {
    if ((line + ' ' + word).trim().length > 16) {
      text(ctx, line.trim(), x + w / 2, lineY, 14 * scale, '#4a4234', 'center', 600);
      line = word; lineY += 17 * scale;
    } else line += ' ' + word;
  }
  text(ctx, line.trim(), x + w / 2, lineY, 14 * scale, '#4a4234', 'center', 600);
  ctx.beginPath();
  ctx.arc(x + 20 * scale, y + lift + 20 * scale, 16 * scale, 0, Math.PI * 2);
  ctx.fillStyle = '#173a5e'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#ffe45e'; ctx.stroke();
  text(ctx, String(card.cost), x + 20 * scale, y + lift + 21 * scale, 22 * scale, '#ffe45e');
  if (opts.dim) {
    roundRect(ctx, x, y + lift, w, h, 14 * scale);
    ctx.fillStyle = 'rgba(10,16,24,0.45)'; ctx.fill();
  }
  ctx.restore();
}

function drawCardBack(ctx, x, y, scale = 1) {
  const w = CARD_W * scale; const h = CARD_H * scale;
  roundRect(ctx, x, y, w, h, 14 * scale);
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, '#274b73'); grad.addColorStop(1, '#101d33');
  ctx.fillStyle = grad; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#9fd8e8'; ctx.stroke();
  drawShape(ctx, 'star', x + w / 2, y + h / 2, 30 * scale, '#ffe45e');
}

function hpBar(ctx, who, x, y, alignRight = false) {
  const w = 330; const h = 34;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = 'rgba(5,12,20,0.82)'; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = '#9fd8e8'; ctx.stroke();
  const frac = Math.max(0, who.hp / who.maxHp);
  roundRect(ctx, x + 4, y + 4, (w - 8) * frac, h - 8, 7);
  ctx.fillStyle = frac > 0.35 ? '#43d17c' : '#ff5a3c'; ctx.fill();
  const label = `${who.name}  HP ${who.hp}/${who.maxHp}${who.shield ? `  ⛨${who.shield}` : ''}`;
  text(ctx, label, x + w / 2, y + h / 2 + 1, 19, '#ffffff');
  if (alignRight) text(ctx, '', x, y, 1);
}

function background(ctx, now) {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#0b1e3a');
  grad.addColorStop(0.45, '#123a4d');
  grad.addColorStop(1, '#071018');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) {
    const x = (i * 173) % W;
    const y = (i * 97) % 300;
    ctx.fillStyle = `rgba(255,255,255,${0.25 + ((i * 7) % 10) / 18})`;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.save();
  ctx.globalAlpha = 0.5;
  for (let band = 0; band < 3; band++) {
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const y = 70 + band * 34 + Math.sin(x / 180 + now / 1400 + band) * 22;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.lineWidth = 22;
    ctx.strokeStyle = ['#43d17c', '#2ea8ff', '#b07cff'][band];
    ctx.stroke();
  }
  ctx.restore();
  const table = ctx.createRadialGradient(W / 2, 360, 80, W / 2, 360, 620);
  table.addColorStop(0, '#1d5c46');
  table.addColorStop(1, '#0d2f2a');
  ctx.beginPath();
  ctx.ellipse(W / 2, 372, 590, 238, 0, 0, Math.PI * 2);
  ctx.fillStyle = table; ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = '#c9a45c'; ctx.stroke();
}

export function render(ctx, state, now = performance.now()) {
  ctx.save();
  if (state.shake > 0) {
    ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
    state.shake *= 0.82;
    if (state.shake < 0.4) state.shake = 0;
  }
  background(ctx, now);
  text(ctx, 'AURORA DUEL', W / 2, 42, 46, '#ffe45e');
  text(ctx, 'ELEMENT CARD BATTLE', W / 2, 76, 19, '#9fd8e8');
  hpBar(ctx, state.foe, 36, 104);
  hpBar(ctx, state.player, W - 366, 104);
  text(ctx, `ROUND ${state.round}`, W / 2, 121, 30, '#ffffff');
  const energy = '●'.repeat(state.player.energy) + '○'.repeat(Math.max(0, state.player.maxEnergy - state.player.energy));
  text(ctx, `ENERGY ${energy}  ${state.player.energy}/${state.player.maxEnergy}`, W / 2, 152, 24, '#ffe45e');

  // Opponent hand, face up and readable, across the top of the table.
  const foeCount = Math.min(5, state.foe.hand.length);
  for (let i = 0; i < foeCount; i++) {
    drawCard(ctx, state.foe.hand[i], 300 + i * 140, 168, 0.62);
  }
  if (state.foe.hand.length > 5) drawCardBack(ctx, 1010, 168, 0.62);

  // Cards already played this round sit in the middle as a visible chain.
  const chain = [...state.player.played, ...state.foe.played];
  chain.slice(-5).forEach((card, i) => {
    drawCard(ctx, card, 430 + i * 92, 300, 0.58);
  });
  const mult = comboMultiplier([...state.player.played, ...selectedCards(state)]);
  if (mult > 1) {
    roundRect(ctx, 1032, 306, 190, 58, 14);
    ctx.fillStyle = '#ffc93c'; ctx.fill();
    text(ctx, `COMBO x${mult}`, 1127, 335, 32, '#3a2a00');
  }
  if (state.intent && state.phase === 'player') {
    roundRect(ctx, 330, 414, 620, 52, 14);
    ctx.fillStyle = 'rgba(122,29,16,0.92)'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#ff8a70'; ctx.stroke();
    text(ctx, state.intent.label, W / 2, 434, 25, '#ffffff');
    text(ctx, state.intent.hint, W / 2, 456, 17, '#ffd9cf', 'center', 600);
  }

  const layout = handLayout(state.player.hand.length);
  state.player.hand.forEach((card, i) => {
    drawCard(ctx, card, layout[i].x, layout[i].y, 1, {
      selected: state.selected.has(card.uid),
      hover: state.hover === i,
      dim: card.cost > state.player.energy && !state.selected.has(card.uid),
    });
    text(ctx, String(i + 1), layout[i].x + CARD_W / 2, 700, 18, '#9fd8e8');
  });

  if (state.phase === 'player') {
    const cost = selectedCost(state);
    roundRect(ctx, 36, 560, 210, 64, 14);
    ctx.fillStyle = cost > 0 && cost <= state.player.energy ? '#43d17c' : '#33424f'; ctx.fill();
    text(ctx, cost > 0 ? `PLAY (${cost}⚡)` : 'SELECT CARDS', 141, 592, 25, '#10202b');
    roundRect(ctx, 1034, 560, 210, 64, 14);
    ctx.fillStyle = '#ffc93c'; ctx.fill();
    text(ctx, 'END TURN ▸', 1139, 592, 26, '#3a2a00');
  }
  if (state.banner && now < state.bannerUntil) {
    roundRect(ctx, 340, 238, 600, 56, 16);
    ctx.fillStyle = 'rgba(7,16,24,0.88)'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#ffe45e'; ctx.stroke();
    text(ctx, state.banner, W / 2, 267, 30, '#ffe45e');
  }
  if (state.flash && now < state.flash.until) {
    ctx.fillStyle = 'rgba(255,60,40,0.16)';
    ctx.fillRect(0, state.flash.who === 'foe' ? 90 : 470, W, 240);
  }
  ctx.restore();

  if (state.phase === 'title') drawTitle(ctx, state);
  if (state.phase === 'win') drawEnd(ctx, true, state);
  if (state.phase === 'loss') drawEnd(ctx, false, state);
}

function overlay(ctx) {
  ctx.fillStyle = 'rgba(4,10,18,0.72)';
  ctx.fillRect(0, 0, W, H);
}

function drawTitle(ctx, state) {
  overlay(ctx);
  text(ctx, 'AURORA DUEL', W / 2, 150, 92, '#ffe45e');
  text(ctx, 'ELEMENT CARD BATTLE', W / 2, 214, 34, '#9fd8e8');
  const sample = state.player.hand.slice(0, 4);
  sample.forEach((card, i) => drawCard(ctx, card, 330 + i * 160, 262, 1.05));
  text(ctx, 'FLAME beats LEAF · LEAF beats WAVE · WAVE beats FLAME', W / 2, 505, 27, '#ffffff');
  text(ctx, 'Same-element cards COMBO. Read the Warden intent, then counter it.', W / 2, 542, 25, '#d7f3ff', 'center', 600);
  roundRect(ctx, 490, 580, 300, 72, 18);
  ctx.fillStyle = '#43d17c'; ctx.fill();
  text(ctx, '▶  START DUEL', W / 2, 617, 36, '#10202b');
}

function drawEnd(ctx, won, state) {
  overlay(ctx);
  text(ctx, won ? '★ VICTORY! ★' : 'DEFEATED', W / 2, 190, 96, won ? '#ffe45e' : '#ff8a70');
  text(ctx, won ? 'The Aurora Warden bows to your combo.' : 'The Warden keeps the aurora… this time.', W / 2, 262, 30, '#ffffff', 'center', 600);
  hpBar(ctx, state.foe, 300, 320);
  hpBar(ctx, state.player, 300, 372);
  text(ctx, `Finished in round ${state.round} · Your HP ${state.player.hp} · Warden HP ${state.foe.hp}`, W / 2, 452, 27, '#d7f3ff');
  roundRect(ctx, 490, 510, 300, 72, 18);
  ctx.fillStyle = '#ffc93c'; ctx.fill();
  text(ctx, '↻  PLAY AGAIN', W / 2, 547, 34, '#3a2a00');
}
