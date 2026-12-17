export function initGallery(motion) {
  const grid = document.querySelector('.gallery-grid');
  const tiles = Array.from(grid.querySelectorAll('.gallery-tile'));
  const dialog = document.querySelector('#gallery-lightbox');
  if (typeof dialog.showModal !== 'function') return;

  const stage = dialog.querySelector('[data-gallery-stage]');
  const image = new Image();
  image.decoding = 'async';
  image.draggable = false;
  stage.append(image);
  const counter = dialog.querySelector('[data-gallery-count]');
  const closeButton = dialog.querySelector('[data-gallery-close]');
  const controls = Array.from(dialog.querySelectorAll('button'));
  const root = document.documentElement;
  let current = 0;
  let opener;
  let closeTimer;
  let touchStart;
  let backdropPress = false;

  function showImage(index) {
    current = (index + tiles.length) % tiles.length;
    const thumbnail = tiles[current].querySelector('img');
    image.alt = thumbnail.alt;
    image.src = thumbnail.currentSrc || tiles[current].href;
    counter.textContent = `${current + 1} / ${tiles.length}`;
  }

  function finishClose() {
    clearTimeout(closeTimer);
    dialog.close();
    delete dialog.dataset.closing;
    delete root.dataset.galleryOpen;
    touchStart = undefined;
    backdropPress = false;
    opener?.focus({ preventScroll: true });
  }

  function close() {
    if (!dialog.open || dialog.hasAttribute('data-closing')) return;
    if (motion.matches) {
      finishClose();
      return;
    }
    dialog.dataset.closing = '';
    closeTimer = setTimeout(finishClose, 300);
  }

  for (const [index, tile] of tiles.entries()) {
    tile.setAttribute('aria-haspopup', 'dialog');
    tile.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (dialog.open) return;
      opener = tile;
      showImage(index);
      root.dataset.galleryOpen = '';
      dialog.showModal();
    });
  }

  closeButton.addEventListener('click', close);
  for (const button of dialog.querySelectorAll('[data-gallery-step]')) {
    button.addEventListener('click', () => {
      if (!dialog.hasAttribute('data-closing')) showImage(current + Number(button.dataset.galleryStep));
    });
  }
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    close();
  });
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      const first = controls[0];
      const last = controls.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    if (dialog.hasAttribute('data-closing') || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showImage(current + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });

  const isBackdrop = (target) => target !== image && !target.closest('button');
  dialog.addEventListener('pointerdown', (event) => {
    backdropPress = isBackdrop(event.target);
  });
  dialog.addEventListener('click', (event) => {
    if (backdropPress && isBackdrop(event.target)) close();
    backdropPress = false;
  });
  stage.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch' && event.isPrimary) {
      touchStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
    } else if (!event.isPrimary) {
      touchStart = undefined;
    }
  });
  stage.addEventListener('pointercancel', () => { touchStart = undefined; });
  stage.addEventListener('pointerup', (event) => {
    if (touchStart?.id !== event.pointerId) return;
    const dx = event.clientX - touchStart.x;
    const dy = event.clientY - touchStart.y;
    touchStart = undefined;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3 && !dialog.hasAttribute('data-closing')) {
      // A swipe that starts in the image margin must not also dismiss the viewer.
      backdropPress = false;
      showImage(current + (dx < 0 ? 1 : -1));
    }
  });
  motion.addEventListener('change', () => {
    if (motion.matches && dialog.hasAttribute('data-closing')) finishClose();
  });
}
