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
  const action = card => card.querySelector('.task-action, .tasks-promo-action');

  const shopping = document.querySelector('[data-key="shopping"]');
  const condition = shopping.querySelector('.task-condition');
  const initialCondition = condition.textContent;
  function syncShopping() {
    const started = shoppingState.started;
    condition.textContent = started ? shoppingState.summary : initialCondition;
  }
  syncShopping();
  window.addEventListener('pageshow', syncShopping);

  const sheet = document.querySelector('.task-sheet');
  const submit = sheet.querySelector('.sheet-submit');
  const poison = document.querySelector('[data-key="poison"]');
  function showDetails(card) {
    const canStart = card === poison && !sessionStorage.getItem('poison-started');
    sheet.querySelector('.sheet-art').src = art(card).src;
    sheet.querySelector('h2').textContent = title(card);
    sheet.querySelector('.task-period').textContent = card.querySelector('.task-period').textContent.trim();
    sheet.querySelector('.task-condition').textContent = card.querySelector('.task-condition')?.textContent || '';
    submit.textContent = canStart ? 'Начать задание' : 'К заданиям';
    submit.onclick = () => {
      if (canStart) {
        sessionStorage.setItem('poison-started', '1');
      }
      sheet.close();
    };
    sheet.showModal();
  }
  const tasks = [train, ...cards];
  for (const card of tasks) {
    if (!action(card).href) action(card).addEventListener('click', () => showDetails(card));
  }
  const detail = new URLSearchParams(location.search).get('task');
  if (['poison', 'food'].includes(detail) && !document.documentElement.classList.contains('iphone-preview')) {
    const card = cards.find(item => item.dataset.key === detail);
    card.scrollIntoView({ block: 'center' });
    showDetails(card);
  }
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
        if (action(card).href) action(card).click();
        else showDetails(card);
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
