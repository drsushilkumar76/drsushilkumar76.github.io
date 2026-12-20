(() => {
const items = () => D.gallery, v = document.createElement("div"); v.id = "gv"; v.hidden = true; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", "Gallery viewer");
v.innerHTML = `<div id="gvm"></div><p id="gvt" aria-live="polite"></p><div id="gvc">${["Previous","Play","Pause","Stop","Next","Exit"].map(n => `<button type="button" data-a="${n}">${n}</button>`).join("")}</div>`; document.body.append(v);
let i = 0, from;
const vid = () => v.querySelector("video");
const show = n => { const g = items(); i = (n + g.length) % g.length; const x = g[i], m = document.createElement(x.video ? "video" : "img"); m.src = x.video || x.img; if (x.video) { m.playsInline = true; m.controls = true; } else m.alt = x.caption || ""; v.querySelector("#gvm").replaceChildren(m); v.querySelector("#gvt").textContent = x.caption || ""; ["Play","Pause","Stop"].forEach(a => v.querySelector(`[data-a=${a}]`).hidden = !x.video); };
const close = () => { vid() && vid().pause(); v.hidden = true; document.body.style.overflow = ""; from && from.focus(); };
const act = { Previous: () => show(i - 1), Next: () => show(i + 1), Play: () => vid() && vid().play().catch(() => {}), Pause: () => vid() && vid().pause(), Stop: () => { if (vid()) { vid().pause(); vid().currentTime = 0; } }, Exit: close };
v.onclick = e => { const a = e.target.dataset.a; if (a) act[a](); };
const cards = [...document.querySelectorAll("#gallery .gt")];
cards.forEach((c, n) => { const g = items()[n]; if (g.video) { const m = document.createElement("video"); m.src = g.video; m.preload = "metadata"; c.querySelector("img").replaceWith(m); } c.tabIndex = 0; c.setAttribute("role", "button");
  const open = e => { e.preventDefault(); e.stopPropagation(); from = c; v.hidden = false; document.body.style.overflow = "hidden"; show(n); v.querySelector("[data-a=Exit]").focus(); };
  c.addEventListener("click", open); c.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") open(e); }); });
document.addEventListener("keydown", e => { if (v.hidden) return; const k = { Escape: close, ArrowLeft: act.Previous, ArrowRight: act.Next }[e.key]; if (k) { e.preventDefault(); k(); } if (e.key === "Tab") { const b = [...v.querySelectorAll("button:not([hidden])")], j = b.indexOf(document.activeElement); e.preventDefault(); b[(j + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus(); } });
window.addEventListener("hashchange", () => { if (!v.hidden) close(); });
const gs = document.getElementById("gallery"); if (gs) { const b = document.createElement("div"); b.className = "gnav"; b.innerHTML = `<button type="button" data-d="-1">▲ Scroll up</button><button type="button" data-d="0">Back to top</button><button type="button" data-d="1">▼ Scroll down</button>`; b.onclick = e => { const d = e.target.dataset.d; if (d === "0") scrollTo({ top: 0, behavior: "smooth" }); else if (d) scrollBy({ top: d * innerHeight * .8, behavior: "smooth" }); }; gs.append(b); }
})();
