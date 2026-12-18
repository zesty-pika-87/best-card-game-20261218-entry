// Mouse and keyboard input mapped onto the 1280x720 stage.
import { handLayout, CARD_W, CARD_H, W, H } from './render.js';

export function stagePoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

export function cardAt(state, point) {
  const layout = handLayout(state.player.hand.length);
  for (let i = layout.length - 1; i >= 0; i--) {
    const lift = state.selected.has(state.player.hand[i].uid) ? -26 : 0;
    if (point.x >= layout[i].x && point.x <= layout[i].x + CARD_W &&
        point.y >= layout[i].y + lift && point.y <= layout[i].y + lift + CARD_H) return i;
  }
  return -1;
}

export function buttonAt(point) {
  if (point.x >= 36 && point.x <= 246 && point.y >= 560 && point.y <= 624) return 'play';
  if (point.x >= 1034 && point.x <= 1244 && point.y >= 560 && point.y <= 624) return 'end';
  if (point.x >= 490 && point.x <= 790 && point.y >= 510 && point.y <= 652) return 'main';
  return null;
}
