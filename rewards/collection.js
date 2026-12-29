(() => {
  // Порядок и изображения из макетов. Месяцы получения — демонстрационные.
  const awards = [
    ['shopping', 'За покупками', '2026-11'],
    ['coffee', 'Кофеман', '2026-10'],
    ['sport', 'На старте', '2026-09'],
    ['transport', 'Городской пассажир', '2026-08'],
    ['travel', 'В полёте', '2026-07'],
    ['music', 'Меломан', '2026-06'],
  ];
  const empty = new URLSearchParams(location.search).get('empty') === '1';
  const query = empty ? '?empty=1' : '';
  const preview = document.querySelector('[data-rewards-preview]');
  const collection = document.querySelector('[data-rewards-collection]');

  function renderAwards(list, compact) {
    const format = new Intl.DateTimeFormat('ru-RU', { month: 'long', timeZone: 'UTC' });
    for (const [icon, title, month] of awards) {
      const item = document.createElement('li');
      const image = document.createElement('img');
      image.src = 'rewards/achievements/' + icon + '.png';
      image.alt = '';
      image.draggable = false;
      const label = document.createElement('span');
      label.textContent = title;
      if (compact) {
        const link = document.createElement('a');
        link.href = 'rewards.html';
        link.append(image, label);
        item.append(link);
      } else {
        const date = document.createElement('time');
        date.dateTime = month;
        const name = format.format(new Date(month + '-01'));
        date.textContent = name[0].toUpperCase() + name.slice(1) + ' ' + month.slice(0, 4);
        item.append(image, label, date);
      }
      list.append(item);
    }
  }

  // Свайп и трекпад остаются нативными. Для мыши повторяем жест каруселей «Выгоды».
  function enableMouseDrag(row) {
    let drag;
    row.addEventListener('dragstart', event => event.preventDefault());
    row.addEventListener('pointerdown', event => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      drag = { x: event.clientX, left: row.scrollLeft };
    });
    row.addEventListener('pointermove', event => {
      if (!drag || event.pointerType !== 'mouse') return;
      const delta = event.clientX - drag.x;
      if (!row.hasPointerCapture(event.pointerId)) {
        if (Math.abs(delta) < 6) return;
        row.setPointerCapture(event.pointerId);
        row.classList.add('is-dragging');
      }
      row.scrollLeft = drag.left - delta;
    });
    const finish = () => {
      drag = null;
      row.classList.remove('is-dragging');
    };
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture', 'pointerleave']) {
      row.addEventListener(event, finish);
    }
  }

  if (preview) {
    // Заголовок карусели и шеврон из gamification-carousel-title на «Выгоде».
    preview.innerHTML = `
      <h2><a href="rewards.html${query}">Награды<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="currentColor" d="M14 12l-5.5 5.5L10 19l7-7-7-7-1.5 1.5L14 12z"/>
      </svg></a></h2>`;
    if (empty) {
      preview.insertAdjacentHTML('beforeend', `
        <a class="rewards-hint" href="rewards.html${query}">
          <span>Выполняйте задания, и ваши награды появятся здесь</span>
          <img src="rewards/trophy.png" width="72" height="72" alt="">
        </a>`);
    } else {
      const row = document.createElement('ul');
      row.className = 'rewards-row';
      renderAwards(row, true);
      enableMouseDrag(row);
      preview.append(row);
      // Позиция принадлежит этому посещению списка, а не всей сессии.
      if (history.state?.rewardsLeft) row.scrollLeft = history.state.rewardsLeft;
      preview.addEventListener('click', event => {
        if (!event.target.closest('a')) return;
        history.replaceState({ ...history.state, rewardsLeft: row.scrollLeft }, '');
      });
    }
  }

  if (collection) {
    const grid = collection.querySelector('.rewards-grid');
    const tasks = collection.querySelector('.tasks');
    const back = document.querySelector('.rewards-screen .back');
    if (empty) {
      grid.hidden = true;
      collection.querySelector('.rewards-empty').hidden = false;
      tasks.hidden = false;
      tasks.href = back.href = 'tasks.html' + query;
    } else {
      renderAwards(grid, false);
    }
    // Возвращаемся к тому же месту в списке, в том числе после свайпа.
    if (document.referrer === back.href && history.length > 1) {
      back.addEventListener('click', event => {
        event.preventDefault();
        history.back();
      });
    }
  }
})();
