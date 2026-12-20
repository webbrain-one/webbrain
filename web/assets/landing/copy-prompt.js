// The prompt stays selectable when scripting or clipboard access is unavailable.
for (const example of document.querySelectorAll('.example-prompt')) {
  const button = example.querySelector('button');
  const label = button.querySelector('span');
  const original = label.textContent;
  const prompt = example.querySelector('p');
  let reset;
  button.hidden = false;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(prompt.textContent);
      label.textContent = button.dataset.copied;
    } catch {
      label.textContent = button.dataset.fallback;
    }
    clearTimeout(reset);
    reset = setTimeout(() => { label.textContent = original; }, 2800);
  });
}
