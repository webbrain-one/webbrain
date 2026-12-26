(() => {
  const demos = document.querySelector('.voice-demos');
  const choices = [...demos.querySelectorAll('.voice-choices button')];
  const videos = choices.map(button => document.getElementById(button.getAttribute('aria-controls')));
  const play = demos.querySelector('.voice-play');
  const keys = document.querySelector('.voice-keys');
  let current;

  // Both demos press the shortcut at one second. Keep the keys visible
  // above the player while native controls cover the bottom of the frame.
  function syncKeys() {
    const time = current.currentTime;
    keys.classList.toggle('held', time >= 1 && time < Number(current.dataset.release));
  }

  function select(video) {
    for (const [i, clip] of videos.entries()) {
      choices[i].setAttribute('aria-pressed', String(clip === video));
      if (clip !== video) clip.pause();
      clip.hidden = clip !== video;
    }
    current = video;
    syncKeys();
    play.hidden = !video.paused || video.currentTime > 0;
    video.controls = play.hidden;
    play.setAttribute('aria-controls', video.id);
  }

  function start(video) {
    select(video);
    video.controls = true;
    play.hidden = true;
    const bounds = video.getBoundingClientRect();
    if (bounds.top < 66 || bounds.bottom > innerHeight) {
      video.scrollIntoView({ block: 'center' });
    }
    // Native controls remain available if the browser blocks scripted playback.
    video.play().catch(() => {});
  }

  choices.forEach((button, i) => {
    const video = videos[i];
    video.addEventListener('timeupdate', syncKeys);
    button.addEventListener('click', () => {
      if (!video.paused) video.pause();
      else start(video);
    });
    video.addEventListener('click', () => {
      if (!video.controls) start(video);
    });
    video.addEventListener('play', () => {
      if (video !== current) return;
      video.controls = true;
      play.hidden = true;
      button.classList.add('playing');
    });
    video.addEventListener('pause', () => button.classList.remove('playing'));
  });
  play.addEventListener('click', () => {
    start(current);
    current.focus({ preventScroll: true });
  });
  demos.classList.add('interactive');
  function showLinkedDemo() {
    select(location.hash === '#companion' ? videos[1] : videos[0]);
  }
  showLinkedDemo();
  window.addEventListener('hashchange', showLinkedDemo);
})();
