// Admin: colour option. Same kapde ke alag colour = alag product, par ek hi group. Loaded after admin4.js.
(function () {
  const R = window.RF; if (!R) return;
  const { S, $ } = R;
  const host = $("#pfSizes"); if (!host) return;
  const box = document.createElement("div"); box.className = "field"; box.id = "colBox";
  ($("#chBox") || $("#spBox") || host).insertAdjacentElement("afterend", box);
  box.innerHTML = '<details><summary style="cursor:pointer;font-weight:700">Colour option (zaroori nahi)</summary><p class="hint" style="margin:8px 0">Ek hi kapde ke alag colour ho to har colour ko <b>alag kapda</b> banake add karo (alag photo, alag size, alag sold out). Phir sab me <b>same group</b> likho. Dukaan par wo ek hi card me colour ke gol dibbon ke saath dikhenge.</p><label for="pfColor">Is kapde ka colour</label><input id="pfColor" type="text" maxlength="20" autocomplete="off" placeholder="Jaise: Black"><label for="pfGrp" style="margin-top:10px;display:block">Group (same kapde ke saare colour me ek jaisa)</label><input id="pfGrp" type="text" maxlength="30" autocomplete="off" list="pfGrpList" placeholder="Jaise: calligraphy-tee"><datalist id="pfGrpList"></datalist><p class="hint" id="colHint" style="margin:6px 0 0"></p></details>';
  const col = $("#pfColor"), grp = $("#pfGrp"), list = $("#pfGrpList"), hint = $("#colHint");
  const cleanG = v => String(v || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 30);
  const cleanC = v => String(v || "").trim().replace(/[<>"&]/g, "").slice(0, 20);
  const note = () => { const c = cleanC(col.value), g = cleanG(grp.value); hint.textContent = !c && !g ? "" : c && g ? "Save hoga: colour " + c + ", group " + g + "." : "Colour aur group dono bharo, warna ye save nahi hoga."; };
  let last = null;
  const sync = () => {
    if (!S.cur || S.cur === last) return; last = S.cur;
    col.value = S.cur.color || ""; grp.value = S.cur.grp || "";
    const gs = [...new Set((S.products || []).map(p => p.grp).filter(Boolean))];
    list.innerHTML = gs.map(g => "<option value=\"" + g + "\">").join("");
    box.querySelector("details").open = !!(col.value || grp.value); note();
  };
  new MutationObserver(sync).observe(host, { childList: true });
  col.addEventListener("input", note); grp.addEventListener("input", note);
  col.addEventListener("change", () => {
    const c = cleanC(col.value), n = $("#pfName"); if (!c || !n) return;
    if (!n.value.toLowerCase().includes(c.toLowerCase())) n.value = (n.value.trim() + " (" + c + ")").trim();
  });
  grp.addEventListener("change", () => { grp.value = cleanG(grp.value); note(); });
  window.colOut = () => { const c = cleanC(col.value), g = cleanG(grp.value); return c && g ? { color: c, grp: g } : {}; };
})();
