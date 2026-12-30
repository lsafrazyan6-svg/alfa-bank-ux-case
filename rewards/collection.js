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
  const requested = new URLSearchParams(location.search).get('empty');
  const key = 'alfa-rewards-empty';
  const explicit = requested === '0' || requested === '1';
  const selected = explicit ? requested : sessionStorage.getItem(key);
  const query = selected === null ? '' : '?empty=' + selected;
  const preview = document.querySelector('[data-rewards-preview]');
  const collection = document.querySelector('[data-rewards-collection]');

  function renderAwards(list, compact) {
    const format = new Intl.DateTimeFormat('ru-RU', { month: 'long', timeZone: 'UTC' });
    for (const [icon, title, month] of awards) {
      const item = document.createElement('li');
      const image = document.createElement('img');
      image.src = 'rewards/achievements/' + icon + '.webp';
      image.alt = '';
      image.draggable = false;
      const label = document.createElement('span');
      label.textContent = title;
      if (compact) {
        const link = document.createElement('a');
        link.href = 'rewards.html?empty=0';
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
    if (selected === '1') {
      preview.insertAdjacentHTML('beforeend', `
        <a class="rewards-hint" href="rewards.html${query}">
          <span>Выполняйте задания, и ваши награды появятся здесь</span>
          <img src="rewards/trophy.webp" width="72" height="72" alt="">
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
    const tasks = document.querySelector('.rewards-screen .tasks');
    const back = document.querySelector('.rewards-screen .back');
    const emptyView = collection.querySelector('.rewards-empty');
    const options = document.querySelectorAll('.reward-mode button');
    const search = document.querySelector('.rewards-search');
    const filter = document.querySelector('#reward-filter');
    const noResults = collection.querySelector('.no-results');
    renderAwards(grid, false);

    function applyFilter() {
      const query = filter.value.trim().toLowerCase().replaceAll('ё', 'е');
      for (const item of grid.children) {
        item.hidden = !item.querySelector('span').textContent.toLowerCase().replaceAll('ё', 'е').includes(query);
      }
      noResults.hidden = !emptyView.hidden || Boolean(grid.querySelector('li:not([hidden])'));
      grid.hidden = !emptyView.hidden || !noResults.hidden;
      collection.scrollTop = 0;
    }

    function toggleSearch(open) {
      filter.hidden = !open;
      search.setAttribute('aria-expanded', String(open));
      filter.value = '';
      if (open) filter.focus();
      applyFilter();
    }
    filter.addEventListener('input', applyFilter);
    filter.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        toggleSearch(false);
        search.focus();
      }
    });
    search.addEventListener('click', () => toggleSearch(filter.hidden));

    function showMode(value, save) {
      const empty = value === '1';
      for (const option of options) {
        option.setAttribute('aria-pressed', String(option.dataset.empty === value));
      }
      emptyView.hidden = !empty;
      toggleSearch(false);
      if (save) {
        sessionStorage.setItem(key, value);
        const url = new URL(location.href);
        url.searchParams.set('empty', value);
        history.replaceState(history.state, '', url);
      }
      tasks.href = back.href = 'tasks.html' + (save ? '?empty=' + value : query);
    }
    showMode(selected ?? '1', explicit);
    for (const option of options) {
      option.addEventListener('click', () => showMode(option.dataset.empty, true));
    }

    // При совпадении состояния возвращаемся к прежней позиции в списке.
    back.addEventListener('click', event => {
      if (document.referrer !== back.href || history.length <= 1) return;
      event.preventDefault();
      history.back();
    });
  }

  if (preview && !explicit) {
    window.addEventListener('pageshow', event => {
      if (event.persisted && selected !== sessionStorage.getItem(key)) location.reload();
    });
  }
})();
