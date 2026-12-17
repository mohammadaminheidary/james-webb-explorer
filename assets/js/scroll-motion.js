import { createScrollSpy } from './navigation.js';

const clamp = (value) => Math.max(0, Math.min(1, value));

export function initScrollMotion(motion, introFinished) {
  const header = document.querySelector('.site-header');
  const progress = header.querySelector('[data-scroll-progress]');
  const hero = document.querySelector('.hero');
  const overview = document.querySelector('.overview-grid');
  const overviewImage = overview.querySelector('[data-reveal="mask"]');
  const diagram = document.querySelector('[data-components-figure]');
  const compact = matchMedia('(width < 48rem)');
  const root = document.documentElement;
  const scrollSpy = createScrollSpy(header);
  const visible = new Set();
  const hasObserver = 'IntersectionObserver' in window;
  let frame;

  function enterHero() {
    hero.dataset.heroIntro = motion.matches ? 'done' : 'running';
  }

  if (introFinished) {
    hero.dataset.heroIntro = 'waiting';
    introFinished.then(enterHero);
  } else if (!motion.matches) {
    enterHero();
  }

  hero.addEventListener('focusin', () => {
    if (hero.dataset.heroIntro === 'running') hero.dataset.heroIntro = 'done';
  });

  function schedule() {
    if (!document.hidden) frame ??= requestAnimationFrame(update);
  }

  function update() {
    frame = undefined;
    const y = Math.max(0, window.scrollY);
    const height = root.clientHeight;
    const scrollRange = root.scrollHeight - height;
    const headerHeight = header.offsetHeight;
    const probe = headerHeight + (height - headerHeight) * 0.16;
    const animate = hasObserver && !motion.matches;
    const heroTop = animate && visible.has(hero) ? hero.getBoundingClientRect().top : null;
    const overviewBox = animate && visible.has(overviewImage) ? overview.getBoundingClientRect() : null;
    const activeLink = scrollSpy.getActiveLink(visible, probe, scrollRange > 0 && y >= scrollRange - 1);

    progress.style.setProperty('--scroll-progress', scrollRange > 0 ? clamp(y / scrollRange) : 0);
    header.style.setProperty('--nav-opacity', 0.42 + 0.52 * clamp(y / 220));
    scrollSpy.setActiveLink(activeLink);

    if (heroTop !== null) {
      const distance = Math.max(0, headerHeight - heroTop);
      hero.style.setProperty('--hero-offset', `${Math.min(distance * 0.12, compact.matches ? 14 : 48)}px`);
    }
    if (overviewBox) {
      const travel = clamp((height - overviewBox.top) / (height - headerHeight + overviewBox.height));
      overview.style.setProperty('--overview-scale', 1 + travel * (compact.matches ? 0.025 : 0.05));
    }
  }

  function syncLoops() {
    for (const element of [hero, diagram]) {
      element.toggleAttribute('data-visible', hasObserver && !document.hidden && !motion.matches && visible.has(element));
    }
  }

  if (hasObserver) {
    const visibility = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) visible.add(target);
        else visible.delete(target);
      }
      syncLoops();
      schedule();
    });
    for (const element of [...scrollSpy.sections, overviewImage, diagram]) visibility.observe(element);
  } else {
    scrollSpy.sections.forEach((section) => visible.add(section));
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('pageshow', schedule);
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(document.body);
  document.addEventListener('visibilitychange', () => {
    syncLoops();
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = undefined;
    } else {
      schedule();
    }
  });
  motion.addEventListener('change', () => {
    if (motion.matches) hero.dataset.heroIntro = 'done';
    syncLoops();
    schedule();
  });
  schedule();
}
