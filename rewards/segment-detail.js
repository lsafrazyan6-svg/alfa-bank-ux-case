// The archived details show an already active task. Keep the same activation
// state as the list, including after back/forward navigation.
(() => {
  const key = document.body.dataset.screen === 'task-balance' ? 'entertainment-started' : 'transport-started';
  const progress = document.querySelector('[data-test-id="quest-progress"]');
  const segments = progress.querySelector('[data-test-id="off"]').parentElement;
  segments.className = 'task-segments';
  for (const item of segments.children) item.removeAttribute('class');
  segments.parentElement.classList.remove('zCYRb');
  const date = document.querySelector('[data-test-id="quest-activation-date"]');
  const start = document.createElement('button');
  start.type = 'button';
  start.className = 'uQ7q9 EuL0w RsffR Us4lw segment-start';
  start.textContent = 'Начать задание';
  progress.before(start);
  function sync() {
    const active = sessionStorage.getItem(key) === '1';
    start.hidden = active;
    progress.hidden = !active;
    date.hidden = !active;
    date.nextElementSibling.hidden = !active;
  }
  start.addEventListener('click', () => {
    sessionStorage.setItem(key, '1');
    sync();
    progress.classList.add('show-task-progress');
    progress.tabIndex = -1;
    progress.focus({ preventScroll: true });
  });
  sync();
  window.addEventListener('pageshow', sync);
  const source = document.referrer && new URL(document.referrer);
  if (source && source.pathname === new URL('tasks.html', location.href).pathname &&
      source.origin === location.origin && history.length > 1) {
    document.querySelector('[data-back]')?.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      history.back();
    });
  }
})();
