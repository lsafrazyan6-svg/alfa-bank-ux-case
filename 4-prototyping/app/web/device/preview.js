// DOM version of mobile-app/src/mobile/{PhoneFrame,components,geometry}.
(() => {
  const root = document.documentElement;
  // Only fade the app. The desktop bezel and prototype controls stay in place.
  const embedded = window !== top;
  if (embedded || !matchMedia('(min-width: 740px) and (hover: hover) and (pointer: fine)').matches) {
    const enter = () => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const targets = document.querySelectorAll('.wheel-screen, .wheel-actions, .rewards-screen');
      for (const target of targets.length ? targets : [document.body]) {
        target.animate([{ opacity: 0.45 }, { opacity: 1 }], { duration: 210, easing: 'ease-out' });
      }
    };
    if ('onpagereveal' in window) {
      window.addEventListener('pagereveal', event => {
        // The iframe switches between a full-bleed header and a separate status bar.
        // Native snapshots cannot cross that viewport-height change.
        const layout = url => new URL(url).pathname.match(/\/(tasks|task-wheel|benefits)\.html$/)?.[1];
        const changingHeight = embedded && document.referrer && layout(document.referrer) !== layout(location.href);
        if (changingHeight && event.viewTransition) {
          // Skipping intentionally rejects the snapshot readiness promise.
          event.viewTransition.ready.catch(() => {});
          event.viewTransition.skipTransition();
        }
        if (!event.viewTransition || changingHeight) enter();
      });
    } else {
      document.addEventListener('DOMContentLoaded', enter, { once: true });
      window.addEventListener('pageshow', event => { if (event.persisted) enter(); });
    }
  }
  if (embedded) {
    if (window.name === 'alfa-iphone') root.classList.add('iphone-content');
    return;
  }
  const desktop = matchMedia('(min-width: 740px) and (hover: hover) and (pointer: fine)');
  desktop.addEventListener('change', () => location.reload());
  if (!desktop.matches) return;
  root.classList.add('iphone-preview');
  document.addEventListener('DOMContentLoaded', mount, { once: true });

  function mount() {
    const host = document.createElement('div');
    host.id = 'phone-stage';
    const stage = host.attachShadow({mode: 'open'});
    stage.innerHTML = `
      <link rel="stylesheet" href="device/phone.css?v=benefits2">
      <div class="phone-device">
        <img class="phone-bezel" src="device/Bezel.webp" alt="" draggable="false">
        <div class="device-screen" data-device="iphone">
          <iframe name="alfa-iphone" title="Прототип Альфа-Банка"></iframe>
          <div class="status-bar" aria-label="Device status bar">
            <span class="status-time" data-testid="status-time"></span>
            <div class="status-indicators" aria-hidden="true">
              <img class="status-indicator-svg" data-testid="status-indicators"
                data-platform="ios" src="device/ios-status-icons.svg"
                alt="" aria-hidden="true" draggable="false">
            </div>
          </div>
          <svg class="home-indicator-svg" data-testid="home-indicator"
            width="393" height="34" viewBox="0 0 393 34" fill="none"
            xmlns="http://www.w3.org/2000/svg">
            <rect x="129.5" y="21" width="134" height="5" rx="2.5" fill="black" />
          </svg>
        </div>
      </div>
      <div class="controls"></div>`;
    const phone = stage.querySelector('.phone-device');
    const frame = stage.querySelector('iframe');
    const screen = stage.querySelector('.device-screen');
    const controls = stage.querySelector('.controls');
    const clock = stage.querySelector('.status-time');
    function tick() {
      const now = new Date();
      clock.textContent = (now.getHours() % 12 || 12) + ':' + String(now.getMinutes()).padStart(2, '0');
      setTimeout(tick, (60 - now.getSeconds()) * 1000 - now.getMilliseconds());
    }
    tick();
    function fit() {
      const sideSpace = innerWidth <= 860 ? 136 : 184;
      const scale = Math.min(1, (innerHeight - 24) / 894, (innerWidth / 2 - sideSpace - 24) / 222);
      phone.style.transform = 'translate(-50%, -50%) scale(' + scale + ')';
      controls.style.left = 'calc(50% + ' + (222 * scale + 16) + 'px)';
      controls.style.top = Math.max(16, (innerHeight - 850 * scale) / 2) + 'px';
    }
    fit();
    window.addEventListener('resize', fit);

    let observer;
    function attachScreen() {
      const page = frame.contentDocument;
      if (!page || page.URL === 'about:blank') return;
      const view = frame.contentWindow;
      observer?.disconnect();
      const syncAddress = () => {
        if (location.href !== page.URL) history.replaceState(history.state, '', page.URL);
        document.title = page.title;
      };
      syncAddress();
      const hero = page.querySelector('.tasks-promo, .wheel-hero');
      screen.classList.toggle('full-bleed', Boolean(hero));
      screen.dataset.page = page.body.dataset.screen || '';
      const updateStatus = () => {
        screen.classList.toggle('light-content', Boolean(hero) && (page.body.dataset.screen === 'tasks' ? !page.querySelector('.tasks-header.is-light') : view.scrollY < 22));
      };
      updateStatus();
      if (page.body.dataset.screen === 'tasks') view.addEventListener('task-header-change', updateStatus);
      else view.addEventListener('scroll', updateStatus, {passive: true});
      controls.replaceChildren();
      const panel = page.querySelector('.reward-mode');
      if (!panel) return;
      // Keep the original controls and their event handlers in the embedded page.
      const copy = panel.cloneNode(true);
      controls.append(copy);
      const originals = [...panel.querySelectorAll('button')];
      const proxies = [...copy.querySelectorAll('button')];
      proxies.forEach((button, i) => button.addEventListener('click', () => originals[i].click()));
      observer = new MutationObserver(() => {
        proxies.forEach((button, i) => button.setAttribute('aria-pressed', originals[i].getAttribute('aria-pressed')));
        syncAddress();
      });
      observer.observe(panel, {subtree: true, attributes: true, attributeFilter: ['aria-pressed']});
    }
    frame.addEventListener('load', attachScreen);
    frame.src = location.href;
    document.body.append(host);
  }
})();
