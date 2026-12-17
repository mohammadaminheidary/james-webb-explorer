(() => {
  const root = document.documentElement;
  const sessionKey = 'james-webb-explorer:intro-seen';

  // Decide before the first paint so returning visits never flash the splash.
  try {
    if (sessionStorage.getItem(sessionKey) === null) {
      sessionStorage.setItem(sessionKey, '1');
      root.dataset.webbIntro = 'pending';
    }
  } catch {
    // If storage is unavailable, enter the site directly.
  }

  document.addEventListener('DOMContentLoaded', () => {
    const loader = document.querySelector('.webb-loader');
    if (root.dataset.webbIntro !== 'pending' || !loader || getComputedStyle(loader).position !== 'fixed') {
      loader?.remove();
      delete root.dataset.webbIntro;
      return;
    }

    const content = document.querySelectorAll('[data-webb-content]');
    const fallback = window.setTimeout(finish, 2200);

    function finish() {
      window.clearTimeout(fallback);
      window.removeEventListener('pagehide', finish);
      loader.remove();
      content.forEach((region) => { region.inert = false; });
      delete root.dataset.webbIntro;
    }

    loader.addEventListener('animationend', (event) => {
      if (event.target === loader && event.animationName === 'webb-loader-exit') finish();
    });
    window.addEventListener('pagehide', finish, { once: true });

    content.forEach((region) => { region.inert = true; });
    loader.hidden = false;
    root.dataset.webbIntro = 'playing';
  }, { once: true });
})();
