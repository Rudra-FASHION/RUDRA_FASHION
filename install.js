/* Roydax Collection: "Install app" (home screen icon). Shows only when the browser allows it. */
(function () {
   if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
  if ((window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone) return;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent), K = "rf_ia";
  const inapp = /instagram|fban|fbav|fb_iab|snapchat|line\//i.test(navigator.userAgent); // Instagram / Facebook in-app browser cannot install apps
  let dp = null, pill = null, link = null, tip = null;
  const get = () => { try { return +localStorage.getItem(K) || 0; } catch (e) { return 0; } };
  const put = () => { try { localStorage.setItem(K, String(Date.now())); } catch (e) {} };
  const css = document.createElement("style");
  css.textContent = ".ia-pill{position:fixed;left:max(12px,env(safe-area-inset-left,0px));bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:89;display:flex;align-items:center;background:var(--brass);color:var(--brass-ink);border-radius:999px;box-shadow:0 6px 20px rgba(0,0,0,.35);font:700 13px var(--body)}.ia-pill button{min-height:44px;border:0;background:transparent;color:inherit;font:inherit;cursor:pointer;padding:0 6px 0 16px}.ia-pill .ia-x{padding:0 14px 0 6px;font-size:20px;opacity:.7}.ia-tip{position:fixed;left:max(12px,env(safe-area-inset-left,0px));right:max(12px,env(safe-area-inset-right,0px));bottom:calc(72px + env(safe-area-inset-bottom,0px));z-index:131;max-width:360px;padding:14px 16px;border:1px solid var(--line);border-radius:12px;background:var(--bg);color:var(--fg);font:500 13.5px/1.5 var(--body);box-shadow:0 10px 30px rgba(0,0,0,.4)}";
  document.head.appendChild(css);
  function closeTip() { if (tip) { tip.remove(); tip = null; } }
  function hideAll() { if (pill) { pill.remove(); pill = null; } if (link) { link.remove(); link = null; } closeTip(); }
  function go(e) {
    if (e) e.preventDefault();
    if (inapp) {
      if (tip) return closeTip();
      const show = ok => {
        const br = ios ? "Safari" : "Chrome";
        tip = document.createElement("div"); tip.className = "ia-tip"; tip.setAttribute("role", "status");
        tip.textContent = ok ? "Link copied! Now open " + br + ", paste it in the address bar, then tap Install app." : "To install the app: tap the 3 dots, choose Copy link, open " + br + ", paste it in the address bar, then tap Install app.";
        tip.addEventListener("click", closeTip); document.body.appendChild(tip); setTimeout(closeTip, 14000);
      };
      const url = location.origin + "/";
      try { navigator.clipboard.writeText(url).then(() => show(true), () => show(false)); } catch (e) { show(false); }
      return;
    }
    if (dp) { const d = dp; dp = null; d.prompt(); d.userChoice.then(r => { if (r && r.outcome === "accepted") hideAll(); else put(); }).catch(() => {}); return; }
    if (ios) {
      if (tip) return closeTip();
      tip = document.createElement("div"); tip.className = "ia-tip"; tip.setAttribute("role", "status");
      tip.textContent = "To add Roydax Collection to your home screen: tap the Share button in Safari, then tap Add to Home Screen.";
      tip.addEventListener("click", closeTip); document.body.appendChild(tip); setTimeout(closeTip, 9000);
    }
  }
  function addLink() {
    if (link) return;
    const nav = document.querySelector('footer nav[aria-label="Policies"]'); if (!nav) return;
    link = document.createElement("a"); link.href = "#"; link.textContent = "Install app"; link.addEventListener("click", go); nav.appendChild(link);
  }
  function addPill() {
    if (pill || Date.now() - get() < 2592e5) return;
    pill = document.createElement("div"); pill.className = "ia-pill";
    const b = document.createElement("button"); b.type = "button"; b.textContent = "Install app"; b.addEventListener("click", go);
    const x = document.createElement("button"); x.type = "button"; x.className = "ia-x"; x.setAttribute("aria-label", "Close"); x.textContent = "×";
    x.addEventListener("click", () => { put(); if (pill) { pill.remove(); pill = null; } });
    pill.appendChild(b); pill.appendChild(x); document.body.appendChild(pill);
  }
  let ready = false;
  const arm = () => { setTimeout(() => { ready = true; check(); }, 2500); };
  const check = () => { if (ready && !pill) addPill(); };
  window.addEventListener("scroll", check, { passive: true });
  window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); dp = e; addLink(); arm(); });
  window.addEventListener("appinstalled", () => { dp = null; hideAll(); put(); });
  if (ios || inapp) { addLink(); arm(); }
})();
