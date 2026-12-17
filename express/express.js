/* Roydax Express: 100% Standalone local delivery app with per-product custom delivery fee */
(function () {
"use strict";
const C = {
  wa: "919251073424",                       // order WhatsApp number
  api: "",                                  // payment server, read from ../settings.json
  shop: "Roydax Collection",
  eta: "30 to 45 min",
  city: "Jaipur",
  hours: [10, 21],                          // shop open hour and close hour (24h, IST)
  shopLoc: { lat: 26.85, lng: 75.76, km: 5 }, // Mansarovar shop pin & delivery radius in km
  areas: { "302020": "Mansarovar", "302019": "Nirman Nagar", "302018": "Durgapura" }
};
const $ = s => document.querySelector(s);
const inr = n => "₹" + Math.round(n).toLocaleString("en-IN");
const ls = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
const h = (t, a, ...k) => {
  const e = document.createElement(t);
  for (const x in a || {}) { const v = a[x];
    if (x === "class") e.className = v;
    else if (x.slice(0, 2) === "on") e.addEventListener(x.slice(2), v);
    else if (v !== false && v != null) e.setAttribute(x, v === true ? "" : v); }
  k.flat(9).forEach(c => { if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c)); });
  return e;
};
let P = [], cart = ls.get("rx-cart", []), name = ls.get("rx-name", ""), pin = ls.get("rx-pin", ""), cust = ls.get("rx-cust", { phone: "", addr: "" }), cat = "All", q = "";
const geo = () => { const g = ls.get("rx-geo", null); return g && g.pin === pin && g.km <= C.shopLoc.km ? g : null; };
const area = () => C.areas[pin] || (geo() ? geo().place || "Near our shop" : "");
const out = p => p.sold || p.qty <= 0;
const have = id => cart.filter(l => l.id === id).reduce((s, l) => s + l.qty, 0);
const lines = () => cart.map(l => ({ ...l, p: P.find(x => x.id === l.id) })).filter(l => l.p);
const sub = () => lines().reduce((s, l) => s + l.p.price * l.qty, 0);
const fee = () => lines().reduce((m, l) => Math.max(m, l.p.del), 0); // highest delivery fee among items in bag
let cpn = null; // applied coupon {code, off}
const coff = () => cpn && C.api ? Math.min(cpn.off, sub()) : 0;
const total = () => sub() - coff() + fee();
const count = () => lines().reduce((s, l) => s + l.qty, 0);
let closed = false, closedNote = "";
const nowH = () => { const p = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date()); const g = t => +p.find(x => x.type === t).value; return g("hour") % 24 + g("minute") / 60; };
const isOpen = () => !closed && nowH() >= C.hours[0] && nowH() < C.hours[1];
const hr12 = n => (n % 12 || 12) + (n < 12 ? " AM" : " PM");
const closedMsg = () => closedNote || "Shop is closed now. We open at " + hr12(C.hours[0]) + ".";
const wish = () => ls.get("rx-wish", []);
let tt = 0;
function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 1800); }
let sheetEl = null;
function openSheet(content, lock) {
  closeSheet();
  const ov = h("div", { class: "ov", onclick: e => { if (e.target === ov && !lock) closeSheet(); } }, h("div", { class: "sheet", role: "dialog", "aria-modal": "true" }, content));
  document.body.append(ov); document.documentElement.classList.add("lock"); sheetEl = ov;
  requestAnimationFrame(() => ov.classList.add("on"));
  return ov;
}
function closeSheet() { if (sheetEl) { sheetEl.remove(); sheetEl = null; } document.documentElement.classList.remove("lock"); }
const xbtn = () => h("button", { class: "x", type: "button", "aria-label": "Close", onclick: closeSheet }, "✕");
const saveCart = () => { cart = cart.filter(l => l.qty > 0); ls.set("rx-cart", cart); renderBar(); };

/* Standalone Catalog Loader (reads express/catalog.json directly) */
async function load() {
  let data = {};
  try { const cf = await (await fetch("../settings.json?v=" + Date.now(), { cache: "no-store" })).json(); C.api = String(cf.api || "").replace(/\/+$/, ""); } catch (e) {}
  try { data = await (await fetch("catalog.json?v=" + Date.now(), { cache: "no-store" })).json(); } catch (e) {}
  if (data.areas && Object.keys(data.areas).length) C.areas = data.areas;
  closed = data.closed === true;
  closedNote = String(data.note || "").slice(0, 120);
  P = (data.products || []).filter(p => p.active !== false).map(p => {
    const imgs = (Array.isArray(p.images) && p.images.length ? p.images : [p.img]).filter(Boolean);
    return {
      id: p.id,
      name: p.name,
      cat: p.category || "Men",
      price: Math.max(1, Math.round(+p.price || 0)),
      mrp: Math.max(0, Math.round(+p.mrp || 0)),
      sizes: Array.isArray(p.sizes) && p.sizes.length ? p.sizes : ["M", "L", "XL"],
      imgs: imgs.map(u => /^https?:\/\//i.test(u) || u.startsWith("data:") ? u : (u.startsWith("../") ? u : "../" + u.replace(/^\/+/, ""))),
      del: Math.max(0, Math.round(+p.del || 0)),
      qty: p.qty == null ? 99 : Math.max(0, Math.round(+p.qty)),
      desc: p.desc || "",
      sold: p.soldOut === true || (+p.qty <= 0)
    };
  });
  cart = cart.filter(l => P.some(p => p.id === l.id));
  render();
}

/* header */
function renderTop() {
  const ok = !!area();
  $("#etaT").textContent = !pin ? "Delivery in " + C.eta : ok ? "Delivering in " + C.eta : "Not delivering here yet";
  $("#locBtn").textContent = !pin ? "Set delivery pincode" : ok ? area() + ", " + C.city + " · " + pin : pin + " · outside our area";
  $("#hi").textContent = name ? "Hi, " + name : "";
  const n = $("#note");
  const op = isOpen();
  n.hidden = op && (!pin || ok); n.className = "note";
  n.textContent = !op ? closedMsg() + " You can still look around." : pin && !ok ? "We deliver only in " + Object.values(C.areas).join(", ") + " for now." : "";
}
function renderCats() {
  const box = $("#cats"); box.textContent = "";
  ["All", "Men", "Women"].forEach(c => box.append(h("button", { type: "button", class: c === cat ? "on" : "", onclick: () => { cat = c; renderCats(); renderGrid(); } }, c)));
}
function renderGrid() {
  const g = $("#grid"); g.textContent = "";
  const t = q.trim().toLowerCase();
  const list = P.filter(p => (cat === "All" || p.cat === cat) && (!t || (p.name + " " + p.cat).toLowerCase().includes(t)));
  if (!list.length) { g.append(h("p", { class: "empty" }, P.length ? "Nothing found. Try another word." : "Express catalog is being updated. Check back soon!")); return; }
  list.forEach(p => {
    const off = p.mrp > p.price ? Math.round((p.mrp - p.price) / p.mrp * 100) : 0;
    const on = wish().includes(p.id);
    const hb = h("button", { class: "wish" + (on ? " on" : ""), type: "button", "aria-label": "Save item", onclick: e => { e.stopPropagation(); const w = wish(), i = w.indexOf(p.id); i < 0 ? w.push(p.id) : w.splice(i, 1); ls.set("rx-wish", w); hb.classList.toggle("on", i < 0); hb.textContent = i < 0 ? "♥" : "♡"; toast(i < 0 ? "Saved" : "Removed from saved"); } }, on ? "♥" : "♡");
    g.append(h("div", { class: "card" + (out(p) ? " out" : "") },
      hb,
      h("button", { class: "ph", type: "button", "aria-label": p.name, onclick: () => product(p) },
        h("img", { src: p.imgs[0] || "", alt: "", loading: "lazy" }),
        off ? h("span", { class: "off" }, off + "% OFF") : null
      ),
      h("div", { class: "in" },
        h("h3", null, p.name),
        h("div", { class: "pr" }, h("b", null, inr(p.price)), p.mrp > p.price ? h("s", null, inr(p.mrp)) : null),
        h("div", { style: "font-size:11px;color:#0c831f;font-weight:600;margin-bottom:6px" }, p.del === 0 ? "⚡ Free Express Delivery" : "🛵 +" + inr(p.del) + " delivery"),
        h("button", { class: "add", type: "button", disabled: out(p), onclick: () => product(p) }, out(p) ? "OUT OF STOCK" : "ADD")
      )
    ));
  });
}
function renderBar() {
  const b = $("#bar"), n = count();
  document.dispatchEvent(new Event("rx:cart"));
  b.hidden = n === 0; b.textContent = "";
  if (!n) return;
  b.append(h("span", null, n + (n > 1 ? " items" : " item") + " · " + inr(sub()), h("small", null, fee() ? "+ " + inr(fee()) + " delivery" : "Free delivery")), h("button", { class: "btn", type: "button", onclick: bag }, "View bag ›"));
}
function render() { renderTop(); renderCats(); renderGrid(); renderBar(); }

/* product sheet */
function product(p) {
  if (out(p)) { toast("Out of stock"); return; }
  let size = p.sizes.length === 1 ? p.sizes[0] : "";
  const szBox = h("div", { class: "sz" });
  const addBtn = h("button", { class: "btn green", type: "button", style: "width:100%" });
  const paint = () => { szBox.textContent = ""; p.sizes.forEach(s => szBox.append(h("button", { type: "button", class: s === size ? "on" : "", onclick: () => { size = s; paint(); } }, s))); addBtn.textContent = size ? "Add to bag · " + inr(p.price) : "Choose a size"; };
  addBtn.addEventListener("click", () => {
    if (!size) { toast("Please choose a size"); return; }
    if (have(p.id) + 1 > p.qty) { toast("Only " + p.qty + " left in stock"); return; }
    const l = cart.find(x => x.id === p.id && x.size === size); if (l) l.qty++; else cart.push({ id: p.id, size, qty: 1 });
    saveCart(); closeSheet(); toast("Added to bag");
  });
  paint();
  openSheet([xbtn(), h("div", { class: "gal" }, p.imgs.map(u => h("img", { src: u, alt: "" }))), h("h2", null, p.name),
    h("div", { class: "pr" }, h("b", { style: "font-size:20px" }, inr(p.price)), p.mrp > p.price ? h("s", null, inr(p.mrp)) : null),
    h("p", { style: "font-size:12px;color:#0c831f;font-weight:700;margin-top:4px" }, p.del === 0 ? "⚡ Free 30-Min Delivery on this item" : "🛵 Express Delivery Fee: " + inr(p.del)),
    h("p", { style: "margin-top:10px;font-weight:700;color:var(--ink)" }, "Size"), szBox, addBtn, h("p", { class: "desc", style: "margin-top:12px" }, p.desc)]);
}

/* bag and order */
let pay = "ONLINE";
function bag() {
  if (!count()) { toast("Your bag is empty"); return; }
  const box = h("div"), bill = h("div", { class: "bill" }), lns = h("div");
  const noteOnl = h("p", { class: "center", style: "font-size:12px;margin:4px 0" }), err = h("p", { class: "err" }), pbox = h("div", { class: "pay" }), go = h("button", { class: "btn green", type: "button", style: "width:100%" });
  const ph = h("input", { id: "cph", type: "tel", inputmode: "numeric", maxlength: "10", placeholder: "10-digit mobile number", autocomplete: "tel", value: cust.phone });
  const ad = h("input", { id: "cad", type: "text", placeholder: "Flat / house no, building, street, landmark", autocomplete: "street-address", value: cust.addr });
  const paint = () => {
    const opts = C.api ? [["ONLINE", "Pay online now", "UPI, card. Paid now"], ["QR", "Pay on delivery", "Pay by UPI when your order arrives"]] : [["COD", "Cash on delivery", "Pay the rider at your door"]];
    if (!opts.some(o => o[0] === pay)) pay = opts[0][0];
    lns.textContent = "";
    lines().forEach(l => lns.append(h("div", { class: "ln" }, h("img", { src: l.p.imgs[0] || "", alt: "" }),
      h("div", null, h("b", null, l.p.name), h("small", null, "Size " + l.size + " · " + inr(l.p.price) + (l.p.del ? " (+" + inr(l.p.del) + " del)" : " (Free del)"))),
      h("div", { class: "step" }, h("button", { type: "button", "aria-label": "Less", onclick: () => chg(l, -1) }, "−"), h("span", null, l.qty), h("button", { type: "button", "aria-label": "More", onclick: () => chg(l, 1) }, "+")))));
    bill.textContent = "";
    bill.append(h("div", null, h("span", null, "Items"), h("span", null, inr(sub()))), h("div", null, h("span", null, "Delivery"), h("span", null, fee() ? inr(fee()) : "Free")), ...(coff() ? [h("div", null, h("span", null, "Coupon " + cpn.code), h("span", null, "−" + inr(coff())))] : []), h("div", { class: "t" }, h("span", null, "To pay"), h("span", null, inr(total()))));
    pbox.textContent = "";
    opts.forEach(([k, a, b]) => pbox.append(h("button", { type: "button", class: pay === k ? "on" : "", onclick: () => { pay = k; paint(); } }, a, h("small", null, b))));
    noteOnl.textContent = pay === "QR" ? "You will get a Pay link. Pay by UPI when your order arrives. No cash needed." : "";
    go.textContent = !isOpen() ? "Shop is closed now" : pay === "ONLINE" ? "Pay " + inr(total()) + " securely" : "Place order · " + inr(total());
    go.disabled = !area() || count() === 0 || !isOpen();
  };
  const chg = (l, d) => { const p = l.p; if (d > 0 && have(p.id) + 1 > p.qty) { toast("Only " + p.qty + " left in stock"); return; } if (cpn) { cpn = null; toast("Coupon removed. Apply it again."); } l.qty += d; cart = cart.filter(x => x.qty > 0); ls.set("rx-cart", cart); renderBar(); if (!cart.length) { closeSheet(); return; } paint(); };
  go.addEventListener("click", () => {
    const phone = ph.value.replace(/\D/g, ""), addr = ad.value.trim();
    if (!/^[6-9]\d{9}$/.test(phone)) { err.textContent = "Enter a valid 10-digit mobile number."; ph.focus(); return; }
    if (addr.length < 10) { err.textContent = "Please enter your full address with landmark."; ad.focus(); return; }
    err.textContent = ""; cust = { phone, addr }; ls.set("rx-cust", cust);
    pay === "COD" ? send("COD") : place(go, pay);
  });
  const cin = h("input", { type: "text", placeholder: "Coupon code", maxlength: "20", autocapitalize: "characters", autocomplete: "off", style: "flex:1;min-width:0;text-transform:uppercase" }), cbtn = h("button", { type: "button", class: "btn", style: "padding:0 16px" }, "Apply"), cmsg = h("p", { style: "font-size:12px;margin:4px 0 0" });
  const cbox = h("div", { style: "margin:8px 0" }, h("div", { style: "display:flex;gap:8px" }, cin, cbtn), cmsg);
  const cshow = () => { cbox.hidden = !C.api; cin.value = cpn ? cpn.code : cin.value; cin.disabled = !!cpn; cbtn.textContent = cpn ? "Remove" : "Apply"; };
  cbtn.addEventListener("click", async () => {
    if (cpn) { cpn = null; cmsg.textContent = ""; cin.value = ""; cshow(); paint(); return; }
    const code = cin.value.trim().toUpperCase(); if (!code) { cmsg.style.color = "#c0392b"; cmsg.textContent = "Enter a coupon code."; return; }
    cbtn.disabled = true; cmsg.style.color = ""; cmsg.textContent = "Checking...";
    try {
      const r = await fetch(C.api + "/coupon", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code, shop: "express", phone: ph.value.replace(/\D/g, ""), items: lines().map(l => ({ id: l.id, size: l.size, qty: l.qty })) }) });
      const j = await r.json().catch(() => ({})); if (!r.ok || !j.ok) throw new Error(j.error || "This coupon cannot be used.");
      cpn = { code: j.code, off: j.off }; cmsg.style.color = "#0c831f"; cmsg.textContent = "Coupon " + j.code + " applied. You save " + inr(j.off) + ".";
    } catch (e) { cmsg.style.color = "#c0392b"; cmsg.textContent = e.message; }
    cbtn.disabled = false; cshow(); paint();
  });
  cshow(); paint();
  box.append(xbtn(), h("h2", null, "Your bag"), h("p", null, area() ? "Delivering to " + area() + ", " + C.city + " · " + pin + " in " + C.eta : "Please set a pincode we deliver to."), lns, cbox, bill,
    h("label", { class: "fld" }, h("span", null, "Mobile number"), ph), h("label", { class: "fld" }, h("span", null, "Full address"), ad), h("p", { style: "margin:6px 0 4px;font-weight:700;color:var(--ink)" }, "Payment"), pbox, noteOnl, err, go);
  openSheet(box);
}
const loadRzp = () => window.Razorpay ? Promise.resolve() : new Promise((ok, no) => {
  const e = document.createElement("script"); e.src = "https://checkout.razorpay.com/v1/checkout.js";
  e.onload = ok; e.onerror = () => no(new Error("Could not load payment page.")); document.head.appendChild(e);
});
let paying = false;
async function place(btn, mode) {
  if (paying) return;
  paying = true; btn.disabled = true; btn.textContent = "Please wait...";
  const id = newId(), done = () => { paying = false; btn.disabled = false; btn.textContent = mode === "ONLINE" ? "Pay " + inr(total()) + " securely" : "Place order · " + inr(total()); };
  try {
    const r = await fetch(C.api + "/xorder", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ items: lines().map(l => ({ id: l.id, size: l.size, qty: l.qty })), cust: { name: name || "Customer", phone: cust.phone, addr: cust.addr, pin: pin }, ref: id, mode: mode === "QR" ? "qr" : "online", coupon: cpn ? cpn.code : undefined }) });
    const o = await r.json().catch(() => ({}));
    if (!r.ok || !o.orderId) throw new Error(o.error || "Could not place the order. Please try again.");
    if (Math.round(o.amount) !== Math.round(total() * 100)) throw new Error("A price has changed. Please close the bag and open it again.");
    if (mode === "QR") { paying = false; send("QR", id, true, new URL("pay.html?o=" + id + "&l=" + cust.phone.slice(-4), location.href).href); return; }
    await loadRzp();
    const rz = new Razorpay({ key: o.key, order_id: o.orderId, amount: o.amount, currency: "INR", name: C.shop, description: "Express order " + id, prefill: { name: name, contact: cust.phone }, theme: { color: "#0c831f" },
      handler: async resp => {
        let ok = false;
        try { const v = await fetch(C.api + "/verify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(resp) }); ok = (await v.json()).ok === true; } catch (e) {}
        paying = false; send("ONLINE", id, ok);
      },
      modal: { ondismiss: done } });
    rz.on("payment.failed", () => toast("Payment failed. Please try again."));
    rz.open();
  } catch (e) { toast(e.message || "Something went wrong"); done(); }
}
const newId = () => "RX" + Date.now().toString(36).toUpperCase().slice(-6);
function send(mode, id, verified, payUrl) {
  id = id || newId();
  const rows = lines().map((l, i) => (i + 1) + ". " + l.p.name + " (Size " + l.size + ") x" + l.qty + " - " + inr(l.p.price * l.qty)).join("\n");
  const msg = "*New EXPRESS order - Roydax Express*\nOrder ID: " + id + "\n\n" + rows + "\n\nItems: " + inr(sub()) + (coff() ? "\nCoupon " + cpn.code + ": -" + inr(coff()) : "") + "\nDelivery: " + (fee() ? inr(fee()) : "Free") + "\n*Total: " + inr(total()) + "*\nPayment: " + (mode === "ONLINE" ? "PAID ONLINE via Razorpay" : mode === "QR" ? "PAY ON DELIVERY by UPI link (not paid yet) - " + inr(total()) + "\nPay link: " + payUrl : "Cash on delivery - collect " + inr(total())) + "\n\nName: " + (name || "-") + "\nPhone: " + cust.phone + "\nAddress: " + cust.addr + "\nPincode: " + pin + " (" + area() + ")" + (geo() ? "\nMap: https://maps.google.com/?q=" + geo().lat + "," + geo().lng : "");
  const url = "https://wa.me/" + C.wa + "?text=" + encodeURIComponent(msg);
  const ords = ls.get("rx-orders", []); ords.unshift({ id, t: Date.now(), total: total(), mode, payUrl: payUrl || "", items: lines().map(l => l.p.name + " (" + l.size + ") x" + l.qty) }); ls.set("rx-orders", ords.slice(0, 20));
  cart = []; cpn = null; ls.set("rx-cart", cart); renderBar();
  openSheet([h("div", { class: "big" }, "✅"), h("h2", { class: "center" }, (mode === "ONLINE" ? (verified === false ? "Payment confirming" : "Payment received") : mode === "QR" ? "Order placed" : "Order Ready") + (name ? ", " + name : "")), h("p", { class: "center" }, (mode === "QR" ? "Press send in WhatsApp so the shop sees your order. Pay by UPI with the link below when your order arrives. Order ID: " : "Press send in WhatsApp so the shop sees your order. Order ID: ") + id),
    h("a", { class: "btn green", href: url, target: "_blank", rel: "noopener", style: "display:flex;align-items:center;justify-content:center;text-decoration:none;margin:10px 0" }, "Open WhatsApp and send"),
      mode === "QR" ? h("a", { class: "btn ghost", href: payUrl, style: "display:flex;align-items:center;justify-content:center;text-decoration:none;margin-bottom:10px" }, "Open my pay link") : null,  
   h("button", { class: "btn ghost", type: "button", style: "width:100%", onclick: closeSheet }, "Back to shopping")], true);
  try { window.open(url, "_blank", "noopener"); } catch (e) {}
}

function welcome(first) {
  const nm = h("input", { id: "wn", type: "text", maxlength: "20", autocomplete: "given-name", placeholder: "For example: Rahul", value: name });
  const pn = h("input", { id: "wp", type: "text", inputmode: "numeric", maxlength: "6", autocomplete: "postal-code", placeholder: "6-digit pincode", value: pin });
  const ph = h("input", { id: "wph", type: "tel", inputmode: "numeric", maxlength: "10", autocomplete: "tel", placeholder: "10-digit mobile number", value: cust.phone || "" });
  const er = h("p", { class: "err" });
  const f = h("form", { novalidate: true, onsubmit: e => {
    e.preventDefault();
    const n = nm.value.replace(/[<>&"'`]/g, "").replace(/\s+/g, " ").trim().slice(0, 20).replace(/(^|\s)\S/g, c => c.toUpperCase());
    const z = pn.value.replace(/\D/g, "");
    if (!n) { er.textContent = "Please enter your name to continue."; nm.focus(); return; }
    const m = ph.value.replace(/\D/g, "");
    if (!/^[6-9]\d{9}$/.test(m)) { er.textContent = "Enter a valid 10-digit mobile number."; ph.focus(); return; }
    if (z.length !== 6) { er.textContent = "Enter your 6-digit pincode."; pn.focus(); return; }
    name = n; pin = z; ls.set("rx-name", n); ls.set("rx-pin", z); cust = { phone: m, addr: cust.addr || "" }; ls.set("rx-cust", cust); closeSheet(); render();
    toast(area() ? "Delivering to " + area() + " in " + C.eta : "We do not deliver to " + z + " yet");
  } },
  h("label", { class: "fld" }, h("span", null, "Your name"), nm), h("label", { class: "fld" }, h("span", null, "Mobile number"), ph), h("label", { class: "fld" }, h("span", null, "Delivery pincode"), pn), er,
  h("button", { class: "btn green", type: "submit", style: "width:100%;margin-top:8px" }, first ? "Start shopping" : "Save"));
  openSheet([first ? null : xbtn(), h("div", { class: "big" }, first ? "🛍️" : "📍"), h("h2", { class: "center" }, first ? "Welcome to Roydax Express" : "Change details"), h("p", { class: "center" }, "Clothes at your door in " + C.eta + "."), f], first);
}

$("#q").addEventListener("input", e => { q = e.target.value; renderGrid(); });
$("#locBtn").addEventListener("click", () => welcome(false));
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
window.RXAPI = { h, ls, inr, toast, openSheet, closeSheet, xbtn, products: () => P, product, bag, shop: C.shopLoc };
setInterval(renderTop, 60000);
render(); load();
if (!name || !pin || !/^[6-9]\d{9}$/.test(cust.phone || "")) welcome(true);
})();

