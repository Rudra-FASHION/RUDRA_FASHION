/* Rudra Fashion wishlist: header heart with count + slide-over drawer (Move to Bag / Remove). Saved items live in this phone's browser. */
(function () {
  if (window.__rfw) return; window.__rfw = 1;
  const $ = s => document.querySelector(s), KEY = "rf-wish", pick = {};
  const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
  const head = document.querySelector("header .head"), bag = $("#bagBtn");
  if (!head || !bag) return;

  const css = document.createElement("style");
  css.textContent = `
.wl-end{display:flex;align-items:center;gap:8px}
.wl-btn{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-width:44px;height:40px;padding:0 12px;border:1px solid var(--brass);border-radius:999px;background:transparent;color:var(--brass);font:700 13px var(--body,system-ui,sans-serif);cursor:pointer}
.wl-btn span{font-size:19px;line-height:1}
.wl-btn b{min-width:20px;height:20px;display:inline-grid;place-items:center;padding:0 5px;border-radius:999px;background:var(--brass);color:var(--brass-ink);font-size:11px;font-variant-numeric:tabular-nums}
.wl-btn.bump{animation:bump .35s ease}
@media(max-width:560px){.head{gap:8px}.brand{font-size:21px;letter-spacing:.08em}.wl-end{gap:6px}.wl-btn{min-width:0;height:38px;padding:0 9px;gap:4px}.wl-btn span{font-size:17px}.wl-end .bag{padding:8px 12px}}
@media(max-width:360px){.brand{font-size:18px;letter-spacing:.05em}}
@media(max-width:340px){.brand{font-size:15px;letter-spacing:.02em}.wl-end .bag{padding:8px 10px}}
#wlOverlay{z-index:95}
#wlDrawer{z-index:100}
.wl-item{padding:14px 0;border-bottom:1px solid var(--line);display:grid;gap:10px}
.wl-top{display:grid;grid-template-columns:54px 1fr;gap:12px;align-items:center}
.wl-top b{display:block;font-size:13px;line-height:1.35}
.wl-top small{color:var(--muted);font-size:12.5px}
.wl-sizes{display:flex;flex-wrap:wrap;gap:6px}
.wl-sizes button{min-width:42px;min-height:36px;padding:0 10px;border:1px solid var(--line);border-radius:8px;background:transparent;color:var(--muted);font:700 13px var(--body,system-ui,sans-serif);cursor:pointer}
.wl-sizes button[aria-pressed="true"]{background:var(--fg);border-color:var(--fg);color:var(--bg)}
.wl-sizes.need{outline:1px solid var(--danger);outline-offset:3px;border-radius:8px}
.wl-act{display:flex;gap:8px}
.wl-act button{min-height:40px;border-radius:999px;font:700 13px var(--body,system-ui,sans-serif);cursor:pointer}
.wl-move{flex:1;border:0;background:var(--brass);color:var(--brass-ink)}
.wl-move:disabled{background:var(--surface-2);color:var(--muted);cursor:not-allowed}
.wl-rm{padding:0 16px;border:1px solid var(--line);background:transparent;color:var(--muted)}
.wl-rm:hover{border-color:var(--danger);color:var(--danger)}`;
  document.head.appendChild(css);

  const wrap = document.createElement("div"); wrap.className = "wl-end";
  head.insertBefore(wrap, bag); wrap.appendChild(bag);
  const wb = document.createElement("button");
  wb.type = "button"; wb.className = "wl-btn"; wb.id = "wishBtn"; wb.setAttribute("aria-label", "Open wishlist");
  wb.innerHTML = '<span aria-hidden="true">♡</span><b id="wishCount">0</b>';
  wrap.insertBefore(wb, bag);

  const ov = document.createElement("div"); ov.className = "overlay"; ov.id = "wlOverlay";
  const dr = document.createElement("aside"); dr.className = "drawer"; dr.id = "wlDrawer";
  dr.setAttribute("role", "dialog"); dr.setAttribute("aria-modal", "true"); dr.setAttribute("aria-labelledby", "wlTitle");
  dr.innerHTML = `<div class="d-head"><h3 id="wlTitle">Your wishlist</h3><button class="x" type="button" aria-label="Close wishlist">✕</button></div>
<div class="d-body" id="wlList"></div>
<div class="d-foot"><button class="btn btn-primary" type="button" id="wlBag" style="width:100%">Go to your bag</button></div>`;
  document.body.appendChild(ov); document.body.appendChild(dr);
  const list = dr.querySelector("#wlList"), closeBtn = dr.querySelector(".x");

  const prods = () => (typeof products !== "undefined" ? products : []);
  const items = () => read().map(id => prods().find(p => p.id === id)).filter(Boolean);
  function count() { $("#wishCount").textContent = read().length; }
  function draw() {
    const ps = items();
    list.innerHTML = ps.length ? ps.map(p => {
      const sz = (p.sizes || []).map(s => `<button type="button" data-s="${esc(s)}" aria-pressed="${pick[p.id] === s}">${esc(s)}</button>`).join("");
      return `<div class="wl-item" data-id="${esc(p.id)}">
<div class="wl-top"><div class="thumb">${photoOrArt(p)}</div><div><b>${esc(p.name)}</b><small>${pcard(p)}${p.soldOut ? " · Sold out" : ""}</small></div></div>
${p.soldOut ? "" : `<div class="wl-sizes" role="group" aria-label="Choose size">${sz}</div>`}
<div class="wl-act"><button class="wl-move" type="button" data-a="move"${p.soldOut ? " disabled" : ""}>${p.soldOut ? "Sold out" : "Move to Bag"}</button><button class="wl-rm" type="button" data-a="rm">Remove</button></div></div>`;
    }).join("") : `<div class="cart-empty">Your wishlist is empty.<br>Tap the ♥ on any outfit to save it here.</div>`;
  }
  function open() { draw(); ov.classList.add("open"); dr.classList.add("open"); closeBtn.focus(); }
  function close() { ov.classList.remove("open"); dr.classList.remove("open"); wb.focus(); }
  wb.addEventListener("click", open);
  ov.addEventListener("click", close); closeBtn.addEventListener("click", close);
  document.addEventListener("keydown", e => { if (e.key === "Escape" && dr.classList.contains("open")) close(); });
  dr.querySelector("#wlBag").addEventListener("click", () => { close(); if (typeof openCart === "function") openCart(); });

  list.addEventListener("click", e => {
    const row = e.target.closest(".wl-item"); if (!row) return;
    const id = row.dataset.id, sb = e.target.closest("[data-s]"), ab = e.target.closest("[data-a]");
    if (sb) {
      pick[id] = sb.dataset.s; row.querySelector(".wl-sizes").classList.remove("need");
      row.querySelectorAll("[data-s]").forEach(x => x.setAttribute("aria-pressed", x === sb));
    } else if (ab && ab.dataset.a === "rm") {
      if (window.rfWish) window.rfWish.remove(id); draw(); count();
    } else if (ab && ab.dataset.a === "move") {
      if (!pick[id]) { const z = row.querySelector(".wl-sizes"); z.classList.add("need"); try { toast("Pick a size first"); } catch (x) {} return; }
      state.sel[id] = pick[id]; addToCart(id);
      if (window.rfWish) window.rfWish.remove(id);
      delete pick[id]; draw(); count();
    }
  });

  let last = count() || read().length;
  document.addEventListener("rf-wish", () => {
    const n = read().length; count();
    if (n > last) { wb.classList.remove("bump"); void wb.offsetWidth; wb.classList.add("bump"); }
    last = n; if (dr.classList.contains("open")) draw();
  });
  count();
  window.addEventListener("storage", e => { if (e.key === KEY) { count(); if (dr.classList.contains("open")) draw(); } });
})();
