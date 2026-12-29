(() => {
  const back = document.querySelector('.back');
  if (document.referrer.split('?')[0] === back.href && history.length > 1) {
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
  function syncStart() {
    if (sessionStorage.getItem('shopping-started')) start.textContent = 'К заданию';
  }
  start.addEventListener('click', () => sessionStorage.setItem('shopping-started', '1'));
  window.addEventListener('pageshow', syncStart);
})();
