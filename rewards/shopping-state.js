// Суммы демонстрационного состояния 368:209, общие для списка и задания.
const shoppingState = (() => {
  const amount = 8500;
  const goal = 20000;
  const rubles = n => String(n).replace(/(\d)(?=\d{3}$)/, '$1\u00a0') + '\u00a0₽';
  const currentLabel = rubles(amount);
  const targetLabel = rubles(goal);
  const key = 'shopping-started';
  return {
    amount, goal, currentLabel, targetLabel,
    summary: currentLabel + ' из ' + targetLabel,
    get mode() {
      const saved = sessionStorage.getItem(key);
      return saved === 'banner' ? 'banner' : saved === '1' ? 'active' : 'initial';
    },
    get started() { return this.mode !== 'initial'; },
    setMode(mode) {
      if (mode === 'initial') sessionStorage.removeItem(key);
      else sessionStorage.setItem(key, mode === 'banner' ? 'banner' : '1');
    },
  };
})();

function mountShoppingCard(card) {
  card.innerHTML = `
          <p class="task-period"><img src="rewards/icons/calendar.svg" alt="">до 30 ноября</p>
          <img class="task-art" src="rewards/wheel.webp" alt="">
          <h2 class="Eoj27"><a class="task-action" href="task-wheel.html">До 3&nbsp;000&nbsp;₽ в&nbsp;специальном барабане</a></h2>
          <p class="task-condition LMSfO">Оплатите картой покупки на&nbsp;20&nbsp;000&nbsp;₽</p>
          <div class="shopping-slot" aria-live="polite"><button type="button" class="uQ7q9 EuL0w RsffR Us4lw shopping-start">Начать задание</button></div>
  `;
  const link = card.querySelector('.task-action');
  link.dataset.route = 'task-wheel';
  const start = card.querySelector('.shopping-start');
  start.addEventListener('click', () => {
    shoppingState.setMode('active');
    sync();
    revealShoppingProgress(meter);
    link.focus({ preventScroll: true });
  });
  const meter = document.createElement('span');
  meter.className = 'shopping-meter';
  meter.innerHTML = `<progress aria-label="Сумма покупок" value="${shoppingState.amount}" max="${shoppingState.goal}"></progress>
    <span class="shopping-amounts"><b>0&nbsp;₽</b><span>${shoppingState.currentLabel}</span><b>${shoppingState.targetLabel}</b></span>`;
  function sync() {
    const active = shoppingState.started;
    link.setAttribute('aria-label', active ? 'Задание на покупки, ' + shoppingState.summary : 'О задании на покупки на 20 000 рублей');
    if (active) start.replaceWith(meter);
    else meter.replaceWith(start);
  }
  sync();
  window.addEventListener('pageshow', sync);
}

// Fade the labels in while the determinate bar fills to the saved amount.
function revealShoppingProgress(container) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const bar = container.querySelector('progress');
  const target = shoppingState.amount;
  const duration = 560;
  bar.value = 0;
  container.animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }],
    { duration: 360, easing: 'ease-out' });
  const started = performance.now();
  function fill(now) {
    const t = Math.min(1, Math.max(0, (now - started) / duration));
    bar.value = target * (1 - (1 - t) ** 3);
    if (t < 1) requestAnimationFrame(fill);
  }
  requestAnimationFrame(fill);
}
