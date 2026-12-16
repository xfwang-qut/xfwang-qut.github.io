(() => {
  const canvas = document.querySelector('.ocean canvas');
  const button = document.querySelector('.motion');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduced.matches;
  let visible = false;
  let frame, last, time = 0;
  let width, height, scale;
  const pointer = { x: 0, y: 0, until: -1 };
  const { sin, cos, PI } = Math;

  // A passing pointer briefly parts the shoal and stirs nearby bubbles.
  canvas.closest('.hero').addEventListener('pointermove', event => {
    if (paused || !visible) return;
    const bounds = canvas.getBoundingClientRect();
    pointer.x = event.clientX - bounds.left;
    pointer.y = event.clientY - bounds.top;
    pointer.until = time + 1.6;
  }, { passive: true });

  function current(x, y) {
    if (time >= pointer.until) return 0;
    const distance = Math.hypot(x - pointer.x, y - pointer.y) / (96 * scale);
    return Math.max(0, 1 - distance) ** 2 * Math.min(1, pointer.until - time);
  }

  // Draw in body lengths. The tail beats faster than the head and narrows
  // as it swings out of the picture plane.
  function fish(x, y, length, angle, beat) {
    const tail = 0.46 + 0.06 * cos(beat * 2);
    const bend = 0.083 * sin(beat);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle + 0.028 * sin(beat - 1));
    ctx.scale(length, length);
    ctx.beginPath();
    ctx.moveTo(-0.52, 0);
    ctx.quadraticCurveTo(-0.38, -0.14, -0.16, -0.13);
    ctx.lineTo(-0.035, -0.19);
    ctx.lineTo(0.035, -0.10);
    ctx.quadraticCurveTo(0.16, -0.054, 0.27, bend * 0.4 - 0.025);
    ctx.lineTo(tail, bend - 0.14);
    ctx.lineTo(tail - 0.073, bend);
    ctx.lineTo(tail, bend + 0.135);
    ctx.lineTo(0.27, bend * 0.4 + 0.025);
    ctx.bezierCurveTo(0.06, 0.07, -0.25, 0.24, -0.52, 0);
    ctx.fill();
    ctx.restore();
  }

  // The two open stretches of water above and below the whale have
  // different depths, currents and visibility. Offsets are in body lengths.
  const formation = [[0, 0], [1.45, -0.56], [2, 0.44], [3.1, -0.15],
    [3.65, 0.88], [4.4, -0.85], [5, 0.18], [6.4, -0.26]];

  function shoal(left, right, depth, size, period, phase) {
    const length = size * scale;
    const span = right - left;
    ctx.fillStyle = '#075986';
    formation.forEach(([dx, dy], i) => {
      const id = i * 2.4 + phase;
      const p = (time / period + phase - dx * length / (width * span) + 1) % 1;
      const x = (right - p * span) * width + length * 0.15 * sin(time + id);
      const wave = time * 0.72 - dx * 0.52;
      const y = depth * height + length * (dy + 0.35 * sin(wave) + 0.14 * cos(time + id));
      const offset = current(x, y) * (y - pointer.y) * 1.6;
      ctx.globalAlpha = Math.min(1, p * 8, (1 - p) * 7) * (0.49 + 0.15 * sin(id));
      fish(x, y + offset, length * (0.85 + 0.15 * cos(id)),
        -0.15 * cos(wave), time * (10 + sin(id)) + id);
    });
  }

  function light() {
    // Soft patches of sunlight, strongest just under the surface.
    for (let i = 0; i < 9; i++) {
      const x = (0.48 + i * 0.056) * width + 9 * scale * sin(time * 0.48 + i);
      const y = (0.135 + 0.054 * cos(i * 5)) * height;
      const glow = ctx.createRadialGradient(x, y, 0, x, y, 54 * scale);
      glow.addColorStop(0, 'white');
      glow.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = glow;
      ctx.globalAlpha = 0.13 + 0.12 * sin(time * 1.45 + i * 1.66);
      ctx.fillRect(x - 54 * scale, y - 54 * scale, 108 * scale, 108 * scale);
    }
  }

  function bubbles() {
    // Each column stops just short of the whale's outline.
    const columns = [[0.438, 0.44], [0.511, 0.54], [0.78, 0.62], [0.882, 0.475], [0.954, 0.35]];
    columns.forEach(([center, top], index) => {
      for (let i = 0; i < 7; i++) {
        const seed = index * 11 + i;
        const radius = (2.6 + 1.75 * cos(seed * 2.37)) * scale;
        const progress = (seed * 0.618 + time * (0.07 + 0.024 * sin(seed * 3.7))) % 1;
        const x = center * width + (23 * sin(seed * 2) + 6 * sin(time * 1.6 + seed)) * scale;
        const y = (0.96 - progress * (0.96 - top)) * height;
        const offset = (x - pointer.x) * current(x, y);
        ctx.globalAlpha = Math.min(1, progress * 6, (1 - progress) * 5);
        ctx.lineWidth = 0.8;
        ctx.strokeStyle = 'rgba(231, 255, 255, 0.62)';
        ctx.beginPath();
        ctx.arc(x + offset, y, radius, 0, 2 * PI);
        ctx.stroke();
        ctx.strokeStyle = 'white';
        ctx.beginPath();
        ctx.arc(x + offset, y, radius * 0.72, PI * 1.1, PI * 1.5);
        ctx.stroke();
      }
    });
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    light();
    shoal(0.50, 0.85, 0.203, 16, 17, 0.72);
    shoal(0.40, 0.63, 0.777, 21, 12, 0.65);
    bubbles();
  }

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    scale = Math.min(width / 1160, height / 430, 1.35);
    draw();
  }

  function tick(now) {
    frame = requestAnimationFrame(tick);
    if (now - last < 1000 / 30 - 1) return;
    time += Math.min(0.1, (now - last) / 1000);
    last = now;
    draw();
  }

  function sync() {
    const zh = document.documentElement.lang.startsWith('zh');
    button.title = paused ? (zh ? '播放动画' : 'Play animation') : (zh ? '暂停动画' : 'Pause animation');
    button.setAttribute('aria-label', button.title);
    button.querySelector('use').setAttribute('href', paused ? '#play' : '#pause');
    cancelAnimationFrame(frame);
    if (visible && !paused && !document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  button.addEventListener('click', () => { paused = !paused; sync(); });
  reduced.addEventListener('change', () => { paused = reduced.matches; sync(); });
  document.addEventListener('languagechange', sync);
  document.addEventListener('visibilitychange', sync);
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
  resize();
  sync();
  button.hidden = false;
})();
