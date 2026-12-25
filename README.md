# IndusBridge (Provisional) — Phase 3.3–3.10 Final Integrated Interactive Prototype

**Scope:** Complete static, lightweight HTML/CSS/Vanilla-JS integrated prototype covering Public Discovery (`3.3`), Auth/Onboarding (`3.4`), Buyer (`3.5`), Vendor (`3.6`), Adaptive Procurement (`3.7` + **`DEC-P3-09` Optional RFQ Reference Images**), Org Governance & Isolated MFA Platform Admin (`3.8`), Integrated QA (`3.9`), and Final Pictorial Visual Polish (`3.10 v1.1`).  
**Important:** Not a production application—zero real authentication, zero database/backend persistence, zero confidential RFQs/pricing, and strict synthetic data anchored to **`13 Dec 2026`** (`Sample Demo — Not Live Verification`).

## Local Launch Instructions

### Option 1: Built-in Zero-Dependency Node.js Server (Recommended — Verified with Node v26.13.1)
Run from the workspace root (`c:\Users\Himan\OneDrive\Desktop\B2B`):
```powershell
node prototype/server.js
```
Then open `http://127.0.0.1:4173/` (or `http://localhost:4173/`) in your browser.

### Option 2: Direct File Open
Open `prototype/index.html` directly in any modern browser.

### Option 3: Python HTTP Server (If Python 3 is installed)
```powershell
python -m http.server 4173 --directory prototype
```

## Covered Screens & Routes
| Screen | Route Hash | Prototype Route Note |
| :--- | :--- | :--- |
| **Homepage (Approved Concept C)** | `#/` | Core public entry; `Concept A` (`#/review-concept-a`) & `Concept B` (`#/review-concept-b`) isolated in review strip only |
| **Category Explorer** | `#/categories`, `#/categories/:slug` | 4 provisional categories & seeded template fields |
| **Supplier Directory** | `#/suppliers` | Faceted search, state/classification/cert/freshness filters, sort, pagination, responsive toggle |
| **Public Supplier Profile** | `#/suppliers/:slug` | Overview (Verified vs Declared capabilities), Catalog, 8-Dim Trust & 7 Freshness Signals |
| **Product & Service Discovery (`SCR-PUB-03B`)** | `#/products` | Unified catalog (`Type 1 Supply SKUs` & `Type 2A Services`), zero shopping carts |
| **Product / Service Detail** | `#/products/:slug` (`#/products/cf8m-globe-valve-dn100`, etc.) | Adaptive detail view for physical SKUs vs Type 2A services (`ASTM A351 Gr. CF8M` cast vs wrought `Type 316` distinct) |
| **Unified Public Search** | `#/search?q=` | Grouped tabs (`All`, `Suppliers`, `Offerings`, `Categories`) |
| **Verification & Trust Explained** | `#/trust` | 8 separate dimensions + boundaries |
| **How It Works, About, Contact** | `#/how-it-works`, `#/about`, `#/contact` | Initial scope vs Planned Roadmap clarity + simulated inquiry validation |
| **Auth Flows (`Phase 3.4`)** | `#/login`, `#/register`, `#/verify-email`, `#/forgot-password`, `#/reset-password`, `#/account-suspended`, `#/logout` | Simulated human auth, anti-enumeration, cooldown (`429`), password reveal, single-use link expiry, session-revoke reset |
| **Onboarding & Governance (`Phase 3.4`)** | `#/onboarding`, `#/invitations/:token`, `#/orgs/new`, `#/org/verification`, `#/account/settings` | 0-Org hub, valid/expired/revoked/mismatch invites, 7-step Org Wizard (`DEC-022` tax pathways, dup GSTIN, AV `503`), 9-state gate simulator |
| **Buyer Workspace (`Phase 3.5`)** | `#/buyer/dashboard`, `#/buyer/rfqs`, `#/buyer/suppliers`, `#/buyer/products`, `#/buyer/saved-lists`, `#/buyer/notifications`, `#/buyer/exports` | Collapsible Buyer sidebar, role-scoped KPIs & nav (`8` presets), `7` persisted `DEC-023` RFQ states (`Type 1` + `Type 2A` & `DEC-CR-06` badges), Save/Remove discovery, redacted notifications, Exports role guard, and Phase 3.7 placeholders |
| **Org Governance & Platform Admin (`Phase 3.8`)** | `#/org/overview`, `/profile`, `/team`, `/invitations`, `/audit`, `#/admin/login`, `/dashboard`, `/kyc`, `/certs`, `/moderation`, `/break-glass`, `/audit` | Separated `ORG_ADMIN` Console (last-admin lock, zero bid access) & isolated MFA Platform Admin Portal (KYC/cert queues, moderation, consent-only Break-Glass `OD-M5`) |
| **Auth Error Recovery** | `#/errors/403`, `#/errors/session-expired`, `#/errors/context-mismatch` | Safe access-denied, session expiration, and context-switch notices |

## Prototype File Inventory
- `prototype/index.html` — Root semantic shell, global header, authenticated context bar (`#auth-context-bar`), mobile drawer, footer, disclosure bar, & toggleable **Review Mode** bar (`Sim Persona` + `Sim State` + `Reset Demo State`).
- `prototype/styles/tokens.css` — Approved `3.2 v1.1` §16 CSS variables (`#0F2A4A`, `#0E7490`, `#F8FAFC`, `#64748B`, reduced-motion tokens).
- `prototype/styles/main.css` — Responsive grid (`320px`–`1440px`), `.icon-tile`, `.profile-banner`, `.stepper`, `.choice-card`, `.segmented`, accessible `:focus-visible`, `Data Table` `#25`, badges, & drawers.
- `prototype/data/synthetic-catalog.js` — Synthetic dataset anchored to `13 Dec 2026` (`4` categories, `3` suppliers, `6` offerings = `4` Type 1 + `2` Type 2A; `ASTM A351 Gr. CF8M` cast vs wrought `Type 316` corrected).
- `prototype/data/synthetic-auth.js` — Synthetic personas (incl. `7` Buyer presets: `buyer_solo`, `buyer_proc_exec`, `buyer_tech_eval`, `buyer_comm_eval`, `buyer_purchase_mgr`, `buyer_selection_lead`, `buyer_empty`), invitations, fixed role presets, `DEC-022` tax pathways, duplicate GSTIN samples, & 9 verification state definitions.
- `prototype/data/synthetic-buyer.js` — Synthetic Buyer dataset (`8` RFQs across all `7` persisted `DEC-023` states, `Type 1` Supply + `Type 2A` Services, `5` role-tagged tasks, `4` redacted notifications, `4` activity entries, `2` export history entries, & default saved suppliers/offerings).
- `prototype/js/auth-onboarding.js` — Simulated Phase 3.4 authentication flows, 7-step Org Wizard, invite guards, verification simulator, & Multi-Org / Dual-Workspace switchers.
- `prototype/js/buyer-workspace.js` — Phase 3.5 Buyer application shell, collapsible sidebar drawer, role-based dashboard & KPI filtering, RFQ overview search/filter/sort/pagination, Supplier Discovery Save/Remove, Saved Lists tabs, Notifications, Exports role guard, & Phase 3.7 placeholders.
- `prototype/data/synthetic-vendor.js` — Synthetic Vendor dataset (`6` opportunities across `NETWORK_PUBLIC`, `MATCHED_ONLY`, `PRIVATE_INVITE`, `REVOKED_INVITE`, `EXPIRED_CERT_GATE`; deterministic match reasons; `6` quotations; certificates; 7-signal freshness items; alerts).
- `prototype/js/vendor-workspace.js` — Phase 3.6 Vendor shell, collapsible drawer, role-filtered dashboard, 5-tab deduplicated Smart Feed, Opportunity Detail + revocation suppression, My Quotations, Profile, Catalog, Compliance, Freshness Center, & Phase 3.7 placeholders.
- `prototype/data/synthetic-procurement.js` — Synthetic `Type 1`/`2A` inquiry types (`2B`–`5` locked previews), tech quotes, normalized INR commercial matrix, deliverables sample, & Q&A threads.
- `prototype/js/procurement-flows.js` — Phase 3.7 Adaptive RFQ Builder, Buyer RFQ Detail/Amend/Q&A/Tech Eval/Commercial Matrix/Atomic Award, Vendor Quotation Builder (split Tech/Comm docs), & Clarifications.
- `prototype/data/synthetic-governance.js` — Synthetic team members, invites, org/platform audit logs, KYC/cert queues, moderation cases, & consent-only Break-Glass requests.
- `prototype/js/governance-admin.js` — Phase 3.8 Org Governance Console & Isolated MFA Platform Admin Portal.
- `prototype/js/app.js` — Client-side hash router connecting public discovery, Auth, Buyer, Vendor, Procurement, & Governance/Admin UI.
- `prototype/server.js` — Zero-dependency Node.js static HTTP server (`127.0.0.1:4173`).

## Prototype Validation Report & Honest Check Summary
| Check | Method | Outcome | Notes |
| :--- | :--- | :---: | :--- |
| Phase 3.3 Public Discovery QA (`21` routes, `320`–`1440px`, `0` overflow, `0` console errors) | Headless Chrome CDP + Node `vm` | **Accepted (Phase 3.3 Closed)** | Formal PO closure recorded `2026-12-13`. |
| Phase 3.4 Auth & Onboarding JS syntax (`synthetic-auth.js`, `auth-onboarding.js`, `app.js`) | `node --check` | **Passed** | Zero syntax errors across all scripts. |
| Phase 3.4 `v1.1` Part F Regression QA (`cdp_phase34_regression.js`) | `chrome.exe --headless=new` | **Passed (`0` errors)** | `13/13` auth states, `9/9` access states, `5/5` wizard (`15+` char pwd, dup GSTIN `409`, unregistered candidate proofs, fail-closed AV `503`, submit), `4/4` invites, `4/4` multi-org/stale-context/`ORG_ADMIN`/`SUSPENDED`-membership denials, `2/2` Review Mode ON/OFF, `3/3` Phase 3.3 public regression, `0` console errors, `0` overflow (`320`–`1440px`). |
| Phase 3.4 Viewport overflow & screenshots (`320`, `360`, `768`, `1024`, `1440px`) | Headless Chrome `Emulation.setDeviceMetricsOverride` + `Page.captureScreenshot` | **Passed (`0` overflow)** | Login, Wizard & Multi-Org views: `320/320`, `360/360`, `753/768`, `1009/1024`, `1425/1440`. 6 screenshots inspected cleanly. |
| Phase 3.5 Buyer Workspace JS syntax (`synthetic-buyer.js`, `synthetic-auth.js`, `buyer-workspace.js`, `app.js`) | `node --check` | **Passed** | Zero syntax errors across all modified/added scripts. |
| Phase 3.5 Buyer Workspace CDP QA (`cdp_phase35_qa.js`) | `chrome.exe --headless=new` | **Passed (`0` errors)** | `10/10` role/isolation/state checks, RFQ pagination & `DEC-CR-06` service filter, Save/Remove toggle, `4/4` Phase 3.3/3.4 regressions, `0` console errors, `0` page exceptions. |
| Phase 3.5 Viewport overflow & screenshots (`320`, `360`, `768`, `1024`, `1440px`) | Headless Chrome `Emulation.setDeviceMetricsOverride` + `Page.captureScreenshot` | **Passed (`0` overflow)** | Dashboard & RFQs: `320/320`, `360/360`, `753/768`, `1009/1024`, `1425/1440`. `5` screenshots inspected cleanly (`phase35_*`). |
| Phase 3.10 Final 50-Cell QA (`cdp_phase310_final_qa.js`) | `node --check` + `chrome.exe --headless=new` | **Passed (`0` errors)** | `6/6` Optional RFQ Reference Image checks (incl. `max 10`, invalid format, `>10MB`, AV fail, remove), **`50/50` responsive viewport cells (`320`–`1440px` × `10` screens, `0px` overflow)**, `6/6` basic WCAG 2.2 AA DOM checks, `0` console errors. |
| Automated WCAG `axe`/Lighthouse scan, full multi-control Tab-order audit, & `NVDA`/`VoiceOver` screen reader | Automated a11y / Screen-reader suite | **Not Executed** | Structural semantics/labels implemented; formal automated `axe` & assistive-tech testing pending dedicated QA pass. |
| Real server authentication, DB RBAC, & attachment malware security | Live backend & pentesting | **Not Applicable / Not Executed** | Static HTML/JS prototype only — frontend behavior does NOT represent server-side security or production verification. |
