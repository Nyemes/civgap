// Interactive Geometric Protection Shield & 365-Day Pulse Canvas
export function initSpecsCanvas(canvas) {
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const prefersReduced = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;
  const isAutomated = navigator.webdriver === true;
  const staticOnly = prefersReduced || isAutomated;

  let angle = 0.4;
  const targetSpeed = 0.01;
  let hoverBoost = 0;
  let rafId = 0;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  };

  const draw = () => {
    resize();
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const isDark =
      document.documentElement.getAttribute('data-theme') !== 'light';
    const strokeMain = isDark
      ? 'rgba(241, 245, 249, 0.18)'
      : 'rgba(11, 42, 90, 0.16)';
    const strokeAccent = isDark
      ? 'rgba(204, 236, 29, 0.72)'
      : 'rgba(11, 42, 90, 0.58)';
    const fillPulse = isDark
      ? 'rgba(204, 236, 29, 0.08)'
      : 'rgba(204, 236, 29, 0.24)';

    const cx = w * 0.74;
    const cy = h * 0.44;
    const baseR = Math.min(w, h) * 0.34;

    if (!staticOnly) {
      angle += targetSpeed + hoverBoost;
    }

    ctx.lineWidth = Math.max(1.2, w / 440);
    for (let ring = 1; ring <= 3; ring++) {
      const r = baseR * (0.45 + ring * 0.22);
      ctx.beginPath();
      ctx.strokeStyle = ring === 2 ? strokeAccent : strokeMain;
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (let i = 0; i < 6; i++) {
      const theta = angle + (i * Math.PI * 2) / 6;
      const r = baseR * 0.89;
      const px = cx + Math.cos(theta) * r;
      const py = cy + Math.sin(theta) * r;
      ctx.beginPath();
      ctx.fillStyle = i % 2 === 0 ? strokeAccent : strokeMain;
      ctx.arc(px, py, Math.max(2.5, w / 160), 0, Math.PI * 2);
      ctx.fill();
    }

    const sw = baseR * 0.56;
    const sh = baseR * 0.68;
    ctx.beginPath();
    ctx.moveTo(cx, cy - sh * 0.55);
    ctx.lineTo(cx + sw * 0.55, cy - sh * 0.28);
    ctx.lineTo(cx + sw * 0.46, cy + sh * 0.18);
    ctx.quadraticCurveTo(cx + sw * 0.25, cy + sh * 0.46, cx, cy + sh * 0.58);
    ctx.quadraticCurveTo(
      cx - sw * 0.25,
      cy + sh * 0.46,
      cx - sw * 0.46,
      cy + sh * 0.18
    );
    ctx.lineTo(cx - sw * 0.55, cy - sh * 0.28);
    ctx.closePath();
    ctx.fillStyle = fillPulse;
    ctx.fill();
    ctx.strokeStyle = strokeAccent;
    ctx.lineWidth = Math.max(1.8, w / 280);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx - sw * 0.18, cy + sh * 0.02);
    ctx.lineTo(cx - sw * 0.03, cy + sh * 0.16);
    ctx.lineTo(cx + sw * 0.22, cy - sh * 0.12);
    ctx.strokeStyle = strokeAccent;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  };

  const onEnter = () => {
    hoverBoost = 0.02;
    if (staticOnly) {
      angle += 0.25;
      draw();
    }
  };

  const onLeave = () => {
    hoverBoost = 0;
  };

  const themeObserver = new MutationObserver(() => {
    draw();
  });
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });

  const parent = canvas.parentElement;
  parent?.addEventListener('pointerenter', onEnter);
  parent?.addEventListener('pointerleave', onLeave);
  window.addEventListener('resize', draw, { passive: true });

  draw();

  const loop = () => {
    draw();
    rafId = requestAnimationFrame(loop);
  };

  if (!staticOnly) {
    rafId = requestAnimationFrame(loop);
  }

  return () => {
    cancelAnimationFrame(rafId);
    themeObserver.disconnect();
    parent?.removeEventListener('pointerenter', onEnter);
    parent?.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('resize', draw);
  };
}
