// Admin settings: delivery charge, Razorpay keys. (Orders now live in orders.html.) Loaded after admin.js.
(function () {
  const R = window.RF; if (!R) return;
  const { S, $, esc, inr, store } = R;
  const msg = (t, bad) => { const m = $("#cfMsg"); m.textContent = t || ""; m.hidden = !t; m.className = bad ? "err" : "status"; };
  const api = () => ($("#cfApi").value.trim().replace(/\/+$/, ""));
  async function readSettings() {
    const f = await R.getFile("settings.json");
    return { file: f, data: f ? JSON.parse(R.fromB64(f.content)) : {} };
  }
  async function saveSettings(patch) {
    for (let t = 0; t < 2; t++) {
      const { file, data } = await readSettings();
      const next = { ...data, ...patch };
      try { await R.putFile("settings.json", R.toB64(JSON.stringify(next, null, 2) + "\n"), "Update store settings", file && file.sha); return next; }
      catch (e) { if (t === 0 && (e.status === 409 || e.status === 422)) continue; throw e; }
    }
  }
  async function srv(path, method, body) {
    const r = await fetch(api() + path, { method: method || "GET", headers: { "content-type": "application/json", "x-admin-password": $("#cfPass").value }, body: body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || "Server se jawab nahi aaya.");
    return j;
  }
  async function showState() {
    if (!api() || !$("#cfPass").value) return;
    try { const s = await srv("/admin/state"); $("#cfState").textContent = s.keyId ? `Saved: ${s.keyId} ${/_live_/.test(s.keyId) ? "(LIVE, asli paisa)" : "(TEST, nakli paisa)"}${s.hasSecret ? ", secret saved" : ""}${s.hasWebhook ? ", webhook secret saved" : " | DHYAN DO: webhook secret save nahi hai, kabhi kabhi paid order 'Payment pending' dikh sakta hai. Neeche 'Razorpay se check karo' dabao ya webhook jodo."}` : "Abhi koi key saved nahi hai."; }
    catch (e) { $("#cfState").textContent = e.message; }
  }
  async function load() {
    try {
      const { data } = await readSettings();
      $("#cfCod").value = data.codFee > 0 ? data.codFee : ""; $("#cfFree").value = data.freeAbove >= 0 ? data.freeAbove : 699; $("#cfAdv").value = data.codAdvance > 0 ? data.codAdvance : "";
      $("#cfApi").value = data.api || ""; $("#cfPass").value = store.get("rudra-admin-pw") || "";
      showState();
    } catch (e) { msg("Settings nahi khuli. Internet check karo.", true); }
  }
  $("#cfSaveDel").insertAdjacentHTML("beforebegin", '<div class="field"><label for="cfAdv">COD advance (₹) har COD order par, 0 = advance nahi</label><input id="cfAdv" type="number" inputmode="numeric" min="0" placeholder="20"></div><p class="hint">Ye advance kapde ke daam me nahi katta, alag hota hai. Customer Razorpay se pehle deta hai, tabhi COD order confirm hota hai. Kapde ke paise delivery par.</p>');
  $("#cfg").addEventListener("toggle", () => { if ($("#cfg").open && S.token) load(); });
  $("#cfSaveDel").addEventListener("click", async () => {
    msg("Save ho raha hai...");
    try {
      const adv = Math.max(0, Math.round(+$("#cfAdv").value || 0));
      if (adv > 5000) return msg("Advance 5000 se zyada nahi ho sakta.", true);
      const s = await saveSettings({ codFee: Math.max(0, Math.round(+$("#cfCod").value || 0)), freeAbove: Math.max(0, Math.round(+$("#cfFree").value || 0)), codAdvance: adv });
      msg(adv > 0 && !s.api ? "Save ho gaya, par advance tabhi chalega jab neeche Razorpay save ho." : "Save ho gaya. Store me 1-2 minute me dikhega.");
    } catch (e) { msg("Save nahi hua. Dobara try karo.", true); }
  });
  $("#cfSaveKeys").addEventListener("click", async () => {
    if (!/^https:\/\/[^\s]+$/.test(api())) return msg("Payment server ka link https:// se shuru hona chahiye.", true);
    if (!$("#cfPass").value) return msg("Admin password likho.", true);
    msg("Save ho raha hai...");
    try {
      const body = { keyId: $("#cfKey").value.trim(), keySecret: $("#cfSecret").value.trim(), webhookSecret: $("#cfWh").value.trim() };
      Object.keys(body).forEach(k => { if (!body[k]) delete body[k]; });
      await srv("/admin/keys", "POST", body);
      await saveSettings({ api: api() });
      store.set("rudra-admin-pw", $("#cfPass").value);
      $("#cfSecret").value = ""; $("#cfWh").value = "";
      msg("Razorpay save ho gaya. Ab store par Online payment chalu hai.");
      showState();
    } catch (e) { msg(e.message || "Save nahi hua.", true); }
  });
})();
