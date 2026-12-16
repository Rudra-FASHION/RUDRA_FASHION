// Admin: coupon codes manager. Adds a "Coupon codes" section under Settings. Loaded last on admin.html.
(function () {
  const R = window.RF || {}, st = R.store || { get: k => { try { return localStorage.getItem(k); } catch (e) { return ""; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
  const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const host = $("#cfg"); if (!host) return;
  host.insertAdjacentHTML("afterend", `<details class="cfg" id="cpm"><summary>Coupon codes</summary>
<p class="hint">Customer cart me code dalta hai to discount milta hai. Sirf Online payment ya COD advance wale order par chalta hai. Ek mobile number se ek baar. Free delivery ka hisab coupon se pehle ke total par hota hai.</p>
<div class="field"><label for="cpPass">Admin password</label><input id="cpPass" type="password" autocomplete="off"></div>
<div class="field"><label for="cpCodeIn">Code (A-Z aur 0-9, jaise WELCOME50)</label><input id="cpCodeIn" type="text" autocapitalize="characters" autocomplete="off" maxlength="20"></div>
<div class="two"><div class="field"><label for="cpType">Type</label><select id="cpType"><option value="flat">Flat ₹ off</option><option value="percent">Percent % off</option></select></div>
<div class="field"><label for="cpVal">Kitna (₹ ya %)</label><input id="cpVal" type="number" inputmode="numeric" min="1"></div></div>
<div class="two"><div class="field"><label for="cpMin">Minimum order ₹ (0 = koi nahi)</label><input id="cpMin" type="number" inputmode="numeric" min="0" value="0"></div>
<div class="field"><label for="cpMax">Max discount ₹ (sirf % ke liye, 0 = koi nahi)</label><input id="cpMax" type="number" inputmode="numeric" min="0" value="0"></div></div>
<div class="two"><div class="field"><label for="cpUses">Kul kitni baar chale (0 = unlimited)</label><input id="cpUses" type="number" inputmode="numeric" min="0" value="0"></div>
<div class="field"><label for="cpExp">Aakhri tareekh (YYYY-MM-DD, khali = hamesha)</label><input id="cpExp" type="text" inputmode="numeric" placeholder="2026-12-31"></div></div>
<div class="field"><label for="cpFor">Kahan chalega</label><select id="cpFor"><option value="both">Website aur Roydax Express dono</option><option value="web">Sirf website</option><option value="express">Sirf Roydax Express</option></select></div>
<button class="btn btn-primary block" id="cpSave" type="button">Coupon save karo</button>
<p class="status" id="cpMsg2" hidden></p>
<h3>Bane hue coupons</h3><div id="cpList"><p class="hint">Neeche list aayegi.</p></div></details>`);
  const msg = (t, bad) => { const m = $("#cpMsg2"); m.textContent = t || ""; m.hidden = !t; m.className = bad ? "err" : "status"; };
  let api = "";
  async function getApi() {
    if (api) return api;
    const r = await fetch("settings.json?t=" + Date.now()); const j = await r.json().catch(() => ({}));
    api = (j.api || "").replace(/\/+$/, ""); return api;
  }
  async function srv(path, method, body) {
    const a = await getApi(); if (!a) throw new Error("Pehle Settings me Razorpay / payment server save karo.");
    const pw = $("#cpPass").value; if (!pw) throw new Error("Admin password likho.");
    const r = await fetch(a + path, { method: method || "GET", headers: { "content-type": "application/json", "x-admin-password": pw }, body: body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || "Server se jawab nahi aaya.");
    st.set("rudra-admin-pw", pw); return j;
  }
  const line = c => `<div class="row" style="padding:10px 0;border-top:1px solid var(--line)"><b>${esc(c.code)}</b> · ${c.type === "percent" ? esc(c.value) + "% off" : "₹" + esc(c.value) + " off"}${c.min ? " · min ₹" + esc(c.min) : ""}${c.type === "percent" && c.maxOff ? " · max ₹" + esc(c.maxOff) : ""}<br><small>${c.for === "web" ? "Website" : c.for === "express" ? "Express" : "Website + Express"} · use ${esc(c.used || 0)}${c.maxUses ? "/" + esc(c.maxUses) : ""} · ${c.expires ? "tak " + esc(c.expires) : "hamesha"} · ${c.active === false ? "BAND" : "chalu"}</small><br><button class="mini" data-e="${esc(c.code)}" type="button">Badlo</button> <button class="mini" data-t="${esc(c.code)}" type="button">${c.active === false ? "Chalu karo" : "Band karo"}</button> <button class="mini" data-d="${esc(c.code)}" type="button">Hatao</button></div>`;
  let cache = [];
  async function list() {
    try { const j = await srv("/admin/coupons"); cache = (j.coupons || []).sort((a, b) => a.code < b.code ? -1 : 1); $("#cpList").innerHTML = cache.length ? cache.map(line).join("") : '<p class="hint">Abhi koi coupon nahi hai.</p>'; }
    catch (e) { $("#cpList").innerHTML = '<p class="hint">' + esc(e.message) + "</p>"; }
  }
  const body = (c, over) => ({ ...c, ...over });
  $("#cpm").addEventListener("toggle", () => { if ($("#cpm").open) { $("#cpPass").value = $("#cpPass").value || st.get("rudra-admin-pw") || ""; if ($("#cpPass").value) list(); } });
  $("#cpPass").addEventListener("change", list);
  $("#cpSave").addEventListener("click", async () => {
    msg("Save ho raha hai...");
    try {
      const j = await srv("/admin/coupon", "POST", { code: $("#cpCodeIn").value, type: $("#cpType").value, value: $("#cpVal").value, min: $("#cpMin").value, maxOff: $("#cpMax").value, maxUses: $("#cpUses").value, expires: $("#cpExp").value, for: $("#cpFor").value });
      msg("Coupon " + j.coupon.code + " save ho gaya."); $("#cpCodeIn").value = ""; $("#cpVal").value = ""; list();
    } catch (e) { msg(e.message, true); }
  });
  $("#cpList").addEventListener("click", async e => {
    const b = e.target.closest("button"); if (!b) return;
    const code = b.dataset.e || b.dataset.t || b.dataset.d, c = cache.find(x => x.code === code); if (!c) return;
    try {
      if (b.dataset.e) { $("#cpCodeIn").value = c.code; $("#cpType").value = c.type; $("#cpVal").value = c.value; $("#cpMin").value = c.min; $("#cpMax").value = c.maxOff; $("#cpUses").value = c.maxUses; $("#cpExp").value = c.expires || ""; $("#cpFor").value = c.for; msg("Upar badlao aur 'Coupon save karo' dabao."); $("#cpCodeIn").scrollIntoView({ block: "center" }); }
      else if (b.dataset.t) { await srv("/admin/coupon", "POST", body(c, { active: c.active === false })); list(); }
      else if (b.dataset.d) { if (b.textContent !== "Pakka hatao?") { b.textContent = "Pakka hatao?"; return; } await srv("/admin/coupon-delete", "POST", { code }); list(); }
    } catch (er) { msg(er.message, true); }
  });
})();
 
