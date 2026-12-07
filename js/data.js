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
  const CASE_STATUS = { open: "Open", wip: "Work In Progress", done: "Completed" };

  // Create Case: Type → Reason / Category → Sub Category ([] = no sub category)
  const CASE_REASONS = {
    Complaint: {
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
    "Rupam Sarkar", "Sayan Bose", "Tanmoy Kar", "Urmila Jana", "Vikram Singh"];
  const ST = ["active", "new", "active", "inactive", "active", "expired", "active", "suspended", "new", "active",
    "active", "expired", "active", "active", "suspended", "active", "expired", "active", "active", "inactive"];
  const EXP = [0, 2, 5, 9, 14, 21, 26, 40, 55, 70];   // days until expiry (drives "Expiring soon")
  const customers = PEOPLE.map((name, i) => {
    const status = ST[i];
    const days = status === "expired" ? -(1 + Math.floor(r() * 20)) : status === "active" || status === "new" ? EXP[i % EXP.length] : 60;
    const first = name.split(" ")[0].toLowerCase();
    return {
      id: i + 1, name, title: i % 3 === 1 ? "Mrs" : "Mr",
      user: name === "NOC Office" ? "noc_office_test" : `${first}_${pick(["ftth", "fiber", "bb", "home"])}${i}`,
      mobile: "90001" + digits(5), status,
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

  // GET /cases — complaints / requests raised for the area
  const CATS = ["Change Request", "Corporate Leased Line", "No Internet", "Slow Speed", "Router Issue", "Shifting Request"];
  const FIELD = [["Tushar Mondal", "9000011122"], ["Naba Kumar Saha", "9000033344"]];
  const cases = Array.from({ length: 10 }, (_, k) => {
    const c = customers[(k * 5 + 1) % customers.length];
    const assigned = k % 4 !== 3;
    const status = !assigned ? "open" : k % 3 === 2 ? "done" : k % 3 === 1 ? "wip" : "open";
    const [an, am] = FIELD[k % 2];
    return {
      id: "TKT45" + digits(5), cust: c.name, user: c.user, cat: CATS[k % CATS.length], status,
      assigned, mine: assigned && k % 2 === 0, to: assigned ? `${an} - ${am}` : "",
      at: new Date(Date.now() - (k * 3 + r() * 2) * DAY - 4e7),
    };
  });

  // GET /wallet/transactions — wallet top ups
  const txns = [
    { id: "TXN" + digits(10), amount: 2000, status: "success", at: new Date(Date.now() - 2 * DAY - 3e6) },
    { id: "TXN" + digits(10), amount: 1500, status: "fail", at: new Date(Date.now() - 8 * DAY - 9e6) },
    { id: "TXN" + digits(10), amount: 5000, status: "success", at: new Date(Date.now() - 19 * DAY - 2e6) },
  ];

  // GET /commission?from&to — OTT commission entries
  let wallet = 4200;
  const commission = Array.from({ length: 12 }, (_, k) => {
    const total = [699, 899, 499, 1099, 2499, 699][k % 6] * (1 + (k % 3));
    const amount = k % 5 === 4 ? 0 : +(total * 0.05).toFixed(1);
    const opening = wallet;
    wallet = +(wallet - total * 0.4 + amount).toFixed(1);
    return { at: new Date(Date.now() - (k * 4 + 1) * DAY - k * 3e6), type: k % 2 ? "OTT Renewal" : "OTT Activation", total, amount, opening, closing: wallet };
  });

  // GET /notifications
  const notifications = [
    { t: "3 customers expire today", d: "Renew them from Expiring soon on Home.", at: new Date(Date.now() - 36e5), ic: "calendar" },
    { t: "New case assigned", d: "A Slow Speed case was assigned to you.", at: new Date(Date.now() - 5 * 36e5), ic: "ticket" },
    { t: "Wallet top up successful", d: "₹ 2,000.00 was added to your wallet.", at: new Date(Date.now() - 2 * DAY), ic: "wallet" },
  ];

  window.INDINET_DATA = {
    PLANS, CUST_STATUS, CASE_STATUS, CASE_REASONS, VAS, ITEMS,
    office: { name: "INDINET BROADBAND - KOLKATA ZONE 1", email: "kolkata.zone1@example.com", wallet: "3568.97",
      counts: { active: 200, inactive: 1, online: 196, expired: 150, customers: 352 } },
    customers, cases, txns, commission, notifications,
  };
})();
