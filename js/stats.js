/* Live view counts.
   1. Ask our own server (/api/stats), which caches so X data is fetched at most twice a minute.
   2. On static hosting, ask FxTwitter (a free third-party service) straight from the browser.
   3. If both fail, the saved numbers stay on screen and the page says so. */
window.SouStats = (() => {
  const REFRESH_MS = 60000;

  async function getJSON(url) {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(res.status);
    return res.json();
  }

  async function fetchViews(ids) {
    if (location.protocol.startsWith('http')) {
      try {
        const data = await getJSON('/api/stats');
        if (data.views && Object.keys(data.views).length) return data.views;
      } catch { /* static host: fall through */ }
    }
    const results = await Promise.allSettled(ids.map(async id => {
      const data = await getJSON(`https://api.fxtwitter.com/status/${id}`);
      const views = (data.tweet || data.status)?.views;
      if (!Number.isFinite(views)) throw new Error('no view count');
      return [id, views];
    }));
    return Object.fromEntries(results.filter(r => r.status === 'fulfilled').map(r => r.value));
  }

  function start(ids, onUpdate) {
    const tick = async () => {
      if (document.hidden) return;
      let views = {};
      try { views = await fetchViews(ids); } catch { /* keep last numbers */ }
      onUpdate(views);
    };
    tick();
    setInterval(tick, REFRESH_MS);
    document.addEventListener('visibilitychange', tick);
  }

  return { start };
})();
