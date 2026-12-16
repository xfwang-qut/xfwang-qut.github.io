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
  function fish(ctx, x, y, length, angle, beat, direction = -1, colors) {
    const tail = 0.46 + 0.06 * cos(beat * 2);
    const bend = 0.083 * sin(beat);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle + 0.028 * sin(beat - 1));
    ctx.scale(-direction * length, length);
    if (colors) {
      const body = ctx.createLinearGradient(0, -0.16, 0, 0.14);
      body.addColorStop(0, colors[0]);
      body.addColorStop(0.6, colors[1]);
      body.addColorStop(1, colors[2]);
      ctx.fillStyle = body;
    }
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
    if (colors) {
      ctx.fillStyle = colors[0];
      ctx.beginPath();
      ctx.arc(-0.36, -0.026, 0.027, 0, 2 * PI);
      ctx.fill();
      ctx.fillStyle = '#ffffffa8';
      ctx.beginPath();
      ctx.moveTo(-0.26, -0.03);
      ctx.quadraticCurveTo(-0.12, -0.084, 0.21, bend * 0.36);
      ctx.quadraticCurveTo(-0.11, -0.045, -0.26, -0.03);
      ctx.fill();
    }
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
      fish(ctx, x, y + offset, length * (0.85 + 0.15 * cos(id)),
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

  // The paper sits above the water. Opaque diagrams naturally hide anything
  // swimming beneath them, and the canvas never intercepts a click.
  const content = document.querySelector('.content');
  const water = document.createElement('canvas');
  const sea = water.getContext('2d');
  water.setAttribute('aria-hidden', 'true');
  water.className = 'underwater';
  content.style.position = 'relative';
  content.style.isolation = 'isolate';
  water.style.cssText = 'position:absolute;top:0;height:100%;z-index:-1;pointer-events:none';
  content.prepend(water);
  let inWater = false, w, h, unit, textAreas, courses;

  function measureWater() {
    const box = content.getBoundingClientRect();
    w = document.documentElement.clientWidth;
    h = box.height;
    if (!w || !h) return;
    unit = Math.min(1.15, Math.max(0.68, w / 1170));
    // Limit the backing store on high-density phones and ultrawide displays.
    const ratio = Math.min(devicePixelRatio, 1.6, 4096 / Math.max(w, h), Math.sqrt(4800000 / (w * h)));
    water.style.left = -box.left + 'px';
    water.style.width = w + 'px';
    water.width = Math.round(w * ratio);
    water.height = Math.round(h * ratio);
    sea.setTransform(water.width / w, 0, 0, water.height / h, 0, 0);

    // Measure on layout changes only. In the gaps the colours become richer,
    // then gradually soften as each fish or bubble moves behind the type.
    textAreas = [];
    const text = 'h2 span, h2 svg, .more, .timeline li, .interests, .info, .diagram-bar, .data-row, .patent';
    for (const el of content.querySelectorAll(text)) {
      const r = el.getBoundingClientRect();
      if (r.width) textAreas.push([r.left, r.top - box.top, r.right, r.bottom - box.top]);
    }
    courses = [];
    for (const el of content.querySelectorAll('.overview h2, .block h2, .publication')) {
      const image = el.querySelector('.diagram img');
      const r = (image || el).getBoundingClientRect();
      // On a narrow display the figure spans nearly the whole page. Let
      // the shoal cross its lower edge so it also surfaces below the image.
      const depth = (image && r.width > w * 0.6 ? r.bottom - 12 : r.top + r.height / 2) - box.top;
      if (!courses.length || depth - courses[courses.length - 1] > 175) courses.push(depth);
    }
    paintWater();
  }

  function clarity(x, y) {
    let distance = 42 * unit;
    for (const [left, top, right, bottom] of textAreas) {
      distance = Math.min(distance, Math.max(left - x, x - right, top - y, y - bottom, 0));
    }
    return 0.24 + 0.76 * distance / (42 * unit);
  }

  function pearl(x, y, r, dark) {
    const glass = sea.createRadialGradient(x - r * 0.16, y - r * 0.2, 0, x, y, r);
    glass.addColorStop(0, '#95edff08');
    glass.addColorStop(0.68, '#56d6f02b');
    glass.addColorStop(1, '#1ab6df80');
    sea.fillStyle = glass;
    sea.strokeStyle = dark ? '#8aeaff' : '#37b6da';
    sea.lineWidth = Math.min(1.15, r * 0.22);
    sea.beginPath();
    sea.arc(x, y, r, 0, PI * 2);
    sea.fill();
    sea.stroke();
    sea.strokeStyle = '#fff';
    sea.lineWidth = r * 0.16;
    sea.beginPath();
    sea.arc(x, y, r * 0.80, PI * 1.09, PI * 1.46);
    sea.stroke();
    sea.strokeStyle = dark ? '#41cee8' : '#079ac6';
    sea.lineWidth = r * 0.08;
    sea.beginPath();
    sea.arc(x, y, r * 0.89, PI * 0.10, PI * 0.41);
    sea.stroke();
  }

  const daylight = ['#075a95', '#129abc', '#73deea'];
  const twilight = ['#55bef8', '#53dedf', '#d6f8ff'];
  function paintWater() {
    if (!w || !h) return;
    const dark = document.documentElement.dataset.theme === 'dark';
    sea.clearRect(0, 0, w, h);
    const columns = Math.min(8, Math.max(3, Math.round(w / 250)));
    const count = Math.ceil(h / (155 * unit));
    for (let j = 0; j < columns; j++) {
      const center = w * (0.052 + 0.896 * j / (columns - 1));
      for (let i = 0; i < count; i++) {
        const seed = j * 17.31 + i * 2.4 + 0.65 * sin(j * 1.57 + i * 4.2);
        const r = unit * (3.1 + 11 * ((1 + cos(seed * 2.23)) / 2) ** 2);
        const start = (i + 0.5 + 0.38 * sin(seed) + j * 0.62) * h / count;
        const y = h - (start + time * (15 * unit + r * 1.07 + 3 * sin(seed))) % h;
        const x = center + unit * (36 * sin(seed * 3) + 12 * sin(time * 0.84 + seed) + 8 * cos(y / 51));
        sea.globalAlpha = 0.56 * clarity(x, y) * Math.min(1, y / 46, (h - y) / 46);
        pearl(x, y, r, dark);
        if (r > 9 * unit && cos(seed) > -0.3) {
          pearl(x + r * 1.4 * sin(seed), y - r * 1.45, 0.35 * r, dark);
        }
      }
    }

    courses.forEach((depth, j) => {
      const dir = j % 2 ? -1 : 1;
      const length = (j % 3 === 1 ? 43 : 36) * unit;
      const span = w + length * 1.6;
      const speed = (32 + 7 * sin(j * 2)) * unit;
      const lead = span * (0.44 + 0.24 * sin(j * 4.1)) + time * speed;
      const count = j % 3 === 0 ? 5 : 3;
      for (let i = 0; i < count; i++) {
        const [dx, dy] = formation[i];
        const id = i * 2.41 + j * 1.7;
        const p = (lead - dx * length + span + 4 * sin(time + id)) % span;
        const x = (dir === 1 ? p : span - p) - length * 0.8;
        const wave = p / (146 * unit) + 0.31 * time + j * 2.2;
        const dive = (1 + sin(time * 0.14 - 1.5 + j * 2.2 - dx * 0.12)) * (j === 0 ? 1.35 : 0.48);
        const y = depth + length * (dy + dive + 0.74 * sin(wave) + 0.12 * cos(time + id));
        sea.globalAlpha = (0.57 + 0.14 * cos(id)) * clarity(x, y);
        fish(sea, x, y, length * (0.84 + 0.16 * cos(id)), dir * 0.22 * cos(wave),
          time * (7 + sin(id)) + id, dir, dark ? twilight : daylight);
      }
    });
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
    if (visible) draw();
    if (inWater) paintWater();
  }

  function sync() {
    const zh = document.documentElement.lang.startsWith('zh');
    button.title = paused ? (zh ? '播放动画' : 'Play animation') : (zh ? '暂停动画' : 'Pause animation');
    button.setAttribute('aria-label', button.title);
    button.querySelector('use').setAttribute('href', paused ? '#play' : '#pause');
    cancelAnimationFrame(frame);
    if ((visible || inWater) && !paused && !document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  button.addEventListener('click', () => { paused = !paused; sync(); });
  reduced.addEventListener('change', () => { paused = reduced.matches; sync(); });
  document.addEventListener('languagechange', sync);
  document.addEventListener('languagechange', measureWater);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('beforeprint', () => { water.hidden = true; });
  window.addEventListener('afterprint', () => { water.hidden = false; });
  new MutationObserver(paintWater).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  const layout = new ResizeObserver(measureWater);
  layout.observe(content);
  layout.observe(document.body);
  document.fonts.ready.then(measureWater);
  new IntersectionObserver(([entry]) => {
    inWater = entry.isIntersecting;
    sync();
  }).observe(content);
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
  resize();
  sync();
  button.hidden = false;
})();
