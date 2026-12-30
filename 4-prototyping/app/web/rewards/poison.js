(() => {
  const screen = document.querySelector('.wheel-screen');
  const progress = document.querySelector('.wheel-progress');
  const start = document.querySelector('.start');
  const tasks = document.querySelector('.purchases');
  const back = document.querySelector('.back');
  if (document.referrer && history.length > 1) {
    const source = new URL(document.referrer);
    if (source.origin + source.pathname === back.href) {
      for (const link of [back, tasks]) {
        link.addEventListener('click', event => {
          event.preventDefault();
          history.back();
        });
      }
    }
  }

  function render() {
    const started = sessionStorage.getItem('poison-started') === '1';
    screen.classList.toggle('started', started);
    progress.hidden = tasks.hidden = !started;
    start.hidden = started;
  }
  start.addEventListener('click', () => {
    sessionStorage.setItem('poison-started', '1');
    render();
    progress.classList.add("show-task-progress");
    window.scrollTo(0, 0);
    document.querySelector('.wheel-hero').focus({ preventScroll: true });
  });
  window.addEventListener('pageshow', render);
  render();
})();
