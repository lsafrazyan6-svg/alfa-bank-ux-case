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

function bindShoppingCard(link) {
  const start = link.closest('article').querySelector('.shopping-start');
  start.addEventListener('click', () => {
    shoppingState.setMode('active');
    sync();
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
