# IndusBridge (Provisional) — Phase 3.3 Interactive Browser Prototype

**Scope:** Static, lightweight HTML/CSS/Vanilla-JS public discovery prototype aligned with `3.2 v1.1` (**Industrial Steel-Navy & Precision Teal**), `3.3 v1.1` (**Concept C Hybrid**), and `CR-001` (**Type 1 Supply + Type 2A Basic Services**).  
**Important:** Not a production application—zero real authentication, zero database/backend persistence, zero confidential RFQs/pricing, and strict synthetic data anchored to **`13 Dec 2026`** (`Sample Demo — Not Live Verification`).

## Local Launch Instructions

### Option 1: Built-in Python HTTP Server (Recommended)
Run from the workspace root (`c:\Users\Himan\OneDrive\Desktop\B2B`):
```powershell
python -m http.server 4173 --directory prototype
```
Then open `http://localhost:4173/` in your browser.

### Option 2: Direct File Open
Open `prototype/index.html` directly in any modern browser.

## Covered Screens & Routes
| Screen | Route Hash | Prototype Route Note |
| :--- | :--- | :--- |
| **Homepage (Approved Concept C)** | `#/` | Core public entry; `Concept A` (`#/review-concept-a`) & `Concept B` (`#/review-concept-b`) isolated in review strip only |
| **Category Explorer** | `#/categories`, `#/categories/:slug` | 4 provisional categories & seeded template fields |
| **Supplier Directory** | `#/suppliers` | Faceted search, state/classification/cert/freshness filters, sort, pagination, responsive toggle |
| **Public Supplier Profile** | `#/suppliers/:slug` | Overview (Verified vs Declared capabilities), Catalog, 8-Dim Trust & 7 Freshness Signals |
| **Product & Service Discovery (`SCR-PUB-03B`)** | `#/products` | Unified catalog (`Type 1 Supply SKUs` & `Type 2A Services`), zero shopping carts |
| **Product / Service Detail** | `#/products/:slug` | Adaptive detail view for physical SKUs vs Type 2A services |
| **Unified Public Search** | `#/search?q=` | Grouped tabs (`All`, `Suppliers`, `Offerings`, `Categories`) |
| **Verification & Trust Explained** | `#/trust` | 8 separate dimensions + boundaries |
| **How It Works, About, Contact** | `#/how-it-works`, `#/about`, `#/contact` | Core MVP vs Planned Roadmap clarity + simulated inquiry validation |
| **Phase 3.4 Auth Placeholders** | `#/login`, `#/register` | Clearly labeled boundaries (Phase 3.4 pending PO review of 3.3 prototype) |
