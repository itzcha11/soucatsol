# Who is Sou?

## Run it
- Quickest: double-click `index.html`.
- With cached live counts (recommended): `node server.js`, then open http://localhost:3000 (Node 18+).
- Static hosting (Netlify, Vercel, Cloudflare Pages, GitHub Pages): upload the folder. Counts are then fetched from the visitor's browser.

## Edit content
Everything (posts, timeline, news, contract address) is in `js/data.js`.
The contract address is also written in `index.html` as the no-JavaScript fallback.

## Live view counts
They come from FxTwitter (api.fxtwitter.com), a free third-party service, not from X itself.
It can change or stop without notice; the page then shows the saved numbers and says so.
For guaranteed data, swap the fetch in `server.js` for the paid X API.

## Before going live
- Open the page and check all four videos load and the status reads "Live".
- Open every news and swap link.
- Keep the unofficial and risk notices.
