/* Roydax Express extras: opening splash, bottom tabs, saved items, past orders. */
(function () {
"use strict";
const A = window.RXAPI;
if (!A) return;
const { h, ls, inr, openSheet, xbtn } = A;

/* opening splash, once each time the app is opened */
try {
  if (!sessionStorage.getItem("rx-sp")) {
    sessionStorage.setItem("rx-sp", "1");
    const sp = document.createElement("div");
    sp.className = "sp"; sp.setAttribute("aria-hidden", "true");
    sp.innerHTML = '<svg viewBox="0 0 120 120"><path d="M44 20l10-4q6 9 12 0l10 4 14 12-8 8-6-4v22H44V36l-6 4-8-8z" fill="#f3ece1"/><path d="M26 50h68l-4 50q-1 8-9 8H39q-8 0-9-8z" fill="#d4ac62"/><path d="M46 58v-8M74 58v-8" stroke="#0f1a2b" stroke-width="4" stroke-linecap="round"/><text x="60" y="92" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="26" fill="#0f1a2b">RC</text></svg><b>ROYDAX COLLECTION</b><span>Express delivery in 30 to 45 min</span>';
    document.body.append(sp);
    setTimeout(() => { sp.classList.add("out"); setTimeout(() => sp.remove(), 500); }, 1500);
  }
} catch (e) {}

/* saved items */
function saved() {
  const list = ls.get("rx-wish", []).map(id => A.products().find(p => p.id === id)).filter(Boolean);
  openSheet([xbtn(), h("h2", null, "Saved items"),
    list.length ? list.map(p => h("div", { class: "ln" }, h("img", { src: p.imgs[0], alt: "" }), h("div", null, h("b", null, p.name), h("small", null, inr(p.price))),
      h("button", { class: "btn green", type: "button", style: "min-height:38px;padding:0 14px", onclick: () => A.product(p) }, "View"))) : h("p", null, "Tap the heart on any item to save it here.")]);
}

/* past orders (kept on this phone) */
function orders() {
  const o = ls.get("rx-orders", []);
  openSheet([xbtn(), h("h2", null, "Your orders"), h("p", null, "Orders you sent to us on WhatsApp from this phone."),
    o.length ? o.map(x => h("div", { class: "ord" }, h("div", { class: "oh" }, h("b", null, x.id), h("span", null, inr(x.total))),
      h("small", null, new Date(x.t).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) + " · " + (x.mode === "UPI" ? "UPI" : "Cash on delivery")),
      h("ul", null, x.items.map(i => h("li", null, i))))) : h("p", null, "No orders yet.")]);
}

/* bottom tabs */
const badge = h("em");
const tab = (cls, icon, label, fn, extra) => h("button", { type: "button", class: cls, onclick: fn }, h("i", null, icon), label, extra);
const nav = h("nav", { class: "tabs", "aria-label": "Main menu" },
  tab("home", "🏠", "Home", () => { A.closeSheet(); window.scrollTo({ top: 0, behavior: "smooth" }); }),
  tab("", "♡", "Saved", saved), tab("", "🧾", "Orders", orders), tab("", "🛍️", "Bag", () => A.bag(), badge));
document.body.append(nav);
const upd = () => { const n = ls.get("rx-cart", []).reduce((s, l) => s + (l.qty || 0), 0); badge.textContent = n ? n : ""; };
document.addEventListener("rx:cart", upd); upd();
})();
