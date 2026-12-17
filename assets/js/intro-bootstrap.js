(() => {
  const root = document.documentElement;

  // The first-visit marker must be set before the browser paints the page.
  try {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches
      && sessionStorage.getItem('james-webb-explorer:intro-seen') === null) {
      sessionStorage.setItem('james-webb-explorer:intro-seen', '1');
      root.dataset.webbIntro = 'pending';
    }
  } catch {
    // The site can open directly when storage is unavailable.
  }

  // Restore the page if the module graph fails to load.
  document.addEventListener('DOMContentLoaded', () => {
    if (root.dataset.webbIntro === 'pending') delete root.dataset.webbIntro;
  }, { once: true });
})();
