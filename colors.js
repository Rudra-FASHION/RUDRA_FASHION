/* Rudra Fashion: colour options. Products with the same "grp" show as one card with colour dots. Each colour is its own product, so every order carries the right colour. */
(function () {
  const grid = document.getElementById("productGrid"), pp = document.querySelector(".pp");
  const prods = () => (typeof products !== "undefined" ? products : []);
  const X = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const HEX = [["off white", "#efe9dc"], ["cream", "#f0e6cc"], ["white", "#f7f7f3"], ["sky", "#8ec9ec"], ["navy", "#1f2a44"], ["charcoal", "#36454f"], ["black", "#161616"], ["beige", "#d6c6a4"], ["sand", "#d6c6a4"], ["khaki", "#b5a46a"], ["grey", "#8a8a8a"], ["gray", "#8a8a8a"], ["blue", "#2f5fb3"], ["teal", "#1c7a7a"], ["olive", "#6b7036"], ["lime", "#a6d031"], ["green", "#2e7d4f"], ["maroon", "#6d1b2a"], ["wine", "#5a1a2b"], ["red", "#c62828"], ["pink", "#e86f9a"], ["peach", "#f4b393"], ["mustard", "#d19a1f"], ["yellow", "#f2c230"], ["orange", "#e8731a"], ["brown", "#6f4a2f"], ["coffee", "#5b3d2b"], ["lavender", "#b9a4d8"], ["purple", "#6a3d9a"]];
  const bg = c => { const s = String(c || "").toLowerCase(); if (/multi|mix|combo/.test(s)) return "conic-gradient(#c62828,#f2c230,#2e7d4f,#2f5fb3,#c62828)"; const h = HEX.find(k => s.includes(k[0])); return h ? h[1] : "#999"; };
  const css = document.createElement("style");
  css.textContent = ".cl-row{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0;align-items:center}.cl-lab{font-size:12.5px;color:var(--muted);margin-top:10px}.cl-lab b{color:var(--fg)}.cl-d{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-width:40px;min-height:40px;padding:0 9px;border:1px solid var(--line);border-radius:999px;background:transparent;color:var(--fg);font:600 12.5px var(--body);cursor:pointer}.cl-d i{display:block;width:20px;height:20px;border-radius:50%;border:1px solid rgba(128,128,128,.55)}.cl-d.on{border-color:var(--brass);box-shadow:0 0 0 1px var(--brass)}.cl-d[data-sold]{opacity:.5}";
  document.head.appendChild(css);
  const members = p => (p.grp && p.color ? prods().filter(x => x.grp === p.grp && x.color) : []);
  const dot = (m, cur, named) => `<button type="button" class="cl-d${m.id === cur ? " on" : ""}" ${named ? "data-cl" : "data-zoom"}="${X(m.id)}" data-i="0" aria-label="${X(m.color)}${m.soldOut ? " (sold out)" : ""}" title="${X(m.color)}${m.soldOut ? " (sold out)" : ""}"${m.soldOut ? ' data-sold="1"' : ""}><i style="background:${bg(m.color)}"></i>${named ? X(m.color) : ""}</button>`;

  function decorateGrid() {
    if (!grid) return;
    const rows = [...grid.querySelectorAll(".card")].map(c => { const a = c.querySelector("[data-add]"); return { c, p: a && prods().find(x => x.id === a.dataset.add) }; });
    const best = {};
    rows.forEach(({ p }) => { if (!p || !p.grp || !p.color) return; const b = best[p.grp]; if (!b || (b.soldOut && !p.soldOut)) best[p.grp] = p; });
    rows.forEach(({ c, p }) => {
      if (!p || !p.grp || !p.color) return;
      const lead = best[p.grp] === p; c.style.display = lead ? "" : "none";
      const m = members(p);
      if (lead && m.length > 1 && !c.querySelector(".cl-row")) {
        const row = document.createElement("div"); row.className = "cl-row"; row.innerHTML = m.map(x => dot(x, p.id, false)).join("");
        const at = c.querySelector(".sizes"); if (at) at.insertAdjacentElement("beforebegin", row);
      }
    });
  }
  function decoratePP() {
    if (!pp || pp.hidden) return;
    const nm = pp.querySelector(".pp-name"), info = pp.querySelector(".pp-info"); if (!nm || !info || info.querySelector(".cl-row")) return;
    const p = prods().find(x => x.name === nm.textContent), m = p ? members(p) : []; if (m.length < 2) return;
    const w = document.createElement("div");
    w.innerHTML = `<div class="cl-lab">Colour: <b>${X(p.color)}</b></div><div class="cl-row">${m.map(x => dot(x, p.id, true)).join("")}</div>`;
    (info.querySelector(".pp-price") || nm).insertAdjacentElement("afterend", w);
  }
  if (pp) pp.addEventListener("click", e => {
    const d = e.target.closest("[data-cl]"); if (!d) return;
    e.stopPropagation();
    const b = document.createElement("button"); b.dataset.zoom = d.dataset.cl; b.dataset.i = "0"; b.hidden = true;
    document.body.appendChild(b); b.click(); b.remove();
  });
  if (grid) { new MutationObserver(decorateGrid).observe(grid, { childList: true }); decorateGrid(); }
  if (pp) new MutationObserver(decoratePP).observe(pp, { childList: true, subtree: true });
})();
