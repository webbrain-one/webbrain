// Shared by the sidebar and the isolated content script in the top frame.
(() => {
  if (globalThis.__wbShowCompletionEffect) return;
  const durations = { paper: 2.7, stars: 2.2, fireworks: 2.9, aurora: 2.4 };
  const { sin, cos, PI, exp, pow, abs, max, min, sqrt } = Math;
  const tau = 2 * PI,
    clamp = v => min(1, max(0, v));
  const smooth = v => {
    v = clamp(v);
    return v * v * (3 - 2 * v);
  };
  const mix = (a, b, t) => a + (b - a) * t;

  const choices = Object.keys(durations);
  let cancelActive = null;

  function createRenderer(ctx, mode, dark) {
    const canvas = ctx.canvas;
    let w = 0,
      h = 0,
      unit = 0,
      scale = 1;

    // Replay the same random sequence for every frame. Particle positions depend
    // only on elapsed time, even when the browser skips a frame or resizes.
    const seed = (Math.random() * 0xffffffff) >>> 0;
    let rng = seed;
    const rand = () => (rng = (Math.imul(1664525, rng) + 1013904223) >>> 0) / 4294967296;
    const range = (a, b) => mix(a, b, rand());
    const pick = a => a[Math.floor(rand() * a.length)];
    const colors = () =>
      dark
        ? ['#9b83ff', '#ff70a4', '#ffcd47', '#54e8c9', '#64bfff', '#ff8952', '#ed84ff']
        : ['#7650fa', '#f13783', '#ffae08', '#10bfa0', '#2692ff', '#ff6535', '#ce4be4'];

    function dot(x, y, r, color, alpha) {
      if (alpha <= 0 || r <= 0) return;
      ctx.globalAlpha = clamp(alpha);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, tau);
      ctx.fill();
    }

    function halo(x, y, r, color, alpha) {
      if (alpha <= 0 || r <= 0) return;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, color);
      g.addColorStop(0.34, color + '78');
      g.addColorStop(1, color + '00');
      ctx.globalAlpha = clamp(alpha);
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    const glint = new Path2D(
      'M0 -1C.1 -.24 .22 -.12 .83 0C.2 .13 .08 .26 0 1C-.1 .26 -.2 .12 -.83 0C-.18 -.14 -.1 -.26 0 -1Z',
    );

    function star(x, y, size, color, opacity, angle = 0, light = false) {
      if (opacity < 0.01 || size < 0.25) return;
      if (light) halo(x, y, size * 2.4, color, opacity * (dark ? 0.4 : 0.24));
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.scale(size, size);
      ctx.globalAlpha = clamp(opacity);
      ctx.fillStyle = color;
      ctx.fill(glint);
      if (light) {
        ctx.scale(0.42, 0.5);
        ctx.fillStyle = dark ? '#fbfbff' : '#fff9e6';
        ctx.fill(glint);
      }
      ctx.restore();
    }

    function line(x, y, x1, y1, width, color, alpha) {
      if (alpha <= 0) return;
      ctx.globalAlpha = clamp(alpha);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }

    function ribbon(x, y, size, color, phase, angle, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      const depth = phase % tau,
        height = size * 5.45;
      const edge = (u, offset) => [
        size * 0.82 * sin(depth + u * 11.4),
        height * (u - 0.5) + size * 0.34 * cos(depth + u * 11.4) + offset,
      ];
      // Draw each rear-facing half turn first so its ends tuck under the bright side.
      for (let face = 0; face < 2; face++) {
        for (let i = -2; i < 6; i++) {
          if (abs(i % 2) !== face) continue;
          const start = clamp(((i + 0.5) * PI - depth) / 11.4),
            end = clamp(((i + 1.5) * PI - depth) / 11.4);
          if (end <= start) continue;
          ctx.beginPath();
          for (let j = 0; j <= 12; j++) ctx.lineTo(...edge(mix(start, end, j / 12), 0));
          for (let j = 12; j >= 0; j--) ctx.lineTo(...edge(mix(start, end, j / 12), size * 0.57));
          ctx.closePath();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = color;
          ctx.fill();
          ctx.globalAlpha = alpha * (face ? 0.25 : 0.21);
          ctx.fillStyle = face ? '#fffde9' : '#3d1c6e';
          ctx.fill();
        }
      }
      ctx.restore();
    }
    // Launch paper and ribbons from the lower corners, leaving the answer readable.
    function paper(t) {
      const palette = colors(),
        count = Math.round(min(218, 76 + w * 0.123));
      for (let i = 0; i < count; i++) {
        const sign = i % 2 ? 1 : -1,
          depth = 0.53 + (0.63 * i) / count;
        const delay = range(0.01, 0.09) + (i % 4 > 1 ? 0.16 : 0);
        const age = t - delay,
          a = range(1.06, 1.78),
          gravity = range(0.62, 0.84);
        const phase = range(0, tau),
          twist = range(5, 12),
          spin = range(-6, 6);
        const reach = range(0.02, 0.25) + pow(rand(), 1.65) * 0.5;
        const color = pick(palette),
          shape = rand(),
          size = range(5.5, 10) * scale * depth;
        const pos = 0.025 + reach * (1 - exp(-age * 3.3));
        const x = w * (sign > 0 ? pos : 1 - pos) + sin(phase + age * 5.4) * 16 * scale * smooth(age * 1.9);
        const y =
          h * (1.025 - a * (1 - exp(-3.45 * age)) + gravity * age) + cos(phase + age * 4.6) * 8 * scale;
        if (age < 0 || y > h + 45 || y < -50) continue;
        const angle = phase + spin * age + sin(phase + age * 2);
        const flip = cos(phase + twist * age);
        const keepClear =
          smooth((abs(x - w * 0.5) - min(131, w * 0.3)) / (w * 0.1)) +
          smooth((abs(y - h * 0.52) - min(h * 0.17, 76)) / (h * 0.1));
        const opacity =
          smooth((2.67 - t) / 0.56) * (0.63 + (0.36 * depth) / 1.16) * (0.09 + 0.91 * min(1, keepClear));
        if (shape < 0.095) {
          ribbon(x, y, size, color, phase + 5.5 * age, angle * 0.65, opacity);
        } else if (shape < 0.24) {
          star(x, y, size * (0.7 + 0.6 * abs(flip)), color, opacity, angle * 0.23, true);
        } else {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(angle);
          const tall = size * (shape < 0.39 ? 0.93 : 1.46);
          ctx.transform(1, 0.25 * sin(phase + age * 7), 0, 0.14 + 0.86 * abs(flip), 0, 0);
          ctx.beginPath();
          if (shape < 0.39) ctx.arc(0, 0, size * 0.5, 0, tau);
          else ctx.roundRect(-size * 0.38, -tall * 0.5, size * 0.76, tall, min(1.3, size * 0.19));
          ctx.globalAlpha = opacity;
          ctx.fillStyle = color;
          ctx.fill();
          ctx.globalAlpha = opacity * (flip > 0 ? 0.1 + 0.16 * flip : 0.18 * -flip);
          ctx.fillStyle = flip > 0 ? '#fffbe9' : '#35235a';
          ctx.fill();
          if (flip > 0.5 && shape > 0.39)
            line(-size * 0.28, -tall * 0.38, -size * 0.28, tall * 0.38, 0.84, '#fffbe9', opacity * 0.6);
          ctx.restore();
        }
      }
    }
    // Two comets meet above the center of the viewport.
    function stars(t) {
      const meet = 0.99,
        glow = dark ? '#fff1be' : '#f5a51a';
      const left = dark ? ['#63ebfa', '#87b5ff', '#b59aff'] : ['#17baca', '#388aff', '#7644f7'];
      const right = dark ? ['#ff898d', '#ffacdc', '#ffcc69'] : ['#ff516c', '#e344b8', '#ffac08'];
      for (const sign of [-1, 1]) {
        const palette = sign < 0 ? left : right,
          duration = sign < 0 ? 0.97 : 0.84;
        const phase = (t - meet + duration) / duration;
        const point = (v, offset = 0) => {
          const a = (clamp(v) * PI) / 2;
          const swing = sin(v * PI);
          const x = 0.5 + sign * (0.52 * cos(a) - 0.062 * swing * sin(v * 4.3) + 0.015 * sin(v * 6.28));
          const y = 0.83 - 0.663 * sin(a) - 0.048 * sin(v * 5.7) * swing;
          return [x * w + sign * offset * cos(a), y * h - offset * sin(a)];
        };
        const head = point(phase);
        const near = smooth(phase * 6) * smooth((1.1 - phase) * 9);
        const base = palette[1];
        for (let strand = -3; strand <= 3; strand++) {
          let last;
          for (let i = 0; i <= 58; i++) {
            const f = i / 58,
              u = phase - 0.6 * (1 - f);
            if (u < 0 || u > 1) continue;
            const off = strand * scale * 7 * (1 - f) * sin(u * 8.5 + strand * 0.21 + phase * 4.2);
            const pos = point(u, off);
            if (last) {
              const alpha = f * f * smooth((1.36 - phase) * 3);
              if (!strand) {
                line(...last, ...pos, scale * (17 * f + 1), base, alpha * 0.08);
                line(...last, ...pos, scale * (7 * f + 1), base, alpha * 0.35);
              }
              line(
                ...last,
                ...pos,
                scale * (strand ? 1.5 : 3.3) * f,
                palette[abs(strand) % 3],
                alpha * (strand ? 0.58 : 1),
              );
              if (!strand) line(...last, ...pos, scale * 1.5 * f, '#fff7ec', alpha * 0.96);
            }
            last = pos;
          }
        }
        for (let i = 0; i < (w > 500 ? 152 : 93); i++) {
          const born = rand(),
            life = range(0.26, 0.9),
            u = ((phase - born) * duration) / life;
          const dx = range(-1, 1),
            dy = range(-1, 1),
            kind = rand(),
            r = range(2, 10) * scale;
          const color = pick(palette),
            angle = range(-0.45, 0.45);
          if (u <= 0 || u >= 1) continue;
          const offset = unit * (0.025 + 0.136 * u);
          const p = point(born),
            x = p[0] + dx * offset,
            y = p[1] + dy * offset + u * u * unit * 0.11;
          const k = sin(PI * u) ** 0.72,
            twinkle = 0.75 + 0.25 * sin(u * 10 + born * 21);
          if (kind > 0.82) star(x, y, r * k * twinkle, color, k, angle + (u - 0.5) * 0.7, true);
          else dot(x, y, r * 0.215 * k, color, k * twinkle);
        }
        if (near > 0) {
          halo(...head, 51 * scale, base, 0.65 * near);
          star(...head, 24 * scale * near, palette[2], 1, sign * (phase - 0.95) * 1.8, true);
          star(...head, 13 * scale * near, '#fff9e6', 0.96, 0);
        }
      }
      const age = t - meet,
        center = [w * 0.5, h * 0.167];
      if (age < -0.11) return;
      const k = smooth((age + 0.11) / 0.16) * smooth((1.08 - age) / 1.03);
      const spectrum = [glow, ...left, ...right];
      halo(...center, 85 * scale, glow, 0.4 * k);
      star(...center, scale * 37 * k, glow, k, 0, true);
      star(...center, scale * 21 * k, glow, k * 0.8, PI / 4);
      star(...center, scale * 15 * k, '#fffcf6', k);
      for (let i = 0; i < 76; i++) {
        const ang = range(0, tau),
          speed = range(0.115, 0.46),
          delay = range(0, 0.136);
        const u = (age - delay) / range(0.5, 1.07);
        const color = pick(spectrum),
          r = range(3, 11) * scale;
        if (u < 0 || u > 1) continue;
        const dist = (1 - pow(1 - u, 3)) * speed;
        const x = center[0] + cos(ang) * dist * min(1.45 * h, w * 0.92);
        const y = center[1] + (sin(ang) * dist * 0.5 + 0.072 * u * u) * unit;
        const op = smooth(u * 8) * (1 - u * u);
        if (i % 4 === 0) star(x, y, r * op, color, op, ang * 0.12 + u * 0.4, true);
        else dot(x, y, r * 0.27 * op, color, op);
      }
    }
    // Each burst has its own launch time and seed, independent of the others.
    function fireworks(t) {
      const p = colors();
      const bursts =
        w > h * 1.25
          ? [
              [0.202, 0.327, 0.34, 0.305, p[0], p[4]],
              [0.79, 0.266, 0.64, 0.275, p[1], p[5]],
              [0.5, 0.19, 1.038, 0.195, p[2], p[5]],
              [0.9, 0.57, 1.253, 0.137, p[3], p[4]],
              [0.105, 0.565, 1.529, 0.141, p[2], p[1]],
            ]
          : [
              [0.245, 0.232, 0.34, 0.254, p[0], p[4]],
              [0.753, 0.193, 0.68, 0.214, p[1], p[5]],
              [0.5, 0.114, 1.097, 0.164, p[2], p[5]],
              [0.81, 0.824, 1.28, 0.192, p[3], p[4]],
              [0.15, 0.82, 1.48, 0.166, p[2], p[1]],
            ];
      for (const [px, py, at, radius, base, accent] of bursts) {
        rng = (seed + Math.round(at * 1000)) >>> 0;
        const cx = px * w,
          cy = py * h,
          R = radius * unit;
        const s = t - at,
          dir = px < 0.5 ? -1 : 1;
        const spark = dark ? '#fff6bb' : '#ffb526';
        if (s < 0 && s >= -0.34) {
          const flight = clamp(1 + s / 0.34);
          const point = u => [cx + dir * 0.065 * w * cos(u * PI * 0.5), mix(h, cy, 1 - pow(1 - u, 1.55))];
          for (let i = 0; i < 22; i++) {
            const u = flight - i * 0.013;
            if (u < 0) break;
            line(...point(u), ...point(max(0, u - 0.013)), scale * (3 - 0.12 * i), base, (1 - i / 22) ** 2);
          }
          const head = point(flight);
          halo(...head, 13 * scale, base, 0.5);
          dot(...head, 3.2 * scale, spark, 1);
        }
        if (s < 0 || s > 1.42) continue;
        const pop = 1 - smooth(s / 0.23);
        halo(cx, cy, R * 0.96, base, (dark ? 0.19 : 0.12) * smooth(s / 0.15) * (1 - smooth(s / 0.96)));
        halo(cx, cy, R * 0.5, spark, pop * 0.55);
        star(cx, cy, scale * pop * 27, spark, pop, 0.3, true);
        for (let i = 0; i < 86; i++) {
          const ring = i < 46 ? 0 : i < 72 ? 1 : 2;
          const a = (i / (ring === 0 ? 46 : ring === 1 ? 26 : 14)) * tau + range(-0.034, 0.034);
          const magnitude = [1, 0.67, 0.4][ring] * range(0.83, 1.08) * R;
          const age = s - range(0, 0.075),
            life = range(0.76, 1.32) - ring * 0.071;
          const color = rand() < 0.16 ? spark : ring === 1 ? accent : base,
            flick = rand();
          const dx = cos(a) * magnitude,
            dy = sin(a) * magnitude;
          if (age < 0 || age > life) continue;
          const point = u => {
            const d = 1 - exp(-u * 4.23);
            return [cx + dx * d, cy + dy * d + R * 0.36 * u * u];
          };
          const k = age / life,
            op = 1 - smooth((k - 0.44) / 0.56);
          const tip = point(age);
          const len = min(age, 0.135 + age * 0.25);
          for (let j = 1; j <= 6; j++) {
            const u = age - len * (1 - j / 6);
            line(
              ...point(u - len / 6),
              ...point(u),
              scale * (0.46 + (1.4 * j) / 6) * op + 0.12,
              color,
              op * (j / 6) ** 1.6 * 0.88,
            );
          }
          const twinkle = 0.79 + 0.21 * sin(flick * 17 + age * 21);
          dot(...tip, scale * (1.22 + flick * 1.21) * twinkle, color, op);
          if (i % 7 === 0) star(...tip, scale * 5 * twinkle, age > 0.6 ? spark : color, op, a, true);
          if (i % 3 === 0 && k > 0.32) {
            const ember = point(age * 0.82);
            dot(ember[0], ember[1] + k * k * R * 0.27, 1.3 * scale, spark, twinkle * op);
          }
        }
      }
    }
    // Rotate a shared wave and particle field around each edge.
    function aurora(t) {
      const u = t / 2.4,
        rise = smooth(u / 0.25),
        op = rise * (1 - smooth((u - 0.42) / 0.58));
      const flow = dark
        ? ['#ff6eaa', '#a185ff', '#6086ff', '#25d4ff', '#58fbd4', '#62a4ff', '#ba7cff', '#ff81aa']
        : ['#f95eae', '#9f4df7', '#4764fe', '#10b9f4', '#16cfb4', '#7182ff', '#9a54ff', '#ff77a8'];
      const breadth = unit * (0.028 + 0.147 * rise) * (0.65 + 0.35 * sqrt(op));
      for (let edge = 0; edge < 4; edge++) {
        const length = edge % 2 ? h : w;
        ctx.save();
        ctx.translate(edge === 1 || edge === 2 ? w : 0, edge > 1 ? h : 0);
        ctx.rotate((edge * PI) / 2);
        const gradient = ctx.createLinearGradient(0, 0, length, 0);
        for (let j = 0; j <= 18; j++) {
          const f = (edge * 1.37 + j / 6 + 8 - u * 3.3) % flow.length;
          const j0 = Math.floor(f),
            j1 = (j0 + 1) % flow.length;
          const rgb = [1, 3, 5].map(a =>
            Math.round(
              mix(parseInt(flow[j0].slice(a, a + 2), 16), parseInt(flow[j1].slice(a, a + 2), 16), f - j0),
            ),
          );
          gradient.addColorStop(j / 18, 'rgb(' + rgb.join(',') + ')');
        }
        const wave = (x, v) => {
          const angle = 6.28 * x + edge * 2.51;
          const y =
            0.64 +
            0.21 * sin(angle - u * 7.2 + v * 2.1) +
            0.17 * cos(angle * 1.98 + u * 5.9 - v * 3.6) +
            0.07 * sin(x * 24 - u * 6.9);
          return breadth * v * y;
        };
        ctx.fillStyle = gradient;
        ctx.strokeStyle = gradient;
        for (let pass = 0; pass < 18; pass++) {
          const v = 0.064 + pass * 0.079;
          ctx.globalAlpha = op * (pass === 0 ? 0.66 : 0.099 * pow(1 - pass / 19, 1.55));
          ctx.beginPath();
          ctx.moveTo(0, 0);
          for (let j = 0; j <= 80; j++) ctx.lineTo((j / 80) * length, wave(j / 80, v));
          ctx.lineTo(length, 0);
          ctx.closePath();
          ctx.fill();
        }
        for (let strand = 0; strand < 7; strand++) {
          const k = strand / 7;
          ctx.globalAlpha = op * (1 - k) * 0.59;
          ctx.strokeStyle = strand === 2 ? (dark ? '#d5faff' : '#f9faff') : gradient;
          ctx.lineWidth = scale * (strand === 0 ? 1.65 : 0.76);
          ctx.beginPath();
          for (let j = 0; j <= 88; j++) {
            const x = j / 88;
            const factor = 0.31 + 0.24 * sin(x * 8.6 - 6.0 * u + edge + 2 * k) + 0.28 * k;
            ctx.lineTo(x * length, wave(x, factor) * (1 + 0.52 * k));
          }
          ctx.stroke();
        }
        for (let i = 0; i < length / 13; i++) {
          const x = rand(),
            a = range(0, 0.4),
            life = range(0.24, 0.62);
          const v = (u - a) / life,
            r = range(0.9, 2.6) * scale,
            angle = range(-0.45, 0.45);
          const color = pick(flow);
          if (v < 0 || v > 1) continue;
          const y = wave(x, 1) * 0.65 + unit * 0.137 * v,
            dx = length * x + unit * 0.061 * v;
          const twinkle = sin(v * PI) ** 1.35;
          if (i % 6 === 0) star(dx, y, r * 4 * twinkle, color, twinkle * op, angle + v * 0.49, true);
          else dot(dx, y, r * twinkle, color, op * twinkle);
        }
        ctx.restore();
      }
    }

    const render = { paper, stars, fireworks, aurora }[mode];

    function resize() {
      const dpr = min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      unit = min(w, h);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = 'round';
      scale = min(1.24, max(0.66, sqrt(unit / 465)));
    }

    function draw(seconds) {
      if (!unit) return;
      ctx.clearRect(0, 0, w, h);
      rng = seed;
      ctx.save();
      render(seconds);
      ctx.restore();
    }

    return { resize, draw };
  }

  globalThis.__wbShowCompletionEffect = (parent, effect, onFinish) => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!parent?.isConnected || document.hidden || reduced.matches) return false;

    const mode = choices.includes(effect) ? effect : choices[Math.floor(Math.random() * choices.length)];
    const duration = durations[mode] * 1000;
    const theme =
      parent.dataset.wbTheme ||
      document.documentElement.dataset.theme ||
      getComputedStyle(parent).colorScheme;
    const dark =
      theme === 'dark' || (theme !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    const canvas = document.createElement('canvas');
    canvas.className = 'completion-confetti';
    canvas.dataset.effect = mode;
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText =
      'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483647';
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    const renderer = createRenderer(ctx, mode, dark);
    const observer = new ResizeObserver(renderer.resize);
    const listeners = new AbortController();
    const { signal } = listeners;
    let frame, timer;

    function cancel() {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      listeners.abort();
      observer.disconnect();
      canvas.remove();
      cancelActive = null;
    }

    function finish() {
      if (cancelActive !== cancel) return;
      cancel();
      onFinish?.();
    }

    function checkVisibility() {
      if (document.hidden || reduced.matches) finish();
    }

    function advance(now) {
      const elapsed = now - start;
      if (elapsed >= duration) return finish();
      if (elapsed > 0) renderer.draw(elapsed / 1000);
      frame = requestAnimationFrame(advance);
    }

    // Only the latest effect may release the shared overlay host.
    cancelActive?.();
    cancelActive = cancel;
    parent.appendChild(canvas);
    observer.observe(canvas);
    document.addEventListener('visibilitychange', checkVisibility, { signal });
    window.addEventListener('pagehide', finish, { signal });
    reduced.addEventListener('change', checkVisibility, { signal });
    const start = performance.now();
    frame = requestAnimationFrame(advance);
    timer = setTimeout(finish, duration + 250);
    return true;
  };
})();
