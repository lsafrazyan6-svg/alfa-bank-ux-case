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
