// Online payment through Razorpay. Runs only when a payment server is set in the admin.
let paying = false;
const codAdv = () => !!CONFIG.api && CONFIG.codAdvance > 0 && $("#payMode").value === "COD";
function afterCart() {
  const online = $("#payMode").value === "ONLINE", btn = $("#orderBtn");
  if (!btn) return;
  btn.textContent = online ? "Pay " + inr(total()) + " securely" : codAdv() ? "Pay " + inr(CONFIG.codAdvance) + " advance & confirm order" : "Confirm order on WhatsApp";
  let h = $("#advHint");
  if (!h) { h = document.createElement("p"); h.id = "advHint"; h.style.cssText = "font-size:13px;line-height:1.5;margin:8px 0 0;color:var(--muted)"; $("#payMode").parentNode.appendChild(h); }
  h.hidden = !codAdv() || cartLines().length === 0;
    h.textContent = `To confirm a Cash on delivery order, pay a ${inr(CONFIG.codAdvance)} advance now. It is deducted from your total, so you pay ${inr(Math.max(0, total() - CONFIG.codAdvance))} on delivery. If you refuse the parcel without a valid reason, the advance is not refunded.`;
  const m = $("#paidMsg"); if (m && cartLines().length) m.hidden = true;
}
document.addEventListener("rf-settings", () => {
  if (!CONFIG.api) return;
  const u = [...$("#payMode").options].find(o => o.value === "UPI");
  if (u) { u.value = "ONLINE"; u.textContent = "Online payment (UPI, card, netbanking)"; }
  $("#upiBox").hidden = true;
  renderCart();
});
const loadRzp = () => window.Razorpay ? Promise.resolve() : new Promise((ok, no) => {
  const s = document.createElement("script"); s.src = "https://checkout.razorpay.com/v1/checkout.js";
  s.onload = ok; s.onerror = () => no(new Error("Could not load the payment page. Please check your internet connection.")); document.head.appendChild(s);
});
const EN = { "Bahut zyada koshish ho gayi. Thodi der baad try karo.": "Too many attempts. Please try again in a little while.", "Bahut zyada koshish. Thodi der baad dekho.": "Too many attempts. Please try again in a little while.", "Payment abhi set nahi hai.": "Online payment is not available right now.", "Name, phone ya address sahi nahi hai.": "Please check your name, phone number and address.", "Bag khali hai.": "Your bag is empty.", "Store ka data nahi mila.": "Store data could not be loaded. Please try again.", "Ek kapda ab available nahi hai. Bag dobara dekho.": "One item is no longer available. Please check your bag.", "Amount sahi nahi hai.": "The amount is not valid.", "COD advance abhi set nahi hai.": "Cash on delivery is not available right now.", "Razorpay ne order nahi banaya. Keys check karo.": "Could not start the payment. Please try again.", "Order nahi mila. Order ID aur phone ke aakhri 4 digit check karo.": "Order not found. Please check the Order ID and the last 4 digits of your phone number.", "Request sahi nahi hai.": "Invalid request." };
const post = async (path, body) => {
  const r = await fetch(CONFIG.api + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(EN[j.error] || j.error || "Something went wrong. Please try again.");
  return j;
};
function showPaid(ref, rows, name, phone, addr, tot, verified, adv) {
  const due = adv ? Math.max(0, tot - adv) : 0;
  let m = $("#paidMsg");
  if (!m) { m = document.createElement("div"); m.id = "paidMsg"; m.className = "done"; $("#done").before(m); }
  const wa = "https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(`*${adv ? "COD order (advance paid)" : "Paid order"} - Roydax Collection*\nOrder ID: ${ref}\n\n${rows}\n\n${adv ? "*COD order. Advance paid: " + inr(adv) + " (deducted from total). Pay on delivery: " + inr(due) + "*" : "*Paid online: " + inr(tot) + "*"}\n\nName: ${name}\nPhone: ${phone}\nAddress: ${addr}`);
  m.innerHTML = verified
    ? `<b>${adv ? "Advance received. COD order confirmed ✓" : "Payment received. Order confirmed ✓"}</b><br>${adv ? "You will pay " + inr(due) + " on delivery (your " + inr(adv) + " advance is already deducted). " : ""}We have received your order (Order ID: <b>${ref}</b>) and will deliver it soon. Thank you for shopping with us! Your order will reach you within 7 days, so please be ready to receive it.<br><a href="${wa}" target="_blank" rel="noopener">Also send the order details on WhatsApp</a>`
    : `<b>If your payment went through, do not worry.</b> Please note your Order ID <b>${ref}</b>. Confirmation may take a little time.<br><a href="${wa}" target="_blank" rel="noopener">Send the Order ID on WhatsApp</a>`;
  m.hidden = false; m.scrollIntoView({ block: "center" });
}
async function payOnline(mode) {
  const c = cust(); if (!c || paying) return;
  paying = true; afterCart(); $("#orderBtn").textContent = "Please wait...";
  const lines = cartLines(), ref = state.orderId, tot = total();
  const rows = lines.map((i, n) => `${n + 1}. ${i.p.name} | Size ${i.size} | Qty ${i.qty} | ${inr(pz(i.p, i.size) * i.qty)}`).join("\n");
  try {
    const o = await post("/order", { items: lines.map(i => ({ id: i.id, size: i.size, qty: i.qty })), cust: c, ref, mode, coupon: state.coupon ? state.coupon.code : undefined });
      
    await loadRzp();
    const rz = new Razorpay({
      key: o.key, order_id: o.orderId, amount: o.amount, currency: "INR", name: CONFIG.shopName, description: "Order " + ref,
      prefill: { name: c.name, contact: c.phone }, theme: { color: "#c9a25f" },
      handler: async resp => {
        let ok = false;
        try { ok = (await post("/verify", resp)).ok; } catch (e) {}
        state.cart = []; state.orderId = "RF" + Date.now().toString(36).slice(-5).toUpperCase(); paying = false;
        renderCart(); showPaid(ref, rows, c.name, c.phone, c.addr, tot, ok, mode === "cod" ? o.amount / 100 : 0);
      },
      modal: { ondismiss: () => { paying = false; afterCart(); } }
    });
    rz.on("payment.failed", () => toast("Payment failed. Please try again."));
    rz.open();
  } catch (e) { toast(e.message); paying = false; afterCart(); }
}
document.addEventListener("click", e => {
  if (e.target.closest("#orderBtn") && ($("#payMode").value === "ONLINE" || codAdv())) { e.stopImmediatePropagation(); e.preventDefault(); payOnline($("#payMode").value === "ONLINE" ? "online" : "cod"); }
}, true);
