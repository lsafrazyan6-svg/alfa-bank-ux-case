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
      { angle: -1.27, reach: 208, length: 70, bend: 1.21, phase: 1.3, color: colors[0], rest: [239, 102, -.83] },
      { angle: -.52, reach: 232, length: 65, bend: -.95, phase: 2.8, color: colors[1], rest: [327, 141, -.48] },
      { angle: 2.73, reach: 225, length: 67, bend: 1.37, phase: 1.7, color: colors[2], rest: [96, 154, 2.89] },
      { angle: 1.33, reach: 200, length: 54, bend: 1.18, phase: 1.1, color: colors[3] },
      { angle: -2.62, reach: 153, length: 38, bend: -.66, phase: .5, color: colors[4] },
      { angle: 2.02, reach: 194, length: 62, bend: -1.27, phase: 2, color: colors[5], rest: [145, 206, .24] },
      { angle: .69, reach: 228, length: 77, bend: .95, phase: 3.5, color: colors[6], rest: [258, 195, .76] },
    ].map((ribbon, index) => ({
      ...ribbon, shape: 'ribbon', delay: .069 + index * .006, width: index === 4 ? 5.6 : 7.5
    }));
    // The paper shares the source point and is seeded for repeatable takes and replays.
    const paperRest = {
      0: [84, 96, .31],
      1: [170, 122, -.69],
      2: [307, 192, -.53],
      3: [94, 200, -.36],
      5: [258, 142, 1.13],
      6: [207, 203, -.46],
    };
    const papers = Array.from({ length: 19 }, (_, index) => {
      const phase = index * 2.39996;
      return {
        phase,
        angle: phase + .26 * Math.sin(index * 1.21),
        reach: 91 + (index * 67 % 132),
        length: 11 + (index * 7 % 10),
        width: 7 + (index * 3 % 8),
        delay: .036 + (index * 7 % 57) / 1000,
        shape: ['paper', 'oval', 'triangle'][index % 3],
        color: colors[(index * 3 + 1) % colors.length],
        rest: paperRest[index],
      };
    });
    return [...ribbons, ...papers];
  }

  function drawRibbon(context, particle, length, phase, opening) {
    const bend = particle.bend * (.78 + .24 * Math.sin(phase));
    const halfWidth = particle.width * opening / 2;
    const segments = 18;

    function edgePoint(index, edge) {
      const t = index / segments;
      const curve = t * 3.7 + phase;
      const x = (t - .5) * length;
      const y = bend * length * (.22 * Math.sin(curve) + .13 * Math.sin(t * 7 - phase));
      const slope = bend * (.814 * Math.cos(curve) + .91 * Math.cos(t * 7 - phase));
      const width = halfWidth * (.8 + .2 * Math.cos(t * 4 + phase) ** 2);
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
    let x = 201 + Math.cos(particle.angle) * distance + sideDrift;
    let y = 162 + Math.sin(particle.angle) * distance + 91 * age ** 2;
    const ribbon = particle.shape === 'ribbon';
    const fade = particle.rest ? 1 : Math.max(0, Math.min(1, (1.36 - age) / .32));
    if (fade === 0) return;
    let rotation = ribbon
      ? particle.angle + .4 * Math.sin(particle.phase + 4 * age)
      : particle.phase + (3.2 + Math.sin(particle.phase) * 6) * age;
    let twist = age;
    let size = 1 - .42 * Math.min(1, age);

    if (particle.rest) {
      const [restX, restY, restRotation] = particle.rest;
      const settle = Math.min(1, age / .97);
      const progress = 1 - (1 - settle) ** 4;
      const flutter = Math.sin(settle * 2 * Math.PI) * (1 - settle) ** 2;
      x = 201 + (restX - 201) * progress + 24 * flutter * Math.sin(particle.phase);
      y = 162 + (restY - 162) * progress - 44 * Math.sin(Math.PI * settle) * (1 - settle);
      rotation = restRotation + (rotation - restRotation) * (1 - settle) ** 2;
      twist = .36 * progress + .17 * flutter;
      size = 1 - .12 * progress;
    }

    context.save();
    context.translate(x, y);
    context.rotate(rotation);
    context.globalAlpha = fade * Math.min(1, age / .034);
    context.fillStyle = particle.color;
    context.beginPath();
    if (ribbon) {
      drawRibbon(context, particle, particle.length * opening * size, particle.phase + twist * 6.8, opening);
    } else {
      const halfLength = particle.length * opening / 2;
      const halfWidth = particle.width * opening * (.36 + .64 * Math.abs(Math.cos(particle.phase + 12 * twist))) / 2;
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
    const context = confetti.getContext('2d');
    if (!context) return;

    // Original vector shapes, with movement referenced from Confetti loop by risezq.
    // https://rive.app/community/files/15365-29007-confetti-loop/
    const particles = confettiParticles();
    const designWidth = 402;
    const duration = 1.47;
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
      const resolution = Math.round(confetti.getBoundingClientRect().width * window.devicePixelRatio);
      if (resolution && confetti.width !== resolution) {
        confetti.width = resolution;
        confetti.height = resolution;
      }
      const scale = confetti.width / designWidth;
      context.setTransform(scale, 0, 0, scale, 0, 0);
      context.clearRect(0, 0, designWidth, designWidth);
      for (const particle of particles) drawParticle(context, particle, time);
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
