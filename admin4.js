// Admin: apna size chart har kapde ke liye (zaroori nahi). Loaded after admin3.js.
(function () {
  const R = window.RF; if (!R) return;
  const { S, $, esc } = R;
  const host = $("#pfSizes"); if (!host) return;
  const box = document.createElement("div"); box.className = "field"; box.id = "chBox";
  const after = $("#spBox") || host;
  after.insertAdjacentElement("afterend", box);
  box.innerHTML = '<details><summary style="cursor:pointer;font-weight:700">Is kapde ka apna size chart (zaroori nahi)</summary><p class="hint" style="margin:8px 0">Meesho ke size chart se naap yahan likho, inch me. Pehli line me column ke naam, phir har size ki ek line. Har cheez ko comma se alag karo. Khali chhodoge to normal size guide dikhega.</p><textarea id="chText" rows="7" maxlength="900" spellcheck="false" placeholder="Size, Chest, Length\nM, 42, 28\nL, 44, 29\nXL, 46, 30"></textarea><p class="hint" id="chHint" style="margin:6px 0 0"></p></details>';
  const ta = $("#chText"), hint = $("#chHint");
  const parse = t => {
    const L = String(t || "").split(/\n/).map(l => l.split(/[,|\t]/).map(c => c.trim().slice(0, 20))).filter(r => r.some(Boolean));
    if (L.length < 2) return null;
    const n = Math.min(8, L[0].length); if (n < 2) return null;
    return { head: L[0].slice(0, n), rows: L.slice(1, 13).map(r => Array.from({ length: n }, (_, i) => r[i] || "")) };
  };
  const toText = c => c && Array.isArray(c.head) && Array.isArray(c.rows) ? [c.head].concat(c.rows).map(r => r.join(", ")).join("\n") : "";
  const note = () => { const c = parse(ta.value); hint.textContent = !ta.value.trim() ? "" : c ? "Save hoga: " + c.rows.length + " size, " + c.head.length + " column." : "Kam se kam 2 line aur 2 column chahiye (pehli line column ke naam)."; };
  let last = null;
  const sync = () => {
    if (!S.cur || S.cur === last) return; last = S.cur;
    ta.value = toText(S.cur.chart); note();
    const d = box.querySelector("details"); d.open = !!ta.value;
  };
  new MutationObserver(sync).observe(host, { childList: true });
  ta.addEventListener("input", () => { if (S.cur) S.cur.chart = parse(ta.value) || undefined; note(); });
  window.chOut = () => (S.cur ? (parse(ta.value) || undefined) : undefined);
})();
