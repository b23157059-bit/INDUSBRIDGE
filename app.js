/* IndusBridge Phase 3.3 Interactive Public Discovery Prototype */
(function () {
  const D = window.SYNTHETIC_DATA;
  const mainEl = document.getElementById("main-content");
  const simSelect = document.getElementById("sim-state-select");

  const state = {
    simMode: "normal",
    supplierFilters: { q: "", category: "", state: "", classification: "", verifiedOnly: false, freshnessMax: "", sort: "freshness", page: 1 },
    catalogFilters: { q: "", category: "", offeringType: "ALL", avail: "", sort: "freshness", page: 1 },
    profileTab: "overview",
    searchTab: "all",
    pageSize: 2
  };

  function esc(str) {
    return String(str ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[m]));
  }

  function demoBadge() {
    return `<span class="badge badge-demo" title="Synthetic pre-pilot placeholder">Sample Demo — Not Live Verification</span>`;
  }

  function stateFallbackHtml(screenLabel) {
    if (state.simMode === "loading") {
      return `
        <section class="section"><div class="container" aria-busy="true" aria-label="Loading ${esc(screenLabel)}">
          <div class="alert alert-info">Simulating Loading State (${esc(screenLabel)})...</div>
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
            <div><strong>Simulated Dependency Error:</strong> Unable to load public records for ${esc(screenLabel)}. Ref: <span class="mono">ERR-DEMO-503</span>. Notice zero private RFQs or pricing are exposed in errors.</div>
          </div>
          <button class="btn btn-primary" onclick="document.getElementById('sim-state-select').value='normal';document.getElementById('sim-state-select').dispatchEvent(new Event('change'));">Retry Normal View</button>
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
            <span class="badge badge-verified">✓ Basic Identity Verified</span>
          </div>
          <div style="display:flex;gap:12px;align-items:center;margin-bottom:8px;">
            <div aria-hidden="true" style="width:42px;height:42px;border-radius:6px;background:var(--color-brand-primary);color:#FFF;display:flex;align-items:center;justify-content:center;font-family:var(--font-mono);font-weight:700;">${esc(s.initials)}</div>
            <div>
              <h3 style="margin:0;font-size:16px;"><a href="#/suppliers/${esc(s.slug)}" style="color:var(--color-text-primary);">${esc(s.name)}</a></h3>
              <div style="color:var(--color-text-secondary);font-size:13px;">${esc(s.city)}, ${esc(s.state)} • ${esc(s.classification)}</div>
            </div>
          </div>
          <p style="margin:8px 0;color:var(--color-text-secondary);font-size:13px;">${esc(s.overview)}</p>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">
            <span class="badge ${s.hasValidCert ? "badge-success" : "badge-declared"}">${s.hasValidCert ? "✓" : "ℹ"} ${esc(s.certSummary)}</span>
          </div>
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
            <span class="badge ${isService ? "badge-info" : "badge-declared"}">${isService ? "Technical Service (Type 2A)" : "Supply Product (Type 1)"}</span>
          </div>
          <h3 style="margin:0 0 4px;font-size:16px;"><a href="#/products/${esc(o.slug)}" style="color:var(--color-text-primary);">${esc(o.title)}</a></h3>
          <div class="mono" style="color:var(--color-text-secondary);margin-bottom:8px;">Code: ${esc(o.code)} • By <a href="#/suppliers/${esc(o.supplierSlug)}">${esc(o.supplierName)}</a></div>
          ${isService
            ? `<p style="margin:6px 0;font-size:13px;color:var(--color-text-secondary);">${esc(o.scopeSummary)}</p>
               <div style="display:grid;gap:4px;font-size:12px;color:var(--color-text-secondary);">
                 <div><strong>Coverage:</strong> ${esc(o.coverageArea)}</div>
                 <div><strong>Typical Duration:</strong> ${esc(o.typicalDuration)}</div>
                 <div><strong>Pricing Basis:</strong> ${esc(o.pricingBasis)}</div>
               </div>`
            : `<div style="display:flex;flex-wrap:wrap;gap:6px;margin:8px 0;">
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
          <a href="#/products/${esc(o.slug)}" class="btn btn-accent btn-sm">${isService ? "View Service Scope →" : "View Specifications →"}</a>
        </div>
      </article>`;
  }

  function renderHomepage(conceptMode = "C") {
    const notice = conceptMode !== "C"
      ? `<div class="container" style="padding-top:16px;"><div class="alert alert-warning"><strong>Internal Design Review Reference Only (Concept ${conceptMode}):</strong> Not selected as primary production direction (Approved Baseline = Concept C, <span class="mono">DEC-P3-07</span>). <a href="#/">Return to Approved Concept C</a></div></div>`
      : "";

    const searchBlock = `
      <form id="hero-search-form" class="search-hero-box" role="search" aria-label="Industrial Public Search">
        <label for="hero-search-input" class="sr-only">Search equipment, standards, technical services, or verified suppliers</label>
        <input id="hero-search-input" class="input" type="search" placeholder="Search 33kV switchgear, valves, motor overhaul services, IS/IEC standards..." />
        <button type="submit" class="btn btn-accent">Search Directory</button>
      </form>
      <div class="quick-chips">
        <span style="font-size:12px;color:var(--color-text-muted);align-self:center;">Try synthetic examples:</span>
        <button type="button" class="chip-btn" data-quick-search="Switchgear">Switchgear</button>
        <button type="button" class="chip-btn" data-quick-search="Valve">SS316 Valves</button>
        <button type="button" class="chip-btn" data-quick-search="Motor">Motor Rewinding Service</button>
      </div>`;

    const ctasBlock = `
      <div style="display:flex;flex-wrap:wrap;gap:12px;margin-bottom:16px;">
        <a href="#/register?intent=buyer" class="btn btn-primary">Post an Industrial RFQ</a>
        <a href="#/register?intent=vendor" class="btn btn-secondary">Showcase Supply &amp; Service Capabilities</a>
        <a href="#/suppliers" class="btn btn-ghost">Browse Public Directory →</a>
      </div>`;

    const heroSection = conceptMode === "A"
      ? `<section class="hero"><div class="container"><span class="eyebrow">Concept A Review — Search First</span><h1 class="hero-title">Search Industrial Suppliers, Equipment &amp; Services.</h1><p class="hero-sub">Direct access to structured engineering catalogs and evidence-based verification dimensions.</p>${searchBlock}${ctasBlock}</div></section>`
      : conceptMode === "B"
      ? `<section class="hero"><div class="container"><span class="eyebrow">Concept B Review — Network First</span><h1 class="hero-title">Structured Industrial Procurement. Beyond WhatsApp &amp; Excel.</h1><p class="hero-sub">Discover industrial suppliers, source equipment and technical services, and exchange confidential quotations through one professional network.</p>${ctasBlock}${searchBlock}</div></section>`
      : `<section class="hero"><div class="container">
          <span class="eyebrow">Open Industrial B2B Network • Core Supply &amp; Technical Services</span>
          <h1 class="hero-title">Industrial Procurement. Connected.</h1>
          <p class="hero-sub">Discover industrial suppliers, source equipment and technical services, and exchange confidential quotations through one professional network.</p>
          ${searchBlock}
          ${ctasBlock}
        </div></section>`;

    const demoSuppliers = state.simMode === "empty" ? [] : D.suppliers.slice(0, 2);
    const demoOfferings = state.simMode === "empty" ? [] : [D.offerings[0], D.offerings[4]];

    return `
      ${notice}
      ${heroSection}

      <section class="section-tight section-alt">
        <div class="container">
          <div class="grid grid-2">
            <div class="card" style="border-top:3px solid var(--color-brand-primary);">
              <h2 style="margin-top:0;font-size:18px;color:var(--color-brand-primary);">For Industrial Buyers</h2>
              <p style="color:var(--color-text-secondary);">Search verified capability records, publish structured Supply or basic Service RFQs, receive <strong>blind confidential quotations (optionally sealed until deadline)</strong>, and compare technical &amp; commercial offers without spreadsheet chaos.</p>
              <a href="#/register?intent=buyer" class="btn btn-primary btn-sm">Enter as Buyer →</a>
            </div>
            <div class="card" style="border-top:3px solid var(--color-accent-interactive);">
              <h2 style="margin-top:0;font-size:18px;color:var(--color-accent-interactive);">For Manufacturers, OEMs &amp; Service Providers</h2>
              <p style="color:var(--color-text-secondary);">Publish structured product SKUs &amp; technical services, verify your certifications cleanly, discover relevant inquiries inside a Personalized Opportunity Feed, and quote confidentially.</p>
              <a href="#/register?intent=vendor" class="btn btn-accent btn-sm">Enter as Vendor →</a>
            </div>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <h2 style="margin:0 0 8px;font-size:20px;">How Industrial Procurement Works</h2>
          <p style="margin:0 0 20px;color:var(--color-text-secondary);">Four structured stages from inquiry to evaluation—no guaranteed bids, savings, or automatic POs implied.</p>
          <div class="grid grid-4">
            <div class="card"><div class="mono" style="color:var(--color-accent-interactive);">STEP 01</div><h3 style="margin:6px 0;">Post Adaptive RFQ</h3><p style="margin:0;color:var(--color-text-secondary);font-size:13px;">Buyer selects Supply or Basic Service, sets specs/SOW, and separates Visibility from Eligibility.</p></div>
            <div class="card"><div class="mono" style="color:var(--color-accent-interactive);">STEP 02</div><h3 style="margin:6px 0;">Discover Demand</h3><p style="margin:0;color:var(--color-text-secondary);font-size:13px;">Explainable matching and network discovery connect relevant, eligible vendors cleanly.</p></div>
            <div class="card"><div class="mono" style="color:var(--color-accent-interactive);">STEP 03</div><h3 style="margin:6px 0;">Quote Confidentially</h3><p style="margin:0;color:var(--color-text-secondary);font-size:13px;">Vendors submit blind (and optionally sealed) itemized bids with split Tech &amp; Commercial files.</p></div>
            <div class="card"><div class="mono" style="color:var(--color-accent-interactive);">STEP 04</div><h3 style="margin:6px 0;">Evaluate &amp; Select</h3><p style="margin:0;color:var(--color-text-secondary);font-size:13px;">Isolated engineering qualification paired with equivalent-scope commercial comparison.</p></div>
          </div>
          <div class="alert alert-info" style="margin-top:16px;margin-bottom:0;">
            <span><strong>Core MVP vs. Planned Future Roadmap (DEC-CR-04):</strong> Core MVP focuses on <strong>Industrial Supply &amp; Basic Structured Services</strong>. Planned future roadmap expansions include Linked Supply &amp; Installation, Advanced Compliance Services, EPS, and EPC modular project tendering.</span>
          </div>
        </div>
      </section>

      <section class="section-tight section-alt">
        <div class="container">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:16px;">
            <div>
              <h2 style="margin:0;font-size:20px;">Provisional Industrial Categories</h2>
              <p style="margin:4px 0 0;color:var(--color-text-secondary);font-size:13px;">Standardized attribute templates pending domain expert validation (zero fabricated supplier totals).</p>
            </div>
            <a href="#/categories" class="btn btn-secondary btn-sm">Explore All Categories →</a>
          </div>
          <div class="grid grid-4">
            ${D.categories.map((c) => `
              <a href="#/categories/${esc(c.slug)}" class="card" style="text-decoration:none;color:inherit;">
                <h3 style="margin:0 0 6px;font-size:15px;color:var(--color-brand-primary);">${esc(c.name)}</h3>
                <p style="margin:0 0 10px;font-size:13px;color:var(--color-text-secondary);">${esc(c.description)}</p>
                <span class="badge badge-info">${c.seededTemplateFields.length} Seeded Spec Fields</span>
              </a>`).join("")}
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:16px;">
            <div>
              <h2 style="margin:0;font-size:20px;">Public Directory &amp; Catalog Previews</h2>
              <p style="margin:4px 0 0;color:var(--color-text-secondary);font-size:13px;">Showing clearly quarantined synthetic examples (<span class="mono">Reference Date: ${esc(D.referenceDate)}</span>). No live customer traction claimed.</p>
            </div>
            ${demoBadge()}
          </div>
          ${demoSuppliers.length === 0
            ? `<div class="card"><p style="margin:0;color:var(--color-text-secondary);">No public preview records currently loaded (Simulated Empty State).</p></div>`
            : `<div class="grid grid-2" style="margin-bottom:20px;">${demoSuppliers.map(renderSupplierCard).join("")}</div>
               <div class="grid grid-2">${demoOfferings.map(renderOfferingCard).join("")}</div>`}
        </div>
      </section>

      <section class="section-tight section-alt">
        <div class="container">
          <div class="card" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:16px;">
            <div style="max-width:740px;">
              <h2 style="margin:0 0 6px;font-size:18px;">Evidence-Based Verification — Without Aggregate "Trust Scores"</h2>
              <p style="margin:0;color:var(--color-text-secondary);font-size:13px;">We keep Business Identity, Tax Status, Supplier Classification, Certificate Expiry Dates, Declared vs. Verified Capabilities, and 7-Signal Information Freshness completely transparent and separate. Logging in never fakes accurate pricing or specifications.</p>
            </div>
            <a href="#/trust" class="btn btn-secondary">Read Trust Methodology →</a>
          </div>
        </div>
      </section>
    `;
  }

  function renderCategories(selectedSlug) {
    const activeCat = D.categories.find((c) => c.slug === selectedSlug) || D.categories[0];
    return `
      <section class="section-tight"><div class="container">
        <div style="font-size:12px;color:var(--color-text-secondary);margin-bottom:8px;"><a href="#/">Home</a> &gt; Categories ${selectedSlug ? `&gt; ${esc(activeCat.name)}` : ""}</div>
        <h1 style="margin:0 0 8px;font-size:24px;">Industrial Category Explorer</h1>
        <div class="alert alert-info"><strong>Provisional Taxonomy:</strong> Categories &amp; attribute templates remain provisional pending domain expert validation (<span class="mono">DEC-007</span>). Zero fabricated supplier counts displayed.</div>
        <div class="grid grid-4" style="margin-bottom:24px;">
          ${D.categories.map((c) => `
            <a href="#/categories/${esc(c.slug)}" class="card" style="text-decoration:none;border-color:${c.slug === activeCat.slug ? "var(--color-accent-interactive)" : "var(--color-border-subtle)"};border-width:${c.slug === activeCat.slug ? "2px" : "1px"};">
              <h2 style="margin:0 0 6px;font-size:16px;color:var(--color-brand-primary);">${esc(c.name)}</h2>
              <p style="margin:0 0 8px;font-size:13px;color:var(--color-text-secondary);">${esc(c.subcategories.join(" • "))}</p>
              <span class="badge badge-declared">${esc(c.status)}</span>
            </a>`).join("")}
        </div>
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:14px;">
            <div>
              <h2 style="margin:0;font-size:18px;">Seeded Template Fields: ${esc(activeCat.name)}</h2>
              <p style="margin:4px 0 0;color:var(--color-text-secondary);font-size:13px;">Shared across Supplier Catalogs (<span class="mono">M07</span>) and Buyer RFQs (<span class="mono">M13</span>).</p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <a href="#/suppliers?cat=${esc(activeCat.slug)}" class="btn btn-primary btn-sm">Browse Suppliers in Category</a>
              <a href="#/products?cat=${esc(activeCat.slug)}" class="btn btn-secondary btn-sm">Browse SKUs &amp; Services</a>
            </div>
          </div>
          <div class="table-wrap">
            <table>
              <caption class="sr-only">Seeded attributes for ${esc(activeCat.name)}</caption>
              <thead><tr><th scope="col">Attribute Field</th><th scope="col">Requirement</th><th scope="col">Synthetic Industrial Example</th></tr></thead>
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
          <div><h1 style="margin:0;font-size:24px;">Public Industrial Supplier Directory</h1><p style="margin:4px 0 0;color:var(--color-text-secondary);font-size:13px;">Live ACL excludes unverified, suspended, or private Buyer-only Orgs (<span class="mono">PB-07</span>). Zero universal trust scores.</p></div>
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
              <div><label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;"><input id="sup-cert" type="checkbox" ${f.verifiedOnly ? "checked" : ""} /> Valid Reviewed Cert Required</label></div>
              <div><label class="label" for="sup-fresh">Freshness Confirmed</label>
                <select id="sup-fresh"><option value="">Any Confirmed Date</option><option value="15" ${f.freshnessMax === "15" ? "selected" : ""}>Within 15 Days</option><option value="30" ${f.freshnessMax === "30" ? "selected" : ""}>Within 30 Days</option></select>
              </div>
              <button type="button" id="sup-clear" class="btn btn-secondary btn-sm">Clear All Filters</button>
            </div>
          </aside>

          <div>
            <div class="card" style="padding:12px 16px;margin-bottom:16px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
              <div style="display:flex;align-items:center;gap:8px;">
                <button type="button" id="toggle-sup-filters" class="btn btn-secondary btn-sm" style="display:inline-flex;">Toggle Filters</button>
                <span style="font-size:13px;color:var(--color-text-secondary);">Showing <strong>${paged.length}</strong> of <strong>${items.length}</strong> synthetic suppliers</span>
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
              ? `<div class="card"><h3 style="margin-top:0;">No Matching Public Suppliers</h3><p style="color:var(--color-text-secondary);">Adjust filters or search terms. Private Buyer-only and unverified organizations are excluded.</p><button type="button" id="sup-empty-reset" class="btn btn-primary btn-sm">Clear All Filters</button></div>`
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
      ? `<div class="card"><h2 style="margin-top:0;font-size:18px;">8-Dimension Verification &amp; 7 Freshness Signals</h2>
           <p style="font-size:13px;color:var(--color-text-secondary);">Each trust dimension is maintained independently. Account login never refreshes business, spec, availability, or price accuracy (<span class="mono">DEC-008</span>).</p>
           <div class="table-wrap"><table><thead><tr><th scope="col">Signal / Dimension</th><th scope="col">Public Status</th></tr></thead><tbody>
             ${s.dimensions.map((d) => `<tr><td><strong>${esc(d.label)}</strong></td><td><span class="badge badge-${d.type === "verified" ? "verified" : d.type === "pending" ? "info" : "declared"}">${esc(d.status)}</span></td></tr>`).join("")}
             <tr><td>Profile &amp; Contact Confirmed</td><td class="mono">${esc(s.profileConfirmedAt)} (${s.freshnessDays}d ago)</td></tr>
             <tr><td>Catalog Specs Confirmed</td><td class="mono">${esc(s.catalogConfirmedAt)}</td></tr>
           </tbody></table></div>
         </div>`
      : `<div class="grid grid-2">
           <div class="card"><h2 style="margin-top:0;font-size:16px;color:var(--color-verified-fg);">✓ Verified Capabilities (Reviewed Evidence)</h2><ul style="padding-left:18px;margin:0;color:var(--color-text-secondary);">${s.verifiedCapabilities.map((c) => `<li>${esc(c)}</li>`).join("")}</ul></div>
           <div class="card"><h2 style="margin-top:0;font-size:16px;color:var(--color-text-primary);">ℹ Supplier-Declared Capabilities (Not Audited)</h2><ul style="padding-left:18px;margin:0;color:var(--color-text-secondary);">${s.declaredCapabilities.map((c) => `<li>${esc(c)}</li>`).join("")}</ul></div>
         </div>
         <h2 style="margin:24px 0 12px;font-size:18px;">Public Catalog Highlights</h2>
         <div class="grid grid-2">${items.map(renderOfferingCard).join("")}</div>`;

    return `
      <section class="section-tight"><div class="container">
        <div style="font-size:12px;color:var(--color-text-secondary);margin-bottom:10px;"><a href="#/">Home</a> &gt; <a href="#/suppliers">Suppliers</a> &gt; ${esc(s.name)}</div>
        <div class="alert alert-demo">${demoBadge()} <span>Showing synthetic public company profile anchored to <strong>${esc(D.referenceDate)}</strong>. Private KYC PDFs, staff lists, and RFQ bid histories are strictly omitted.</span></div>
        <div class="card" style="margin-bottom:20px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:16px;">
            <div style="display:flex;gap:16px;align-items:center;">
              <div style="width:56px;height:56px;border-radius:8px;background:var(--color-brand-primary);color:#FFF;display:flex;align-items:center;justify-content:center;font-family:var(--font-mono);font-size:20px;font-weight:700;">${esc(s.initials)}</div>
              <div>
                <h1 style="margin:0 0 4px;font-size:22px;">${esc(s.name)}</h1>
                <div style="color:var(--color-text-secondary);font-size:13px;">${esc(s.city)}, ${esc(s.state)} • ${esc(s.classification)}</div>
                <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
                  <span class="badge badge-verified">✓ Basic Business Identity Verified</span>
                  <span class="badge ${s.hasValidCert ? "badge-success" : "badge-declared"}">${esc(s.certSummary)}</span>
                </div>
              </div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <a href="#/register?intent=buyer" class="btn btn-primary btn-sm">Source / Request Quote (Sign In)</a>
              <a href="#/register?intent=buyer" class="btn btn-secondary btn-sm">Save to Buyer List</a>
            </div>
          </div>
        </div>

        <div class="tabs" role="tablist" aria-label="Company Profile Sections">
          <button type="button" role="tab" aria-selected="${state.profileTab === "overview"}" class="tab-btn ${state.profileTab === "overview" ? "active" : ""}" data-ptab="overview">Overview &amp; Capabilities</button>
          <button type="button" role="tab" aria-selected="${state.profileTab === "catalog"}" class="tab-btn ${state.profileTab === "catalog" ? "active" : ""}" data-ptab="catalog">Public Products &amp; Services (${items.length})</button>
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
        <div style="font-size:12px;color:var(--color-text-secondary);margin-bottom:8px;"><a href="#/">Home</a> &gt; Products &amp; Services (` + `<span class="mono">SCR-PUB-03B</span>)</div>
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:16px;">
          <div>
            <h1 style="margin:0;font-size:24px;">Product &amp; Service Discovery</h1>
            <p style="margin:4px 0 0;color:var(--color-text-secondary);font-size:13px;">Shared catalog (` + `<span class="mono">DEC-P3-08</span>) covering <strong>Type 1 Supply SKUs</strong> and <strong>Type 2A Services</strong>—zero consumer shopping carts or checkout.</p>
          </div>
          ${demoBadge()}
        </div>

        <div class="layout-with-sidebar">
          <aside class="card filter-panel open" aria-label="Catalog Filters">
            <h2 style="margin:0 0 12px;font-size:15px;">Filter Catalog</h2>
            <div style="display:grid;gap:12px;">
              <div><label class="label" for="cat-q">Keyword / Code</label><input id="cat-q" class="input" type="search" value="${esc(f.q)}" placeholder="e.g., 33kV, Rewinding" /></div>
              <div><label class="label" for="cat-type">Offering Type</label>
                <select id="cat-type">
                  <option value="ALL" ${f.offeringType === "ALL" ? "selected" : ""}>Products &amp; Services</option>
                  <option value="SUPPLY" ${f.offeringType === "SUPPLY" ? "selected" : ""}>Supply Products (Type 1)</option>
                  <option value="SERVICE_BASIC" ${f.offeringType === "SERVICE_BASIC" ? "selected" : ""}>Technical Services (Type 2A)</option>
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
              <span style="font-size:13px;color:var(--color-text-secondary);">Showing <strong>${paged.length}</strong> of <strong>${items.length}</strong> public catalog listings</span>
              <div style="display:flex;align-items:center;gap:8px;">
                <label for="cat-sort" style="font-size:13px;">Sort:</label>
                <select id="cat-sort" style="width:auto;min-height:34px;padding:4px 8px;">
                  <option value="freshness" ${f.sort === "freshness" ? "selected" : ""}>Recently Confirmed</option>
                  <option value="title" ${f.sort === "title" ? "selected" : ""}>Title (A–Z)</option>
                </select>
              </div>
            </div>
            ${paged.length === 0
              ? `<div class="card"><h3 style="margin-top:0;">No Matching Public Listings</h3><p style="color:var(--color-text-secondary);">Draft SKUs (` + `<span class="mono">isPublic=false</span>) and private RFQ prices never appear publicly.</p><button type="button" id="cat-empty-reset" class="btn btn-primary btn-sm">Reset Catalog Filters</button></div>`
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
    const o = D.offerings.find((x) => x.slug === slug) || D.offerings[0];
    const isService = o.offeringType === "SERVICE_BASIC";
    return `
      <section class="section-tight"><div class="container">
        <div style="font-size:12px;color:var(--color-text-secondary);margin-bottom:10px;"><a href="#/">Home</a> &gt; <a href="#/products">Products &amp; Services</a> &gt; ${esc(o.title)}</div>
        <div class="alert alert-demo">${demoBadge()} <span>Synthetic capability detail anchored to <strong>${esc(D.referenceDate)}</strong>. Confidential RFQ quote rates are never displayed as public catalog prices.</span></div>
        <div class="grid grid-2" style="align-items:start;">
          <div class="card">
            <div style="aspect-ratio:4/3;background:var(--color-bg-subtle);border:1px dashed var(--color-border-control);border-radius:var(--radius-md);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;color:var(--color-text-secondary);margin-bottom:16px;">
              <strong style="color:var(--color-brand-primary);margin-bottom:4px;">${isService ? "Structured Service Scope Preview" : "No Product Photo Uploaded"}</strong>
              <span style="font-size:12px;">${isService ? "Service scope & qualification summary available below" : "Technical specification sheet & standard parameters attached"}</span>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;background:var(--color-bg-page);border:1px solid var(--color-border-subtle);border-radius:var(--radius-md);">
              <span style="font-size:13px;"><strong>Public Datasheet / Scope Brief</strong> (AV Scanned Sim)</span>
              <span class="badge badge-info">Sample PDF Info</span>
            </div>
          </div>

          <div class="card">
            <span class="badge ${isService ? "badge-info" : "badge-declared"}" style="margin-bottom:8px;">${isService ? "Technical Service Capability (Type 2A)" : "Industrial Supply SKU (Type 1)"}</span>
            <h1 style="margin:0 0 6px;font-size:22px;">${esc(o.title)}</h1>
            <div class="mono" style="color:var(--color-text-secondary);margin-bottom:12px;">Identifier: ${esc(o.code)}</div>
            <div style="margin-bottom:14px;font-size:13px;">Offered by: <a href="#/suppliers/${esc(o.supplierSlug)}"><strong>${esc(o.supplierName)}</strong></a> <span class="badge badge-verified">✓ Basic Identity Verified</span></div>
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
              <table><thead><tr><th scope="col">Parameter / Attribute</th><th scope="col">Declared Specification</th></tr></thead>
              <tbody>${o.specs.map((sp) => `<tr><td><strong>${esc(sp.label)}</strong></td><td class="mono">${esc(sp.value)}</td></tr>`).join("")}</tbody></table>
            </div>
            <div style="font-size:12px;color:var(--color-text-secondary);margin-bottom:16px;">Specs &amp; Accuracy Confirmed: <strong>${esc(o.confirmedAt)}</strong> (${o.freshnessDays}d ago)</div>
            <a href="#/register?intent=buyer" class="btn btn-primary" style="width:100%;">${isService ? "Request Service Quotation (Buyer Sign In)" : "Request Quotation for Similar Spec (Buyer Sign In)"}</a>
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
          <input id="page-search-input" class="input" type="search" value="${esc(q)}" placeholder="Search switchgear, pumps, rewinding services, cities..." />
          <button type="submit" class="btn btn-accent">Search</button>
        </form>
        <div class="alert alert-info">Public search indexes explicitly designated public verified organizations and listings only. Confidential RFQs, private bids, and buyer estimates never appear (<span class="mono">PB-07</span>).</div>

        <div class="tabs" role="tablist">
          <button type="button" class="tab-btn ${state.searchTab === "all" ? "active" : ""}" data-stab="all">All (${matchedSup.length + matchedOff.length + matchedCat.length})</button>
          <button type="button" class="tab-btn ${state.searchTab === "suppliers" ? "active" : ""}" data-stab="suppliers">Suppliers (${matchedSup.length})</button>
          <button type="button" class="tab-btn ${state.searchTab === "offerings" ? "active" : ""}" data-stab="offerings">Products &amp; Services (${matchedOff.length})</button>
          <button type="button" class="tab-btn ${state.searchTab === "categories" ? "active" : ""}" data-stab="categories">Categories (${matchedCat.length})</button>
        </div>

        ${(matchedSup.length + matchedOff.length + matchedCat.length) === 0
          ? `<div class="card"><h2 style="margin-top:0;font-size:18px;">No Public Records Matched "${esc(q)}"</h2><p style="color:var(--color-text-secondary);">Try broader terms like <em>Switchgear</em>, <em>Valve</em>, or <em>Motor</em>, or browse categories.</p><a href="#/categories" class="btn btn-primary btn-sm">Explore Categories</a></div>`
          : `
            ${(state.searchTab === "all" || state.searchTab === "categories") && matchedCat.length ? `<h2 style="font-size:18px;margin:16px 0 10px;">Matching Categories</h2><div class="grid grid-4" style="margin-bottom:20px;">${matchedCat.map((c) => `<a href="#/categories/${esc(c.slug)}" class="card" style="text-decoration:none;"><strong style="color:var(--color-brand-primary);">${esc(c.name)}</strong><div style="font-size:12px;color:var(--color-text-secondary);margin-top:4px;">${esc(c.subcategories.slice(0,2).join(", "))}</div></a>`).join("")}</div>` : ""}
            ${(state.searchTab === "all" || state.searchTab === "suppliers") && matchedSup.length ? `<h2 style="font-size:18px;margin:16px 0 10px;">Public Suppliers</h2><div class="grid grid-2" style="margin-bottom:20px;">${matchedSup.map(renderSupplierCard).join("")}</div>` : ""}
            ${(state.searchTab === "all" || state.searchTab === "offerings") && matchedOff.length ? `<h2 style="font-size:18px;margin:16px 0 10px;">Public Products &amp; Services</h2><div class="grid grid-2">${matchedOff.map(renderOfferingCard).join("")}</div>` : ""}
          `}
      </div></section>`;
  }

  function renderStaticPage(type) {
    if (type === "trust") {
      return `
        <section class="section-tight"><div class="container">
          <div style="font-size:12px;color:var(--color-text-secondary);margin-bottom:8px;"><a href="#/">Home</a> &gt; Verification &amp; Trust Explained</div>
          <h1 style="margin:0 0 8px;font-size:24px;">Evidence-Based Verification &amp; Honest Freshness</h1>
          <p style="color:var(--color-text-secondary);max-width:780px;margin:0 0 20px;">We reject composite single "Trust Scores". Buyers must inspect separated documentary, technical eligibility, and freshness dimensions directly.</p>
          <div class="grid grid-2" style="margin-bottom:20px;">
            <div class="card"><h2 style="margin-top:0;font-size:16px;">8 Independent Verification Dimensions</h2><ol style="margin:0;padding-left:18px;color:var(--color-text-secondary);display:grid;gap:6px;">
              <li><strong>Business Identity</strong> (checked intake)</li><li><strong>Tax / GST Registration Status</strong> (including legitimate unregistered/exempt paths)</li><li><strong>Supplier Classification</strong> (OEM vs Authorized Distributor vs Trader/Contractor)</li><li><strong>Date-Bound Certificates</strong> (ISO, IBR, CPRI, BIS with hard expiry checks)</li><li><strong>OEM Authorization Letters</strong></li><li><strong>Declared vs. Verified Capabilities</strong></li><li><strong>7-Signal Information Freshness</strong> (login NEVER refreshes specs/pricing)</li><li><strong>Historical Performance</strong> *(Post-MVP roadmap)*</li>
            </ol></div>
            <div class="card" style="border-left:4px solid var(--color-warning-accent);"><h2 style="margin-top:0;font-size:16px;">Verification Boundaries &amp; Limitations</h2><p style="color:var(--color-text-secondary);margin:0 0 12px;">Verification confirms submitted documentary records and validity dates at review time. It <strong>does not eliminate</strong> manufacturing, credit, commercial, or logistics risks—Buyers remain responsible for independent Technical &amp; Commercial evaluation.</p>
            <div class="alert alert-demo" style="margin-bottom:0;">Pre-pilot demonstrations always carry <strong>Sample Demo — Not Live Verification</strong> tags.</div></div>
          </div>
        </div></section>`;
    }
    if (type === "how") {
      return `
        <section class="section-tight"><div class="container">
          <div style="font-size:12px;color:var(--color-text-secondary);margin-bottom:8px;"><a href="#/">Home</a> &gt; How It Works</div>
          <h1 style="margin:0 0 8px;font-size:24px;">How the Adaptive Industrial Network Works</h1>
          <div class="grid grid-2" style="margin:16px 0 24px;">
            <div class="card"><h2 style="margin-top:0;font-size:17px;">Core MVP Workflow (Supply &amp; Basic Services)</h2><ol style="padding-left:18px;color:var(--color-text-secondary);display:grid;gap:8px;margin:0;">
              <li>Organization registers and passes basic documentary verification.</li>
              <li>Buyers publish structured <strong>Type 1 (Supply)</strong> or <strong>Type 2A (Basic Service)</strong> inquiries with explicit Visibility × Eligibility.</li>
              <li>Eligible Vendors discover opportunities and submit blind (and optionally sealed) quotations.</li>
              <li>Technical Evaluators qualify engineering specs without viewing prices; Commercial Evaluators compare normalized offers cleanly.</li>
            </ol></div>
            <div class="card"><h2 style="margin-top:0;font-size:17px;">Planned Future Roadmap Expansion (` + `<span class="mono">CR-001</span>)</h2><p style="color:var(--color-text-secondary);margin:0 0 10px;">Designed to expand progressively without separate portals:</p><ul style="padding-left:18px;color:var(--color-text-secondary);margin:0;display:grid;gap:6px;">
              <li><strong>Planned:</strong> Type 2B Advanced Service &amp; Complex BOQ compliance</li>
              <li><strong>Planned:</strong> Type 3 Linked Equipment Supply + Installation/Commissioning</li>
              <li><strong>Planned:</strong> Type 4 EPS &amp; Type 5 EPC Modular Tender Data Rooms *(Subject to Domain Validation)*</li>
            </ul></div>
          </div>
        </div></section>`;
    }
    if (type === "about") {
      return `
        <section class="section-tight"><div class="container">
          <div style="font-size:12px;color:var(--color-text-secondary);margin-bottom:8px;"><a href="#/">Home</a> &gt; About</div>
          <h1 style="margin:0 0 8px;font-size:24px;">About IndusBridge *(Provisional Working Title)*</h1>
          <div class="card" style="max-width:860px;">
            <p style="margin-top:0;color:var(--color-text-secondary);">Inspired by firsthand techno-commercial observations of procurement fragmentation (WhatsApp groups, manual Excel sheets, outdated marketplace listings), this platform connects structured buyer demand with verifiable industrial supply across three pillars: <strong>Industrial Business Networking</strong>, <strong>Intelligent Procurement</strong>, and a future <strong>Enterprise Ecosystem</strong>.</p>
            <div class="alert alert-info" style="margin-bottom:0;">No company addresses, formal corporate entity numbers, customer testimonials, or unvalidated industry endorsements are claimed in this pre-pilot prototype.</div>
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
    const intent = type === "register" ? "Organization Onboarding & Verification Placeholder (Phase 3.4)" : "Sign-In & Workspace Routing Placeholder (Phase 3.4)";
    return `
      <section class="section"><div class="container" style="max-width:600px;">
        <div class="card">
          <span class="badge badge-info" style="margin-bottom:10px;">Phase 3.4 Boundary Placeholder</span>
          <h1 style="margin:0 0 8px;font-size:22px;">${esc(intent)}</h1>
          <p style="color:var(--color-text-secondary);">Live registration, email verification, GSTIN/Unregistered/Exempt onboarding, and role-based Buyer/Vendor workspace sign-in will be designed &amp; prototyped cleanly in <strong>Phase 3.4</strong>.</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px;">
            <a href="#/" class="btn btn-primary btn-sm">Back to Homepage</a>
            <a href="#/suppliers" class="btn btn-secondary btn-sm">Explore Public Suppliers</a>
          </div>
        </div>
      </div></section>`;
  }

  function render() {
    const rawHash = window.location.hash || "#/";
    const [pathPart, queryStr] = rawHash.slice(1).split("?");
    const path = pathPart || "/";
    const qs = new URLSearchParams(queryStr || "");

    document.querySelectorAll(".nav-link").forEach((el) => {
      const target = el.getAttribute("data-nav");
      el.classList.toggle("active", path === target || path.startsWith(target + "/"));
    });

    const fallback = stateFallbackHtml(path);
    if (fallback) { mainEl.innerHTML = fallback; attachHandlers(); return; }

    if (path === "/") mainEl.innerHTML = renderHomepage("C");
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
    else if (path === "/login") mainEl.innerHTML = renderStaticPage("login");
    else if (path === "/register") mainEl.innerHTML = renderStaticPage("register");
    else mainEl.innerHTML = `<section class="section"><div class="container"><div class="card"><h1>404 Page Not Found</h1><p>Only explicitly designated public discovery routes exist in this prototype.</p><a href="#/" class="btn btn-primary btn-sm">Go Home</a></div></div></section>`;

    attachHandlers();
    window.scrollTo(0, 0);
  }

  function attachHandlers() {
    const heroForm = document.getElementById("hero-search-form");
    if (heroForm) heroForm.onsubmit = (e) => { e.preventDefault(); const v = document.getElementById("hero-search-input").value.trim(); window.location.hash = `#/search?q=${encodeURIComponent(v)}`; };
    document.querySelectorAll("[data-quick-search]").forEach((btn) => { btn.onclick = () => { window.location.hash = `#/search?q=${encodeURIComponent(btn.getAttribute("data-quick-search"))}`; }; });
    const pageSearch = document.getElementById("page-search-form");
    if (pageSearch) pageSearch.onsubmit = (e) => { e.preventDefault(); const v = document.getElementById("page-search-input").value.trim(); window.location.hash = `#/search?q=${encodeURIComponent(v)}`; };

    // Supplier filters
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

    // Catalog filters
    const bindCat = (id, key) => { const el = document.getElementById(id); if (!el) return; el.onchange = el.oninput = () => { state.catalogFilters[key] = el.value; state.catalogFilters.page = 1; render(); }; };
    bindCat("cat-q", "q"); bindCat("cat-type", "offeringType"); bindCat("cat-cat", "category"); bindCat("cat-avail", "avail"); bindCat("cat-sort", "sort");
    ["cat-clear", "cat-empty-reset"].forEach((id) => { const b = document.getElementById(id); if (b) b.onclick = () => { state.catalogFilters = { q: "", category: "", offeringType: "ALL", avail: "", sort: "freshness", page: 1 }; window.location.hash = "#/products"; render(); }; });
    document.querySelectorAll("[data-cat-page]").forEach((b) => { b.onclick = () => { state.catalogFilters.page = Number(b.getAttribute("data-cat-page")); render(); }; });

    document.querySelectorAll("[data-ptab]").forEach((b) => { b.onclick = () => { state.profileTab = b.getAttribute("data-ptab"); render(); }; });
    document.querySelectorAll("[data-stab]").forEach((b) => { b.onclick = () => { state.searchTab = b.getAttribute("data-stab"); render(); }; });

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
        fb.innerHTML = `<div class="alert alert-success">Simulated inquiry captured cleanly (no backend email dispatched in Phase 3.3 prototype).</div>`;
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

  simSelect.onchange = () => { state.simMode = simSelect.value; render(); };
  window.addEventListener("hashchange", render);
  render();
})();
