(() => {
  const back = document.querySelector('.back');
  if (document.referrer.split('?')[0] === back.href && history.length > 1) {
    back.addEventListener('click', event => {
      event.preventDefault();
      history.back();
    });
  }
  for (const trigger of document.querySelectorAll('[aria-controls]')) {
    const dialog = document.getElementById(trigger.getAttribute('aria-controls'));
    trigger.addEventListener('click', () => dialog.showModal());
  }
  const start = document.querySelector('.start');
  const progress = document.querySelector('.wheel-progress');
  const bar = progress.querySelector('progress');
  const hero = document.querySelector('.wheel-hero');
  function syncStart() {
    if (!shoppingState.started) return;
    document.querySelector('.wheel-screen').classList.add('started');
    document.querySelectorAll('.active-copy, .purchases, .wheel-progress').forEach(el => el.hidden = false);
    start.hidden = true;
    bar.max = shoppingState.goal;
    bar.value = shoppingState.amount;
    bar.setAttribute('aria-valuetext', shoppingState.summary);
    progress.querySelector('.current-amount').textContent = shoppingState.currentLabel;
    progress.querySelector('.target-amount').textContent = shoppingState.targetLabel;
  }
  function activate() {
    shoppingState.begin();
    syncStart();
    const url = new URL(location.href);
    url.searchParams.set('started', '1');
    history.replaceState(history.state, '', url);
    window.scrollTo(0, 0);
    hero.setAttribute('tabindex', '-1');
    hero.focus({ preventScroll: true });
  }
  if (new URLSearchParams(location.search).get('started') === '1') shoppingState.begin();
  start.addEventListener('click', activate);
  syncStart();
  window.addEventListener('pageshow', syncStart);
})();
