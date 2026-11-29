// Admin: "Kapde ka type" (T-shirt, Shirt, Jeans...). Loaded after admin2.js.
(function () {
  const R = window.RF; if (!R) return;
  const { S, $, esc } = R;
  const host = $("#pfSizes"), LIST = ["T-shirt", "Shirt", "Jeans", "Track pants", "Co-ord set", "Kurti", "Crop top", "Tank top", "Other"];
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
})();
