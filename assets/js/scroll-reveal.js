const revealThreshold = 0.12;
const staggerDelay = 100;

export function initScrollReveal(motion) {
  if (motion.matches || !('IntersectionObserver' in window)) return;

  const waiting = new Set(document.querySelectorAll('[data-reveal]'));
  const diagramImage = document.querySelector('[data-reveal="diagram"] img');
  const diagram = diagramImage?.parentElement;
  const observer = new IntersectionObserver((entries) => {
    const visible = entries.filter(({ isIntersecting, intersectionRatio }) =>
      isIntersecting && intersectionRatio >= revealThreshold
    ).sort((a, b) =>
      a.target.compareDocumentPosition(b.target) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
    );
    const groups = new Map();

    for (const { target } of visible) {
      if (!waiting.has(target) || (target === diagram && !diagramImage.complete)) continue;
      const group = target.dataset.revealGroup;
      const position = groups.get(group) ?? 0;
      reveal(target, !motion.matches, position * staggerDelay);
      if (group) groups.set(group, position + 1);
    }
  }, { threshold: revealThreshold });

  function reveal(element, animate = false, delay = 0) {
    waiting.delete(element);
    observer.unobserve(element);
    element.style.setProperty('--reveal-delay', `${delay}ms`);
    element.dataset.revealState = animate ? 'shown' : 'done';
  }

  function observeDiagramAgain() {
    if (!waiting.has(diagram)) return;
    observer.unobserve(diagram);
    observer.observe(diagram);
  }

  for (const element of waiting) {
    element.dataset.revealState = 'waiting';
    observer.observe(element);
  }

  // The lazy diagram can finish loading after its first intersection.
  diagramImage?.addEventListener('load', observeDiagramAgain, { once: true });
  diagramImage?.addEventListener('error', observeDiagramAgain, { once: true });
  document.addEventListener('focusin', (event) => {
    const element = event.target.closest('[data-reveal]');
    if (element && ['waiting', 'shown'].includes(element.dataset.revealState)) reveal(element);
  });
  motion.addEventListener('change', () => {
    if (motion.matches) {
      for (const element of waiting) reveal(element);
    }
  });
}
