export function initNavigation() {
  const nav = document.querySelector('.site-nav');
  const toggle = nav.querySelector('.nav-toggle');
  const links = nav.querySelector('.site-links');
  const pageContent = document.querySelectorAll('main, footer');
  const mobile = matchMedia('(width < 36rem)');

  nav.dataset.menu = '';

  function setExpanded(expanded) {
    if (expanded === (toggle.getAttribute('aria-expanded') === 'true')) return;

    toggle.setAttribute('aria-expanded', String(expanded));
    if (expanded || (mobile.matches && links.contains(document.activeElement))) {
      toggle.focus({ preventScroll: true });
    }
    links.inert = mobile.matches && !expanded;
    for (const region of pageContent) region.inert = expanded;
  }

  function syncLayout() {
    setExpanded(false);
    links.inert = mobile.matches;
  }

  toggle.addEventListener('click', () => {
    setExpanded(toggle.getAttribute('aria-expanded') === 'false');
  });
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setExpanded(false);
  });
  nav.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setExpanded(false);
      toggle.focus({ preventScroll: true });
    }
  });
  mobile.addEventListener('change', syncLayout);
  syncLayout();
}

export function createScrollSpy(header) {
  const links = new Map(Array.from(header.querySelectorAll('.site-links a'), (link) => [
    link.getAttribute('href'), link,
  ]));
  const entries = Array.from(document.querySelectorAll('main > section'), (section) => {
    // Overview shares the About link; other sections can use their IDs.
    return { section, link: links.get(section.dataset.navSection ?? `#${section.id}`) };
  }).filter(({ link }) => link);
  let activeLink;

  function getActiveLink(visible, probe, atEnd) {
    if (atEnd) return entries.at(-1)?.link;

    let link = entries[0]?.link;
    let foundVisible = false;
    for (const [index, entry] of entries.entries()) {
      if (!visible.has(entry.section)) continue;
      // In gaps, keep the link to the section preceding the first visible one.
      if (!foundVisible && index > 0) link = entries[index - 1].link;
      if (entry.section.getBoundingClientRect().top > probe) break;
      link = entry.link;
      foundVisible = true;
    }
    return link;
  }

  function setActiveLink(link) {
    if (link === activeLink) return;
    activeLink?.removeAttribute('aria-current');
    link?.setAttribute('aria-current', 'location');
    activeLink = link;
  }

  return { sections: entries.map(({ section }) => section), getActiveLink, setActiveLink };
}
