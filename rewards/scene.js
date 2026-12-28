import {drawChain, drawRing} from './metal.js';
import {drawCup} from './cup.js';

const front = -.32;
const reverse = Math.PI - .09;

export function createScene(canvas) {
  const scale = window.devicePixelRatio <= 1.5 ? 2 : 3;
  canvas.width = 390 * scale;
  canvas.height = 440 * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let angle = front, frame = 0;

  // Keep the fixed ring and its soft shadow out of the per-frame drawing pass.
  const ring = document.createElement('canvas');
  ring.width = canvas.width;
  ring.height = 212 * scale;
  const metal = ring.getContext('2d');
  metal.scale(scale, scale);
  function setRed(red) {
    metal.clearRect(0, 0, 390, 212);
    drawRing(metal, red);
    render();
  }

  function render() {
    ctx.clearRect(0, 0, 390, 440);
    drawChain(ctx, false, angle);
    ctx.drawImage(ring, 0, 0, 390, 212);
    drawCup(ctx, angle);
    drawChain(ctx, true, angle);
  }

  function flip(showBack) {
    cancelAnimationFrame(frame);
    const start = angle;
    const end = showBack ? reverse : front;
    const duration = 660 * Math.abs(end - start) / (reverse - front);
    const began = performance.now();
    function tick(time) {
      const t = reduced.matches || !duration ? 1 : Math.min(1, Math.max(0, time - began) / duration);
      angle = start + (end - start) * (1 - Math.cos(t * Math.PI)) / 2;
      render();
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    tick(began);
  }

  setRed(false);
  document.fonts.ready.then(render);
  return {flip, setRed};
}
