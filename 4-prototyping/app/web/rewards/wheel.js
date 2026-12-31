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
    // Phase, arc and reach are staggered so the curl silhouettes separate as the burst opens.
    const ribbons = [
      { angle: -1.27, reach: 208, length: 58, bend: 1.21, phase: 1.3, color: colors[0] },
      { angle: -.52, reach: 232, length: 54, bend: -.95, phase: 2.8, color: colors[1] },
      { angle: 2.73, reach: 225, length: 56, bend: 1.37, phase: 1.7, color: colors[2] },
      { angle: 1.33, reach: 200, length: 45, bend: 1.18, phase: 1.1, color: colors[3] },
      { angle: -2.62, reach: 153, length: 32, bend: -.66, phase: .5, color: colors[4] },
      { angle: 2.02, reach: 194, length: 52, bend: -1.27, phase: 2, color: colors[5] },
      { angle: .69, reach: 228, length: 64, bend: .95, phase: 3.5, color: colors[6] },
    ].map((ribbon, index) => ({
      ...ribbon, shape: 'ribbon', delay: .069 + index * .006, width: index === 4 ? 3.4 : 4.3
    }));
    // The paper shares the source point and is seeded for repeatable takes and replays.
    const papers = Array.from({ length: 19 }, (_, index) => {
      const phase = index * 2.39996;
      return {
        phase,
        angle: phase + .26 * Math.sin(index * 1.21),
        reach: 91 + (index * 67 % 132),
        length: 6 + (index * 7 % 9),
        width: 4 + (index * 3 % 6),
        delay: .036 + (index * 7 % 57) / 1000,
        shape: ['paper', 'oval', 'triangle'][index % 3],
        color: colors[(index * 3 + 1) % colors.length],
      };
    });
    return [...ribbons, ...papers];
  }

  function drawRibbon(context, particle, age, opening) {
    const length = particle.length * opening * (1 - .42 * Math.min(1, age));
    const phase = particle.phase + age * 6.8;
    const bend = particle.bend * (.78 + .24 * Math.sin(phase));
    const halfWidth = particle.width * opening / 2;
    const segments = 18;

    function edgePoint(index, edge) {
      const t = index / segments;
      const curve = t * 3.7 + phase;
      const x = (t - .5) * length;
      const y = bend * length * (.22 * Math.sin(curve) + .13 * Math.sin(t * 7 - phase));
      const slope = bend * (.814 * Math.cos(curve) + .91 * Math.cos(t * 7 - phase));
      const width = halfWidth * (.66 + .34 * Math.cos(t * 4 + phase) ** 2);
      const normal = width * edge / Math.hypot(1, slope);
      return [x - slope * normal, y + normal];
    }

    context.moveTo(...edgePoint(0, 1));
    for (let index = 1; index <= segments; index++) context.lineTo(...edgePoint(index, 1));
    for (let index = segments; index >= 0; index--) context.lineTo(...edgePoint(index, -1));
    context.closePath();
  }

  function drawParticle(context, particle, time) {
    const age = time - particle.delay;
    if (age <= 0) return;
    const opening = Math.min(1, age / .13);
    const outward = 1 - Math.exp(-2.4 * age);
    const sideDrift = 13 * age * Math.sin(particle.phase + 5 * age);
    const distance = particle.reach * outward;
    const x = 201 + Math.cos(particle.angle) * distance + sideDrift;
    const y = 162 + Math.sin(particle.angle) * distance + 91 * age ** 2;
    const ribbon = particle.shape === 'ribbon';
    const fade = Math.max(0, Math.min(1, (1.36 - age) / .32));
    if (fade === 0) return;

    context.save();
    context.translate(x, y);
    context.rotate(ribbon
      ? particle.angle + .4 * Math.sin(particle.phase + 4 * age)
      : particle.phase + (3.2 + Math.sin(particle.phase) * 6) * age);
    context.globalAlpha = fade * Math.min(1, age / .034);
    context.fillStyle = particle.color;
    context.beginPath();
    if (ribbon) {
      drawRibbon(context, particle, age, opening);
    } else {
      const halfLength = particle.length * opening / 2;
      const halfWidth = particle.width * opening * (.20 + .80 * Math.abs(Math.cos(particle.phase + 12 * age))) / 2;
      if (particle.shape === 'oval') {
        context.ellipse(0, 0, halfLength, halfWidth, 0, 0, 2 * Math.PI);
      } else if (particle.shape === 'triangle') {
        context.moveTo(-halfLength, -halfWidth);
        context.lineTo(halfLength, 0);
        context.lineTo(-halfLength * .65, halfWidth);
        context.closePath();
      } else {
        context.rect(-halfLength, -halfWidth, halfLength * 2, halfWidth * 2);
      }
    }
    context.fill();
    context.restore();
  }

  function playConfetti() {
    cancelConfetti?.();
    if (motionPreference.matches) return;
    const context = confetti.getContext('2d');
    if (!context) return;

    // Original vector shapes, with movement referenced from Confetti loop by risezq.
    // https://rive.app/community/files/15365-29007-confetti-loop/
    const particles = confettiParticles();
    const designWidth = 402;
    const duration = 1.47;
    let frameRequest;
    let started;
    confetti.hidden = false;
    cancelConfetti = () => {
      cancelAnimationFrame(frameRequest);
      confetti.hidden = true;
      cancelConfetti = undefined;
    };
    function draw(now) {
      started ??= now;
      const time = (now - started) / 1000;
      if (time >= duration) {
        cancelConfetti();
        return;
      }
      const resolution = Math.round(confetti.getBoundingClientRect().width * window.devicePixelRatio);
      if (resolution && confetti.width !== resolution) {
        confetti.width = resolution;
        confetti.height = resolution;
      }
      const scale = confetti.width / designWidth;
      context.setTransform(scale, 0, 0, scale, 0, 0);
      context.clearRect(0, 0, designWidth, designWidth);
      for (const particle of particles) drawParticle(context, particle, time);
      frameRequest = requestAnimationFrame(draw);
    }
    frameRequest = requestAnimationFrame(draw);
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
    if (motionPreference.matches) cancelConfetti?.();
  });
})();
