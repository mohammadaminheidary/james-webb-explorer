export function initPageLoader(motion) {
  const root = document.documentElement;
  const loader = document.querySelector('.webb-loader');
  if (motion.matches || root.dataset.webbIntro !== 'pending' || !loader
    || getComputedStyle(loader).position !== 'fixed') {
    loader?.remove();
    delete root.dataset.webbIntro;
    return;
  }

  const content = document.querySelectorAll('[data-webb-content]');
  return new Promise((resolve) => {
    const fallback = window.setTimeout(finish, 2200);

    function finish() {
      window.clearTimeout(fallback);
      window.removeEventListener('pagehide', finish);
      motion.removeEventListener('change', skipWhenReduced);
      loader.remove();
      content.forEach((region) => { region.inert = false; });
      delete root.dataset.webbIntro;
      resolve();
    }

    function skipWhenReduced() {
      if (motion.matches) finish();
    }

    loader.addEventListener('animationend', (event) => {
      if (event.target === loader && event.animationName === 'webb-loader-exit') finish();
    });
    window.addEventListener('pagehide', finish, { once: true });
    motion.addEventListener('change', skipWhenReduced);

    content.forEach((region) => { region.inert = true; });
    loader.hidden = false;
    root.dataset.webbIntro = 'playing';
  });
}
