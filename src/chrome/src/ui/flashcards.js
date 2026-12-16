import { t } from './i18n.js';
import { isFlashcardHeader } from './markdown-render.js';

function control(name, label, arrow = '') {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'flashcard-' + name;
  const key = 'sp.flashcards.' + label;
  if (arrow) {
    button.dataset.i18nAriaLabel = key;
    button.setAttribute('aria-label', t(key));
    button.textContent = arrow;
  } else {
    button.dataset.i18n = key;
    button.textContent = t(key);
  }
  return button;
}

function bindDeck(deck, table, rows) {
  const cards = control('cards', 'cards');
  const raw = control('table', 'table');
  const count = document.createElement('span');
  count.className = 'flashcard-count';
  count.dir = 'ltr';
  const progress = document.createElement('progress');
  progress.max = rows.length;
  progress.setAttribute('aria-hidden', 'true');
  const header = document.createElement('div');
  header.className = 'flashcard-header';
  header.append(cards, raw, progress, count);

  const previous = control('prev', 'previous', '←');
  const reveal = control('reveal', 'reveal');
  const next = control('next', 'next', '→');
  const nav = document.createElement('div');
  nav.className = 'flashcard-nav';
  nav.append(previous, reveal, next);

  // Use the original sanitized cells for both views. Their markup, links and
  // math stay intact, and copying or saving history retains the entire table.
  deck.replaceChildren(header, table, nav);
  deck.classList.add('flashcard-deck');
  const render = () => {
    const index = Number(deck.dataset.index) || 0;
    const showTable = deck.dataset.view === 'table';
    cards.setAttribute('aria-pressed', String(!showTable));
    raw.setAttribute('aria-pressed', String(showTable));
    progress.value = index + 1;
    count.textContent = (index + 1) + ' / ' + rows.length;
    progress.hidden = count.hidden = nav.hidden = showTable;
    table.tHead.hidden = !showTable;
    table.setAttribute('aria-live', showTable ? 'off' : 'polite');
    table.setAttribute('aria-atomic', 'true');
    const revealed = deck.dataset.revealed === 'true';
    reveal.dataset.i18n = 'sp.flashcards.' + (revealed ? 'hide' : 'reveal');
    reveal.textContent = t(reveal.dataset.i18n);
    reveal.setAttribute('aria-expanded', String(revealed));
    previous.disabled = index === 0;
    next.disabled = index === rows.length - 1;
    rows.forEach((row, i) => {
      row.hidden = !showTable && i !== index;
      row.cells[1].hidden = !showTable && !revealed;
    });
  };
  const move = offset => {
    deck.dataset.index = String((Number(deck.dataset.index) || 0) + offset);
    deck.dataset.revealed = 'false';
    render();
    reveal.focus({ preventScroll: true });
  };
  previous.onclick = () => move(-1);
  next.onclick = () => move(1);
  reveal.onclick = () => {
    deck.dataset.revealed = String(deck.dataset.revealed !== 'true');
    render();
  };
  cards.onclick = () => { deck.dataset.view = 'cards'; render(); };
  raw.onclick = () => { deck.dataset.view = 'table'; render(); };
  render();
}

const boundDecks = new WeakSet();

export function enhanceFlashcards(root) {
  for (const wrapper of root.querySelectorAll('.markdown-table-wrapper')) {
    if (boundDecks.has(wrapper) || wrapper.closest('[data-streamed-assistant-active]')) continue;
    const table = wrapper.querySelector(':scope > table');
    // Older chat snapshots contain the rendered table without the marker.
    const headers = table?.tHead?.rows[0]?.cells;
    if (!headers || !isFlashcardHeader(Array.from(headers, cell => cell.textContent))) continue;
    const rows = Array.from(table.tBodies[0]?.rows || []);
    if (!rows.length || rows.some(row => row.cells.length !== 2
      || !row.cells[0].textContent.trim() || !row.cells[1].textContent.trim())) continue;
    bindDeck(wrapper, table, rows);
    boundDecks.add(wrapper);
  }
}
