// Mouse and keyboard input: clicks hit the layout regions render.js drew; keys 1-8 pick
// cards, Enter ends the turn or confirms, Esc cancels targeting, M mutes.
import { VIEW, layout } from './render.js';

export function createInput(canvas, getRun, handlers) {
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * VIEW.width;
    const y = ((event.clientY - rect.top) / rect.height) * VIEW.height;
    const items = layout(getRun());
    // Later items draw on top (cards over enemies), so search in reverse.
    for (let i = items.length - 1; i >= 0; i -= 1) {
      const item = items[i];
      if (x >= item.x && x <= item.x + item.w && y >= item.y && y <= item.y + item.h) {
        handlers.onItem(item);
        return;
      }
    }
    handlers.onEmpty();
  });
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '8') handlers.onCardKey(Number(key) - 1);
    else if (key === 'enter') handlers.onConfirm();
    else if (key === 'escape') handlers.onCancel();
    else if (key === 'm') handlers.onMute();
  });
}
