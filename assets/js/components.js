export function initComponents(motion) {
  const figure = document.querySelector('[data-components-figure]');
  const hotspots = figure.querySelector('[data-component-hotspots]');
  const image = figure.querySelector('img');
  const panel = figure.querySelector('#component-detail');
  const connector = figure.querySelector('.component-connector');
  const header = document.querySelector('.site-header');
  const title = panel.querySelector('h3');
  const copy = panel.querySelector('[data-component-copy]');
  const status = figure.querySelector('[data-component-status]');
  let selected;
  let fades = [];
  let lineAnimation;

  function positionPanel() {
    if (!selected) return;
    const diagram = figure.getBoundingClientRect();
    const headerBottom = header.getBoundingClientRect().bottom;
    const below = window.innerHeight - diagram.bottom;
    const gap = parseFloat(getComputedStyle(panel).marginBlockStart);
    figure.toggleAttribute('data-detail-above', below < panel.offsetHeight + gap && diagram.top - headerBottom > below);
  }

  function close(restoreFocus) {
    if (!selected) return;
    selected.setAttribute('aria-pressed', 'false');
    if (restoreFocus) selected.focus({ preventScroll: true });
    selected = undefined;
    delete figure.dataset.selectedComponent;
    panel.inert = true;
    status.textContent = '';
    lineAnimation?.cancel();
  }

  hotspots.addEventListener('click', (event) => {
    const button = event.target.closest('[data-component]');
    if (!button) return;
    if (button === selected) {
      close(false);
      return;
    }

    const switching = Boolean(selected);
    selected?.setAttribute('aria-pressed', 'false');
    selected = button;
    selected.setAttribute('aria-pressed', 'true');
    const component = selected.dataset.component;
    const source = document.getElementById(`component-${component}`);
    title.textContent = source.querySelector('h3').textContent.trim();
    copy.textContent = source.querySelector('p').textContent.trim();
    copy.scrollTop = 0;
    figure.style.setProperty('--component-anchor-x', selected.style.getPropertyValue('--x'));
    figure.style.setProperty('--component-anchor-y', selected.style.getPropertyValue('--y'));
    positionPanel();
    figure.dataset.selectedComponent = component;
    panel.inert = false;
    status.textContent = title.textContent;

    fades.forEach((fade) => fade.cancel());
    fades = motion.matches || !switching ? [] : [title, copy].map((element) =>
      element.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      })
    );
    lineAnimation?.cancel();
    if (switching && !motion.matches) {
      lineAnimation = connector.animate(
        [{ scale: '1 0', opacity: 1 }, { scale: '1 1', opacity: 1 }],
        { duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      );
    }
  });
  window.addEventListener('resize', positionPanel, { passive: true });

  panel.querySelector('button').addEventListener('click', () => close(true));
  document.addEventListener('click', (event) => {
    if (!selected || panel.contains(event.target) || event.target.closest('[data-component]')) return;
    close(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !selected || document.querySelector('#gallery-lightbox')?.open) return;
    event.preventDefault();
    close(true);
  });
  motion.addEventListener('change', () => {
    fades.forEach((fade) => fade.cancel());
    lineAnimation?.cancel();
  });
  if (image.complete && image.naturalWidth) {
    hotspots.hidden = false;
  } else {
    image.addEventListener('load', () => { hotspots.hidden = false; }, { once: true });
  }
}
