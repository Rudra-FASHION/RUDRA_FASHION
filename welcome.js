/* Rudra Fashion: welcome screen, shown only inside the installed app. The name stays on this phone. */
(function () {
  const app = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone || /[?&]src=app(&|$)/.test(location.search);
  if (!app) return;
  const KN = "rf_name", KS = "rf_skip";
  const get = k => { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } };
  const put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const clean = v => String(v || "").replace(/[<>&"'`]/g, "").replace(/\s+/g, " ").trim().slice(0, 20).replace(/(^|\s)\S/g, c => c.toUpperCase());
  const name = clean(get(KN));
  if (!name && get(KS)) return;
  const css = document.createElement("style");
  css.textContent = ".wl{position:fixed;inset:0;z-index:300;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:max(24px,env(safe-area-inset-top,0px)) max(24px,env(safe-area-inset-right,0px)) max(24px,env(safe-area-inset-bottom,0px)) max(24px,env(safe-area-inset-left,0px));background:#100e0c;color:#f3ece1;text-align:center;transition:opacity .45s ease}.wl.out{opacity:0}.wl img{width:104px;height:104px;border-radius:24px;box-shadow:0 12px 36px rgba(0,0,0,.5);margin-bottom:14px}.wl h1{margin:0;font:700 34px/1.15 var(--display,Georgia,serif);letter-spacing:.02em}.wl p{margin:0;font:500 15px/1.5 var(--body,system-ui,sans-serif);color:#cdbfa8}.wl form{display:grid;gap:12px;width:min(320px,100%);margin-top:18px}.wl label{font:600 13px var(--body,system-ui,sans-serif);color:#cdbfa8;text-align:left}.wl input{width:100%;min-height:50px;padding:0 16px;border:1px solid #4a4034;border-radius:12px;background:#1a1714;color:#f3ece1;font:500 17px var(--body,system-ui,sans-serif)}.wl input:focus{outline:2px solid #c9a25f;outline-offset:1px}.wl .go{min-height:50px;border:0;border-radius:12px;background:#c9a25f;color:#1a1308;font:700 16px var(--body,system-ui,sans-serif);cursor:pointer}.wl .sk{min-height:44px;border:0;background:transparent;color:#a89a84;font:600 14px var(--body,system-ui,sans-serif);cursor:pointer}.wl small{color:#8d8170;font:400 12px var(--body,system-ui,sans-serif)}@media (prefers-reduced-motion:reduce){.wl{transition:none}}";
  document.head.appendChild(css);
  const box = document.createElement("div");
  box.className = "wl"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "Welcome to Rudra Fashion");
  const prev = document.documentElement.style.overflow;
  document.documentElement.style.overflow = "hidden";
  let timer = 0, closed = false;
  const logo = () => { const i = document.createElement("img"); i.src = "icons/icon-v3-192.png"; i.alt = ""; i.width = 104; i.height = 104; return i; };
  const el = (tag, txt, cls) => { const e = document.createElement(tag); if (txt) e.textContent = txt; if (cls) e.className = cls; return e; };
  function close() {
    if (closed) return; closed = true; clearTimeout(timer);
    box.classList.add("out"); document.documentElement.style.overflow = prev;
    setTimeout(() => box.remove(), 480);
  }
  function greet(n) {
    box.textContent = "";
    box.appendChild(logo());
    box.appendChild(el("h1", n ? "Welcome, " + n : "Welcome"));
    box.appendChild(el("p", "Welcome to Rudra Fashion"));
    box.addEventListener("click", close);
    timer = setTimeout(close, 1900);
  }
  function ask() {
    box.textContent = "";
    box.appendChild(logo());
    box.appendChild(el("h1", "Welcome"));
    box.appendChild(el("p", "Welcome to Rudra Fashion"));
    const f = document.createElement("form"); f.noValidate = true;
    const l = el("label", "Your name"); l.htmlFor = "wlName";
    const i = document.createElement("input"); i.id = "wlName"; i.type = "text"; i.maxLength = 20; i.autocomplete = "given-name"; i.placeholder = "For example: Rahul";
    const go = el("button", "Start shopping", "go"); go.type = "submit";
    const sk = el("button", "Skip for now", "sk"); sk.type = "button";
    f.append(l, i, go, sk, el("small", "Your name stays on this phone only."));
    f.addEventListener("submit", e => { e.preventDefault(); const n = clean(i.value); if (!n) { i.focus(); return; } put(KN, n); greet(n); });
    sk.addEventListener("click", () => { put(KS, "1"); close(); });
    box.appendChild(f);
    setTimeout(() => { try { i.focus(); } catch (e) {} }, 60);
  }
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !closed) { if (!name) put(KS, "1"); close(); } });
  document.body.appendChild(box);
  if (name) greet(name); else ask();
})();
