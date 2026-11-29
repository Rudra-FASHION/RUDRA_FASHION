/* Rudra Fashion - home slider hero. Uses your own products (photo, title, text). If anything fails, the normal hero stays. */
(function () {
  "use strict";
  var hero = document.querySelector(".hero");
  if (!hero || typeof products === "undefined") return;
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function clean(s) {
    return String(s || "").replace(/[←-⯿\u{1F000}-\u{1FFFF}️‍]/gu, " ").replace(/\s+/g, " ").trim();
  }
  function bigTitle(n) {
    n = n.toLowerCase();
    if (/co-?ord|combo|\bset\b/.test(n)) return "CO-ORD SET";
    if (/tank|crop/.test(n)) return "TANK TOP";
    if (/track|lower|pant|jogger/.test(n)) return "TRACK PANTS";
    if (/\bt[- ]?shirt\b|\btee\b/.test(n)) return "T-SHIRT";
    if (/shirt/.test(n)) return "SHIRT";
    if (/kurti|kurta/.test(n)) return "KURTI";
    return clean(n).split(" ").slice(0, 2).join(" ").toUpperCase();
  }
  function subTitle(n) {
    n = clean(n).replace(/\s*[—–-]\s*rudra fashion.*$/i, "").replace(/^(perfect combo|trending now|chic monochrome combo)\s*:\s*/i, "");
    return n.length > 62 ? n.slice(0, 60).replace(/\s+\S*$/, "") + "…" : n;
  }
  function blurb(d) {
    var lines = String(d || "").split(/\n+/).map(clean).filter(function (x) { return x.length > 25; });
    var t = lines[0] || "";
    return t.length > 130 ? t.slice(0, 128).replace(/\s+\S*$/, "") + "…" : t;
  }
  var tries = 0, iv = setInterval(function () {
    tries++;
    if (typeof products !== "undefined" && products.length) { clearInterval(iv); build(); }
    else if (tries > 40) clearInterval(iv);
  }, 300);

  function build() {
    var list = products.filter(function (p) { return !p.soldOut && imgs(p).length; }).slice(0, 8);
    if (list.length < 2) return;
    var S = list.map(function (p) {
      var im = imgs(p);
      return { id: p.id, img: im[1] || im[0], cat: p.category, price: p.price, big: bigTitle(p.name), sub: subTitle(p.name), txt: blurb(p.desc) };
    });

    var css = document.createElement("style");
    css.textContent =
      "main{overflow-x:clip}" +
      ".hs{position:relative;min-height:600px;height:calc(100svh - 120px);max-height:820px;background:#0f0d0b;color:#f3ece1;overflow:hidden;isolation:isolate}" +
      ".hs-ph{position:absolute;inset:0;z-index:0}" +
      ".hs-ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 18%;opacity:0;transform:scale(1.07);transition:opacity .9s ease,transform 6s ease-out}" +
      ".hs-ph img.on{opacity:1;transform:scale(1)}" +
      ".hs:after{content:'';position:absolute;inset:0;z-index:1;background:linear-gradient(180deg,rgba(15,13,11,.45) 0,rgba(15,13,11,0) 28%,rgba(15,13,11,.55) 52%,rgba(15,13,11,.96) 86%)}" +
      ".hs-in{position:absolute;left:0;right:0;bottom:0;z-index:2;padding:0 76px 26px 20px;max-width:1180px;margin:0 auto}" +
      ".hs-k{font-size:12px;font-weight:800;letter-spacing:.22em;color:#e6c488;text-transform:uppercase}" +
      ".hs-big{font-family:var(--display,'Cormorant Garamond',serif);font-weight:700;text-transform:uppercase;line-height:.88;letter-spacing:-.01em;font-size:clamp(58px,19vw,150px);margin:6px 0 0;overflow:hidden}" +
      ".hs-big span{display:block}" +
      ".hs-sub{margin:12px 0 0;font-size:15px;font-weight:700;max-width:34ch}" +
      ".hs-tx{margin:8px 0 0;font-size:13.5px;line-height:1.55;color:#d9d0c1;max-width:40ch}" +
      ".hs-row{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:18px}" +
      ".hs-btn{min-height:46px;padding:0 22px;border-radius:999px;border:1px solid #c9a25f;background:#c9a25f;color:#1a1308;font:700 14px var(--body,sans-serif);cursor:pointer;display:inline-flex;align-items:center;text-decoration:none}" +
      ".hs-btn.g{background:rgba(15,13,11,.4);color:#f3ece1;border-color:rgba(243,236,225,.5)}" +
      ".hs-pr{font-weight:800;font-size:16px;margin-left:4px}" +
      ".hs-th{position:absolute;right:16px;top:16px;z-index:3;display:flex;flex-direction:column;gap:8px}" +
      ".hs-th button{width:44px;height:54px;padding:0;border:1px solid rgba(243,236,225,.35);border-radius:8px;overflow:hidden;background:#222;cursor:pointer;opacity:.75}" +
      ".hs-th button.on{opacity:1;border-color:#e6c488;border-width:2px}" +
      ".hs-th img{width:100%;height:100%;object-fit:cover;filter:grayscale(1);display:block}" +
      ".hs-th button.on img{filter:none}" +
      ".hs-no{position:absolute;left:20px;top:18px;z-index:3;font-size:12px;letter-spacing:.2em;font-weight:700;color:#f3ece1}" +
      ".hs .a{animation:hsUp .8s cubic-bezier(.2,.7,.2,1) both}.hs .a2{animation-delay:.12s}.hs .a3{animation-delay:.22s}" +
      "@keyframes hsUp{from{opacity:0;transform:translateY(60%)}to{opacity:1;transform:none}}" +
      "@media(prefers-reduced-motion:reduce){.hs .a{animation:none}.hs-ph img{transition:none}}" +
      "@media(min-width:820px){.hs-in{padding:0 120px 52px 40px}.hs-th{right:40px;top:40px;flex-direction:column}.hs-th button{width:64px;height:80px}.hs-no{left:40px;top:40px}.hs-ph img{object-position:center 22%}}";
    document.head.appendChild(css);

    var box = document.createElement("section");
    box.className = "hs"; box.setAttribute("aria-roledescription", "carousel"); box.setAttribute("aria-label", "Featured outfits");
    var ph = document.createElement("div"); ph.className = "hs-ph"; ph.setAttribute("aria-hidden", "true");
    var th = document.createElement("div"); th.className = "hs-th";
    var no = document.createElement("div"); no.className = "hs-no";
    var inn = document.createElement("div"); inn.className = "hs-in"; inn.setAttribute("aria-live", "polite");
    S.forEach(function (s, i) {
      var im = new Image(); im.src = s.img; im.alt = ""; im.decoding = "async"; if (i > 1) im.loading = "lazy"; ph.appendChild(im); s.el = im;
      var b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", "Show outfit " + (i + 1));
      var t = new Image(); t.src = s.img; t.alt = ""; b.appendChild(t); b.onclick = function () { go(i, true); }; th.appendChild(b); s.btn = b;
    });
    box.appendChild(ph); box.appendChild(no); box.appendChild(th); box.appendChild(inn);
    hero.parentNode.insertBefore(box, hero);
    hero.style.display = "none";
    var archesWrap = document.createElement("div"); archesWrap.className = "wrap"; archesWrap.style.paddingTop = "28px";
    var arches = document.getElementById("arches");
    if (arches) { archesWrap.appendChild(arches); box.parentNode.insertBefore(archesWrap, hero); }

    var cur = -1, timer = null, wa = document.getElementById("heroWa");
    function inr2(n) { return "₹" + Number(n).toLocaleString("en-IN"); }
    function go(i, user) {
      i = (i + S.length) % S.length; if (i === cur) return; cur = i;
      S.forEach(function (s, k) { s.el.classList.toggle("on", k === i); s.btn.classList.toggle("on", k === i); });
      var s = S[i];
      no.textContent = String(i + 1).padStart(2, "0") + " / " + String(S.length).padStart(2, "0");
      inn.textContent = "";
      function el(tag, cls, text) { var e = document.createElement(tag); e.className = cls; if (text != null) e.textContent = text; inn.appendChild(e); return e; }
      el("div", "hs-k a", (s.cat === "Women" ? "Women" : "Men") + " · New season");
      var bg = el("div", "hs-big a a2"); var sp = document.createElement("span"); sp.textContent = s.big; bg.appendChild(sp);
      el("p", "hs-sub a a3", s.sub);
      if (s.txt) el("p", "hs-tx a a3", s.txt);
      var row = el("div", "hs-row a a3");
      var shop = document.createElement("button"); shop.type = "button"; shop.className = "hs-btn"; shop.textContent = "Shop this";
      shop.onclick = function () { openP(s.id); }; row.appendChild(shop);
      var all = document.createElement("a"); all.className = "hs-btn g"; all.href = "#shop"; all.textContent = "See all";
      all.onclick = function (e) { e.preventDefault(); var t = document.getElementById("shop"); if (t) t.scrollIntoView({ behavior: calm ? "auto" : "smooth" }); }; row.appendChild(all);
      var pr = document.createElement("span"); pr.className = "hs-pr"; pr.textContent = inr2(s.price); row.appendChild(pr);
      if (user) restart();
    }
    function openP(id) {
      var a = document.querySelector('[data-add="' + id + '"]'), c = a && a.closest(".card"), n = c && c.querySelector(".name");
      if (n) n.click(); else { var t = document.getElementById("shop"); if (t) t.scrollIntoView(); }
    }
    function restart() { clearInterval(timer); if (!calm) timer = setInterval(function () { go(cur + 1); }, 5500); }
    go(0); restart();

    var x0 = null;
    box.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; clearInterval(timer); }, { passive: true });
    box.addEventListener("touchend", function (e) {
      if (x0 != null) { var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 45) go(cur + (dx < 0 ? 1 : -1)); x0 = null; }
      restart();
    }, { passive: true });
    box.addEventListener("mouseenter", function () { clearInterval(timer); });
    box.addEventListener("mouseleave", restart);
    document.addEventListener("visibilitychange", function () { if (document.hidden) clearInterval(timer); else restart(); });
  }
})();
      
