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
})();
