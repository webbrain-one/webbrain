// Murshid homepage: pick the visitor's system in the terminal and the platform
// cards, copy the commands, and reveal sections as they scroll in.

(() => {
  // Leave the localized #get link in place unless a desktop installer fits.
  // Android reports Linux, and iPadOS can present a desktop Mac user agent.
  const desktopOS = () => {
    const ua = navigator.userAgent;
    if (/Android|iPhone|iPad|iPod|Mobile|Tablet|CrOS/i.test(ua)) return null;
    if (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) return null;
    if (/Macintosh/.test(ua)) return 'mac';
    if (/\b(?:arm|aarch64|i[3-6]86)/i.test(ua)) return null;
    if (/Windows NT/.test(ua)) return 'win';
    if (/Linux/.test(ua)) return 'linux';
    return null;
  };
  const os = desktopOS();

  // Murshid is included on the repository's default branch.
  const REPO = 'https://github.com/webbrain-one/webbrain.git';
  // "Exclude binaries": only the latest commit, and only the folders Murshid
  // runs from (apps/murshid/ and the WebBrain extension in src/chrome), so the
  // history, release zips, videos and test fixtures are never downloaded.
  const FAST_CLONE = `git clone --depth 1 --filter=blob:none --sparse ${REPO}`;
  const COMMANDS = {
    fast: {
      win: `${FAST_CLONE}\ncd webbrain; git sparse-checkout set apps/murshid src/chrome\ncd apps/murshid; npm install; npm start`,
      mac: `${FAST_CLONE}\ncd webbrain && git sparse-checkout set apps/murshid src/chrome\ncd apps/murshid && npm install && npm start`,
      linux: `${FAST_CLONE}\ncd webbrain && git sparse-checkout set apps/murshid src/chrome\ncd apps/murshid && npm install && npm start`,
    },
    full: {
      win: `git clone ${REPO}\ncd webbrain\\apps\\murshid; npm install; npm start`,
      mac: `git clone ${REPO}\ncd webbrain/apps/murshid && npm install && npm start`,
      linux: `git clone ${REPO}\ncd webbrain/apps/murshid && npm install && npm start`,
    },
  };

  const terminal = document.querySelector('[data-terminal]');
  if (terminal) {
    const code = terminal.querySelector('[data-cmd]');
    const tabs = [...terminal.querySelectorAll('[data-os]')];
    const fast = terminal.querySelector('[data-fast]');
    const note = terminal.querySelector('[data-fast-note]');
    let which = os || 'win';
    const show = () => {
      tabs.forEach((tab) => tab.setAttribute('aria-selected', String(tab.dataset.os === which)));
      code.textContent = COMMANDS[fast.checked ? 'fast' : 'full'][which];
      note.hidden = !fast.checked;
    };
    tabs.forEach((tab) => tab.addEventListener('click', () => { which = tab.dataset.os; show(); }));
    fast.addEventListener('change', show);
    show();

    const copy = terminal.querySelector('.copy');
    const copyLabel = copy.getAttribute('aria-label');
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(code.textContent);
        copy.classList.add('done');
        copy.setAttribute('aria-label', copy.dataset.copied);
        setTimeout(() => {
          copy.classList.remove('done');
          copy.setAttribute('aria-label', copyLabel);
        }, 1600);
      } catch {
        const range = document.createRange();
        range.selectNodeContents(code);
        const sel = getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      }
    });
  }

  // The circle at the end of the nav turns the top of the page yellow or red
  // (the rest of the page stays as it is). The <head> script has already
  // applied a remembered choice; here the button follows it, the other hero
  // picture is fetched once the page has loaded, and a switch waits for that
  // picture so the colours and the picture change together.
  const hue = document.querySelector('[data-hue]');
  const photo = document.querySelector('.arch .photo');
  if (hue) {
    const root = document.documentElement;
    const meta = document.querySelector('meta[name="theme-color"]');
    const THEME = { yellow: '#e2aa3a', red: '#9e1b2b' };
    const ready = {};
    const load = (name) => {
      if (!photo) return Promise.resolve();
      return ready[name] ||= new Promise((resolve) => {
        const img = new Image();
        img.src = photo.dataset[name];
        img.decode().then(resolve, resolve);
      });
    };
    const current = () => (root.dataset.hero === 'red' ? 'red' : 'yellow');
    const sync = () => {
      const red = current() === 'red';
      hue.setAttribute('aria-pressed', String(red));
      hue.title = red ? hue.dataset.toYellow : hue.dataset.toRed;
    };
    sync();
    if (photo) {
      const prefetch = () => setTimeout(() => load(current() === 'red' ? 'yellow' : 'red'), 400);
      if (document.readyState === 'complete') prefetch();
      else addEventListener('load', prefetch, { once: true });
    }

    hue.addEventListener('click', async () => {
      const next = current() === 'red' ? 'yellow' : 'red';
      await load(next);
      const apply = () => {
        root.dataset.hero = next;
        if (photo) photo.src = photo.dataset[next];
        meta?.setAttribute('content', THEME[next]);
        sync();
      };
      try { localStorage.setItem('murshid-hero', next); } catch {}
      if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        document.startViewTransition(apply);
      } else {
        apply();
      }
    });
  }

  const platform = os && document.querySelector(`[data-platform="${os}"]`);
  platform?.classList.add('is-you');

  // Visitors get their installer straight from the hero
  // (on Linux, the AppImage, which runs on any distribution).
  const get = document.querySelector('[data-get]');
  const installer = platform?.querySelector('.download');
  if (get && installer) {
    get.href = installer.getAttribute('href');
    get.setAttribute('download', '');
    // The system's name stays English: in Turkish capitals, Windows would
    // become WİNDOWS.
    const label = get.dataset[os];
    const name = { win: 'Windows', mac: 'macOS', linux: 'Linux' }[os];
    const at = label.indexOf(name);
    const text = get.querySelector('span');
    if (at < 0) text.textContent = label;
    else {
      const word = document.createElement('span');
      word.lang = 'en';
      word.textContent = name;
      text.replaceChildren(label.slice(0, at), word, label.slice(at + name.length));
    }
  }

  // The language menu in the nav (a <details>): close it on a click outside
  // or on Escape, which returns focus to its button.
  const lang = document.querySelector('[data-lang]');
  if (lang) {
    document.addEventListener('click', (event) => {
      if (lang.open && !lang.contains(event.target)) lang.open = false;
    });
    lang.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && lang.open) {
        lang.open = false;
        lang.querySelector('summary').focus();
      }
    });
  }

  const targets = document.querySelectorAll('.card, .steps li, .platform, .section-head, .tray-inner > *, .compare-card, .doc-card');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      }
    }, { rootMargin: '0px 0px -8% 0px' });
    targets.forEach((el, i) => {
      el.classList.add('reveal');
      el.style.transitionDelay = `${(i % 3) * 80}ms`;
      io.observe(el);
    });
  }

  // Click-to-enlarge modal lightbox for hero & comparison screenshots (uses highest-res WebP source).
  const shotFrames = [...document.querySelectorAll('.subhero-frame, .compare-shot, .shot figure')];
  if (shotFrames.length && typeof HTMLDialogElement === 'function') {
    const SVG_NS = 'http://www.w3.org/2000/svg';
    const svgEl = (paths) => {
      const s = document.createElementNS(SVG_NS, 'svg');
      s.setAttribute('viewBox', '0 0 24 24');
      for (const d of paths) {
        const p = document.createElementNS(SVG_NS, 'path');
        p.setAttribute('d', d);
        s.append(p);
      }
      return s;
    };

    const dlg = document.createElement('dialog');
    dlg.className = 'lightbox';
    const box = document.createElement('figure');
    box.className = 'lightbox-box';
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'lightbox-close';
    closeBtn.setAttribute('aria-label', 'Close');
    closeBtn.append(svgEl(['M6 6l12 12', 'M18 6L6 18']));
    const fullImg = document.createElement('img');
    const fullCap = document.createElement('figcaption');
    fullCap.className = 'lightbox-caption';
    box.append(fullImg, fullCap);
    dlg.append(closeBtn, box);
    document.body.append(dlg);

    closeBtn.addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', (event) => {
      if (event.target === dlg) dlg.close();
    });

    const bestSrcFor = (pic, img) => {
      const source = pic?.querySelector('source[type="image/webp"], source[srcset]');
      if (source?.srcset) {
        const entries = source.srcset.split(',').map((s) => s.trim().split(/\s+/)[0]).filter(Boolean);
        if (entries.length) return new URL(entries[entries.length - 1], document.baseURI).href;
      }
      return img.currentSrc || img.src;
    };

    for (const frame of shotFrames) {
      const pic = frame.querySelector('picture');
      const img = pic?.querySelector('img') || frame.querySelector('img');
      if (!pic || !img) continue;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'zoom-btn';
      btn.setAttribute('aria-label', img.alt || 'Screenshot');
      const badge = document.createElement('span');
      badge.className = 'zoom-badge';
      badge.setAttribute('aria-hidden', 'true');
      badge.append(svgEl(['M15 3h6v6', 'M9 21H3v-6', 'M21 3l-7 7', 'M3 21l7-7']));
      pic.replaceWith(btn);
      btn.append(pic, badge);

      btn.addEventListener('click', () => {
        const figure = frame.closest('figure') || frame;
        const caption = figure.querySelector('figcaption')?.textContent?.trim() || img.alt || '';
        fullImg.src = bestSrcFor(pic, img);
        fullImg.alt = img.alt || '';
        fullCap.textContent = caption;
        fullCap.hidden = !caption;
        dlg.showModal();
      });
    }
  }

  // The screenshot stays available without JS. Only an explicit Play starts
  // the timer, and choosing a single feature holds it open for reading.
  const tour = document.querySelector('#tour');
  if (tour) {
    const steps = [...tour.querySelectorAll('button[data-feature]')];
    const overlay = tour.querySelector('.tour-overlay');
    const play = tour.querySelector('.tour-play');
    const close = tour.querySelector('.tour-close');
    const copy = tour.querySelector('.tour-copy');
    let current = -1;
    let timer;

    function show(index, playing = false) {
      clearTimeout(timer);
      const step = steps[index];
      tour.classList.toggle('playing', playing && !!step);
      steps.forEach((button) => button.setAttribute('aria-pressed', String(button === step)));
      if (!step) {
        if (document.activeElement === close) play.focus({ preventScroll: true });
        tour.classList.remove('touring');
        current = -1;
        return;
      }
      if (current !== index) {
        current = index;
        overlay.dataset.feature = step.dataset.feature;
        tour.classList.add('touring');
        const title = document.createElement('h3');
        title.textContent = step.textContent.trim();
        const detail = document.createElement('p');
        detail.textContent = step.dataset.detail;
        copy.replaceChildren(title, detail);
      }
      if (playing) timer = setTimeout(() => show(index + 1, true), 5000);
    }

    play.addEventListener('click', () => show(Math.max(current, 0), !tour.classList.contains('playing')));
    steps.forEach((button, i) => button.addEventListener('click', () => show(current === i ? -1 : i)));
    close.addEventListener('click', () => show(-1));
    tour.querySelector('.zoom-btn')?.addEventListener('click', () => show(-1));
    tour.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') show(-1);
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) show(current);
    });
    tour.querySelector('.tour-controls').hidden = false;
  }

  // Hovering the red/yellow hero reveals a localized 3D tensor lattice with
  // random digits suspended inside each voxel cell, anchored to the background.
  const hero = document.querySelector('.hero, .subhero');
  if (hero && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const canvas = document.createElement('canvas');
    canvas.className = 'hero-tensor';
    canvas.setAttribute('aria-hidden', 'true');
    const anchor = hero.querySelector('.hero-rays');
    if (anchor) anchor.after(canvas);
    else hero.prepend(canvas);

    const ctx = canvas.getContext('2d');
    const scratch = document.createElement('canvas');
    const sctx = scratch.getContext('2d');
    if (ctx && sctx) {
      const RADIUS = 96;
      const PAD = 14;
      const SIZE = (RADIUS + PAD) * 2;
      const HALF = SIZE / 2;
      const STRIDE = 34;
      const CUBE = 22;
      const H = CUBE / 2;
      const FOCAL = 560;
      const CAM_Z = 150;
      const BASE_YAW = 0.58;   // ~33°: reveals crisp front + right faces
      const BASE_PITCH = 0.44; // ~25°: tilts top face toward viewer
      const COS_Y0 = Math.cos(BASE_YAW);
      const TAN_Y0 = Math.tan(BASE_YAW);
      const COS_P0 = Math.cos(BASE_PITCH);
      const SIN_P0 = Math.sin(BASE_PITCH);
      const SCALE0 = FOCAL / (FOCAL + CAM_Z);
      const MONO_FONT = '"Plex Mono", "IBM Plex Mono", ui-monospace, Consolas, monospace';

      let dpr = 1;
      let width = 0;
      let height = 0;
      let inside = false;
      let hasPointer = false;
      let tx = 0;
      let ty = 0;
      let sx = 0;
      let sy = 0;
      let vx = 0;
      let vy = 0;
      let reveal = 0;
      let raf = 0;
      let lastTs = 0;

      const resize = () => {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = hero.clientWidth;
        height = hero.clientHeight;
        canvas.width = Math.max(1, Math.round(width * dpr));
        canvas.height = Math.max(1, Math.round(height * dpr));
        scratch.width = Math.round(SIZE * dpr);
        scratch.height = Math.round(SIZE * dpr);
      };
      resize();
      if ('ResizeObserver' in window) {
        new ResizeObserver(resize).observe(hero);
      } else {
        addEventListener('resize', resize, { passive: true });
      }

      // Fast deterministic integer hash → [0, 1)
      const hash3 = (x, y, z) => {
        let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
        h = Math.imul(h ^ (h >>> 13), 1274126177);
        return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
      };

      const digitFor = (ix, iy, iz, timeMs, isHot) => {
        const seed = hash3(ix, iy, iz);
        const period = isHot ? 210 : 320 + Math.floor(seed * 880);
        const tick = Math.floor((timeMs + seed * 4000) / period);
        const step = isHot ? tick : Math.floor(tick * 0.45);
        return Math.floor(hash3(ix + step * 7, iy - step * 11, iz + step * 13) * 10);
      };

      const project = (lx, ly, lz, cosY, sinY, cosP, sinP) => {
        const x1 = lx * cosY + lz * sinY;
        const z1 = -lx * sinY + lz * cosY;
        const y2 = ly * cosP - z1 * sinP;
        const z2 = ly * sinP + z1 * cosP;
        const scale = FOCAL / (FOCAL + z2 + CAM_Z);
        return { x: HALF + x1 * scale, y: HALF + y2 * scale, z: z2, s: scale };
      };

      const fillQuad = (p0, p1, p2, p3, fillStyle) => {
        sctx.beginPath();
        sctx.moveTo(p0.x, p0.y);
        sctx.lineTo(p1.x, p1.y);
        sctx.lineTo(p2.x, p2.y);
        sctx.lineTo(p3.x, p3.y);
        sctx.closePath();
        sctx.fillStyle = fillStyle;
        sctx.fill();
      };

      const drawEdge = (a, b) => {
        sctx.moveTo(a.x, a.y);
        sctx.lineTo(b.x, b.y);
      };

      const render = (ts) => {
        raf = 0;
        const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
        lastTs = ts;

        const prevX = sx;
        const prevY = sy;
        const follow = 1 - Math.exp(-dt * 18);
        sx += (tx - sx) * follow;
        sy += (ty - sy) * follow;
        vx = vx * 0.84 + ((sx - prevX) / Math.max(dt, 0.008)) * 0.16;
        vy = vy * 0.84 + ((sy - prevY) / Math.max(dt, 0.008)) * 0.16;

        const rate = inside ? 9.5 : 5.5;
        reveal += ((inside ? 1 : 0) - reveal) * (1 - Math.exp(-dt * rate));

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);

        if (!inside && reveal < 0.003) {
          reveal = 0;
          lastTs = 0;
          return;
        }

        const isRed = document.documentElement.dataset.hero === 'red';
        const palette = isRed
          ? {
              recess: 'rgba(26, 4, 8, 0.14)',
              rim: 'rgba(240, 205, 126, 0.04)',
              edgeRgb: '240, 205, 126',
              innerRgb: '244, 234, 214',
              digitRgb: '244, 234, 214',
              hotDigitRgb: '240, 205, 126',
              topRgb: '240, 205, 126',
              frontRgb: '179, 32, 47',
              sideRgb: '42, 6, 12',
              hotTopRgb: '240, 205, 126',
              hotFrontRgb: '240, 205, 126',
              hotSideRgb: '92, 12, 24',
            }
          : {
              recess: 'rgba(74, 9, 18, 0.045)',
              rim: 'rgba(255, 248, 226, 0.12)',
              edgeRgb: '74, 9, 18',
              innerRgb: '74, 9, 18',
              digitRgb: '74, 9, 18',
              hotDigitRgb: '158, 27, 43',
              topRgb: '255, 248, 226',
              frontRgb: '234, 184, 72',
              sideRgb: '74, 9, 18',
              hotTopRgb: '255, 250, 232',
              hotFrontRgb: '158, 27, 43',
              hotSideRgb: '74, 9, 18',
            };

        sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        sctx.clearRect(0, 0, SIZE, SIZE);

        // Subtle recessed aperture tint behind the 3D tensor
        const bgGrad = sctx.createRadialGradient(HALF, HALF, 16, HALF, HALF, RADIUS);
        bgGrad.addColorStop(0, palette.recess);
        bgGrad.addColorStop(0.72, palette.rim);
        bgGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        sctx.fillStyle = bgGrad;
        sctx.fillRect(0, 0, SIZE, SIZE);

        // Subtle 3D tilt responding to pointer position/velocity + slow breathing
        const normX = width ? (sx / width - 0.5) : 0;
        const normY = height ? (sy / height - 0.5) : 0;
        const velX = Math.max(-0.07, Math.min(0.07, vx * 0.0001));
        const velY = Math.max(-0.07, Math.min(0.07, vy * 0.0001));
        const yaw = BASE_YAW + normX * 0.10 + velX + Math.sin(ts * 0.00075) * 0.025;
        const pitch = BASE_PITCH + normY * 0.08 + velY + Math.cos(ts * 0.00062) * 0.02;
        const cosY = Math.cos(yaw);
        const sinY = Math.sin(yaw);
        const cosP = Math.cos(pitch);
        const sinP = Math.sin(pitch);

        // Exact 2D→3D plane inversion so the tensor stays anchored to the background
        const worldX = sx / (SCALE0 * COS_Y0);
        const worldY = (sy - sx * TAN_Y0 * SIN_P0) / (SCALE0 * COS_P0);
        const camX = worldX / STRIDE;
        const camY = worldY / STRIDE;
        const cxCell = Math.round(camX);
        const cyCell = Math.round(camY);

        // Collect all 3D sub-cubes in a local 3-slice deep tensor neighborhood
        const span = 3;
        const cubes = [];
        for (let iz = 0; iz < 3; iz++) {
          const lz = iz * STRIDE;
          for (let iy = cyCell - span; iy <= cyCell + span; iy++) {
            const ly = (iy - camY) * STRIDE;
            for (let ix = cxCell - span; ix <= cxCell + span; ix++) {
              const lx = (ix - camX) * STRIDE;
              const center = project(lx, ly, lz, cosY, sinY, cosP, sinP);
              const dx = center.x - HALF;
              const dy = center.y - HALF;
              if (dx * dx + dy * dy > (RADIUS + CUBE) * (RADIUS + CUBE)) continue;
              cubes.push({ ix, iy, iz, lx, ly, lz, center });
            }
          }
        }

        // True painter's order across all 3 axes (back-to-front by projected depth)
        cubes.sort((a, b) => b.center.z - a.center.z);

        // Subtle inter-voxel axis rails connecting neighboring cube centers
        sctx.beginPath();
        for (const c of cubes) {
          if (c.iz < 2) {
            const nextZ = project(c.lx, c.ly, c.lz + STRIDE, cosY, sinY, cosP, sinP);
            drawEdge(c.center, nextZ);
          }
        }
        sctx.strokeStyle = `rgba(${palette.edgeRgb}, 0.14)`;
        sctx.lineWidth = 0.75;
        sctx.stroke();

        sctx.textAlign = 'center';
        sctx.textBaseline = 'middle';

        for (const c of cubes) {
          const { ix, iy, iz, lx, ly, lz } = c;
          const depthFade = iz === 0 ? 1 : iz === 1 ? 0.52 : 0.24;
          const isHovered = iz === 0 && ix === cxCell && iy === cyCell;
          const weight = hash3(ix * 3 + 5, iy * 5 + 7, iz * 7 + 11);
          const isActive = isHovered || (iz === 0 && weight > 0.76);

          // Project the 8 corners of this 3D sub-cube
          const fTL = project(lx - H, ly - H, lz - H, cosY, sinY, cosP, sinP);
          const fTR = project(lx + H, ly - H, lz - H, cosY, sinY, cosP, sinP);
          const fBR = project(lx + H, ly + H, lz - H, cosY, sinY, cosP, sinP);
          const fBL = project(lx - H, ly + H, lz - H, cosY, sinY, cosP, sinP);
          const bTL = project(lx - H, ly - H, lz + H, cosY, sinY, cosP, sinP);
          const bTR = project(lx + H, ly - H, lz + H, cosY, sinY, cosP, sinP);
          const bBR = project(lx + H, ly + H, lz + H, cosY, sinY, cosP, sinP);
          const bBL = project(lx - H, ly + H, lz + H, cosY, sinY, cosP, sinP);

          // 1. Faint inner glass edges meeting at the hidden far corner (bBL)
          sctx.beginPath();
          drawEdge(bBL, bTL);
          drawEdge(bBL, bBR);
          drawEdge(bBL, fBL);
          sctx.strokeStyle = `rgba(${palette.innerRgb}, ${(0.16 * depthFade).toFixed(3)})`;
          sctx.lineWidth = 0.65;
          sctx.stroke();

          // 2. Three visible 3D faces with subtle directional shading (Top / Right / Front)
          const topA = (isHovered ? 0.22 : isActive ? 0.15 : 0.09) * depthFade;
          const sideA = (isHovered ? 0.20 : isActive ? 0.14 : 0.09) * depthFade;
          const frontA = (isHovered ? 0.13 : isActive ? 0.08 : 0.05) * depthFade;
          fillQuad(fTL, fTR, bTR, bTL, `rgba(${isActive ? palette.hotTopRgb : palette.topRgb}, ${topA.toFixed(3)})`);
          fillQuad(fTR, bTR, bBR, fBR, `rgba(${isActive ? palette.hotSideRgb : palette.sideRgb}, ${sideA.toFixed(3)})`);
          fillQuad(fTL, fTR, fBR, fBL, `rgba(${isActive ? palette.hotFrontRgb : palette.frontRgb}, ${frontA.toFixed(3)})`);

          // 3. Random digit suspended inside the 3D cube (just behind its front face)
          const digitPt = project(lx, ly, lz - H * 0.45, cosY, sinY, cosP, sinP);
          const digit = digitFor(ix, iy, iz, ts, isHovered);
          const fontSize = (isHovered ? 11.5 : 10.5) * digitPt.s;
          sctx.font = `${isActive ? 600 : 500} ${fontSize.toFixed(1)}px ${MONO_FONT}`;
          const digitAlpha = (isHovered ? 0.78 : isActive ? 0.66 : 0.54) * depthFade;
          sctx.fillStyle = `rgba(${isActive ? palette.hotDigitRgb : palette.digitRgb}, ${digitAlpha.toFixed(3)})`;
          sctx.fillText(String(digit), digitPt.x, digitPt.y);

          // 4. Crisp 3D cube edges (Front, Top, Right faces)
          sctx.beginPath();
          drawEdge(fTL, fTR); drawEdge(fTR, fBR); drawEdge(fBR, fBL); drawEdge(fBL, fTL);
          drawEdge(fTL, bTL); drawEdge(bTL, bTR); drawEdge(bTR, fTR);
          drawEdge(bTR, bBR); drawEdge(bBR, fBR);
          const edgeAlpha = (isHovered ? 0.62 : isActive ? 0.44 : 0.29) * depthFade;
          sctx.strokeStyle = `rgba(${palette.edgeRgb}, ${edgeAlpha.toFixed(3)})`;
          sctx.lineWidth = isHovered ? 1.05 : iz === 0 ? 0.85 : 0.7;
          sctx.stroke();
        }

        // Feather the localized spotlight smoothly into the hero background
        sctx.globalCompositeOperation = 'destination-in';
        const mask = sctx.createRadialGradient(HALF, HALF, RADIUS * 0.12, HALF, HALF, RADIUS);
        mask.addColorStop(0, 'rgba(0, 0, 0, 1)');
        mask.addColorStop(0.46, 'rgba(0, 0, 0, 0.82)');
        mask.addColorStop(0.75, 'rgba(0, 0, 0, 0.20)');
        mask.addColorStop(1, 'rgba(0, 0, 0, 0)');
        sctx.fillStyle = mask;
        sctx.fillRect(0, 0, SIZE, SIZE);
        sctx.globalCompositeOperation = 'source-over';

        const eased = reveal * reveal * (3 - 2 * reveal);
        ctx.globalAlpha = eased * 0.78;
        ctx.drawImage(scratch, 0, 0, scratch.width, scratch.height, sx - HALF, sy - HALF, SIZE, SIZE);
        ctx.globalAlpha = 1;

        raf = requestAnimationFrame(render);
      };

      const start = () => {
        if (!raf) raf = requestAnimationFrame(render);
      };

      addEventListener('pointermove', (event) => {
        if (event.pointerType === 'touch') return;
        const rect = hero.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        if (x >= 0 && y >= 0 && x <= rect.width && y <= rect.height) {
          tx = x;
          ty = y;
          if (!hasPointer || !inside) {
            if (reveal < 0.05) {
              sx = x;
              sy = y;
            }
            hasPointer = true;
          }
          inside = true;
          start();
        } else if (inside) {
          inside = false;
          start();
        }
      }, { passive: true });

      const hide = () => {
        if (inside) {
          inside = false;
          start();
        }
      };
      document.addEventListener('pointerleave', hide);
      addEventListener('blur', hide);
    }
  }
})();
