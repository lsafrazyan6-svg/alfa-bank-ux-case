// Суммы демонстрационного состояния 368:209, общие для списка и задания.
const shoppingState = (() => {
  const amount = 8500;
  const goal = 20000;
  const rubles = n => String(n).replace(/(\d)(?=\d{3}$)/, '$1\u00a0') + '\u00a0₽';
  const currentLabel = rubles(amount);
  const targetLabel = rubles(goal);
  return {
    amount, goal, currentLabel, targetLabel,
    summary: currentLabel + ' из ' + targetLabel,
    get started() { return sessionStorage.getItem('shopping-started') === '1'; },
    begin() { sessionStorage.setItem('shopping-started', '1'); },
  };
})();
