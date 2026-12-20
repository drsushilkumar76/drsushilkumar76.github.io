/* Loads the CMS-managed content (content/*.json) and the base data (data/site.json),
   then runs the site code. Same behaviour as the original inline loader. */
(async () => {
  const get = async u => { try { const r = await fetch(u, { cache: "no-cache" }); if (!r.ok) throw 0; return await r.json(); } catch (e) { return null; } };
  const run = src => new Promise(res => { const s = document.createElement("script"); s.src = src; s.async = false; s.onload = s.onerror = res; document.body.appendChild(s); });
  const [base, pubs, news, gal, ann, site, col] = await Promise.all(
    ["data/site.json", "content/publications.json", "content/news.json", "content/gallery.json",
     "content/announcements.json", "content/site.json", "content/collaborators.json"].map(get));
  window.__BASE = base || {};
  window.__CONTENT = Object.assign({}, pubs, news, gal, ann, site, col);
  await run("assets/js/app.js");
  await run("assets/js/gallery.js");
})();
