/**
 * MINDLOOP42-001 — SWOS Purple Matrix Digital Rain
 * Independently replaceable background module.
 * Zero external dependencies. Honors prefers-reduced-motion.
 */
(() => {
  const CONFIG = {
    canvasId: 'rain-canvas',
    fontSize: 16,
    frameIntervalMs: 45,
    fadeAlpha: 0.08,
    headColor: '#E6B8FF',     // Bright SWOS-purple leading glyph
    trailColor: '#8B2FC9',    // Core SWOS-purple trail
    dimTrailColor: '#4A1470', // Deep shadow purple
    chars: '01アイウエオカキクケコサシスセソタチツテトナニヌネノMINDLOOP42'
  };

  const canvas = document.getElementById(CONFIG.canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0;
  let height = 0;
  let columns = 0;
  let drops = [];
  let animationId = null;
  let lastFrameTime = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    columns = Math.max(1, Math.floor(width / CONFIG.fontSize));
    drops = Array.from({ length: columns }, () =>
      Math.floor(Math.random() * -(height / CONFIG.fontSize))
    );

    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);

    if (reducedMotionQuery.matches) {
      drawStaticBackdrop();
    }
  }

  function randomChar() {
    return CONFIG.chars.charAt(Math.floor(Math.random() * CONFIG.chars.length));
  }

  function drawStaticBackdrop() {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);
    ctx.font = `${CONFIG.fontSize}px monospace`;
    ctx.fillStyle = CONFIG.dimTrailColor;

    for (let i = 0; i < columns; i++) {
      const x = i * CONFIG.fontSize;
      const rows = Math.floor(height / CONFIG.fontSize);
      for (let r = 0; r < rows; r += 3) {
        if (Math.random() > 0.65) {
          ctx.fillText(randomChar(), x, r * CONFIG.fontSize);
        }
      }
    }
  }

  function drawFrame(timestamp) {
    if (reducedMotionQuery.matches) {
      animationId = null;
      return;
    }

    if (timestamp - lastFrameTime >= CONFIG.frameIntervalMs) {
      lastFrameTime = timestamp;

      ctx.fillStyle = `rgba(0, 0, 0, ${CONFIG.fadeAlpha})`;
      ctx.fillRect(0, 0, width, height);
      ctx.font = `${CONFIG.fontSize}px monospace`;

      for (let i = 0; i < columns; i++) {
        const y = drops[i] * CONFIG.fontSize;
        const x = i * CONFIG.fontSize;

        if (y > 0) {
          // Leading glyph
          ctx.fillStyle = CONFIG.headColor;
          ctx.fillText(randomChar(), x, y);

          // Trailing glyph slightly above
          ctx.fillStyle = Math.random() > 0.2 ? CONFIG.trailColor : CONFIG.dimTrailColor;
          ctx.fillText(randomChar(), x, y - CONFIG.fontSize);
        }

        if (y > height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }
    }

    animationId = window.requestAnimationFrame(drawFrame);
  }

  function syncMotionPreference() {
    if (animationId !== null) {
      window.cancelAnimationFrame(animationId);
      animationId = null;
    }

    if (reducedMotionQuery.matches) {
      drawStaticBackdrop();
    } else {
      lastFrameTime = 0;
      animationId = window.requestAnimationFrame(drawFrame);
    }
  }

  window.addEventListener('resize', resize, { passive: true });
  if (typeof reducedMotionQuery.addEventListener === 'function') {
    reducedMotionQuery.addEventListener('change', syncMotionPreference);
  }

  resize();
  syncMotionPreference();
})();

