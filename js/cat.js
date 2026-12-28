/* Original SVG drawings of a seal-point kitten: a corner companion and a sleeper. Also moves every ".look" pupil. */
(() => {
  const face = `
    <path class="ear seal" d="M52 62 L48 12 L90 40Z"/><path class="pink" d="M58 46 L56 24 L76 39Z"/>
    <path class="ear seal" d="M148 62 L152 12 L110 40Z"/><path class="pink" d="M142 46 L144 24 L124 39Z"/>
    <path class="fur" d="M100 30c38 0 62 26 62 56l10 12-14 1c-8 22-30 33-58 33s-50-11-58-33l-14-1 10-12c0-30 24-56 62-56z"/>
    <path class="seal" d="M100 62c10 14 34 22 32 40-2 16-18 24-32 24s-30-8-32-24c-2-18 22-26 32-40z"/>
    <g class="eye"><ellipse class="iris" cx="76" cy="84" rx="12" ry="11"/><ellipse class="pupil look" cx="76" cy="84" rx="5.5" ry="8"/></g>
    <g class="eye"><ellipse class="iris" cx="124" cy="84" rx="12" ry="11"/><ellipse class="pupil look" cx="124" cy="84" rx="5.5" ry="8"/></g>
    <path class="pink" d="M93 101h14l-7 8z"/>
    <path class="whisk" d="M80 108L30 102M80 114L34 120M120 108L170 102M120 114L166 120"/>`;

  const peek = `<svg class="cat" viewBox="0 0 200 140" aria-hidden="true">${face}
    <ellipse class="seal" cx="66" cy="132" rx="17" ry="11"/><ellipse class="seal" cx="134" cy="132" rx="17" ry="11"/></svg>`;

  const sleeping = `<svg class="cat" viewBox="0 0 200 140" role="img" aria-label="A kitten asleep">
    <path class="tail" d="M160 112c30-6 30-44 6-44" fill="none" stroke="#4b362e" stroke-width="15" stroke-linecap="round"/>
    <g class="breathe"><ellipse class="fur" cx="112" cy="102" rx="66" ry="32"/></g>
    <path class="seal" d="M28 90L30 56l24 20zM90 90l-2-34-24 20z"/>
    <circle class="fur" cx="59" cy="100" r="33"/><ellipse class="seal" cx="59" cy="110" rx="20" ry="17"/>
    <path d="M40 96q7 6 14 0M66 96q7 6 14 0" fill="none" stroke="#4b362e" stroke-width="3" stroke-linecap="round"/>
    <path class="pink" d="M54 106h10l-5 5z"/>
    <text class="zzz" x="98" y="48">z z</text></svg>`;

  document.querySelector('[data-sleeper]').innerHTML = sleeping;

  // Draped over the top of the "How to buy" card: head above the edge (y=104), arms hanging in front.
  const arm = x => `<rect class="fur" x="${x}" y="90" width="28" height="50" rx="14"/><ellipse class="seal" cx="${x + 14}" cy="134" rx="15" ry="12"/>`;
  document.querySelector('[data-buycat]').innerHTML = `<svg class="cat" viewBox="0 -12 200 162" aria-hidden="true">
    <g transform="translate(0 -20)">${face}</g>${arm(46)}${arm(126)}</svg>`;

  // Footer: a kitten watching the moon, and a yarn ball to bat about.
  document.querySelector('[data-watcher]').innerHTML = `<svg class="cat" viewBox="0 0 200 170" role="img" aria-label="A kitten sitting with its back turned, tail swishing">
    <path class="sway" d="M128 152c46 8 62-18 46-46" fill="none" stroke="#4b362e" stroke-width="15" stroke-linecap="round"/>
    <path class="fur" d="M72 82C60 100 48 122 50 144c1 16 18 22 50 22s49-6 50-22c2-22-10-44-22-62z"/>
    <path class="seal" d="M63 52L57 4l38 28zM137 52l6-48-38 28z"/>
    <path class="fur" d="M100 22c27 0 43 18 43 40 0 21-19 33-43 33S57 83 57 62c0-22 16-40 43-40z"/>
    <path d="M100 24c-12 0-22 5-27 12 8 10 18 14 27 14s19-4 27-14c-5-7-15-12-27-12z" fill="#b99c80" opacity=".55"/>
    <ellipse class="seal" cx="78" cy="162" rx="15" ry="7"/><ellipse class="seal" cx="122" cy="162" rx="15" ry="7"/></svg>`;
  const yarn = document.querySelector('[data-yarn]');
  yarn.addEventListener('click', () => yarn.classList.toggle('rolled'));

  const buddy = document.querySelector('[data-buddy]');
  buddy.innerHTML = `<span class="say" role="status"></span><button type="button" aria-label="Pet the kitten">${peek}</button>`;
  const say = buddy.querySelector('.say');
  const lines = ['nya~', 'purrr', 'にゃー', 'mrrp!'];
  let n = 0, timer;
  buddy.querySelector('button').addEventListener('click', () => {
    say.textContent = lines[n++ % lines.length];
    say.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(() => say.classList.remove('show'), 1400);
  });
  // Appears once you have scrolled past the hero.
  const seen = new Map();
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => seen.set(e.target, e.isIntersecting));
    buddy.classList.toggle('up', ![...seen.values()].some(Boolean));
  }, { threshold: .15 });
  io.observe(document.getElementById('who'));
  io.observe(document.querySelector('.den'));

  // Pupils follow the pointer, one update per frame.
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let x = 0, y = 0, queued = false;
    addEventListener('pointermove', e => {
      x = e.clientX; y = e.clientY;
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        document.querySelectorAll('.look').forEach(p => {
          const r = p.closest('.eye').getBoundingClientRect();
          const dx = x - r.left - r.width / 2, dy = y - r.top - r.height / 2;
          const a = Math.atan2(dy, dx), k = Math.min(1, Math.hypot(dx, dy) / 180);
          p.style.transform = `translate(${Math.cos(a) * k * (p.dataset.x || 4)}px, ${Math.sin(a) * k * (p.dataset.y || 2.5)}px)`;
        });
      });
    }, { passive: true });
  }
})();
