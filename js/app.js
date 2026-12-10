/* =====================================================================
   Indinet Care – staff app (front-end demo only)
   No backend: login, OTP and edits are simulated in the browser.
   Map (top to bottom):
     1. Demo settings (OTP, demo number) + icons
     2. Staff registry (Employee ID ⇄ phone binding, localStorage)
     3. Helpers (DOM, format, toast, loader, sheet, theme)
     4. Router (stack mirrored into browser history)
     5. SCREENS: login, signup, otp, dash, cases, caseEdit, newCase, customers,
        createCustomer, custDetail, device, plans, report, profile
        (no recharge, wallet, payment or commission anywhere: staff cannot take money)
     6. Sheets: notifications, case, invoice, account actions
     7. Boot (splash → saved session or login)
   ===================================================================== */
(function () {
  "use strict";

  /* ---------- 1. Demo settings ---------- */
  const DEMO_OTP = "1111";            // every OTP in the demo
  const OTP_LEN = 4;
  const DEMO_MOBILE = "9000000000";   // pre-registered staff phonmoe
  const DEMO_EMP = "IND1001";         // its Employee ID
  const RESEND_SECS = 30;

  const D = window.INDINET_DATA;
  const { PLANS, CUST_STATUS, CASE_STATUS, RESOLUTION_CODES, ROOT_CAUSES, CASE_REASONS, CASE_SUB_SUB, CASE_SUB_SUB_DEFAULT, LCO_STATS, KYC_ID_OPTIONS, KYC_ADDR_OPTIONS } = D;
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
    ping: s('<path d="M5 12a7 7 0 0 1 7-7M8.5 12A3.5 3.5 0 0 1 12 8.5"/><circle cx="12" cy="12" r="1.5"/><path d="M19 12a7 7 0 0 1-7 7M15.5 12a3.5 3.5 0 0 1-3.5 3.5"/>'),
    cpu: s('<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 2.5V6M15 2.5V6M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5"/>'),
    temp: s('<path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z"/><path d="M12 10v7"/>'),
    clock: s('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    down: s('<path d="M12 4v14M6 12l6 6 6-6"/>'),
    up: s('<path d="M12 20V6M6 12l6-6 6 6"/>'),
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

  const isKycImage = (file) => file.type === "image/jpeg" || /\.jpe?g$/i.test(file.name);
  function kycFileError(file) {
    if (!file) return "Choose a JPEG or PDF file";
    if (!isKycImage(file) && file.type !== "application/pdf" && !/\.pdf$/i.test(file.name)) return "Only JPEG and PDF files are allowed";
    if (file.size > 1024 * 1024) return "File size must be 1 MB or less";
    return "";
  }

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
    const B = [["home", I.home, "Home"], ["newCase", I.ticket, "Case Creation"], ["createCustomer", I.userPlus, "New Customer"], ["kyc", I.doc, "KYC"]];
    return `<nav class="nav">${B.map(([k, ic, l]) => `<button class="${k === tab ? "on" : ""}" data-nav="${k}" aria-label="${l}"${k === tab ? ' aria-current="page"' : ""}>${ic}<span>${l}</span></button>`).join("")}</nav>`;
  }
  function bindNav(root, tab) {
    $$("[data-nav]", root).forEach((b) => b.addEventListener("click", () => {
      const t = b.dataset.nav;
      if (t === tab) { const sc = $(".scroll", root); if (sc) sc.scrollTo({ top: 0, behavior: "smooth" }); return; }
      if (t === "home") return goHome();
      if (stack.length > 1 && tab === "kyc" && t === "kyc") return;
      go(t);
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
  // The logged-in staff member, shaped like D.STAFF entries
  const meStaff = () => { const s = state.session || {}; return { emp: s.emp || DEMO_EMP, name: staffName(s), mobile: s.mobile || DEMO_MOBILE, role: "You", team: myTeam() }; };
  // The logged-in staff member's team. Real app: comes from the staff record on the server.
  // Demo: everyone starts in the Field Team; Profile has a demo switch to try other teams.
  const DEFAULT_TEAM = "Field Team";
  const myTeam = () => (state.session && state.session.team) || DEFAULT_TEAM;
  // Assignment rule (user, 2026-12-07): Customer Support can assign a case to anyone;
  // everyone else can assign only within their own team.
  const canAssignTo = (s) => !!s && (myTeam() === D.SUPPORT_TEAM || s.team === myTeam());
  const canViewStatusReports = () => (D.REPORT_TEAMS || []).includes(myTeam());
  // Customer's router / ONT: read-only telemetry, generated once per customer (all fictional).
  // Real app: GET /customers/:id/device (TR-069 / ACS data). Staff can only view it, never change it.
  function devOf(c) {
    if (c.dev) return c.dev;
    let h = c.id * 9973 + 17;
    const r = () => ((h = (h * 16807) % 2147483647) / 2147483647);
    const pick = (a) => a[Math.floor(r() * a.length)];
    const hex = () => Math.floor(r() * 256).toString(16).padStart(2, "0").toUpperCase();
    const on = !!c.online;
    const MODELS = [["INDINET-AX3000", "XPON ONT + Wi-Fi 6 router (AX3000)"], ["INDINET-ONT-200", "XPON ONT + Wi-Fi 5 router (AC1200)"], ["INDINET-ONT-110", "GPON ONT + Wi-Fi 4 router (N300)"]];
    const ownRouter = c.id % 4 === 2;   // ~25% of demo customers use their own ONT / router (not Indinet)
    const [model, kind] = ownRouter ? ["Customer Own Router", "Third-party ONT / router (not Indinet)"] : pick(MODELS);
    const ssid = `Indinet_${c.user.split(/[_.-]/)[0].replace(/^./, (x) => x.toUpperCase())}`;
    const HOSTS = [["Living-Room-TV", "5G"], ["Android-Phone", "5G"], ["iPhone", "5G"], ["Work-Laptop", "2G"], ["Smart-Speaker", "2G"],
      ["Set-top-Box", "LAN"], ["Desktop-PC", "LAN"], ["Tablet", "5G"], ["Printer", "2G"], ["CCTV-Camera", "2G"]];
    const n = 3 + Math.floor(r() * 6);
    const clients = HOSTS.slice(0, n).map(([host, band], j) => {
      const act = on && (j < 2 || r() < 0.6);
      return { host, band, on: act, ip: act ? `192.168.1.${10 + j * 3}` : "—", mac: `3C:${hex()}:${hex()}:${hex()}:${hex()}:${hex()}`,
        rssi: band === "LAN" ? null : -(38 + Math.floor(r() * 42)), down: act ? Math.round(80 + r() * 2400) : 0, up: act ? Math.round(10 + r() * 400) : 0,
        rate: band === "LAN" ? "1 Gbps" : band === "5G" ? pick(["866 Mbps", "1201 Mbps", "433 Mbps"]) : pick(["144 Mbps", "72 Mbps", "300 Mbps"]) };
    });
    const rx = -(16.5 + r() * 10), plan = PLANS.find((p) => p.name === c.plan);
    const cap = plan ? parseInt(plan.speed, 10) * (plan.speed.includes("Gbps") ? 1000 : 1) : 50;
    const usage7 = Array.from({ length: 7 }, () => [+(0.6 + r() * 6).toFixed(1), +(0.1 + r() * 0.9).toFixed(1)]);
    const weak = rx < -25;
    c.dev = {
      isIndinet: !ownRouter,
      model, kind, brand: ownRouter ? "Third-party" : "Indinet Fiber", serial: ownRouter ? "—" : `INF${model.replace(/\D/g, "").slice(0, 4)}${String(c.mobile).slice(-6)}`,
      fw: `V3.${1 + Math.floor(r() * 3)}.${10 + Math.floor(r() * 30)}`, hw: `HW ${pick(["v1.2", "v2.0", "v2.1"])}`,
      mac: `0C:5A:C4:${hex()}:${hex()}:${hex()}`, on, clients,
      wanIp: on ? `100.64.${Math.floor(r() * 250)}.${2 + Math.floor(r() * 250)}` : "—", gateway: "100.64.0.1", dns: "103.21.58.10 · 8.8.8.8",
      wanName: "1_TR069_INTERNET_R_VID_100", wanType: pick(["PPPoE", "IPoE"]), vlan: 100, lanIp: "192.168.1.1", dhcp: "192.168.1.2 – 192.168.1.254",
      tx: +(1.6 + r() * 1.1).toFixed(2), rx: +rx.toFixed(2),
      temp: 41 + Math.floor(r() * 18), cpu: on ? 6 + Math.floor(r() * 55) : 0, mem: 28 + Math.floor(r() * 48),
      down: on ? Math.round(cap * (0.05 + r() * 0.5)) : 0, up: on ? Math.round(cap * (0.02 + r() * 0.2)) : 0, cap,
      bootAt: Date.now() - (0.3 + r() * 24) * 864e5, lastSeen: Date.now() - (1.5 + r() * 40) * 36e5,
      installedAt: c.activated, syncedAt: Date.now(),
      drops24: weak ? 4 + Math.floor(r() * 6) : Math.floor(r() * 2), reboots24: weak ? 1 + Math.floor(r() * 3) : Math.floor(r() * 1.4),
      latency: weak ? 28 + Math.floor(r() * 30) : 3 + Math.floor(r() * 9), loss: weak ? +(2 + r() * 6).toFixed(1) : +(r() * 0.4).toFixed(1),
      usage7, sent: +(usage7.reduce((a, x) => a + x[1], 0) * 4.2).toFixed(1), recv: +(usage7.reduce((a, x) => a + x[0], 0) * 4.2).toFixed(1),
      wifi: [
        { band: "2.4 GHz", ssid, on: true, ch: pick([1, 6, 11]), width: "20/40 MHz", sec: "WPA2-PSK", power: "100%", n: clients.filter((x) => x.on && x.band === "2G").length },
        { band: "5 GHz", ssid: `${ssid}_5G`, on: true, ch: pick([36, 44, 149, 157]), width: "80 MHz", sec: model.includes("AX") ? "WPA2/WPA3" : "WPA2-PSK", power: "100%", n: clients.filter((x) => x.on && x.band === "5G").length },
        { band: "Guest", ssid: `${ssid}_Guest`, on: false, ch: "—", width: "—", sec: "WPA2-PSK", power: "—", n: 0 },
      ],
      lan: [1, 2, 3, 4].map((k) => { const used = clients.filter((x) => x.band === "LAN" && x.on).length >= k; return { port: k, up: on && used, speed: used ? "1000 Mbps · Full duplex" : "—" }; }),
      macResets: [],
    };
    return c.dev;
  }
  // Fibre Rx power bands: Excellent above -20 dBm, Good -20 to -25, Weak below -25 (or no signal when offline)
  const rxBand = (rx, on = true) => !on ? ["No signal", "bad"] : rx > -20 ? ["Excellent", "ok"] : rx >= -25 ? ["Good", "mid"] : ["Weak", "bad"];
  const dur = (ms) => { const m = Math.floor(ms / 6e4), d = Math.floor(m / 1440), hh = Math.floor((m % 1440) / 60); return d ? `${d}d ${hh}h` : hh ? `${hh}h ${m % 60}m` : `${m % 60}m`; };
  const caseRemarks = (c) => (c.log || []).filter((e) => e.kind === "remark");

  // Numeric inputs
  const digitsOnly = (inp, max) => inp.addEventListener("input", () => { inp.value = inp.value.replace(/\D/g, "").slice(0, max); });

  /* =====================================================================
     5. SCREENS
     ===================================================================== */
  const SCREENS = {

    /* ---- Login: Mobile number → OTP ---- */
    login({ value = "" } = {}) {
      const root = el(`
        <section class="auth" data-screen="login">
          <div class="auth-bg"></div>
          <div class="auth-top">${themeBtn()}</div>
          <div class="scroll auth-body">
            <img class="auth-logo" src="${LOGO}" alt="Indinet – Always Connected" />
            <h1 class="auth-h">Indinet <span>Care</span></h1>
            <p class="auth-p">Staff login. Enter the mobile number bound to this phone.</p>
            <div class="card auth-card">
              <label class="field big" id="lF">
                <span class="field-pre" id="lPre">+91</span>
                <input id="lIn" type="tel" inputmode="numeric" maxlength="10" placeholder="10-digit mobile number" aria-label="Mobile number" autocomplete="off" />
              </label>
              <p class="hint" id="lErr"></p>
              <button class="btn" id="lGo"><span class="lbl">Get OTP</span></button>
              <p class="auth-switch">New staff? <button class="link" id="toSignup">Sign up</button></p>
            </div>
            <div class="demo-box">
              <b>Demo</b>
              <span>Registered: <button class="link" data-fill="mobile">${fmtMobile(DEMO_MOBILE)}</button></span>
              <span>OTP for every login and sign up: <b>${DEMO_OTP}</b></span>
            </div>
          </div>
        </section>`);
      const inp = $("#lIn", root), err = $("#lErr", root), btn = $("#lGo", root);
      inp.value = value;
      inp.addEventListener("input", () => {
        inp.value = inp.value.replace(/\D/g, "").slice(0, 10);
        err.textContent = ""; err.className = "hint";
      });
      inp.addEventListener("keydown", (e) => { if (e.key === "Enter") btn.click(); });
      $('[data-fill="mobile"]', root).addEventListener("click", () => { inp.value = DEMO_MOBILE; err.textContent = ""; });
      $("#toSignup", root).addEventListener("click", () => go("signup"));
      const fail = (msg) => { shake($("#lF", root)); err.textContent = msg; err.className = "hint err"; };
      btn.addEventListener("click", async () => {
        if (btn.classList.contains("loading")) return;
        const v = inp.value.trim();
        if (!isMobile(v)) return fail("Enter a valid 10-digit mobile number starting with 6–9");
        setLoading(btn, true);
        await wait(700);
        setLoading(btn, false);
        const rec = Registry.byMobile(v);
        if (!rec) {
          fail("This number is not registered yet");
          openSheet(`
            <div class="sheet-ic warn">${I.userPlus}</div>
            <h3 class="center">Not registered</h3>
            <p class="sheet-p center"><b>${fmtMobile(v)}</b> is not bound to any staff account yet.<br/>Sign up first with your Employee ID and mobile number.</p>
            <button class="btn" id="nrS">Sign up</button>
            <button class="btn ghost" data-x>Cancel</button>`, (sh) => {
            $("[data-x]", sh).addEventListener("click", closeSheet);
            $("#nrS", sh).addEventListener("click", () => go("signup", { mobile: v }));
          });
          return;
        }
        go("otp", { flow: "login", mobile: rec.mobile, emp: rec.emp, via: "mobile" });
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
      const SUB = [["active", "Active"], ["inactive", "Inactive"], ["suspended", "Suspended"]];
      const subCounts = {
        active: LCO_STATS.reduce((n, l) => n + l.history[l.history.length - 1].active, 0),
        inactive: LCO_STATS.reduce((n, l) => n + l.history[l.history.length - 1].inactive, 0),
        suspended: LCO_STATS.reduce((n, l) => n + l.history[l.history.length - 1].suspended, 0),
      };
      let sst = "active";
      const CMP = [["open", "Open"], ["wip", "WIP"], ["done", "Completed"], ["closed", "Closed"]];   // red / yellow / green / deep green
      let cst = "open";
      const h = new Date().getHours();
      const hello = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
      const root = el(`
        <section class="app" data-screen="dashboard">
          <div class="scroll">
            <div class="hero">
              <header class="hero-top">
                <span class="hero-logo"><img src="assets/img/mark.png" alt="Indinet" /></span>
                <button class="hero-who hero-who-btn" data-go="profile" aria-label="Open profile">
                  <span class="hero-who-t"><small>${hello},</small><b>${esc(staffName(sess))}</b><em>${esc(sess.emp || "")} · Broadband</em></span>
                  ${I.chev}
                </button>
                <button class="ic-btn on-hero" data-act="notifs" aria-label="Notifications">${I.bell}<i class="dot"></i></button>
              </header>
            </div>
            <!-- Subscribers by status (LCO breakdown): glowing ring + Active / Inactive / Suspended -->
            <div class="card cmp-card sub-card st-sub-${sst}" id="subCard">
              <div class="cmp-left">
                <small>Subscribers</small>
                <button class="cmp-ring" data-go="sub" aria-label="Open LCO subscriber breakdown"><span class="cmp-face" id="subF"><b id="subN"></b><i id="subL"></i></span></button>
              </div>
              <div class="cmp-btns" role="radiogroup" aria-label="Subscriber status">
                <i class="cmp-ind" id="subInd" aria-hidden="true"></i>
                ${SUB.map(([k, l]) => `<button role="radio" data-sst="${k}" class="cb-sub-${k}${k === sst ? " on" : ""}" aria-checked="${k === sst}"><span>${l}</span><b>${subCounts[k]}</b></button>`).join("")}
              </div>
            </div>
            <!-- Complaints: glowing ring (colour of the picked status) + Open / WIP / Completed / Closed buttons -->
            <div class="card cmp-card st-${cst}" id="cmpCard">
              <div class="cmp-left">
                <small>Complaints</small>
                <button class="cmp-ring" data-go="cmp" aria-label="Open the selected complaints"><span class="cmp-face" id="cmpF"><b id="cmpN"></b><i id="cmpL"></i></span></button>
              </div>
              <div class="cmp-btns" role="radiogroup" aria-label="Complaint status">
                <i class="cmp-ind" id="cmpInd" aria-hidden="true"></i>
                ${CMP.map(([k, l]) => `<button role="radio" data-cst="${k}" class="cb-${k}${k === cst ? " on" : ""}" aria-checked="${k === cst}"><span>${l}</span><b>${D.cases.filter((c) => c.status === k).length}</b></button>`).join("")}
              </div>
            </div>
            <h4 class="sec-h">Quick actions</h4>
            <div class="tiles">
              <button class="tile t3" data-go="customers"><span class="tic">${I.users}</span><b>All Customers</b><small>${OFFICE.counts.customers} in your area</small></button>
              <button class="tile t4" data-go="report"><span class="tic">${I.chart}</span><b>Analytics</b><small>Business summary</small></button>
            </div>
          </div>
          ${navHTML("home")}
        </section>`);
      // Switching status (all animated, ~0.8 s):
      //  - the ring makes one smooth turn while its colour fades to the new status colour (red / yellow / green)
      //  - the number + label flip over (like a card turning) and come back with the new values
      //  - a coloured highlight slides from the old button to the new one, and the tapped button gives a small bounce
      let firstSub = true, flipSubT = 0;
      const moveSubInd = () => {
        const btn = $(`[data-sst="${sst}"]`, root), ind = $("#subInd", root);
        ind.style.transform = `translateY(${btn.offsetTop}px)`;
        ind.style.height = `${btn.offsetHeight}px`;
      };
      const drawSub = () => {
        const n = subCounts[sst];
        const label = { active: "Active", inactive: "Inactive", suspended: "Suspended" }[sst];
        const nEl = $("#subN", root), lEl = $("#subL", root), face = $("#subF", root), ring = $("#subCard .cmp-ring", root);
        $("#subCard", root).className = `card cmp-card sub-card st-sub-${sst}`;
        const still = firstSub || matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (still) {
          nEl.textContent = n; lEl.textContent = label; firstSub = false;
          requestAnimationFrame(() => { moveSubInd(); requestAnimationFrame(() => $("#subInd", root).classList.add("ready")); });
          return;
        }
        moveSubInd();
        ring.classList.remove("spin"); void ring.offsetWidth; ring.classList.add("spin");
        const btn = $(`[data-sst="${sst}"]`, root);
        btn.classList.remove("pop"); void btn.offsetWidth; btn.classList.add("pop");
        face.classList.remove("flip-in"); face.classList.add("flip-out");
        clearTimeout(flipSubT);
        flipSubT = setTimeout(() => {
          nEl.textContent = n; lEl.textContent = label;
          face.classList.remove("flip-out"); void face.offsetWidth; face.classList.add("flip-in");
        }, 260);
      };
      $$("[data-sst]", root).forEach((b) => b.addEventListener("click", () => {
        sst = b.dataset.sst;
        $$("[data-sst]", root).forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-checked", x === b); });
        drawSub();
      }));
      let first = true, flipT = 0;
      const moveInd = () => {
        const btn = $(`[data-cst="${cst}"]`, root), ind = $("#cmpInd", root);
        ind.style.transform = `translateY(${btn.offsetTop}px)`;
        ind.style.height = `${btn.offsetHeight}px`;
      };
      const drawCmp = () => {
        const n = D.cases.filter((c) => c.status === cst).length;
        const label = { open: "Open", wip: "In Progress", done: "Completed", closed: "Closed" }[cst];
        const nEl = $("#cmpN", root), lEl = $("#cmpL", root), face = $("#cmpF", root), ring = $("#cmpCard .cmp-ring", root);
        $("#cmpCard", root).className = `card cmp-card st-${cst}`;
        const still = first || matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (still) {
          nEl.textContent = n; lEl.textContent = label; first = false;
          requestAnimationFrame(() => { moveInd(); requestAnimationFrame(() => $("#cmpInd", root).classList.add("ready")); });
          return;
        }
        moveInd();
        ring.classList.remove("spin"); void ring.offsetWidth; ring.classList.add("spin");
        const btn = $(`[data-cst="${cst}"]`, root);
        btn.classList.remove("pop"); void btn.offsetWidth; btn.classList.add("pop");
        face.classList.remove("flip-in"); face.classList.add("flip-out");
        clearTimeout(flipT);
        flipT = setTimeout(() => {   // halfway through the turn: show the new values and flip back in
          nEl.textContent = n; lEl.textContent = label;
          face.classList.remove("flip-out"); void face.offsetWidth; face.classList.add("flip-in");
        }, 260);
      };
      $$("[data-cst]", root).forEach((b) => b.addEventListener("click", () => {
        cst = b.dataset.cst;
        $$("[data-cst]", root).forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-checked", x === b); });
        drawCmp();
      }));
      $$("[data-view]", root).forEach((b) => b.addEventListener("click", () => go("customers", { view: b.dataset.view })));
      $$("[data-go]", root).forEach((b) => b.addEventListener("click", () => {
        const g = b.dataset.go;
        if (g === "search") go("customers", { focus: true });
        else if (g === "sub") go("lcoList", { tab: sst });
        else if (g === "cmp") go("cases", { tab: cst === "wip" ? "wip" : cst === "done" ? "completed" : cst });
        else if (g === "report") go("report");
        else if (g === "newCase") go("newCase");
        else if (g === "createCustomer") go("createCustomer");
        else if (g === "cases") go("cases");
        else if (g === "customers") go("customers");
        else if (g === "profile") go("profile");
      }));
      bindNav(root, "home");
      drawSub();
      drawCmp();
      return root;
    },

    /* ---- Case Management ---- */
    cases({ tab = "all", showClosed = tab === "closed", mine = false, q = "", by = "", user = "" } = {}) {
      // Remember tab / filters in this screen's stack entry, so Back from Edit Case returns to the same view
      const here = stack[stack.length - 1];
      const remember = () => { here.params = { tab, showClosed, mine, q, by, user }; };
      const TABS = [["all", "All"], ["open", "Open"], ["wip", "WIP"], ["unassigned", "Unassigned"], ["completed", "Completed"]];
      if (showClosed) TABS.push(["closed", "Closed"]);
      const SEARCH = [["", "Select"], ["ticket", "Ticket no"], ["userId", "User ID"], ["mobile", "Mobile"], ["ip", "IP"]];
      const root = el(`
        <section class="app" data-screen="cases">
          ${subHead("Case Management")}
          <div class="tabs" role="tablist">
            ${TABS.map(([k, l]) => `<button role="tab" data-tab="${k}" class="${k === tab ? "on" : ""}" aria-selected="${k === tab}">${l}</button>`).join("")}
          </div>
          <div class="search-row">
            <select id="cqBy" class="search-by" aria-label="Search by">${SEARCH.map(([key, label]) => `<option value="${key}" ${key === by ? "selected" : ""}>${label}</option>`).join("")}</select>
            <label class="search">${I.search}<input id="cq" type="search" value="${esc(q)}" placeholder="${by ? "Search cases" : "Select search type first"}" aria-label="Search cases" ${by ? "" : "disabled"} /></label>
          </div>
          <div class="casebar">
            <label class="check"><input type="checkbox" id="mine" ${mine ? "checked" : ""} /><span>My Case</span></label>
            <span class="count" id="cnt"></span>
          </div>
          <div class="scroll"><div class="list" id="list"></div></div>
          ${navHTML("cases")}
        </section>`);
      const inTab = (c) => tab === "all" || (tab === "unassigned" ? !c.assigned : c.status === (tab === "completed" ? "done" : tab));
      const matchQuery = (c, term) => {
        if (!by || term.length < 2) return true;
        if (by === "ticket") return c.id.toLowerCase().includes(term);
        const customer = D.customers.find((entry) => entry.user === c.user);
        if (by === "mobile") return String(c.mobile || customer?.mobile || "").includes(term);
        if (by === "userId") return (customer?.userId || "").toLowerCase().includes(term);
        return !!customer && devOf(customer).wanIp.includes(term);
      };
      const draw = () => {
        remember();
        const qq = q.trim().toLowerCase();
        const list = D.cases.filter((c) => inTab(c) && (!user || c.user === user) && (!mine || c.mine) && matchQuery(c, qq));
        $("#cnt", root).textContent = `${list.length} case${list.length === 1 ? "" : "s"}`;
        $("#list", root).innerHTML = list.length
          ? list.map((c) => `
            <div class="card case">
              <div class="case-h"><b>${c.id}</b><span class="cs cs-${c.status}">${CASE_STATUS[c.status]}</span><button class="ic-btn sm" data-case="${c.id}" aria-label="View case ${c.id}">${I.eye}</button>${c.status !== "closed" ? `<button class="ic-btn sm" data-edit="${c.id}" aria-label="Edit case ${c.id}">${I.edit}</button>` : ""}</div>
              <div class="case-g">
                <span>${I.user}${esc(c.cust)}</span>
                <span>${I.calendar}${stamp(c.at)}</span>
                <span>${I.wifi}${esc(c.user)}<button class="copy" data-copy="${esc(c.user)}" aria-label="Copy user name">${I.copy}</button></span>
                <span>${I.users}${c.assigned ? esc(c.to) : "Not assigned"}</span>
                <span class="full">${I.alert}${esc(c.cat)}<em class="rm-count">${I.doc}${caseRemarks(c).length}</em></span>
              </div>
            </div>`).join("")
          : `<div class="empty">${I.ticket}<b>No case found</b><p>Try another tab${qq.length >= 2 ? ", search term" : ""}${mine ? " or untick My Case" : ""}.</p></div>`;
        $$("[data-case]", root).forEach((b) => b.addEventListener("click", () => openCaseSheet(D.cases.find((c) => c.id === b.dataset.case), draw)));
        $$("[data-edit]", root).forEach((b) => b.addEventListener("click", () => go("caseEdit", { id: b.dataset.edit })));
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
      $("#cqBy", root).addEventListener("change", (e) => {
        by = e.target.value;
        const input = $("#cq", root);
        q = input.value = "";
        input.disabled = !by;
        input.placeholder = by ? "Search cases" : "Select search type first";
        if (by) input.focus();
        draw();
      });
      $("#cq", root).addEventListener("input", (e) => { q = e.target.value; draw(); });
      $("#mine", root).addEventListener("change", (e) => { mine = e.target.checked; draw(); });
      bindNav(root, "cases");
      draw();
      return root;
    },

    /* ---- Create Case: User Name → Type → Reason → Sub Category → Sub Sub Category (Problem) → Remarks ---- */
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
              <label class="fl" id="fSubSub" hidden><small>Sub Sub Category (optional)</small><select id="cSubSub"></select></label>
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
        V("#fSubSub").hidden = true; V("#cSubSub").innerHTML = "";
        V("#sRem").hidden = true;
      });
      V("#cRsn").addEventListener("change", () => {
        const subs = (CASE_REASONS[V("#cType").value] || {})[V("#cRsn").value] || [];
        V("#fSub").hidden = !subs.length;
        V("#cSub").innerHTML = subs.length ? `<option value="">Select Sub Category</option>${opt(subs)}` : "";
        V("#fSubSub").hidden = true; V("#cSubSub").innerHTML = "";
        V("#sRem").hidden = !V("#cRsn").value;
      });
      V("#cSub").addEventListener("change", () => {
        const isProblem = V("#cType").value === "Problem";
        const sub = V("#cSub").value;
        const subSubs = isProblem && sub ? (CASE_SUB_SUB[sub] || CASE_SUB_SUB_DEFAULT) : [];
        V("#fSubSub").hidden = !subSubs.length;
        V("#cSubSub").innerHTML = subSubs.length ? `<option value="">Select Sub Sub Category</option>${opt(subSubs)}` : "";
      });
      digitsOnly(V("#cMob"), 10);
      V("#cGo").addEventListener("click", async () => {
        const btn = V("#cGo");
        if (btn.classList.contains("loading")) return;
        const err = V("#cErr");
        const fail = (box, msg) => { shake(V(box)); err.textContent = msg; toast(msg, "error"); };
        const c = findUser(), mob = V("#cMob").value, mail = V("#cMail").value.trim();
        const type = V("#cType").value, rsn = V("#cRsn").value, sub = V("#cSub").value, subSub = V("#cSubSub").value, rem = V("#cRem").value.trim();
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
        D.cases.unshift({ id, cust: c.name, user: c.user, cat: [rsn, sub, subSub].filter(Boolean).join(" · "), status: "open", assigned: false, mine: false, to: "",
          at: new Date(), type, reason: rsn, sub, subSub, remarks: rem, mobile: mob, email: mail, toEmp: "",
          log: [{ kind: "created", text: "Case created", by: meStaff().name, at: new Date() }, { kind: "remark", text: rem, by: meStaff().name, at: new Date() }] });
        if (stack.length > 1 && stack[stack.length - 2].name === "cases") stack[stack.length - 2].params = { tab: "unassigned" };
        successSheet("Case created", `Case <b>${id}</b> for ${esc(c.user)} is now <b>Open</b> and waiting in <b>Unassigned</b>.`, "Done", () => { closeSheet(); back(); },
          `<button class="btn ghost" id="seeCases">View cases</button>`);
        $("#seeCases").addEventListener("click", () => { closeSheet(); stack.pop(); history.replaceState({ depth: stack.length }, ""); stack.push({ name: "cases", params: { tab: "unassigned" } }); render("fwd"); });
        toast(`Case ${id} created (demo)`, "success");
      });
      return root;
    },

    /* ---- Edit Case: change status, assign to any staff member, add remarks (all remarks + changes are shown) ----
       Real app: PATCH /cases/:id { status, assignee } and POST /cases/:id/remarks { text } */
    caseEdit({ id }) {
      const c = D.cases.find((x) => x.id === id) || D.cases[0];
      if (!c.log) c.log = [{ kind: "created", text: "Case created", by: "Customer care", at: c.at }];
      const me = meStaff();
      const STAFF = [me, ...D.STAFF.filter((s) => s.emp !== me.emp)];
      const allowed = STAFF.filter((s) => s.emp === me.emp || canAssignTo(s));
      const isSupport = me.team === D.SUPPORT_TEAM;
      const optOf = (s) => `<option value="${s.emp}">${s.emp === me.emp ? "Me · " : ""}${esc(s.name)} · ${esc(s.role)}</option>`;
      // Customer Support sees every team (grouped); others see only their own team
      const options = isSupport
        ? [`<option value="${me.emp}">Me · ${esc(me.name)}</option>`, ...D.TEAMS.map((t) => { const m = allowed.filter((s) => s.team === t && s.emp !== me.emp); return m.length ? `<optgroup label="${t}">${m.map(optOf).join("")}</optgroup>` : ""; })].join("")
        : allowed.map(optOf).join("");
      // the current assignee may be in another team: show them, but they cannot be picked again
      const cur = STAFF.find((s) => s.emp === c.toEmp);
      const curOther = cur && !allowed.includes(cur) ? `<option value="${cur.emp}" disabled>${esc(cur.name)} · ${esc(cur.team)} (other team)</option>` : "";
      const ST = [["open", "Open"], ["wip", "WIP"], ["done", "Completed"], ["closed", "Closed"]];
      let st = c.status, to = c.toEmp || (c.assigned ? "?" : "");
      const optList = (a, val) => a.map((x) => `<option value="${esc(x)}"${x === val ? " selected" : ""}>${esc(x)}</option>`).join("");
      const root = el(`
        <section class="app" data-screen="case-edit">
          ${subHead(`Edit ${c.id}`, `<span class="cs cs-${c.status}" id="ceBadge">${CASE_STATUS[c.status]}</span>`, esc(c.cat))}
          <div class="scroll pad">
            <div class="kv ce-kv">
              <span><small>Customer</small><b>${esc(c.cust)}</b></span>
              <span><small>User Name</small><b>${esc(c.user)}</b></span>
              ${c.type ? `<span><small>Type</small><b>${esc(c.type)}</b></span>` : ""}
              <span><small>Created</small><b>${stamp(c.at)}</b></span>
            </div>
            <div class="card form-sec">
              <h5>Status</h5>
              <div class="cmp-btns ce-st" role="radiogroup" aria-label="Case status">
                ${ST.map(([k, l]) => `<button role="radio" data-st="${k}" class="cb-${k}"><span>${l}</span></button>`).join("")}
              </div>
              <p class="ce-rule" id="ceCloseHint" hidden>${I.alert}<span>Complete the case first before closing it.</span></p>
              <div id="ceDoneF" hidden>
                <label class="fl" id="ceResF"><small>Resolution Code *</small><select id="ceRes"><option value="">Select Resolution Code</option>${optList(RESOLUTION_CODES, c.resolutionCode || "")}</select></label>
                <label class="fl" id="ceRootF"><small>Root Cause *</small><select id="ceRoot"><option value="">Select Root Cause</option>${optList(ROOT_CAUSES, c.rootCause || "")}</select></label>
              </div>
              <h5 class="ce-h5">Assigned to</h5>
              <label class="fl" id="ceToF"><select id="ceTo" aria-label="Assign to">
                <option value="">Not assigned</option>
                ${to === "?" ? `<option value="?">${esc(c.to)}</option>` : ""}
                ${curOther}
                ${options}
              </select></label>
              <label class="fl" id="ceRemF"><small id="ceRemLbl">Remarks (optional)</small>
                <textarea id="ceRem" rows="3" maxlength="300" placeholder="Write a remark (visit update, customer call, fix done…)"></textarea>
                <small class="ce-rcnt" id="ceCnt">0/300</small>
              </label>
              <p class="ce-rule ce-locked" id="ceLocked" hidden>${I.alert}<span>This case is <b>Closed</b>. Status cannot be changed.</span></p>
              <p class="hint err" id="ceErr"></p>
              <button class="btn" id="ceSave" disabled><span class="lbl">Save changes</span></button>
            </div>
            <h4 class="sec-h">Remarks <small id="ceN"></small></h4>
            <div class="tl" id="tl"></div>
          </div>
        </section>`);
      const V = (s) => $(s, root);
      const sel = V("#ceTo"), save = V("#ceSave"), err = V("#ceErr"), rem = V("#ceRem");
      const resSel = V("#ceRes"), rootSel = V("#ceRoot");
      sel.value = to;
      const staffOf = (emp) => STAFF.find((s) => s.emp === emp);
      const needsMin20 = () => st !== c.status && (st === "done" || st === "closed");
      const hasRemark = () => rem.value.trim().length >= 3;
      const changed = () => c.status !== "closed" && (st !== c.status || to !== (c.toEmp || (c.assigned ? "?" : "")) || (st === "done" && (resSel.value !== (c.resolutionCode || "") || rootSel.value !== (c.rootCause || ""))) || hasRemark());
      const sync = () => {
        const locked = c.status === "closed";
        $$("[data-st]", root).forEach((b) => {
          const on = b.dataset.st === st;
          b.classList.toggle("on", on);
          b.setAttribute("aria-checked", on);
          b.disabled = locked || (b.dataset.st === "closed" && c.status !== "done");
        });
        V("#ceCloseHint").hidden = locked || c.status === "done";
        sel.disabled = locked;
        resSel.disabled = locked;
        rootSel.disabled = locked;
        V("#ceDoneF").hidden = locked || st !== "done";
        V("#ceRemF").hidden = locked;
        V("#ceRemLbl").textContent = needsMin20() ? "Remarks * (min 20 characters)" : "Remarks (optional)";
        V("#ceLocked").hidden = !locked;
        save.hidden = locked;
        save.disabled = !changed();
        err.textContent = "";
      };
      const ICON = { created: I.ticket, remark: I.doc, status: I.refresh, assign: I.users };
      const drawLog = () => {
        const list = [...c.log].sort((a, b) => b.at - a.at);
        V("#ceN").textContent = `(${caseRemarks(c).length})`;
        V("#tl").innerHTML = list.map((e) => `
          <div class="tl-i k-${e.kind}">
            <span class="tl-dot">${ICON[e.kind] || I.doc}</span>
            <div class="tl-b">
              <p>${esc(e.text)}</p>
              <small>${esc(e.by)} · ${stamp(e.at)}</small>
            </div>
          </div>`).join("");
        V("#ceBadge").className = `cs cs-${c.status}`;
        V("#ceBadge").textContent = CASE_STATUS[c.status];
      };
      const addRemark = (text) => c.log.push({ kind: "remark", text, by: me.name, at: new Date() });
      $$("[data-st]", root).forEach((b) => b.addEventListener("click", () => { if (b.disabled) return; st = b.dataset.st; sync(); }));
      sel.addEventListener("change", () => { to = sel.value; sync(); });
      resSel.addEventListener("change", sync);
      rootSel.addEventListener("change", sync);
      rem.addEventListener("input", () => {
        const len = rem.value.trim().length;
        V("#ceCnt").textContent = needsMin20() ? `${len}/20 min` : `${rem.value.length}/300`;
        save.disabled = !changed();
      });
      save.addEventListener("click", async () => {
        if (c.status === "closed" || save.classList.contains("loading") || !changed()) return;
        if (st === "closed" && c.status !== "done") { err.textContent = "Complete the case first before closing it"; return; }
        if (st !== "open" && !to) { shake(V("#ceToF")); err.textContent = "Assign the case to a staff member before moving it to WIP, Completed or Closed"; return; }
        if (st === "done") {
          if (!resSel.value) { shake(V("#ceResF")); err.textContent = "Select a Resolution Code"; return; }
          if (!rootSel.value) { shake(V("#ceRootF")); err.textContent = "Select a Root Cause"; return; }
        }
        const t = rem.value.trim();
        if (needsMin20() && t.length < 20) {
          shake(V("#ceRemF"));
          err.textContent = `Write at least 20 characters in remarks before marking as ${CASE_STATUS[st]}`;
          return;
        }
        const pick = staffOf(to);
        if (to !== (c.toEmp || (c.assigned ? "?" : "")) && pick && pick.emp !== me.emp && !canAssignTo(pick)) {   // same rule as the list (the server must check it too)
          shake(V("#ceToF")); err.textContent = `You can assign only within ${me.team}`; return;
        }
        setLoading(save, true);
        await wait(700);
        setLoading(save, false);
        const now = new Date();
        if (to !== (c.toEmp || (c.assigned ? "?" : ""))) {
          const s = staffOf(to);
          c.log.push({ kind: "assign", text: s ? `Assigned to ${s.name}${s.emp === me.emp ? " (self)" : ""}` : "Unassigned", by: me.name, at: now });
          if (s) Object.assign(c, { assigned: true, to: `${s.name} - ${s.mobile}`, toEmp: s.emp, mine: s.emp === me.emp });
          else if (to === "") Object.assign(c, { assigned: false, to: "", toEmp: "", mine: false });
        }
        if (st === "done") {
          c.resolutionCode = resSel.value;
          c.rootCause = rootSel.value;
        }
        if (st !== c.status) {
          const extra = st === "done" ? ` · ${c.resolutionCode} / ${c.rootCause}` : "";
          c.log.push({ kind: "status", text: `Status changed: ${CASE_STATUS[c.status]} → ${CASE_STATUS[st]}${extra}`, by: me.name, at: new Date(now.getTime() + 1) });
          c.status = st;
        }
        if (t.length >= 3) { addRemark(t); rem.value = ""; V("#ceCnt").textContent = "0/300"; }
        drawLog(); sync();
        toast(`Case ${c.id} updated (demo)`, "success");
      });
      sync(); drawLog();
      return root;
    },

    /* ---- Customer list: All / Active / Inactive / Suspended, A–Z, ⚙ → Invoice ---- */
    customers({ view = "", days = 30, focus = false } = {}) {
      const P = OFFICE;
      const VIEWS = {
        online: ["Online Customers", (c) => c.online, P.counts.online],
        expired: ["Expired Customers", (c) => c.status === "expired", P.counts.expired],
        renewal: [`Upcoming Renewal (${days === 1 ? "today" : `${days} days`})`, null, 0],
      };
      let tab = view === "active" || view === "inactive" || view === "suspended" ? view : "all";
      const fixed = VIEWS[view];
      const TABS = [["all", "All"], ["active", "Active"], ["inactive", "Inactive"], ["suspended", "Suspended"]];
      const root = el(`
        <section class="app" data-screen="customers">
          ${subHead(fixed ? fixed[0] : "Customer")}
          ${fixed ? "" : `<div class="tabs" role="tablist">${TABS.map(([k, l]) => `<button role="tab" data-tab="${k}" class="${k === tab ? "on" : ""}" aria-selected="${k === tab}">${l}</button>`).join("")}</div>`}
          <div class="search-row">
            <select id="qBy" class="search-by" aria-label="Search by">
              <option value="">Select</option>
              <option value="mobile">Mobile</option>
              <option value="ip">IP</option>
              <option value="userId">User ID</option>
            </select>
            <label class="search">${I.search}<input id="q" type="search" placeholder="Select search type first" aria-label="Search customers" disabled /></label>
          </div>
          <div class="scroll"><div class="list" id="list"></div><p class="more-note" id="note"></p></div>
          ${navHTML("")}
        </section>`);
      const q = $("#q", root), qBy = $("#qBy", root);
      const match = (c) => {
        if (view === "renewal") return expiring(days).includes(c);
        if (fixed) return fixed[1](c);
        if (tab === "all") return true;
        return tab === "active" ? c.status === "active" || c.status === "new" : c.status === tab;
      };
      const matchQuery = (c, t, by) => {
        if (!by || !t) return true;
        if (by === "mobile") return (c.mobile || "").toLowerCase().includes(t);
        if (by === "ip") return (devOf(c).wanIp || "").toLowerCase().includes(t);
        if (by === "userId") return (c.userId || "").toLowerCase().includes(t);
        return true;
      };
      const syncSearchBox = () => {
        const by = qBy.value;
        q.disabled = !by;
        if (!by) { q.value = ""; q.placeholder = "Select search type first"; }
        else q.placeholder = `Search by ${by === "mobile" ? "Mobile" : by === "ip" ? "IP" : "User ID"}…`;
      };
      const draw = () => {
        const t = q.value.trim().toLowerCase(), by = qBy.value;
        const list = D.customers.filter((c) => match(c) && matchQuery(c, t, by))
          .sort((a, b) => a.user.localeCompare(b.user));
        let last = "";
        $("#list", root).innerHTML = list.length
          ? list.map((c) => {
            const L = c.user[0].toUpperCase();
            const head = L !== last ? `<h5 class="letter" id="L-${L}">${L}</h5>` : "";
            last = L;
            return `${head}
            <div class="card cust cust-row" data-info="${c.id}" role="button" tabindex="0">
              <div class="cust-left">
                <div class="cust-top">
                  <i class="dot-st${c.online ? " live" : ""}" title="${c.online ? "Online" : "Offline"}"></i>
                  <b class="cust-uname">${esc(c.user)}</b>
                  ${statusBadge(c.status)}
                </div>
                <div class="cust-meta">
                  <small>${esc(c.title)} ${esc(c.name)} · ${esc(c.userId || "")}</small>
                  <small class="cust-lco">${esc(c.lcoCode || "LCO1001")} · ${esc(c.lcoName || "Partner1001")}</small>
                </div>
              </div>
              <div class="cust-qacts">
                <button class="cust-qbtn" data-mac="${c.id}" aria-label="Mac Res for ${esc(c.user)}">Mac Res</button>
                ${devOf(c).isIndinet
                  ? `<button class="cust-qbtn" data-dev="${c.id}" aria-label="Device details for ${esc(c.user)}">${I.router}<span>Device</span></button>`
                  : ""}
              </div>
            </div>`;
          }).join("")
          : `<div class="empty">${I.search}<b>No customer found</b><p>Try another tab or search term.</p></div>`;
        const listEl = $("#list", root);
        $$("[data-mac]", listEl).forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); const c = findCust(+b.dataset.mac); if (c) openMacSheet(c); }));
        $$("[data-dev]", listEl).forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); const c = findCust(+b.dataset.dev); if (c) openDeviceView(c); }));
        $$("[data-info]", listEl).forEach((b) => b.addEventListener("click", () => go("custDetail", { id: +b.dataset.info })));
        const total = fixed ? fixed[2] : tab === "all" ? P.counts.customers : tab === "active" ? P.counts.active : tab === "inactive" ? P.counts.inactive : 0;
        $("#note", root).textContent = list.length && total > list.length ? `Showing ${list.length} of ${total} in this demo` : "";
      };
      $$("[data-tab]", root).forEach((b) => b.addEventListener("click", () => {
        tab = b.dataset.tab;
        $$("[data-tab]", root).forEach((x) => { const on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-selected", on); });
        draw();
      }));
      q.addEventListener("input", draw);
      qBy.addEventListener("change", () => { syncSearchBox(); draw(); });
      syncSearchBox();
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

    /* ---- Create Customer ---- */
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
        ["bLut", "LUT Number", "text", false, 'maxlength="30"'],
        ["bPan", "PAN Number", "text", false, 'maxlength="10"'],
        ["bDob", "Date of Birth", "date", false, ""],
      ];
      const addressOptions = {
        India: {
          "West Bengal": ["Kolkata", "Howrah", "Hooghly", "North 24 Parganas", "South 24 Parganas"],
          Bihar: ["Patna", "Gaya", "Muzaffarpur"],
          Odisha: ["Khordha", "Cuttack", "Puri"],
          Jharkhand: ["Ranchi", "Dhanbad", "Bokaro"],
        },
      };
      const documents = [
        ["identity", "Identity Proof", KYC_ID_OPTIONS],
        ["address", "Address Proof", KYC_ADDR_OPTIONS],
        ["photo", "User Passport Photo"],
        ["others", "Others"],
      ];
      const field = (id, label, attrs = "", required = false) => `<label class="fl"><small>${label}${required ? " *" : ""}</small><input id="${id}" ${attrs} ${required ? "required" : ""}/></label>`;
      const select = (id, label, options) => `<label class="fl"><small>${label}</small><select id="${id}"><option value="">Select ${label.replace(/ \*$/, "")}</option>${options.map((option) => `<option>${esc(option)}</option>`).join("")}</select></label>`;
      const step = (number, title, content) => `<details class="cc-step"${number === 1 ? " open" : ""}>
        <summary><span class="cc-step-number">${number}</span><span>${title}</span>${I.chev}</summary>
        <div class="cc-step-content">${content}</div>
      </details>`;
      const root = el(`
        <section class="app" data-screen="create-customer">
          ${subHead("Create Customer")}
          <div class="scroll pad cc-steps">
            ${step(1, "General Information", `
              <label class="fl"><small>Title</small><select id="bTitle">${["Mr", "Mrs", "Ms", "Dr"].map((t) => `<option>${t}</option>`).join("")}</select></label>
              ${F.map(([id, l, type, req, attrs]) => `
                <label class="fl${id === "bMob" ? " with-otp" : ""}"><small>${l}${req ? " *" : ""}</small>
                  <input id="${id}" type="${type}" ${attrs} ${req ? "required" : ""} placeholder="${l}" />
                  ${id === "bMob" ? `<button type="button" class="in-otp" id="bSendOtp">Send OTP</button>` : ""}
                </label>
                ${id === "bMob" ? `
                  <div class="cc-otp" id="bOtpBox" hidden>
                    <small>Enter OTP * (demo: ${DEMO_OTP})</small>
                    <div class="cc-otp-row">
                      <input id="bOtp" type="tel" inputmode="numeric" maxlength="4" placeholder="4-digit OTP" autocomplete="off" />
                      <button type="button" class="btn sm" id="bVerifyOtp">Verify</button>
                    </div>
                  </div>
                  <p class="who cc-mob-ok" id="bMobOk" hidden>${I.check}Mobile verified</p>` : ""}`).join("")}
            `)}
            ${step(2, "Address Information", `
              ${field("bAddr", "Address", 'maxlength="120"', true)}
              ${field("bPin", "Pincode", 'inputmode="numeric" maxlength="6"', true)}
              ${field("bCity", "City", 'maxlength="60"', true)}
              ${select("bCountry", "Country *", Object.keys(addressOptions))}
              ${select("bState", "State *", [])}
              ${select("bDistrict", "District *", [])}
            `)}
            ${step(3, "Network Location Information", `
              <h5>Location Information</h5>
              ${select("bArea", "Service Area", ["Demo Area 1", "Demo Area 2"])}
              ${select("bLevel", "Associated level", ["Demo Level 1", "Demo Level 2"])}
              <div class="cc-coordinates">
                ${field("bLat", "Latitude", 'type="number" min="-90" max="90" step="any"')}
                ${field("bLon", "Longitude", 'type="number" min="-180" max="180" step="any"')}
              </div>
              <h5>Network Information</h5>
              ${select("bNetwork", "Network Type", ["Portal", "Demo Network"])}
            `)}
            ${step(4, "Additional Information", `
              ${select("bPartner", "Partner/Reseller Employee", ["Demo Employee 1", "Demo Employee 2"])}
              ${select("bPlan", "Plan", PLANS.map((plan) => plan.name))}
            `)}
            ${step(5, "Documents", `
              <label class="fl"><small>Document</small>
                <select id="cc-doc-type"><option value="">Select document</option>
                  ${documents.map(([key, label]) => `<option value="${key}">${label}${key === "others" ? " (optional)" : " *"}</option>`).join("")}
                </select>
              </label>
              ${documents.map(([key, label, types]) => `<fieldset class="cc-document" data-cc-doc="${key}" hidden>
                <legend>${label}</legend>
                ${types ? select(`cc-${key}-type`, "Proof Type *", types) + field(`cc-${key}-number`, "Document Number", 'maxlength="40"', true) : ""}
                <label class="cc-doc-upload">
                  <input id="cc-${key}-file" type="file" accept=".jpg,.jpeg,.pdf,image/jpeg,application/pdf" aria-label="Choose file for ${label}" ${key === "others" ? "" : "required"} />
                  <span class="cc-doc-icon">${I.doc}</span>
                  <span><b data-cc-file-name>Choose file</b><small>JPEG or PDF, up to 1 MB</small></span>
                  ${I.plus}
                </label>
              </fieldset>`).join("")}
            `)}
            <p class="more-note">Demo: the customer is kept only in this browser tab.</p>
          </div>
          <div class="actbar cc-save">
            <p class="hint err" id="cerr" role="status"></p>
            <button class="btn" id="bSave"><span class="lbl">Save</span></button>
          </div>
        </section>`);
      const v = (id) => $("#" + id, root);
      const err = $("#cerr", root), btn = $("#bSave", root);
      const sendBtn = v("bSendOtp"), otpBox = v("bOtpBox"), otpInp = v("bOtp"), mobOk = v("bMobOk");
      let otpVerified = false, verifiedMob = "", sentMob = "";
      const steps = $$(".cc-step", root);
      const openStep = (section) => steps.forEach((step) => { step.open = step === section; });
      steps.forEach((section) => $("summary", section).addEventListener("click", (event) => {
        event.preventDefault();
        const open = !section.open;
        openStep(open ? section : null);
        if (open) section.scrollIntoView({ block: "start" });
      }));
      const country = v("bCountry"), stateSelect = v("bState"), district = v("bDistrict");
      const fillAddressOptions = (control, placeholder, values) => {
        control.replaceChildren(new Option(placeholder, ""), ...values.map((value) => new Option(value, value)));
        control.disabled = values.length === 0;
      };
      const updateDistricts = () => {
        const districts = addressOptions[country.value]?.[stateSelect.value] || [];
        fillAddressOptions(district, stateSelect.value ? "Select District" : "Select State first", districts);
      };
      const updateStates = () => {
        const states = Object.keys(addressOptions[country.value] || {});
        fillAddressOptions(stateSelect, country.value ? "Select State" : "Select Country first", states);
        updateDistricts();
      };
      country.value = "India";
      country.addEventListener("change", updateStates);
      stateSelect.addEventListener("change", updateDistricts);
      updateStates();

      const docSelect = v("cc-doc-type"), docPanels = $$("[data-cc-doc]", root);
      const showDocument = (key) => {
        docSelect.value = key;
        docPanels.forEach((panel) => { panel.hidden = panel.dataset.ccDoc !== key; });
      };
      docSelect.addEventListener("change", () => showDocument(docSelect.value));
      docPanels.forEach((panel) => {
        const input = $('input[type="file"]', panel);
        const label = $("[data-cc-file-name]", panel);
        input.addEventListener("change", () => {
          const file = input.files[0];
          const error = file && kycFileError(file);
          if (error) { input.value = ""; toast(error, "error"); }
          label.textContent = input.files[0]?.name || "Choose file";
        });
      });
      const fail = (id, msg) => {
        const input = v(id), panel = input.closest("[data-cc-doc]");
        openStep(input.closest(".cc-step"));
        if (panel) showDocument(panel.dataset.ccDoc);
        shake(input.closest(".fl, .cc-doc-upload") || otpBox);
        err.textContent = msg;
        toast(msg, "error");
        input.focus();
      };
      digitsOnly(v("bMob"), 10);
      digitsOnly(otpInp, 4);
      digitsOnly(v("bTel"), 12);
      digitsOnly(v("bPin"), 6);
      v("bMob").addEventListener("input", () => {
        if (sentMob && v("bMob").value !== sentMob) {
          sentMob = "";
          otpBox.hidden = true;
          otpInp.value = "";
          otpVerified = false; verifiedMob = "";
          mobOk.hidden = true;
          sendBtn.disabled = false; sendBtn.textContent = "Send OTP"; sendBtn.classList.remove("ok");
        }
      });
      sendBtn.addEventListener("click", () => {
        const mob = v("bMob").value;
        if (!isMobile(mob)) return fail("bMob", "Enter a valid 10-digit mobile number");
        otpVerified = false; verifiedMob = "";
        mobOk.hidden = true;
        sentMob = mob;
        otpBox.hidden = false;
        otpInp.value = "";
        sendBtn.textContent = "Resend";
        err.textContent = "";
        toast(`OTP sent to ${fmtMobile(mob)} (demo: ${DEMO_OTP})`);
        setTimeout(() => otpInp.focus(), 100);
      });
      v("bVerifyOtp").addEventListener("click", () => {
        const mob = v("bMob").value;
        if (!sentMob || sentMob !== mob) return fail("bMob", "Send an OTP to this mobile number first");
        if (otpInp.value.trim() !== DEMO_OTP) {
          shake(otpBox);
          otpInp.value = "";
          toast(`Incorrect OTP — try ${DEMO_OTP}`, "error");
          return;
        }
        otpVerified = true; verifiedMob = mob;
        otpBox.hidden = true;
        mobOk.hidden = false;
        sendBtn.textContent = "Verified"; sendBtn.disabled = true; sendBtn.classList.add("ok");
        err.textContent = "";
        toast("Mobile verified (demo)", "success");
      });
      v("bAadhaar").addEventListener("input", (e) => { const d = e.target.value.replace(/\D/g, "").slice(0, 12); e.target.value = d.replace(/(\d{4})(?=\d)/g, "$1 "); });
      v("bGst").addEventListener("input", (e) => { e.target.value = e.target.value.toUpperCase().replace(/[^0-9A-Z]/g, "").slice(0, 15); });
      v("bUser").addEventListener("input", (e) => { e.target.value = e.target.value.toLowerCase().replace(/[^a-z0-9._-]/g, ""); });
      btn.addEventListener("click", () => {
        const name = v("bName").value.trim(), mob = v("bMob").value, user = v("bUser").value.trim();
        const email = v("bEmail").value.trim(), gst = v("bGst").value, aad = v("bAadhaar").value.replace(/\s/g, "");
        if (name.length < 2) return fail("bName", "Enter the customer name");
        if (!isMobile(mob)) return fail("bMob", "Enter a valid 10-digit mobile number");
        if (!otpVerified || verifiedMob !== mob) return fail("bMob", "Verify mobile number with OTP (1111) first");
        if (!/^[a-z0-9._-]{4,30}$/.test(user)) return fail("bUser", "User Name: 4–30 letters, numbers, . _ -");
        if (D.customers.some((c) => c.user === user)) return fail("bUser", "This User Name is already taken");
        if (email && !isEmail(email)) return fail("bEmail", "Enter a valid email");
        if (gst && gst.length !== 15) return fail("bGst", "GST Number must be 15 characters");
        if (aad && aad.length !== 12) return fail("bAadhaar", "Aadhaar Card Number must be 12 digits");
        const value = (id) => v(id).value.trim();
        for (const [id, label] of [["bAddr", "address"], ["bCity", "city"], ["bCountry", "country"], ["bState", "state"], ["bDistrict", "district"]]) {
          if (!value(id)) return fail(id, `${v(id).tagName === "SELECT" ? "Select" : "Enter"} the ${label}`);
        }
        if (!/^\d{6}$/.test(value("bPin"))) return fail("bPin", "Enter a 6-digit pincode");
        if (!v("bLat").validity.valid) return fail("bLat", "Latitude must be between -90 and 90");
        if (!v("bLon").validity.valid) return fail("bLon", "Longitude must be between -180 and 180");
        const uploads = [];
        for (const [key, label, types] of documents) {
          const type = types ? value(`cc-${key}-type`) : "";
          const number = types ? value(`cc-${key}-number`) : "";
          if (types && !types.includes(type)) return fail(`cc-${key}-type`, `Select a document type for ${label}`);
          if (types && number.length < 4) return fail(`cc-${key}-number`, `Enter a valid document number for ${label}`);
          const fileId = `cc-${key}-file`, file = v(fileId).files[0];
          if (key === "others" && !file) continue;
          const error = kycFileError(file);
          if (error) return fail(fileId, `${label}: ${error}`);
          uploads.push({ key, type, number, file });
        }
        const kyc = { others: null, ...Object.fromEntries(uploads.map(({ key, type, number, file }) => [
          key, { ...(type ? { type, number } : {}), file: file.name, url: URL.createObjectURL(file), isImg: isKycImage(file), verified: true },
        ])) };
        const plan = PLANS.find((entry) => entry.name === value("bPlan"));
        err.textContent = "";
        const c = {
          id: Math.max(0, ...D.customers.map((x) => x.id)) + 1,
          userId: `USR${1001 + D.customers.length}`,
          name, title: v("bTitle").value, user, mobile: mob, status: "new", online: false, ott: false,
          lcoCode: D.LCOS[0][0], lcoName: D.LCOS[0][1],
          plan: plan?.name || "—", expiry: new Date(Date.now() + (plan?.days || 30) * 864e5), email: email || "—",
          activated: new Date(), packPurchasedAt: new Date(), expiredAt: new Date(), suspendedAt: new Date(),
          balance: "0.00", address: [value("bAddr"), value("bCity"), value("bDistrict"), value("bState"), value("bPin"), value("bCountry")].filter(Boolean).join(", "), mac: "Not bound",
          telephone: value("bTel"), caf: value("bCaf"), gst, aadhaar: aad, lut: value("bLut"),
          pan: value("bPan"), dateOfBirth: value("bDob"),
          location: { serviceArea: value("bArea"), associatedLevel: value("bLevel"), latitude: value("bLat"), longitude: value("bLon"), networkType: value("bNetwork") },
          partnerEmployee: value("bPartner"), kyc,
          docs: [["Aadhaar Card", !!aad || kyc.identity.type === "Aadhar Card"], ["Address Proof", true], ["Photo", true], ["CAF Form", !!value("bCaf")]], items: [],
        };
        D.customers.push(c);
        OFFICE.counts.customers += 1;
        state.custNew = c.id;
        successSheet("Customer created", `${esc(c.title)} ${esc(name)}<br/>User Name: <b>${esc(user)}</b> · Mobile: ${mob}`, "Done", () => { closeSheet(); back(); });
        toast("Customer created (demo)", "success");
      });
      return root;
    },

    /* ---- Customer Details (ⓘ) + account actions ---- */
    custDetail({ id }) {
      const c = findCust(id);
      const G = [
        ["Others", [["mac", I.router, "MAC Reset"], ["docs", I.doc, "Document"]]],   // Device Details opens from the Device card above
      ];
      const root = el(`
        <section class="app" data-screen="customer-detail">
          ${subHead("Customer Details")}
          <div class="scroll pad" id="cdBody"></div>
          <div class="actbar">
            <button class="btn ghost sm" data-b="case">${I.ticket}Create Case</button>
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
            <span><small>LCO</small><b>${esc(c.lcoCode || "LCO1001")} · ${esc(c.lcoName || "Partner1001")}</b></span>
          </div>
          ${(() => { const d = devOf(c), sg = rxBand(d.rx, d.on); return `
          <h4 class="sec-h">Device</h4>
          <button class="card cd-dev" data-a="device">
            <span class="tic t1">${I.router}</span>
            ${d.isIndinet
              ? `<span class="cd-dev-t"><b>${esc(d.model)}</b><small><i class="dv-dot ${d.on ? "on" : ""}"></i>${d.on ? `Online · up ${dur(Date.now() - d.bootAt)}` : `Offline · last seen ${ago(d.lastSeen)}`}</small>
                <small>Signal <b class="sg-${sg[1]}">${sg[0]}</b> · ${d.on ? `${d.rx.toFixed(2)} dBm · ${d.clients.filter((x) => x.on).length} devices connected` : "no live data"}</small></span>`
              : `<span class="cd-dev-t"><b>${esc(d.model)}</b><small><i class="dv-dot ${d.on ? "on" : ""}"></i>${d.on ? "Online" : "Offline"} · IP ${esc(d.wanIp)}</small>
                <small>${esc(d.wanType)} · MAC ${esc(c.mac === "Not bound" ? d.mac : c.mac)}</small></span>`}
            ${I.chev}
          </button>`; })()}
          ${(() => { const uc = D.cases.filter((x) => x.user === c.user); return `
          <h4 class="sec-h">Case History</h4>
          <button class="card cd-dev" data-a="caseHistory">
            <span class="tic t2">${I.ticket}</span>
            <span class="cd-dev-t"><b>All tickets for this account</b><small>${uc.length} case${uc.length === 1 ? "" : "s"} (Open, WIP, Completed &amp; Closed)</small></span>
            ${I.chev}
          </button>`; })()}
          <h4 class="sec-h">Internet Plan</h4>
          <div class="card cd-plan">
            <span class="tic t1">${I.wifi}</span>
            <span><b>${esc(c.plan)}</b><small>${p ? `${p.speed} · Unlimited · ₹ ${p.price}` : "No plan yet"}</small>
            <small>${I.calendar}${c.status === "expired" ? "Expired on" : "Valid till"} ${dmy(c.expiry)}</small></span>
          </div>
          <h4 class="sec-h">OTT Plan</h4>
          <div class="card cd-plan"><span class="tic t3">${I.play}</span><span><b>${c.ott && p ? `${p.ott} OTT Apps` : "Not subscribed"}</b><small>${c.ott && p ? `Included with ${esc(c.plan)}` : "Comes with a plan"}</small></span></div>
          <h4 class="sec-h">Contact Details</h4>
          <div class="cd-contact cd-contact-2">
            <button data-toast="Calling ${c.mobile} (demo)">${I.phone}<span>Call</span><small>${c.mobile}</small></button>
            <button data-toast="Address: ${esc(c.address)}">${I.pin}<span>Address</span><small>${esc(c.address)}</small></button>
          </div>
          ${G.map(([h, items]) => `
            <h4 class="sec-h">${h}</h4>
            <div class="card acc-grid">${items.map(([k, ic, l]) => `<button class="acc" data-a="${k}"><span class="acc-ic">${ic}</span><span>${l}</span></button>`).join("")}</div>`).join("")}
          <span class="demo-tag">Demo • actions are simulated</span>`;
        $$("[data-a]", root).forEach((b) => b.addEventListener("click", () => ACT[b.dataset.a]()));
      };
      const ACT = {
        mac: () => openMacSheet(c),
        docs: () => go("custKyc", { id: c.id }),
        device: () => openDeviceView(c),
        caseHistory: () => go("cases", { user: c.user }),
      };
      $('[data-b="case"]', root).addEventListener("click", () => go("newCase", { user: c.user }));
      draw();
      return root;
    },

    /* ---- Device Details (read-only): live status, performance, connected devices, Wi-Fi, WAN/LAN + Ping test ---- */
    device({ id, tab: tab0 = "overview" }) {
      const c = findCust(id), d = devOf(c);
      let tab = tab0, cf = "all";
      const TABS = [["overview", "Overview"], ["perf", "Performance"], ["clients", "Connected"], ["wifi", "Wi-Fi"], ["wan", "WAN & LAN"]];
      const root = el(`
        <section class="app" data-screen="device">
          ${subHead("Device Details", `<span class="ro-chip">${I.eye}View only</span>`, esc(c.user))}
          <div class="scroll pad" id="dvS">
            <div class="dv-hero" id="dvHero"></div>
            <div class="dv-quick" id="dvQuick"></div>
            <div class="card dv-ping">
              <div class="dv-ping-h"><span class="tic t2">${I.ping}</span><span><b>Ping Diagnostic</b><small>Check whether an IP address responds (demo)</small></span></div>
              <div class="dv-ping-row">
                <label class="dv-ping-ip">Target IP <input id="pIp" type="text" inputmode="decimal" autocomplete="off" placeholder="IPv4 address" value="${d.on ? esc(d.wanIp) : ""}" /></label>
                <label class="dv-pk">Packets <select id="pN" aria-label="Packets"><option>4</option><option>10</option></select></label>
                <button class="btn sm" id="pGo">${I.ping}Start ping</button>
              </div>
              <div class="term" id="term" hidden></div>
              <div class="ping-sum" id="pSum" hidden></div>
            </div>
            <button class="card cd-dev dv-st-btn" id="dvSpeed">
              <span class="tic t1">${I.trend}</span>
              <span class="cd-dev-t"><b>Router Speed Test</b><small>Test live Ping, Download &amp; Upload speed</small></span>
              ${I.chev}
            </button>
            <div class="tabs dv-tabs" role="tablist">${TABS.map(([k, l]) => `<button role="tab" data-tab="${k}">${l}</button>`).join("")}</div>
            <div id="dvTab" class="dv-tab"></div>
            <p class="ro-note">${I.lock}View only. Device settings can be changed only by the customer or the NOC, not from this app.</p>
          </div>
        </section>`);
      const V = (s) => $(s, root);
      const here = stack[stack.length - 1];
      const sg = () => rxBand(d.rx, d.on);
      const pct = (v, lo, hi) => Math.max(3, Math.min(100, ((v - lo) / (hi - lo)) * 100));
      const lvl = (v, warn, bad) => (v >= bad ? "bad" : v >= warn ? "mid" : "ok");
      const meter = (label, ic, val, unit, p, cls) => `<div class="meter"><span class="meter-l">${ic}${label}</span><b class="sg-${cls}">${val}${unit}</b><i><em class="m-${cls}" style="width:${p}%"></em></i></div>`;
      const kv = (rows) => `<div class="kv">${rows.filter(Boolean).map(([k, v, cp]) => `<span><small>${k}</small><b>${v}${cp ? `<button class="copy" data-copy="${esc(cp)}" aria-label="Copy ${k}">${I.copy}</button>` : ""}</b></span>`).join("")}</div>`;
      const bars = (rssi) => { const n = rssi == null ? 0 : rssi > -50 ? 4 : rssi > -60 ? 3 : rssi > -70 ? 2 : 1; return `<span class="sbars s${n}"><i></i><i></i><i></i><i></i></span>`; };

      const drawHero = () => {
        V("#dvHero").innerHTML = `
          <div class="dv-ic">${I.router}<i class="dv-dot ${d.on ? "on" : ""}"></i></div>
          <div class="dv-ht">
            <b>${esc(d.model)}</b><small>${esc(d.kind)}</small>
            <span class="dv-st ${d.on ? "on" : ""}">${d.on ? `● Online · up ${dur(Date.now() - d.bootAt)}` : `● Offline · last seen ${ago(d.lastSeen)}`}</span>
          </div>
          <button class="dv-sync" id="dvSync" aria-label="Refresh device data">${I.refresh}<small>${Date.now() - d.syncedAt < 60000 ? "Refreshed just now" : `Refreshed ${ago(d.syncedAt)}`}</small></button>`;
        V("#dvQuick").innerHTML = [
          [I.router, "Hostname / IP", esc(d.wanIp), "WAN IP", ""],
          [I.trend, "TX signal", d.on ? `${d.tx.toFixed(2)} dBm` : "—", "Optical transmit power", ""],
          [I.users, "Connected devices", d.on ? d.clients.filter((x) => x.on).length : 0, "Active devices", "ok"],
          [I.wifi, "RX signal", d.on ? `${d.rx.toFixed(2)} dBm` : "—", sg()[0], sg()[1]],
        ].map(([ic, l, v, s2, cls], index) => `<button type="button" class="dq" data-quick-tab="${["overview", "perf", "clients", "perf"][index]}"><span class="dq-l">${ic}${l}</span><b class="sg-${cls}">${v}</b><small>${s2}</small></button>`).join("");
        $$("[data-quick-tab]", root).forEach((card) => card.addEventListener("click", () => {
          tab = card.dataset.quickTab;
          drawTab();
          V(`[data-tab="${tab}"]`).focus({ preventScroll: true });
          V(".dv-tabs").scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
        }));
        V("#dvSync").addEventListener("click", refresh);
      };
      const TABV = {
        overview: () => kv([
          ["Model", esc(d.model)], ["Device type", esc(d.kind)], ["Brand", esc(d.brand)],
          ["Serial number", d.serial, d.serial], ["Firmware", d.fw], ["Hardware", d.hw],
          ["Device MAC", d.mac, d.mac], ["Bound MAC (account)", esc(c.mac)],
          ["WAN IP", d.wanIp, d.on ? d.wanIp : ""], ["LAN IP", d.lanIp],
          ["Status", d.on ? `<span class="sg-ok">Online</span>` : `<span class="sg-bad">Offline</span>`],
          ["Up time", d.on ? dur(Date.now() - d.bootAt) : "—"], ["Last switched on", stamp(new Date(d.bootAt))],
          ["Installed on", dmy(d.installedAt)],
          d.macResets.length ? ["Last MAC reset", `${stamp(d.macResets[0].at)} · ${esc(d.macResets[0].by)}${d.macResets[0].remark ? `<br/><span class="muted">“${esc(d.macResets[0].remark)}”</span>` : ""}`] : null,
        ]),
        perf: () => {
          const max = Math.max(...d.usage7.map((x) => x[0] + x[1]));
          const days = Array.from({ length: 7 }, (_, k) => new Date(Date.now() - (6 - k) * 864e5));
          return `
          <div class="card dv-card">
            <h5>Fibre (optical) signal</h5>
            <div class="optic">
              <span><small>Rx power</small><b class="sg-${sg()[1]}">${d.on ? d.rx.toFixed(2) : "—"} <em>dBm</em></b><small class="sg-${sg()[1]}">${sg()[0]}</small></span>
              <span><small>Tx power</small><b>${d.on ? d.tx.toFixed(2) : "—"} <em>dBm</em></b><small>Normal</small></span>
            </div>
            <div class="rx-scale"><i class="z-bad"></i><i class="z-mid"></i><i class="z-ok"></i>${d.on ? `<em style="left:${pct(d.rx, -30, -14)}%"></em>` : ""}</div>
            <div class="rx-lbl"><span style="left:0">-30</span><span style="left:31.25%">-25</span><span style="left:62.5%">-20</span><span>-14 dBm</span></div>
          </div>
          <div class="card dv-card">
            <h5>Live throughput <small>(plan ${d.cap >= 1000 ? d.cap / 1000 + " Gbps" : d.cap + " Mbps"})</small></h5>
            ${meter("Download", I.down, d.on ? d.down : 0, " Mbps", d.on ? pct(d.down, 0, d.cap) : 3, "ok")}
            ${meter("Upload", I.up, d.on ? d.up : 0, " Mbps", d.on ? pct(d.up, 0, d.cap) : 3, "ok")}
          </div>
          <div class="card dv-card">
            <h5>Device health</h5>
            ${meter("CPU", I.cpu, d.on ? d.cpu : "—", d.on ? "%" : "", d.on ? d.cpu : 3, lvl(d.cpu, 60, 85))}
            ${meter("Memory", I.box, d.mem, "%", d.mem, lvl(d.mem, 70, 90))}
            ${meter("Temperature", I.temp, d.on ? d.temp : "—", d.on ? "°C" : "", d.on ? pct(d.temp, 20, 80) : 3, lvl(d.temp, 55, 65))}
          </div>
          <div class="card dv-card">
            <h5>Stability · last 24 hours</h5>
            <div class="stab">
              <span><b class="sg-${d.drops24 > 3 ? "bad" : d.drops24 ? "mid" : "ok"}">${d.drops24}</b><small>Link drops</small></span>
              <span><b class="sg-${d.reboots24 > 1 ? "bad" : d.reboots24 ? "mid" : "ok"}">${d.reboots24}</b><small>Reboots</small></span>
              <span><b class="sg-${d.latency > 25 ? "bad" : d.latency > 12 ? "mid" : "ok"}">${d.latency}<em>ms</em></b><small>Avg latency</small></span>
              <span><b class="sg-${d.loss > 2 ? "bad" : d.loss > 0.5 ? "mid" : "ok"}">${d.loss}<em>%</em></b><small>Packet loss</small></span>
            </div>
          </div>
          <div class="card dv-card">
            <h5>Data usage · last 7 days <small>(${d.usage7.reduce((a, x) => a + x[0] + x[1], 0).toFixed(1)} GB)</small></h5>
            <div class="ubars">${d.usage7.map(([dn, up], k) => `<span title="${dn} GB down · ${up} GB up"><i style="height:${(dn / max) * 100}%"></i><i class="u" style="height:${(up / max) * 100}%"></i><small>${["S", "M", "T", "W", "T", "F", "S"][days[k].getDay()]}</small></span>`).join("")}</div>
            <div class="ulegend"><span><i></i>Download</span><span><i class="u"></i>Upload</span></div>
          </div>`;
        },
        clients: () => {
          const list = d.clients.filter((x) => cf === "all" || (cf === "on" ? x.on : !x.on));
          return `
          <div class="pg-chips cf">${[["all", "All", d.clients.length], ["on", "Active", d.clients.filter((x) => x.on).length], ["off", "Inactive", d.clients.filter((x) => !x.on).length]]
            .map(([k, l, n]) => `<button class="chip${k === cf ? " on" : ""}" data-cf="${k}">${l} · ${n}</button>`).join("")}</div>
          <div class="list">${list.length ? list.map((x) => `
            <div class="card cl ${x.on ? "" : "off"}">
              <span class="tic ${x.band === "LAN" ? "t3" : "t1"}">${x.band === "LAN" ? I.device : I.wifi}</span>
              <span class="cl-t"><b>${esc(x.host)}</b><small>${x.ip} · ${x.mac}</small>
                <small>${x.band === "LAN" ? "Wired (LAN)" : x.band === "5G" ? "5 GHz Wi-Fi" : "2.4 GHz Wi-Fi"} · ${x.rate}${x.on ? ` · ↓ ${x.down} MB ↑ ${x.up} MB` : ""}</small></span>
              <span class="cl-r">${x.band === "LAN" ? `<em class="badge st-inactive">LAN</em>` : `${bars(x.on ? x.rssi : null)}<small>${x.on ? x.rssi + " dBm" : "—"}</small>`}
                <em class="badge ${x.on ? "st-active" : "st-inactive"}">${x.on ? "Active" : "Inactive"}</em></span>
            </div>`).join("") : `<div class="empty">${I.wifi}<b>No devices</b></div>`}</div>`;
        },
        wifi: () => d.wifi.map((w) => `
          <div class="card dv-card wf">
            <div class="wf-h"><span class="tic ${w.on ? "t1" : "t5"}">${I.wifi}</span><span><b>${esc(w.ssid)}</b><small>${w.band}</small></span>
              <em class="badge ${w.on ? "st-active" : "st-inactive"}">${w.on ? "On" : "Off"}</em></div>
            ${kv([["Channel", w.ch], ["Channel width", w.width], ["Security", w.sec], ["Transmit power", w.power], ["Connected devices", w.n]])}
          </div>`).join(""),
        wan: () => `
          <h5 class="dv-h5">WAN (internet connection)</h5>
          ${kv([["Connection name", d.wanName], ["Type", d.wanType], ["Connection type", "IP_Routed"], ["VLAN ID", d.vlan],
            ["External IP", d.wanIp, d.on ? d.wanIp : ""], ["Gateway", d.gateway], ["DNS", d.dns], ["Sent / Received", `${d.sent} GB / ${d.recv} GB`],
            ["Status", d.on ? `<span class="sg-ok">Connected</span>` : `<span class="sg-bad">Disconnected</span>`]])}
          <h5 class="dv-h5">LAN</h5>
          ${kv([["LAN IP", d.lanIp], ["DHCP range", d.dhcp]])}
          <div class="lanp">${d.lan.map((p) => `<span class="${p.up ? "up" : ""}">${I.device}<b>LAN ${p.port}</b><small>${p.up ? p.speed : "Not connected"}</small></span>`).join("")}</div>`,
      };
      const drawTab = () => {
        here.params = { id, tab };
        $$("[data-tab]", root).forEach((b) => { const on = b.dataset.tab === tab; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); });
        const box = V("#dvTab");
        box.innerHTML = TABV[tab]();
        box.classList.remove("swap"); void box.offsetWidth; box.classList.add("swap");
        $$("[data-cf]", box).forEach((b) => b.addEventListener("click", () => { cf = b.dataset.cf; drawTab(); }));
        $$("[data-copy]", box).forEach((b) => b.addEventListener("click", () => { try { navigator.clipboard.writeText(b.dataset.copy); } catch (e) { /* blocked */ } toast(`Copied ${b.dataset.copy}`); }));
      };
      $$("[data-tab]", root).forEach((b) => b.addEventListener("click", () => { tab = b.dataset.tab; drawTab(); }));

      // Refresh: re-read live values from the device (demo: small random changes)
      async function refresh() {
        const btn = V("#dvSync");
        if (btn.classList.contains("spin")) return;
        btn.classList.add("spin"); $("small", btn).textContent = "Refreshing…";
        await wait(1000);
        if (!root.isConnected) return;
        const j = (v, k, lo, hi) => Math.max(lo, Math.min(hi, Math.round(v + (Math.random() - 0.5) * k)));
        if (d.on) {
          Object.assign(d, { cpu: j(d.cpu, 14, 3, 95), mem: j(d.mem, 6, 20, 95), temp: j(d.temp, 3, 35, 75), down: j(d.down, d.cap * 0.2, 1, d.cap), up: j(d.up, d.cap * 0.06, 1, d.cap),
            rx: +(d.rx + (Math.random() - 0.5) * 0.4).toFixed(2), tx: +(d.tx + (Math.random() - 0.5) * 0.2).toFixed(2) });
          d.clients.forEach((x) => { if (x.on && x.rssi != null) x.rssi = j(x.rssi, 6, -88, -35); if (x.on) { x.down += Math.round(Math.random() * 40); x.up += Math.round(Math.random() * 8); } });
        }
        d.syncedAt = Date.now();
        drawHero(); drawTab();
        toast(d.on ? "Device data refreshed (demo)" : "Device is offline. Showing the last known data", d.on ? "success" : "");
      }

      // Simulated ping diagnostic. This never sends network requests.
      let pinging = false;
      V("#pGo").addEventListener("click", async () => {
        if (pinging) return;
        const input = V("#pIp"), ip = input.value.trim();
        const octets = ip.split(".");
        if (octets.length !== 4 || octets.some((part) => !/^\d{1,3}$/.test(part) || Number(part) > 255)) {
          toast("Enter a valid IPv4 address", "error");
          input.focus();
          return;
        }
        pinging = true;
        const btn = V("#pGo"), term = V("#term"), sum = V("#pSum"), N = +V("#pN").value;
        input.disabled = V("#pN").disabled = true;
        btn.disabled = true; btn.innerHTML = `${I.ping}Pinging…`;
        term.hidden = false; sum.hidden = true;
        term.innerHTML = `<p class="cmd">$ ping ${ip} -c ${N} -s 56</p>`;
        const router = ip === d.wanIp || ip === d.lanIp;
        const weak = router && d.rx < -25;
        const base = router ? (weak ? 26 : 4) : 14, jit = router ? (weak ? 40 : 6) : 12;
        const times = [];
        for (let k = 1; k <= N; k++) {
          await wait(650);
          if (!root.isConnected) return;
          const lost = (router && !d.on) || (weak && Math.random() < 0.25);
          const t = Math.round(base + Math.random() * jit);
          if (!lost) times.push(t);
          term.insertAdjacentHTML("beforeend", lost ? `<p class="lost">Request timed out. (seq=${k})</p>`
            : `<p>64 bytes from ${ip}: seq=${k} ttl=64 time=<b class="${t > 50 ? "bad" : t > 20 ? "mid" : ""}">${t} ms</b></p>`);
          term.scrollTop = term.scrollHeight;
        }
        const ok = times.length, loss = Math.round(((N - ok) / N) * 100);
        const avg = ok ? Math.round(times.reduce((a, x) => a + x, 0) / ok) : 0;
        const [verdict, cls, why] = !ok ? ["Unreachable", "bad", router ? "The router did not answer. It may be switched off, or the fibre is cut. Ask the customer to check the power and the PON light, or create a case." : "No reply."]
          : loss >= 20 || avg > 50 ? ["Poor", "bad", "Replies are slow or packets are lost."]
          : loss > 0 || avg > 20 ? ["Fair", "mid", "The connection works but is not perfect. Keep an eye on it."]
          : ["Good", "ok", "The target answers quickly with no packet loss."];
        sum.hidden = false;
        sum.innerHTML = `
          <div class="ps-h"><b class="sg-${cls}">${verdict}</b><small>${ip}</small></div>
          <div class="stab">
            <span><b>${N}</b><small>Sent</small></span><span><b>${ok}</b><small>Received</small></span>
            <span><b class="sg-${loss ? "bad" : "ok"}">${loss}<em>%</em></b><small>Loss</small></span>
            <span><b>${ok ? `${Math.min(...times)}/${avg}/${Math.max(...times)}` : "—"}</b><small>Min/Avg/Max ms</small></span>
          </div>
          <p class="ps-why">${why}</p>`;
        btn.disabled = false; btn.innerHTML = `${I.refresh}Ping again`;
        input.disabled = V("#pN").disabled = false;
        pinging = false;
      });

      $("#dvSpeed", root).addEventListener("click", () => go("speedTest", { id: c.id }));
      drawHero(); drawTab();
      return root;
    },

    /* ---- Router Speed Test (Ookla-style dark gauge, Ping/Download/Upload + 5-dot ratings) ---- */
    speedTest({ id } = {}) {
      const c = findCust(id), d = devOf(c);
      const ticks = [
        [0, 135], [5, 168.75], [10, 202.5], [50, 236.25], [100, 270],
        [250, 303.75], [500, 337.5], [750, 371.25], [1000, 405]
      ];
      const tickHtml = ticks.map(([lbl, deg]) => {
        const rad = (deg * Math.PI) / 180;
        const x = (120 + 78 * Math.cos(rad)).toFixed(1);
        const y = (120 + 78 * Math.sin(rad)).toFixed(1);
        return `<text x="${x}" y="${y}" class="st-tick">${lbl}</text>`;
      }).join("");
      const dots = (n = 0) => `<span class="st-dots">${[1, 2, 3, 4, 5].map((i) => `<i${i <= n ? ' class="on"' : ""}></i>`).join("")}</span>`;
      const root = el(`
        <section class="app" data-screen="speed-test">
          ${subHead("Internet Speed Test")}
          <div class="scroll pad st-body">
            <div class="st-kpis">
              <div class="card st-kpi"><small>Ping</small><b id="stPing">—</b><em>ms</em></div>
              <div class="card st-kpi"><small><i class="st-arr down">↓</i> Download</small><b id="stDown">—</b><em>Mbps</em></div>
              <div class="card st-kpi"><small><i class="st-arr up">↑</i> Upload</small><b id="stUp">—</b><em>Mbps</em></div>
            </div>
            <div class="st-exp">
              <div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="15" rx="2"/><path d="M3 9h18M12 14l4 4M12 14v5"/></svg><small>Browsing</small><span id="stEx1">${dots(0)}</span></div>
              <div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="7" width="20" height="10" rx="4"/><path d="M7 12h4M9 10v4M15.5 11.5h.01M17.5 12.5h.01"/></svg><small>Gaming</small><span id="stEx2">${dots(0)}</span></div>
              <div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9.5l5 2.5-5 2.5z"/></svg><small>Streaming</small><span id="stEx3">${dots(0)}</span></div>
              <div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="12" cy="10" r="2.5"/><path d="M7.5 17c.8-2.2 2.4-3.2 4.5-3.2s3.7 1 4.5 3.2"/></svg><small>Video calls</small><span id="stEx4">${dots(0)}</span></div>
            </div>
            <div class="st-gauge-wrap">
              <svg class="st-arc-svg" viewBox="0 0 240 240" aria-hidden="true">
                <defs>
                  <linearGradient id="stGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stop-color="#0d5fa6"/><stop offset="55%" stop-color="#127ec2"/><stop offset="100%" stop-color="#00aeee"/>
                  </linearGradient>
                </defs>
                <path class="st-arc-bg" d="M 49.3 190.7 A 100 100 0 1 1 190.7 190.7"/>
                <path class="st-arc-fg" id="stArcFg" d="M 49.3 190.7 A 100 100 0 1 1 190.7 190.7" stroke-dasharray="471.2" stroke-dashoffset="471.2"/>
                <circle cx="49.3" cy="190.7" r="6" class="st-end-dot"/>
                <circle cx="190.7" cy="190.7" r="6" class="st-end-dot"/>
                ${tickHtml}
              </svg>
              <button class="st-go-btn" id="stGo" aria-label="Start Internet Speed Test">
                <b id="stVal">GO</b>
                <small id="stUnit"></small>
              </button>
            </div>
            <p class="st-msg" id="stMsg">Tap GO to test the speed of ${esc(d.model)}</p>
            <div class="card st-srv">
              <div class="st-srv-col">
                <span class="st-srv-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="3.5"/><path d="M5 19c1.2-3 3.7-4.5 7-4.5s5.8 1.5 7 4.5"/></svg></span>
                <div><b>Indinet Broadband</b><small>${d.on ? esc(d.wanIp) : "Offline"}</small></div>
              </div>
              <div class="st-srv-col">
                <span class="st-srv-ico">${I.router}</span>
                <div><b>Indinet test server</b><small>Kolkata · demo</small></div>
              </div>
            </div>
          </div>
        </section>`);
      let running = false;
      const V = (s) => $(s, root);
      const setPct = (pct) => {
        const len = 471.2;
        V("#stArcFg").setAttribute("stroke-dashoffset", (len * (1 - Math.max(0, Math.min(100, pct)) / 100)).toFixed(1));
      };
      V("#stGo").addEventListener("click", async () => {
        if (running) return;
        if (!d.on) { toast("Router is offline — speed test unavailable (demo)", "error"); V("#stMsg").textContent = "Router is offline"; return; }
        running = true;
        const targetPing = d.latency || 8;
        const targetDown = Math.max(12, Math.round(d.cap * 0.88));
        const targetUp = Math.max(8, Math.round(targetDown * 0.72));
        V("#stPing").textContent = "…"; V("#stDown").textContent = "…"; V("#stUp").textContent = "…";
        V("#stMsg").textContent = "Testing latency…"; V("#stUnit").textContent = "ms";
        for (let i = 1; i <= 5; i++) {
          V("#stVal").textContent = Math.round(targetPing + (5 - i) * 2);
          setPct(i * 6);
          await wait(110);
        }
        V("#stPing").textContent = targetPing;
        V("#stMsg").textContent = "Testing download speed…"; V("#stUnit").textContent = "Mbps ↓";
        for (let i = 1; i <= 10; i++) {
          const cur = Math.round((targetDown * i) / 10);
          V("#stVal").textContent = cur;
          setPct(Math.min(100, (cur / 1000) * 100 + (cur > 0 ? 18 : 0)));
          await wait(110);
        }
        V("#stDown").textContent = targetDown;
        V("#stMsg").textContent = "Testing upload speed…"; V("#stUnit").textContent = "Mbps ↑";
        for (let i = 1; i <= 8; i++) {
          const cur = Math.round((targetUp * i) / 8);
          V("#stVal").textContent = cur;
          setPct(Math.min(100, (cur / 1000) * 100 + (cur > 0 ? 14 : 0)));
          await wait(110);
        }
        V("#stUp").textContent = targetUp;
        V("#stVal").textContent = "GO";
        V("#stUnit").textContent = "Test again";
        setPct(Math.min(100, (targetDown / 1000) * 100 + 20));
        V("#stEx1").innerHTML = dots(5);
        V("#stEx2").innerHTML = dots(targetPing < 20 ? 5 : 4);
        V("#stEx3").innerHTML = dots(targetDown >= 30 ? 5 : 4);
        V("#stEx4").innerHTML = dots(5);
        V("#stMsg").textContent = `Completed · ${targetDown} Mbps ↓ / ${targetUp} Mbps ↑ (demo)`;
        running = false;
      });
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

    /* ---- Subscriber / Business Report ---- */
    report() {
      const C = OFFICE.counts;
      const stF = repInit("today"), csF = repInit("today");
      const openCases = D.cases.filter((c) => c.status === "open" || c.status === "wip").length;
      const root = el(`
        <section class="app" data-screen="report">
          ${subHead("Subscriber Report", "", esc(OFFICE.name))}
          <div class="scroll pad">
            <div class="kpis">
              <button class="card kpi" data-go="customers"><small>Total customers ›</small><b>${C.customers}</b></button>
              <button class="card kpi" data-renew="7"><small>Expiring in 7 days ›</small><b>${expiring(7).length}</b></button>
              <button class="card kpi" data-go="cases"><small>Open cases ›</small><b>${openCases}</b></button>
              <button class="card kpi" data-view="online"><small>Online now ›</small><b>${C.online}</b></button>
            </div>
            <h4 class="sec-h">Customers by status</h4>
            <div class="card bars rep-card" id="repStCard">
              ${repFilterHTML("st", stF)}
              <div class="rep-bars" id="repStBars"></div>
            </div>
            <h4 class="sec-h">Cases</h4>
            <div class="card stackbar rep-card" id="repCsCard">
              ${repFilterHTML("cs", csF)}
              <div id="repCsBody"></div>
            </div>
          </div>
        </section>`);
      const drawSt = () => {
        const allowDrill = canViewStatusReports();
        const list = D.customers.filter((c) => repInRange(c.statusAt || c.activated, stF.from, stF.to));
        const st = [
          ["active", "Active", list.filter((c) => c.status === "active" || c.status === "new").length],
          ["inactive", "Inactive", list.filter((c) => c.status === "inactive" || c.status === "expired").length],
          ["suspended", "Suspended", list.filter((c) => c.status === "suspended").length],
        ];
        const max = Math.max(1, ...st.map((x) => x[2]));
        $("#repStBars", root).innerHTML = st.map(([k, l, n]) => allowDrill
          ? `<button class="bar" data-sr="${k}"><span>${l}</span><i><em class="b-${k}" style="width:${n ? Math.max(4, (n / max) * 100) : 0}%"></em></i><b>${n}</b>${I.chev}</button>`
          : `<div class="bar bar-ro"><span>${l}</span><i><em class="b-${k}" style="width:${n ? Math.max(4, (n / max) * 100) : 0}%"></em></i><b>${n}</b></div>`
        ).join("") + (allowDrill ? "" : `<p class="ce-rule">${I.alert}<span>Detailed reports are for <b>Team Lead</b> &amp; <b>Customer Support</b> only.</span></p>`);
        if (allowDrill) {
          $$("[data-sr]", $("#repStBars", root)).forEach((b) => b.addEventListener("click", () => {
            go("statusReport", { kind: b.dataset.sr, range: stF.kind, from: stF.from, to: stF.to, month: stF.month, year: stF.year });
          }));
        }
      };
      const drawCs = () => {
        const list = D.cases.filter((c) => repInRange(c.at, csF.from, csF.to));
        const cs = ["open", "wip", "done", "closed"].map((k) => [CASE_STATUS[k], list.filter((c) => c.status === k).length, k]);
        const csTot = Math.max(1, cs.reduce((n, x) => n + x[1], 0));
        $("#repCsBody", root).innerHTML = `
          <div class="sb">${cs.map(([l, n, k]) => `<i class="cs-${k}" style="flex:${n || 0.001}"></i>`).join("")}</div>
          <div class="sb-legend">${cs.map(([l, n, k]) => `<span><i class="cs-${k}"></i>${l} <b>${n}</b> <small>(${list.length ? Math.round((n / csTot) * 100) : 0}%)</small></span>`).join("")}</div>`;
      };
      wireRepFilter(root, "st", stF, drawSt);
      wireRepFilter(root, "cs", csF, drawCs);
      drawSt(); drawCs();
      $$("[data-view]", root).forEach((b) => b.addEventListener("click", () => go("customers", { view: b.dataset.view })));
      $('[data-go="customers"]', root).addEventListener("click", () => go("customers"));
      $('[data-go="cases"]', root).addEventListener("click", () => go("cases", { tab: "all" }));
      $("[data-renew]", root).addEventListener("click", () => go("customers", { view: "renewal", days: 7 }));
      return root;
    },

    /* ---- Status Report (Active / Inactive / Suspended): Date filter, Table, Download Excel (.xlsx) & CSV ---- */
    statusReport({ kind = "active", range = "today", from = "", to = "", month = null, year = null } = {}) {
      const fState = repInit(range, from, to, month, year);
      const title = { active: "Active Report", inactive: "Inactive Report", suspended: "Suspended Report" }[kind] || "Status Report";
      const matchStatus = (c) => kind === "active" ? (c.status === "active" || c.status === "new")
        : kind === "inactive" ? (c.status === "inactive" || c.status === "expired")
        : c.status === "suspended";
      const cols = kind === "active"
        ? ["SL No", "Customer Name", "Customer ID", "Phone Number", "Plan", "Activation Date", "Expiry Date", "Renewal Date", "Reseller Name", "Partner Code", "Partner Name"]
        : kind === "inactive"
          ? ["SL No", "Customer Name", "Customer ID", "Phone Number", "Last Plan", "Activation Date", "Expiry Date", "Renewal Date", "Reseller Name", "Partner Code", "Partner Name"]
          : ["SL No", "Customer Name", "Customer ID", "Phone Number", "Last Plan", "Activation Date", "Suspended Date", "Expiry Date", "Renewal Date", "Partner Code", "Partner Name"];
      const rowOf = (c, idx) => {
        const base = [String(idx + 1), `${c.title} ${c.name}`, c.userId || `USR${1000 + c.id}`, c.mobile];
        if (kind === "active") return [...base, c.plan, dmy(c.activated), dmy(c.expiry), dmy(c.packPurchasedAt), c.lcoName || "Indinet Direct", c.lcoCode, c.lcoName];
        if (kind === "inactive") return [...base, c.plan, dmy(c.activated), dmy(c.expiredAt || c.expiry), "—", "—", c.lcoCode, c.lcoName];
        return [...base, c.plan, dmy(c.activated), dmy(c.suspendedAt), "—", "—", c.lcoCode, c.lcoName];
      };
      const root = el(`
        <section class="app" data-screen="status-report">
          ${subHead(title, "", esc(OFFICE.name))}
          <div class="scroll pad">
            <div class="card rep-card">
              ${repFilterHTML("sr", fState)}
              <p class="sr-period" id="srPeriod"></p>
            </div>
            <div class="card sr-tbl-card">
              <div class="sr-tbl-wrap">
                <table class="sr-tbl" id="srTbl">
                  <thead><tr>${cols.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
                  <tbody id="srBody"></tbody>
                </table>
              </div>
            </div>
            <div class="btn-row sr-acts">
              <button class="btn ghost" id="srXlsx">${I.doc}Download Excel</button>
              <button class="btn" id="srCsv">${I.doc}Download CSV</button>
            </div>
          </div>
        </section>`);
      let currentRows = [];
      const fmtDmyStr = (s) => s ? s.split("-").reverse().join("-") : "";
      const draw = () => {
        const list = D.customers.filter((c) => matchStatus(c) && repInRange(c.statusAt || c.activated, fState.from, fState.to));
        currentRows = list.map(rowOf);
        $("#srPeriod", root).textContent = `Showing ${list.length} customer${list.length === 1 ? "" : "s"} · ${fmtDmyStr(fState.from)} to ${fmtDmyStr(fState.to)}`;
        $("#srBody", root).innerHTML = currentRows.length
          ? currentRows.map((r) => `<tr>${r.map((cell) => `<td>${esc(cell)}</td>`).join("")}</tr>`).join("")
          : `<tr><td colspan="${cols.length}" class="sr-empty">No ${kind} customers in this date range.</td></tr>`;
      };
      wireRepFilter(root, "sr", fState, draw);
      $("#srXlsx", root).addEventListener("click", () => {
        if (!canViewStatusReports()) { toast("Only Team Lead and Customer Support can download Excel reports", "error"); return; }
        const bytes = buildXlsx(title, [cols, ...currentRows]);
        try {
          const a = document.createElement("a");
          a.href = URL.createObjectURL(new Blob([bytes], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
          a.download = `${kind}_report_${fState.from}_to_${fState.to}.xlsx`;
          document.body.appendChild(a);
          a.click();
          a.remove();
        } catch (e) { /* fallback */ }
        toast(`Downloaded ${title} Excel (.xlsx) (demo)`, "success");
      });
      $("#srCsv", root).addEventListener("click", () => {
        if (!canViewStatusReports()) { toast("Only Team Lead and Customer Support can download reports", "error"); return; }
        const q = (v) => `"${String(v).replace(/"/g, '""')}"`;
        const csv = "\uFEFF" + [cols.map(q).join(","), ...currentRows.map((r) => r.map(q).join(","))].join("\r\n");
        try {
          const a = document.createElement("a");
          a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
          a.download = `${kind}_report_${fState.from}_to_${fState.to}.csv`;
          document.body.appendChild(a);
          a.click();
          a.remove();
        } catch (e) { /* fallback */ }
        toast(`Downloaded ${title} CSV (demo)`, "success");
      });
      draw();
      return root;
    },

    /* ---- LCO List: All / Active / Inactive / Suspended ---- */
    lcoList({ tab = "active", q = "" } = {}) {
      const here = stack[stack.length - 1];
      const remember = () => { here.params = { tab, q }; };
      const TABS = [["all", "All"], ["active", "Active"], ["inactive", "Inactive"], ["suspended", "Suspended"]];
      const root = el(`
        <section class="app" data-screen="lco-list">
          ${subHead("LCO Subscribers")}
          <div class="tabs" role="tablist">
            ${TABS.map(([k, l]) => `<button role="tab" data-tab="${k}" class="${k === tab ? "on" : ""}" aria-selected="${k === tab}">${l}</button>`).join("")}
          </div>
          <label class="search">${I.search}<input id="lq" type="search" value="${esc(q)}" placeholder="Search by LCO Name or LCO ID…" aria-label="Search LCO" /></label>
          <div class="scroll"><div class="list" id="lList"></div></div>
        </section>`);
      const draw = () => {
        remember();
        const qq = q.trim().toLowerCase();
        const list = LCO_STATS.filter((l) => !qq || l.name.toLowerCase().includes(qq) || l.code.toLowerCase().includes(qq));
        $("#lList", root).innerHTML = list.length
          ? list.map((l) => {
              const cur = l.history[l.history.length - 1];
              const prev = l.history[l.history.length - 2];
              if (tab === "all") {
                return `
                  <div class="card lco-card">
                    <div class="lco-info"><b>${esc(l.name)}</b><small>${esc(l.code)}</small></div>
                    <div class="lco-pills3">
                      <button class="lco-p p-act" data-lco="${esc(l.code)}" data-st="active"><span>Active</span><b>${cur.active}</b></button>
                      <button class="lco-p p-inact" data-lco="${esc(l.code)}" data-st="inactive"><span>Inactive</span><b>${cur.inactive}</b></button>
                      <button class="lco-p p-susp" data-lco="${esc(l.code)}" data-st="suspended"><span>Suspended</span><b>${cur.suspended}</b></button>
                    </div>
                  </div>`;
              }
              return `
                <button class="card lco-card lco-btn" data-lco="${esc(l.code)}" data-st="${tab}">
                  <span class="tic t1 lco-ic">${I.users}</span>
                  <div class="lco-info"><b>${esc(l.name)}</b><small>${esc(l.code)}</small></div>
                  <div class="lco-pills2">
                    <span class="lco-m cur st-${tab}"><small>${esc(cur.m)}</small><b>${cur[tab]}</b></span>
                    <span class="lco-m prev"><small>${esc(prev.m)}</small><b>${prev[tab]}</b></span>
                  </div>
                  <span class="lco-chev">${I.chev}</span>
                </button>`;
            }).join("")
          : `<div class="empty">${I.search}<b>No LCO found</b><p>Try another LCO name or ID.</p></div>`;
        $$("[data-lco]", $("#lList", root)).forEach((b) => b.addEventListener("click", () => {
          go("lcoCustomers", { code: b.dataset.lco, tab: b.dataset.st });
        }));
      };
      $$("[data-tab]", root).forEach((b) => b.addEventListener("click", () => {
        tab = b.dataset.tab;
        $$("[data-tab]", root).forEach((x) => { const on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-selected", on); });
        draw();
      }));
      $("#lq", root).addEventListener("input", (e) => { q = e.target.value; draw(); });
      draw();
      return root;
    },

    /* ---- LCO Customers: users under an LCO by Active / Inactive / Suspended + Report of LCO ---- */
    lcoCustomers({ code, tab = "active" } = {}) {
      const lco = LCO_STATS.find((x) => x.code === code) || LCO_STATS[0];
      const TABS = [["active", "Active"], ["inactive", "Inactive"], ["suspended", "Suspended"]];
      const root = el(`
        <section class="app" data-screen="lco-customers">
          ${subHead(lco.name, `<button class="btn sm ghost lco-rep-btn" id="lcoRep">${I.chart}Trends of LCO</button>`, lco.code)}
          <div class="tabs" role="tablist">
            ${TABS.map(([k, l]) => `<button role="tab" data-tab="${k}" class="${k === tab ? "on" : ""}" aria-selected="${k === tab}">${l}</button>`).join("")}
          </div>
          <div class="scroll"><div class="list" id="lcList"></div></div>
        </section>`);
      const matchSt = (c) => tab === "active" ? (c.status === "active" || c.status === "new")
        : tab === "inactive" ? (c.status === "inactive" || c.status === "expired")
        : c.status === "suspended";
      const dateLabel = (c) => tab === "active" ? ["Last pack purchase", dmy(c.packPurchasedAt)]
        : tab === "inactive" ? ["Pack expired date", dmy(c.expiredAt)]
        : ["Suspended date", dmy(c.suspendedAt)];
      const draw = () => {
        const list = D.customers.filter((c) => c.lcoCode === lco.code && matchSt(c));
        $("#lcList", root).innerHTML = list.length
          ? list.map((c) => {
              const [dl, dv] = dateLabel(c);
              return `
                <button class="card cust" data-lc="${c.id}">
                  <div class="cust-top">
                    <i class="dot-st${c.online ? " live" : ""}"></i>
                    <span class="cust-n"><b>${esc(c.user)}</b><small>${esc(c.title)} ${esc(c.name)}</small><small class="cust-lco">Expiry: <b>${dmy(c.expiry)}</b> · ${esc(c.plan)}</small></span>
                    ${statusBadge(c.status)}
                  </div>
                </button>`;
            }).join("")
          : `<div class="empty">${I.users}<b>No ${tab} customers</b><p>No ${tab} users under ${esc(lco.code)} in this demo.</p></div>`;
        $$("[data-lc]", $("#lcList", root)).forEach((b) => b.addEventListener("click", () => {
          const c = findCust(+b.dataset.lc);
          if (!c) return;
          const [dl, dv] = dateLabel(c);
          openSheet(`
            <h3>${esc(c.title)} ${esc(c.name)}</h3>
            <div class="kv">
              <span><small>User Name</small><b>${esc(c.user)}</b></span>
              <span><small>LCO</small><b>${esc(c.lcoCode)} · ${esc(c.lcoName)}</b></span>
              <span><small>Plan</small><b>${esc(c.plan)}</b></span>
              <span><small>Status</small><b>${CUST_STATUS[c.status] || c.status}</b></span>
              <span class="tot"><small>${dl}</small><b>${dv}</b></span>
            </div>
            <button class="btn" id="lcOpen">Open Customer Details</button>
            <button class="btn ghost" data-x>Close</button>`, (sh) => {
            $("[data-x]", sh).addEventListener("click", closeSheet);
            $("#lcOpen", sh).addEventListener("click", () => { closeSheet(); go("custDetail", { id: c.id }); });
          });
        }));
      };
      $$("[data-tab]", root).forEach((b) => b.addEventListener("click", () => {
        tab = b.dataset.tab;
        $$("[data-tab]", root).forEach((x) => { const on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-selected", on); });
        draw();
      }));
      $("#lcoRep", root).addEventListener("click", () => go("lcoReport", { code: lco.code }));
      draw();
      return root;
    },

    /* ---- Trends of LCO: 6-month + current month clickable graph + 1-page PDF Export ---- */
    lcoReport({ code } = {}) {
      const lco = LCO_STATS.find((x) => x.code === code) || LCO_STATS[0];
      let metric = "active", selIdx = lco.history.length - 1;
      const root = el(`
        <section class="app" data-screen="lco-report">
          ${subHead("Trends of LCO", `<button class="btn sm" id="lcoExp">${I.doc}Export PDF</button>`, `${lco.code} · ${lco.name}`)}
          <div class="scroll pad">
            <div class="kpis kpis-3" id="lrKpis"></div>
            <div class="tabs lco-mtabs" role="tablist">
              ${[["active", "Active"], ["inactive", "Inactive"], ["suspended", "Suspended"]].map(([k, l]) =>
                `<button role="tab" data-m="${k}" class="${k === metric ? "on" : ""}" aria-selected="${k === metric}">${l}</button>`).join("")}
            </div>
            <div class="card lco-chart">
              <div class="lco-chart-h"><b>Last 6 months + Current (tap a month)</b><small id="lrSub"></small></div>
              <div class="lco-bars" id="lrBars"></div>
            </div>
            <h4 class="sec-h">Monthly summary</h4>
            <div class="card lco-tbl" id="lrTbl"></div>
          </div>
        </section>`);
      const draw = () => {
        const cur = lco.history[selIdx];
        $("#lrKpis", root).innerHTML = `
          <div class="card kpi"><small>Active (${esc(cur.m)})</small><b class="ok-txt">${cur.active}</b></div>
          <div class="card kpi"><small>Inactive (${esc(cur.m)})</small><b class="warn-txt">${cur.inactive}</b></div>
          <div class="card kpi"><small>Suspended (${esc(cur.m)})</small><b class="bad-txt">${cur.suspended}</b></div>`;
        const vals = lco.history.map((h) => h[metric]);
        const max = Math.max(1, ...vals);
        const lbl = { active: "Active Subscribers", inactive: "Inactive Subscribers", suspended: "Suspended Subscribers" }[metric];
        $("#lrSub", root).textContent = lbl;
        $("#lrBars", root).innerHTML = lco.history.map((h, idx) => {
          const pct = Math.max(8, Math.round((h[metric] / max) * 100));
          const isCur = idx === selIdx;
          return `
            <button class="lco-col${isCur ? " cur" : ""}" data-mi="${idx}" aria-label="Select ${esc(h.m)}">
              <em>${h[metric]}</em>
              <div class="lco-track"><i class="lco-fill m-${metric}" style="--h:${pct}%"></i></div>
              <span>${esc(h.m)}</span>
            </button>`;
        }).join("");
        $$("[data-mi]", $("#lrBars", root)).forEach((b) => b.addEventListener("click", () => {
          selIdx = +b.dataset.mi;
          draw();
        }));
        $("#lrTbl", root).innerHTML = `
          <div class="lco-row hdr"><span>Month</span><span>Active</span><span>Inactive</span><span>Suspended</span></div>
          ${[...lco.history].reverse().map((h) => `
            <div class="lco-row"><b>${esc(h.m)}</b><span class="ok-txt">${h.active}</span><span class="warn-txt">${h.inactive}</span><span class="bad-txt">${h.suspended}</span></div>`).join("")}`;
      };
      $$("[data-m]", root).forEach((b) => b.addEventListener("click", () => {
        metric = b.dataset.m;
        $$("[data-m]", root).forEach((x) => { const on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-selected", on); });
        draw();
      }));
      $("#lcoExp", root).addEventListener("click", () => {
        const clean = (s) => String(s).replace(/[()\\]/g, "");
        const ops = [];
        const txt = (x, y, sz, s, bold = false) => ops.push(`BT /${bold ? "F2" : "F1"} ${sz} Tf ${x} ${y} Td (${clean(s)}) Tj ET`);
        txt(40, 804, 16, `Trends of LCO - ${lco.code} (${lco.name})`, true);
        txt(40, 788, 9, `${OFFICE.name} · 7-Month Summary & Breakdown`, false);
        const charts = [
          ["active", "Active Subscribers", [0.07, 0.64, 0.42], 650],
          ["inactive", "Inactive Subscribers", [0.88, 0.54, 0.0], 510],
          ["suspended", "Suspended Subscribers", [0.88, 0.21, 0.29], 370],
        ];
        charts.forEach(([key, label, [r, g, b], baseY]) => {
          txt(40, baseY + 95, 11, label, true);
          const max = Math.max(1, ...lco.history.map((h) => h[key]));
          lco.history.forEach((h, idx) => {
            const x = 48 + idx * 72, val = h[key], bh = Math.max(4, Math.round((val / max) * 72));
            ops.push(`q 0.93 0.95 0.97 rg ${x} ${baseY} 34 72 re f Q`);
            ops.push(`q ${r} ${g} ${b} rg ${x} ${baseY} 34 ${bh} re f Q`);
            txt(x + 11, baseY + bh + 5, 9, String(val), true);
            txt(x + 8, baseY - 12, 9, h.m, false);
          });
        });
        txt(40, 322, 11, "Monthly Breakdown", true);
        ops.push("q 0.93 0.95 0.97 rg 40 296 515 18 re f Q");
        txt(50, 301, 9, "Month", true); txt(175, 301, 9, "Active", true); txt(305, 301, 9, "Inactive", true); txt(435, 301, 9, "Suspended", true);
        [...lco.history].reverse().forEach((h, ri) => {
          const y = 278 - ri * 20;
          ops.push(`q 0.85 0.88 0.92 RG 0.5 w 40 ${y - 4} m 555 ${y - 4} l S Q`);
          txt(50, y, 9, h.m, true); txt(175, y, 9, String(h.active), false); txt(305, y, 9, String(h.inactive), false); txt(435, y, 9, String(h.suspended), false);
        });
        const stream = ops.join("\n");
        const objs = [
          "1 0 obj<< /Type /Catalog /Pages 2 0 R >>endobj\n",
          "2 0 obj<< /Type /Pages /Kids [3 0 R] /Count 1 >>endobj\n",
          "3 0 obj<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>endobj\n",
          `4 0 obj<< /Length ${stream.length} >>stream\n${stream}\nendstream\nendobj\n`,
          "5 0 obj<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>endobj\n",
          "6 0 obj<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>endobj\n",
        ];
        let pdf = "%PDF-1.4\n", xref = ["0000000000 65535 f \n"];
        objs.forEach((o) => { xref.push(`${String(pdf.length).padStart(10, "0")} 00000 n \n`); pdf += o; });
        const startXref = pdf.length;
        pdf += `xref\n0 ${objs.length + 1}\n${xref.join("")}trailer<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${startXref}\n%%EOF`;
        try {
          const a = document.createElement("a");
          a.href = URL.createObjectURL(new Blob([pdf], { type: "application/pdf" }));
          a.download = `${lco.code}_trends.pdf`;
          document.body.appendChild(a); a.click(); a.remove();
        } catch (e) { /* fallback */ }
        toast(`Exported ${lco.code} 1-page PDF with 3 graphs (demo)`, "success");
      });
      draw();
      return root;
    },

    /* ---- KYC tab: All users list (same Search-by filter, missing KYC highlighted in red) ---- */
    kyc({ q = "", by = "" } = {}) {
      const here = stack[stack.length - 1];
      const remember = () => { here.params = { q, by }; };
      const root = el(`
        <section class="app" data-screen="kyc">
          ${subHead("KYC & Documents")}
          <div class="search-row">
            <select id="kqBy" class="search-by" aria-label="Search by">
              <option value=""${by === "" ? " selected" : ""}>Select</option>
              <option value="mobile"${by === "mobile" ? " selected" : ""}>Mobile</option>
              <option value="ip"${by === "ip" ? " selected" : ""}>IP</option>
              <option value="userId"${by === "userId" ? " selected" : ""}>User ID</option>
            </select>
            <label class="search">${I.search}<input id="kq" type="search" value="${esc(q)}" placeholder="Select search type first" aria-label="Search KYC users"${by ? "" : " disabled"} /></label>
          </div>
          <div class="scroll"><div class="list" id="kList"></div></div>
          ${navHTML("kyc")}
        </section>`);
      const kycCount = (c) => {
        const k = c.kyc || {};
        return [k.identity, k.address, k.photo, k.others].filter(Boolean).length;
      };
      const matchQuery = (c, qq) => {
        if (!by || !qq) return true;
        if (by === "mobile") return (c.mobile || "").toLowerCase().includes(qq);
        if (by === "ip") return (devOf(c).wanIp || "").toLowerCase().includes(qq);
        if (by === "userId") return (c.userId || "").toLowerCase().includes(qq);
        return true;
      };
      const kInp = $("#kq", root), kSel = $("#kqBy", root);
      const syncKSearch = () => {
        kInp.disabled = !by;
        if (!by) { q = ""; kInp.value = ""; kInp.placeholder = "Select search type first"; }
        else kInp.placeholder = `Search by ${by === "mobile" ? "Mobile" : by === "ip" ? "IP" : "User ID"}…`;
      };
      const draw = () => {
        remember();
        const qq = q.trim().toLowerCase();
        const list = [...D.customers].filter((c) => matchQuery(c, qq)).sort((a, b) => a.user.localeCompare(b.user));
        $("#kList", root).innerHTML = list.length
          ? list.map((c) => {
              const cnt = kycCount(c), miss = cnt === 0;
              return `
                <button class="card cust${miss ? " kyc-miss" : ""}" data-kyc="${c.id}">
                  <div class="cust-top">
                    <i class="dot-st${c.online ? " live" : ""}"></i>
                    <span class="cust-n"><b>${esc(c.user)}</b><small>${esc(c.title)} ${esc(c.name)} · ${esc(c.userId || "")}</small><small class="cust-lco">${esc(c.lcoCode)} · ${esc(c.lcoName)}</small></span>
                    <span class="cs ${miss ? "cs-miss" : cnt === 4 ? "cs-done" : "cs-open"}">${miss ? "No KYC" : `${cnt}/4 KYC`}</span>
                  </div>
                </button>`;
            }).join("")
          : `<div class="empty">${I.search}<b>No customer found</b><p>Try another search term.</p></div>`;
        $$("[data-kyc]", $("#kList", root)).forEach((b) => b.addEventListener("click", () => go("custKyc", { id: +b.dataset.kyc })));
      };
      kInp.addEventListener("input", (e) => { q = e.target.value; draw(); });
      kSel.addEventListener("change", (e) => { by = e.target.value; syncKSearch(); draw(); });
      syncKSearch();
      bindNav(root, "kyc");
      draw();
      return root;
    },

    /* ---- Customer KYC & Documents: all 4 closed by default; clicking toggles smoothly ---- */
    custKyc({ id } = {}) {
      const c = findCust(id);
      if (!c.kyc) c.kyc = { identity: null, address: null, photo: null, others: null };
      const k = c.kyc, canView = canViewStatusReports();
      const optList = (a, val) => a.map((x) => `<option value="${esc(x)}"${x === val ? " selected" : ""}>${esc(x)}</option>`).join("");
      const root = el(`
        <section class="app" data-screen="cust-kyc">
          ${subHead("KYC & Documents", "", `${c.user} · ${c.lcoCode}`)}
          <div class="scroll pad">
            <!-- 1. Identity Proof -->
            <div class="card kyc-sec">
              <button class="kyc-hd" data-toggle="pId" aria-expanded="false">
                <span class="tic t1">${I.badge}</span>
                <span><b>1. Identity Proof</b><small id="kIdSt">${k.identity ? `${esc(k.identity.type)} · ${esc(k.identity.number)} (${esc(k.identity.file)})` : "Not uploaded"}</small></span>
                ${I.chev}
              </button>
              <div class="kyc-panel" id="pId" hidden>
                <label class="fl"><small>Document Type *</small><select id="kIdType"><option value="">Select Identity Proof</option>${optList(KYC_ID_OPTIONS, k.identity ? k.identity.type : "")}</select></label>
                <div class="kyc-sub" id="kIdSub"${k.identity ? "" : " hidden"}>
                  <label class="fl"><small>Document Number *</small><input id="kIdNum" maxlength="30" value="${esc(k.identity ? k.identity.number : "")}" placeholder="Enter document number" /></label>
                  <label class="kyc-up"><input type="file" id="kIdFile" accept=".jpg,.jpeg,.pdf,image/jpeg,application/pdf" /><span class="btn ghost sm">${I.plus}<span id="kIdFn">${esc(k.identity ? k.identity.file : "Choose file (JPEG / PDF)")}</span></span></label>
                  <small class="kyc-note">Only JPEG and PDF can be uploaded · Max limit 1 MB</small>
                  <div class="kyc-acts">
                    <button class="btn ghost sm" id="kIdView"${canView && k.identity ? "" : " hidden"}>${I.eye}View</button>
                    <button class="btn sm" id="kIdSave">Save Identity Proof</button>
                  </div>
                </div>
              </div>
            </div>

            <!-- 2. Address Proof -->
            <div class="card kyc-sec">
              <button class="kyc-hd" data-toggle="pAd" aria-expanded="false">
                <span class="tic t3">${I.pin}</span>
                <span><b>2. Address Proof</b><small id="kAdSt">${k.address ? `${esc(k.address.type)} · ${esc(k.address.number)} (${esc(k.address.file)})` : "Not uploaded"}</small></span>
                ${I.chev}
              </button>
              <div class="kyc-panel" id="pAd" hidden>
                <label class="fl"><small>Document Type *</small><select id="kAdType"><option value="">Select Address Proof</option>${optList(KYC_ADDR_OPTIONS, k.address ? k.address.type : "")}</select></label>
                <div class="kyc-sub" id="kAdSub"${k.address ? "" : " hidden"}>
                  <label class="fl"><small>Document Number *</small><input id="kAdNum" maxlength="30" value="${esc(k.address ? k.address.number : "")}" placeholder="Enter document number" /></label>
                  <label class="kyc-up"><input type="file" id="kAdFile" accept=".jpg,.jpeg,.pdf,image/jpeg,application/pdf" /><span class="btn ghost sm">${I.plus}<span id="kAdFn">${esc(k.address ? k.address.file : "Choose file (JPEG / PDF)")}</span></span></label>
                  <small class="kyc-note">Only JPEG and PDF can be uploaded · Max limit 1 MB</small>
                  <div class="kyc-acts">
                    <button class="btn ghost sm" id="kAdView"${canView && k.address ? "" : " hidden"}>${I.eye}View</button>
                    <button class="btn sm" id="kAdSave">Save Address Proof</button>
                  </div>
                </div>
              </div>
            </div>

            <!-- 3. User Passport Photo -->
            <div class="card kyc-sec">
              <button class="kyc-hd" data-toggle="pPh" aria-expanded="false">
                <span class="tic t2">${I.user}</span>
                <span><b>3. User Passport Photo</b><small id="kPhSt">${k.photo ? esc(k.photo.file) : "Not uploaded"}</small></span>
                ${I.chev}
              </button>
              <div class="kyc-panel" id="pPh" hidden>
                <label class="kyc-up"><input type="file" id="kPhFile" accept=".jpg,.jpeg,.pdf,image/jpeg,application/pdf" /><span class="btn ghost sm">${I.plus}<span id="kPhFn">${esc(k.photo ? k.photo.file : "Choose file (JPEG / PDF)")}</span></span></label>
                <small class="kyc-note">Only JPEG and PDF can be uploaded · Max limit 1 MB</small>
                <div class="kyc-acts">
                  <button class="btn ghost sm" id="kPhView"${canView && k.photo ? "" : " hidden"}>${I.eye}View</button>
                  <button class="btn sm" id="kPhSave">Save Photo</button>
                </div>
              </div>
            </div>

            <!-- 4. Others -->
            <div class="card kyc-sec">
              <button class="kyc-hd" data-toggle="pOt" aria-expanded="false">
                <span class="tic t4">${I.doc}</span>
                <span><b>4. Others</b><small id="kOtSt">${k.others ? esc(k.others.file) : "Not uploaded"}</small></span>
                ${I.chev}
              </button>
              <div class="kyc-panel" id="pOt" hidden>
                <label class="kyc-up"><input type="file" id="kOtFile" accept=".jpg,.jpeg,.pdf,image/jpeg,application/pdf" /><span class="btn ghost sm">${I.plus}<span id="kOtFn">${esc(k.others ? k.others.file : "Choose file (JPEG / PDF)")}</span></span></label>
                <small class="kyc-note">Only JPEG and PDF can be uploaded · Max limit 1 MB</small>
                <div class="kyc-acts">
                  <button class="btn ghost sm" id="kOtView"${canView && k.others ? "" : " hidden"}>${I.eye}View</button>
                  <button class="btn sm" id="kOtSave">Save Document</button>
                </div>
              </div>
            </div>
          </div>
        </section>`);
      const V = (s) => $(s, root);
      const validFile = (inp, fnEl) => {
        const f = inp.files && inp.files[0];
        if (!f) return null;
        const error = kycFileError(f);
        if (error) { toast(error, "error"); inp.value = ""; return null; }
        fnEl.textContent = f.name;
        return { name: f.name, url: URL.createObjectURL(f), isImg: isKycImage(f) };
      };
      const files = {
        id: k.identity ? { name: k.identity.file, url: k.identity.url || "", isImg: k.identity.isImg } : null,
        ad: k.address ? { name: k.address.file, url: k.address.url || "", isImg: k.address.isImg } : null,
        ph: k.photo ? { name: k.photo.file, url: k.photo.url || "", isImg: k.photo.isImg } : null,
        ot: k.others ? { name: k.others.file, url: k.others.url || "", isImg: k.others.isImg } : null,
      };
      const viewDoc = (title, doc) => {
        if (!canViewStatusReports()) { toast("Only Team Lead and Customer Support can view uploaded KYC documents", "error"); return; }
        if (!doc) return;
        const preview = doc.url && doc.isImg
          ? `<img class="kyc-prev-img" src="${doc.url}" alt="${esc(doc.file)}" />`
          : `<div class="kyc-prev-box">${I.doc}<b>${esc(doc.file)}</b><small>${doc.url ? "Uploaded file ready" : "Demo document preview"}</small></div>`;
        openSheet(`
          <h3>${esc(title)}</h3>
          ${preview}
          <div class="kv">
            ${doc.type ? `<span><small>Document Type</small><b>${esc(doc.type)}</b></span>` : ""}
            ${doc.number ? `<span><small>Document Number</small><b>${esc(doc.number)}</b></span>` : ""}
            <span><small>File Name</small><b>${esc(doc.file)}</b></span>
            <span><small>Status</small><b class="ok-txt">Uploaded</b></span>
          </div>
          ${doc.url ? `<a class="btn ghost" href="${doc.url}" target="_blank" rel="noopener">Open file</a>` : ""}
          <button class="btn ghost" data-x>Close</button>`, (sh) => $("[data-x]", sh).addEventListener("click", closeSheet));
      };
      V("#kIdFile").addEventListener("change", () => { const f = validFile(V("#kIdFile"), V("#kIdFn")); if (f) files.id = f; });
      V("#kAdFile").addEventListener("change", () => { const f = validFile(V("#kAdFile"), V("#kAdFn")); if (f) files.ad = f; });
      V("#kPhFile").addEventListener("change", () => { const f = validFile(V("#kPhFile"), V("#kPhFn")); if (f) files.ph = f; });
      V("#kOtFile").addEventListener("change", () => { const f = validFile(V("#kOtFile"), V("#kOtFn")); if (f) files.ot = f; });

      V("#kIdView").addEventListener("click", () => viewDoc("Identity Proof", k.identity));
      V("#kAdView").addEventListener("click", () => viewDoc("Address Proof", k.address));
      V("#kPhView").addEventListener("click", () => viewDoc("User Passport Photo", k.photo));
      V("#kOtView").addEventListener("click", () => viewDoc("Others", k.others));

      $$("[data-toggle]", root).forEach((b) => b.addEventListener("click", () => {
        const p = V(`#${b.dataset.toggle}`);
        const open = !p.hidden;
        p.hidden = open;
        b.setAttribute("aria-expanded", !open);
      }));
      V("#kIdType").addEventListener("change", () => { V("#kIdSub").hidden = !V("#kIdType").value; });
      V("#kAdType").addEventListener("change", () => { V("#kAdSub").hidden = !V("#kAdType").value; });

      V("#kIdSave").addEventListener("click", () => {
        const type = V("#kIdType").value, num = V("#kIdNum").value.trim();
        if (!type) return toast("Select an Identity Proof type", "error");
        if (num.length < 4) return toast("Enter a valid document number", "error");
        const f = files.id || { name: `${type.toLowerCase().replace(/\s+/g, "_")}.pdf`, url: "", isImg: false };
        k.identity = { type, number: num, file: f.name, url: f.url, isImg: f.isImg, verified: true };
        V("#kIdSt").textContent = `${type} · ${num} (${f.name})`;
        V("#kIdFn").textContent = f.name;
        V("#kIdView").hidden = !canView;
        toast("Identity Proof saved (demo)", "success");
      });
      V("#kAdSave").addEventListener("click", () => {
        const type = V("#kAdType").value, num = V("#kAdNum").value.trim();
        if (!type) return toast("Select an Address Proof type", "error");
        if (num.length < 4) return toast("Enter a valid document number", "error");
        const f = files.ad || { name: `${type.toLowerCase().replace(/\s+/g, "_")}.pdf`, url: "", isImg: false };
        k.address = { type, number: num, file: f.name, url: f.url, isImg: f.isImg, verified: true };
        V("#kAdSt").textContent = `${type} · ${num} (${f.name})`;
        V("#kAdFn").textContent = f.name;
        V("#kAdView").hidden = !canView;
        toast("Address Proof saved (demo)", "success");
      });
      V("#kPhSave").addEventListener("click", () => {
        const f = files.ph || { name: "passport_photo.jpg", url: "", isImg: true };
        k.photo = { file: f.name, url: f.url, isImg: f.isImg, verified: true };
        V("#kPhSt").textContent = f.name;
        V("#kPhFn").textContent = f.name;
        V("#kPhView").hidden = !canView;
        toast("Passport Photo saved (demo)", "success");
      });
      V("#kOtSave").addEventListener("click", () => {
        const f = files.ot || { name: "other_document.pdf", url: "", isImg: false };
        k.others = { file: f.name, url: f.url, isImg: f.isImg, verified: true };
        V("#kOtSt").textContent = f.name;
        V("#kOtFn").textContent = f.name;
        V("#kOtView").hidden = !canView;
        toast("Document saved (demo)", "success");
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
                <span><small>Team</small><b id="pTeam">${esc(myTeam())}</b></span>
                <span><small>Service</small><b>Broadband</b></span>
              </div>
            </div>
            <h4 class="sec-h">Appearance</h4>
            <div class="seg theme-seg" role="radiogroup" aria-label="Theme">
              <button role="radio" data-theme-set="light">${I.sun}Light</button>
              <button role="radio" data-theme-set="dark">${I.moon}Dark</button>
            </div>
            <div class="menu">
              <button data-m="plans">${I.wifi}<span>Available Plan</span>${I.chev}</button>
              <button data-m="team">${I.users}<span>Switch team <small>(demo)</small></span>${I.chev}</button>
              <button data-m="device">${I.phone}<span>Device binding</span>${I.chev}</button>
              <button data-m="reset">${I.refresh}<span>Reset demo sign ups <small>(demo)</small><small id="regN"></small></span>${I.chev}</button>
              <button class="danger" data-act="logout">${I.logout}<span>Logout</span>${I.chev}</button>
            </div>
            <p class="more-note">Indinet Care · Demo build</p>
          </div>
          ${navHTML("profile")}
        </section>`);
      const syncN = () => { const n = Registry.count(); $("#regN", root).textContent = n ? `(${n})` : ""; };
      syncN();
      $$("[data-theme-set]", root).forEach((b) => {
        const on = b.dataset.themeSet === theme(); b.classList.toggle("on", on); b.setAttribute("aria-checked", on);
        b.addEventListener("click", () => setTheme(b.dataset.themeSet));
      });
      $('[data-m="plans"]', root).addEventListener("click", () => go("plans"));
      // Demo only: try the assignment rule as another team (real app: the team comes from the server)
      $('[data-m="team"]', root).addEventListener("click", () => pickSheet("Act as which team? (demo)", D.TEAMS, (t) => {
        state.session.team = t; saveSession();
        $("#pTeam", root).textContent = t;
        toast(t === D.SUPPORT_TEAM ? "Customer Support: full case assignment & detailed reports (demo)"
          : t === "Team Lead" ? "Team Lead: detailed status reports & export enabled (demo)"
          : `${t}: summary reports only, assign within your team (demo)`, "success");
      }));
      $('[data-m="device"]', root).addEventListener("click", () => openSheet(`
        <div class="sheet-ic">${I.shield}</div>
        <h3 class="center">Device binding</h3>
        <p class="sheet-p center">Employee ID <b>${esc(sess.emp)}</b> is bound to <b>${fmtMobile(sess.mobile)}</b>.<br/>Only this number receives your login OTP. To change it, contact your administrator.</p>
        <button class="btn ghost" data-x>Close</button>`, (sh) => $("[data-x]", sh).addEventListener("click", closeSheet)));
      $('[data-m="reset"]', root).addEventListener("click", () => confirmSheet("Reset demo sign ups (demo)", [["Staff signed up in this browser", String(Registry.count())], ["Kept", `${fmtMobile(DEMO_MOBILE)} · ${DEMO_EMP}`]], "Reset", () => {
        const mine = sess.mobile !== DEMO_MOBILE;
        Registry.reset();
        toast("Demo sign ups cleared", "success");
        if (mine) { state.session = null; saveSession(); reset("login", {}, "back"); } else syncN();
      }, "Removes every staff account signed up in this browser. The demo account stays."));
      bindNav(root, "profile");
      return root;
    },
  };

  /* =====================================================================
     6. Sheets and flows shared by several screens
     ===================================================================== */

  // Shared Report Date-Range Filter (Today / Last Week / Last Month / Custom Month / Custom Range) + XLSX builder
  const repYmd = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
  const repInRange = (dt, a, b) => { const s = repYmd(new Date(dt)); return (!a || s >= a) && (!b || s <= b); };
  const repRangeFor = (kind, month, year) => {
    const now = new Date(), t = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (kind === "last_week") {
      const dow = (t.getDay() + 6) % 7;
      const mon = new Date(t); mon.setDate(t.getDate() - dow - 7);
      const sun = new Date(mon); sun.setDate(mon.getDate() + 6);
      return [repYmd(mon), repYmd(sun)];
    }
    if (kind === "last_month") return [repYmd(new Date(t.getFullYear(), t.getMonth() - 1, 1)), repYmd(new Date(t.getFullYear(), t.getMonth(), 0))];
    if (kind === "custom_month") return [repYmd(new Date(year, month, 1)), repYmd(new Date(year, month + 1, 0))];
    return [repYmd(t), repYmd(t)];
  };
  const repInit = (kind = "today", from = "", to = "", month = null, year = null) => {
    const now = new Date();
    const m = month === null ? now.getMonth() : month;
    const y = year === null ? now.getFullYear() : year;
    if (!from || !to) { const [a, b] = repRangeFor(kind, m, y); from = a; to = b; }
    return { kind, from, to, month: m, year: y };
  };
  const repFilterHTML = (id, s) => {
    const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const curY = new Date().getFullYear();
    const YEARS = [curY - 2, curY - 1, curY, curY + 1];
    const mode = s.kind === "custom" ? "range" : s.kind === "custom_month" ? "month" : "single";
    return `
      <div class="rep-flt mode-${mode}" id="${id}Flt">
        <label class="rep-box"><small>Range</small>
          <select id="${id}Rng" aria-label="Date range">
            <option value="today"${s.kind === "today" ? " selected" : ""}>Today</option>
            <option value="last_week"${s.kind === "last_week" ? " selected" : ""}>Last Week</option>
            <option value="last_month"${s.kind === "last_month" ? " selected" : ""}>Last Month</option>
            <option value="custom_month"${s.kind === "custom_month" ? " selected" : ""}>Custom Month</option>
            <option value="custom"${s.kind === "custom" ? " selected" : ""}>Custom Range</option>
          </select>
        </label>
        <label class="rep-box rep-rbox"${s.kind === "custom" ? "" : " hidden"}><small>From</small><input type="date" id="${id}From" value="${s.from}" aria-label="From date" /></label>
        <label class="rep-box rep-rbox"${s.kind === "custom" ? "" : " hidden"}><small>To</small><input type="date" id="${id}To" value="${s.to}" aria-label="To date" /></label>
        <label class="rep-box rep-mbox"${s.kind === "custom_month" ? "" : " hidden"}><small>Month</small>
          <select id="${id}Mon" aria-label="Month">${MONTHS.map((m, i) => `<option value="${i}"${i === s.month ? " selected" : ""}>${m}</option>`).join("")}</select>
        </label>
        <label class="rep-box rep-mbox"${s.kind === "custom_month" ? "" : " hidden"}><small>Year</small>
          <select id="${id}Yr" aria-label="Year">${YEARS.map((y) => `<option value="${y}"${y === s.year ? " selected" : ""}>${y}</option>`).join("")}</select>
        </label>
      </div>`;
  };
  const wireRepFilter = (root, id, s, redraw) => {
    const flt = $(`#${id}Flt`, root), rng = $(`#${id}Rng`, root), f = $(`#${id}From`, root), t = $(`#${id}To`, root);
    const mon = $(`#${id}Mon`, root), yr = $(`#${id}Yr`, root);
    const syncBoxes = () => {
      const isR = s.kind === "custom", isM = s.kind === "custom_month";
      flt.className = `rep-flt mode-${isR ? "range" : isM ? "month" : "single"}`;
      $$(".rep-rbox", flt).forEach((el) => { el.hidden = !isR; });
      $$(".rep-mbox", flt).forEach((el) => { el.hidden = !isM; });
    };
    rng.addEventListener("change", () => {
      s.kind = rng.value;
      const [a, b] = repRangeFor(s.kind, s.month, s.year);
      s.from = a; s.to = b; f.value = a; t.value = b;
      syncBoxes(); redraw();
    });
    f.addEventListener("change", () => { s.from = f.value; redraw(); });
    t.addEventListener("change", () => { s.to = t.value; redraw(); });
    const onMY = () => {
      s.month = +mon.value; s.year = +yr.value;
      const [a, b] = repRangeFor("custom_month", s.month, s.year);
      s.from = a; s.to = b; redraw();
    };
    mon.addEventListener("change", onMY);
    yr.addEventListener("change", onMY);
  };
  function buildXlsx(sheetName, rows) {
    const enc = new TextEncoder();
    const xesc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    const colName = (n) => { let s = ""; for (n += 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s; return s; };
    const sheetXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${rows.map((r, ri) =>
      `<row r="${ri + 1}">${r.map((v, ci) => `<c r="${colName(ci)}${ri + 1}" t="inlineStr"><is><t>${xesc(v)}</t></is></c>`).join("")}</row>`
    ).join("")}</sheetData></worksheet>`;
    const entries = [
      ["[Content_Types].xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.worksheet+xml"/></Types>'],
      ["_rels/.rels", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ["xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${xesc(sheetName.slice(0, 31))}" sheetId="1" r:id="rId1"/></sheets></workbook>`],
      ["xl/_rels/workbook.xml.rels", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>'],
      ["xl/worksheets/sheet1.xml", sheetXml],
    ];
    const crc32 = (b) => { let c = -1; for (let i = 0; i < b.length; i++) { c ^= b[i]; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0); } return (c ^ -1) >>> 0; };
    const u16 = (n) => [n & 255, (n >> 8) & 255];
    const u32 = (n) => [n & 255, (n >> 8) & 255, (n >> 16) & 255, (n >> 24) & 255];
    const local = [], central = [];
    let off = 0;
    entries.forEach(([name, body]) => {
      const nb = enc.encode(name), db = enc.encode(body), crc = crc32(db);
      const lh = new Uint8Array([0x50, 0x4b, 3, 4, 20, 0, 0, 0, 0, 0, 0, 0, 0, 0, ...u32(crc), ...u32(db.length), ...u32(db.length), ...u16(nb.length), 0, 0]);
      local.push(lh, nb, db);
      const ch = new Uint8Array([0x50, 0x4b, 1, 2, 20, 0, 20, 0, 0, 0, 0, 0, 0, 0, 0, 0, ...u32(crc), ...u32(db.length), ...u32(db.length), ...u16(nb.length), 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, ...u32(off)]);
      central.push(ch, nb);
      off += lh.length + nb.length + db.length;
    });
    const cdSize = central.reduce((s, a) => s + a.length, 0);
    const eocd = new Uint8Array([0x50, 0x4b, 5, 6, 0, 0, 0, 0, ...u16(entries.length), ...u16(entries.length), ...u32(cdSize), ...u32(off), 0, 0]);
    const out = new Uint8Array(off + cdSize + eocd.length);
    let p = 0;
    [...local, ...central, eocd].forEach((a) => { out.set(a, p); p += a.length; });
    return out;
  }

  // Shared MAC details + MAC Reset sheet
  function openMacSheet(c) {
    openSheet(`
      <h3>MAC Details & Reset</h3>
      <div class="kv">
        <span><small>User</small><b>${esc(c.user)}</b></span>
        <span><small>Current MAC</small><b>${esc(c.mac)}</b></span>
      </div>
      <label class="fl"><small>Remarks (optional)</small>
        <textarea id="mrRem" rows="3" maxlength="200" placeholder="Why is the MAC being reset? e.g. customer replaced the router" data-nofocus="1"></textarea></label>
      <small class="pg-mini" id="mrCnt">0/200</small>
      <div class="btn-row"><button class="btn ghost" data-x>Cancel</button><button class="btn" id="mrGo">${I.router}Reset MAC</button></div>`, (sh) => {
      const t = $("#mrRem", sh);
      t.addEventListener("input", () => { $("#mrCnt", sh).textContent = `${t.value.length}/200`; });
      $("[data-x]", sh).addEventListener("click", closeSheet);
      $("#mrGo", sh).addEventListener("click", () => {
        const remark = t.value.trim(), old = c.mac;
        closeSheet();
        c.mac = "Not bound";
        devOf(c).macResets.unshift({ at: new Date(), by: meStaff().name, old, remark });
        busy("Resetting MAC…", `MAC reset${remark ? " with remark" : ""}. Ask the customer to reconnect the router (demo)`);
      });
    });
  }

  // Shared Device Details / "Not our router" opener
  function openDeviceView(c) {
    const d = devOf(c);
    if (d.isIndinet) { go("device", { id: c.id }); return; }
    openSheet(`
      <h3>Not our router</h3>
      <p class="sh-p">This customer uses their own ONT / router, so Indinet device telemetry (signal, Wi-Fi, connected devices) is not available.</p>
      <div class="kv">
        <span><small>Status</small><b>${d.on ? "Online" : "Offline"}</b></span>
        <span><small>WAN IP</small><b>${esc(d.wanIp)}</b></span>
        <span><small>Connection</small><b>${esc(d.wanType)}</b></span>
        <span><small>Gateway</small><b>${esc(d.gateway)}</b></span>
        <span><small>MAC</small><b>${esc(c.mac === "Not bound" ? d.mac : c.mac)}</b></span>
      </div>
      <button class="btn ghost" data-x>Close</button>`, (sh) => {
      $("[data-x]", sh).addEventListener("click", closeSheet);
    });
  }

  // Customer → Invoice (current plan)
  function openInvoice(c) {
    const p = PLANS.find((x) => x.name === c.plan);
    if (!p) { toast("No invoice yet — no plan on this account", "error"); return; }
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
        ${caseRemarks(c).length ? `<span><small>Latest remark</small><b>${esc(caseRemarks(c).slice(-1)[0].text)}</b></span>` : ""}
        <span><small>Remarks</small><b>${caseRemarks(c).length}</b></span>
        <span><small>Created</small><b>${stamp(c.at)}</b></span>
        <span><small>Assigned to</small><b>${c.assigned ? esc(c.to) : "Not assigned"}</b></span>
        <span class="tot"><small>Status</small><b>${CASE_STATUS[c.status]}</b></span>
      </div>
      ${acts}
      ${c.status !== "closed" ? `<button class="btn ghost" id="csE">${I.edit}Edit case · remarks, status, assign</button>` : ""}
      <button class="btn ghost" data-x>Close</button>`, (sh) => {
      const done = (msg) => { closeSheet(); redraw(); toast(msg, "success"); };
      $("[data-x]", sh).addEventListener("click", closeSheet);
      const eBtn = $("#csE", sh);
      if (eBtn) eBtn.addEventListener("click", () => go("caseEdit", { id: c.id }));
      const a = $("#csA", sh), w = $("#csW", sh), d = $("#csD", sh);
      const me = meStaff();
      const log = (kind, text) => { if (!c.log) c.log = []; c.log.push({ kind, text, by: me.name, at: new Date() }); };
      if (a) a.addEventListener("click", () => { Object.assign(c, { assigned: true, mine: true, to: `${me.name} - ${me.mobile}`, toEmp: me.emp }); log("assign", `Assigned to ${me.name} (self)`); done("Case assigned to you (demo)"); });
      if (w) w.addEventListener("click", () => { log("status", `Status changed: ${CASE_STATUS[c.status]} → Work In Progress`); c.status = "wip"; done("Case is Work In Progress (demo)"); });
      if (d) d.addEventListener("click", () => { log("status", `Status changed: ${CASE_STATUS[c.status]} → Completed`); c.status = "done"; done("Case completed (demo)"); });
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
