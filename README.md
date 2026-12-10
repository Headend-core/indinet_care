# Indinet Care — staff app (front-end demo)

A clickable HTML/CSS/JS prototype of the **Indinet Care** mobile app for Indinet staff. Developers can use it as the reference for building the real app.
**Front-end only:** there is no backend. OTP and edits are simulated in the browser.

## Run
Open `index.html` in a browser. No server or build step is needed.
- On a desktop it shows inside a phone frame. On a phone it fills the screen.
- Light and dark themes: it follows the phone's setting the first time. Switch with the ☾/☀ button or in Profile → Appearance. The choice is saved.

## Demo login
| | |
|---|---|
| Registered mobile | `9000000000` |
| Its Employee ID | `IND1001` |
| OTP (every login and sign up) | `1111` |

## Authentication flow
- **Sign up:** Employee ID + mobile number → 4-digit OTP → the mobile number is **bound** to the Employee ID.
  - One Employee ID can be bound to only one phone number, and one number to only one Employee ID.
  - If the pair is already registered, the app sends the user to Login.
- **Login:** mobile number → OTP to the bound number → Home. (Employee ID login is disabled; only Mobile number + OTP is shown.)
  - If the number isn't registered, the app asks the user to sign up first, with the value prefilled.
- The OTP screen has a 30 s resend timer and accepts a pasted or SMS-autofilled code.
- The session is remembered until Logout. Profile → "Reset demo sign ups" clears the staff accounts created in this browser. The demo account is always kept.

## Features (from the LCO broadband app)
No Live TV and no personal broadband screens: this app is for staff only.
**No recharge, wallet, payment or commission anywhere.** Staff do not take money in this app.

- **Bottom nav:** Home · Case Creation · New Customer · KYC. (Profile is opened from the Home header user pill.)
- **Home:** clickable staff profile tab in the header (opens Profile), notification button on the right, the **Subscribers** card (glowing ring + Active / Inactive / Suspended), the **Complaints** card, and two tiles: **All Customers, Reports**.
  - Subscribers card: tapping the ring opens **LCO Subscribers** (`Partner1001`–`Partner1005`; `All` shows 3 clickable status counts per LCO; `Active` / `Inactive` / `Suspended` show current and previous month counts). Tapping an LCO opens its customers with last pack purchase / expired / suspended dates, plus **Report of LCO** (clickable 6-month + current month bar graph that updates top counts, and PDF export).
- **KYC (bottom nav & Customer Details → Document):** shows all users with Search-by (`All / Mobile / Username / User ID`) and missing-KYC users highlighted in red. Tapping a user opens **KYC & Documents** with 4 collapsible sections (closed by default): **Identity Proof** (accepted proofs: `Licence`, `Aadhar Card`, `PAN`, `Electricity Bill`, `Ration Card`, `BSNL LL Bill`, `Passport Number`, `Voter ID` → number + JPEG/PDF max 1 MB upload + save), **Address Proof** (same proofs → number + upload + save), **User Passport Photo** (upload + save), and **Others** (upload + save).
  - Complaints card: a glowing ring on the left and Open (red) / WIP (yellow) / Completed (green) / Closed (deep green) buttons on the right. Switching turns the ring once, flips the number and slides a highlight to the picked button.
- **Case Management:** All / Open / WIP / Unassigned / Completed tabs, live search by Ticket no, User ID, Mobile, or IP, a My Case filter, and a case sheet. The Home Closed count opens the Closed tab.
- **Edit Case** (pencil on every case): unified **Remarks** box right before **Save changes** (optional for Open/WIP — anyone can save a remark without changing status or assignee; mandatory min 20 characters for Completed/Closed), change status (Open / WIP / Completed / Closed) and assign to another staff member.
  - Marking **Completed** requires **Resolution Code**, **Root Cause**, and **Remarks (min 20 characters)**; a Completed case can still change status.
  - Marking **Closed** requires **Remarks (min 20 characters)** and is only allowed once the case is **Completed** (Open/WIP cases cannot be closed directly); once **Closed**, status and assignee are locked (remarks can still be added).
  - **Team rule:** staff can assign a case only to members of their own team (Field, Network, Billing). **Customer Support can assign to anyone.** The server must enforce the same rule. Profile has a demo "Switch team" to try each team; the demo account starts in the Field Team.
- **Create Case:** User Name (fills mobile and email) → Type (`Problem` / `Request` / `Feedback`) → Reason → Sub Category (optional) → Sub Sub Category (optional, `Problem` only; portal-driven in production) → Remarks.
- **Customers:** tabs, Search-by (`All / Mobile / Username / User ID`), each card shows username, name, User ID, status, LCO code/name (`LCO1001 · Partner1001`), plus **MAC** (MAC details & reset sheet) and **Device** (Device Details / Not our router) buttons; tapping the card opens Customer Details.
- **Create Customer:** Five expandable sections cover general information, address, network location, additional information, and documents. Save requires mobile verification with demo OTP `1111`, the required general and address fields, and Identity Proof, Address Proof, and User Passport Photo. The Documents dropdown shows one upload panel at a time. Others is optional. Files must be JPEG or PDF, up to 1 MB each. Country, State, and District are linked dropdowns. India is preselected, with sample states and districts. Network dropdowns use demo options.
- **Customer Details:** LCO code/name, activation date, plan, OTT, contact (Call & Address — Email removed), a Device card (shows IP & basic details if the customer uses their own router, and clicking it shows "Not our router"), MAC Reset (optional remarks) and Documents (opens KYC & Documents). Bottom bar: Create Case.
- **Device Details (view only):** quick cards for Hostname / IP (WAN IP), TX signal, Connected devices, and RX signal. The quick cards open and scroll to the relevant device tab. Refresh updates the last-refreshed label. Includes Ping Diagnostic with an editable IPv4 address, Router Speed Test, and Overview / Performance / Connected / Wi-Fi / WAN & LAN tabs. Temperature is shown under Performance.
- **Other screens:** Invoice (with GST), Subscriber Report, Available Plan, Notifications, Profile (Employee ID, bound phone, theme, Available Plan, device binding, logout).

## Files
| File | Purpose |
|---|---|
| `index.html` | Shell: phone frame, screen container, sheet, toast, loader, splash |
| `css/style.css` | All styles. Light and dark tokens are at the top |
| `js/data.js` | Demo data. Comments name the API each block stands for |
| `js/app.js` | Staff registry and auth, router, all screens and sheets |
| `assets/Indinet_logo_transparent.png` | Original logo |
| `assets/img/` | Web-sized logo, mark and favicon |

## Brand colours
These come from the logo:
- Navy `#0b1e6e`
- Royal blue `#0d47c2`
- Sky blue `#1fa8f0`
- Gold `#f6b41c`
