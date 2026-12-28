import { createScene } from './scene.js';

const flip = document.querySelector('.flip');
const metal = document.querySelector('.metal');
const award = document.querySelector('#award');

async function showCollection() {
  const scene = await createScene(document.querySelector('canvas'));
  let back = false;
  let red = false;
  let press;
  let moved = false;

  // A drag can still generate a click when the pointer ends on the pendant.
  flip.addEventListener('pointerdown', event => {
    press = event;
    moved = false;
    flip.setPointerCapture(event.pointerId);
  });
  flip.addEventListener('pointermove', event => {
    if (press?.pointerId !== event.pointerId) return;
    moved ||= Math.hypot(event.clientX - press.clientX, event.clientY - press.clientY) >= 9;
  });
  flip.addEventListener('lostpointercapture', () => { press = null; });
  flip.addEventListener('click', event => {
    if (event.detail && moved) return;
    back = !back;
    scene.flip(back);
    award.textContent = back ? 'Кофеман. 5 ванильных рафов за месяц' : 'Кофеман';
  });

  metal.addEventListener('click', () => {
    red = !red;
    scene.setRed(red);
    metal.setAttribute('aria-pressed', String(red));
  });

  flip.disabled = metal.disabled = false;
}

showCollection().catch(error => {
  console.error(error);
  flip.hidden = true;
  document.querySelector('.unavailable').hidden = false;
});
