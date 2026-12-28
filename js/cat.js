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

  document.querySelector('[data-buycat]').innerHTML = peek;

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
  new IntersectionObserver(([e]) => buddy.classList.toggle('up', !e.isIntersecting), { threshold: .15 })
    .observe(document.getElementById('who'));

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
