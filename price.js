/* Size ke hisab se price. p.sizePrice = {"XL":449}; jis size ka price nahi, wahan normal price. */
function pz(p, s) { var x = p && p.sizePrice && s ? Number(p.sizePrice[s]) : 0; return x > 0 ? x : Number(p.price); }
function pmin(p) { var m = Number(p.price); (p.sizes || []).forEach(function (s) { var x = pz(p, s); if (x < m) m = x; }); return m; }
function pvar(p) { return (p.sizes || []).some(function (s) { return pz(p, s) !== Number(p.price); }); }
function pcard(p) { return (pvar(p) ? "From " : "") + inr(pmin(p)); }
