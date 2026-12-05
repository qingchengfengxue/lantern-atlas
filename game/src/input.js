// Keyboard and mouse state. The game reads this once per animation frame.

export function createInput(canvas) {
  const keys = new Set();
  const pointer = { x: 0, y: 0, worldX: 0, worldY: 0, down: false, clicked: false };
  const pressed = new Set();

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (!keys.has(key)) pressed.add(key);
    keys.add(key);
    if ([' ', 'tab', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) event.preventDefault();
  });
  window.addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));
  window.addEventListener('blur', () => keys.clear());

  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = (event.clientX - rect.left) * (canvas.width / rect.width);
    pointer.y = (event.clientY - rect.top) * (canvas.height / rect.height);
  });
  canvas.addEventListener('pointerdown', (event) => {
    pointer.down = true;
    pointer.clicked = true;
    const rect = canvas.getBoundingClientRect();
    pointer.x = (event.clientX - rect.left) * (canvas.width / rect.width);
    pointer.y = (event.clientY - rect.top) * (canvas.height / rect.height);
  });
  window.addEventListener('pointerup', () => { pointer.down = false; });

  return {
    keys,
    pressed,
    pointer,
    held(key) { return keys.has(key); },
    tapped(key) { return pressed.has(key); },
    clearTaps() { pressed.clear(); },
    endFrame() { pointer.clicked = false; },
  };
}
