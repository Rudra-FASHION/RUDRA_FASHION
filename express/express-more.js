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
            h("small", null, new Date(x.t).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) + " · " + (x.mode === "UPI" || x.mode === "ONLINE" ? "Paid online" : x.mode === "QR" ? "Pay on delivery (UPI)" : "Cash on delivery")),
      h("ul", null, x.items.map(i => h("li", null, i))), x.payUrl ? h("a", { href: x.payUrl, class: "btn ghost", style: "display:inline-flex;margin-top:6px;text-decoration:none" }, "Pay / check payment") : null)) : h("p", null, "No orders yet.")]);
}
/* use my location: checks the distance to our shop and fills the pincode */
const KM = (a, b, c, d) => { const r = x => x * Math.PI / 180, k = Math.sin(r(c - a) / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(r(d - b) / 2) ** 2; return 12742 * Math.asin(Math.sqrt(k)); };
function gpsButton(wp) {
  const msg = h("p", { class: "gmsg" });
  const btn = h("button", { type: "button", class: "btn ghost", style: "width:100%" }, "📍 Use my current location");
  btn.addEventListener("click", () => {
    if (!navigator.geolocation) { msg.textContent = "Location is not available on this phone. Please type your pincode."; return; }
    btn.disabled = true; msg.textContent = "Finding your location...";
    navigator.geolocation.getCurrentPosition(async pos => {
      const lat = +pos.coords.latitude.toFixed(5), lng = +pos.coords.longitude.toFixed(5), S = A.shop, km = KM(lat, lng, S.lat, S.lng);
      let z = "", place = "";
      try {
        const ac = new AbortController(); setTimeout(() => ac.abort(), 8000);
        const j = await (await fetch("https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&accept-language=en&lat=" + lat + "&lon=" + lng, { signal: ac.signal })).json();
        const a = j.address || {};
        z = String(a.postcode || "").replace(/\D/g, "").slice(0, 6); place = a.suburb || a.neighbourhood || a.city_district || a.village || a.town || "";
      } catch (e) {}
      ls.set("rx-geo", { lat, lng, km: +km.toFixed(1), pin: z, place });
      if (z) wp.value = z;
      msg.textContent = (km <= S.km ? "You are " + km.toFixed(1) + " km from our shop. We can deliver to you." : "You are " + km.toFixed(1) + " km from our shop. This is outside our delivery area for now.") + (z ? "" : " Please type your pincode.");
      btn.disabled = false;
    }, err => { msg.textContent = err.code === 1 ? "Location permission is off. Please allow it, or type your pincode." : "Could not get your location. Please type your pincode."; btn.disabled = false; }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
  });
  return [btn, msg, h("p", { class: "gnote" }, "Your location is used only to check delivery and help the rider find you.")];
}
new MutationObserver(() => {
  const wp = document.getElementById("wp");
  if (!wp || wp.dataset.gps) return;
  wp.dataset.gps = "1";
  wp.closest("label").after(...gpsButton(wp));
  wp.closest("form").addEventListener("submit", () => { const g = ls.get("rx-geo", null); if (g && !g.pin) { g.pin = wp.value.replace(/\D/g, ""); ls.set("rx-geo", g); } }, true);
}).observe(document.body, { childList: true });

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
