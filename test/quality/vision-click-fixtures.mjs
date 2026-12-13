// The oracle stays in Node. Only the visible controls and their normal
// interactions go into the browser. No live accounts or mutations.
const button = (id, text, label = '') =>
  `<button id="${id}" ${label ? `aria-label="${label}"` : ''}>${text}</button>`;
const menu = (id, controls) => `<section id="${id}" hidden>${controls}</section>`;
const more = button('more', '⋯', 'More actions');
const add = button('add', 'Add to collection');
const model = 'webbrain-one/webbrain-compass-vld-v6-2b-gguf';
export const fixtures = [
  { id: 'toolbar', task: 'Click the small pin icon in the toolbar.', expected: ['pin'],
    body: ['↶','↷','✂','⎘','▣','≡','☰','☆','⚑','⛓','📌','✎','⚙','⋯'].map((icon, i) =>
      i === 10 ? button('pin', icon, 'Pin') : button('t' + i, icon)).join('') },
  { id: 'unlabeled', task: 'Click the magnifying glass.', expected: ['search'],
    body: ['star','search','gear'].map((id, i) =>
      `<button id="${id}"><span aria-hidden="true" data-icon="${['☆','🔍','⚙'][i]}"></span></button>`).join('') },
  { id: 'rows', task: 'Open the three-dot menu for Saturn.', expected: ['row3'],
    body: ['Mercury','Earth','Mars','Saturn','Neptune'].map((name, i) =>
      `<div>${name} ${button('row' + i, '⋯', 'Row actions')}</div>`).join('') },
  { id: 'dropdown', task: 'Set the sort order to Most downloaded.', expected: ['sort','downloads'],
    body: button('sort', 'Sort by ▾') + menu('options', button('likes','Most liked')
      + button('downloads','Most downloaded') + button('updated','Recently updated')) },
  { id: 'collection', task: `Use the More actions menu to add ${model} to the WebBrain collection.`,
    expected: ['more','add','collection'], body: `<h3>${model} ${more}</h3>`
      + menu('actions', button('copy','Copy link') + button('doi','Generate DOI') + add + button('report','Report'))
      + menu('collections', button('other','Favorites') + button('collection','WebBrain')) },
  { id: 'scrolled', task: 'Click the bookmark next to Vision notes.', expected: ['bookmark'],
    scroll: 850, zoom: 1.25, dpr: 2, body: '<div style="height:980px">Reading list</div>Vision notes '
      + button('bookmark','☆','Bookmark') + button('share','↗','Share') + '<div style="height:1400px"></div>' },
  { id: 'rerender', task: 'Click the Preview button.', expected: ['preview'],
    body: button('preview','Preview') + button('details','Details') },
];

export function html(fixture) {
  return `<!doctype html><meta charset="utf-8"><title>Workspace</title>
    <style>body{margin:60px;font:16px system-ui;color:#243043}
    button{font:14px system-ui;min-width:23px;height:25px;padding:0 4px;background:white;
    border:1px solid #ccd1d9;border-radius:4px;cursor:pointer}
    span:before{content:attr(data-icon)}div{width:280px;padding:8px;border-bottom:1px solid #ddd}
    div button{float:right}section button{display:block;width:170px;text-align:left}
    output{display:block;margin-top:12px}</style>
    <main>${fixture.body}</main><output></output>
    <script>
    window.hits = [];
    document.addEventListener('click', event => {
      if (!event.isTrusted || event.detail === 0) return;
      const id = event.target.closest('button')?.id || '';
      hits.push(id);
      const panel = {sort:'options',more:'actions',add:'collections'}[id];
      if (panel) document.getElementById(panel).hidden = false;
      if (id) setTimeout(() => {
        document.querySelector('output').dataset.active = id;
        document.querySelector('output').textContent = ({
          collection:'Added to WebBrain', downloads:'Sorted by Most downloaded'
        })[id] || event.target.closest('button').getAttribute('aria-label') || id;
      }, 180);
    }, true);
    </script>`;
}

export function score(expected, hits) {
  let progress = 0, retries = 0, misses = 0, attempted = false, firstHits = 0;
  for (const hit of hits) {
    if (progress === expected.length) break;
    if (attempted) retries++;
    if (hit === expected[progress]) {
      if (!attempted) firstHits++;
      progress++;
      attempted = false;
    } else {
      misses++;
      attempted = true;
    }
  }
  return { attemptedTargets: progress + Number(attempted), firstClick: hits.length ? hits[0] === expected[0] : null, firstHits,
    targets: expected.length, completed: progress === expected.length, retries, misses };
}
