(() => {
  const canvas = document.querySelector('#key-space-warp');
  const context = canvas?.getContext('2d', { alpha: false });
  if (!context) return;

  const near = 0.14;
  const far = 1;
  const edgeMargin = 16;
  const stars = [];
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const touchInput = matchMedia('(hover: none) and (pointer: coarse)');
  const limitedCores = navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4;
  let reducedMotion = motionPreference.matches;
  let halfWidth = 0;
  let halfHeight = 0;
  let maxTrailLength = 0;
  let inView = false;
  let frameId;
  let previousTime;

  function resetStar(star, depth = far, spread = 0.78) {
    star.x = (Math.random() * 2 - 1) * spread;
    star.y = (Math.random() * 2 - 1) * spread;
    star.z = depth;
    star.speed = 0.16 + Math.random() * 0.12;
    star.size = 0.55 + Math.random() * 0.45;
    star.brightness = 0.55 + Math.random() * 0.45;
    star.trail = Math.random() < 0.42;
    return star;
  }

  function draw(elapsed) {
    context.clearRect(0, 0, halfWidth * 2, halfHeight * 2);

    for (const star of stars) {
      star.z -= star.speed * elapsed;
      if (star.z <= near) {
        resetStar(star);
        continue;
      }

      // Perspective magnifies the same X/Y coordinates as depth decreases.
      const offsetX = halfWidth * star.x / star.z;
      const offsetY = halfHeight * star.y / star.z;
      if (Math.abs(offsetX) > halfWidth + edgeMargin || Math.abs(offsetY) > halfHeight + edgeMargin) {
        resetStar(star);
        continue;
      }

      const x = halfWidth + offsetX;
      const y = halfHeight + offsetY;
      const approach = (far - star.z) / (far - near);
      const fade = Math.min(1, approach * 15, (star.z - near) * 25);
      const opacity = fade * star.brightness * (0.38 + 0.57 * approach);
      const radius = star.size * (0.45 + 0.95 * approach);

      if (!reducedMotion && star.trail && approach > 0.22) {
        // Project a point farther back along the same ray, with a short length cap.
        const trailDepth = star.speed * 0.085;
        const trailScale = Math.min(
          trailDepth / (star.z + trailDepth),
          maxTrailLength / Math.hypot(offsetX, offsetY),
        );
        context.globalAlpha = opacity * 0.45;
        context.lineWidth = radius;
        context.beginPath();
        context.moveTo(x - offsetX * trailScale, y - offsetY * trailScale);
        context.lineTo(x, y);
        context.stroke();
      }

      context.globalAlpha = opacity;
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();
    }
  }

  function animate(time) {
    // Clamp large frame gaps to avoid a jump when the browser stalls.
    const elapsed = Math.min((time - (previousTime ?? time)) / 1000, 0.05);
    previousTime = time;
    draw(elapsed);
    frameId = requestAnimationFrame(animate);
  }

  function syncAnimation() {
    if (inView && !document.hidden && !reducedMotion && halfWidth && halfHeight) {
      frameId ??= requestAnimationFrame(animate);
    } else if (frameId !== undefined) {
      cancelAnimationFrame(frameId);
      frameId = undefined;
      previousTime = undefined;
    }
  }

  const resizeObserver = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    halfWidth = width / 2;
    halfHeight = height / 2;
    if (width && height) {
      const mobile = width < 768 || touchInput.matches;
      const area = width * height;
      const minStars = mobile ? 40 : 120;
      const maxStars = mobile ? 70 : 180;
      const areaPerStar = limitedCores ? 5600 : 4000;
      const count = Math.min(maxStars, Math.max(minStars, Math.round(area / areaPerStar)));
      const scale = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2, Math.sqrt(2_000_000 / area));
      const pixelWidth = Math.max(1, Math.floor(width * scale));
      const pixelHeight = Math.max(1, Math.floor(height * scale));
      if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
      if (canvas.height !== pixelHeight) canvas.height = pixelHeight;

      context.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0);
      context.fillStyle = context.strokeStyle = '#fff';
      context.lineCap = 'round';
      maxTrailLength = mobile ? 10 : 15;
      stars.length = Math.min(stars.length, count);
      while (stars.length < count) {
        // Distribute the initial projection across the section at varied depths.
        const depth = 0.22 + Math.random() * 0.7;
        stars.push(resetStar({}, depth, depth));
      }
      draw(0);
    }
    syncAnimation();
  });
  resizeObserver.observe(canvas);

  const intersectionObserver = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncAnimation();
  });
  intersectionObserver.observe(canvas.parentElement);

  document.addEventListener('visibilitychange', syncAnimation);
  motionPreference.addEventListener('change', ({ matches }) => {
    reducedMotion = matches;
    syncAnimation();
    if (reducedMotion && halfWidth && halfHeight) draw(0);
  });
})();
