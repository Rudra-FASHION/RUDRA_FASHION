// Rudra Orders app: orders, packing, tracking, delivery, COD. Separate from the product admin.
(function () {
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const inr = n => "₹" + Number(n).toLocaleString("en-IN");
  const KEY = "rudra-admin-pw";
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  };
  const SITE = "https://rudra-fashion.github.io/RUDRA_FASHION/";
  const LABEL = { paid: "Paid ✓", created: "Payment pending", packed: "Packed", dispatched: "Shipped", delivered: "Delivered", cancelled: "Cancelled" };
  const FILTERS = [["todo", "Karna hai"], ["ship", "Shipped"], ["done", "Delivered"], ["all", "Sab"]];
  const TODO = ["paid", "packed"];
  let API = "", PW = store.get(KEY) || "", products = [], all = [], nextCur = "", filter = "todo", busy = false;

  const msg = (t, bad) => { const m = $("#msg"); m.textContent = t || ""; m.hidden = !t; m.className = bad ? "err" : "status"; };
  async function srv(path, method, body) {
    const r = await fetch(API + path, { method: method || "GET", headers: { "content-type": "application/json", "x-admin-password": PW }, body: body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(j.error || "Server se jawab nahi aaya."); e.status = r.status; throw e; }
    return j;
  }
  const pimg = n => { const p = products.find(x => x.name === n), u = p && ((p.images && p.images[0]) || p.img) || ""; return /^images\/[A-Za-z0-9._-]+$/.test(u) ? u : ""; };
  const thanks = o => `Namaste ${o.cust.name}, aapka order (Order ID: ${o.ref || o.id}) hume mil gaya hai. Hum jaldi aap tak pahuchayenge.${o.type === "cod" ? " Delivery par " + inr(o.due) + " dena hoga." : ""} Rudra Fashion ki website se shopping karne ke liye dhanyawad! 7 din ke andar aapka order aap tak pahunch jayega, kripya order lene ke liye taiyar rahein. Order track karne ke liye: ${SITE}track.html?id=${o.ref || ""} (phone ke aakhri 4 digit daalna)`;
  const shipMsg = o => `Namaste ${o.cust.name} ji, aapka Rudra Fashion order (${o.ref || o.id}) ship ho gaya hai.${o.track && o.track.courier ? " Courier: " + o.track.courier + "." : ""}${o.track && o.track.no ? " Tracking number: " + o.track.no + "." : ""}${o.track && o.track.url ? " Track karein: " + o.track.url : ""} Ya yahan dekho: ${SITE}track.html?id=${o.ref || ""} (phone ke aakhri 4 digit daalna). Delivery par phone uthaye rakhna, dhanyawad!`;

  function card(o) {
    const ph = String(o.cust.phone).replace(/\D/g, ""), paid = ["paid", "packed", "dispatched", "delivered"].includes(o.status), cod = o.type === "cod";
    const tr = o.track || {}, t = o.times || {};
    return `
    <div class="ord ${esc(o.status)}" data-id="${esc(o.id)}">
      <div><span class="badge ${esc(o.status)}">${esc((cod ? "COD · " : "") + (cod && o.status === "paid" ? "Advance " + inr(o.advance) + " mila ✓" : LABEL[o.status] || o.status))}</span> <b>${inr(o.subtotal)}</b> · Order ${esc(o.ref || o.id)}</div>
            ${o.coupon ? `<div class="addr"><small>Coupon ${esc(o.coupon)}: −${inr(o.discount || 0)} (customer ne itna kam diya)</small></div>` : ""}
      ${cod ? `<div class="addr"><b>Delivery par lena hai: ${inr(Math.max(0, o.due - o.advance))}</b><br><small>Total ${inr(o.due)}${o.due > o.subtotal ? " (kapde " + inr(o.subtotal) + " + delivery " + inr(o.due - o.subtotal) + ")" : ""} minus advance ${inr(o.advance)} jo mil chuka.</small></div>` : ""}
      <small>${esc(new Date(o.createdAt).toLocaleString("en-IN"))}${o.paymentId ? " · Payment ID: " + esc(o.paymentId) : ""}</small>
      ${(o.lines || []).map(l => { const s = pimg(l.name); return `<div class="ln">${s ? `<img src="${esc(s)}" alt="">` : ""}<div><b>${esc(l.name)}</b><br>Size: <b>${esc(l.size)}</b> · Qty ${esc(l.qty)} · ${inr(l.price * l.qty)}</div></div>`; }).join("")}
      <div class="addr"><b>${esc(o.cust.name)}</b> · <a href="tel:+91${esc(ph)}">${esc(ph)}</a><br>${esc(o.cust.addr)}</div>
      <button class="mini" type="button" data-cp="addr" data-oid="${esc(o.id)}">Address copy karo</button><button class="mini" type="button" data-cp="sup" data-oid="${esc(o.id)}">Supplier ke liye copy karo</button>
      ${paid ? `<a class="mini" href="https://wa.me/91${esc(ph)}?text=${encodeURIComponent(thanks(o))}" target="_blank" rel="noopener">Customer ko WhatsApp par dhanyawad bhejo</a>` : ""}
      ${["paid", "packed", "dispatched"].includes(o.status) ? `<div class="trk"><input data-f="courier" maxlength="60" placeholder="Courier (jaise Delhivery, Xpress Bees)" value="${esc(tr.courier || "")}"><input data-f="no" maxlength="60" placeholder="Tracking number (AWB)" value="${esc(tr.no || "")}"><input data-f="url" type="url" maxlength="280" placeholder="Tracking link (https://...)" value="${esc(tr.url || "")}"></div>` : ""}
      ${o.status === "paid" ? `<button class="mini" type="button" data-os="packed" data-oid="${esc(o.id)}">Packed mark karo</button>` : ""}
      ${o.status === "paid" || o.status === "packed" ? `<button class="mini" type="button" data-os="dispatched" data-oid="${esc(o.id)}">Shipped mark karo</button>` : ""}
      ${o.status === "dispatched" ? `<button class="mini" type="button" data-os="dispatched" data-oid="${esc(o.id)}">Tracking save karo</button><a class="mini" href="https://wa.me/91${esc(ph)}?text=${encodeURIComponent(shipMsg(o))}" target="_blank" rel="noopener">Customer ko tracking WhatsApp karo</a><button class="mini" type="button" data-os="delivered" data-oid="${esc(o.id)}">Delivered mark karo</button>` : ""}
      ${t.dispatched && o.status !== "created" ? `<small>Shipped: ${esc(new Date(t.dispatched).toLocaleDateString("en-IN"))}</small>` : ""}
    </div>`;
  }
  const inFilter = o => filter === "all" || (filter === "todo" && TODO.includes(o.status)) || (filter === "ship" && o.status === "dispatched") || (filter === "done" && o.status === "delivered");
  function draw() {
    const cnt = { todo: 0, ship: 0, done: 0, all: all.length };
    all.forEach(o => { if (TODO.includes(o.status)) cnt.todo++; else if (o.status === "dispatched") cnt.ship++; else if (o.status === "delivered") cnt.done++; });
    $("#chips").innerHTML = FILTERS.map(f => `<button type="button" class="chip" data-f="${f[0]}" aria-pressed="${filter === f[0]}">${esc(f[1])} <b>${cnt[f[0]]}</b></button>`).join("");
    const list = all.filter(inFilter);
    $("#ordList").innerHTML = list.length ? list.map(card).join("") : (all.length ? "Is list mein abhi koi order nahi." : "Abhi koi online order nahi aaya.");
    $("#ordMore").hidden = !nextCur;
  }
  async function load(more) {
    if (busy) return; busy = true;
    if (!more) { $("#ordList").textContent = "Load ho raha hai..."; }
    try {
      const r = await srv("/admin/orders" + (more && nextCur ? "?cursor=" + encodeURIComponent(nextCur) : ""));
      nextCur = r.cursor || "";
      all = more ? all.concat(r.orders || []) : (r.orders || []);
      draw(); msg("");
    } catch (e) {
      if (e.status === 401 || e.status === 403) { store.del(KEY); PW = ""; showLogin("Password galat hai. Dobara likho."); }
      else { $("#ordList").textContent = ""; msg(e.message, true); }
    }
    busy = false;
  }
  function showLogin(err) {
    $("#login").hidden = false; $("#app").hidden = true;
    const e = $("#loginErr"); e.textContent = err || ""; e.hidden = !err;
  }
  function showApp() { $("#login").hidden = true; $("#app").hidden = false; load(); }

  $("#loginForm").addEventListener("submit", e => {
    e.preventDefault();
    const v = $("#pw").value;
    if (!v) return;
    PW = v; store.set(KEY, v); $("#pw").value = ""; showApp();
  });
  $("#logout").addEventListener("click", () => { store.del(KEY); PW = ""; all = []; showLogin(""); });
  $("#ordLoad").addEventListener("click", () => load());
  $("#ordMore").addEventListener("click", () => load(true));
  $("#chips").addEventListener("click", e => { const b = e.target.closest("[data-f]"); if (!b) return; filter = b.dataset.f; draw(); });
  $("#ordSync").addEventListener("click", async () => {
    const b = $("#ordSync"); b.disabled = true; b.textContent = "Check ho raha hai...";
    try { const r = await srv("/admin/sync", "POST", {}); await load(); msg(r.fixed ? r.fixed + " order Paid mark ho gaye (payment mil chuka tha)." : "Sab theek hai, koi order chhoota nahi."); }
    catch (e) { msg(e.message, true); }
    b.disabled = false; b.textContent = "Razorpay se check karo";
  });
  async function copyText(t) {
    try { await navigator.clipboard.writeText(t); return true; } catch (e) {}
    const a = document.createElement("textarea"); a.value = t; a.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(a); a.select();
    let ok = false; try { ok = document.execCommand("copy"); } catch (e) {} a.remove(); return ok;
  }
  $("#ordList").addEventListener("click", async e => {
    const cp = e.target.closest("[data-cp]");
    if (cp) {
      const o = all.find(x => x.id === cp.dataset.oid); if (!o) return;
      const ph = String(o.cust.phone).replace(/\D/g, "").slice(-10);
      let t = o.cust.name + "\nPhone: " + ph + "\n" + o.cust.addr;
      if (cp.dataset.cp === "sup") t += "\n\n" + (o.lines || []).map(l => l.name + " | Size: " + l.size + " | Qty: " + l.qty).join("\n");
      const old = cp.textContent, ok = await copyText(t);
      cp.textContent = ok ? "Copy ho gaya ✓" : "Copy nahi hua, address dekh kar likho";
      setTimeout(() => { cp.textContent = old; }, 1800); return;
    }
    const b = e.target.closest("[data-os]"); if (!b) return;
    b.disabled = true;
    const body = { id: b.dataset.oid, status: b.dataset.os }, c = b.closest(".ord"), tf = c && c.querySelectorAll(".trk [data-f]");
    if (tf && tf.length && b.dataset.os !== "delivered") { body.track = {}; tf.forEach(i => { body.track[i.dataset.f] = i.value.trim(); }); }
    try { await srv("/admin/status", "POST", body); await load(); } catch (x) { b.disabled = false; msg(x.message, true); }
  });

  (async function init() {
    try {
      const s = await (await fetch("settings.json?v=" + Date.now(), { cache: "no-store" })).json();
      API = String(s.api || "").replace(/\/+$/, "");
    } catch (e) {}
    try {
      const p = await (await fetch("products.json?v=" + Date.now(), { cache: "no-store" })).json();
      products = Array.isArray(p.products) ? p.products : [];
    } catch (e) {}
    if (!API) { showLogin("Payment server ka link settings mein nahi mila. Pehle admin mein Razorpay save karo."); return; }
    if (PW) showApp(); else showLogin("");
  })();
})();
