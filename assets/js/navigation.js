const nav = document.querySelector('.site-nav');
const toggle = nav.querySelector('.nav-toggle');
const links = nav.querySelector('.site-links');

nav.dataset.menu = '';
toggle.addEventListener('click', () => {
  const expanded = toggle.getAttribute('aria-expanded') === 'true';
  toggle.setAttribute('aria-expanded', String(!expanded));
});
links.addEventListener('click', (event) => {
  if (event.target.closest('a')) toggle.setAttribute('aria-expanded', 'false');
});
nav.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.focus();
  }
});
