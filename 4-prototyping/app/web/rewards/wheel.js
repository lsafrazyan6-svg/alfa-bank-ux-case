(() => {
  const back = document.querySelector('.back');
  const source = document.referrer && new URL(document.referrer);
  if (source && source.pathname === new URL('benefits.html', location.href).pathname && source.origin === location.origin) {
    back.href = 'benefits.html';
    back.setAttribute('aria-label', 'Назад к выгоде');
  }
  if (source && source.origin + source.pathname === back.href && history.length > 1) {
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
  const actions = document.querySelector('.wheel-actions');
  const progress = document.querySelector('.wheel-progress');
  const bar = progress.querySelector('progress');
  const hero = document.querySelector('.wheel-hero');
  const buttons = document.querySelectorAll('[data-mode]');
  const screen = document.querySelector('.wheel-screen');
  const confetti = hero.querySelector('.wheel-confetti');
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  let completed = new URLSearchParams(location.search).get('completed') === '1';
  let cancelConfetti;
  bar.max = shoppingState.goal;
  bar.value = shoppingState.amount;
  bar.setAttribute('aria-valuetext', shoppingState.summary);
  progress.querySelector('.current-amount').textContent = shoppingState.currentLabel;
  progress.querySelector('.target-amount').textContent = shoppingState.targetLabel;

  function drawConfettiShape(context, shape, next, blend, dx = 0, dy = 0) {
    const colors = ['#FF641A', '#5138EF', '#A1F83D', '#F394E4'];
    const x = shape[2] + dx + (next[2] - shape[2]) * blend;
    const y = shape[3] + dy + (next[3] - shape[3]) * blend;
    context.beginPath();
    for (let loop = 4; loop < shape.length; loop++) {
      const path = shape[loop];
      const following = next[loop]?.length === path.length ? next[loop] : path;
      for (let index = 0; index < path.length; index += 2) {
        const pointX = x + (path[index] + (following[index] - path[index]) * blend) / 2;
        const pointY = y + (path[index + 1] + (following[index + 1] - path[index + 1]) * blend) / 2;
        if (index === 0) context.moveTo(pointX, pointY);
        else context.lineTo(pointX, pointY);
      }
      context.closePath();
    }
    context.fillStyle = colors[shape[1]];
    context.fill('evenodd');
  }

  function renderConfettiFrame(context, time, frames, heldShapes) {
    // The source has 300 presentation timestamps at 1/60s intervals.
    // The local data retains the first 137 frames; later contours never reach this crop.
    const framePosition = Math.min(frames.length - 1, time * 60);
    const index = Math.floor(framePosition);
    const blend = framePosition - index;
    const from = frames[index];
    const to = frames[index + 1] || from;
    for (const shape of from) {
      const id = shape[0];
      const resting = heldShapes.get(id);
      if (resting && framePosition >= resting[0]) continue;
      const next = to.find(item => item[0] === id) || shape;
      drawConfettiShape(context, shape, next, blend);
    }

    // A few shapes leave the moving band at their actual tracked position.
    // Continue their last measured movement briefly at a decelerating rate.
    for (const [start, dx, dy, shape] of heldShapes.values()) {
      if (framePosition < start) continue;
      const travel = 1 - (1 - Math.min(1, (framePosition - start) / 18)) ** 3;
      drawConfettiShape(context, shape, shape, 0, dx * travel, dy * travel);
    }
  }

  function playConfetti() {
    cancelConfetti?.();
    const context = confetti.getContext('2d');
    if (!context) return;

    const { frames, resting: retained } = shoppingConfettiVectors;
    const heldShapes = new Map(retained.map(entry => [entry[3][0], entry]));
    const designWidth = 440;
    const duration = (frames.length - 1) / 60;
    const header = hero.querySelector('header');
    const labels = [hero.querySelector('.wheel-completed-label'), hero.querySelector('h2')];
    let frameRequest;
    let started;
    let resting = motionPreference.matches;
    confetti.hidden = false;
    cancelConfetti = () => {
      cancelAnimationFrame(frameRequest);
      window.removeEventListener('resize', refreshRest);
      confetti.hidden = true;
      cancelConfetti = undefined;
    };
    function render(time) {
      const bounds = confetti.getBoundingClientRect();
      if (!bounds.width) return;
      const resolution = Math.round(bounds.width * window.devicePixelRatio);
      if (resolution && confetti.width !== resolution) {
        confetti.width = resolution;
        confetti.height = resolution;
      }
      const scale = confetti.width / designWidth;
      context.setTransform(scale, 0, 0, scale, 0, 0);
      context.clearRect(0, 0, designWidth, designWidth);
      const units = designWidth / bounds.width;
      const headerBottom = (header.getBoundingClientRect().bottom - bounds.top) * units;
      context.save();
      context.beginPath();
      context.rect(0, headerBottom, designWidth, designWidth - headerBottom);
      for (const label of labels) {
        const rect = label.getBoundingClientRect();
        context.rect((rect.left - bounds.left - 6) * units, (rect.top - bounds.top - 3) * units,
          (rect.width + 12) * units, (rect.height + 6) * units);
      }
      context.clip('evenodd');
      renderConfettiFrame(context, time, frames, heldShapes);
      context.restore();
    }
    function refreshRest() {
      if (resting) render(duration);
    }
    function draw(now) {
      started ??= now;
      const time = Math.min(duration, (now - started) / 1000);
      render(time);
      resting = time >= duration;
      if (!resting) frameRequest = requestAnimationFrame(draw);
    }
    window.addEventListener('resize', refreshRest);
    if (resting) render(duration);
    else {
      render(0);
      frameRequest = requestAnimationFrame(draw);
    }
  }

  function renderMode() {
    const mode = completed ? 'completed' : shoppingState.mode;
    const started = !completed && shoppingState.started;
    screen.classList.toggle('started', started);
    screen.classList.toggle('completed', completed);
    screen.classList.toggle('with-offer', mode === 'banner');
    document.querySelectorAll('.purchases, .wheel-progress').forEach(el => el.hidden = !started);
    document.querySelectorAll('.active-copy').forEach(el => el.hidden = !(started || completed));
    document.querySelectorAll('.wheel-banner, .wheel-period, .wheel-intro').forEach(el => el.hidden = completed);
    document.querySelectorAll('.wheel-completed-label, .wheel-prize').forEach(el => el.hidden = !completed);
    document.querySelector('.samokat').hidden = mode !== 'banner';
    actions.hidden = completed;
    start.hidden = started || completed;
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
  }
  function selectMode(mode) {
    const wasStarted = !completed && shoppingState.started;
    completed = mode === 'completed';
    if (!completed) shoppingState.setMode(mode);
    renderMode();
    const url = new URL(location.href);
    if (completed) {
      url.searchParams.set('completed', '1');
      url.searchParams.delete('started');
      playConfetti();
    } else {
      url.searchParams.delete('completed');
      url.searchParams.set('started', shoppingState.started ? '1' : '0');
      cancelConfetti?.();
      if (!wasStarted && shoppingState.started) revealShoppingProgress(progress);
    }
    if (mode === 'banner') url.searchParams.set('banner', '1');
    else url.searchParams.delete('banner');
    history.replaceState(history.state, '', url);
    window.scrollTo(0, 0);
  }
  for (const button of buttons) {
    button.addEventListener('click', () => selectMode(button.dataset.mode));
  }
  start.addEventListener('click', () => {
    selectMode('active');
    hero.setAttribute('tabindex', '-1');
    hero.focus({ preventScroll: true });
  });
  const query = new URLSearchParams(location.search);
  if (query.get('started') === '0') shoppingState.setMode('initial');
  if (query.get('started') === '1') shoppingState.setMode(query.get('banner') === '1' ? 'banner' : 'active');
  renderMode();
  if (completed) playConfetti();
  window.addEventListener('pagehide', () => cancelConfetti?.());
  window.addEventListener('pageshow', event => {
    renderMode();
    if (event.persisted && completed) playConfetti();
  });
  motionPreference.addEventListener('change', () => {
    if (completed && motionPreference.matches) playConfetti();
  });
})();
