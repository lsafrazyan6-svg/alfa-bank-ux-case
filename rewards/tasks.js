(() => {
  const train = document.querySelector('.train');
  const header = document.querySelector('.tasks-header');
  const promo = document.querySelector('.tasks-promo');
  function syncHeader() {
    const light = promo.getBoundingClientRect().bottom <= header.offsetHeight / 2;
    if (header.classList.contains('is-light') === light) return;
    header.classList.toggle('is-light', light);
    window.dispatchEvent(new Event('task-header-change'));
  }
  syncHeader();
  window.addEventListener('scroll', syncHeader, { passive: true });
  window.addEventListener('pageshow', syncHeader);
  new ResizeObserver(syncHeader).observe(promo);

  const cards = [...document.querySelectorAll('.task-card')];
  const title = card => card.querySelector('h2').innerText.replace(/\s+/g, ' ');
  const art = card => card.querySelector('img:not(.task-period img)');
  const action = card => card.querySelector('.task-action');

  const shopping = document.querySelector('[data-key="shopping"]');
  mountShoppingCard(shopping);

  const tasks = [train, ...cards];
  for (const card of cards.filter(item => item.dataset.goal)) {
    const { key, goal, unit } = card.dataset;
    const storageKey = key + '-started';
    const start = card.querySelector('.shopping-start');
    const meter = document.createElement('div');
    meter.className = 'task-meter';
    meter.tabIndex = -1;
    const segments = document.createElement('div');
    segments.className = 'task-segments';
    segments.setAttribute('aria-hidden', 'true');
    for (let index = 0; index < Number(goal); index++) {
      segments.append(document.createElement('span'));
    }
    meter.append(segments, '0 из ' + goal + ' ' + unit);
    function sync() {
      if (sessionStorage.getItem(storageKey) === '1') start.replaceWith(meter);
      else meter.replaceWith(start);
    }
    start.addEventListener('click', () => {
      sessionStorage.setItem(storageKey, '1');
      sync();
      meter.classList.add('show-task-progress');
      (action(card) || meter).focus({ preventScroll: true });
    });
    sync();
    window.addEventListener('pageshow', sync);
  }
  function openTask(card) {
    const link = action(card);
    if (link) link.click();
    else card.scrollIntoView({ block: 'center' });
  }
  const detail = new URLSearchParams(location.search).get('task');
  const target = cards.find(item => item.dataset.key === detail);
  if (target && !document.documentElement.classList.contains('iphone-preview')) openTask(target);
  const search = document.querySelector('.task-search');
  const input = search.querySelector('input');
  const results = search.querySelector('.search-results');
  const normalize = text => text.toLowerCase().replace(/\s+/g, ' ').replaceAll('ё','е');
  function filter() {
    results.replaceChildren();
    for (const card of tasks) {
      const text = title(card) + ' ' + (card.querySelector('.task-condition')?.textContent || '');
      if (!normalize(text).includes(normalize(input.value.trim()))) continue;
      const result = document.createElement('button');
      result.append(art(card).cloneNode(), title(card));
      result.onclick = () => {
        search.close();
        openTask(card);
      };
      results.append(result);
    }
    if (!results.childElementCount) results.textContent = 'Ничего не нашли';
  }
  document.querySelector('.tasks-search').onclick = () => {
    input.value = '';
    filter();
    search.showModal();
  };
  input.oninput = filter;
})();
