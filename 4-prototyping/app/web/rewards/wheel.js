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

  function confettiParticles() {
    const colors = ['#FF0D46', '#4DBCF5', '#FFC000', '#FF641A', '#A1F83D', '#5138EF', '#F394E4'];
    const ribbons = [
      { x: 228, length: 76, turn: 4.9, rest: [238, 92, -.83] },
      { x: 325, length: 69, turn: -2.1, rest: [351, 120, -.48] },
      { x: 76, length: 73, turn: 3.6, rest: [77, 142, 2.89] },
      { x: 397, length: 61, turn: 5.6, rest: [391, 254, -1.2] },
      { x: 3, length: 58, turn: -2.55, rest: [9, 203, -.79] },
      { x: 150, length: 74, turn: -4.7, rest: [134, 220, .32] },
      { x: 281, length: 78, turn: -2.8, rest: [273, 209, .77] },
      { x: 118, length: 67, turn: 5.1 },
      { x: 208, length: 72, turn: -2.28 },
      { x: 353, length: 65, turn: 4.1 },
    ].map((ribbon, index) => ({
      ...ribbon,
      delay: .025 + (index * 117 % 415) / 1000,
      phase: index * 2.39996,
      width: 2.4 + (index % 3) * .33,
      color: colors[index % colors.length],
    }));
    const paperRest = [
      [28, 61, .32], [135, 85, -.69], [314, 65, -.51], [174, 112, .22], [288, 105, -.34],
      [3, 119, .81], [109, 113, -.3], [391, 83, .65], [26, 165, -.8], [139, 155, .51],
      [204, 147, 1.12], [291, 154, -.34], [400, 160, .31], [63, 193, 1.13], [179, 191, -.46],
      [338, 186, .81], [47, 232, -.42], [216, 229, .21], [326, 233, -.6], [14, 273, .61],
      [86, 265, -.58], [329, 277, .31], [384, 303, -.78], [11, 320, .95], [399, 333, -.82],
      [63, 356, .62], [121, 373, -.52], [231, 367, .31], [318, 375, -.38],
    ];
    const papers = Array.from({ length: 40 }, (_, index) => {
      const rest = paperRest[index];
      const reach = (index * 67 % 40) - 20;
      return {
        x: rest ? rest[0] + reach : (index * 127 % 414) - 6,
        phase: index * 2.39996,
        length: 4.4 + (index * 7 % 9) * .58,
        width: 2.8 + (index * 3 % 7) * .38,
        delay: (index * 79 % 530) / 1000,
        color: colors[(index * 3 + 1) % colors.length],
        rest,
      };
    });
    return [...ribbons, ...papers];
  }

  function drawRibbon(context, particle, progress) {
    const segments = 26;
    const unfurl = Math.sin(Math.PI * progress) * (1 - progress);
    const turn = particle.turn * (.72 + .28 * progress)
      + 3.1 * unfurl * Math.sin(particle.phase + progress * Math.PI * 2);
    const step = particle.length * (.72 + .28 * progress) / segments;
    const points = [[0, 0]];
    let x = 0;
    let y = 0;
    for (let index = 1; index <= segments; index++) {
      const fraction = (index - .5) / segments;
      const tangent = turn * (fraction ** 1.58 - .33);
      x += Math.cos(tangent) * step;
      y += Math.sin(tangent) * step;
      points.push([x, y]);
    }
    const [centerX, centerY] = points[Math.floor(segments / 2)];
    context.moveTo(-centerX, -centerY);
    for (const [pointX, pointY] of points.slice(1)) context.lineTo(pointX - centerX, pointY - centerY);
    context.strokeStyle = particle.color;
    context.lineWidth = particle.width;
    context.stroke();
  }

  function drawParticle(context, particle, time) {
    const age = time - particle.delay;
    if (age <= 0) return;
    const ribbon = Boolean(particle.turn);
    const [destinationX, destinationY, destinationRotation] = particle.rest
      || [particle.x + 14 * Math.sin(particle.phase), 449, 0];
    const fallTime = particle.rest
      ? .68 + destinationY * .00265 + .19 * (.5 + .5 * Math.cos(particle.phase))
      : 1.21 + .44 * (.5 + .5 * Math.sin(particle.phase));
    const progress = Math.min(1, age / fallTime);
    if (progress === 1 && !particle.rest) return;
    // Most of the drop is linear, with the final stretch decelerating into place.
    const fall = particle.rest && progress > .7
      ? 1 - (1 - progress) ** 2 / .51
      : progress / (particle.rest ? .85 : 1);
    const startY = ribbon ? -29 : -12;
    const sway = Math.sin(Math.PI * progress) * Math.sin(particle.phase + progress * Math.PI * 2);
    const x = particle.x + (destinationX - particle.x) * progress + sway * (ribbon ? 17 : 12);
    const y = startY + (destinationY - startY) * fall;
    const turn = ribbon
      ? .57 * Math.sin(particle.phase + age * 3.8)
      : particle.phase + age * (4.2 + Math.sin(particle.phase) * 2.5);
    const rotation = destinationRotation + turn * (particle.rest ? 1 - progress : 1);

    context.save();
    context.translate(x, y);
    context.rotate(rotation);
    context.beginPath();
    if (ribbon) {
      drawRibbon(context, particle, progress);
    } else {
      const halfLength = particle.length / 2;
      const tumble = .42 + .58 * Math.abs(Math.cos(particle.phase + age * 12));
      const halfWidth = particle.width * (particle.rest ? tumble + (.82 - tumble) * progress : tumble) / 2;
      context.fillStyle = particle.color;
      context.rect(-halfLength, -halfWidth, halfLength * 2, halfWidth * 2);
      context.fill();
    }
    context.restore();
  }

  function playConfetti() {
    cancelConfetti?.();
    const context = confetti.getContext('2d');
    if (!context) return;

    // Original vector shapes based on the supplied downward-shower reference.
    const particles = confettiParticles();
    const designWidth = 402;
    const duration = 2.4;
    const timeScale = Math.min(1, Math.max(.75, hero.getBoundingClientRect().height / 391));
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
      for (const particle of particles) drawParticle(context, particle, time);
      context.restore();
    }
    function refreshRest() {
      if (resting) render(duration);
    }
    function draw(now) {
      started ??= now;
      const time = Math.min(duration, (now - started) / (1000 * timeScale));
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
