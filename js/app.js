/* =====================================================================
   Indinet Care – staff app (front-end demo only)
   No backend: login, OTP, payments and edits are simulated in the browser.
   Map (top to bottom):
     1. Demo settings (OTP, demo number) + icons
     2. Staff registry (Employee ID ⇄ phone binding, localStorage)
     3. Helpers (DOM, format, toast, loader, sheet, theme)
     4. Router (stack mirrored into browser history)
     5. SCREENS: login, signup, otp, dash, cases, newCase, customers,
        createCustomer, custDetail, renew, plans, topup, commission,
        report, profile
     6. Sheets: menu, notifications, case, invoice, payment, account actions
     7. Boot (splash → saved session or login)
   ===================================================================== */
(function () {
  "use strict";

  /* ---------- 1. Demo settings ---------- */
  const DEMO_OTP = "1111";            // every OTP in the demo
  const OTP_LEN = 4;
  const DEMO_MOBILE = "9000000000";   // pre-registered staff phone
  const DEMO_EMP = "IND1001";         // its Employee ID
  const RESEND_SECS = 30;

  const D = window.INDINET_DATA;
  const { PLANS, CUST_STATUS, CASE_STATUS, CASE_REASONS } = D;
  const OFFICE = D.office;

  // Inline stroke icons (24×24)
  const s = (d, extra = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
  const I = {
    back: s('<path d="M15 5l-7 7 7 7"/>'),
    chev: s('<path d="M9 5l7 7-7 7"/>'),
    search: s('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>'),
    bell: s('<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>'),
    logout: s('<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="M10 16l-4-4 4-4M6 12h10"/>'),
    wallet: s('<path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18v3"/><rect x="4" y="8" width="16" height="11" rx="2.5"/><circle cx="16" cy="13.5" r="1.2"/>'),
    rupee: s('<path d="M7 5h10M7 9h10M9 5c5 0 5 8 0 8H7l7 7"/>'),
    card: s('<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h4"/>'),
    chart: s('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
    ticket: s('<path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2.5a2.5 2.5 0 0 0 0 5V17a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2.5a2.5 2.5 0 0 0 0-5z"/><path d="M13 6v2M13 11v2M13 16v2"/>'),
    users: s('<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 19.5a6.5 6.5 0 0 1 13 0"/><path d="M16 5.2a3.5 3.5 0 0 1 0 6.6M18 14.5a6.5 6.5 0 0 1 3.5 5"/>'),
    user: s('<circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>'),
    userPlus: s('<circle cx="10" cy="8" r="4"/><path d="M2.5 20a7.5 7.5 0 0 1 13.5-4.5M19 14v6M16 17h6"/>'),
    menu: s('<path d="M4 7h16M4 12h16M4 17h16"/>'),
    home: s('<path d="M3.5 11L12 4l8.5 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/>'),
    plus: s('<path d="M12 5v14M5 12h14"/>'),
    filter: s('<path d="M4 5h16l-6 7.5V19l-4 1.5v-8z"/>'),
    phone: s('<path d="M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 4.5 5.5a2 2 0 0 1 2-2z"/>'),
    mail: s('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 6.5L12 13l8.5-6.5"/>'),
    info: s('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.6v.4"/>'),
    gear: s('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    calendar: s('<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
    alert: s('<path d="M12 3.5l9.5 16.5h-19z"/><path d="M12 10v4.5M12 17.2v.3"/>'),
    copy: s('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'),
    eye: s('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    check: s('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    checkBig: s('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 'stroke-width="2.6"'),
    wifi: s('<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.6 15.9a5 5 0 0 1 6.8 0"/><circle cx="12" cy="19" r="1" fill="currentColor"/>'),
    lock: s('<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>'),
    key: s('<circle cx="8" cy="15" r="4"/><path d="M11 12l8.5-8.5M16 7l2.5 2.5M14 9l2 2"/>'),
    pin: s('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
    bolt: s('<path d="M13 2.5L4.5 13.5H12l-1 8 8.5-11H12z"/>'),
    router: s('<rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 16.5h.01M11 16.5h.01M8 9.5a5.5 5.5 0 0 1 8 0M5.5 7a9 9 0 0 1 13 0"/>'),
    doc: s('<path d="M6 3h8.5L19 7.5V21H6z"/><path d="M14 3v5h5M9 12.5h7M9 16h5"/>'),
    box: s('<path d="M3.5 7.5L12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5L12 12l8.5-4.5M12 12v9"/>'),
    device: s('<rect x="4" y="4" width="16" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>'),
    globe: s('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
    sun: s('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6L6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/>'),
    moon: s('<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>'),
    play: s('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor"/>'),
    badge: s('<rect x="4" y="3.5" width="16" height="17" rx="2.5"/><circle cx="12" cy="10" r="2.8"/><path d="M8 17a4 4 0 0 1 8 0M10 6.5h4"/>'),
    shield: s('<path d="M12 3l7.5 3v5.5c0 4.5-3.2 8-7.5 9.5-4.3-1.5-7.5-5-7.5-9.5V6z"/><path d="M8.5 12l2.5 2.5 4.5-4.5"/>'),
    refresh: s('<path d="M20 11a8 8 0 0 0-14.5-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.5 4.5L20 16M20 20v-4h-4"/>'),
    x: s('<path d="M6 6l12 12M18 6L6 18"/>'),
    edit: s('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'),
    trend: s('<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>'),
  };
  const LOGO = "assets/img/logo.png";

  /* ---------- 2. Staff registry: Employee ID ⇄ phone (one phone per Employee ID) ----------
     Real app: POST /staff/register {empId, mobile} → OTP → bind; POST /staff/login {mobile|empId} → OTP.
     Stored as { mobile: { emp, name, at } }. The demo number is a seed: it survives "Reset". */
  const REG_KEY = "indinet.staff";
  const SESSION_KEY = "indinet.session";
  const SEED = { [DEMO_MOBILE]: { emp: DEMO_EMP, name: "Rahul Sharma", at: "2026-01-05T10:00:00.000Z" } };
  const memStore = {};
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return memStore[k] || null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { memStore[k] = v; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { delete memStore[k]; } },
  };
  const Registry = {
    own() { try { return JSON.parse(store.get(REG_KEY)) || {}; } catch (e) { return {}; } },
    all() { return Object.assign({}, SEED, this.own()); },
    byMobile(m) { const r = this.all()[m]; return r ? Object.assign({ mobile: m }, r) : null; },
    byEmp(e) {
      const a = this.all(), id = String(e).toUpperCase();
      const m = Object.keys(a).find((k) => a[k].emp.toUpperCase() === id);
      return m ? Object.assign({ mobile: m }, a[m]) : null;
    },
    add(mobile, emp) { const o = this.own(); o[mobile] = { emp, name: "", at: new Date().toISOString() }; store.set(REG_KEY, JSON.stringify(o)); },
    count() { return Object.keys(this.own()).length; },
    reset() { store.del(REG_KEY); },
  };

  const state = {
    session: null,          // { mobile, emp, name }
    custSel: null,          // selected customer id in the Customer list (⚙)
    custNew: null,          // id of a just-created customer (highlight once)
  };
  const staffName = (sess) => (sess && sess.name) || `Staff ${sess ? sess.emp : ""}`.trim();
  const saveSession = () => { if (state.session) store.set(SESSION_KEY, JSON.stringify(state.session)); else store.del(SESSION_KEY); };

  /* ---------- 3. Helpers ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const p2 = (n) => String(n).padStart(2, "0");
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const dmy = (d) => `${p2(d.getDate())} ${MON[d.getMonth()]} ${d.getFullYear()}`;
  const stamp = (d) => `${dmy(d)}, ${d.getHours() % 12 || 12}:${p2(d.getMinutes())} ${d.getHours() < 12 ? "AM" : "PM"}`;
  const isoDay = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
  const money = (n) => (+n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmtMobile = (m) => `+91 ${m.slice(0, 5)} ${m.slice(5)}`;
  const maskMobile = (m) => `+91 ${m.slice(0, 2)}••• •••${m.slice(-2)}`;
  const isMobile = (v) => /^[6-9]\d{9}$/.test(v);
  const cleanEmp = (v) => v.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 15);
  const isEmp = (v) => /^(?=.*\d)[A-Z0-9-]{3,15}$/.test(v);
  const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  const ago = (d) => { const m = Math.round((Date.now() - d) / 6e4); return m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`; };
  const initials = (n) => String(n).split(/\s+/).filter(Boolean).map((w) => w[0]).join("").slice(0, 2).toUpperCase() || "S";

  function el(html) { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; }

  function toast(msg, type = "", ms = 2600) {
    const wrap = $("#toastWrap");
    const t = el(`<div class="toast ${type}" role="status">${type === "success" ? I.check : type === "error" ? I.alert : I.info}<span>${esc(msg)}</span></div>`);
    wrap.appendChild(t);
    requestAnimationFrame(() => t.classList.add("in"));
    setTimeout(() => { t.classList.remove("in"); setTimeout(() => t.remove(), 300); }, ms);
    while (wrap.children.length > 3) wrap.firstElementChild.remove();
  }
  function showLoader(text = "Loading…") { $("#loaderText").textContent = text; $("#loader").hidden = false; }
  function hideLoader() { $("#loader").hidden = true; }
  function shake(node) { if (!node) return; node.classList.remove("shake"); void node.offsetWidth; node.classList.add("shake"); }
  function setLoading(btn, on) { btn.classList.toggle("loading", on); btn.disabled = on; }

  // Bottom sheet
  let sheetOpen = false;
  function openSheet(html, onMount) {
    const sh = $("#sheet"), bd = $("#sheetBackdrop");
    sh.innerHTML = `<div class="sheet-grab"></div>${html}`;
    bd.hidden = false;
    requestAnimationFrame(() => bd.classList.add("open"));
    sheetOpen = true;
    if (onMount) onMount(sh);
    const f = $("input:not([type=hidden]),select,textarea", sh);
    if (f && !f.dataset.nofocus) setTimeout(() => f.focus(), 260);
  }
  function closeSheet() {
    if (!sheetOpen) return;
    sheetOpen = false;
    const bd = $("#sheetBackdrop");
    bd.classList.remove("open");
    setTimeout(() => { if (!sheetOpen) { bd.hidden = true; $("#sheet").innerHTML = ""; } }, 260);
  }
  $("#sheetBackdrop").addEventListener("click", (e) => { if (e.target.id === "sheetBackdrop") closeSheet(); });

  // Small reusable sheets
  function confirmSheet(title, rows, okLabel, run, note = "") {
    openSheet(`
      <h3>${esc(title)}</h3>
      ${note ? `<p class="sheet-p">${note}</p>` : ""}
      ${rows.length ? `<div class="kv">${rows.map(([k, v]) => `<span><small>${esc(k)}</small><b>${esc(v)}</b></span>`).join("")}</div>` : ""}
      <div class="btn-row"><button class="btn ghost" data-x>Cancel</button><button class="btn" data-ok>${esc(okLabel)}</button></div>`, (sh) => {
      $("[data-x]", sh).addEventListener("click", closeSheet);
      $("[data-ok]", sh).addEventListener("click", () => { closeSheet(); run(); });
    });
  }
  function editSheet(title, value, { type = "text", max = 60, check, err, mode = "text", hint = "" }, onSave) {
    openSheet(`
      <h3>${esc(title)}</h3>
      <label class="field" id="esF"><input id="esIn" type="${type === "number" ? "text" : type}" inputmode="${mode}" maxlength="${max}" value="${esc(value)}" autocomplete="off" /></label>
      <p class="hint" id="esErr">${esc(hint)}</p>
      <div class="btn-row"><button class="btn ghost" data-x>Cancel</button><button class="btn" data-ok>Save</button></div>`, (sh) => {
      const inp = $("#esIn", sh);
      if (type === "tel") inp.addEventListener("input", () => { inp.value = inp.value.replace(/\D/g, "").slice(0, max); });
      if (type === "number") inp.addEventListener("input", () => { inp.value = inp.value.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1"); });
      const ok = () => {
        const v = inp.value.trim();
        if (!check(v)) { shake($("#esF", sh)); const e = $("#esErr", sh); e.textContent = err; e.className = "hint err"; return; }
        closeSheet(); onSave(v);
      };
      inp.addEventListener("keydown", (e) => { if (e.key === "Enter") ok(); });
      $("[data-x]", sh).addEventListener("click", closeSheet);
      $("[data-ok]", sh).addEventListener("click", ok);
    });
  }
  function pickSheet(title, options, onPick) {
    openSheet(`
      <h3>${esc(title)}</h3>
      <div class="opt-list">${options.map((o, i) => `<button class="opt" data-i="${i}"><span>${esc(o)}</span>${I.chev}</button>`).join("")}</div>
      <button class="btn ghost" data-x>Cancel</button>`, (sh) => {
      $("[data-x]", sh).addEventListener("click", closeSheet);
      $$("[data-i]", sh).forEach((b) => b.addEventListener("click", () => { closeSheet(); onPick(options[+b.dataset.i], +b.dataset.i); }));
    });
  }
  function successSheet(title, body, btnLabel = "Done", onDone = closeSheet, extra = "") {
    openSheet(`
      <div class="ok-badge">${I.checkBig}</div>
      <h3 class="center">${esc(title)}</h3>
      <p class="sheet-p center">${body}</p>
      <span class="demo-tag">Demo • Nothing is sent to a server</span>
      ${extra}
      <button class="btn" data-done>${esc(btnLabel)}</button>`, (sh) => {
      $("[data-done]", sh).addEventListener("click", onDone);
    });
  }
  async function busy(msg, done, ms = 800) { showLoader(msg); await wait(ms); hideLoader(); toast(done, "success"); }

  // Theme (light / dark), remembered on this device
  const theme = () => document.documentElement.getAttribute("data-theme");
  function setTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    $("#themeColor").setAttribute("content", t === "dark" ? "#0a1020" : "#f3f6fc");
    store.set("indinet.theme", t);
    $$("[data-act=theme]").forEach((b) => { b.innerHTML = t === "dark" ? I.sun : I.moon; b.setAttribute("aria-label", t === "dark" ? "Switch to light mode" : "Switch to dark mode"); });
    $$("[data-theme-set]").forEach((b) => { const on = b.dataset.themeSet === t; b.classList.toggle("on", on); b.setAttribute("aria-checked", on); });
  }
  const themeBtn = (cls = "ic-btn") => `<button class="${cls}" data-act="theme" aria-label="${theme() === "dark" ? "Switch to light mode" : "Switch to dark mode"}">${theme() === "dark" ? I.sun : I.moon}</button>`;

  /* ---------- 4. Router ---------- */
  const screensEl = $("#screens");
  let stack = [];
  let animating = false;

  function go(name, params = {}) {
    if (animating) return;
    closeSheet();
    stack.push({ name, params });
    history.pushState({ depth: stack.length }, "");
    render("fwd");
  }
  function back() {
    if (sheetOpen) return closeSheet();
    if (stack.length > 1) history.back();
  }
  function reset(name, params = {}, dir = "fwd") {
    closeSheet();
    stack = [{ name, params }];
    history.replaceState({ depth: 1 }, "");
    render(dir);
  }
  window.addEventListener("popstate", () => {
    if (sheetOpen) { closeSheet(); history.pushState({ depth: stack.length }, ""); return; }
    if (stack.length > 1) { stack.pop(); render("back"); }
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") back(); });

  function render(dir = "none") {
    const top = stack[stack.length - 1];
    const node = SCREENS[top.name](top.params || {});
    node.classList.add("screen");
    const old = screensEl.querySelector(".screen:not(.leaving)");
    screensEl.appendChild(node);
    if (!old || dir === "none" || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (old) old.remove();
      return;
    }
    animating = true;
    old.classList.add("leaving", `exit-${dir}`);
    node.classList.add(`enter-${dir}`);
    setTimeout(() => { old.remove(); node.classList.remove(`enter-${dir}`); animating = false; }, 340);
  }

  // App-wide click actions (work on screens and sheets)
  document.addEventListener("click", (e) => {
    const t = e.target.closest && e.target.closest("[data-act],[data-toast]");
    if (!t) return;
    if (t.dataset.toast) { toast(t.dataset.toast); return; }
    const a = t.dataset.act;
    if (a === "back") back();
    else if (a === "theme") setTheme(theme() === "dark" ? "light" : "dark");
    else if (a === "logout") askLogout();
    else if (a === "notifs") openNotifications();
  });

  /* ---------- Shared building blocks ---------- */
  const subHead = (title, right = "", sub = "") => `
    <header class="top">
      <button class="ic-btn" data-act="back" aria-label="Back">${I.back}</button>
      <div class="top-t"><h2>${title}</h2>${sub ? `<small>${sub}</small>` : ""}</div>
      <span class="top-r">${right}</span>
    </header>`;

  function navHTML(tab) {
    const B = [["home", I.home, "Home"], ["case", I.ticket, "Case Creation"], ["customer", I.userPlus, "New Customer"], ["menu", I.menu, "Menu"]];
    return `<nav class="nav">${B.map(([k, ic, l]) => `<button class="${k === tab ? "on" : ""}" data-nav="${k}" aria-label="${l}"${k === tab ? ' aria-current="page"' : ""}>${ic}<span>${l}</span></button>`).join("")}</nav>`;
  }
  function bindNav(root, tab) {
    $$("[data-nav]", root).forEach((b) => b.addEventListener("click", () => {
      const t = b.dataset.nav;
      if (t === "menu") return openMenu();
      if (t === tab) { const sc = $(".scroll", root); if (sc) sc.scrollTo({ top: 0, behavior: "smooth" }); return; }
      if (t === "home") return goHome();
      go(t === "case" ? "newCase" : "createCustomer");
    }));
  }
  function goHome() {
    if (stack.length === 2 && stack[0].name === "dash") back();
    else reset("dash", {}, "back");
  }

  const statusBadge = (st) => `<span class="badge st-${st}">${CUST_STATUS[st]}</span>`;
  const expiring = (days) => {
    const now = Date.now();
    return D.customers.filter((c) => (c.status === "active" || c.status === "new") && c.expiry.getTime() >= now && c.expiry.getTime() < now + days * 864e5);
  };
  const findCust = (id) => D.customers.find((c) => c.id === id) || D.customers[0];

  // Numeric inputs
  const digitsOnly = (inp, max) => inp.addEventListener("input", () => { inp.value = inp.value.replace(/\D/g, "").slice(0, max); });

  /* =====================================================================
     5. SCREENS
     ===================================================================== */
  const SCREENS = {

    /* ---- Login: Mobile number OR Employee ID → OTP ---- */
    login({ mode = "mobile", value = "" } = {}) {
      const root = el(`
        <section class="auth" data-screen="login">
          <div class="auth-bg"></div>
          <div class="auth-top">${themeBtn()}</div>
          <div class="scroll auth-body">
            <img class="auth-logo" src="${LOGO}" alt="Indinet – Always Connected" />
            <h1 class="auth-h">Indinet <span>Care</span></h1>
            <p class="auth-p">Staff login. Use the mobile number or Employee ID bound to this phone.</p>
            <div class="card auth-card">
              <div class="seg" role="radiogroup" aria-label="Login with">
                <button role="radio" data-mode="mobile">${I.phone}Mobile number</button>
                <button role="radio" data-mode="emp">${I.badge}Employee ID</button>
              </div>
              <label class="field big" id="lF">
                <span class="field-pre" id="lPre">+91</span>
                <input id="lIn" autocomplete="off" />
              </label>
              <p class="hint" id="lErr"></p>
              <button class="btn" id="lGo"><span class="lbl">Get OTP</span></button>
              <p class="auth-switch">New staff? <button class="link" id="toSignup">Sign up</button></p>
            </div>
            <div class="demo-box">
              <b>Demo</b>
              <span>Registered: <button class="link" data-fill="mobile">${fmtMobile(DEMO_MOBILE)}</button> · <button class="link" data-fill="emp">${DEMO_EMP}</button></span>
              <span>OTP for every login and sign up: <b>${DEMO_OTP}</b></span>
            </div>
          </div>
        </section>`);
      const inp = $("#lIn", root), err = $("#lErr", root), btn = $("#lGo", root), pre = $("#lPre", root);
      const setMode = (m, keep) => {
        mode = m;
        $$("[data-mode]", root).forEach((b) => { const on = b.dataset.mode === m; b.classList.toggle("on", on); b.setAttribute("aria-checked", on); });
        pre.hidden = m !== "mobile";
        Object.assign(inp, m === "mobile"
          ? { type: "tel", inputMode: "numeric", maxLength: 10, placeholder: "10-digit mobile number" }
          : { type: "text", inputMode: "text", maxLength: 15, placeholder: "Employee ID, e.g. IND1001" });
        inp.setAttribute("aria-label", m === "mobile" ? "Mobile number" : "Employee ID");
        if (!keep) inp.value = "";
        err.textContent = ""; err.className = "hint";
      };
      setMode(mode, true);
      inp.value = value;
      inp.addEventListener("input", () => {
        inp.value = mode === "mobile" ? inp.value.replace(/\D/g, "").slice(0, 10) : cleanEmp(inp.value);
        err.textContent = "";
      });
      inp.addEventListener("keydown", (e) => { if (e.key === "Enter") btn.click(); });
      $$("[data-mode]", root).forEach((b) => b.addEventListener("click", () => { setMode(b.dataset.mode); inp.focus(); }));
      $$("[data-fill]", root).forEach((b) => b.addEventListener("click", () => {
        setMode(b.dataset.fill);
        inp.value = b.dataset.fill === "mobile" ? DEMO_MOBILE : DEMO_EMP;
      }));
      $("#toSignup", root).addEventListener("click", () => go("signup"));
      const fail = (msg) => { shake($("#lF", root)); err.textContent = msg; err.className = "hint err"; };
      btn.addEventListener("click", async () => {
        if (btn.classList.contains("loading")) return;
        const v = inp.value.trim();
        if (mode === "mobile" && !isMobile(v)) return fail("Enter a valid 10-digit mobile number starting with 6–9");
        if (mode === "emp" && !isEmp(v)) return fail("Enter a valid Employee ID (letters and numbers, e.g. IND1001)");
        setLoading(btn, true);
        await wait(700);
        setLoading(btn, false);
        const rec = mode === "mobile" ? Registry.byMobile(v) : Registry.byEmp(v);
        if (!rec) {
          fail(mode === "mobile" ? "This number is not registered yet" : "This Employee ID is not registered yet");
          openSheet(`
            <div class="sheet-ic warn">${I.userPlus}</div>
            <h3 class="center">Not registered</h3>
            <p class="sheet-p center">${mode === "mobile" ? `<b>${fmtMobile(v)}</b>` : `Employee ID <b>${esc(v)}</b>`} is not bound to any staff account yet.<br/>Sign up first with your Employee ID and mobile number.</p>
            <button class="btn" id="nrS">Sign up</button>
            <button class="btn ghost" data-x>Cancel</button>`, (sh) => {
            $("[data-x]", sh).addEventListener("click", closeSheet);
            $("#nrS", sh).addEventListener("click", () => go("signup", mode === "mobile" ? { mobile: v } : { emp: v }));
          });
          return;
        }
        go("otp", { flow: "login", mobile: rec.mobile, emp: rec.emp, via: mode });
      });
      if (!value) setTimeout(() => inp.focus(), 450);
      return root;
    },

    /* ---- Sign up: Employee ID + Mobile number → OTP → phone bound to the Employee ID ---- */
    signup({ emp = "", mobile = "" } = {}) {
      const root = el(`
        <section class="auth" data-screen="signup">
          <div class="auth-bg"></div>
          <div class="auth-top"><button class="ic-btn" data-act="back" aria-label="Back">${I.back}</button>${themeBtn()}</div>
          <div class="scroll auth-body">
            <img class="auth-logo sm" src="${LOGO}" alt="Indinet – Always Connected" />
            <h1 class="auth-h">Staff sign up</h1>
            <p class="auth-p">Your mobile number will be bound to your Employee ID. After this, you can log in with either one.</p>
            <div class="card auth-card">
              <label class="field-l">Employee ID *</label>
              <label class="field" id="sEF"><span class="field-ic">${I.badge}</span><input id="sEmp" maxlength="15" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="e.g. IND1002" aria-label="Employee ID" /></label>
              <label class="field-l">Mobile number *</label>
              <label class="field" id="sMF"><span class="field-pre">+91</span><input id="sMob" type="tel" inputmode="numeric" maxlength="10" autocomplete="off" placeholder="10-digit mobile number" aria-label="Mobile number" /></label>
              <p class="hint" id="sErr">We'll send a ${OTP_LEN}-digit OTP to this number.</p>
              <button class="btn" id="sGo"><span class="lbl">Get OTP</span></button>
              <p class="auth-switch">Already registered? <button class="link" id="toLogin">Login</button></p>
            </div>
            <div class="demo-box"><b>Demo</b><span>Use any new Employee ID and number (not ${fmtMobile(DEMO_MOBILE)}). OTP: <b>${DEMO_OTP}</b></span></div>
          </div>
        </section>`);
      const eIn = $("#sEmp", root), mIn = $("#sMob", root), err = $("#sErr", root), btn = $("#sGo", root);
      eIn.value = emp; mIn.value = mobile;
      eIn.addEventListener("input", () => { eIn.value = cleanEmp(eIn.value); err.className = "hint"; });
      digitsOnly(mIn, 10);
      mIn.addEventListener("keydown", (e) => { if (e.key === "Enter") btn.click(); });
      $("#toLogin", root).addEventListener("click", () => {
        if (stack.length > 1 && stack[stack.length - 2].name === "login") back(); else reset("login", {}, "back");
      });
      const fail = (box, msg) => { shake($(box, root)); err.textContent = msg; err.className = "hint err"; };
      btn.addEventListener("click", async () => {
        if (btn.classList.contains("loading")) return;
        const e = eIn.value.trim(), m = mIn.value;
        if (!isEmp(e)) return fail("#sEF", "Enter a valid Employee ID (3–15 letters/numbers, e.g. IND1002)");
        if (!isMobile(m)) return fail("#sMF", "Enter a valid 10-digit mobile number starting with 6–9");
        setLoading(btn, true);
        await wait(700);
        setLoading(btn, false);
        const byM = Registry.byMobile(m), byE = Registry.byEmp(e);
        if (byM && byM.emp.toUpperCase() === e) {
          openSheet(`
            <div class="sheet-ic">${I.shield}</div>
            <h3 class="center">Already registered</h3>
            <p class="sheet-p center">${fmtMobile(m)} is already bound to <b>${esc(byM.emp)}</b>. Log in instead.</p>
            <button class="btn" id="arL">Login</button>
            <button class="btn ghost" data-x>Cancel</button>`, (sh) => {
            $("[data-x]", sh).addEventListener("click", closeSheet);
            $("#arL", sh).addEventListener("click", () => reset("login", { mode: "mobile", value: m }, "back"));
          });
          return;
        }
        if (byM) return fail("#sMF", `This number is already bound to Employee ID ${byM.emp}`);
        if (byE) return fail("#sEF", `${byE.emp} is already bound to ${maskMobile(byE.mobile)}. One Employee ID = one phone.`);
        go("otp", { flow: "signup", mobile: m, emp: e });
      });
      setTimeout(() => (emp ? mIn : eIn).focus(), 450);
      return root;
    },

    /* ---- OTP (4 digits, demo 1111) for both login and sign up ---- */
    otp({ flow, mobile, emp, via = "mobile" }) {
      const root = el(`
        <section class="auth" data-screen="otp-${flow}">
          <div class="auth-bg"></div>
          <div class="auth-top"><button class="ic-btn" data-act="back" aria-label="Back">${I.back}</button>${themeBtn()}</div>
          <div class="scroll auth-body">
            <div class="otp-ic">${I.shield}</div>
            <h1 class="auth-h">Enter OTP</h1>
            <p class="auth-p">We sent a ${OTP_LEN}-digit code to <b>${maskMobile(mobile)}</b>${via === "emp" ? `,<br/>the number bound to <b>${esc(emp)}</b>` : ""}.</p>
            <div class="card auth-card">
              <div class="otp" id="otp">${Array.from({ length: OTP_LEN }, (_, i) => `<input type="tel" inputmode="numeric" autocomplete="${i === 0 ? "one-time-code" : "off"}" aria-label="Digit ${i + 1}" />`).join("")}</div>
              <p class="hint center" id="oErr">Demo • No SMS is sent. OTP is <b>${DEMO_OTP}</b></p>
              <button class="btn" id="oGo"><span class="lbl">${flow === "signup" ? "Verify & Register" : "Verify & Login"}</span></button>
              <div class="otp-links">
                <button class="link" data-act="back">${flow === "signup" ? "Edit details" : "Change number"}</button>
                <button class="link" id="oRe" disabled>Resend in <span id="oT">${RESEND_SECS}</span>s</button>
              </div>
            </div>
          </div>
        </section>`);
      const boxes = $$("#otp input", root), err = $("#oErr", root), btn = $("#oGo", root), re = $("#oRe", root);
      const code = () => boxes.map((b) => b.value).join("");
      let timer;
      const startTimer = () => {
        let n = RESEND_SECS;
        re.disabled = true; re.innerHTML = `Resend in <span>${n}</span>s`;
        clearInterval(timer);
        timer = setInterval(() => {
          n -= 1;
          if (!root.isConnected) return clearInterval(timer);
          if (n <= 0) { clearInterval(timer); re.disabled = false; re.textContent = "Resend OTP"; }
          else re.innerHTML = `Resend in <span>${n}</span>s`;
        }, 1000);
      };
      startTimer();
      setTimeout(() => toast(`OTP sent to ${maskMobile(mobile)} (demo: ${DEMO_OTP})`), 420);
      re.addEventListener("click", () => { boxes.forEach((b) => { b.value = ""; }); boxes[0].focus(); startTimer(); toast(`OTP re-sent (demo: ${DEMO_OTP})`); });
      boxes.forEach((b, i) => {
        b.addEventListener("input", () => {
          const d = b.value.replace(/\D/g, "");
          if (d.length >= OTP_LEN) {   // paste / SMS autofill of the whole code
            d.slice(0, OTP_LEN).split("").forEach((ch, k) => { boxes[k].value = ch; });
          } else b.value = d.slice(-1);   // typing over a filled box keeps the new digit
          b.classList.toggle("filled", !!b.value);
          boxes.forEach((x) => x.classList.toggle("filled", !!x.value));
          err.className = "hint center";
          const next = boxes.find((x) => !x.value);
          if (next && b.value) next.focus();
          if (code().length === OTP_LEN) verify();
        });
        b.addEventListener("keydown", (e) => {
          if (e.key === "Backspace" && !b.value && i > 0) { boxes[i - 1].value = ""; boxes[i - 1].classList.remove("filled"); boxes[i - 1].focus(); }
          if (e.key === "Enter") verify();
        });
      });
      let verifying = false;
      async function verify() {
        if (verifying) return;
        if (code().length < OTP_LEN) { shake($("#otp", root)); err.textContent = `Enter all ${OTP_LEN} digits`; err.className = "hint center err"; return; }
        verifying = true;
        setLoading(btn, true);
        await wait(800);
        setLoading(btn, false);
        verifying = false;
        if (code() !== DEMO_OTP) {
          shake($("#otp", root));
          err.innerHTML = `Incorrect OTP. Try again (demo OTP is <b>${DEMO_OTP}</b>)`; err.className = "hint center err";
          boxes.forEach((x) => { x.value = ""; x.classList.remove("filled"); });
          boxes[0].focus();
          return;
        }
        clearInterval(timer);
        if (flow === "signup") {
          Registry.add(mobile, emp);
          state.session = { mobile, emp, name: "" };
          saveSession();
          successSheet("Registration successful",
            `Employee ID <b>${esc(emp)}</b> is now bound to <b>${fmtMobile(mobile)}</b>.<br/>Next time, log in with either of them and an OTP.`,
            "Continue", enterDash);
        } else {
          const rec = Registry.byMobile(mobile);
          state.session = { mobile, emp: rec.emp, name: rec.name };
          saveSession();
          enterDash();
          toast(`Welcome, ${staffName(state.session)}`, "success");
        }
      }
      btn.addEventListener("click", verify);
      setTimeout(() => boxes[0].focus(), 450);
      return root;
    },

    /* ---- Home dashboard (LCO broadband dashboard) ---- */
    dash() {
      const sess = state.session || {};
      const C = OFFICE.counts;
      const CMP = [["open", "Open"], ["wip", "WIP"], ["done", "Completed"]];
      const RANGES = { day: 1, week: 7, month: 30 };
      let cst = "open", range = "month";
      const h = new Date().getHours();
      const hello = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
      const root = el(`
        <section class="app" data-screen="dashboard">
          <div class="scroll">
            <div class="hero">
              <header class="hero-top">
                <span class="hero-logo"><img src="assets/img/mark.png" alt="Indinet" /></span>
                <span class="hero-who"><small>${hello},</small><b>${esc(staffName(sess))}</b><em>${esc(sess.emp || "")} · Broadband</em></span>
                ${themeBtn("ic-btn on-hero")}
                <button class="ic-btn on-hero" data-act="notifs" aria-label="Notifications">${I.bell}<i class="dot"></i></button>
                <button class="ic-btn on-hero" data-act="logout" aria-label="Logout">${I.logout}</button>
              </header>
              <div class="hero-pills">
                <button class="pill gold" data-go="topup">${I.wallet}₹ <span id="wal">${money(OFFICE.wallet)}</span></button>
                <span class="pill glass">${I.pin}${esc(OFFICE.name.replace("INDINET BROADBAND - ", ""))}</span>
              </div>
              <button class="search-btn" data-go="search">${I.search}<span>Search 'Username'</span></button>
            </div>
            <div class="stats">
              ${[["active", "Active", C.active], ["inactive", "Inactive", C.inactive], ["online", "Online", C.online], ["expired", "Expired", C.expired]]
                .map(([k, l, n]) => `<button class="stat s-${k}" data-view="${k}"><b>${n}</b><span>${l}</span></button>`).join("")}
            </div>
            <div class="mid">
              <div class="card ring-card">
                <small>Complaints</small>
                <button class="ring r-cmp" data-go="cmp" aria-label="Open the selected complaints"><b id="cmpN"></b><i id="cmpL"></i></button>
                <div class="mini-seg" role="radiogroup" aria-label="Complaint status">
                  ${CMP.map(([k, l]) => `<button role="radio" data-cst="${k}" class="${k === cst ? "on" : ""}" aria-checked="${k === cst}">${l}</button>`).join("")}
                </div>
              </div>
              <div class="card ring-card">
                <small>Expiring soon</small>
                <button class="ring r-exp" data-go="renewal" aria-label="Customers expiring soon"><b id="expN"></b><i>Customers</i></button>
                <div class="mini-seg" role="radiogroup" aria-label="Expiring within">
                  ${Object.keys(RANGES).map((k) => `<button role="radio" data-range="${k}" class="${k === range ? "on" : ""}" aria-checked="${k === range}">${k[0].toUpperCase() + k.slice(1)}</button>`).join("")}
                </div>
              </div>
            </div>
            <h4 class="sec-h">Quick actions</h4>
            <div class="tiles">
              <button class="tile t1" data-go="topup"><span class="tic">${I.wallet}</span><b>Top Up</b><small>Wallet ₹ <span class="walS">${money(OFFICE.wallet)}</span></small></button>
              <button class="tile t2" data-go="payment"><span class="tic">${I.rupee}</span><b>Payment</b><small>Collect from customers</small></button>
              <button class="tile t3" data-go="commission"><span class="tic">${I.card}</span><b>OTT Commission</b><small>Your earnings</small></button>
              <button class="tile t4" data-go="report"><span class="tic">${I.chart}</span><b>Report</b><small>Business summary</small></button>
            </div>
            <div class="row-links">
              <button class="card row-link" data-go="cases"><span class="tic t2">${I.ticket}</span><span><b>Case Management</b><small>${D.cases.filter((c) => c.status !== "done").length} open or in progress</small></span>${I.chev}</button>
              <button class="card row-link" data-go="customers"><span class="tic t1">${I.users}</span><span><b>All Customers</b><small>${OFFICE.counts.customers} in your area</small></span>${I.chev}</button>
            </div>
          </div>
          ${navHTML("home")}
        </section>`);
      const drawExp = () => { $("#expN", root).textContent = expiring(RANGES[range]).length; };
      const drawCmp = () => {
        $("#cmpN", root).textContent = D.cases.filter((c) => c.status === cst).length;
        $("#cmpL", root).textContent = { open: "Open", wip: "In Progress", done: "Completed" }[cst];
      };
      $$("[data-range]", root).forEach((b) => b.addEventListener("click", () => {
        range = b.dataset.range;
        $$("[data-range]", root).forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-checked", x === b); });
        drawExp();
      }));
      $$("[data-cst]", root).forEach((b) => b.addEventListener("click", () => {
        cst = b.dataset.cst;
        $$("[data-cst]", root).forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-checked", x === b); });
        drawCmp();
      }));
      $$("[data-view]", root).forEach((b) => b.addEventListener("click", () => go("customers", { view: b.dataset.view })));
      $$("[data-go]", root).forEach((b) => b.addEventListener("click", () => {
        const g = b.dataset.go;
        if (g === "topup") go("topup");
        else if (g === "search") go("customers", { focus: true });
        else if (g === "cmp") go("cases", { tab: cst === "wip" ? "wip" : cst === "done" ? "completed" : "all", status: cst === "open" ? "open" : "" });
        else if (g === "renewal") go("customers", { view: "renewal", days: RANGES[range] });
        else if (g === "commission") go("commission");
        else if (g === "report") go("report");
        else if (g === "payment") openCollectPayment();
        else if (g === "cases") go("cases");
        else if (g === "customers") go("customers");
      }));
      bindNav(root, "home");
      drawCmp(); drawExp();
      return root;
    },

    /* ---- Case Management: Work in Progress / Unassigned / Completed / All ---- */
    cases({ tab = "wip", status = "" } = {}) {
      let mine = false;
      const TABS = [["wip", "Work in Progress"], ["unassigned", "Unassigned"], ["completed", "Completed"], ["all", "All"]];
      const root = el(`
        <section class="app" data-screen="cases">
          ${subHead("Case Management")}
          <div class="tabs" role="tablist">
            ${TABS.map(([k, l]) => `<button role="tab" data-tab="${k}" class="${k === tab ? "on" : ""}" aria-selected="${k === tab}">${l}</button>`).join("")}
          </div>
          <div class="casebar">
            <label class="check"><input type="checkbox" id="mine" /><span>My Case</span></label>
            <button class="chip" id="stChip" ${status ? "" : "hidden"} aria-label="Remove status filter">Status: ${CASE_STATUS[status] || ""} ${I.x}</button>
            <span class="count" id="cnt"></span>
          </div>
          <div class="scroll"><div class="list" id="list"></div></div>
          <div class="dial" id="dial" hidden><button data-dial="case">${I.ticket}<span>New Case</span>${I.chev}</button></div>
          <button class="fab" id="fab" aria-label="More actions" aria-expanded="false">${I.plus}</button>
          ${navHTML("")}
        </section>`);
      const inTab = (c) => (!status || c.status === status) &&
        (tab === "all" || (tab === "wip" ? c.status === "wip" : tab === "unassigned" ? !c.assigned : c.status === "done"));
      $("#stChip", root).addEventListener("click", (e) => { status = ""; e.currentTarget.hidden = true; draw(); });
      const draw = () => {
        const list = D.cases.filter((c) => inTab(c) && (!mine || c.mine));
        $("#cnt", root).textContent = `${list.length} case${list.length === 1 ? "" : "s"}`;
        $("#list", root).innerHTML = list.length
          ? list.map((c) => `
            <div class="card case">
              <div class="case-h"><b>${c.id}</b><span class="cs cs-${c.status}">${CASE_STATUS[c.status]}</span><button class="ic-btn sm" data-case="${c.id}" aria-label="View case ${c.id}">${I.eye}</button></div>
              <div class="case-g">
                <span>${I.user}${esc(c.cust)}</span>
                <span>${I.calendar}${stamp(c.at)}</span>
                <span>${I.wifi}${esc(c.user)}<button class="copy" data-copy="${esc(c.user)}" aria-label="Copy user name">${I.copy}</button></span>
                <span>${I.users}${c.assigned ? esc(c.to) : "Not assigned"}</span>
                <span class="full">${I.alert}${esc(c.cat)}</span>
              </div>
            </div>`).join("")
          : `<div class="empty">${I.ticket}<b>No case found</b><p>Try another tab${mine ? " or untick My Case" : ""}.</p></div>`;
        $$("[data-case]", root).forEach((b) => b.addEventListener("click", () => openCaseSheet(D.cases.find((c) => c.id === b.dataset.case), draw)));
        $$("[data-copy]", root).forEach((b) => b.addEventListener("click", () => {
          try { navigator.clipboard.writeText(b.dataset.copy); } catch (e) { /* blocked: still confirm */ }
          toast(`Copied ${b.dataset.copy}`);
        }));
      };
      $$("[data-tab]", root).forEach((b) => b.addEventListener("click", () => {
        tab = b.dataset.tab;
        $$("[data-tab]", root).forEach((x) => { const on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-selected", on); });
        draw();
      }));
      $("#mine", root).addEventListener("change", (e) => { mine = e.target.checked; draw(); });
      const fab = $("#fab", root), dial = $("#dial", root);
      const toggleDial = (open) => { dial.hidden = !open; fab.classList.toggle("open", open); fab.setAttribute("aria-expanded", open); };
      fab.addEventListener("click", () => toggleDial(dial.hidden));
      $('[data-dial="case"]', root).addEventListener("click", () => { toggleDial(false); go("newCase"); });
      bindNav(root, "");
      draw();
      return root;
    },

    /* ---- Create Case: User Name → Type → Reason → Sub Category → Remarks ---- */
    newCase({ user = "" } = {}) {
      const users = [...D.customers].sort((a, b) => a.user.localeCompare(b.user));
      const opt = (a) => a.map((x) => `<option>${esc(x)}</option>`).join("");
      const root = el(`
        <section class="app" data-screen="new-case">
          ${subHead("Create Case")}
          <div class="scroll pad">
            <div class="card form-sec">
              <h5>Case Form</h5>
              <label class="fl" id="fUser"><small>User Name *</small>
                <input id="cUser" list="cUsers" maxlength="30" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Broadband user id, e.g. ${esc(users[0].user)}" /></label>
              <datalist id="cUsers">${users.map((c) => `<option value="${esc(c.user)}">${esc(c.name)}</option>`).join("")}</datalist>
              <p class="who" id="cWho" hidden></p>
              <label class="fl" id="fMob"><small>Mobile Number</small><input id="cMob" type="tel" inputmode="numeric" maxlength="10" placeholder="Filled from the user name" /></label>
              <label class="fl" id="fMail"><small>Email ID</small><input id="cMail" type="email" maxlength="60" placeholder="Filled from the user name" /></label>
            </div>
            <div class="card form-sec">
              <h5>Select Type</h5>
              <label class="fl" id="fType"><small>Type *</small><select id="cType"><option value="">Select Type</option>${opt(Object.keys(CASE_REASONS))}</select></label>
            </div>
            <div class="card form-sec" id="sRsn" hidden>
              <h5>Select Case Reason</h5>
              <label class="fl" id="fRsn"><small>Reason / Category *</small><select id="cRsn"></select></label>
              <label class="fl" id="fSub" hidden><small>Sub Category (optional)</small><select id="cSub"></select></label>
            </div>
            <div class="card form-sec" id="sRem" hidden>
              <h5>Remarks</h5>
              <label class="fl" id="fRem"><small>Description *</small><textarea id="cRem" rows="4" maxlength="300" placeholder="Describe the issue or request"></textarea></label>
            </div>
            <p class="hint err" id="cErr"></p>
            <button class="btn" id="cGo"><span class="lbl">Create</span></button>
          </div>
        </section>`);
      const V = (id) => $(id, root);
      const findUser = () => { const u = V("#cUser").value.trim().toLowerCase(); return u ? D.customers.find((x) => x.user.toLowerCase() === u) : null; };
      const fillUser = () => {
        const c = findUser(), who = V("#cWho");
        V("#cMob").value = c ? c.mobile : "";
        V("#cMail").value = c ? c.email : "";
        who.hidden = !c;
        if (c) who.innerHTML = `${I.check}${esc(c.title)} ${esc(c.name)} · ${esc(c.plan)}`;
      };
      V("#cUser").value = user;
      V("#cUser").addEventListener("input", fillUser);
      fillUser();
      V("#cType").addEventListener("change", () => {
        const t = V("#cType").value;
        V("#sRsn").hidden = !t;
        V("#cRsn").innerHTML = `<option value="">Select Reason</option>${t ? opt(Object.keys(CASE_REASONS[t])) : ""}`;
        V("#fSub").hidden = true; V("#cSub").innerHTML = "";
        V("#sRem").hidden = true;
      });
      V("#cRsn").addEventListener("change", () => {
        const subs = (CASE_REASONS[V("#cType").value] || {})[V("#cRsn").value] || [];
        V("#fSub").hidden = !subs.length;
        V("#cSub").innerHTML = subs.length ? `<option value="">Select Sub Category</option>${opt(subs)}` : "";
        V("#sRem").hidden = !V("#cRsn").value;
      });
      digitsOnly(V("#cMob"), 10);
      V("#cGo").addEventListener("click", async () => {
        const btn = V("#cGo");
        if (btn.classList.contains("loading")) return;
        const err = V("#cErr");
        const fail = (box, msg) => { shake(V(box)); err.textContent = msg; toast(msg, "error"); };
        const c = findUser(), mob = V("#cMob").value, mail = V("#cMail").value.trim();
        const type = V("#cType").value, rsn = V("#cRsn").value, sub = V("#cSub").value, rem = V("#cRem").value.trim();
        if (!V("#cUser").value.trim()) return fail("#fUser", "Enter the customer's user name");
        if (!c) return fail("#fUser", "No broadband customer with this user name");
        if (mob && !isMobile(mob)) return fail("#fMob", "Mobile must be 10 digits starting with 6–9");
        if (mail && !isEmail(mail)) return fail("#fMail", "Enter a valid email ID");
        if (!type) return fail("#fType", "Select a type");
        if (!rsn) return fail("#fRsn", "Select a case reason / category");
        if (rem.length < 5) return fail("#fRem", "Write a short description (at least 5 characters)");
        err.textContent = "";
        setLoading(btn, true);
        await wait(800);
        setLoading(btn, false);
        const id = "TKT45" + String(Date.now()).slice(-5);
        D.cases.unshift({ id, cust: c.name, user: c.user, cat: sub ? `${rsn} · ${sub}` : rsn, status: "open", assigned: false, mine: false, to: "",
          at: new Date(), type, reason: rsn, sub, remarks: rem, mobile: mob, email: mail });
        if (stack.length > 1 && stack[stack.length - 2].name === "cases") stack[stack.length - 2].params = { tab: "unassigned" };
        successSheet("Case created", `Case <b>${id}</b> for ${esc(c.user)} is now <b>Open</b> and waiting in <b>Unassigned</b>.`, "Done", () => { closeSheet(); back(); },
          `<button class="btn ghost" id="seeCases">View cases</button>`);
        $("#seeCases").addEventListener("click", () => { closeSheet(); stack.pop(); history.replaceState({ depth: stack.length }, ""); stack.push({ name: "cases", params: { tab: "unassigned" } }); render("fwd"); });
        toast(`Case ${id} created (demo)`, "success");
      });
      return root;
    },

    /* ---- Customer list: All / Active / Inactive / Suspended, A–Z, ⚙ → Recharge / Invoice ---- */
    customers({ view = "", days = 30, focus = false } = {}) {
      const P = OFFICE;
      const VIEWS = {
        online: ["Online Customers", (c) => c.online, P.counts.online],
        expired: ["Expired Customers", (c) => c.status === "expired", P.counts.expired],
        renewal: [`Upcoming Renewal (${days === 1 ? "today" : `${days} days`})`, null, 0],
      };
      let tab = view === "active" || view === "inactive" ? view : "all";
      const fixed = VIEWS[view];
      const TABS = [["all", "All"], ["active", "Active"], ["inactive", "Inactive"], ["suspended", "Suspended"]];
      const root = el(`
        <section class="app" data-screen="customers">
          ${subHead(fixed ? fixed[0] : "Customer")}
          ${fixed ? "" : `<div class="tabs" role="tablist">${TABS.map(([k, l]) => `<button role="tab" data-tab="${k}" class="${k === tab ? "on" : ""}" aria-selected="${k === tab}">${l}</button>`).join("")}</div>`}
          <label class="search">${I.search}<input id="q" type="search" placeholder="Search by User Name or name" aria-label="Search by User Name" /></label>
          <div class="scroll"><div class="list" id="list"></div><p class="more-note" id="note"></p></div>
          <nav class="az" id="az" aria-label="Jump to letter"></nav>
          <button class="fab" data-new aria-label="Create Customer">${I.plus}</button>
          <div class="selbar" id="selbar" hidden>
            <span><small>Selected</small><b id="selName"></b></span>
            <div class="selbtns">
              <button class="pill solid" data-sel="recharge">${I.card}Recharge</button>
              <button class="pill solid alt" data-sel="invoice">${I.doc}Invoice</button>
            </div>
          </div>
          ${navHTML("")}
        </section>`);
      const q = $("#q", root);
      const selected = () => D.customers.find((c) => c.id === state.custSel);
      const syncBar = () => {
        const c = selected();
        $("#selbar", root).hidden = !c;
        root.classList.toggle("has-sel", !!c);
        if (c) $("#selName", root).textContent = c.user;
      };
      $('[data-sel="recharge"]', root).addEventListener("click", () => { const c = selected(); if (c) go("renew", { id: c.id }); });
      $('[data-sel="invoice"]', root).addEventListener("click", () => { const c = selected(); if (c) openInvoice(c); });
      const match = (c) => {
        if (view === "renewal") return expiring(days).includes(c);
        if (fixed) return fixed[1](c);
        if (tab === "all") return true;
        return tab === "active" ? c.status === "active" || c.status === "new" : c.status === tab;
      };
      const draw = () => {
        const t = q.value.trim().toLowerCase();
        const list = D.customers.filter((c) => match(c) && (c.user.toLowerCase().includes(t) || c.name.toLowerCase().includes(t)))
          .sort((a, b) => a.user.localeCompare(b.user));
        let last = "";
        $("#list", root).innerHTML = list.length
          ? list.map((c) => {
            const L = c.user[0].toUpperCase();
            const head = L !== last ? `<h5 class="letter" id="L-${L}">${L}</h5>` : "";
            last = L;
            return `${head}
            <div class="card cust${c.id === state.custSel ? " sel" : ""}" data-cid="${c.id}">
              <div class="cust-top">
                <i class="dot-st${c.online ? " live" : ""}" title="${c.online ? "Online" : "Offline"}"></i>
                <span class="cust-n"><b>${esc(c.user)}</b><small>${esc(c.title)} ${esc(c.name)}</small></span>
                ${statusBadge(c.status)}
              </div>
              <div class="cust-bot">
                <button class="call" data-toast="Calling ${c.mobile} (demo)">${I.phone}${c.mobile}</button>
                <span class="cust-acts">
                  ${c.ott ? `<em class="ott">OTT</em>` : ""}
                  <button data-pick="${c.id}" aria-label="Recharge / Invoice for ${esc(c.user)}" aria-pressed="${c.id === state.custSel}">${I.gear}</button>
                  <button data-toast="Message sent to ${c.mobile} (demo)" aria-label="Message">${I.mail}</button>
                  <button data-info="${c.id}" aria-label="Customer details">${I.info}</button>
                </span>
              </div>
            </div>`;
          }).join("")
          : `<div class="empty">${I.search}<b>No customer found</b><p>Try another tab or user name.</p></div>`;
        const listEl = $("#list", root);
        $$("[data-info]", listEl).forEach((b) => b.addEventListener("click", () => go("custDetail", { id: +b.dataset.info })));
        $$("[data-pick]", listEl).forEach((b) => b.addEventListener("click", () => {
          const id = +b.dataset.pick;
          state.custSel = state.custSel === id ? null : id;
          draw();
        }));
        syncBar();
        const letters = [...new Set(list.map((c) => c.user[0].toUpperCase()))];
        $("#az", root).innerHTML = letters.map((L) => `<button data-az="${L}">${L}</button>`).join("");
        $$("[data-az]", root).forEach((b) => b.addEventListener("click", () => { const hd = $(`#L-${b.dataset.az}`, root); if (hd) hd.scrollIntoView({ block: "start", behavior: "smooth" }); }));
        const total = fixed ? fixed[2] : tab === "all" ? P.counts.customers : tab === "active" ? P.counts.active : tab === "inactive" ? P.counts.inactive : 0;
        $("#note", root).textContent = list.length && total > list.length ? `Showing ${list.length} of ${total} in this demo` : "";
      };
      $$("[data-tab]", root).forEach((b) => b.addEventListener("click", () => {
        tab = b.dataset.tab;
        $$("[data-tab]", root).forEach((x) => { const on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-selected", on); });
        draw();
      }));
      q.addEventListener("input", draw);
      $("[data-new]", root).addEventListener("click", () => go("createCustomer"));
      bindNav(root, "");
      draw();
      if (state.custNew) {
        const card = $(`[data-cid="${state.custNew}"]`, root);
        state.custNew = null;
        if (card) { card.classList.add("sel", "flash"); setTimeout(() => card.scrollIntoView({ block: "center" }), 420); }
      }
      if (focus) setTimeout(() => q.focus(), 420);
      return root;
    },

    /* ---- Create Customer (General Information) ---- */
    createCustomer() {
      const F = [
        ["bName", "Name", "text", true, 'maxlength="40" autocomplete="off"'],
        ["bMob", "Mobile", "tel", true, 'inputmode="numeric" maxlength="10" autocomplete="off"'],
        ["bUser", "User Name", "text", true, 'maxlength="30" autocomplete="off" autocapitalize="none"'],
        ["bEmail", "Email", "email", false, 'autocomplete="off"'],
        ["bTel", "Telephone", "tel", false, 'inputmode="numeric" maxlength="12"'],
        ["bCaf", "CAF Number", "text", false, 'maxlength="20"'],
        ["bGst", "GST Number", "text", false, 'maxlength="15" autocapitalize="characters"'],
        ["bAadhaar", "Aadhaar Card Number", "text", false, 'inputmode="numeric" maxlength="14"'],
        ["bAddr", "Installation Address", "text", false, 'maxlength="80"'],
      ];
      const root = el(`
        <section class="app" data-screen="create-customer">
          ${subHead("Create Customer")}
          <div class="scroll pad">
            <div class="card form-sec">
              <h5 class="step">${I.check}General Information</h5>
              <label class="fl"><small>Title</small><select id="bTitle">${["Mr", "Mrs", "Ms", "Dr"].map((t) => `<option>${t}</option>`).join("")}</select></label>
              ${F.map(([id, l, type, req, attrs]) => `
                <label class="fl${id === "bMob" ? " with-ic" : ""}"><small>${l}${req ? " *" : ""}</small>
                  <input id="${id}" type="${type}" ${attrs} placeholder="${l}" />
                  ${id === "bMob" ? `<button type="button" class="in-ic" data-toast="Pick from contacts (demo)" aria-label="Pick from contacts">${I.phone}</button>` : ""}
                </label>`).join("")}
              <p class="hint" id="cerr"></p>
              <button class="btn" id="bSave"><span class="lbl">Save</span></button>
            </div>
            <p class="more-note">Demo • The customer is kept only in this browser tab</p>
          </div>
        </section>`);
      const v = (id) => $("#" + id, root);
      const err = $("#cerr", root), btn = $("#bSave", root);
      const fail = (id, msg) => { const i = v(id); shake(i.closest(".fl")); err.textContent = msg; err.className = "hint err"; toast(msg, "error"); i.focus(); };
      digitsOnly(v("bMob"), 10);
      digitsOnly(v("bTel"), 12);
      v("bAadhaar").addEventListener("input", (e) => { const d = e.target.value.replace(/\D/g, "").slice(0, 12); e.target.value = d.replace(/(\d{4})(?=\d)/g, "$1 "); });
      v("bGst").addEventListener("input", (e) => { e.target.value = e.target.value.toUpperCase().replace(/[^0-9A-Z]/g, "").slice(0, 15); });
      v("bUser").addEventListener("input", (e) => { e.target.value = e.target.value.toLowerCase().replace(/[^a-z0-9._-]/g, ""); });
      btn.addEventListener("click", async () => {
        if (btn.classList.contains("loading")) return;
        const name = v("bName").value.trim(), mob = v("bMob").value, user = v("bUser").value.trim();
        const email = v("bEmail").value.trim(), gst = v("bGst").value, aad = v("bAadhaar").value.replace(/\s/g, "");
        if (name.length < 2) return fail("bName", "Enter the customer name");
        if (!isMobile(mob)) return fail("bMob", "Enter a valid 10-digit mobile number");
        if (!/^[a-z0-9._-]{4,30}$/.test(user)) return fail("bUser", "User Name: 4–30 letters, numbers, . _ -");
        if (D.customers.some((c) => c.user === user)) return fail("bUser", "This User Name is already taken");
        if (email && !isEmail(email)) return fail("bEmail", "Enter a valid email");
        if (gst && gst.length !== 15) return fail("bGst", "GST Number must be 15 characters");
        if (aad && aad.length !== 12) return fail("bAadhaar", "Aadhaar Card Number must be 12 digits");
        err.textContent = "";
        setLoading(btn, true);
        await wait(1000);
        setLoading(btn, false);
        const c = {
          id: Math.max(0, ...D.customers.map((x) => x.id)) + 1,
          name, title: v("bTitle").value, user, mobile: mob, status: "new", online: false, ott: false,
          plan: "—", expiry: new Date(Date.now() + 30 * 864e5), email: email || "—",
          activated: new Date(), balance: "0.00", address: v("bAddr").value.trim() || "—", mac: "Not bound",
          docs: [["Aadhaar Card", !!aad], ["Address Proof", false], ["Photo", false], ["CAF Form", !!v("bCaf").value.trim()]], items: [],
        };
        D.customers.push(c);
        OFFICE.counts.customers += 1;
        state.custNew = c.id;
        successSheet("Customer created", `${esc(c.title)} ${esc(name)}<br/>User Name: <b>${esc(user)}</b> · Mobile: ${mob}`, "Done", () => { closeSheet(); back(); },
          `<button class="btn ghost" id="cRe">Recharge a plan now</button>`);
        $("#cRe").addEventListener("click", () => { closeSheet(); stack.pop(); history.replaceState({ depth: stack.length }, ""); stack.push({ name: "renew", params: { id: c.id } }); render("fwd"); });
        toast("Customer created (demo)", "success");
      });
      return root;
    },

    /* ---- Customer Details (ⓘ) + account actions ---- */
    custDetail({ id }) {
      const c = findCust(id);
      const G = [
        ["Password", [["selfcare", I.key, "Reset Selfcare"], ["access", I.key, "Reset Access"], ["number", I.phone, "Change Number"], ["email", I.mail, "Change Email ID"], ["location", I.pin, "Update Location"]]],
        ["Payment / Purchase", [["purchase", I.card, "Purchase"], ["payment", I.rupee, "Add Payment"], ["vas", I.bolt, "Add VAS Plan"]]],
        ["Others", [["mac", I.router, "MAC Reset"], ["docs", I.doc, "Document"], ["item", I.box, "Add Item"], ["device", I.device, "Device Details"]]],
      ];
      const root = el(`
        <section class="app" data-screen="customer-detail">
          ${subHead("Customer Details")}
          <div class="scroll pad" id="cdBody"></div>
          <div class="actbar">
            <button class="btn ghost sm" data-b="case">${I.ticket}Case</button>
            <button class="btn ghost sm" data-b="invoice">${I.doc}Invoice</button>
            <button class="btn sm" data-b="recharge">${I.card}Recharge</button>
          </div>
        </section>`);
      const draw = () => {
        const p = PLANS.find((x) => x.name === c.plan);
        $("#cdBody", root).innerHTML = `
          <div class="cd-head">
            <div class="av xl">${initials(c.name)}</div>
            <b>${esc(c.title)} ${esc(c.name)}</b>
            <small>${esc(c.user)} · <span class="${c.online ? "on-txt" : ""}">${c.online ? "● Online" : "Offline"}</span></small>
            ${statusBadge(c.status)}
          </div>
          <div class="card cd-stats">
            <span><small>Activation Date</small><b>${dmy(c.activated)}</b></span>
            <span><small>Balance</small><b>₹ ${money(c.balance)}</b></span>
          </div>
          <h4 class="sec-h">Internet Plan</h4>
          <div class="card cd-plan">
            <span class="tic t1">${I.wifi}</span>
            <span><b>${esc(c.plan)}</b><small>${p ? `${p.speed} · Unlimited · ₹ ${p.price}` : "No plan yet — use Recharge"}</small>
            <small>${I.calendar}${c.status === "expired" ? "Expired on" : "Valid till"} ${dmy(c.expiry)}</small></span>
          </div>
          <h4 class="sec-h">OTT Plan</h4>
          <div class="card cd-plan"><span class="tic t3">${I.play}</span><span><b>${c.ott && p ? `${p.ott} OTT Apps` : "Not subscribed"}</b><small>${c.ott && p ? `Included with ${esc(c.plan)}` : "Comes with a plan recharge"}</small></span></div>
          <h4 class="sec-h">Contact Details</h4>
          <div class="cd-contact">
            <button data-toast="Calling ${c.mobile} (demo)">${I.phone}<span>Call</span><small>${c.mobile}</small></button>
            <button data-toast="Email: ${esc(c.email)} (demo)">${I.mail}<span>Email</span><small>${esc(c.email)}</small></button>
            <button data-toast="Address: ${esc(c.address)}">${I.pin}<span>Address</span><small>${esc(c.address)}</small></button>
          </div>
          ${G.map(([h, items]) => `
            <h4 class="sec-h">${h}</h4>
            <div class="card acc-grid">${items.map(([k, ic, l]) => `<button class="acc" data-a="${k}"><span class="acc-ic">${ic}</span><span>${l}</span></button>`).join("")}</div>`).join("")}
          <span class="demo-tag">Demo • actions are simulated</span>`;
        $$("[data-a]", root).forEach((b) => b.addEventListener("click", () => ACT[b.dataset.a]()));
      };
      const ACT = {
        selfcare: () => confirmSheet("Reset Selfcare", [["User", c.user], ["Send new password to", maskMobile(c.mobile)]], "Reset", () => busy("Resetting…", "Selfcare password reset and sent by SMS (demo)")),
        access: () => confirmSheet("Reset Access", [["User", c.user], ["Send new password to", maskMobile(c.mobile)]], "Reset", () => busy("Resetting…", "Access (PPPoE) password reset (demo)")),
        number: () => editSheet("Change Number", c.mobile, { type: "tel", max: 10, mode: "numeric", check: isMobile, err: "Enter a 10-digit mobile number starting with 6–9" },
          (v) => { c.mobile = v; draw(); toast("Mobile number updated (demo)", "success"); }),
        email: () => editSheet("Change Email ID", c.email === "—" ? "" : c.email, { type: "email", max: 60, mode: "email", check: isEmail, err: "Enter a valid email ID" },
          (v) => { c.email = v; draw(); toast("Email ID updated (demo)", "success"); }),
        location: () => editSheet("Update Location", c.address === "—" ? "" : c.address, { max: 80, check: (v) => v.length >= 5, err: "Enter at least 5 characters", hint: "Installation address or landmark" },
          (v) => { c.address = v; draw(); toast("Location updated (demo)", "success"); }),
        purchase: () => pickSheet("Purchase Plan", PLANS.map((p) => `${p.name} — ₹ ${p.price}`), (v, i) => askRecharge(c, PLANS[i], draw)),
        payment: () => editSheet("Add Payment (₹)", "", { type: "number", max: 8, mode: "decimal", check: (v) => +v >= 1 && +v <= 50000, err: "Enter an amount between ₹1 and ₹50,000", hint: `Current balance: ₹ ${money(c.balance)}` },
          (v) => { c.balance = Math.max(0, +c.balance - +v).toFixed(2); draw(); busy("Recording payment…", `Payment of ₹ ${money(v)} added (demo)`); }),
        vas: () => pickSheet("Add VAS Plan (30 days)", D.VAS.map(([n, pr]) => `${n} — ₹ ${pr}`), (v, i) =>
          confirmSheet("Add VAS Plan", [["User", c.user], ["VAS", D.VAS[i][0]], ["Amount", `₹ ${D.VAS[i][1]}`]], "Add", () => busy("Adding VAS…", `${D.VAS[i][0]} added for 30 days (demo)`))),
        mac: () => confirmSheet("MAC Reset", [["User", c.user], ["Current MAC", c.mac]], "Reset MAC", () => { c.mac = "Not bound"; busy("Resetting MAC…", "MAC reset. Ask the customer to reconnect the router (demo)"); }),
        docs: () => openSheet(`
          <h3>Documents</h3>
          <div class="kv">${c.docs.map(([n, ok]) => `<span><small>${esc(n)}</small><b class="${ok ? "ok-txt" : "warn-txt"}">${ok ? "Verified" : "Pending"}</b></span>`).join("")}</div>
          <button class="btn" id="dUp">${I.plus}Upload document</button>
          <button class="btn ghost" data-x>Close</button>`, (sh) => {
          $("[data-x]", sh).addEventListener("click", closeSheet);
          $("#dUp", sh).addEventListener("click", () => {
            const pending = c.docs.filter((d) => !d[1]).map((d) => d[0]);
            if (!pending.length) { toast("All documents are already verified"); return; }
            pickSheet("Upload which document?", pending, (n) => { c.docs.find((d) => d[0] === n)[1] = true; busy("Uploading…", `${n} uploaded (demo)`); });
          });
        }),
        item: () => pickSheet("Add Item", D.ITEMS, (v) => { c.items.push(v); busy("Adding item…", `${v} added to the account (demo)`); }),
        device: () => openSheet(`
          <h3>Device Details</h3>
          <div class="kv">
            <span><small>Device</small><b>ONT · INDINET-ONT-200</b></span>
            <span><small>Serial No</small><b>INONT${String(c.mobile).slice(-6)}</b></span>
            <span><small>MAC</small><b>${esc(c.mac)}</b></span>
            <span><small>Status</small><b>${c.online ? "Online" : "Offline"}</b></span>
            ${c.items.length ? `<span><small>Items added</small><b>${c.items.map(esc).join(", ")}</b></span>` : ""}
          </div>
          <span class="demo-tag">Demo device</span>
          <button class="btn ghost" data-x>Close</button>`, (sh) => $("[data-x]", sh).addEventListener("click", closeSheet)),
      };
      $('[data-b="recharge"]', root).addEventListener("click", () => go("renew", { id: c.id }));
      $('[data-b="invoice"]', root).addEventListener("click", () => openInvoice(c));
      $('[data-b="case"]', root).addEventListener("click", () => go("newCase", { user: c.user }));
      draw();
      return root;
    },

    /* ---- Package Renew (Recharge) ---- */
    renew({ id }) {
      const c = findCust(id);
      const COLORS = [["#1fa8f0", "#0d47c2"], ["#0d47c2", "#0b1e6e"], ["#f6b41c", "#e07b12"], ["#16b39a", "#1fa8f0"], ["#6a4fd8", "#0d47c2"], ["#e0a218", "#0d47c2"]];
      const root = el(`
        <section class="app" data-screen="renew">
          ${subHead("Package Renew", "", `Choose a plan for ${esc(c.user)}`)}
          <div class="scroll pad">
            <div class="wallet-strip">${I.wallet}<span>Wallet balance</span><b>₹ <span id="wb">${money(OFFICE.wallet)}</span></b></div>
            <div class="list">
              ${PLANS.map((p, k) => `
                <div class="plan" style="--pc1:${COLORS[k][0]};--pc2:${COLORS[k][1]}">
                  <div class="plan-top">
                    <span class="plan-ic">${I.wifi}</span>
                    <span class="plan-name"><b>₹ ${p.price}</b><small>${p.name}</small></span>
                    <span class="plan-sp">${p.speed}</span>
                  </div>
                  <small class="plan-l">Unlimited data · ${p.days} days${p.name === c.plan ? " · <b>Current plan</b>" : ""}</small>
                  <small class="plan-l">${I.play}${p.ott} OTT Apps included</small>
                  <button class="plan-btn" data-plan="${k}">Subscribe Now ${I.chev}</button>
                </div>`).join("")}
            </div>
            <p class="more-note">Demo • The amount is taken from your wallet (simulated)</p>
          </div>
        </section>`);
      $$("[data-plan]", root).forEach((b) => b.addEventListener("click", () => askRecharge(c, PLANS[+b.dataset.plan], () => { $("#wb", root).textContent = money(OFFICE.wallet); }, true)));
      return root;
    },

    /* ---- Available Plan ---- */
    plans() {
      const root = el(`
        <section class="app" data-screen="plans">
          ${subHead("Available Plan")}
          <div class="scroll pad"><div class="list">
            ${PLANS.map((p) => `
              <div class="card plan-row">
                <span class="tic t1">${I.wifi}</span>
                <span><b>${p.name}</b><small>${p.speed} · Unlimited data · ${p.days} days</small><small>${I.play}${p.ott} OTT apps included</small></span>
                <span class="price">₹ ${p.price}</span>
              </div>`).join("")}
          </div><p class="more-note">Demo plans and prices</p></div>
        </section>`);
      return root;
    },

    /* ---- Wallet Top Up + Transaction History ---- */
    topup() {
      const sess = state.session || {};
      let show = "all";
      const root = el(`
        <section class="app" data-screen="topup">
          ${subHead("Wallet Top Up")}
          <div class="scroll pad">
            <div class="bal-card"><small>Wallet balance</small><b>₹ <span id="bal">${money(OFFICE.wallet)}</span></b>${I.wallet}</div>
            <div class="card form-sec">
              <label class="fl"><small>Enter Email</small><input id="email" type="email" value="${esc(OFFICE.email)}" autocomplete="email" /></label>
              <label class="fl"><small>Mobile Number</small><input id="mob" type="tel" inputmode="numeric" maxlength="10" value="${esc(sess.mobile || DEMO_MOBILE)}" /></label>
              <label class="fl"><small>Enter Amount</small><input id="amt" type="text" inputmode="decimal" placeholder="₹ 0.00" /></label>
              <div class="quick">${[500, 1000, 2000, 5000].map((n) => `<button class="chip" data-q="${n}">+ ₹${n.toLocaleString("en-IN")}</button>`).join("")}</div>
              <p class="hint" id="err"></p>
              <button class="btn" id="pay"><span class="lbl">Pay Now</span></button>
              <p class="pg-hint">${I.lock}Secure payment on Indinet Pay · UPI, Card, Net Banking, Wallets</p>
            </div>
            <h4 class="sec-h">Transaction History</h4>
            <div class="radios" role="radiogroup" aria-label="Show">
              ${[["all", "All"], ["success", "Success"], ["fail", "Fail"]].map(([k, l]) => `<button role="radio" data-show="${k}" class="${k === "all" ? "on" : ""}" aria-checked="${k === "all"}"><i></i>${l}</button>`).join("")}
            </div>
            <div class="list" id="list"></div>
          </div>
        </section>`);
      const email = $("#email", root), mob = $("#mob", root), amt = $("#amt", root), err = $("#err", root), btn = $("#pay", root);
      const fail = (input, msg) => { shake(input.closest(".fl")); err.textContent = msg; err.className = "hint err"; toast(msg, "error"); input.focus(); };
      const draw = () => {
        const list = D.txns.filter((t) => show === "all" || t.status === show);
        $("#list", root).innerHTML = list.length
          ? list.map((t) => `
            <div class="card txn">
              <span class="tic ${t.status === "success" ? "t4" : "t5"}">${t.status === "success" ? I.check : I.x}</span>
              <span><b>₹ ${money(t.amount)}</b><small>${stamp(t.at)}</small><small>${t.id}${t.method ? ` · ${esc(t.method)}` : ""}</small></span>
              <em class="badge ${t.status === "success" ? "st-active" : "st-suspended"}">${t.status === "success" ? "Success" : "Fail"}</em>
            </div>`).join("")
          : `<p class="more-note">No ${show === "all" ? "" : show === "success" ? "successful " : "failed "}transactions</p>`;
      };
      digitsOnly(mob, 10);
      amt.addEventListener("input", () => { amt.value = amt.value.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1").replace(/(\.\d{2}).+/, "$1"); err.textContent = ""; });
      amt.addEventListener("keydown", (e) => { if (e.key === "Enter") btn.click(); });
      $$("[data-q]", root).forEach((b) => b.addEventListener("click", () => { amt.value = String((parseFloat(amt.value) || 0) + +b.dataset.q); err.textContent = ""; }));
      btn.addEventListener("click", async () => {
        if (btn.classList.contains("loading")) return;
        if (!isEmail(email.value.trim())) return fail(email, "Enter a valid email");
        if (!isMobile(mob.value)) return fail(mob, "Enter a valid 10-digit mobile number");
        const n = parseFloat(amt.value);
        if (!(n >= 1 && n <= 100000)) return fail(amt, "Enter an amount between ₹1 and ₹1,00,000");
        err.textContent = "";
        amt.blur();
        // Pay on the Indinet Pay gateway; the wallet is credited only after a successful payment
        payOnline({
          amount: n, purpose: "Wallet top up", payer: (state.session && state.session.emp) || "",
          onPaid: (r) => {
            OFFICE.wallet = (parseFloat(OFFICE.wallet) + n).toFixed(2);
            D.txns.unshift({ id: r.txn, amount: n, status: "success", at: r.at, method: r.method });
            return () => {
              successSheet("Payment successful", `₹ ${money(n)} added to your wallet.<br/>New balance: <b>₹ ${money(OFFICE.wallet)}</b><br/>${esc(r.method)} · Txn ID ${r.txn}`);
              toast("Payment successful (demo)", "success");
            };
          },
          onFail: (r) => {
            D.txns.unshift({ id: r.txn, amount: n, status: "fail", at: r.at, method: r.method });
            return () => toast("Payment failed. Nothing was added to the wallet (demo)", "error");
          },
        });
      });
      $$("[data-show]", root).forEach((b) => b.addEventListener("click", () => {
        show = b.dataset.show;
        $$("[data-show]", root).forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-checked", x === b); });
        draw();
      }));
      draw();
      return root;
    },

    /* ---- OTT Commission (date range → entries) ---- */
    commission() {
      const today = new Date();
      const from0 = new Date(today.getTime() - 30 * 864e5);
      const root = el(`
        <section class="app" data-screen="commission">
          ${subHead("OTT Commission")}
          <div class="dates">
            <label class="date">${I.calendar}<span id="fromTxt">${dmy(from0)}</span><input id="from" type="date" value="${isoDay(from0)}" max="${isoDay(today)}" aria-label="From date" /></label>
            <label class="date">${I.calendar}<span id="toTxt">${dmy(today)}</span><input id="to" type="date" value="${isoDay(today)}" max="${isoDay(today)}" aria-label="To date" /></label>
            <button class="go-btn" id="go" aria-label="Search">${I.search}</button>
          </div>
          <div class="scroll pad"><div class="sum" id="sum"></div><div class="list" id="list"></div><p class="more-note" id="note"></p></div>
        </section>`);
      const from = $("#from", root), to = $("#to", root);
      const parse = (v) => { const [y, m, d] = v.split("-").map(Number); return new Date(y, m - 1, d); };
      [[from, "#fromTxt"], [to, "#toTxt"]].forEach(([inp, txt]) => {
        inp.addEventListener("change", () => { if (inp.value) $(txt, root).textContent = dmy(parse(inp.value)); });
        inp.addEventListener("click", () => { try { inp.showPicker(); } catch (e) { /* older browsers */ } });
      });
      const draw = () => {
        if (!from.value || !to.value) return;
        const a = parse(from.value), b = new Date(parse(to.value).getTime() + 864e5 - 1);
        if (a > b) { toast("From date must be before To date", "error"); return; }
        const list = D.commission.filter((c) => c.at >= a && c.at <= b);
        const total = list.reduce((n, c) => n + c.amount, 0);
        $("#sum", root).innerHTML = `<div class="card sum-card"><span><small>Total commission</small><b>₹ ${money(total)}</b></span><span><small>Entries</small><b>${list.length}</b></span></div>`;
        $("#list", root).innerHTML = list.length
          ? list.map((c) => `
            <div class="card comm">
              <div class="comm-h"><b class="${c.amount > 0 ? "ok-txt" : "muted"}">₹ ${c.amount.toFixed(1)}</b><span>${stamp(c.at)}</span></div>
              <p><span>Type</span><b>${c.type}</b></p>
              <p><span>Total transaction amount</span><b>₹ ${c.total.toFixed(1)}</b></p>
              <p><span>Opening wallet</span><b>₹ ${c.opening.toFixed(1)}</b></p>
              <p><span>Closing wallet</span><b>₹ ${c.closing.toFixed(1)}</b></p>
            </div>`).join("")
          : `<div class="empty">${I.calendar}<b>No commission found</b><p>Try a different date range.</p></div>`;
        $("#note", root).textContent = list.length ? `${list.length} entr${list.length === 1 ? "y" : "ies"} from ${dmy(a)} to ${dmy(parse(to.value))}` : "";
      };
      $("#go", root).addEventListener("click", draw);
      draw();
      return root;
    },

    /* ---- Subscriber / Business Report ---- */
    report() {
      const C = OFFICE.counts;
      const st = [["active", "Active", C.active], ["online", "Online", C.online], ["expired", "Expired", C.expired], ["inactive", "Inactive", C.inactive]];
      const max = Math.max(...st.map((x) => x[2]));
      const byPlan = PLANS.map((p) => [p.name.replace("INDINET_", ""), D.customers.filter((c) => c.plan === p.name).length]);
      const pmax = Math.max(1, ...byPlan.map((x) => x[1]));
      const cs = ["open", "wip", "done"].map((k) => [CASE_STATUS[k], D.cases.filter((c) => c.status === k).length, k]);
      const csTot = Math.max(1, cs.reduce((n, x) => n + x[1], 0));
      const renewals = D.txns.filter((t) => t.status === "success").reduce((n, t) => n + t.amount, 0);
      const root = el(`
        <section class="app" data-screen="report">
          ${subHead("Subscriber Report", "", esc(OFFICE.name))}
          <div class="scroll pad">
            <div class="kpis">
              <div class="card kpi"><small>Total customers</small><b>${C.customers}</b></div>
              <div class="card kpi"><small>Expiring in 7 days</small><b>${expiring(7).length}</b></div>
              <div class="card kpi"><small>Open cases</small><b>${cs[0][1] + cs[1][1]}</b></div>
              <div class="card kpi"><small>Wallet top ups</small><b>₹ ${money(renewals)}</b></div>
            </div>
            <h4 class="sec-h">Customers by status</h4>
            <div class="card bars">${st.map(([k, l, n]) => `<button class="bar" data-view="${k}"><span>${l}</span><i><em class="b-${k}" style="width:${Math.max(2, (n / max) * 100)}%"></em></i><b>${n}</b></button>`).join("")}</div>
            <h4 class="sec-h">Customers by plan <small>(demo sample)</small></h4>
            <div class="card bars">${byPlan.map(([l, n]) => `<div class="bar"><span>${l}</span><i><em class="b-plan" style="width:${Math.max(2, (n / pmax) * 100)}%"></em></i><b>${n}</b></div>`).join("")}</div>
            <h4 class="sec-h">Cases</h4>
            <div class="card stackbar"><div class="sb">${cs.map(([l, n, k]) => `<i class="cs-${k}" style="flex:${n || 0.001}"></i>`).join("")}</div>
              <div class="sb-legend">${cs.map(([l, n, k]) => `<span><i class="cs-${k}"></i>${l} <b>${n}</b> <small>(${Math.round((n / csTot) * 100)}%)</small></span>`).join("")}</div>
            </div>
            <button class="btn ghost" data-toast="Report download (demo)">${I.doc}Download report</button>
          </div>
        </section>`);
      $$("[data-view]", root).forEach((b) => b.addEventListener("click", () => go("customers", { view: b.dataset.view })));
      return root;
    },

    /* ---- Indinet Pay: simulated payment gateway ----
       Real app: create the order on the server → open the payment provider's checkout → verify the payment on the server.
       Params: amount, purpose, order, payer, method ("upi" | "card" | "nb" | "wallet"), upiMode ("id" | "qr"),
       onPaid(res) / onFail(res): called just before going back; each may return a function that runs once the app
       screen is back (e.g. to show a success sheet). res = { ok, txn, method, amount, order, at }. */
    payGateway({ amount = 0, purpose = "", order = "", payer = "", method: m0 = "upi", upiMode: u0 = "id", onPaid, onFail }) {
      const BANKS = ["State Demo Bank", "Demo National Bank", "Demo City Bank", "Demo Co-op Bank", "Demo Gramin Bank", "Demo Union Bank"];
      const WALLETS = ["Demo Wallet", "Demo Pay Wallet", "Demo Cash Wallet"];
      const M = [["upi", I.bolt, "UPI", "UPI ID or QR code"], ["card", I.card, "Credit / Debit Card", "Visa, Mastercard, RuPay"],
        ["nb", I.globe, "Net Banking", "All major banks"], ["wallet", I.wallet, "Wallets", "Pay with a wallet"]];
      const BODY = {
        upi: `
          <div class="seg sm" role="radiogroup" aria-label="UPI option">
            <button role="radio" data-upim="id">UPI ID</button><button role="radio" data-upim="qr">QR code</button>
          </div>
          <div id="upiId">
            <label class="fl" id="wUpi"><small>UPI ID</small><input id="pgUpi" placeholder="name@bank" autocomplete="off" autocapitalize="none" spellcheck="false" /></label>
            <div class="pg-chips">${["@okdemo", "@ybldemo", "@paydemo"].map((a) => `<button class="chip" data-upi="${a}">${a}</button>`).join("")}</div>
          </div>
          <div id="upiQr" class="pg-qr">${qrSVG(order)}<b>₹ ${money(amount)}</b><small>Ask the customer to scan with any UPI app, then tap the button below</small></div>`,
        card: `
          <label class="fl" id="wCn"><small>Card number</small><input id="pgCn" inputmode="numeric" maxlength="19" value="4111 1111 1111 1111" autocomplete="off" /></label>
          <div class="pg-2">
            <label class="fl" id="wEx"><small>Expiry (MM/YY)</small><input id="pgEx" inputmode="numeric" maxlength="5" value="12/30" autocomplete="off" /></label>
            <label class="fl" id="wCvv"><small>CVV</small><input id="pgCvv" type="password" inputmode="numeric" maxlength="3" placeholder="•••" autocomplete="off" /></label>
          </div>
          <label class="fl" id="wNm"><small>Name on card</small><input id="pgNm" maxlength="30" value="INDINET DEMO" autocomplete="off" /></label>
          <small class="pg-mini">Demo test card is filled in. Enter any 3-digit CVV. The bank OTP is ${DEMO_OTP}.</small>`,
        nb: `<div class="pg-chips">${BANKS.map((b) => `<button class="chip" data-bank="${b}">${b}</button>`).join("")}</div>`,
        wallet: `<div class="pg-chips">${WALLETS.map((b) => `<button class="chip" data-wal="${b}">${b}</button>`).join("")}</div>`,
      };
      let method = M.some((x) => x[0] === m0) ? m0 : "upi", upiMode = u0 === "qr" ? "qr" : "id", outcome = "success", finished = false;
      const pick = { bank: "", wal: "" };
      const root = el(`
        <section class="app pg" data-screen="pay-gateway">
          <header class="top pg-top">
            <button class="ic-btn" data-pg="cancel" aria-label="Cancel payment">${I.x}</button>
            <span class="top-t pg-brand"><h2>Indinet <em>Pay</em></h2><small>${I.lock}Secure checkout · demo</small></span>
            <span class="pg-timer" id="pgT" title="Time left to pay">10:00</span>
          </header>
          <div class="scroll pad">
            <div class="card pg-merch">
              <span class="pg-logo"><img src="assets/img/mark.png" alt="" /></span>
              <span class="pg-info"><b>Indinet Broadband</b><small>${esc(purpose)}</small><small>Order ${esc(order)}${payer ? ` · ${esc(payer)}` : ""}</small></span>
              <span class="pg-amt"><small>Amount</small><b>₹ ${money(amount)}</b></span>
            </div>
            <h4 class="sec-h">Choose a payment method</h4>
            <div class="pg-methods">
              ${M.map(([k, ic, l, d]) => `
                <div class="card pg-m" data-m="${k}">
                  <button class="pg-mh" data-pick="${k}" aria-expanded="false"><span class="tic t2">${ic}</span><span class="pg-mt"><b>${l}</b><small>${d}</small></span><i class="pg-radio"></i></button>
                  <div class="pg-mb">${BODY[k]}</div>
                </div>`).join("")}
            </div>
            <div class="pg-demo">
              <span><b>Demo result</b><small>Pick what the bank answers</small></span>
              <div class="seg sm" role="radiogroup" aria-label="Demo result">
                <button role="radio" data-out="success">${I.check}Success</button><button role="radio" data-out="fail">${I.x}Failure</button>
              </div>
            </div>
            <p class="hint err" id="pgErr"></p>
            <p class="pg-note">${I.shield}<span>Simulated gateway. No money is charged and no details leave this phone.</span></p>
          </div>
          <div class="actbar"><button class="btn" id="pgPay"></button></div>
          <div class="pg-res" id="pgRes" hidden></div>
        </section>`);
      const err = $("#pgErr", root), payBtn = $("#pgPay", root), res = $("#pgRes", root);
      const radio = (attr, val) => $$(`[data-${attr}]`, root).forEach((b) => { const on = b.dataset[attr] === val; b.classList.toggle("on", on); b.setAttribute("aria-checked", on); });
      const syncBtn = () => { payBtn.innerHTML = method === "upi" && upiMode === "qr" ? `${I.refresh}Customer has paid · Verify` : `${I.lock}Pay ₹ ${money(amount)}`; };
      const setM = (k) => {
        method = k; err.textContent = "";
        $$(".pg-m", root).forEach((m) => { const on = m.dataset.m === k; m.classList.toggle("on", on); $(".pg-mh", m).setAttribute("aria-expanded", on); });
        syncBtn();
      };
      const setUpi = (m) => { upiMode = m; radio("upim", m); $("#upiId", root).hidden = m !== "id"; $("#upiQr", root).hidden = m !== "qr"; err.textContent = ""; syncBtn(); };
      $$("[data-pick]", root).forEach((b) => b.addEventListener("click", () => setM(b.dataset.pick)));
      $$("[data-upim]", root).forEach((b) => b.addEventListener("click", () => setUpi(b.dataset.upim)));
      $$("[data-out]", root).forEach((b) => b.addEventListener("click", () => { outcome = b.dataset.out; radio("out", outcome); }));
      $$("[data-upi]", root).forEach((b) => b.addEventListener("click", () => { $("#pgUpi", root).value = "indinet.demo" + b.dataset.upi; err.textContent = ""; }));
      const chips = (attr, key) => $$(`[data-${attr}]`, root).forEach((b) => b.addEventListener("click", () => {
        $$(`[data-${attr}]`, root).forEach((x) => x.classList.toggle("on", x === b));
        pick[key] = b.dataset[attr]; err.textContent = "";
      }));
      chips("bank", "bank"); chips("wal", "wal");
      $("#pgCn", root).addEventListener("input", (e) => { e.target.value = e.target.value.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 "); });
      $("#pgEx", root).addEventListener("input", (e) => { const d = e.target.value.replace(/\D/g, "").slice(0, 4); e.target.value = d.length > 2 ? d.slice(0, 2) + "/" + d.slice(2) : d; });
      $("#pgCvv", root).addEventListener("input", (e) => { e.target.value = e.target.value.replace(/\D/g, ""); });
      setM(method); setUpi(upiMode); radio("out", outcome);

      // 10-minute payment session
      let secs = 600;
      const timer = setInterval(() => {
        if (!root.isConnected || finished) return clearInterval(timer);
        secs -= 1;
        $("#pgT", root).textContent = `${Math.floor(secs / 60)}:${p2(secs % 60)}`;
        if (secs <= 60) $("#pgT", root).classList.add("low");
        if (secs <= 0) { clearInterval(timer); fail("Payment session expired", "Time ran out before the payment was made."); }
      }, 1000);

      // Leave the gateway and hand the result to the screen that opened it
      const leave = (r) => {
        finished = true; clearInterval(timer);
        const cb = r ? (r.ok ? onPaid : onFail) : null;
        const after = cb ? cb(r) : null;
        back();
        setTimeout(() => { if (typeof after === "function") after(); }, 450);
      };
      const result = (ok, label) => ({ ok, txn: "INDP" + String(Date.now()).slice(-10), method: label, amount, order, at: new Date() });
      function fail(title, why, label = "") {
        const r = result(false, label);
        res.hidden = false;
        res.innerHTML = `<div class="fail-badge">${I.x}</div><b>${esc(title)}</b><small>${esc(why)}</small><small>Ref ${r.txn}</small>
          <div class="pg-res-btns"><button class="btn" id="pgRetry">${I.refresh}Try again</button><button class="btn ghost" id="pgBack">Back to Indinet Care</button></div>`;
        const retry = $("#pgRetry", res);
        if (secs <= 0) retry.hidden = true;
        retry.addEventListener("click", () => { res.hidden = true; res.innerHTML = ""; });
        $("#pgBack", res).addEventListener("click", () => leave(r));
      }
      // Card: 3-D Secure bank OTP step
      const bankOtp = () => new Promise((resolve) => {
        res.hidden = false;
        res.innerHTML = `
          <div class="pg-bank">${I.shield}<b>Demo Bank · 3-D Secure</b></div>
          <small>Enter the OTP sent to the card holder's phone for <b>₹ ${money(amount)}</b> to Indinet Broadband.</small>
          <label class="field pg-otp" id="bkF"><input id="bkOtp" inputmode="numeric" maxlength="${OTP_LEN}" autocomplete="one-time-code" placeholder="${"•".repeat(OTP_LEN)}" aria-label="Bank OTP" /></label>
          <small class="pg-mini">Demo OTP: <b>${DEMO_OTP}</b></small>
          <p class="hint err center" id="bkErr"></p>
          <div class="pg-res-btns"><button class="btn" id="bkGo">Submit</button><button class="btn ghost" id="bkX">Cancel</button></div>`;
        const inp = $("#bkOtp", res);
        inp.addEventListener("input", () => { inp.value = inp.value.replace(/\D/g, "").slice(0, OTP_LEN); });
        inp.addEventListener("keydown", (e) => { if (e.key === "Enter") $("#bkGo", res).click(); });
        setTimeout(() => inp.focus(), 100);
        $("#bkX", res).addEventListener("click", () => { res.hidden = true; res.innerHTML = ""; resolve(false); });
        $("#bkGo", res).addEventListener("click", () => {
          if (inp.value !== DEMO_OTP) { shake($("#bkF", res)); $("#bkErr", res).textContent = `Incorrect OTP (demo OTP is ${DEMO_OTP})`; inp.value = ""; return; }
          resolve(true);
        });
      });

      $('[data-pg="cancel"]', root).addEventListener("click", () => openSheet(`
        <div class="sheet-ic warn">${I.alert}</div>
        <h3 class="center">Cancel payment?</h3>
        <p class="sheet-p center">₹ ${money(amount)} for ${esc(purpose)} will not be paid.</p>
        <div class="btn-row"><button class="btn ghost" data-x>Continue paying</button><button class="btn danger" id="pcYes">Cancel payment</button></div>`, (sh) => {
        $("[data-x]", sh).addEventListener("click", closeSheet);
        $("#pcYes", sh).addEventListener("click", () => { closeSheet(); finished = true; clearInterval(timer); setTimeout(() => { back(); toast("Payment cancelled", "error"); }, 280); });
      }));

      payBtn.addEventListener("click", async () => {
        if (finished || payBtn.classList.contains("loading")) return;
        const bad = (msg, box) => { err.textContent = msg; if (box) shake($(box, root)); };
        let label;
        if (method === "upi" && upiMode === "id") {
          if (!/^[\w.-]{2,}@[a-z]{2,}$/i.test($("#pgUpi", root).value.trim())) return bad("Enter a valid UPI ID, e.g. name@bank", "#wUpi");
          label = "UPI";
        } else if (method === "upi") label = "UPI QR";
        else if (method === "card") {
          const cn = $("#pgCn", root).value.replace(/\s/g, ""), ex = $("#pgEx", root).value, [mm, yy] = ex.split("/").map(Number);
          if (!/^\d{16}$/.test(cn)) return bad("Enter the 16-digit card number", "#wCn");
          const now = new Date(), expOk = /^\d{2}\/\d{2}$/.test(ex) && mm >= 1 && mm <= 12 && (2000 + yy > now.getFullYear() || (2000 + yy === now.getFullYear() && mm >= now.getMonth() + 1));
          if (!expOk) return bad("Enter a valid expiry date (MM/YY)", "#wEx");
          if (!/^\d{3}$/.test($("#pgCvv", root).value)) return bad("Enter the 3-digit CVV", "#wCvv");
          if ($("#pgNm", root).value.trim().length < 2) return bad("Enter the name on the card", "#wNm");
          label = `Card •••• ${cn.slice(-4)}`;
        } else if (method === "nb") {
          if (!pick.bank) return bad("Select a bank");
          label = `Net Banking · ${pick.bank}`;
        } else {
          if (!pick.wal) return bad("Select a wallet");
          label = pick.wal;
        }
        err.textContent = "";
        if (method === "card" && !(await bankOtp())) return;
        res.hidden = false;
        res.innerHTML = `<div class="loader-ring"></div><b>${method === "upi" && upiMode === "qr" ? "Checking payment status…" : `Processing ₹ ${money(amount)}…`}</b><small>Please don't close the app (demo)</small>`;
        await wait(1600);
        if (!root.isConnected || finished) return;
        if (outcome === "fail") return fail("Payment failed", "The bank declined this payment (demo). No money was taken.", label);
        const r = result(true, label);
        res.innerHTML = `<div class="ok-badge">${I.checkBig}</div><b>Payment successful</b><small>₹ ${money(amount)} · ${esc(label)}</small><small>Transaction ID ${r.txn}</small><small class="pg-redir">Returning to Indinet Care…</small>`;
        await wait(1500);
        if (!root.isConnected || finished) return;
        leave(r);
      });
      return root;
    },

    /* ---- Staff profile (bound phone, appearance, logout) ---- */
    profile() {
      const sess = state.session || {};
      const rec = Registry.byMobile(sess.mobile) || {};
      const since = rec.at ? dmy(new Date(rec.at)) : "—";
      const root = el(`
        <section class="app" data-screen="profile">
          ${subHead("Profile")}
          <div class="scroll pad">
            <div class="card pcard">
              <div class="av xl">${initials(staffName(sess))}</div>
              <h3>${esc(staffName(sess))}</h3>
              <span class="badge st-active">${I.shield}Verified staff</span>
              <div class="kv">
                <span><small>Employee ID</small><b>${esc(sess.emp || "")}</b></span>
                <span><small>Bound mobile</small><b>${fmtMobile(sess.mobile || DEMO_MOBILE)}</b></span>
                <span><small>Bound since</small><b>${since}</b></span>
                <span><small>Office</small><b>${esc(OFFICE.name.replace("INDINET BROADBAND - ", ""))}</b></span>
                <span><small>Service</small><b>Broadband</b></span>
              </div>
            </div>
            <h4 class="sec-h">Appearance</h4>
            <div class="seg theme-seg" role="radiogroup" aria-label="Theme">
              <button role="radio" data-theme-set="light">${I.sun}Light</button>
              <button role="radio" data-theme-set="dark">${I.moon}Dark</button>
            </div>
            <div class="menu">
              <button data-m="txns">${I.card}<span>Transaction History</span>${I.chev}</button>
              <button data-m="device">${I.phone}<span>Device binding</span>${I.chev}</button>
              <button data-m="reset">${I.refresh}<span>Reset demo sign ups <small id="regN"></small></span>${I.chev}</button>
              <button class="danger" data-act="logout">${I.logout}<span>Logout</span>${I.chev}</button>
            </div>
            <p class="more-note">Indinet Care · Demo build</p>
          </div>
        </section>`);
      const syncN = () => { const n = Registry.count(); $("#regN", root).textContent = n ? `(${n})` : ""; };
      syncN();
      $$("[data-theme-set]", root).forEach((b) => {
        const on = b.dataset.themeSet === theme(); b.classList.toggle("on", on); b.setAttribute("aria-checked", on);
        b.addEventListener("click", () => setTheme(b.dataset.themeSet));
      });
      $('[data-m="txns"]', root).addEventListener("click", () => go("topup"));
      $('[data-m="device"]', root).addEventListener("click", () => openSheet(`
        <div class="sheet-ic">${I.shield}</div>
        <h3 class="center">Device binding</h3>
        <p class="sheet-p center">Employee ID <b>${esc(sess.emp)}</b> is bound to <b>${fmtMobile(sess.mobile)}</b>.<br/>Only this number receives your login OTP. To change it, contact your administrator.</p>
        <button class="btn ghost" data-x>Close</button>`, (sh) => $("[data-x]", sh).addEventListener("click", closeSheet)));
      $('[data-m="reset"]', root).addEventListener("click", () => confirmSheet("Reset demo sign ups", [["Staff signed up in this browser", String(Registry.count())], ["Kept", `${fmtMobile(DEMO_MOBILE)} · ${DEMO_EMP}`]], "Reset", () => {
        const mine = sess.mobile !== DEMO_MOBILE;
        Registry.reset();
        toast("Demo sign ups cleared", "success");
        if (mine) { state.session = null; saveSession(); reset("login", {}, "back"); } else syncN();
      }, "Removes every staff account signed up in this browser. The demo account stays."));
      return root;
    },
  };

  /* =====================================================================
     6. Sheets and flows shared by several screens
     ===================================================================== */

  // Open the Indinet Pay gateway (see SCREENS.payGateway for the options)
  function payOnline(opts) {
    closeSheet();
    const open = () => go("payGateway", Object.assign({ order: "INDO" + String(Date.now()).slice(-8) }, opts));
    if (animating) setTimeout(open, 360); else open();
  }
  // A QR-looking pattern for the UPI QR option (decorative, not a real UPI QR code)
  function qrSVG(seedText) {
    const N = 25;
    let h = 7;
    for (const ch of String(seedText)) h = (h * 31 + ch.charCodeAt(0)) % 2147483647;
    const rnd = () => ((h = (h * 48271) % 2147483647) / 2147483647);
    const finder = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
    const inFinder = (x, y) => (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9);
    let cells = "";
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!inFinder(x, y) && rnd() < 0.48) cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
    return `<svg class="qr" viewBox="-2 -2 ${N + 4} ${N + 4}" role="img" aria-label="UPI QR code (demo)"><rect x="-2" y="-2" width="${N + 4}" height="${N + 4}" fill="#fff"/><g fill="#0b1e6e">${finder(0, 0)}${finder(N - 7, 0)}${finder(0, N - 7)}${cells}</g></svg>`;
  }

  // Recharge a customer from the wallet or online (Package Renew / Purchase)
  function askRecharge(c, p, after, backAfter = false) {
    openSheet(`
      <h3>Confirm recharge</h3>
      <div class="kv">
        <span><small>Customer</small><b>${esc(c.user)}</b></span>
        <span><small>Plan</small><b>${p.name}</b></span>
        <span><small>Speed / Validity</small><b>${p.speed} · ${p.days} days</b></span>
        <span><small>Wallet balance</small><b>₹ ${money(OFFICE.wallet)}</b></span>
        <span class="tot"><small>Amount</small><b>₹ ${p.price}</b></span>
      </div>
      <button class="btn" id="payPlan">${I.wallet}Pay ₹ ${p.price} from wallet</button>
      <button class="btn ghost" id="payOn">${I.card}Pay online · UPI / Card / Net Banking</button>
      <button class="btn ghost" data-x>Cancel</button>`, (sh) => {
      $("[data-x]", sh).addEventListener("click", closeSheet);
      const apply = (fromWallet) => {
        const from = Math.max(Date.now(), c.expiry.getTime());
        if (fromWallet) OFFICE.wallet = (+OFFICE.wallet - p.price).toFixed(2);
        Object.assign(c, { plan: p.name, planAt: new Date(), expiry: new Date(from + p.days * 864e5), lastPrice: p.price,
          status: c.status === "new" ? "new" : "active", ott: true });
        if (after) after();
      };
      const showOk = (paid) => {
        successSheet("Recharge successful",
          `${esc(c.user)} is now on <b>${p.name}</b> (₹ ${p.price}).<br/>Valid till ${dmy(c.expiry)} · Status: ${CUST_STATUS[c.status]}<br/>${paid}`,
          "Done", () => { closeSheet(); if (backAfter) back(); },
          `<button class="btn ghost" id="rcInv">View invoice</button>`);
        $("#rcInv").addEventListener("click", () => openInvoice(c));
        toast("Recharge successful (demo)", "success");
      };
      const online = () => payOnline({
        amount: p.price, purpose: `Recharge ${p.name}`, payer: c.user,
        onPaid: (r) => { apply(false); return () => showOk(`Paid online · ${esc(r.method)}<br/>Txn ID ${r.txn}`); },
        onFail: () => () => toast("Payment failed. The plan was not recharged (demo)", "error"),
      });
      $("#payOn", sh).addEventListener("click", online);
      $("#payPlan", sh).addEventListener("click", async () => {
        if (+OFFICE.wallet < p.price) {
          openSheet(`
            <div class="sheet-ic warn">${I.wallet}</div>
            <h3 class="center">Low wallet balance</h3>
            <p class="sheet-p center">You need ₹ ${money(p.price)} but the wallet has ₹ ${money(OFFICE.wallet)}.<br/>Top up the wallet, then recharge again.</p>
            <button class="btn" id="lwT">Top Up wallet</button>
            <button class="btn ghost" id="lwO">${I.card}Pay ₹ ${p.price} online instead</button>
            <button class="btn ghost" data-x>Cancel</button>`, (s2) => {
            $("[data-x]", s2).addEventListener("click", closeSheet);
            $("#lwO", s2).addEventListener("click", online);
            $("#lwT", s2).addEventListener("click", () => go("topup"));
          });
          return;
        }
        closeSheet();
        showLoader("Processing recharge…");
        await wait(1100);
        hideLoader();
        apply(true);
        showOk(`Paid from wallet · Balance ₹ ${money(OFFICE.wallet)}`);
      });
    });
  }

  // Customer → Invoice (current plan)
  function openInvoice(c) {
    const p = PLANS.find((x) => x.name === c.plan);
    if (!p) { toast("No invoice yet — recharge a plan first", "error"); return; }
    const amt = c.lastPrice || p.price;
    const gst = +(amt * 0.18 / 1.18).toFixed(2);
    const at = c.planAt || new Date(c.expiry.getTime() - p.days * 864e5);
    openSheet(`
      <h3>Invoice</h3>
      <div class="kv">
        <span><small>Invoice No</small><b>INDINV${String(c.mobile).slice(-6)}${p2(at.getDate())}</b></span>
        <span><small>Date</small><b>${stamp(at)}</b></span>
        <span><small>Customer</small><b>${esc(c.title)} ${esc(c.name)}</b></span>
        <span><small>User Name</small><b>${esc(c.user)}</b></span>
        <span><small>Plan</small><b>${p.name} (${p.speed}, ${p.days} days)</b></span>
        <span><small>Amount (excl. GST)</small><b>₹ ${money(amt - gst)}</b></span>
        <span><small>GST 18%</small><b>₹ ${money(gst)}</b></span>
        <span class="tot"><small>Total</small><b>₹ ${money(amt)}</b></span>
      </div>
      <span class="demo-tag">Demo invoice • Not a tax document</span>
      <div class="btn-row"><button class="btn ghost" data-toast="Invoice shared on WhatsApp / SMS (demo)">Share</button><button class="btn" data-toast="Invoice download (demo)">Download PDF</button></div>
      <button class="btn ghost" data-x>Close</button>`, (sh) => $("[data-x]", sh).addEventListener("click", closeSheet));
  }

  // Case → eye: details + Assign to me / Start work / Mark completed
  function openCaseSheet(c, redraw) {
    if (!c) return;
    const acts = !c.assigned ? `<button class="btn" id="csA">Assign to me</button>`
      : c.status === "open" ? `<button class="btn" id="csW">Start work (Work In Progress)</button>`
      : c.status === "wip" ? `<button class="btn" id="csD">Mark Completed</button>` : "";
    openSheet(`
      <h3>${c.id}</h3>
      <div class="kv">
        <span><small>Customer</small><b>${esc(c.cust)}</b></span>
        <span><small>User Name</small><b>${esc(c.user)}</b></span>
        ${c.type ? `<span><small>Type</small><b>${esc(c.type)}</b></span>` : ""}
        <span><small>Category</small><b>${esc(c.cat)}</b></span>
        ${c.remarks ? `<span><small>Remarks</small><b>${esc(c.remarks)}</b></span>` : ""}
        <span><small>Created</small><b>${stamp(c.at)}</b></span>
        <span><small>Assigned to</small><b>${c.assigned ? esc(c.to) : "Not assigned"}</b></span>
        <span class="tot"><small>Status</small><b>${CASE_STATUS[c.status]}</b></span>
      </div>
      ${acts}
      <button class="btn ghost" data-x>Close</button>`, (sh) => {
      const done = (msg) => { closeSheet(); redraw(); toast(msg, "success"); };
      $("[data-x]", sh).addEventListener("click", closeSheet);
      const a = $("#csA", sh), w = $("#csW", sh), d = $("#csD", sh);
      const me = state.session ? `You (${state.session.emp})` : "You";
      if (a) a.addEventListener("click", () => { Object.assign(c, { assigned: true, mine: true, to: me }); done("Case assigned to you (demo)"); });
      if (w) w.addEventListener("click", () => { c.status = "wip"; done("Case is Work In Progress (demo)"); });
      if (d) d.addEventListener("click", () => { c.status = "done"; done("Case completed (demo)"); });
    });
  }

  // Home → Payment: collect a payment from a customer
  function openCollectPayment() {
    const users = [...D.customers].sort((a, b) => a.user.localeCompare(b.user));
    openSheet(`
      <h3>Collect Payment</h3>
      <div class="form-sec flat">
        <label class="fl" id="pU"><small>User Name *</small><input id="pUser" list="pUsers" maxlength="30" autocomplete="off" autocapitalize="none" placeholder="Customer user name" /></label>
        <datalist id="pUsers">${users.map((c) => `<option value="${esc(c.user)}">${esc(c.name)}</option>`).join("")}</datalist>
        <p class="who" id="pWho" hidden></p>
        <label class="fl" id="pA"><small>Amount (₹) *</small><input id="pAmt" inputmode="decimal" maxlength="8" placeholder="0.00" /></label>
        <div class="seg sm" role="radiogroup" aria-label="Payment mode">${["Cash", "UPI", "Card", "Cheque"].map((m, i) => `<button role="radio" data-pm="${m}" class="${i ? "" : "on"}" aria-checked="${!i}">${m}</button>`).join("")}</div>
        <p class="hint" id="pMode">Cash: record the payment now.</p>
        <p class="hint err" id="pErr"></p>
      </div>
      <div class="btn-row"><button class="btn ghost" data-x>Cancel</button><button class="btn" id="pGo">Collect</button></div>`, (sh) => {
      let mode = "Cash";
      const u = $("#pUser", sh), a = $("#pAmt", sh);
      const find = () => D.customers.find((c) => c.user.toLowerCase() === u.value.trim().toLowerCase());
      u.addEventListener("input", () => {
        const c = find(), who = $("#pWho", sh);
        who.hidden = !c;
        if (c) { who.innerHTML = `${I.check}${esc(c.name)} · Balance ₹ ${money(c.balance)}`; if (+c.balance > 0 && !a.value) a.value = c.balance; }
      });
      a.addEventListener("input", () => { a.value = a.value.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1"); });
      $$("[data-pm]", sh).forEach((b) => b.addEventListener("click", () => {
        mode = b.dataset.pm;
        $$("[data-pm]", sh).forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-checked", x === b); });
        const online = mode === "UPI" || mode === "Card";
        $("#pMode", sh).textContent = online ? `${mode}: the customer pays on Indinet Pay${mode === "UPI" ? " (scan the QR code)" : ""}.` : `${mode}: record the payment now.`;
        $("#pGo", sh).textContent = online ? "Continue to pay" : "Collect";
      }));
      $("[data-x]", sh).addEventListener("click", closeSheet);
      $("#pGo", sh).addEventListener("click", async () => {
        const c = find(), n = parseFloat(a.value), err = $("#pErr", sh);
        if (!c) { shake($("#pU", sh)); err.textContent = "Pick a customer user name from the list"; return; }
        if (!(n >= 1 && n <= 50000)) { shake($("#pA", sh)); err.textContent = "Enter an amount between ₹1 and ₹50,000"; return; }
        const receipt = () => `Receipt RCPT${String(Date.now()).slice(-8)} sent by SMS to ${maskMobile(c.mobile)}.`;
        if (mode === "UPI" || mode === "Card") {
          payOnline({
            amount: n, purpose: `Payment from ${c.user}`, payer: c.name, method: mode === "UPI" ? "upi" : "card", upiMode: "qr",
            onPaid: (r) => {
              c.balance = Math.max(0, +c.balance - n).toFixed(2);
              return () => successSheet("Payment collected", `₹ ${money(n)} by ${esc(r.method)} from <b>${esc(c.user)}</b>.<br/>Txn ID ${r.txn}<br/>${receipt()}`);
            },
            onFail: () => () => toast("Payment failed. Nothing was collected (demo)", "error"),
          });
          return;
        }
        closeSheet();
        showLoader("Recording payment…"); await wait(800); hideLoader();
        c.balance = Math.max(0, +c.balance - n).toFixed(2);
        successSheet("Payment collected", `₹ ${money(n)} by ${mode} from <b>${esc(c.user)}</b>.<br/>${receipt()}`);
      });
    });
  }

  // ☰ Menu
  function openMenu() {
    const sess = state.session || {};
    const M = [
      ["cases", I.ticket, "Case Management", "Complaints and requests"],
      ["customers", I.users, "All Customers", "Search, recharge, invoice"],
      ["plans", I.doc, "Available Plan", "Broadband plans you can sell"],
      ["profile", I.user, "Profile", "Employee ID, bound phone, theme"],
      ["txns", I.card, "Transaction History", "Wallet top ups and payments"],
      ["commission", I.trend, "OTT Commission", "Your earnings by date"],
      ["report", I.chart, "Subscriber Report", "Active, expired and online customers"],
    ];
    openSheet(`
      <div class="menu-sheet">
        <div class="m-head"><span class="av">${initials(staffName(sess))}</span><span><b>${esc(staffName(sess))}</b><small>${esc(sess.emp || "")} · ${fmtMobile(sess.mobile || DEMO_MOBILE)}</small></span>${themeBtn()}</div>
        <div class="m-list">
          ${M.map(([k, ic, l, d], i) => `<button class="m-row" data-m="${k}"><span class="tic t${(i % 4) + 1}">${ic}</span><span class="m-t"><b>${l}</b><small>${d}</small></span>${I.chev}</button>`).join("")}
          <button class="m-row danger" data-act="logout"><span class="tic t5">${I.logout}</span><span class="m-t"><b>Logout</b><small>Sign out of this phone</small></span>${I.chev}</button>
        </div>
      </div>`, (sh) => {
      $$("[data-m]", sh).forEach((b) => b.addEventListener("click", () => {
        const m = b.dataset.m;
        go(m === "txns" ? "topup" : m);
      }));
    });
  }

  function openNotifications() {
    openSheet(`
      <h3>Notifications</h3>
      <div class="notifs">${D.notifications.map((n) => `<div class="notif"><span class="tic t1">${I[n.ic]}</span><span><b>${esc(n.t)}</b><small>${esc(n.d)}</small><em>${ago(n.at)}</em></span></div>`).join("")}</div>
      <button class="btn ghost" data-x>Close</button>`, (sh) => {
      $("[data-x]", sh).addEventListener("click", closeSheet);
      $$(".hero .dot").forEach((d) => d.remove());
    });
  }

  function askLogout() {
    openSheet(`
      <div class="sheet-ic warn">${I.logout}</div>
      <h3 class="center">Logout?</h3>
      <p class="sheet-p center">You'll need an OTP on ${maskMobile((state.session && state.session.mobile) || DEMO_MOBILE)} to log in again.</p>
      <div class="btn-row"><button class="btn ghost" data-x>Cancel</button><button class="btn danger" id="loGo">Logout</button></div>`, (sh) => {
      $("[data-x]", sh).addEventListener("click", closeSheet);
      $("#loGo", sh).addEventListener("click", async () => {
        closeSheet();
        showLoader("Signing out…"); await wait(600); hideLoader();
        const m = state.session && state.session.mobile;
        state.session = null; state.custSel = null;
        saveSession();
        reset("login", { mode: "mobile", value: m || "" }, "back");
        toast("Signed out", "success");
      });
    });
  }

  function enterDash() {
    closeSheet();
    reset("dash", {}, "fwd");
  }

  /* ---------- 7. Boot ---------- */
  function clock() { const d = new Date(); $("#sbTime").textContent = `${d.getHours() % 12 || 12}:${p2(d.getMinutes())}`; }
  clock(); setInterval(clock, 15000);

  try {
    const saved = JSON.parse(store.get(SESSION_KEY));
    if (saved && saved.mobile && Registry.byMobile(saved.mobile)) state.session = saved;
  } catch (e) { /* no saved session */ }
  stack = [{ name: state.session ? "dash" : "login", params: {} }];
  history.replaceState({ depth: 1 }, "");
  render("none");

  // Splash: logo animation, about 1.8 s (tap to skip)
  const splash = $("#splash");
  let splashDone = false;
  const endSplash = () => {
    if (splashDone) return;
    splashDone = true;
    splash.classList.add("out");
    setTimeout(() => splash.remove(), 500);
  };
  splash.addEventListener("click", endSplash);
  setTimeout(endSplash, matchMedia("(prefers-reduced-motion: reduce)").matches ? 600 : 1900);
})();
