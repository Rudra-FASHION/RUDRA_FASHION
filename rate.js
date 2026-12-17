/* Roydax Collection ratings: optional "Rate this product" (sent to the owner on WhatsApp) + real average shown only when products.json has rating and ratingCount. */
(function () {
  if (window.__rfr) return; window.__rfr = 1;
  const WA = "919251073424";
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const prods = () => (typeof products !== "undefined" ? products : []);
  let mine = store.get("rf-rate", {}); if (!mine || typeof mine !== "object") mine = {};

  const css = document.createElement("style");
  css.textContent = `
.rt-avg{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:700;color:var(--brass)}
.rt-avg small{color:var(--muted);font-weight:500;font-size:12px}
.rt-box{border:1px solid var(--line);border-radius:12px;padding:0 12px;min-width:0;max-width:100%}
.rt-box summary{cursor:pointer;font-size:13px;font-weight:700;color:var(--brass);padding:11px 0;list-style:none}
.rt-box summary::-webkit-details-marker{display:none}
.rt-box summary small{color:var(--muted);font-weight:500}
.rt-box summary::after{content:"+";float:right}.rt-box[open] summary::after{content:"–"}
.rt-in{display:grid;gap:10px;padding-bottom:12px}
.rt-stars{display:flex;gap:4px}
.rt-stars button{width:44px;height:44px;border:0;background:transparent;color:var(--line);font-size:32px;line-height:1;cursor:pointer;padding:0}
.rt-stars button.on{color:var(--brass)}
.rt-in input{min-height:42px;padding:0 12px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--fg);font-size:16px;width:100%;min-width:0}
.rt-send{min-height:44px;border:0;border-radius:10px;background:var(--wa,#25a35a);color:var(--wa-ink,#fff);font:800 14px var(--body,system-ui,sans-serif);cursor:pointer}
.rt-send:disabled{background:var(--surface-2);color:var(--muted);cursor:not-allowed}
.rt-note{font-size:12.5px;line-height:1.5;color:var(--muted);margin:0}`;
  document.head.appendChild(css);

  const stars = n => "★".repeat(n) + "☆".repeat(5 - n);
  const avg = p => (+p.rating > 0 && +p.ratingCount > 0)
    ? `<span class="rt-avg" aria-label="Rated ${(+p.rating).toFixed(1)} out of 5"><span aria-hidden="true">★</span> ${(+p.rating).toFixed(1)} <small>(${+p.ratingCount} ${+p.ratingCount === 1 ? "rating" : "ratings"})</small></span>` : "";

  /* real average on cards (only when the owner has real data) */
  const grid = document.getElementById("productGrid");
  function decorateCards() {
    if (!grid) return;
    grid.querySelectorAll(".card").forEach(c => {
      if (c.querySelector(".rt-avg")) return;
      const a = c.querySelector("[data-add]"), price = c.querySelector(".price"); if (!a || !price) return;
      const p = prods().find(x => x.id === a.dataset.add), h = p && avg(p); if (!h) return;
      price.insertAdjacentHTML("afterend", h);
    });
  }
  if (grid) { new MutationObserver(decorateCards).observe(grid, { childList: true }); decorateCards(); }

  /* rating box on the product page */
  const pp = document.querySelector(".pp");
  function enhance() {
    if (!pp || pp.hidden) return;
    const info = pp.querySelector(".pp-info"), nm = pp.querySelector(".pp-name");
    if (!info || !nm || info.querySelector(".rt-box")) return;
    const p = prods().find(x => x.name === nm.textContent); if (!p) return;
    const h = avg(p), price = info.querySelector(".pp-price");
    if (h && price) price.insertAdjacentHTML("afterend", h);
    let val = +mine[p.id] || 0;
    const d = document.createElement("details"); d.className = "rt-box";
    d.innerHTML = `<summary>★ Rate this product <small>(optional)</small></summary><div class="rt-in">
<div class="rt-stars" role="group" aria-label="Your rating">${[1, 2, 3, 4, 5].map(i => `<button type="button" data-v="${i}" aria-label="${i} star${i > 1 ? "s" : ""}">★</button>`).join("")}</div>
<input type="text" maxlength="80" placeholder="Order ID (optional)" aria-label="Order ID" autocomplete="off">
<input type="text" maxlength="160" placeholder="Your feedback (optional)" aria-label="Your feedback" autocomplete="off">
<button class="rt-send" type="button" disabled>Send rating on WhatsApp</button>
<p class="rt-note">Only if you want to. Your rating goes to the owner on WhatsApp. Add your Order ID if you bought this.</p></div>`;
    const btns = d.querySelectorAll(".rt-stars button"), send = d.querySelector(".rt-send"), ins = d.querySelectorAll("input");
    const paint = () => { btns.forEach((b, i) => b.classList.toggle("on", i < val)); send.disabled = !val; };
    paint();
    d.querySelector(".rt-stars").addEventListener("click", e => { const b = e.target.closest("[data-v]"); if (b) { val = +b.dataset.v; paint(); } });
    send.addEventListener("click", () => {
      if (!val) return;
      mine[p.id] = val; store.set("rf-rate", mine);
      const t = "Hi Roydax Collection, my rating for " + p.name + ": " + stars(val) + " (" + val + "/5)." + (ins[0].value.trim() ? " Order ID: " + ins[0].value.trim() + "." : "") + (ins[1].value.trim() ? " Feedback: " + ins[1].value.trim() : "");
      window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(t), "_blank", "noopener");
      try { toast("Thank you for rating!"); } catch (e) {}
    });
    const det = info.lastElementChild;
    info.insertBefore(d, det);
  }
  if (pp) new MutationObserver(enhance).observe(pp, { childList: true, attributes: true, attributeFilter: ["hidden"] });
})();
