/* Rudra Fashion: separate size guides for Men and Women (tops and bottoms). Replaces the generic table on the product page. */
(function () {
  const pp = document.querySelector(".pp"); if (!pp) return;
  const prods = () => (typeof products !== "undefined" ? products : []);
  const tbl = (head, rows) => "<table><tr>" + head.map(h => "<th>" + h + "</th>").join("") + "</tr>" + rows.map(r => "<tr>" + r.map(c => "<td>" + c + "</td>").join("") + "</tr>").join("") + "</table>";
  const SZ = ["S", "M", "L", "XL", "XXL"], PW = ["28", "30", "32", "34", "36"];
  const zip = (a, b) => a.map((x, i) => [x].concat(b[i]));
  const CHART = {
    menTop: ["Men's", tbl(["Size", "Chest", "Waist", "Length"], zip(SZ, [["36–38", "30–32", "27"], ["38–40", "32–34", "28"], ["40–42", "34–36", "29"], ["42–44", "36–38", "30"], ["44–46", "38–40", "31"]]))],
    womenTop: ["Women's", tbl(["Size", "Bust", "Waist", "Hip"], zip(SZ, [["32–34", "26–28", "35–37"], ["34–36", "28–30", "37–39"], ["36–38", "30–32", "39–41"], ["38–40", "32–34", "41–43"], ["40–42", "34–36", "43–45"]]))],
    menBot: ["Men's", tbl(["Pant size (waist, in)", "Your hip (in)"], zip(PW, [["35–36"], ["37–38"], ["39–40"], ["41–42"], ["43–44"]]))],
    womenBot: ["Women's", tbl(["Pant size (waist, in)", "Your hip (in)"], zip(PW, [["36–37"], ["38–39"], ["40–41"], ["42–43"], ["44–45"]]))]
  };
  const HOW = {
    top: "<p><b>How to measure:</b> Chest or bust: around the fullest part, under your arms. Waist: around the narrowest part. Hip: around the fullest part. Length is the garment length from shoulder, in inches.</p>",
    bot: "<p><b>How to measure:</b> Waist: around your waist where you wear your pants. Hip: around the fullest part. All values are your body measurements in inches.</p>"
  };
  const X = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function own(p) {
    const c = p.chart; if (!c || !Array.isArray(c.head) || !Array.isArray(c.rows) || c.rows.length < 1) return "";
    return "<p><b>Measurements of this product (inches)</b></p>" + tbl(c.head.slice(0, 8).map(X), c.rows.slice(0, 12).map(r => (Array.isArray(r) ? r : []).slice(0, 8).map(X))) + "<p>Garment measurements can differ by 1 inch. Compare them with a piece you already own, then choose.</p><p><b>General size guide</b></p>";
  }
  function build(p) {
    const women = p.category === "Women", bot = (p.sizes || []).some(s => /^\d+$/.test(s));
    const c = CHART[(women ? "women" : "men") + (bot ? "Bot" : "Top")];
    const loose = /oversiz|baggy|relaxed|wide-leg|drop-shoulder/i.test((p.name || "") + " " + (p.desc || ""));
    const longTop = !bot && women && /kurti|dress|co-ord|kurta/i.test((p.sub || "") + " " + (p.name || ""));
    return "<summary>" + c[0] + " size guide</summary>" + own(p) + c[1] + (bot ? HOW.bot : HOW.top)
      + "<p>These are body measurements in inches. Between two sizes? Pick the larger one." + (loose ? " This style is made to fit loose, so you can pick your usual size, or one size down for a closer fit." : "") + (longTop ? " Length changes with the design, so please read the product details." : "") + " Still not sure? Message us on WhatsApp before you order and we will help you choose.</p>"
      + "<p>Size exchange or return is not available for a size chosen by you, so please check this guide before you order.</p>";
  }
  function apply() {
    const g = pp.querySelector(".pp-guide"), nm = pp.querySelector(".pp-name");
    if (!g || !nm || g.dataset.sc) return;
    const p = prods().find(x => x.name === nm.textContent); if (!p) return;
    g.dataset.sc = "1";
    try { g.innerHTML = build(p); } catch (e) {}
  }
  new MutationObserver(apply).observe(pp, { childList: true, subtree: true });
})();
