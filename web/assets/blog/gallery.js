// Enhance the article's figures in place. With scripting disabled the current
// screenshots and captions are still a readable, linear release tour.
(() => {
  const icons = {
    left: 'M15 5l-7 7 7 7',
    right: 'M9 5l7 7-7 7',
    compare: 'M2 4h20v16H2z M12 4v16',
    flip: 'M4 8a9 9 0 1 1 0 8M4 3v6h6M12 7v5l3 2',
    expand: 'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
    close: 'M6 6l12 12M18 6 6 18',
  };

  function element(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  }

  function button(className, label, click, icon, text) {
    const el = element('button', className, text);
    el.type = 'button';
    el.setAttribute('aria-label', label);
    if (icon) {
      const ns = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(ns, 'svg');
      const path = document.createElementNS(ns, 'path');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('aria-hidden', 'true');
      path.setAttribute('d', icons[icon]);
      svg.append(path);
      if (icon === 'right') el.append(svg);
      else el.prepend(svg);
    }
    el.addEventListener('click', click);
    return el;
  }

  function dialog(className) {
    const box = element('dialog', className);
    box.addEventListener('click', event => {
      if (event.target !== box) return;
      const rect = box.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) box.close();
    });
    document.body.append(box);
    return box;
  }

  const details = dialog('details');
  const zoom = dialog('zoom');
  const closeButton = box => button('circle', 'Close', () => box.close(), 'close');

  function openZoom(source) {
    const enlarged = source.cloneNode(true);
    const menu = enlarged.querySelector('.options');
    if (menu) menu.inert = true;
    enlarged.addEventListener('click', () => zoom.close());
    zoom.setAttribute('aria-label', source.alt || source.querySelector('img').alt);
    zoom.replaceChildren(closeButton(zoom), enlarged);
    zoom.showModal();
  }

  function showDetails(title, subtitle) {
    const header = element('div', 'details-head');
    const heading = element('div');
    heading.append(element('h2', '', title), element('p', 'origin', subtitle));
    header.append(heading, closeButton(details));
    const body = element('div', 'dialog-body');
    details.setAttribute('aria-label', title);
    details.replaceChildren(header, body);
    return body;
  }

  // The extension uses a native picker. Here choices only update the caption.
  function downloadPreview(info) {
    const menu = element('div', 'options');
    menu.setAttribute('role', 'group');
    menu.setAttribute('aria-label', 'Try the download options');
    const choices = [
      ['Video up to 360p', 'Request a smaller video up to 360p. The source determines the available resolutions.'],
      ['Video up to 720p', 'Request a video up to 720p. A lower resolution may be available instead.'],
      ['Audio only', 'Request the soundtrack without the video. Available formats depend on the source.'],
    ];
    for (const [label, caption] of choices) {
      const choice = button('', label, () => {
        for (const item of menu.children) item.setAttribute('aria-pressed', item === choice);
        info.textContent = caption + ' This is a preview only.';
      }, null, label);
      choice.setAttribute('aria-pressed', 'false');
      menu.append(choice);
    }
    return menu;
  }

  function screenshot(figure, info, compare) {
    const frame = element('div', 'frame');
    const shot = element('div', 'shot');
    const image = figure.querySelector('img').cloneNode();
    image.loading = 'eager';
    shot.style.setProperty('--ratio', image.width / image.height);
    shot.append(image);
    if (figure.hasAttribute('data-options')) shot.append(downloadPreview(info));
    const label = compare ? 'Compare views' : 'Enlarge screenshot';
    frame.append(shot, button('enlarge', label + ' — ' + image.alt, compare || (() => openZoom(shot))));
    return frame;
  }

  function description(figure) {
    const caption = figure.querySelector('figcaption');
    return (caption.querySelector('p') || caption).textContent;
  }

  const switches = document.querySelectorAll('[data-view]');
  const cards = Array.from(document.querySelectorAll('#extension .card'), setupCard);

  function updateSwitches() {
    for (const control of switches) {
      const active = cards.every(card => card.before === (control.dataset.view === 'before'));
      control.setAttribute('aria-pressed', active);
    }
  }

  function setupCard(card) {
    const title = card.querySelector('h2').textContent;
    const origin = card.querySelector('.origin').textContent;
    const priorLabel = card.dataset.prior || 'Before';
    const slides = [];
    // A "before" figure applies until the next one in the same card.
    let prior;
    for (const figure of card.querySelectorAll('figure')) {
      if (figure.classList.contains('before')) prior = figure;
      else slides.push({ prior, figure, label: figure.querySelector('h3').textContent });
      figure.remove();
    }
    const state = { index: 0, before: false, render };
    const step = element('div', 'step');
    const caption = element('h3');
    const pager = element('div', 'pager');
    pager.append(
      button('circle', 'Previous screen', () => move(-1), 'left'),
      button('circle', 'Next screen', () => move(1), 'right'),
    );
    step.append(caption, pager);
    const info = element('p', 'info');
    info.setAttribute('aria-live', 'polite');
    const bottom = element('div', 'bottom');
    const flip = button('flip', 'Show before', () => {
      state.before = !state.before;
      render();
      updateSwitches();
    }, 'flip', 'Show before');
    bottom.append(flip, button('compare', 'Compare ' + title + ' side by side', open, 'compare', 'Side by side'));
    card.append(step, info, bottom);

    function render() {
      const slide = slides[state.index];
      const current = state.before ? slide.prior : slide.figure;
      const frame = screenshot(current, info, open);
      if (state.before) frame.append(element('span', 'old-label', priorLabel));
      card.querySelector('.frame')?.remove();
      step.before(frame);
      const count = (state.index + 1) + ' / ' + slides.length;
      caption.replaceChildren(element('span', 'num', count), slide.label);
      info.textContent = description(current);
      const label = state.before ? 'Show after' : 'Show before';
      flip.lastChild.textContent = label;
      flip.setAttribute('aria-label', label);
      flip.setAttribute('aria-pressed', state.before);
    }

    function move(delta, focus) {
      state.index = (state.index + delta + slides.length) % slides.length;
      state.before = false;
      render();
      updateSwitches();
      if (details.open) drawComparison(focus);
    }

    function navigate(event) {
      if (zoom.open || event.altKey || event.ctrlKey || event.metaKey) return;
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      move(event.key === 'ArrowRight' ? 1 : -1, 'tab');
    }

    function open() {
      drawComparison();
      details.addEventListener('keydown', navigate);
      details.addEventListener('close', () => {
        details.removeEventListener('keydown', navigate);
        if (!card.contains(document.activeElement)) bottom.querySelector('.compare').focus({ preventScroll: true });
      }, { once: true });
      details.showModal();
      details.scrollTop = 0;
    }

    function drawComparison(focus) {
      const body = showDetails(title, origin);
      const slide = slides[state.index];
      const tags = element('div', 'tags');
      tags.setAttribute('role', 'group');
      tags.setAttribute('aria-label', 'Screens');
      slides.forEach(({ label }, index) => {
        const tab = button('', label, () => move(index - state.index, 'tab'), null, label);
        tab.setAttribute('aria-pressed', index === state.index);
        tags.append(tab);
      });
      const duo = element('div', 'duo');
      for (const [figure, label] of [[slide.prior, priorLabel], [slide.figure, 'After']]) {
        const panel = element('div', figure === slide.prior ? 'prior' : 'after');
        const text = element('p', 'info', description(figure));
        text.setAttribute('aria-live', 'polite');
        panel.append(element('h3', '', label), screenshot(figure, text), text);
        duo.append(panel);
      }
      const tools = element('div', 'tools');
      const prev = button('', 'Previous screen', () => move(-1, 'prev'), 'left', 'Previous');
      const next = button('', 'Next screen', () => move(1, 'next'), 'right', 'Next');
      tools.append(prev, element('span', '', (state.index + 1) + ' / ' + slides.length + ' · ' + slide.label), next);
      body.append(tags, duo, tools);
      const tab = tags.children[state.index];
      tags.scrollLeft = tab.offsetLeft - tags.offsetLeft - tags.clientWidth / 2 + tab.clientWidth / 2;
      details.scrollTop = 0;
      if (focus) ({ tab, prev, next })[focus].focus({ preventScroll: true });
    }

    card.addEventListener('keydown', navigate);
    render();
    return state;
  }

  for (const control of switches) {
    control.addEventListener('click', () => {
      for (const card of cards) {
        card.before = control.dataset.view === 'before';
        card.render();
      }
      updateSwitches();
    });
  }
  document.querySelector('.switch').hidden = false;

  for (const link of document.querySelectorAll('nav a[href^="#"]')) {
    const count = document.querySelector(link.hash).querySelectorAll('.card').length;
    link.append(element('span', '', count));
  }

  for (const card of document.querySelectorAll('#guides .card')) {
    const image = card.querySelector('img:not(.before)');
    const old = card.querySelector('.before');
    const title = card.querySelector('h3').textContent;
    function preview() {
      if (!old) return openZoom(image);
      const body = showDetails(title, 'Select an image to enlarge it.');
      const duo = element('div', 'duo');
      for (const [source, label] of [[old, 'Before'], [image, 'After']]) {
        const panel = element('div', source === old ? 'prior' : 'after');
        const enlarge = button('guide-zoom', 'Enlarge ' + label, () => openZoom(enlarge.firstChild));
        const copy = source.cloneNode();
        copy.classList.remove('before');
        enlarge.append(copy);
        panel.append(element('h3', '', label), enlarge);
        duo.append(panel);
      }
      body.append(duo);
      details.showModal();
    }
    const label = old ? 'Side by side' : 'Enlarge';
    const view = button('site-img', label + ' — ' + title, preview);
    image.replaceWith(view);
    view.append(image);
    const link = card.querySelector('a');
    const actions = element('div', 'site-links');
    link.replaceWith(actions);
    actions.append(button('', label + ' — ' + title, preview, old ? 'compare' : 'expand', label), link);
  }
})();
