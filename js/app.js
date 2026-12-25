/* IndusBridge (Provisional) Interactive Public Discovery Prototype */
(function () {
  const D = window.SYNTHETIC_DATA;
  const mainEl = document.getElementById("main-content");
  const simSelect = document.getElementById("sim-state-select");
  const personaSelect = document.getElementById("sim-persona-select");
  const reviewToggleBtn = document.getElementById("toggle-review-mode");
  const reviewDrawer = document.getElementById("review-drawer-bar");
  const reviewMeta = document.getElementById("review-context-meta");
  const resetDemoBtn = document.getElementById("reset-demo-state");

  const state = {
    reviewMode: false,
    simMode: "normal",
    supplierFilters: { q: "", category: "", state: "", classification: "", verifiedOnly: false, freshnessMax: "", sort: "freshness", page: 1 },
    catalogFilters: { q: "", category: "", offeringType: "ALL", avail: "", sort: "freshness", page: 1 },
    profileTab: "overview",
    searchTab: "all",
    pageSize: 2,
    lastPath: ""
  };

  function esc(str) {
    return String(str ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[m]));
  }

  function demoBadge() {
    return `<span class="badge badge-demo" title="Synthetic pre-pilot demonstration record">Sample Demo — Not Live Verification</span>`;
  }

  function iconSvg(name) {
    const common = `width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"`;
    const icons = {
      zap: `<svg ${common}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
      cog: `<svg ${common}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.84 1 1.51 1H21a2 2 0 1 1 0 4h-.09c-.67 0-1.25.4-1.51 1Z"/></svg>`,
      wrench: `<svg ${common}><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76Z"/></svg>`,
      layers: `<svg ${common}><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
      rfq: `<svg ${common}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>`,
      radar: `<svg ${common}><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><line x1="12" y1="3" x2="12" y2="12"/><line x1="12" y1="12" x2="18.3" y2="8.5"/></svg>`,
      shield: `<svg ${common}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></svg>`,
      scale: `<svg ${common}><line x1="12" y1="3" x2="12" y2="21"/><polyline points="5 8 12 5 19 8"/><path d="M5 8 2 14a3 3 0 0 0 6 0Z"/><path d="M19 8 16 14a3 3 0 0 0 6 0Z"/></svg>`
    };
    return icons[name] || icons.layers;
  }

  function technicalSchematicSvg(isService) {
    if (isService) {
      return `
        <svg width="168" height="84" viewBox="0 0 168 84" fill="none" stroke="#0F2A4A" stroke-width="1.5" aria-hidden="true" style="margin-bottom:10px;">
          <rect x="10" y="14" width="44" height="56" rx="4" fill="#FFFFFF" stroke="#64748B"/>
          <line x1="18" y1="28" x2="46" y2="28" stroke="#0E7490"/>
          <line x1="18" y1="38" x2="42" y2="38" stroke="#64748B"/>
          <line x1="18" y1="48" x2="36" y2="48" stroke="#64748B"/>
          <line x1="54" y1="42" x2="72" y2="42" stroke="#0E7490" stroke-dasharray="3 2"/>
          <circle cx="96" cy="42" r="22" fill="#FFFFFF" stroke="#0F2A4A"/>
          <path d="M88 42l5 5 11-11" stroke="#0E7490" stroke-width="2"/>
          <line x1="118" y1="42" x2="134" y2="42" stroke="#0E7490" stroke-dasharray="3 2"/>
          <rect x="134" y="22" width="24" height="40" rx="3" fill="#FFFFFF" stroke="#64748B"/>
          <path d="M140 34h12M140 42h12M140 50h8" stroke="#475569"/>
        </svg>`;
    }
    return `
      <svg width="168" height="84" viewBox="0 0 168 84" fill="none" stroke="#0F2A4A" stroke-width="1.5" aria-hidden="true" style="margin-bottom:10px;">
        <rect x="20" y="10" width="128" height="64" rx="4" fill="#FFFFFF" stroke="#64748B"/>
        <line x1="34" y1="22" x2="78" y2="22" stroke="#0F2A4A" stroke-width="2"/>
        <line x1="34" y1="32" x2="66" y2="32" stroke="#64748B"/>
        <circle cx="114" cy="42" r="18" fill="#F0FDFA" stroke="#0E7490"/>
        <path d="M104 42h20M114 32v20" stroke="#0E7490"/>
        <rect x="34" y="44" width="44" height="18" rx="2" fill="#F8FAFC" stroke="#CBD5E1"/>
        <line x1="40" y1="53" x2="70" y2="53" stroke="#475569"/>
      </svg>`;
  }

  function updateReviewBar(path) {
    if (!reviewDrawer || !reviewToggleBtn) return;
    reviewDrawer.hidden = !state.reviewMode;
    reviewToggleBtn.setAttribute("aria-expanded", state.reviewMode ? "true" : "false");
    reviewToggleBtn.textContent = state.reviewMode ? "Review Mode: ON" : "Review Mode: OFF";

    if (!reviewMeta) return;
    const screenMap = {
      "/": "SCR-PUB-01 | Concept C Approved (DEC-P3-07, DEC-CR-04)",
      "/review-concept-a": "SCR-PUB-01 Ref A | Isolated Comparison Only",
      "/review-concept-b": "SCR-PUB-01 Ref B | Isolated Comparison Only",
      "/categories": "SCR-PUB-02 | Provisional Taxonomy (DEC-007 / M06)",
      "/suppliers": "SCR-PUB-03 | Simulated Public Directory (PB-07 boundary demo)",
      "/products": "SCR-PUB-03B | Product & Service Discovery (DEC-P3-08 / M07+M11)",
      "/search": "SCR-PUB-04 | Unified Public Search (M11)",
      "/trust": "SCR-PUB-08 | 8-Dim Trust & 7 Freshness Signals (DEC-008)",
      "/how-it-works": "SCR-PUB-07 | Core MVP (Type 1 + Type 2A) vs Planned Types 2B–5 (DEC-CR-01..06)",
      "/about": "SCR-PUB-09 | Network Background (Zero Unverified Claims)",
      "/contact": "SCR-PUB-10 | Simulated Inquiry Validation",
      "/login": "SCR-AUTH-02 | Member Sign In & Anti-Enumeration (FR-AUTH-002)",
      "/register": "SCR-AUTH-01 | Personal Registration (FR-AUTH-001)",
      "/verify-email": "SCR-AUTH-01 | Email Verification & Resend Recovery",
      "/forgot-password": "SCR-AUTH-02 | Forgot Password Anti-Enumeration",
      "/reset-password": "SCR-AUTH-02 | Reset Password & Session Revocation",
      "/onboarding": "SCR-AUTH-03 | 0-Org Onboarding Hub (FR-ORG-001)",
      "/invitations": "SCR-AUTH-03 | Invitation Acceptance & Mismatch/Expiry Guards",
      "/orgs/new": "SCR-AUTH-04 | 7-Step Org Creation Wizard (DEC-018, DEC-022)",
      "/org/verification": "SCR-ORG-03 | KYC Evidence & 9-State Gate Simulator",
      "/org/profile": "SCR-ORG-01 | Org Governance Console",
      "/buyer/dashboard": "SCR-BUY-01 | Buyer Workspace Placeholder (Phase 3.5 Target)",
      "/vendor/dashboard": "SCR-VND-01 | Vendor Workspace Placeholder (Phase 3.6 Target)",
      "/account/settings": "SCR-APP-01 | Personal Account Settings",
      "/account-suspended": "SCR-AUTH-02 | Suspended Account State",
      "/errors/403": "SCR-APP-02 | Access Denied Boundary",
      "/errors/session-expired": "SCR-APP-02 | Session Expiration Recovery",
      "/logout": "SCR-APP-01 | Clean Session Sign Out"
    };
    const key = path.startsWith("/categories/") ? "/categories"
      : path.startsWith("/suppliers/") ? "/suppliers"
      : path.startsWith("/products/") ? "/products"
      : path.startsWith("/invitations/") ? "/invitations"
      : path;
    const label = screenMap[key] || "Public Fallback Route";
    reviewMeta.innerHTML = `<strong>Active Spec Context:</strong> <span class="mono">${esc(label)}</span> · Static client simulation only (not live server RBAC or verified database).`;
  }

  function stateFallbackHtml(screenLabel) {
    if (state.simMode === "loading") {
      return `
        <section class="section"><div class="container" aria-busy="true" aria-label="Loading ${esc(screenLabel)}">
          <div class="alert alert-info">Simulating loading state for this view...</div>
          <div class="grid grid-2">
            <div class="card"><div class="skeleton" style="width:45%"></div><div class="skeleton" style="width:80%"></div><div class="skeleton" style="width:60%"></div></div>
            <div class="card"><div class="skeleton" style="width:55%"></div><div class="skeleton" style="width:75%"></div><div class="skeleton" style="width:40%"></div></div>
          </div>
        </div></section>`;
    }
    if (state.simMode === "error") {
      return `
        <section class="section"><div class="container">
          <div class="alert alert-danger" role="alert">
            <div><strong>Simulated Loading Error:</strong> Public directory records could not be loaded cleanly. Private RFQs and supplier quotations are never exposed on public error paths.</div>
          </div>
          <button type="button" id="sim-retry-btn" class="btn btn-primary">Retry Normal View</button>
        </div></section>`;
    }
    return null;
  }

  function renderSupplierCard(s) {
    return `
      <article class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            ${demoBadge()}
            <span class="badge badge-verified">✓ Identity Checked (Demo)</span>
          </div>
          <div style="display:flex;gap:12px;align-items:center;margin-bottom:10px;">
            <div aria-hidden="true" style="width:42px;height:42px;flex-shrink:0;border-radius:6px;background:var(--color-brand-primary);color:#FFF;display:flex;align-items:center;justify-content:center;font-family:var(--font-mono);font-weight:700;">${esc(s.initials)}</div>
            <div style="min-width:0;">
              <h3 style="margin:0;font-size:16px;"><a href="#/suppliers/${esc(s.slug)}" style="color:var(--color-text-primary);">${esc(s.name)}</a></h3>
              <div style="color:var(--color-text-secondary);font-size:13px;">${esc(s.city)}, ${esc(s.state)} • ${esc(s.classification)}</div>
            </div>
          </div>
          <p style="margin:0 0 10px;color:var(--color-text-secondary);font-size:13px;">${esc(s.overview)}</p>
          <span class="badge ${s.hasValidCert ? "badge-success" : "badge-declared"}">${s.hasValidCert ? "✓" : "ℹ"} ${esc(s.certSummary)}</span>
        </div>
        <div style="padding-top:10px;border-top:1px solid var(--color-border-subtle);display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <span style="font-size:12px;color:var(--color-text-secondary);">Profile confirmed: <strong>${esc(s.profileConfirmedAt)}</strong> (${s.freshnessDays}d ago)</span>
          <a href="#/suppliers/${esc(s.slug)}" class="btn btn-secondary btn-sm">View Profile →</a>
        </div>
      </article>`;
  }

  function renderOfferingCard(o) {
    const isService = o.offeringType === "SERVICE_BASIC";
    return `
      <article class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            ${demoBadge()}
            <span class="badge ${isService ? "badge-info" : "badge-declared"}">${isService ? "Technical Service" : "Equipment Supply"}</span>
          </div>
          <div class="media-frame">
            <img src="${o.category === "mechanical-components" ? "assets/cat-mechanical.jpg" : o.category === "electrical-equipment" ? "assets/cat-electrical.jpg" : "assets/hero-industrial.jpg"}" alt="${esc(o.title)} (Illustrative Demo Imagery)" loading="lazy" />
          </div>
          <h3 style="margin:0 0 4px;font-size:16px;"><a href="#/products/${esc(o.slug)}" style="color:var(--color-text-primary);">${esc(o.title)}</a></h3>
          <div class="mono" style="color:var(--color-text-secondary);margin-bottom:10px;">${esc(o.code)} • <a href="#/suppliers/${esc(o.supplierSlug)}">${esc(o.supplierName)}</a></div>
          ${isService
            ? `<p style="margin:0 0 8px;font-size:13px;color:var(--color-text-secondary);">${esc(o.scopeSummary)}</p>
               <div style="display:grid;gap:4px;font-size:12px;color:var(--color-text-secondary);">
                 <div><strong>Coverage:</strong> ${esc(o.coverageArea)}</div>
                 <div><strong>Duration:</strong> ${esc(o.typicalDuration)} • <strong>Basis:</strong> ${esc(o.pricingBasis)}</div>
               </div>`
            : `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
                 ${o.specs.slice(0, 3).map((sp) => `<span class="badge badge-declared">${esc(sp.label)}: ${esc(sp.value)}</span>`).join("")}
               </div>
               <div style="font-size:13px;color:var(--color-text-secondary);">
                 <strong>Availability:</strong> ${esc(o.availability)} (${esc(o.leadTime)}) • <strong>UOM:</strong> ${esc(o.uom)}
               </div>
               <div style="margin-top:6px;font-size:13px;">
                 ${o.indicativePrice ? `<strong class="tabular-nums">${esc(o.indicativePrice)}</strong> <span style="color:var(--color-text-muted);font-size:12px;">(${esc(o.indicativeNote)})</span>` : `<span style="color:var(--color-text-muted);">${esc(o.indicativeNote)}</span>`}
               </div>`}
        </div>
        <div style="padding-top:10px;border-top:1px solid var(--color-border-subtle);display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <span style="font-size:12px;color:var(--color-text-secondary);">Confirmed: <strong>${esc(o.confirmedAt)}</strong> (${o.freshnessDays}d ago)</span>
          <a href="#/products/${esc(o.slug)}" class="btn btn-accent btn-sm">${isService ? "View Scope →" : "View Specs →"}</a>
        </div>
      </article>`;
  }

  function renderHomepage(conceptMode = "C") {
    const notice = conceptMode !== "C"
      ? `<div class="container" style="padding-top:16px;"><div class="alert alert-warning"><span><strong>Comparison View (Concept ${conceptMode}):</strong> Retained for prototype review only. <a href="#/">Return to Approved Concept C</a></span></div></div>`
      : "";

    const searchBlock = `
      <form id="hero-search-form" class="search-hero-box" role="search" aria-label="Industrial Public Search">
        <label for="hero-search-input" class="sr-only">Search equipment, standards, technical services, or suppliers</label>
        <input id="hero-search-input" class="input" type="search" placeholder="Search 33kV switchgear, CF8M valves, motor rewinding, IS/IEC standards..." />
        <button type="submit" class="btn btn-accent">Search Directory</button>
      </form>
      <div class="quick-chips">
        <span style="font-size:12px;color:var(--color-text-muted);align-self:center;">Examples:</span>
        <button type="button" class="chip-btn" data-quick-search="Switchgear">33kV Switchgear</button>
        <button type="button" class="chip-btn" data-quick-search="CF8M">CF8M Globe Valves</button>
        <button type="button" class="chip-btn" data-quick-search="Rewinding">Motor Rewinding Service</button>
      </div>`;

    const ctasBlock = `
      <div style="display:flex;flex-wrap:wrap;gap:12px;margin-bottom:8px;">
        <a href="#/register?intent=buyer" class="btn btn-primary">Post an Industrial RFQ</a>
        <a href="#/register?intent=vendor" class="btn btn-secondary">Showcase Supply &amp; Service Capabilities</a>
        <a href="#/suppliers" class="btn btn-ghost">Browse Supplier Directory →</a>
      </div>`;

    const heroSection = conceptMode === "A"
      ? `<section class="hero"><div class="container"><span class="eyebrow">Search-First Discovery</span><h1 class="hero-title">Search Industrial Suppliers, Equipment &amp; Technical Services.</h1><p class="hero-sub">Structured engineering capabilities and document-backed verification details across industrial sectors.</p>${searchBlock}${ctasBlock}</div></section>`
      : conceptMode === "B"
      ? `<section class="hero"><div class="container"><span class="eyebrow">Network-First Procurement</span><h1 class="hero-title">Structured Industrial Procurement. Beyond Spreadsheets &amp; Chat Groups.</h1><p class="hero-sub">Discover industrial suppliers, source equipment and technical services, and exchange confidential quotations through one professional network.</p>${ctasBlock}${searchBlock}</div></section>`
      : `<section class="hero-photo"><div class="container">
          <span class="eyebrow">Open Industrial B2B Network</span>
          <h1 class="hero-title">Industrial Procurement. Connected.</h1>
          <p class="hero-sub" style="color:#E2E8F0;">Discover industrial suppliers, source equipment and technical services, and exchange confidential quotations through one professional network.</p>
          ${searchBlock}
          ${ctasBlock}
        </div></section>`;

    const demoSuppliers = state.simMode === "empty" ? [] : D.suppliers.slice(0, 2);
    const demoOfferings = state.simMode === "empty" ? [] : [D.offerings[0], D.offerings[4]];
    const workflowSteps = [
      { step: "01", icon: "rfq", title: "Publish Inquiry", desc: "Specify equipment specs or structured service scope and set vendor eligibility." },
      { step: "02", icon: "radar", title: "Discover Demand", desc: "Qualified suppliers find matching inquiries alongside open directory discovery." },
      { step: "03", icon: "shield", title: "Quote Confidentially", desc: "Vendors submit private itemized offers with separated technical and commercial files." },
      { step: "04", icon: "scale", title: "Evaluate & Select", desc: "Review engineering compliance separately before comparing equivalent commercial offers." }
    ];

    return `
      ${notice}
      ${heroSection}

      <section class="section-tight section-alt">
        <div class="container">
          <div class="grid grid-2">
            <div class="card" style="border-top:3px solid var(--color-brand-primary);display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
              <div>
                <h2 style="margin:0 0 8px;font-size:18px;color:var(--color-brand-primary);">For Industrial Buyers</h2>
                <ul style="margin:0;padding-left:18px;color:var(--color-text-secondary);display:grid;gap:6px;">
                  <li>Search structured supplier capability records and product datasheets.</li>
                  <li>Publish equipment supply or service inquiries with explicit eligibility rules.</li>
                  <li>Receive blind confidential quotations (optionally sealed until deadline).</li>
                </ul>
              </div>
              <div><a href="#/register?intent=buyer" class="btn btn-primary btn-sm">Enter as Buyer →</a></div>
            </div>
            <div class="card" style="border-top:3px solid var(--color-accent-interactive);display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
              <div>
                <h2 style="margin:0 0 8px;font-size:18px;color:var(--color-accent-interactive);">For Manufacturers, OEMs &amp; Service Providers</h2>
                <ul style="margin:0;padding-left:18px;color:var(--color-text-secondary);display:grid;gap:6px;">
                  <li>Showcase engineering products, SKUs, and field maintenance services cleanly.</li>
                  <li>Track certificate validity dates and keep capability freshness transparent.</li>
                  <li>Discover matched procurement inquiries and quote confidentially.</li>
                </ul>
              </div>
              <div><a href="#/register?intent=vendor" class="btn btn-accent btn-sm">Enter as Vendor →</a></div>
            </div>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <h2 style="margin:0 0 6px;font-size:20px;">How Industrial Sourcing Works</h2>
          <p style="margin:0 0 20px;color:var(--color-text-secondary);">Structured four-stage workflow designed around confidentiality and technical clarity.</p>
          <div class="grid grid-4">
            ${workflowSteps.map((w) => `
              <div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                  <div class="icon-tile">${iconSvg(w.icon)}</div>
                  <span class="mono" style="color:var(--color-text-muted);">STEP ${w.step}</span>
                </div>
                <h3 style="margin:0 0 6px;font-size:15px;">${esc(w.title)}</h3>
                <p style="margin:0;color:var(--color-text-secondary);font-size:13px;">${esc(w.desc)}</p>
              </div>`).join("")}
          </div>
          <div class="alert alert-info" style="margin-top:16px;margin-bottom:0;">
            <span><strong>Initial Release Focus &amp; Roadmap:</strong> Initial launch supports <strong>Equipment Supply</strong> and <strong>Structured Maintenance/Testing Services</strong>. Linked turnkey packages and modular project tendering are planned roadmap expansions.</span>
          </div>
        </div>
      </section>

      <section class="section-tight section-alt">
        <div class="container">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:16px;">
            <div>
              <h2 style="margin:0;font-size:20px;">Explore Industrial Categories</h2>
              <p style="margin:4px 0 0;color:var(--color-text-secondary);font-size:13px;">Standardized technical templates undergoing domain validation.</p>
            </div>
            <a href="#/categories" class="btn btn-secondary btn-sm">Explore All Categories →</a>
          </div>
          <div class="grid grid-4">
            ${D.categories.map((c) => `
              <a href="#/categories/${esc(c.slug)}" class="card" style="text-decoration:none;color:inherit;display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
                <div>
                  <div class="icon-tile" style="margin-bottom:10px;">${iconSvg(c.icon)}</div>
                  <h3 style="margin:0 0 6px;font-size:15px;color:var(--color-brand-primary);">${esc(c.name)}</h3>
                  <p style="margin:0;font-size:13px;color:var(--color-text-secondary);">${esc(c.description)}</p>
                </div>
                <span class="badge badge-info" style="align-self:flex-start;">${c.seededTemplateFields.length} Technical Fields</span>
              </a>`).join("")}
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:16px;">
            <div>
              <h2 style="margin:0;font-size:20px;">Sample Public Directory &amp; Catalog Previews</h2>
              <p style="margin:4px 0 0;color:var(--color-text-secondary);font-size:13px;">Synthetic demonstration profiles anchored to <strong>${esc(D.referenceDate)}</strong>. No live company endorsements or user counts are claimed.</p>
            </div>
            ${demoBadge()}
          </div>
          ${demoSuppliers.length === 0
            ? `<div class="card"><p style="margin:0;color:var(--color-text-secondary);">No preview records currently loaded (Simulated Empty State).</p></div>`
            : `<div class="grid grid-2" style="margin-bottom:20px;">${demoSuppliers.map(renderSupplierCard).join("")}</div>
               <div class="grid grid-2">${demoOfferings.map(renderOfferingCard).join("")}</div>`}
        </div>
      </section>

      <section class="section-tight section-alt">
        <div class="container">
          <div class="card" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:16px;">
            <div style="max-width:740px;">
              <h2 style="margin:0 0 6px;font-size:18px;">Evidence-Based Verification — Without Aggregate Trust Scores</h2>
              <p style="margin:0;color:var(--color-text-secondary);font-size:13px;">Business Identity, Tax Status, Supplier Classification, Certificate Expiry Dates, and Information Freshness stay transparent and separated. Signing in never auto-confirms pricing or specification accuracy.</p>
            </div>
            <a href="#/trust" class="btn btn-secondary">Read Verification Methodology →</a>
          </div>
        </div>
      </section>`;
  }

  function renderCategories(selectedSlug) {
    const activeCat = D.categories.find((c) => c.slug === selectedSlug) || D.categories[0];
    return `
      <section class="section-tight"><div class="container">
        <div style="font-size:12px;color:var(--color-text-secondary);margin-bottom:8px;"><a href="#/">Home</a> &gt; Categories ${selectedSlug ? `&gt; ${esc(activeCat.name)}` : ""}</div>
        <h1 style="margin:0 0 8px;font-size:24px;">Explore Industrial Categories</h1>
        <p style="color:var(--color-text-secondary);margin:0 0 18px;">Initial category taxonomy and technical attribute templates undergoing domain validation.</p>
        <div class="grid grid-4" style="margin-bottom:24px;">
          ${D.categories.map((c) => `
            <a href="#/categories/${esc(c.slug)}" class="card" style="text-decoration:none;border-color:${c.slug === activeCat.slug ? "var(--color-accent-interactive)" : "var(--color-border-subtle)"};border-width:${c.slug === activeCat.slug ? "2px" : "1px"};">
              <div class="icon-tile" style="margin-bottom:8px;">${iconSvg(c.icon)}</div>
              <h2 style="margin:0 0 6px;font-size:16px;color:var(--color-brand-primary);">${esc(c.name)}</h2>
              <p style="margin:0 0 8px;font-size:13px;color:var(--color-text-secondary);">${esc(c.subcategories.slice(0, 3).join(" • "))}</p>
              <span class="badge badge-declared">Pending Domain Validation</span>
            </a>`).join("")}
        </div>
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:14px;">
            <div>
              <h2 style="margin:0;font-size:18px;">Specification Fields: ${esc(activeCat.name)}</h2>
              <p style="margin:4px 0 0;color:var(--color-text-secondary);font-size:13px;">Sample engineering attributes flagged for domain review (used consistently across supplier catalogs and buyer inquiries).</p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <a href="#/suppliers?cat=${esc(activeCat.slug)}" class="btn btn-primary btn-sm">Browse Suppliers</a>
              <a href="#/products?cat=${esc(activeCat.slug)}" class="btn btn-secondary btn-sm">Browse Catalog</a>
            </div>
          </div>
          <div class="table-wrap">
            <table>
              <caption class="sr-only">Specification fields for ${esc(activeCat.name)}</caption>
              <thead><tr><th scope="col">Attribute Field</th><th scope="col">Requirement</th><th scope="col">Sample Engineering Example</th></tr></thead>
              <tbody>
                ${activeCat.seededTemplateFields.map((f) => `<tr><td><strong>${esc(f.name)}</strong></td><td>${f.required ? `<span class="badge badge-info">Mandatory</span>` : `<span class="badge badge-declared">Optional</span>`}</td><td class="mono">${esc(f.example)}</td></tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div></section>`;
  }

  function renderSuppliers(queryParams) {
    if (queryParams.get("cat")) state.supplierFilters.category = queryParams.get("cat");
    const f = state.supplierFilters;
    let items = state.simMode === "empty" ? [] : D.suppliers.filter((s) => {
      if (f.q && !(s.name + s.overview + s.city + s.classification).toLowerCase().includes(f.q.toLowerCase())) return false;
      if (f.category && !s.categories.includes(f.category)) return false;
      if (f.state && s.state !== f.state) return false;
      if (f.classification && !s.classification.toLowerCase().includes(f.classification.toLowerCase())) return false;
      if (f.verifiedOnly && !s.hasValidCert) return false;
      if (f.freshnessMax && s.freshnessDays > Number(f.freshnessMax)) return false;
      return true;
    });
    if (f.sort === "name") items.sort((a, b) => a.name.localeCompare(b.name));
    else items.sort((a, b) => a.freshnessDays - b.freshnessDays);

    const totalPages = Math.max(1, Math.ceil(items.length / state.pageSize));
    if (f.page > totalPages) f.page = 1;
    const paged = items.slice((f.page - 1) * state.pageSize, f.page * state.pageSize);

    return `
      <section class="section-tight"><div class="container">
        <div style="font-size:12px;color:var(--color-text-secondary);margin-bottom:8px;"><a href="#/">Home</a> &gt; Supplier Directory</div>
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:16px;">
          <div>
            <h1 style="margin:0;font-size:24px;">Industrial Supplier Directory</h1>
            <p style="margin:4px 0 0;color:var(--color-text-secondary);font-size:13px;">Simulated public directory records anchored to ${esc(D.referenceDate)}; private buying accounts and confidential RFQs are omitted.</p>
          </div>
          ${demoBadge()}
        </div>

        <div class="layout-with-sidebar">
          <aside class="card filter-panel" id="dir-filter-panel" aria-label="Supplier Filters">
            <h2 style="margin:0 0 12px;font-size:15px;">Filter Directory</h2>
            <div style="display:grid;gap:12px;">
              <div><label class="label" for="sup-q">Keyword / City</label><input id="sup-q" class="input" type="search" value="${esc(f.q)}" placeholder="e.g., Switchgear, Pune" /></div>
              <div><label class="label" for="sup-cat">Industrial Category</label>
                <select id="sup-cat"><option value="">All Categories</option>${D.categories.map((c) => `<option value="${esc(c.slug)}" ${f.category === c.slug ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select>
              </div>
              <div><label class="label" for="sup-state">State / Region</label>
                <select id="sup-state"><option value="">All States</option>${["Maharashtra", "Gujarat", "Tamil Nadu"].map((st) => `<option value="${st}" ${f.state === st ? "selected" : ""}>${st}</option>`).join("")}</select>
              </div>
              <div><label class="label" for="sup-class">Classification</label>
                <select id="sup-class"><option value="">All Classifications</option><option value="OEM" ${f.classification === "OEM" ? "selected" : ""}>OEM / Manufacturer</option><option value="Service" ${f.classification === "Service" ? "selected" : ""}>Contractor / Service Provider</option></select>
              </div>
              <div><label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;"><input id="sup-cert" type="checkbox" ${f.verifiedOnly ? "checked" : ""} /> Valid Cert Uploaded (Demo)</label></div>
              <div><label class="label" for="sup-fresh">Freshness Confirmed</label>
                <select id="sup-fresh"><option value="">Any Confirmed Date</option><option value="15" ${f.freshnessMax === "15" ? "selected" : ""}>Within 15 Days</option><option value="30" ${f.freshnessMax === "30" ? "selected" : ""}>Within 30 Days</option></select>
              </div>
              <button type="button" id="sup-clear" class="btn btn-secondary btn-sm">Clear All Filters</button>
            </div>
          </aside>

          <div>
            <div class="card" style="padding:12px 16px;margin-bottom:16px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <button type="button" id="toggle-sup-filters" class="btn btn-secondary btn-sm mobile-filter-btn">Toggle Filters</button>
                <span style="font-size:13px;color:var(--color-text-secondary);">Showing <strong>${paged.length}</strong> of <strong>${items.length}</strong> sample suppliers</span>
              </div>
              <div style="display:flex;align-items:center;gap:8px;">
                <label for="sup-sort" style="font-size:13px;">Sort:</label>
                <select id="sup-sort" style="width:auto;min-height:34px;padding:4px 8px;">
                  <option value="freshness" ${f.sort === "freshness" ? "selected" : ""}>Recently Confirmed</option>
                  <option value="name" ${f.sort === "name" ? "selected" : ""}>Name (A–Z)</option>
                </select>
              </div>
            </div>

            ${paged.length === 0
              ? `<div class="card"><h3 style="margin-top:0;">No Matching Public Suppliers</h3><p style="color:var(--color-text-secondary);">Adjust or reset your active filters to view available sample suppliers.</p><button type="button" id="sup-empty-reset" class="btn btn-primary btn-sm">Clear All Filters</button></div>`
              : `<div class="grid grid-2">${paged.map(renderSupplierCard).join("")}</div>`}

            <div style="margin-top:20px;display:flex;justify-content:space-between;align-items:center;">
              <span style="font-size:12px;color:var(--color-text-secondary);">Page ${f.page} of ${totalPages}</span>
              <div style="display:flex;gap:8px;">
                <button type="button" class="btn btn-secondary btn-sm" data-sup-page="${f.page - 1}" ${f.page <= 1 ? "disabled" : ""}>← Previous</button>
                <button type="button" class="btn btn-secondary btn-sm" data-sup-page="${f.page + 1}" ${f.page >= totalPages ? "disabled" : ""}>Next →</button>
              </div>
            </div>
          </div>
        </div>
      </div></section>`;
  }

  function renderSupplierProfile(slug) {
    const s = D.suppliers.find((x) => x.slug === slug) || D.suppliers[0];
    const items = D.offerings.filter((o) => o.supplierSlug === s.slug);

    const tabContent = state.profileTab === "catalog"
      ? `<div class="grid grid-2">${items.map(renderOfferingCard).join("")}</div>`
      : state.profileTab === "trust"
      ? `<div class="card"><h2 style="margin-top:0;font-size:18px;">Verification Dimensions &amp; Information Freshness</h2>
           <p style="font-size:13px;color:var(--color-text-secondary);">Each trust dimension is maintained independently. Account login never refreshes business, spec, availability, or price accuracy.</p>
           <div class="table-wrap"><table><thead><tr><th scope="col">Signal / Dimension</th><th scope="col">Demo Record Status</th></tr></thead><tbody>
             ${s.dimensions.map((d) => `<tr><td><strong>${esc(d.label)}</strong></td><td><span class="badge badge-${d.type === "verified" ? "verified" : d.type === "pending" ? "info" : "declared"}">${esc(d.status)}</span></td></tr>`).join("")}
             <tr><td>Profile &amp; Contact Confirmed</td><td class="mono">${esc(s.profileConfirmedAt)} (${s.freshnessDays}d ago)</td></tr>
             <tr><td>Catalog Specs Confirmed</td><td class="mono">${esc(s.catalogConfirmedAt)}</td></tr>
           </tbody></table></div>
         </div>`
      : `<div class="grid grid-2">
           <div class="card" style="border-left:3px solid var(--color-verified-fg);">
             <h2 style="margin-top:0;font-size:16px;color:var(--color-verified-fg);">✓ Evidence-Backed Capabilities (Demo)</h2>
             <ul style="padding-left:18px;margin:0;color:var(--color-text-secondary);display:grid;gap:6px;">${s.verifiedCapabilities.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
           </div>
           <div class="card" style="border-left:3px solid var(--color-border-control);">
             <h2 style="margin-top:0;font-size:16px;color:var(--color-text-primary);">ℹ Supplier-Declared Capabilities (Unreviewed)</h2>
             <ul style="padding-left:18px;margin:0;color:var(--color-text-secondary);display:grid;gap:6px;">${s.declaredCapabilities.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
           </div>
         </div>
         <h2 style="margin:24px 0 12px;font-size:18px;">Public Catalog Highlights</h2>
         <div class="grid grid-2">${items.map(renderOfferingCard).join("")}</div>`;

    return `
      <section class="section-tight"><div class="container">
        <div style="font-size:12px;color:var(--color-text-secondary);margin-bottom:10px;"><a href="#/">Home</a> &gt; <a href="#/suppliers">Suppliers</a> &gt; ${esc(s.name)}</div>
        <div class="alert alert-demo">${demoBadge()} <span>Synthetic supplier profile anchored to <strong>${esc(D.referenceDate)}</strong>. Private business documents, staff lists, and quotation records are never published.</span></div>

        <div class="profile-banner">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:16px;">
            <div style="display:flex;gap:16px;align-items:center;min-width:0;">
              <div style="width:56px;height:56px;flex-shrink:0;border-radius:8px;background:var(--color-brand-primary);color:#FFF;display:flex;align-items:center;justify-content:center;font-family:var(--font-mono);font-size:20px;font-weight:700;">${esc(s.initials)}</div>
              <div style="min-width:0;">
                <h1 style="margin:0 0 4px;font-size:22px;">${esc(s.name)}</h1>
                <div style="color:var(--color-text-secondary);font-size:13px;">${esc(s.city)}, ${esc(s.state)} • ${esc(s.classification)}</div>
                <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
                  <span class="badge badge-verified">✓ Identity Checked (Demo)</span>
                  <span class="badge ${s.hasValidCert ? "badge-success" : "badge-declared"}">${esc(s.certSummary)}</span>
                </div>
              </div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <a href="#/register?intent=buyer" class="btn btn-primary btn-sm">Request Quote (Sign In)</a>
              <a href="#/register?intent=buyer" class="btn btn-secondary btn-sm">Save Supplier</a>
            </div>
          </div>
          <div class="meta-strip">
            <span><strong>Tax Status:</strong> ${esc(s.gstStatus)}</span>
            <span><strong>Profile Confirmed:</strong> ${esc(s.profileConfirmedAt)} (${s.freshnessDays}d ago)</span>
            <span><strong>Catalog Confirmed:</strong> ${esc(s.catalogConfirmedAt)}</span>
          </div>
        </div>

        <div class="tabs" role="tablist" aria-label="Company Profile Sections">
          <button type="button" role="tab" aria-selected="${state.profileTab === "overview"}" class="tab-btn ${state.profileTab === "overview" ? "active" : ""}" data-ptab="overview">Overview &amp; Capabilities</button>
          <button type="button" role="tab" aria-selected="${state.profileTab === "catalog"}" class="tab-btn ${state.profileTab === "catalog" ? "active" : ""}" data-ptab="catalog">Products &amp; Services (${items.length})</button>
          <button type="button" role="tab" aria-selected="${state.profileTab === "trust"}" class="tab-btn ${state.profileTab === "trust" ? "active" : ""}" data-ptab="trust">Verification &amp; Freshness</button>
        </div>

        <div class="layout-with-sidebar" style="grid-template-columns:1fr;">
          ${tabContent}
        </div>
      </div></section>`;
  }

  function renderCatalog(queryParams) {
    if (queryParams.get("cat")) state.catalogFilters.category = queryParams.get("cat");
    const f = state.catalogFilters;
    let items = state.simMode === "empty" ? [] : D.offerings.filter((o) => {
      if (f.q && !(o.title + o.code + o.supplierName + (o.scopeSummary || "")).toLowerCase().includes(f.q.toLowerCase())) return false;
      if (f.category && o.category !== f.category) return false;
      if (f.offeringType !== "ALL" && o.offeringType !== f.offeringType) return false;
      if (f.avail && o.availability !== f.avail) return false;
      return true;
    });
    if (f.sort === "title") items.sort((a, b) => a.title.localeCompare(b.title));
    else items.sort((a, b) => a.freshnessDays - b.freshnessDays);

    const totalPages = Math.max(1, Math.ceil(items.length / state.pageSize));
    if (f.page > totalPages) f.page = 1;
    const paged = items.slice((f.page - 1) * state.pageSize, f.page * state.pageSize);

    return `
      <section class="section-tight"><div class="container">
        <div style="font-size:12px;color:var(--color-text-secondary);margin-bottom:8px;"><a href="#/">Home</a> &gt; Products &amp; Services</div>
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:16px;">
          <div>
            <h1 style="margin:0;font-size:24px;">Product &amp; Service Discovery</h1>
            <p style="margin:4px 0 0;color:var(--color-text-secondary);font-size:13px;">Browse industrial equipment SKUs and technical services cleanly—direct quotation via RFQ only (no checkout or cart).</p>
          </div>
          ${demoBadge()}
        </div>

        <div class="layout-with-sidebar">
          <aside class="card filter-panel" id="cat-filter-panel" aria-label="Catalog Filters">
            <h2 style="margin:0 0 12px;font-size:15px;">Filter Catalog</h2>
            <div style="display:grid;gap:12px;">
              <div><label class="label" for="cat-q">Keyword / Code</label><input id="cat-q" class="input" type="search" value="${esc(f.q)}" placeholder="e.g., 33kV, Rewinding" /></div>
              <div><label class="label" for="cat-type">Offering Type</label>
                <select id="cat-type">
                  <option value="ALL" ${f.offeringType === "ALL" ? "selected" : ""}>Products &amp; Services</option>
                  <option value="SUPPLY" ${f.offeringType === "SUPPLY" ? "selected" : ""}>Equipment Supply</option>
                  <option value="SERVICE_BASIC" ${f.offeringType === "SERVICE_BASIC" ? "selected" : ""}>Technical Services</option>
                </select>
              </div>
              <div><label class="label" for="cat-cat">Industrial Category</label>
                <select id="cat-cat"><option value="">All Categories</option>${D.categories.map((c) => `<option value="${esc(c.slug)}" ${f.category === c.slug ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select>
              </div>
              <div><label class="label" for="cat-avail">Product Availability</label>
                <select id="cat-avail"><option value="">Any Availability</option><option value="In Stock" ${f.avail === "In Stock" ? "selected" : ""}>In Stock</option><option value="Made-to-Order" ${f.avail === "Made-to-Order" ? "selected" : ""}>Made-to-Order</option></select>
              </div>
              <button type="button" id="cat-clear" class="btn btn-secondary btn-sm">Clear Filters</button>
            </div>
          </aside>

          <div>
            <div class="card" style="padding:12px 16px;margin-bottom:16px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <button type="button" id="toggle-cat-filters" class="btn btn-secondary btn-sm mobile-filter-btn">Toggle Filters</button>
                <span style="font-size:13px;color:var(--color-text-secondary);">Showing <strong>${paged.length}</strong> of <strong>${items.length}</strong> sample catalog listings</span>
              </div>
              <div style="display:flex;align-items:center;gap:8px;">
                <label for="cat-sort" style="font-size:13px;">Sort:</label>
                <select id="cat-sort" style="width:auto;min-height:34px;padding:4px 8px;">
                  <option value="freshness" ${f.sort === "freshness" ? "selected" : ""}>Recently Confirmed</option>
                  <option value="title" ${f.sort === "title" ? "selected" : ""}>Title (A–Z)</option>
                </select>
              </div>
            </div>
            ${paged.length === 0
              ? `<div class="card"><h3 style="margin-top:0;">No Matching Catalog Listings</h3><p style="color:var(--color-text-secondary);">Adjust or reset your filters to view sample industrial products and services.</p><button type="button" id="cat-empty-reset" class="btn btn-primary btn-sm">Reset Catalog Filters</button></div>`
              : `<div class="grid grid-2">${paged.map(renderOfferingCard).join("")}</div>`}
            <div style="margin-top:20px;display:flex;justify-content:space-between;align-items:center;">
              <span style="font-size:12px;color:var(--color-text-secondary);">Page ${f.page} of ${totalPages}</span>
              <div style="display:flex;gap:8px;">
                <button type="button" class="btn btn-secondary btn-sm" data-cat-page="${f.page - 1}" ${f.page <= 1 ? "disabled" : ""}>← Previous</button>
                <button type="button" class="btn btn-secondary btn-sm" data-cat-page="${f.page + 1}" ${f.page >= totalPages ? "disabled" : ""}>Next →</button>
              </div>
            </div>
          </div>
        </div>
      </div></section>`;
  }

  function renderOfferingDetail(slug) {
    const normalizedSlug = slug === "ss316-globe-valve-dn100" ? "cf8m-globe-valve-dn100" : slug;
    const o = D.offerings.find((x) => x.slug === normalizedSlug) || D.offerings[0];
    const isService = o.offeringType === "SERVICE_BASIC";
    return `
      <section class="section-tight"><div class="container">
        <div style="font-size:12px;color:var(--color-text-secondary);margin-bottom:10px;"><a href="#/">Home</a> &gt; <a href="#/products">Products &amp; Services</a> &gt; ${esc(o.title)}</div>
        <div class="alert alert-demo">${demoBadge()} <span>Sample engineering specification flagged for domain validation (Reference Date: <strong>${esc(D.referenceDate)}</strong>). Private RFQ quotation prices never publish here.</span></div>
        <div class="grid grid-2" style="align-items:start;">
          <div class="card">
            <div class="spec-blueprint-box">
              ${technicalSchematicSvg(isService)}
              <strong style="color:var(--color-brand-primary);margin-bottom:4px;">${isService ? "Structured Service Scope Schematic" : "Technical Spec Sheet Placeholder — No Product Photo"}</strong>
              <span style="font-size:12px;">${isService ? "Service scope, coverage, & qualification details displayed cleanly" : "Verified equipment specs and standards take priority over decorative photos"}</span>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;background:var(--color-bg-page);border:1px solid var(--color-border-subtle);border-radius:var(--radius-md);gap:8px;flex-wrap:wrap;">
              <span style="font-size:13px;"><strong>Public Technical Sheet / Scope Brief</strong></span>
              <span class="badge badge-info">Sample Datasheet Placeholder</span>
            </div>
          </div>

          <div class="card">
            <span class="badge ${isService ? "badge-info" : "badge-declared"}" style="margin-bottom:8px;">${isService ? "Technical Service Capability" : "Industrial Equipment SKU"}</span>
            <h1 style="margin:0 0 6px;font-size:22px;">${esc(o.title)}</h1>
            <div class="mono" style="color:var(--color-text-secondary);margin-bottom:12px;">Reference Code: ${esc(o.code)}</div>
            <div style="margin-bottom:14px;font-size:13px;">Offered by: <a href="#/suppliers/${esc(o.supplierSlug)}"><strong>${esc(o.supplierName)}</strong></a> <span class="badge badge-verified">✓ Identity Checked (Demo)</span></div>
            ${isService
              ? `<p style="color:var(--color-text-secondary);margin:0 0 12px;">${esc(o.scopeSummary)}</p>`
              : `<div style="margin-bottom:12px;font-size:13px;">
                   <strong>Availability:</strong> ${esc(o.availability)} (${esc(o.leadTime)}) &nbsp;|&nbsp; <strong>UOM:</strong> ${esc(o.uom)}
                 </div>
                 <div style="padding:12px;background:var(--color-bg-page);border:1px solid var(--color-border-subtle);border-radius:var(--radius-md);margin-bottom:14px;">
                   <div style="font-size:12px;color:var(--color-text-secondary);">Optional Non-Binding Indicative Catalog Guide:</div>
                   <div class="tabular-nums" style="font-size:18px;font-weight:700;color:var(--color-brand-primary);">${esc(o.indicativePrice || "Price Upon Request via RFQ")}</div>
                   <div style="font-size:11px;color:var(--color-text-muted);">${esc(o.indicativeNote)}</div>
                 </div>`}
            <div class="table-wrap" style="margin-bottom:16px;">
              <table><thead><tr><th scope="col">Parameter / Attribute</th><th scope="col">Sample Specification</th></tr></thead>
              <tbody>${o.specs.map((sp) => `<tr><td><strong>${esc(sp.label)}</strong></td><td class="mono">${esc(sp.value)}</td></tr>`).join("")}</tbody></table>
            </div>
            <div style="font-size:12px;color:var(--color-text-secondary);margin-bottom:16px;">Specifications Confirmed: <strong>${esc(o.confirmedAt)}</strong> (${o.freshnessDays}d ago)</div>
            <a href="#/register?intent=buyer" class="btn btn-primary" style="width:100%;">${isService ? "Request Service Quotation (Sign In Required)" : "Request Quotation for Similar Spec (Sign In Required)"}</a>
          </div>
        </div>
      </div></section>`;
  }

  function renderUnifiedSearch(queryParams) {
    const q = (queryParams.get("q") || "").trim();
    const lc = q.toLowerCase();
    const matchedSup = state.simMode === "empty" ? [] : D.suppliers.filter((s) => !lc || (s.name + s.overview + s.city + s.classification).toLowerCase().includes(lc));
    const matchedOff = state.simMode === "empty" ? [] : D.offerings.filter((o) => !lc || (o.title + o.code + o.supplierName + (o.scopeSummary || "") + o.specs.map((x) => x.value).join(" ")).toLowerCase().includes(lc));
    const matchedCat = state.simMode === "empty" ? [] : D.categories.filter((c) => !lc || (c.name + c.description + c.subcategories.join(" ")).toLowerCase().includes(lc));

    return `
      <section class="section-tight"><div class="container">
        <div style="font-size:12px;color:var(--color-text-secondary);margin-bottom:8px;"><a href="#/">Home</a> &gt; Search Results</div>
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:12px;">
          <h1 style="margin:0;font-size:24px;">Unified Public Search</h1>
          ${demoBadge()}
        </div>
        <form id="page-search-form" class="search-hero-box" role="search" style="max-width:100%;">
          <label for="page-search-input" class="sr-only">Search public directory</label>
          <input id="page-search-input" class="input" type="search" value="${esc(q)}" placeholder="Search switchgear, CF8M valves, rewinding services, cities..." />
          <button type="submit" class="btn btn-accent">Search</button>
        </form>
        <div class="alert alert-info">Public search displays published sample supplier records and catalog offerings only. Confidential RFQs and quotation pricing never appear publicly.</div>

        <div class="tabs" role="tablist">
          <button type="button" class="tab-btn ${state.searchTab === "all" ? "active" : ""}" data-stab="all">All (${matchedSup.length + matchedOff.length + matchedCat.length})</button>
          <button type="button" class="tab-btn ${state.searchTab === "suppliers" ? "active" : ""}" data-stab="suppliers">Suppliers (${matchedSup.length})</button>
          <button type="button" class="tab-btn ${state.searchTab === "offerings" ? "active" : ""}" data-stab="offerings">Products &amp; Services (${matchedOff.length})</button>
          <button type="button" class="tab-btn ${state.searchTab === "categories" ? "active" : ""}" data-stab="categories">Categories (${matchedCat.length})</button>
        </div>

        ${(matchedSup.length + matchedOff.length + matchedCat.length) === 0
          ? `<div class="card"><h2 style="margin-top:0;font-size:18px;">No Public Records Matched "${esc(q)}"</h2><p style="color:var(--color-text-secondary);">Try broader terms like <em>Switchgear</em>, <em>CF8M</em>, or <em>Rewinding</em>, or browse categories.</p><a href="#/categories" class="btn btn-primary btn-sm">Explore Categories</a></div>`
          : `
            ${(state.searchTab === "all" || state.searchTab === "categories") && matchedCat.length ? `<h2 style="font-size:18px;margin:16px 0 10px;">Matching Categories</h2><div class="grid grid-4" style="margin-bottom:20px;">${matchedCat.map((c) => `<a href="#/categories/${esc(c.slug)}" class="card" style="text-decoration:none;"><strong style="color:var(--color-brand-primary);">${esc(c.name)}</strong><div style="font-size:12px;color:var(--color-text-secondary);margin-top:4px;">${esc(c.subcategories.slice(0, 2).join(", "))}</div></a>`).join("")}</div>` : ""}
            ${(state.searchTab === "all" || state.searchTab === "suppliers") && matchedSup.length ? `<h2 style="font-size:18px;margin:16px 0 10px;">Public Suppliers</h2><div class="grid grid-2" style="margin-bottom:20px;">${matchedSup.map(renderSupplierCard).join("")}</div>` : ""}
            ${(state.searchTab === "all" || state.searchTab === "offerings") && matchedOff.length ? `<h2 style="font-size:18px;margin:16px 0 10px;">Public Products &amp; Services</h2><div class="grid grid-2">${matchedOff.map(renderOfferingCard).join("")}</div>` : ""}
          `}
      </div></section>`;
  }

  function renderStaticPage(type) {
    if (type === "trust") {
      return `
        <section class="section-tight"><div class="container">
          <div style="font-size:12px;color:var(--color-text-secondary);margin-bottom:8px;"><a href="#/">Home</a> &gt; Verification &amp; Trust</div>
          <h1 style="margin:0 0 8px;font-size:24px;">Evidence-Based Verification &amp; Information Freshness</h1>
          <p style="color:var(--color-text-secondary);max-width:780px;margin:0 0 20px;">Buyers inspect individual documentary records, certificate expiry dates, and confirmation timestamps directly—without hiding behind a synthetic composite trust score.</p>
          <div class="grid grid-2" style="margin-bottom:20px;">
            <div class="card"><h2 style="margin-top:0;font-size:16px;">8 Independent Verification Dimensions</h2><ol style="margin:0;padding-left:18px;color:var(--color-text-secondary);display:grid;gap:6px;">
              <li><strong>Business Identity</strong> (intake documentary review)</li><li><strong>Tax / GST Registration Status</strong> (supports GST-registered and eligible unregistered/exempt paths)</li><li><strong>Supplier Classification</strong> (OEM, Authorized Distributor, or Contractor)</li><li><strong>Date-Bound Certificates</strong> (ISO, IBR, CPRI, BIS with explicit expiry tracking)</li><li><strong>OEM Authorization Letters</strong></li><li><strong>Declared vs. Verified Capabilities</strong></li><li><strong>Information Freshness Signals</strong> (login never fakes updated prices or specs)</li><li><strong>Historical Performance</strong> (future post-launch expansion)</li>
            </ol></div>
            <div class="card" style="border-left:4px solid var(--color-warning-accent);"><h2 style="margin-top:0;font-size:16px;">Verification Boundaries &amp; Limitations</h2><p style="color:var(--color-text-secondary);margin:0 0 12px;">Verification checks submitted documents and validity dates at review time. It does not guarantee manufacturing quality, financial solvency, or delivery—Buyers still conduct technical and commercial evaluation.</p>
            <div class="alert alert-demo" style="margin-bottom:0;">Pre-pilot examples always carry <strong>Sample Demo — Not Live Verification</strong> indicators.</div></div>
          </div>
        </div></section>`;
    }
    if (type === "how") {
      return `
        <section class="section-tight"><div class="container">
          <div style="font-size:12px;color:var(--color-text-secondary);margin-bottom:8px;"><a href="#/">Home</a> &gt; How It Works</div>
          <h1 style="margin:0 0 8px;font-size:24px;">How the Procurement Network Works</h1>
          <div class="grid grid-2" style="margin:16px 0 24px;">
            <div class="card"><h2 style="margin-top:0;font-size:17px;">Initial Platform Scope (Supply &amp; Basic Services)</h2><ol style="padding-left:18px;color:var(--color-text-secondary);display:grid;gap:8px;margin:0;">
              <li>Organizations register and undergo baseline documentary review.</li>
              <li>Buyers publish structured equipment supply or service inquiries with explicit Visibility and Eligibility rules.</li>
              <li>Eligible Vendors review opportunities and submit blind (optionally sealed) quotations.</li>
              <li>Technical teams review compliance without viewing pricing; Commercial teams compare equivalent offers cleanly.</li>
            </ol></div>
            <div class="card"><h2 style="margin-top:0;font-size:17px;">Planned Future Roadmap Expansion</h2><p style="color:var(--color-text-secondary);margin:0 0 10px;">Designed to support growing sourcing complexity within one platform:</p><ul style="padding-left:18px;color:var(--color-text-secondary);margin:0;display:grid;gap:6px;">
              <li><strong>Planned:</strong> Extended service compliance &amp; itemized BOQ matrices</li>
              <li><strong>Planned:</strong> Linked equipment supply + installation/commissioning packages</li>
              <li><strong>Planned:</strong> Modular EPS &amp; EPC project tender workspaces (subject to domain validation)</li>
            </ul></div>
          </div>
        </div></section>`;
    }
    if (type === "about") {
      return `
        <section class="section-tight"><div class="container">
          <div style="font-size:12px;color:var(--color-text-secondary);margin-bottom:8px;"><a href="#/">Home</a> &gt; About</div>
          <h1 style="margin:0 0 8px;font-size:24px;">About IndusBridge (Provisional Working Title)</h1>
          <div class="card" style="max-width:860px;">
            <p style="margin-top:0;color:var(--color-text-secondary);">Inspired by firsthand observations of industrial sourcing fragmentation (scattered WhatsApp groups, manual Excel tracking, outdated marketplace listings), this platform connects structured buyer demand with verifiable industrial supply across business networking, structured procurement, and future supply chain workflows.</p>
            <div class="alert alert-info" style="margin-bottom:0;">No company endorsements, corporate registrations, customer logos, or unvalidated market statistics are claimed in this pre-pilot prototype.</div>
          </div>
        </div></section>`;
    }
    if (type === "contact") {
      return `
        <section class="section-tight"><div class="container" style="max-width:680px;">
          <div style="font-size:12px;color:var(--color-text-secondary);margin-bottom:8px;"><a href="#/">Home</a> &gt; Contact &amp; Support</div>
          <h1 style="margin:0 0 8px;font-size:24px;">Contact Support &amp; Feedback</h1>
          <div class="card">
            <form id="contact-form" novalidate style="display:grid;gap:14px;">
              <div><label class="label" for="c-name">Full Name *</label><input id="c-name" class="input" required placeholder="Your name" /></div>
              <div><label class="label" for="c-email">Work Email *</label><input id="c-email" class="input" type="email" required placeholder="name@company.com" /></div>
              <div><label class="label" for="c-topic">Topic</label><select id="c-topic"><option>General Platform Inquiry</option><option>Report Inaccurate Public Listing</option><option>Pilot Feedback</option></select></div>
              <div><label class="label" for="c-msg">Message *</label><textarea id="c-msg" rows="4" required placeholder="How can we help?"></textarea></div>
              <div id="contact-feedback"></div>
              <button type="submit" class="btn btn-primary">Send Simulated Inquiry</button>
            </form>
          </div>
        </div></section>`;
    }
    const intent = type === "register" ? "Organization Onboarding & Verification (Coming Next)" : "Member Sign-In & Workspace Entry (Coming Next)";
    return `
      <section class="section"><div class="container" style="max-width:600px;">
        <div class="card">
          <span class="badge badge-info" style="margin-bottom:10px;">Authentication Boundary Placeholder</span>
          <h1 style="margin:0 0 8px;font-size:22px;">${esc(intent)}</h1>
          <p style="color:var(--color-text-secondary);">Buyer RFQ creation, supplier saving, and confidential bidding require authenticated organization accounts. Full simulated authentication and organization onboarding journeys will be connected next after Phase 3.3 sign-off.</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <a href="#/" class="btn btn-primary btn-sm">Return to Homepage</a>
            <a href="#/suppliers" class="btn btn-secondary btn-sm">Browse Sample Suppliers</a>
          </div>
        </div>
      </div></section>`;
  }

  function render() {
    const rawHash = window.location.hash || "#/";
    const [pathPart, queryStr] = rawHash.slice(1).split("?");
    const path = pathPart || "/";
    const qs = new URLSearchParams(queryStr || "");
    const routeChanged = state.lastPath !== path;
    state.lastPath = path;

    const prevFocus = document.activeElement;
    const focusId = prevFocus && prevFocus.id ? prevFocus.id : null;
    const selStart = prevFocus && typeof prevFocus.selectionStart === "number" ? prevFocus.selectionStart : null;
    const selEnd = prevFocus && typeof prevFocus.selectionEnd === "number" ? prevFocus.selectionEnd : null;

    document.querySelectorAll(".nav-link").forEach((el) => {
      const target = el.getAttribute("data-nav");
      el.classList.toggle("active", path === target || path.startsWith(target + "/"));
    });

    updateReviewBar(path);

    const fallback = stateFallbackHtml(path);
    if (fallback) { mainEl.innerHTML = fallback; attachHandlers(); return; }

    const buyerHtml = window.BUYER_WS ? window.BUYER_WS.route(path) : null;
    const vendorHtml = buyerHtml !== null ? null : (window.VENDOR_WS ? window.VENDOR_WS.route(path, qs) : null);
    const govHtml = (buyerHtml !== null || vendorHtml !== null) ? null : (window.GOV_ADMIN ? window.GOV_ADMIN.route(path) : null);
    const authHtml = (buyerHtml !== null || vendorHtml !== null || govHtml !== null) ? null : (window.AUTH_FLOWS ? window.AUTH_FLOWS.route(path, qs, render) : null);
    if ((buyerHtml !== null || vendorHtml !== null || govHtml !== null) && window.AUTH_FLOWS) window.AUTH_FLOWS.renderHeaderAuthControls();

    if (buyerHtml !== null) mainEl.innerHTML = buyerHtml;
    else if (vendorHtml !== null) mainEl.innerHTML = vendorHtml;
    else if (govHtml !== null) mainEl.innerHTML = govHtml;
    else if (authHtml !== null) mainEl.innerHTML = authHtml;
    else if (path === "/") mainEl.innerHTML = renderHomepage("C");
    else if (path === "/review-concept-a") mainEl.innerHTML = renderHomepage("A");
    else if (path === "/review-concept-b") mainEl.innerHTML = renderHomepage("B");
    else if (path === "/categories") mainEl.innerHTML = renderCategories(null);
    else if (path.startsWith("/categories/")) mainEl.innerHTML = renderCategories(path.replace("/categories/", ""));
    else if (path === "/suppliers") mainEl.innerHTML = renderSuppliers(qs);
    else if (path.startsWith("/suppliers/")) mainEl.innerHTML = renderSupplierProfile(path.replace("/suppliers/", ""));
    else if (path === "/products") mainEl.innerHTML = renderCatalog(qs);
    else if (path.startsWith("/products/")) mainEl.innerHTML = renderOfferingDetail(path.replace("/products/", ""));
    else if (path === "/search") mainEl.innerHTML = renderUnifiedSearch(qs);
    else if (path === "/trust") mainEl.innerHTML = renderStaticPage("trust");
    else if (path === "/how-it-works") mainEl.innerHTML = renderStaticPage("how");
    else if (path === "/about") mainEl.innerHTML = renderStaticPage("about");
    else if (path === "/contact") mainEl.innerHTML = renderStaticPage("contact");
    else mainEl.innerHTML = `<section class="section"><div class="container"><div class="card"><h1>404 Page Not Found</h1><p>This prototype serves public discovery and Phase 3.4 onboarding routes only.</p><a href="#/" class="btn btn-primary btn-sm">Go Home</a></div></div></section>`;

    attachHandlers();
    if (window.AUTH_FLOWS) window.AUTH_FLOWS.bindHandlers(render);
    if (window.BUYER_WS) window.BUYER_WS.bindHandlers(render);
    if (window.VENDOR_WS) window.VENDOR_WS.bindHandlers(render);
    if (window.PROC_FLOWS) window.PROC_FLOWS.bindHandlers(render);
    if (window.GOV_ADMIN) window.GOV_ADMIN.bindHandlers(render);
    if (focusId === "sup-q" || focusId === "cat-q") {
      const targetEl = document.getElementById(focusId);
      if (targetEl) {
        targetEl.focus();
        if (selStart !== null && selEnd !== null && typeof targetEl.setSelectionRange === "function") {
          targetEl.setSelectionRange(selStart, selEnd);
        }
      }
    } else if (routeChanged) {
      window.scrollTo(0, 0);
    }
  }

  function attachHandlers() {
    const heroForm = document.getElementById("hero-search-form");
    if (heroForm) heroForm.onsubmit = (e) => { e.preventDefault(); const v = document.getElementById("hero-search-input").value.trim(); window.location.hash = `#/search?q=${encodeURIComponent(v)}`; };
    document.querySelectorAll("[data-quick-search]").forEach((btn) => { btn.onclick = () => { window.location.hash = `#/search?q=${encodeURIComponent(btn.getAttribute("data-quick-search"))}`; }; });
    const pageSearch = document.getElementById("page-search-form");
    if (pageSearch) pageSearch.onsubmit = (e) => { e.preventDefault(); const v = document.getElementById("page-search-input").value.trim(); window.location.hash = `#/search?q=${encodeURIComponent(v)}`; };

    const bindSup = (id, key, isCheck = false) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.onchange = el.oninput = () => { state.supplierFilters[key] = isCheck ? el.checked : el.value; state.supplierFilters.page = 1; render(); };
    };
    bindSup("sup-q", "q"); bindSup("sup-cat", "category"); bindSup("sup-state", "state"); bindSup("sup-class", "classification"); bindSup("sup-cert", "verifiedOnly", true); bindSup("sup-fresh", "freshnessMax"); bindSup("sup-sort", "sort");
    ["sup-clear", "sup-empty-reset"].forEach((id) => { const b = document.getElementById(id); if (b) b.onclick = () => { state.supplierFilters = { q: "", category: "", state: "", classification: "", verifiedOnly: false, freshnessMax: "", sort: "freshness", page: 1 }; window.location.hash = "#/suppliers"; render(); }; });
    document.querySelectorAll("[data-sup-page]").forEach((b) => { b.onclick = () => { state.supplierFilters.page = Number(b.getAttribute("data-sup-page")); render(); }; });
    const togSup = document.getElementById("toggle-sup-filters");
    if (togSup) togSup.onclick = () => { document.getElementById("dir-filter-panel").classList.toggle("open"); };

    const bindCat = (id, key) => { const el = document.getElementById(id); if (!el) return; el.onchange = el.oninput = () => { state.catalogFilters[key] = el.value; state.catalogFilters.page = 1; render(); }; };
    bindCat("cat-q", "q"); bindCat("cat-type", "offeringType"); bindCat("cat-cat", "category"); bindCat("cat-avail", "avail"); bindCat("cat-sort", "sort");
    ["cat-clear", "cat-empty-reset"].forEach((id) => { const b = document.getElementById(id); if (b) b.onclick = () => { state.catalogFilters = { q: "", category: "", offeringType: "ALL", avail: "", sort: "freshness", page: 1 }; window.location.hash = "#/products"; render(); }; });
    document.querySelectorAll("[data-cat-page]").forEach((b) => { b.onclick = () => { state.catalogFilters.page = Number(b.getAttribute("data-cat-page")); render(); }; });
    const togCat = document.getElementById("toggle-cat-filters");
    if (togCat) togCat.onclick = () => { document.getElementById("cat-filter-panel").classList.toggle("open"); };

    document.querySelectorAll("[data-ptab]").forEach((b) => { b.onclick = () => { state.profileTab = b.getAttribute("data-ptab"); render(); }; });
    document.querySelectorAll("[data-stab]").forEach((b) => { b.onclick = () => { state.searchTab = b.getAttribute("data-stab"); render(); }; });

    const simRetry = document.getElementById("sim-retry-btn");
    if (simRetry) simRetry.onclick = () => { state.simMode = "normal"; if (simSelect) simSelect.value = "normal"; render(); };

    const contactForm = document.getElementById("contact-form");
    if (contactForm) contactForm.onsubmit = (e) => {
      e.preventDefault();
      const name = document.getElementById("c-name").value.trim();
      const email = document.getElementById("c-email").value.trim();
      const msg = document.getElementById("c-msg").value.trim();
      const fb = document.getElementById("contact-feedback");
      if (!name || !email.includes("@") || !msg) {
        fb.innerHTML = `<div class="alert alert-danger">Please complete your name, valid work email, and message.</div>`;
      } else {
        fb.innerHTML = `<div class="alert alert-success">Simulated inquiry captured cleanly (no backend email dispatched in this static prototype).</div>`;
      }
    };
  }

  document.getElementById("header-search-form").onsubmit = (e) => { e.preventDefault(); const v = document.getElementById("header-search-input").value.trim(); window.location.hash = `#/search?q=${encodeURIComponent(v)}`; };
  document.getElementById("mobile-search-form").onsubmit = (e) => { e.preventDefault(); const v = document.getElementById("mobile-search-input").value.trim(); document.getElementById("mobile-drawer").classList.remove("open"); window.location.hash = `#/search?q=${encodeURIComponent(v)}`; };

  const drawer = document.getElementById("mobile-drawer");
  const openBtn = document.getElementById("mobile-menu-open");
  const closeBtn = document.getElementById("mobile-menu-close");
  openBtn.onclick = () => { drawer.classList.add("open"); openBtn.setAttribute("aria-expanded", "true"); closeBtn.focus(); };
  closeBtn.onclick = () => { drawer.classList.remove("open"); openBtn.setAttribute("aria-expanded", "false"); openBtn.focus(); };
  drawer.onclick = (e) => { if (e.target === drawer) closeBtn.click(); };
  drawer.querySelectorAll("a").forEach((a) => { a.onclick = () => { drawer.classList.remove("open"); openBtn.setAttribute("aria-expanded", "false"); }; });
  window.addEventListener("keydown", (e) => { if (e.key === "Escape" && drawer.classList.contains("open")) closeBtn.click(); });

  if (reviewToggleBtn) reviewToggleBtn.onclick = () => { state.reviewMode = !state.reviewMode; render(); };
  if (resetDemoBtn) resetDemoBtn.onclick = () => {
    state.simMode = "normal";
    state.supplierFilters = { q: "", category: "", state: "", classification: "", verifiedOnly: false, freshnessMax: "", sort: "freshness", page: 1 };
    state.catalogFilters = { q: "", category: "", offeringType: "ALL", avail: "", sort: "freshness", page: 1 };
    state.profileTab = "overview";
    state.searchTab = "all";
    if (simSelect) simSelect.value = "normal";
    if (window.AUTH_FLOWS) window.AUTH_FLOWS.resetAllAuth();
    if (window.BUYER_WS) window.BUYER_WS.resetBuyerState();
    if (window.VENDOR_WS) window.VENDOR_WS.resetVendorState();
    if (window.PROC_FLOWS) window.PROC_FLOWS.resetProcState();
    if (window.GOV_ADMIN) window.GOV_ADMIN.resetGovernanceState();
    window.location.hash = "#/";
    render();
  };
  if (personaSelect) personaSelect.onchange = () => {
    if (!window.AUTH_FLOWS) return;
    window.AUTH_FLOWS.applyPersona(personaSelect.value);
    if (personaSelect.value === "no_org") window.location.hash = "#/onboarding";
    else if (personaSelect.value === "suspended_org" || personaSelect.value === "org_admin_only" || personaSelect.value === "pending_buyer") window.location.hash = "#/org/verification";
    else if (personaSelect.value.startsWith("buyer_") || personaSelect.value === "multi_org_dual") window.location.hash = "#/buyer/dashboard";
    else if (personaSelect.value.startsWith("vendor_")) window.location.hash = "#/vendor/dashboard";
    else window.location.hash = "#/";
    render();
  };
  if (simSelect) simSelect.onchange = () => { state.simMode = simSelect.value; render(); };
  window.addEventListener("hashchange", render);
  render();
})();
