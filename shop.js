/* Rudra Fashion - kapde ke type ke chhote box (T-shirt, Shirt, Jeans...). Product mein "sub" likha ho to wahi, nahi to naam se pehchan leta hai. */
(function () {
  "use strict";
  if (typeof renderProducts !== "function" || typeof products === "undefined") return;
  var LIST = ["Hoodie", "Sweatshirt", "Jacket", "T-shirt", "Shirt", "Jeans", "Track pants", "Co-ord set", "Kurti", "Crop top", "Tank top", "Other"];
  window.RF_SUBS = LIST;
  function subOf(p) {
    if (p.sub && LIST.indexOf(p.sub) > -1) return p.sub;
    var n = String(p.name || "").toLowerCase();
    if (/hood/.test(n)) return "Hoodie";
    if (/sweatshirt|sweater|pullover/.test(n)) return "Sweatshirt";
    if (/jacket|bomber|puffer/.test(n)) return "Jacket";
    if (/co-?ord|combo|\bset\b/.test(n)) return "Co-ord set";
    if (/crop/.test(n)) return "Crop top";
    if (/tank/.test(n)) return "Tank top";
    if (/jeans|denim/.test(n)) return "Jeans";
    if (/kurti|kurta/.test(n)) return "Kurti";
    if (/\bt[- ]?shirt\b|\btee\b/.test(n)) return "T-shirt";
    if (/shirt/.test(n)) return "Shirt";
    if (/lower|track|jogger|pant|palazzo/.test(n)) return "Track pants";
    return "Other";
  }
  var css = document.createElement("style");
  css.textContent = ".subs{display:flex;gap:8px;overflow-x:auto;padding:0 0 6px;margin:-2px 0 14px;scrollbar-width:none}.subs[hidden]{display:none}.subs::-webkit-scrollbar{display:none}.subs .chip{flex:0 0 auto;min-height:38px;padding:0 14px;font-size:13px}";
  document.head.appendChild(css);
  var chips = document.getElementById("chips"); if (!chips) return;
  var bar = document.createElement("div");
  bar.className = "subs"; bar.id = "subs"; bar.setAttribute("role", "group"); bar.setAttribute("aria-label", "Clothing type");
  chips.insertAdjacentElement("afterend", bar);
  var sel = "All", lastCat = null, orig = renderProducts;
  renderProducts = function () {
    if (state.cat !== lastCat) { lastCat = state.cat; sel = "All"; }
    var all = products, counts = {}, scope = all.filter(function (p) { return state.cat === "All" || p.category === state.cat; });
    scope.forEach(function (p) { var s = subOf(p); counts[s] = (counts[s] || 0) + 1; });
    var labels = LIST.filter(function (s) { return counts[s]; });
    if (sel !== "All" && !counts[sel]) sel = "All";
    bar.hidden = labels.length < 2;
    bar.innerHTML = ["All"].concat(labels).map(function (s) {
      return '<button class="chip" type="button" data-sub="' + s + '" aria-pressed="' + (sel === s) + '">' + (s === "All" ? "All types" : s) + "<small>" + (s === "All" ? scope.length : counts[s]) + "</small></button>";
    }).join("");
    if (sel === "All" || state.q.trim() !== "") return orig();
    products = all.filter(function (p) { return subOf(p) === sel; });
    try { orig(); } finally { products = all; }
  };
  bar.addEventListener("click", function (e) {
    var b = e.target.closest("[data-sub]"); if (!b) return;
    sel = b.dataset.sub; renderProducts();
  });
  renderProducts();
})();
