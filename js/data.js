/* =====================================================================
   Indinet Care – demo data
   Everything here is fictional and lives only in this browser tab.
   Developers: each block maps to an API the real app will call (noted above it).
   ===================================================================== */
(function () {
  "use strict";
  const DAY = 864e5;

  // GET /plans — broadband plans staff can sell / renew
  const PLANS = [
    { name: "INDINET_FIBER_50", speed: "50 Mbps", price: 499, days: 30, ott: 3 },
    { name: "INDINET_FIBER_100", speed: "100 Mbps", price: 699, days: 30, ott: 7 },
    { name: "INDINET_FIBER_200", speed: "200 Mbps", price: 899, days: 30, ott: 10 },
    { name: "INDINET_FIBER_300", speed: "300 Mbps", price: 1099, days: 30, ott: 12 },
    { name: "INDINET_FIBER_1G", speed: "1 Gbps", price: 2499, days: 30, ott: 15 },
    { name: "INDINET_FIBER_100_6M", speed: "100 Mbps", price: 3799, days: 180, ott: 7 },
  ];

  // Customer account status labels
  const CUST_STATUS = { new: "New - Active", active: "Active", inactive: "Inactive", suspended: "Suspended", expired: "Expired" };
  // Case (ticket) status labels
  const CASE_STATUS = { open: "Open", wip: "Work In Progress", done: "Completed", closed: "Closed" };
  // Demo options for Completed status (replace with web portal values later)
  const RESOLUTION_CODES = ["Cable Replaced", "ONT / Router Rebooted", "Port / OLT Reset", "Signal Restored", "Configuration Fixed", "No Fault Found"];
  const ROOT_CAUSES = ["Fiber Cut / Damage", "Power Outage", "Customer End Wiring", "CPE Hardware Fault", "OLT / POP Issue", "Bandwidth Congestion"];

  // Create Case: Type → Reason / Category → Sub Category → Sub Sub Category (Problem only, [] = none)
  const CASE_REASONS = {
    Problem: {
      "Technical Problem": ["Browsing Related", "Slow Browsing", "Static IP Related", "Wi-Fi Range – ONU Issue", "Wi-Fi Range – Wi-Fi Router",
        "Auto Login / Waiting Login Page", "Automatic ONU Reset", "Cable Damaged – Drop Wire", "Cable Damaged – Patch Cord", "Call Drop (VOIP)",
        "CPE Not Working – ONU Issue", "CPE Not Working – GPON / ONU", "CPE Not Working – Wi-Fi Router", "Fibre Cut – Field End"],
      "Corporate Leased Line": ["Link Down", "Packet Loss", "High Latency", "Bandwidth Issue"],
      "Billing Problem": ["Wrong Bill Amount", "Payment Not Updated", "Invoice Not Received", "Refund Request"],
      "Non Technical Issue": [],
      "Field Support": ["Technician Not Visited", "Delay in Service", "Staff Behaviour"],
      "Network Issue": ["Area Outage", "Frequent Disconnection", "High Ping"],
      "Grievance": [],
    },
    Request: {
      "Change Request": ["Plan Change", "Name Change", "Mobile Number Change", "Email ID Change", "Address Change"],
      "Shifting Request": ["Within Same Area", "To Another Area"],
      "Corporate Leased Line": ["New Link", "Bandwidth Upgrade"],
      "Static IP Request": [],
      "Disconnection Request": ["Temporary", "Permanent"],
    },
    Feedback: {
      "Service Feedback": ["Appreciation", "Suggestion", "Dissatisfied"],
      "Installation Feedback": [],
      "Field Support": [],
      "App Feedback": [],
    },
  };

  // Optional 3rd-level dropdown for "Problem" only (fetched from the web portal API in production)
  const CASE_SUB_SUB = {
    "Browsing Related": ["No Internet", "Specific Sites Not Opening", "DNS / Captive Portal"],
    "Slow Browsing": ["High Latency", "Packet Loss", "Bandwidth Saturation"],
    "Wi-Fi Range – ONU Issue": ["Weak Signal in Room", "2.4 GHz Interference", "Hardware Fault"],
    "Wi-Fi Range – Wi-Fi Router": ["Weak Signal in Room", "2.4 GHz Interference", "Router Placement"],
    "Area Outage": ["Fiber Break", "OLT / Power Down", "Scheduled Maintenance"],
    "Frequent Disconnection": ["Optical Power Fluctuation", "Loose Patch Cord", "Router Rebooting"],
    "High Ping": ["Routing / Peering Issue", "Local Wi-Fi Congestion", "Packet Loss"],
    "Link Down": ["Fiber Cut", "Port Down", "POP Power Outage"],
    "Wrong Bill Amount": ["Plan Mismatch", "Tax / GST Difference", "Duplicate Charge"],
  };
  const CASE_SUB_SUB_DEFAULT = ["Confirmed at Customer End", "Needs Field Visit", "Escalate to NOC"];

  // Value-added services (Customer → Add VAS Plan)
  const VAS = [["Static IP", 199], ["Extra 100 GB data", 149], ["Speed boost +50 Mbps", 99], ["OTT Pack – Basic", 129], ["OTT Pack – Premium", 249], ["Mesh Wi-Fi rental", 150]];
  // Items that can be added to a customer's account
  const ITEMS = ["Wi-Fi Router (dual band)", "ONT device", "LAN cable (10 m)", "Power adapter", "Mesh Wi-Fi node"];

  // Seeded random, so every reload shows the same demo data
  let seed = 7731;
  const r = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const digits = (n) => Array.from({ length: n }, () => Math.floor(r() * 10)).join("");
  const pick = (a) => a[Math.floor(r() * a.length)];

  // GET /customers — customers in the staff member's area
  const PEOPLE = ["Ankit Sen", "Bittu Karmakar", "Chandan Pal", "Dipika Roy", "Ershad Ali", "Farhan Khan", "Gargi Basu",
    "Hiran Das", "Ishita Ghosh", "Joy Mukherjee", "Kaushik Dey", "Lopa Saha", "Manas Paul", "NOC Office", "Payel Nandi",
    "Rupam Sarkar", "Sayan Bose", "Tanmoy Kar", "Urmila Jana", "Vikram Singh",
    "Arjun Mondal", "Brishti Roy", "Debasis Das", "Moumita Sen", "Subhajit Pal"];
  const ST = [
    "active", "inactive", "suspended", "active", "expired",
    "inactive", "suspended", "active", "expired", "suspended",
    "suspended", "active", "inactive", "suspended", "active",
    "new", "active", "expired", "new", "inactive",
    "active", "expired", "new", "active", "suspended",
  ];
  const EXP = [0, 2, 5, 9, 14, 21, 26, 40, 55, 70];   // days until expiry (drives "Expiring soon")
  const LCOS = [
    ["LCO1001", "Partner1001"],
    ["LCO1002", "Partner1002"],
    ["LCO1003", "Partner1003"],
    ["LCO1004", "Partner1004"],
    ["LCO1005", "Partner1005"],
  ];
  // 7-month box history (Jun..Dec; Dec = current month computed directly from customers so counts always match)
  const MONTHS = ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  // Accepted proof options for KYC Identity Proof & Address Proof
  const KYC_PROOFS = ["Licence", "Aadhar Card", "PAN", "Electricity Bill", "Ration Card", "BSNL LL Bill", "Passport Number", "Voter ID"];
  const KYC_ID_OPTIONS = KYC_PROOFS;
  const KYC_ADDR_OPTIONS = KYC_PROOFS;

  const customers = PEOPLE.map((name, i) => {
    const status = ST[i];
    const days = status === "expired" ? -(1 + Math.floor(r() * 20)) : status === "active" || status === "new" ? EXP[i % EXP.length] : 60;
    const first = name.split(" ")[0].toLowerCase();
    const [lcoCode, lcoName] = LCOS[i % LCOS.length];
    const noKyc = i % 4 === 3;   // ~25% have no KYC uploaded (highlighted red in KYC tab)
    const kyc = noKyc
      ? { identity: null, address: null, photo: null, others: null }
      : {
          identity: { type: KYC_ID_OPTIONS[i % 3], number: `ID${1040 + i * 73}`, file: "id_proof.pdf", verified: true },
          address: r() < 0.75 ? { type: KYC_ADDR_OPTIONS[i % 3], number: `AD${2080 + i * 41}`, file: "addr_proof.pdf", verified: true } : null,
          photo: { file: "passport_photo.jpg", verified: true },
          others: r() < 0.6 ? { file: "caf_form.pdf", verified: true } : null,
        };
    const packPurchasedAt = new Date(Date.now() - (5 + Math.floor(r() * 25)) * DAY);
    const expiredAt = new Date(Date.now() - (2 + Math.floor(r() * 25)) * DAY);
    const suspendedAt = new Date(Date.now() - (3 + Math.floor(r() * 20)) * DAY);
    const statusAgeDays = i < 7 ? 0 : i < 16 ? (4 + (i % 5)) : (12 + (i % 18));
    const statusAt = new Date(Date.now() - statusAgeDays * DAY);
    return {
      id: i + 1, userId: `USR${1001 + i}`, name, title: i % 3 === 1 ? "Mrs" : "Mr",
      user: name === "NOC Office" ? "noc_office_test" : `${first}_${pick(["ftth", "fiber", "bb", "home"])}${i}`,
      mobile: "90001" + digits(5), status, lcoCode, lcoName,
      packPurchasedAt, expiredAt, suspendedAt, statusAt, kyc,
      online: (status === "active" || status === "new") && r() < 0.75,
      ott: r() < 0.6,
      plan: PLANS[i % 5].name,
      expiry: new Date(Date.now() + days * DAY + 5e7),
      email: `${first}${i}@example.com`,
      activated: new Date(Date.now() - (90 + Math.floor(r() * 500)) * DAY),
      balance: (r() < 0.5 ? 0 : r() * 300).toFixed(2),
      address: pick(["Salt Lake, Kolkata", "Sodepur, North 24 Pgs", "Shibpur, Howrah", "Behala, Kolkata", "Dum Dum, Kolkata"]),
      mac: r() < 0.5 ? "Not bound" : Array.from({ length: 6 }, () => Math.floor(r() * 256).toString(16).padStart(2, "0")).join(":").toUpperCase(),
      docs: [["Aadhaar Card", true], ["Address Proof", r() < 0.7], ["Photo", true], ["CAF Form", r() < 0.6]],
      items: [],
    };
  });

  // Compute LCO_STATS after customers so Dec counts always match the actual customer list 1:1
  const LCO_STATS = LCOS.map(([code, name], idx) => {
    const mine = customers.filter((c) => c.lcoCode === code);
    const curCounts = {
      m: "Dec",
      active: mine.filter((c) => c.status === "active" || c.status === "new").length,
      inactive: mine.filter((c) => c.status === "inactive" || c.status === "expired").length,
      suspended: mine.filter((c) => c.status === "suspended").length,
    };
    const history = [
      ...MONTHS.slice(0, 6).map((m, mi) => ({
        m,
        active: Math.max(1, curCounts.active + ((mi + idx) % 3) - 1),
        inactive: Math.max(0, curCounts.inactive + ((mi * 2 + idx) % 3) - 1),
        suspended: Math.max(0, curCounts.suspended + ((mi + idx) % 2)),
      })),
      curCounts,
    ];
    return { code, name, history };
  });

  // GET /cases — complaints / requests raised for the area
  const CATS = ["Change Request", "Corporate Leased Line", "No Internet", "Slow Speed", "Router Issue", "Shifting Request"];
  // GET /staff — Indinet staff a case can be assigned to (the logged-in staff member is added by the app as "Me")
  // Teams decide who a case can be handed to (see SCREENS.caseEdit):
  //   staff can assign a case only to members of their own team; Customer Support can assign to anyone.
  const TEAMS = ["Field Team", "Customer Support", "Team Lead", "Network Team", "Billing Team"];
  const SUPPORT_TEAM = "Customer Support";
  const REPORT_TEAMS = ["Customer Support", "Team Lead"];
  // GET /staff — people a case can be assigned to
  const STAFF = [
    { emp: "IND2041", name: "Tushar Mondal", mobile: "9000011122", role: "Field Technician", team: "Field Team" },
    { emp: "IND2057", name: "Naba Kumar Saha", mobile: "9000033344", role: "Field Technician", team: "Field Team" },
    { emp: "IND2063", name: "Ritika Das", mobile: "9000055566", role: "Support Executive", team: "Customer Support" },
    { emp: "IND2069", name: "Priya Sen", mobile: "9000066677", role: "Support Executive", team: "Customer Support" },
    { emp: "IND2078", name: "Sujoy Halder", mobile: "9000077788", role: "Network Engineer", team: "Network Team" },
    { emp: "IND2081", name: "Arindam Bose", mobile: "9000088899", role: "NOC Engineer", team: "Network Team" },
    { emp: "IND2085", name: "Amit Ghosh", mobile: "9000099900", role: "Billing Executive", team: "Billing Team" },
  ];
  // Each case keeps an activity log: remarks plus automatic entries for status / assignment changes
  // log item: { kind: "created" | "remark" | "status" | "assign", text, by, at }
  const NOTES = {
    wip: ["Called the customer, issue confirmed.", "Technician visiting today between 2–4 PM."],
    done: ["Replaced the patch cord at the customer end.", "Customer confirmed the service is working. Closing the case."],
  };
  const cases = Array.from({ length: 11 }, (_, k) => {
    const c = customers[(k * 5 + 1) % customers.length];
    const assigned = k % 4 !== 3;
    const status = k === 10 ? "closed" : !assigned ? "open" : k % 3 === 2 ? "done" : k % 3 === 1 ? "wip" : "open";
    const s = STAFF[k % 2];
    const caseAgeDays = k < 3 ? 0 : k < 7 ? (4 + (k % 4)) : (12 + (k % 14));
    const at = new Date(Date.now() - caseAgeDays * DAY - (k < 3 ? 36e5 * (k + 1) : 0));
    const t = (h) => new Date(at.getTime() + h * 36e5);
    const log = [{ kind: "created", text: "Case created", by: "Customer care", at }];
    if (assigned) log.push({ kind: "assign", text: `Assigned to ${s.name}`, by: "NOC Desk", at: t(1) });
    if (status !== "open") {
      log.push({ kind: "status", text: "Status changed: Open → Work In Progress", by: s.name, at: t(3) });
      log.push({ kind: "remark", text: NOTES.wip[k % 2], by: s.name, at: t(4) });
    }
    if (status === "done") {
      log.push({ kind: "remark", text: NOTES.done[k % 2], by: s.name, at: t(20) });
      log.push({ kind: "status", text: "Status changed: Work In Progress → Completed", by: s.name, at: t(21) });
    }
    return {
      id: "TKT45" + digits(5), cust: c.name, user: c.user, cat: CATS[k % CATS.length], status,
      assigned, mine: assigned && k % 2 === 0, to: assigned ? `${s.name} - ${s.mobile}` : "", toEmp: assigned ? s.emp : "",
      at, log,
    };
  });

  // GET /notifications
  const notifications = [
    { t: "3 customers expire today", d: "See Expiring in 7 days in Reports.", at: new Date(Date.now() - 36e5), ic: "calendar" },
    { t: "New case assigned", d: "A Slow Speed case was assigned to you.", at: new Date(Date.now() - 5 * 36e5), ic: "ticket" },
    { t: "Case completed", d: "Ritika Das closed a Billing Problem case.", at: new Date(Date.now() - 2 * DAY), ic: "ticket" },
  ];

  window.INDINET_DATA = {
    PLANS, CUST_STATUS, CASE_STATUS, RESOLUTION_CODES, ROOT_CAUSES, CASE_REASONS, CASE_SUB_SUB, CASE_SUB_SUB_DEFAULT, VAS, ITEMS, LCOS, LCO_STATS, KYC_ID_OPTIONS, KYC_ADDR_OPTIONS,
    office: { name: "INDINET BROADBAND - KOLKATA ZONE 1", email: "kolkata.zone1@example.com",
      counts: { active: 200, inactive: 1, online: 196, expired: 150, customers: 352 } },
    customers, cases, notifications, STAFF, TEAMS, SUPPORT_TEAM, REPORT_TEAMS,
  };
})();
