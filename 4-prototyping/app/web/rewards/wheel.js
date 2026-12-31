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
    const colors = ['#FF641A', '#5138EF', '#A1F83D', '#F394E4'];
    // Each ribbon is drawn in the reference's 440px coordinate space. Keyframes
    // describe its centerline, including the changes between an open bow and a curl.
    const ribbons = [
      { width: 9.8, color: colors[0], frames: [
        [0, 195,-112, 193,-82, 202,-56, 218,-39, 242,-33, 266,-44, 277,-62],
        [.32, 198,-21, 197,22, 208,68, 235,94, 269,101, 296,87, 301,60],
        [.54, 191,166, 178,121, 173,73, 190,39, 224,30, 276,45, 291,95],
        [.77, 175,116, 194,175, 218,224, 252,269, 288,299, 330,313, 370,309],
        [1.03, 303,207, 310,238, 323,268, 343,287, 367,295, 390,285, 391,266],
        [1.4, 326,224, 338,252, 351,274, 371,288, 394,290, 412,278, 402,260],
      ] },
      { width: 9.4, color: colors[1], frames: [
        [0, 469,-73, 444,-60, 425,-43, 411,-18, 395,9, 383,39, 374,70],
        [.32, 471,21, 435,34, 409,54, 386,82, 368,115, 351,157, 340,204],
        [.54, 345,175, 339,215, 337,253, 338,292, 347,328, 363,346, 380,330],
        [.77, 228,319, 259,306, 289,296, 324,294, 354,299, 377,318, 356,347],
        [.99, 268,303, 232,315, 204,331, 181,352, 159,379, 143,413, 132,449],
        [1.22, 145,400, 134,435, 126,473, 123,511, 128,552, 141,585, 162,605],
        [1.53, 186,532, 197,555, 200,583, 186,606, 162,617, 136,610, 112,588],
      ], exits: true },
      { width: 8.1, color: colors[2], frames: [
        [0, -111,115, -79,129, -53,133, -29,129, -5,121, 14,109, 29,95],
        [.32, -16,293, 20,302, 61,297, 101,285, 139,270, 172,250, 193,226],
        [.54, 104,180, 125,158, 149,147, 177,149, 205,169, 206,210, 174,249],
        [.77, 130,156, 104,178, 95,209, 98,245, 111,282, 126,317, 145,344],
        [1.06, 65,191, 41,211, 31,238, 33,269, 46,296, 67,316, 84,329],
        [1.43, 68,206, 41,224, 27,250, 29,278, 39,300, 58,320, 77,333],
      ] },
      { width: 8.2, color: colors[3], frames: [
        [0, -183,-30, -155,-29, -131,-26, -108,-21, -86,-11, -67,2, -52,28],
        [.32, -117,237, -82,247, -58,250, -31,245, -6,235, 3,211, -15,191],
        [.54, -24,393, 6,396, 31,392, 56,380, 73,364, 73,340, 28,313],
        [.77, 64,326, 46,316, 26,315, 11,330, 9,362, 41,419, 92,467],
        [.99, 53,436, 80,461, 112,480, 152,489, 194,493, 232,485, 268,472],
        [1.22, 242,379, 264,370, 284,374, 307,392, 318,423, 290,457, 228,488],
        [1.54, 236,499, 212,492, 192,503, 185,531, 197,558, 225,576, 259,586],
      ], exits: true },
    ];

    // A small number of longer ticks are interleaved with shorter paper cuts.
    const paperRest = [
      [34, 78, .58], [115, 114, -.62], [209, 85, .34], [296, 100, -.52], [405, 122, .74],
      [193, 161, -.28], [283, 143, .62], [355, 171, 1.15], [15, 205, .39], [126, 207, -.4],
      [230, 226, .73], [310, 215, -.58], [429, 204, -.77], [106, 291, -.55], [356, 305, .38],
      [12, 365, .89], [427, 359, -.59], [121, 405, .63], [216, 411, -.58], [329, 396, -.79],
    ];
    const papers = Array.from({ length: 30 }, (_, index) => {
      const rest = paperRest[index];
      const x = rest ? rest[0] + (index * 101 % 96) - 48 : (index * 129 % 446) - 3;
      return {
        x,
        startY: 103 - index * 37 % 173,
        phase: index * 2.39996,
        length: 8 + index * 7 % 11,
        width: 4.7 + index * 3 % 4,
        delay: (index * 73 % 210) / 1000,
        color: colors[index % colors.length],
        rest,
      };
    });
    return { ribbons, papers };
  }

  function drawRibbon(context, ribbon, time) {
    const { frames } = ribbon;
    if (ribbon.exits && time >= frames.at(-1)[0]) return;
    const next = frames.findIndex(frame => frame[0] > time);
    const last = frames.at(-1);
    const from = next < 0 ? last : frames[Math.max(0, next - 1)];
    const to = next < 0 ? last : frames[next];
    const phase = from === to ? 0 : (time - from[0]) / (to[0] - from[0]);
    // Ease to a stop only in the final interval, after the curl has fallen into place.
    const blend = next === frames.length - 1 && !ribbon.exits ? 1 - (1 - phase) ** 2 : phase;
    const points = [];
    for (let index = 1; index < from.length; index += 2) {
      points.push([
        from[index] + (to[index] - from[index]) * blend,
        from[index + 1] + (to[index + 1] - from[index + 1]) * blend,
      ]);
    }
    context.beginPath();
    context.moveTo(...points[0]);
    // Catmull–Rom controls keep the stroke continuous through the sample points.
    for (let index = 0; index < points.length - 1; index++) {
      const [x0, y0] = points[Math.max(0, index - 1)];
      const [x1, y1] = points[index];
      const [x2, y2] = points[index + 1];
      const [x3, y3] = points[Math.min(points.length - 1, index + 2)];
      context.bezierCurveTo(x1 + (x2 - x0) / 6, y1 + (y2 - y0) / 6,
        x2 - (x3 - x1) / 6, y2 - (y3 - y1) / 6, x2, y2);
    }
    context.strokeStyle = ribbon.color;
    context.lineWidth = ribbon.width;
    context.stroke();
  }

  function drawPaper(context, paper, time) {
    // The paper that starts inside the frame is visible before the rest of the band enters.
    const age = Math.max(0, time - paper.delay);
    if (age === 0 && paper.startY < 56) return;
    const [destinationX, destinationY, destinationRotation] = paper.rest
      || [paper.x + 34 * Math.sin(paper.phase), 520, 0];
    const fallTime = paper.rest ? .72 + destinationY * .0017 : 1.24 + .32 * Math.sin(paper.phase) ** 2;
    const progress = Math.min(1, age / fallTime);
    if (progress === 1 && !paper.rest) return;
    const fall = paper.rest && progress > .7 ? 1 - (1 - progress) ** 2 / .51 : progress / (paper.rest ? .85 : 1);
    const sway = Math.sin(Math.PI * progress) * Math.sin(paper.phase + progress * Math.PI * 2);
    const x = paper.x + (destinationX - paper.x) * progress + sway * 17;
    const y = paper.startY + (destinationY - paper.startY) * fall;
    const turn = paper.phase + age * (4.2 + Math.sin(paper.phase) * 2.5);
    const rotation = destinationRotation + turn * (paper.rest ? 1 - progress : 1);
    const tumble = .42 + .58 * Math.abs(Math.cos(paper.phase + age * 12));
    const halfWidth = paper.width * (paper.rest ? tumble + (.82 - tumble) * progress : tumble) / 2;

    context.save();
    context.translate(x, y);
    context.rotate(rotation);
    context.fillStyle = paper.color;
    context.fillRect(-paper.length / 2, -halfWidth, paper.length, halfWidth * 2);
    context.restore();
  }

  function playConfetti() {
    cancelConfetti?.();
    const context = confetti.getContext('2d');
    if (!context) return;

    // Original vector shapes based on the supplied downward-shower reference.
    const { ribbons, papers } = confettiParticles();
    const designWidth = 440;
    const duration = 1.76;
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
      for (const ribbon of ribbons) drawRibbon(context, ribbon, time);
      for (const paper of papers) drawPaper(context, paper, time);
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
