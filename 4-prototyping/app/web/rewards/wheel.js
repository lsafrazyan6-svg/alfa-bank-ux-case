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
  const confettiColors = ['#FF641A', '#5138EF', '#A1F83D', '#F394E4'];
  const finishRibbons = new Map([
    [-1, { width: 7.3, start: [-35, 41], curves: [[-31, 14, -9, -11, 17, -17], [29, -21, 39, -21, 49, -18]],
      startAngle: -.14, restAngle: .61, drift: 18, sideways: 1.63 }],
    [-2, { width: 7.8, start: [-41.2, 8.8], curves: [[-26.5, 29.1, -6.6, 25.7, 3.9, 10.3],
      [17, -7.3, 6.9, -35.1, 16.8, -36.8], [23.7, -37.8, 30.5, -23.5, 34.8, -15.8]],
      startAngle: .18, restAngle: -.54, drift: -23, sideways: .85 }],
  ]);
  let completed = new URLSearchParams(location.search).get('completed') === '1';
  let cancelConfetti;
  bar.max = shoppingState.goal;
  bar.value = shoppingState.amount;
  bar.setAttribute('aria-valuetext', shoppingState.summary);
  progress.querySelector('.current-amount').textContent = shoppingState.currentLabel;
  progress.querySelector('.target-amount').textContent = shoppingState.targetLabel;

  function drawSmoothRibbon(context, points) {
    const count = points.length;
    const pointAt = index => points[(index + count) % count];
    const weights = [1, 6, 15, 20, 15, 6, 1];
    // Square-cut ends have sharply angled corners. Keep those points and
    // smooth the lower-amplitude changes along the extracted ribbon edge.
    const corners = points.map(([x, y], index) => {
      const [beforeX, beforeY] = pointAt(index - 1);
      const [afterX, afterY] = pointAt(index + 1);
      const inX = x - beforeX, inY = y - beforeY;
      const outX = afterX - x, outY = afterY - y;
      const isConvex = inX * outY - inY * outX > 0;
      if (!isConvex || inX * outX + inY * outY > .22 * Math.hypot(inX, inY) * Math.hypot(outX, outY)) return false;
      const [earlierX, earlierY] = pointAt(index - 2);
      const [laterX, laterY] = pointAt(index + 2);
      const chordInX = x - earlierX, chordInY = y - earlierY;
      const chordOutX = laterX - x, chordOutY = laterY - y;
      return chordInX * chordOutX + chordInY * chordOutY
        < .25 * Math.hypot(chordInX, chordInY) * Math.hypot(chordOutX, chordOutY);
    });
    const curve = points.map((point, index) => {
      if (corners[index]) return point;
      const samples = Array(7).fill(point);
      for (const direction of [-1, 1]) {
        let position = index + direction;
        for (let step = 1; step <= 3; step++) {
          samples[3 + direction * step] = pointAt(position);
          if (!corners[(position + count) % count]) position += direction;
        }
      }
      return point.map((_, axis) => weights.reduce((sum, weight, i) => sum + weight * samples[i][axis], 0) / 64);
    });
    context.moveTo(...curve[0]);
    for (let index = 0; index < count; index++) {
      const next = (index + 1) % count;
      const [x0, y0] = curve[(index - 1 + count) % count];
      const [x1, y1] = curve[index];
      const [x2, y2] = curve[next];
      const [x3, y3] = curve[(index + 2) % count];
      const startX = corners[index] ? (x2 - x1) / 3 : (x2 - x0) / 6;
      const startY = corners[index] ? (y2 - y1) / 3 : (y2 - y0) / 6;
      const endX = corners[next] ? (x2 - x1) / 3 : (x3 - x1) / 6;
      const endY = corners[next] ? (y2 - y1) / 3 : (y3 - y1) / 6;
      context.bezierCurveTo(x1 + startX, y1 + startY, x2 - endX, y2 - endY, x2, y2);
    }
  }

  function drawFinishingRibbon(context, ribbon, color, x, y, rotation) {
    context.save();
    context.translate(x, y);
    context.rotate(rotation);
    context.beginPath();
    context.moveTo(...ribbon.start);
    for (const controls of ribbon.curves) context.bezierCurveTo(...controls);
    context.strokeStyle = color;
    context.lineWidth = ribbon.width;
    context.lineCap = 'butt';
    context.stroke();
    context.restore();
  }

  function drawConfettiShape(context, shape, next, blend, dx = 0, dy = 0, rotation = 0) {
    const x = shape[2] + dx + (next[2] - shape[2]) * blend;
    const y = shape[3] + dy + (next[3] - shape[3]) * blend;
    const color = confettiColors[shape[1]];
    const arc = finishRibbons.get(shape[0]);
    if (arc) {
      drawFinishingRibbon(context, arc, color, x, y, rotation);
      return;
    }
    context.beginPath();
    for (let loop = 4; loop < shape.length; loop++) {
      const path = shape[loop];
      const following = next[loop]?.length === path.length ? next[loop] : path;
      const points = [];
      for (let index = 0; index < path.length; index += 2) {
        const pointX = x + (path[index] + (following[index] - path[index]) * blend) / 2;
        const pointY = y + (path[index + 1] + (following[index + 1] - path[index + 1]) * blend) / 2;
        points.push([pointX, pointY]);
      }
      if (path.length >= 120) {
        drawSmoothRibbon(context, points);
      } else {
        context.moveTo(...points[0]);
        for (let index = 1; index < points.length; index++) context.lineTo(...points[index]);
      }
      context.closePath();
    }
    context.fillStyle = color;
    context.fill('evenodd');
  }

  function straightenPaper(shape) {
    const path = shape[4];
    const points = [];
    let xx = 0, yy = 0, xy = 0;
    for (let index = 0; index < path.length; index += 2) {
      const x = path[index], y = path[index + 1];
      points.push([x, y]);
      xx += x * x;
      yy += y * y;
      xy += x * y;
    }
    const angle = Math.atan2(2 * xy, xx - yy) / 2;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const along = points.map(([x, y]) => x * cos + y * sin);
    const across = points.map(([x, y]) => y * cos - x * sin);
    const halfLength = (Math.max(...along) - Math.min(...along)) / 2;
    const halfWidth = (Math.max(...across) - Math.min(...across)) / 2;
    const corners = [[-halfLength, -halfWidth], [halfLength, -halfWidth],
      [halfLength, halfWidth], [-halfLength, halfWidth]];
    const longSide = Math.max(2, Math.min(points.length / 2 - 2,
      Math.round(points.length / 2 * halfLength / (halfLength + halfWidth))));
    const shortSide = points.length / 2 - longSide;
    const outline = corners.flatMap(([x, y], index) => {
      const [nextX, nextY] = corners[(index + 1) % 4];
      const count = index % 2 === 0 ? longSide : shortSide;
      return Array.from({ length: count }, (_, step) => {
        const u = x + (nextX - x) * step / count;
        const v = y + (nextY - y) * step / count;
        return [u * cos - v * sin, u * sin + v * cos];
      });
    });

    // Keep corresponding vertices paired through the last part of the fall.
    let bestOffset = 0, bestDistance = Infinity;
    for (let offset = 0; offset < outline.length; offset++) {
      const distance = points.reduce((sum, [x, y], index) => {
        const [u, v] = outline[(index + offset) % outline.length];
        return sum + (x - u) ** 2 + (y - v) ** 2;
      }, 0);
      if (distance < bestDistance) {
        bestOffset = offset;
        bestDistance = distance;
      }
    }
    return [...shape.slice(0, 4), [...outline.slice(bestOffset), ...outline.slice(0, bestOffset)].flat()];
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

    // Shapes either settle from a tracked position or enter from behind the
    // header as part of the trailing wave. Both coast continuously into place.
    for (const [start, dx, dy, shape, duration, finalShape] of heldShapes.values()) {
      if (framePosition < start) continue;
      const travel = 1 - (1 - Math.min(1, (framePosition - start) / duration)) ** 3;
      const ribbon = finishRibbons.get(shape[0]);
      const drift = Math.sin(Math.PI * travel) * (ribbon?.drift || 0);
      const sideways = travel ** (ribbon?.sideways || 1);
      const rotation = ribbon ? ribbon.startAngle + (ribbon.restAngle - ribbon.startAngle) * travel : 0;
      drawConfettiShape(context, shape, finalShape, travel, dx * sideways + drift, dy * travel, rotation);
    }
  }

  function playConfetti() {
    cancelConfetti?.();
    const context = confetti.getContext('2d');
    if (!context) return;

    const { frames, resting: retained } = shoppingConfettiVectors;
    const heldShapes = new Map(retained.map(([start, dx, dy, shape, duration = 18]) => [
      shape[0], [start, dx, dy, shape, duration, finishRibbons.has(shape[0]) ? shape : straightenPaper(shape)],
    ]));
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
