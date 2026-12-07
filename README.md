# Indinet Care — staff app (front-end demo)

A clickable HTML/CSS/JS prototype of the **Indinet Care** mobile app for Indinet staff. Developers can use it as the reference for building the real app.
**Front-end only:** there is no backend. OTP, payments and edits are simulated in the browser.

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
- **Login:** mobile number **or** Employee ID (toggle) → OTP to the bound number → Home.
  - If the number or ID isn't registered, the app asks the user to sign up first, with the value prefilled.
- The OTP screen has a 30 s resend timer and accepts a pasted or SMS-autofilled code.
- The session is remembered until Logout. Profile → "Reset demo sign ups" clears the staff accounts created in this browser. The demo account is always kept.

## Features (same as the LCO broadband app)
No Live TV and no personal broadband screens: this app is for staff only.

- **Home:** wallet, search, the Active / Inactive / Online / Expired counts, a Complaints ring (Open / WIP / Completed), Expiring soon (Day / Week / Month), and the Top Up, Payment, OTT Commission and Report tiles.
- **Case Management:** Work in Progress / Unassigned / Completed / All tabs, a My Case filter and a case sheet (Assign to me → Start work → Mark completed).
- **Create Case:** User Name (fills mobile and email) → Type → Reason → Sub Category → Remarks.
- **Customers:** tabs, search, an A–Z index, ⚙ select → Recharge / Invoice, ⓘ details, and + → Create Customer.
- **Customer Details:** plan, OTT, contact, and the account actions:
  - Reset Selfcare / Access, Change Number / Email, Update Location
  - Purchase, Add Payment, Add VAS Plan
  - MAC Reset, Documents, Add Item, Device Details
- **Package Renew:** plans → confirm → **pay from the wallet** or **pay online** (Indinet Pay). If the wallet balance is too low, the app offers Top Up or paying online.
- **Indinet Pay (simulated payment gateway):**
  - UPI (UPI ID or QR code), Card (test card + bank OTP `1111`), Net Banking, Wallets.
  - A 10-minute session timer and cancel.
  - A demo **Success / Failure** switch to show both results.
  - Used by Wallet Top Up, Recharge → Pay online, and Collect Payment (UPI/Card).
- **Other screens:**
  - Invoice (with GST)
  - Wallet Top Up through Indinet Pay, and Transaction History (with the payment method)
  - OTT Commission by date range
  - Subscriber Report
  - Collect Payment
  - Notifications
  - ☰ menu
  - Profile (Employee ID, bound phone, theme, logout)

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
