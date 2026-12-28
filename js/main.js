(() => {
  const { posts, timeline, news, contract, handle, snapshotDate } = window.SOU;
  const $ = s => document.querySelector(s);
  const compact = n => new Intl.NumberFormat('en', { notation: 'compact', minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(n);
  const day = iso => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso));
  const postUrl = id => `https://x.com/${handle}/status/${id}`;

  /* Posts: all four side by side on a dated line */
  const shortDay = iso => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(iso));
  $('[data-posts]').innerHTML = posts.map(p => `
    <li>
      <time datetime="${p.date}">${shortDay(p.date)}</time>
      <span class="count" data-views="${p.id}">${compact(p.views)}</span><small>views</small>
      <blockquote><p>${p.en}</p><small>Translated from Japanese</small></blockquote>
      <div class="frame" data-embed="${p.id}"><a class="fallback" href="${postUrl(p.id)}" target="_blank" rel="noopener">Watch on X</a></div>
    </li>`).join('');

  const ticker = () => {
    const items = posts.map(p => `<span>${p.title} <b data-views="${p.id}">${compact(p.views)}</b> views</span>`).join('');
    $('[data-ticker]').innerHTML = items.repeat(4);
  };
  ticker();

  /* Official X embeds. All frames share one height; taller posts are shrunk to fit it. */
  const MAX = 520;
  function fit() {
    const frames = [...document.querySelectorAll('.frame')];
    const inners = frames.map(f => f.querySelector('.inner'));
    if (!inners.some(i => i?.offsetHeight)) return;
    const height = Math.min(MAX, Math.max(...inners.map(i => i?.offsetHeight || 0)));
    frames.forEach((frame, n) => {
      const inner = inners[n];
      if (!inner) return;
      frame.style.height = `${height}px`;
      inner.style.transform = `translateX(-50%) scale(${Math.min(1, height / inner.offsetHeight)})`;
    });
  }
  const sizes = new ResizeObserver(fit);

  const lazy = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    lazy.disconnect();
    const s = document.createElement('script');
    s.src = 'https://platform.twitter.com/widgets.js';
    s.async = true;
    s.onload = () => window.twttr.ready(t => document.querySelectorAll('[data-embed]').forEach(async frame => {
      const inner = document.createElement('div');
      inner.className = 'inner';
      inner.style.width = `${Math.max(250, Math.min(400, frame.clientWidth))}px`;
      frame.append(inner);
      const el = await t.widgets.createTweet(frame.dataset.embed, inner, { theme: 'dark', dnt: true, conversation: 'none' });
      if (!el) { inner.remove(); return; }
      frame.querySelector('.fallback').remove();
      sizes.observe(inner);
    }));
    document.head.append(s);
  }, { rootMargin: '600px' });
  lazy.observe($('#videos'));

  /* Live counts, with a short count-up when a number changes */
  const current = Object.fromEntries(posts.map(p => [p.id, p.views]));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tween(el, from, to) {
    if (reduced || from === to) { el.textContent = compact(to); return; }
    const t0 = performance.now();
    const step = t => {
      const k = Math.min(1, (t - t0) / 900);
      el.textContent = compact(from + (to - from) * (1 - (1 - k) ** 3));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const total = () => Object.values(current).reduce((a, b) => a + b, 0);
  window.SouStats.start(posts.map(p => p.id), views => {
    const before = total();
    Object.entries(views).forEach(([id, v]) => {
      if (!(id in current)) return;
      document.querySelectorAll(`[data-views="${id}"]`).forEach(el => tween(el, current[id], v));
      current[id] = v;
    });
    document.querySelectorAll('[data-total-views]').forEach(el => tween(el, before, total()));
    const live = posts.every(p => p.id in views);
    const status = $('[data-status]');
    status.classList.toggle('live', live);
    status.textContent = live ? '(always refreshing)' : `(saved ${snapshotDate.replace(/ \d{4}$/, '')})`;
    document.querySelector('#videos .intro small').textContent = status.textContent;
  });

  /* Timeline */
  const paw = '<svg class="dot" viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="16" rx="6.5" ry="5.5"/><circle cx="4.5" cy="10" r="2.6"/><circle cx="9" cy="5.5" r="2.7"/><circle cx="15" cy="5.5" r="2.7"/><circle cx="19.5" cy="10" r="2.6"/></svg>';
  const trail = $('[data-timeline]');
  trail.innerHTML = timeline.map(e => `<li data-type="${e.type}">${paw}<time datetime="${e.date}">${day(e.date)}</time><h3>${e.title}</h3><p>${e.text}</p></li>`).join('');

  let queued = false;
  function progress() {
    queued = false;
    const r = trail.getBoundingClientRect();
    const line = innerHeight * .65;
    trail.style.setProperty('--progress', Math.max(0, Math.min(1, (line - r.top) / r.height)));
    trail.querySelectorAll('li').forEach(li => li.classList.toggle('reached', li.getBoundingClientRect().top < line));
  }
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(progress); } }, { passive: true });
  progress();

  const buttons = document.querySelectorAll('[data-filter]');
  buttons.forEach(b => b.addEventListener('click', () => {
    buttons.forEach(x => x.setAttribute('aria-pressed', x === b));
    trail.querySelectorAll('li').forEach(li => { li.hidden = b.dataset.filter !== 'all' && li.dataset.type !== b.dataset.filter; });
    progress();
  }));

  /* News */
  $('[data-news]').innerHTML = news.map(a => `<li><a href="${a.url}" target="_blank" rel="noopener"><span>${a.source}<br>${a.date}</span><b>${a.title}</b><span>${a.lang}</span></a></li>`).join('');

  /* Contract address and copy toast */
  $('[data-ca]').textContent = contract;
  $('[data-jup]').href = `https://jup.ag/swap/SOL-${contract}`;
  $('[data-pump]').href = `https://pump.fun/coin/${contract}`;
  const toast = $('[data-toast]');
  let hideToast;
  function notify(title, detail) {
    toast.innerHTML = `<i aria-hidden="true">✓</i><div><b>${title}</b><span>${detail}</span></div>`;
    toast.classList.add('show');
    clearTimeout(hideToast);
    hideToast = setTimeout(() => toast.classList.remove('show'), 2600);
  }
  document.querySelectorAll('[data-copy]').forEach(btn => btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(contract);
      notify('Address copied', `${contract.slice(0, 6)}...${contract.slice(-6)}`);
    } catch {
      getSelection().selectAllChildren($('[data-ca]'));
      $('[data-ca]').scrollIntoView({ block: 'center' });
      notify('Address selected', 'Press copy on your keyboard or menu');
      toast.querySelector('i').textContent = '!';
    }
  }));

  /* Highlight the section you are reading */
  const links = document.querySelectorAll('nav a');
  const spy = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.setAttribute('aria-current', a.hash === `#${e.target.id}`));
  }), { rootMargin: '-40% 0px -55% 0px' });
  document.querySelectorAll('main section').forEach(s => spy.observe(s));
})();
