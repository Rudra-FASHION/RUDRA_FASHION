// Admin: "Kapde ka type" (T-shirt, Shirt, Jeans...). Loaded after admin2.js.
(function () {
  const R = window.RF; if (!R) return;
  const { S, $, esc } = R;
  const host = $("#pfSizes"), LIST = ["Hoodie", "Sweatshirt", "Jacket", "T-shirt", "Shirt", "Jeans", "Track pants", "Co-ord set", "Kurti", "Crop top", "Tank top", "Other"];
  if (!host) return;
  const box = document.createElement("div"); box.className = "field";
  box.innerHTML = `<label for="pfSub">Kapde ka type (home par chhote box me dikhega)</label><select id="pfSub"><option value="">Auto (naam se pehchano)</option>${LIST.map(s => `<option>${esc(s)}</option>`).join("")}</select>`;
  host.parentNode.insertAdjacentElement("beforebegin", box);
  const sel = $("#pfSub");
  let last = null;
  const sync = () => { if (S.cur && S.cur !== last) { last = S.cur; sel.value = LIST.includes(S.cur.sub) ? S.cur.sub : ""; } };
  new MutationObserver(sync).observe(host, { childList: true });
  sel.addEventListener("change", () => { if (S.cur) S.cur.sub = sel.value || undefined; });
  window.subOut = () => (S.cur && LIST.includes(S.cur.sub) ? S.cur.sub : undefined);
  // Size ke hisab se alag price (zaroori nahi)
  const sbox = document.createElement("div"); sbox.className = "field"; sbox.id = "spBox";
  host.parentNode.insertAdjacentElement("afterend", sbox);
  const base = () => Math.round(Number($("#pfPrice").value)) || 0;
  let busy = false;
  function drawSP() {
    if (busy || !S.cur) return; busy = true;
    const sz = S.cur.sizes || [], sp = S.cur.sizePrice || {};
    const open = (sbox.querySelector("details") && sbox.querySelector("details").open) || sz.some(k => Number(sp[k]) > 0 && Number(sp[k]) !== base());
    sbox.innerHTML = sz.length ? `<details${open ? " open" : ""}><summary style="cursor:pointer;font-weight:700">Size ke hisab se alag price (zaroori nahi)</summary><p class="hint" style="margin:8px 0">Bade size ka price zyada ho to yahan likho. Khali chhodoge to upar wala price lagega.</p><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px">${sz.map(s => `<label style="display:grid;gap:4px;font-size:13px"><span>${esc(s)}</span><input data-sp="${esc(s)}" type="number" inputmode="numeric" min="1" placeholder="${base() || ""}" value="${Number(sp[s]) > 0 ? esc(String(sp[s])) : ""}"></label>`).join("")}</div></details>` : "";
    busy = false;
  }
  new MutationObserver(() => setTimeout(drawSP, 0)).observe(host, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-pressed", "class"] });
  sbox.addEventListener("input", e => {
    const s = e.target.dataset && e.target.dataset.sp; if (!s || !S.cur) return;
    S.cur.sizePrice = { ...(S.cur.sizePrice || {}) };
    const v = Math.round(Number(e.target.value));
    if (v > 0) S.cur.sizePrice[s] = v; else delete S.cur.sizePrice[s];
  });
  $("#pfPrice").addEventListener("input", () => sbox.querySelectorAll("[data-sp]").forEach(i => i.placeholder = base() || ""));
  window.spOut = () => {
    const b = base(), sp = (S.cur && S.cur.sizePrice) || {}, out = {};
    ((S.cur && S.cur.sizes) || []).forEach(s => { const v = Math.round(Number(sp[s])); if (v > 0 && v !== b) out[s] = v; });
    return Object.keys(out).length ? out : undefined;
  };
})();
