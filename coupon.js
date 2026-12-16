// Coupon code box. Works only with online payment (or COD with advance). Server checks everything again.
(function () {
  let busy = false, sig = "";
  const ready = () => !!CONFIG.api && ($("#payMode").value === "ONLINE" || codAdv());
  const itemsNow = () => cartLines().map(i => ({ id: i.id, size: i.size, qty: i.qty }));
  const phoneNow = () => ($("#custPhone") ? $("#custPhone").value.replace(/[\s-]/g, "").replace(/^(\+91|91|0)(?=\d{10}$)/, "") : "");
  function build() {
    if ($("#cpBox")) return;
    const f = $(".d-foot"), tot = f && f.querySelector(".sum.total");
    if (!tot) return;
    const box = document.createElement("div");
    box.id = "cpBox"; box.style.cssText = "margin:0 0 10px";
    box.innerHTML = `<div id="cpForm" style="display:flex;gap:8px"><input id="cpCode" type="text" autocapitalize="characters" autocomplete="off" placeholder="Coupon code" maxlength="20" style="flex:1;min-width:0;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--fg);font:inherit;text-transform:uppercase"><button id="cpApply" type="button" style="padding:0 16px;border:1px solid var(--brass);border-radius:10px;background:transparent;color:var(--brass);font:inherit;font-weight:700;cursor:pointer">Apply</button></div><p id="cpMsg" style="font-size:13px;line-height:1.4;margin:6px 0 0;min-height:0"></p>`;
    const row = document.createElement("div");
    row.className = "sum"; row.id = "cpRow"; row.hidden = true;
    row.innerHTML = `<span id="cpLbl">Coupon</span><span id="cpOff"></span>`;
    f.insertBefore(box, f.firstChild); f.insertBefore(row, tot);
    $("#cpApply").addEventListener("click", () => state.coupon ? remove() : apply());
    $("#cpCode").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); apply(); } });
  }
  const msg = (t, bad) => { const m = $("#cpMsg"); if (m) { m.textContent = t || ""; m.style.color = bad ? "var(--danger)" : "var(--wa)"; } };
  function remove(quiet) {
    state.coupon = null; sig = "";
    const c = $("#cpCode"); if (c) { c.value = ""; c.disabled = false; }
    const b = $("#cpApply"); if (b) b.textContent = "Apply";
    if (!quiet) msg(""); renderCart();
  }
  async function apply(auto) {
    const code = ($("#cpCode").value || (state.coupon && state.coupon.code) || "").trim().toUpperCase();
    if (!code || busy || !cartLines().length) { if (!auto && !code) msg("Enter a coupon code.", true); return; }
    busy = true; if (!auto) msg("Checking...");
    try {
      const r = await fetch(CONFIG.api + "/coupon", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code, items: itemsNow(), phone: phoneNow() }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) throw new Error(j.error || "This coupon cannot be used.");
      state.coupon = { code: j.code, off: j.off }; sig = JSON.stringify(itemsNow());
      $("#cpCode").value = j.code; $("#cpCode").disabled = true; $("#cpApply").textContent = "Remove";
      msg("Coupon " + j.code + " applied. You save " + inr(j.off) + ".");
    } catch (e) { if (state.coupon) { state.coupon = null; sig = ""; $("#cpCode").disabled = false; $("#cpApply").textContent = "Apply"; } msg(e.message, true); }
    busy = false; renderCart();
  }
  function sync() {
    build();
    const box = $("#cpBox"); if (!box) return;
    const on = ready() && cartLines().length > 0;
    if (!on && state.coupon) { state.coupon = null; sig = ""; $("#cpCode").value = ""; $("#cpCode").disabled = false; $("#cpApply").textContent = "Apply"; msg(""); }
    box.hidden = !on;
    const row = $("#cpRow"), off = state.coupon ? couponOff() : 0;
    row.hidden = !off;
    if (off) { $("#cpLbl").textContent = "Coupon " + state.coupon.code; $("#cpOff").textContent = "−" + inr(off); }
    if (state.coupon && sig !== JSON.stringify(itemsNow())) { sig = JSON.stringify(itemsNow()); setTimeout(() => apply(true), 0); }
  }
  const orig = window.renderCart;
  window.renderCart = function () { orig.apply(this, arguments); sync(); };
  document.addEventListener("DOMContentLoaded", () => renderCart());
  if (document.readyState !== "loading") renderCart();
})();
