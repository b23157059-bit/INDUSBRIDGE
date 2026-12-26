/* Phase 3.5 Authenticated Buyer Workspace Prototype */
/* Static client simulation only — unauthorized role fields are omitted from rendered HTML. */

(function () {
  const B = window.SYNTHETIC_BUYER;
  const D = window.SYNTHETIC_DATA;
  const A = window.SYNTHETIC_AUTH;

  function esc(str) {
    return String(str ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[m]));
  }

  const wsState = {
    sidebarOpen: false,
    savedSuppliers: [...B.defaultSavedSuppliers],
    savedOfferings: [...B.defaultSavedOfferings],
    savedTab: "suppliers",
    rfqFilters: { q: "", status: "", type: "", category: "", sort: "deadline", page: 1 },
    supFilters: { q: "", category: "", state: "", certOnly: false },
    pageSize: 4
  };

  const REF_NOW_MS = Date.parse(B.referenceClockIso || "2026-12-13T10:00:00+05:30");
  const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

  function isClosingSoon(r) {
    if (!r || r.status !== "PUBLISHED") return false;
    const dl = Date.parse(r.deadlineIso || (r.deadline + "T23:59:59+05:30"));
    if (Number.isNaN(dl)) return false;
    const diff = dl - REF_NOW_MS;
    return diff > 0 && diff <= SEVEN_DAYS_MS;
  }

  function sealedStateLabel(r) {
    if (!r.sealed) return "Unsealed";
    if (r.sealedContentDisclosedAt) return "Disclosed (Audited)";
    const dl = Date.parse(r.deadlineIso || (r.deadline + "T23:59:59+05:30"));
    if (!Number.isNaN(dl) && REF_NOW_MS > dl) return "Sealed — Submissions Closed, Awaiting Authorized Disclosure";
    return "Sealed — Disclosure Locked";
  }

  function getCaps(org) {
    const roles = org?.roles || [];
    const has = (r) => roles.includes(r);
    const solo = has("BUYER_SOLO_COMPLETE");
    const tc = has("BUYER_TECHNO_COMM_EXEC");
    const pm = has("BUYER_PURCHASE_MANAGER");
    const exec = has("BUYER_PROCUREMENT_EXEC");
    const tech = has("BUYER_TECH_EVALUATOR");
    const comm = has("BUYER_COMM_EVALUATOR");
    const lead = has("BUYER_SELECTION_LEAD");
    // B04: Explicit granular permissions aligned with 2.2 v1.2 §3.1 (conservative for PURCHASE_MANAGER: no silent publish/amend/invite grant)
    return {
      isBuyerRole: solo || tc || pm || exec || tech || comm || lead,
      isOrgAdmin: has("ORG_ADMIN"),
      viewRfq: solo || tc || pm || exec || tech || comm || lead,
      createDraft: solo || tc || exec,
      editDraft: solo || tc || exec,
      publishRfq: solo || tc || exec,
      amendRfq: solo || tc || exec,
      extendDeadline: solo || tc || exec,
      inviteVendor: solo || tc || exec,
      canCreateRfq: solo || tc || exec,
      canPublish: solo || tc || exec,
      manageSavedLists: solo || tc || exec || pm,
      viewSavedLists: solo || tc || exec || pm || tech || comm || lead,
      canManageSaved: solo || tc || exec || pm,
      viewTech: solo || tc || exec || tech || lead || pm,
      canTechEval: solo || tc || tech,
      viewComm: solo || tc || pm || comm || lead || exec,
      canViewComm: solo || tc || pm || comm || lead || exec,
      evalComm: solo || tc || pm || comm,
      shortlist: solo || pm || lead || comm,
      canSelectAward: solo || pm || lead,
      finalizeAndClose: solo || pm || lead,
      closeWithoutAward: solo || pm || lead,
      cancelRfq: solo || pm || lead,
      canExport: solo || tc || pm || comm || lead,
      roleSummary: roles.join(", ") || "None"
    };
  }

  function getAuthorizedRfqs(session, caps) {
    if (isEmptyOrg(session) || !caps.viewRfq) return [];
    // B02: Drafts visible only to draft-authorized roles (create/edit or PM read-only status view)
    return B.rfqs.filter((r) => {
      if (r.status === "DRAFT") return caps.createDraft || caps.editDraft || caps.finalizeAndClose;
      return true;
    });
  }

  function getAuthorizedTasks(session, caps) {
    if (isEmptyOrg(session) || !caps.viewRfq) return [];
    return B.tasks.filter((t) =>
      (t.scope === "TECH" && caps.canTechEval) ||
      (t.scope === "COMM" && caps.evalComm) ||
      (t.scope === "PROC" && (caps.createDraft || caps.publishRfq)) ||
      (t.scope === "AWARD" && caps.canSelectAward)
    );
  }

  function getAuthorizedNotifs(session, caps) {
    if (isEmptyOrg(session) || !caps.viewRfq) return [];
    return B.notifications.filter((n) =>
      n.scope === "ALL" ||
      (n.scope === "TECH" && caps.canTechEval) ||
      (n.scope === "COMM" && caps.viewComm) ||
      (n.scope === "PROC" && (caps.createDraft || caps.publishRfq))
    );
  }

  function isEmptyOrg(session) {
    if (!session) return false;
    if (session.emptyWorkspace) return true;
    const activeOrg = (session.orgs || []).find((o) => o.orgId === session.activeOrgId);
    return Boolean(activeOrg && activeOrg.isEmptyOrg);
  }

  function resetBuyerState() {
    wsState.savedSuppliers = [...B.defaultSavedSuppliers];
    wsState.savedOfferings = [...B.defaultSavedOfferings];
    wsState.rfqFilters = { q: "", status: "", type: "", category: "", sort: "deadline", page: 1 };
    wsState.supFilters = { q: "", category: "", state: "", certOnly: false };
    wsState.savedTab = "suppliers";
  }

  function guardBuyerAccess(session) {
    if (!session || !session.user) {
      return { ok: false, html: `<section class="section"><div class="container"><div class="card auth-shell"><span class="badge badge-warning" style="margin-bottom:8px;">Sign In Required</span><h1 style="margin:0 0 8px;font-size:22px;">Buyer Workspace Requires Authentication</h1><p style="color:var(--color-text-secondary);">Sign in with an active Buyer-capable organization account to continue.</p><a href="#/login?next=/buyer/dashboard" class="btn btn-primary btn-sm">Sign In</a></div></div></section>` };
    }
    const org = session.orgs.find((o) => o.orgId === session.activeOrgId);
    if (!org) {
      return { ok: false, html: `<section class="section"><div class="container"><div class="card auth-shell"><span class="badge badge-info" style="margin-bottom:8px;">No Organization Active</span><h1 style="margin:0 0 8px;font-size:22px;">Complete Organization Onboarding</h1><p style="color:var(--color-text-secondary);">Create or join a Buyer-capable organization before accessing sourcing tools.</p><a href="#/onboarding" class="btn btn-primary btn-sm">Go to Onboarding</a></div></div></section>` };
    }
    if (org.membershipStatus === "SUSPENDED") {
      return { ok: false, html: `<section class="section"><div class="container"><div class="card auth-shell"><span class="badge badge-danger" style="margin-bottom:8px;">Membership Suspended</span><h1 style="margin:0 0 8px;font-size:22px;">403 — Access Denied</h1><p style="color:var(--color-text-secondary);">Your individual membership in this organization is suspended by the Organization Administrator. Other unrelated organizations remain unaffected.</p><a href="#/" class="btn btn-primary btn-sm">Return Home</a></div></div></section>` };
    }
    if (org.verificationState === "SUSPENDED" || org.verificationState === "DEACTIVATED") {
      const vInfo = A.verificationStates[org.verificationState] || A.verificationStates.SUSPENDED;
      return { ok: false, html: `<section class="section"><div class="container"><div class="card"><span class="badge badge-danger" style="margin-bottom:8px;">${esc(vInfo.label)}</span><h1 style="margin:0 0 8px;font-size:22px;">Buyer Workspace Locked</h1><p style="color:var(--color-text-secondary);">${esc(vInfo.summary)}</p><a href="#/org/verification" class="btn btn-primary btn-sm">Go to Organization Remediation Console</a></div></div></section>` };
    }
    const caps = getCaps(org);
    const capAllowed = org.capability === "BUYER" || org.capability === "BOTH";
    if (!capAllowed || !caps.isBuyerRole) {
      return { ok: false, html: `<section class="section"><div class="container"><div class="card auth-shell"><span class="badge badge-danger" style="margin-bottom:8px;">Access Control Boundary (403)</span><h1 style="margin:0 0 8px;font-size:22px;">403 — Access Denied</h1><p style="color:var(--color-text-secondary);">${caps.isOrgAdmin && !caps.isBuyerRole ? "ORG_ADMIN does not grant confidential RFQ/quotation access without an explicit operational Buyer role." : "Your active organization capability or assigned role does not cover the Buyer Workspace."}</p><div style="display:flex;gap:8px;flex-wrap:wrap;"><a href="#/org/verification" class="btn btn-primary btn-sm">Org Governance Console</a><a href="#/suppliers" class="btn btn-secondary btn-sm">Public Directory</a></div></div></div></section>` };
    }
    return { ok: true, org, caps, vInfo: A.verificationStates[org.verificationState] || A.verificationStates.VERIFICATION_PENDING };
  }

  function renderShell(activePath, breadcrumb, title, actionHtml, innerHtml, ctx) {
    const { org, caps, vInfo } = ctx;
    const session = window.AUTH_FLOWS.authState.session;
    const rfqCount = getAuthorizedRfqs(session, caps).length;
    const savedCount = (isEmptyOrg(session) || !caps.viewSavedLists) ? 0 : (wsState.savedSuppliers.length + wsState.savedOfferings.length);
    const notifCount = getAuthorizedNotifs(session, caps).length;

    const links = [
      { group: "Overview", items: [{ href: "#/buyer/dashboard", key: "/buyer/dashboard", label: "Dashboard" }] },
      { group: "Industrial Discovery", items: [
        { href: "#/buyer/suppliers", key: "/buyer/suppliers", label: "Supplier Discovery" },
        { href: "#/buyer/products", key: "/buyer/products", label: "Products & Services" },
        { href: "#/buyer/saved-lists", key: "/buyer/saved-lists", label: "Saved Lists", badge: savedCount }
      ]},
      { group: "Procurement", items: [
        { href: "#/buyer/rfqs", key: "/buyer/rfqs", label: "My RFQs", badge: rfqCount },
        { href: "#/buyer/rfqs/RFQ-2026-014/qa", key: "/buyer/rfqs/RFQ-2026-014/qa", label: "Clarifications" },
        ...(caps.canTechEval || caps.canViewComm ? [{ href: caps.canTechEval ? "#/buyer/rfqs/RFQ-2026-012/tech-eval" : "#/buyer/rfqs/RFQ-2026-012/commercial", key: "/eval", label: caps.canTechEval && !caps.canViewComm ? "Tech Evaluation" : "Evaluation" }] : []),
        ...(caps.canSelectAward ? [{ href: "#/buyer/rfqs/RFQ-2026-011/award", key: "/award", label: "Shortlist & Award" }] : [])
      ]},
      { group: "Operations", items: [
        { href: "#/buyer/notifications", key: "/buyer/notifications", label: "Notifications", badge: notifCount },
        ...(caps.canExport ? [{ href: "#/buyer/exports", key: "/buyer/exports", label: "Reports & Exports" }] : []),
        ...(caps.isOrgAdmin ? [{ href: "#/org/verification", key: "/org/verification", label: "Organization Settings" }] : [])
      ]}
    ];

    const verifyBanner = !vInfo.publishAllowed
      ? `<div class="alert alert-warning" style="margin-bottom:16px;"><span><strong>${esc(vInfo.label)}:</strong> ${esc(vInfo.summary)} <a href="#/org/verification"><strong>Manage Verification →</strong></a></span></div>`
      : "";

    return `
      <section class="section-tight"><div class="container">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
          <div style="font-size:12px;color:var(--color-text-secondary);"><a href="#/buyer/dashboard">Buyer Workspace</a> &gt; ${breadcrumb}</div>
          <button type="button" id="buyer-sidebar-toggle" class="btn btn-secondary btn-sm buyer-menu-toggle" aria-expanded="${wsState.sidebarOpen ? "true" : "false"}" aria-controls="buyer-sidebar-nav">Buyer Menu</button>
        </div>

        <div class="buyer-shell">
          <aside id="buyer-sidebar-nav" class="buyer-sidebar ${wsState.sidebarOpen ? "open" : ""}" aria-label="Buyer Workspace Navigation">
            <div style="padding:8px 10px 10px;border-bottom:1px solid var(--color-border-subtle);margin-bottom:6px;">
              <div style="font-size:13px;font-weight:700;color:var(--color-brand-primary);">${esc(org.displayName)}</div>
              <div style="font-size:11px;color:var(--color-text-muted);">Buyer Workspace • Synthetic</div>
            </div>
            ${links.map((g) => `
              <div class="buyer-nav-group">${g.group}</div>
              ${g.items.map((it) => `
                <a href="${it.href}" class="buyer-nav-link ${activePath === it.key ? "active" : ""}">
                  <span>${it.label}</span>
                  ${it.badge !== undefined ? `<span class="badge badge-declared" style="padding:1px 6px;font-size:11px;">${it.badge}</span>` : ""}
                </a>`).join("")}
            `).join("")}
          </aside>

          <div style="min-width:0;">
            ${verifyBanner}
            <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
              <div>
                <h1 style="margin:0 0 4px;font-size:24px;">${esc(title)}</h1>
                <div style="font-size:12px;color:var(--color-text-secondary);">Active Role(s): <span class="mono">${esc(caps.roleSummary)}</span></div>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">${actionHtml}</div>
            </div>
            ${innerHtml}
          </div>
        </div>
      </div></section>`;
  }

  function renderDashboard(ctx) {
    const session = window.AUTH_FLOWS.authState.session;
    const { org, caps, vInfo } = ctx;
    const empty = isEmptyOrg(session);
    const rfqs = getAuthorizedRfqs(session, caps);
    const activeCount = rfqs.filter((r) => r.status === "PUBLISHED").length;
    const draftCount = rfqs.filter((r) => r.status === "DRAFT").length;
    const closingCount = rfqs.filter((r) => isClosingSoon(r)).length;
    const evalCount = rfqs.filter((r) => {
      if (r.status !== "EXPIRED" && r.status !== "UNDER_EVALUATION") return false;
      if (r.sealed && !r.sealedContentDisclosedAt) return caps.canTechEval || caps.viewComm;
      return true;
    }).length;
    const tasks = getAuthorizedTasks(session, caps);
    const notifs = getAuthorizedNotifs(session, caps);

    // B05: Draft creation allowed when org active even if VERIFICATION_PENDING/CORRECTION_REQUIRED; Live publish/invite gated on BASIC_VERIFIED
    const createBtn = caps.createDraft
      ? (vInfo.publishAllowed
          ? `<a href="#/buyer/rfqs/new" class="btn btn-primary">+ Post a Requirement</a>`
          : `<a href="#/buyer/rfqs/new" class="btn btn-secondary">+ Draft RFQ (Publish Gated)</a>`)
      : `<span class="badge badge-declared">Read-Only RFQ Creation</span>`;

    const kpis = `
      <div class="kpi-grid">
        <a href="#/buyer/rfqs" class="kpi-card" style="text-decoration:none;color:inherit;"><div class="kpi-label">Active RFQs</div><div class="kpi-value">${activeCount}</div><div class="kpi-sub">Published (IST clock)</div></a>
        ${caps.createDraft || caps.finalizeAndClose ? `<a href="#/buyer/rfqs" class="kpi-card" style="text-decoration:none;color:inherit;"><div class="kpi-label">Draft Inquiries</div><div class="kpi-value">${draftCount}</div><div class="kpi-sub">${caps.createDraft ? "Authorized drafts" : "Read-only draft status"}</div></a>` : `<a href="#/buyer/saved-lists" class="kpi-card" style="text-decoration:none;color:inherit;"><div class="kpi-label">Saved Suppliers</div><div class="kpi-value">${empty ? 0 : wsState.savedSuppliers.length}</div><div class="kpi-sub">Org-private bookmarks</div></a>`}
        <a href="#/buyer/rfqs" class="kpi-card" style="text-decoration:none;color:inherit;"><div class="kpi-label">Closing Soon (≤7d)</div><div class="kpi-value">${closingCount}</div><div class="kpi-sub">Future deadlines only (IST)</div></a>
        <a href="#/buyer/rfqs" class="kpi-card" style="text-decoration:none;color:inherit;"><div class="kpi-label">Awaiting Evaluation</div><div class="kpi-value">${evalCount}</div><div class="kpi-sub">${caps.canTechEval && !caps.viewComm ? "Technical queue only" : "Authorized queue"}</div></a>
      </div>`;

    const totalRfqs = Math.max(1, rfqs.length);
    const pct = (n) => ((n / totalRfqs) * 100).toFixed(1) + "%";
    const closedCount = rfqs.filter((r) => r.status === "CLOSED" || r.status === "CLOSED_WITHOUT_AWARD" || r.status === "CANCELLED").length;
    const lifecycleVisual = `
      <div class="card" style="margin-bottom:18px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <h2 style="margin:0;font-size:15px;">Requirement Status</h2>
          <span style="font-size:11px;color:var(--color-text-muted);">${rfqs.length} authorized record(s) — zero fabricated spend/savings</span>
        </div>
        <div class="lifecycle-bar" role="img" aria-label="RFQ lifecycle distribution: ${activeCount} Published, ${draftCount} Draft, ${evalCount} Under Evaluation or Expired, ${closedCount} Terminal">
          <div class="lifecycle-seg" style="width:${pct(activeCount)};background:#0E7490;" title="Published: ${activeCount}"></div>
          <div class="lifecycle-seg" style="width:${pct(evalCount)};background:#B45309;" title="Awaiting Evaluation / Expired: ${evalCount}"></div>
          <div class="lifecycle-seg" style="width:${pct(draftCount)};background:#64748B;" title="Draft: ${draftCount}"></div>
          <div class="lifecycle-seg" style="width:${pct(closedCount)};background:#047857;" title="Closed / Terminal: ${closedCount}"></div>
        </div>
        <div style="display:flex;gap:14px;flex-wrap:wrap;font-size:11px;color:var(--color-text-secondary);">
          <span><strong style="color:#0E7490;">●</strong> Published (${activeCount})</span>
          <span><strong style="color:#B45309;">●</strong> Evaluation / Closed Sub. (${evalCount})</span>
          <span><strong style="color:#64748B;">●</strong> Draft (${draftCount})</span>
          <span><strong style="color:#047857;">●</strong> Terminal (${closedCount})</span>
        </div>
      </div>`;

    const body = empty
      ? `<div class="card">
           <h2 style="margin:0 0 8px;font-size:18px;">Welcome to Your New Buyer Workspace</h2>
           <p style="color:var(--color-text-secondary);font-size:13px;">Your verified workspace is ready. Start by discovering industrial suppliers, bookmarking equipment &amp; services, or preparing your first structured RFQ.</p>
           <div style="display:flex;gap:10px;flex-wrap:wrap;">
             <a href="#/buyer/rfqs/new" class="btn btn-primary btn-sm">+ Create First RFQ</a>
             <a href="#/buyer/suppliers" class="btn btn-secondary btn-sm">Discover Suppliers</a>
             <a href="#/buyer/products" class="btn btn-secondary btn-sm">Browse Catalog</a>
           </div>
         </div>`
      : `${kpis}${lifecycleVisual}
         <div class="grid grid-2" style="margin-bottom:20px;">
           <div class="card">
             <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
               <h2 style="margin:0;font-size:16px;">Priority RFQs</h2>
               <a href="#/buyer/rfqs" style="font-size:12px;">View All →</a>
             </div>
             <div style="display:grid;gap:10px;">
               ${rfqs.slice(0, 4).map((r) => `
                 <div style="padding:10px;border:1px solid var(--color-border-subtle);border-radius:var(--radius-md);display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center;">
                   <div style="min-width:0;">
                     <div class="mono" style="color:var(--color-accent-interactive);">${esc(r.id)} • ${esc(r.typeLabel)}</div>
                     <div style="font-weight:600;font-size:13px;">${esc(r.title)}</div>
                     <div style="font-size:11px;color:var(--color-text-muted);">${esc(r.deadlineLabel)}</div>
                   </div>
                   <span class="badge ${B.rfqStatusMeta[r.status].badge}">${esc(B.rfqStatusMeta[r.status].label)}</span>
                 </div>`).join("")}
             </div>
           </div>

           <div style="display:grid;gap:16px;">
             <div class="card">
               <h2 style="margin:0 0 10px;font-size:16px;">Pending Procurement Tasks (${tasks.length})</h2>
               ${tasks.length === 0
                 ? `<p style="margin:0;font-size:13px;color:var(--color-text-secondary);">No pending tasks assigned to your current role.</p>`
                 : `<div style="display:grid;gap:8px;">${tasks.map((t) => `<a href="${t.target}" style="display:block;padding:9px 10px;border:1px solid var(--color-border-subtle);border-radius:var(--radius-md);color:inherit;text-decoration:none;"><strong style="font-size:13px;color:var(--color-brand-primary);">${esc(t.rfqId)}:</strong> <span style="font-size:12px;color:var(--color-text-secondary);">${esc(t.title)}</span><div style="font-size:11px;color:var(--color-text-muted);margin-top:2px;">Due: ${esc(t.due)}</div></a>`).join("")}</div>`}
             </div>
             <div class="card">
               <h2 style="margin:0 0 10px;font-size:16px;">Authorized Notifications</h2>
               <ul style="margin:0;padding-left:18px;font-size:12px;color:var(--color-text-secondary);display:grid;gap:6px;">
                 ${notifs.map((n) => `<li><strong>${esc(n.date)}:</strong> ${esc(n.text)}</li>`).join("")}
               </ul>
             </div>
           </div>
         </div>
         <div class="alert alert-info" style="margin-bottom:0;">
           <span><strong>Core Procurement Scope:</strong> Active MVP supports <strong>Type 1 (Industrial Supply)</strong> and <strong>Type 2A (Basic Structured Services)</strong> — <em>Complete Scope Only</em> default. Linked Supply+Service, Advanced Services, EPS, and EPC remain planned future roadmap items.</span>
         </div>`;

    return renderShell("/buyer/dashboard", "Dashboard", `Welcome, ${session.user.name} — ${org.displayName}`, createBtn, body, ctx);
  }

  function renderRfqOverview(ctx) {
    const session = window.AUTH_FLOWS.authState.session;
    const f = wsState.rfqFilters;
    let items = getAuthorizedRfqs(session, ctx.caps).filter((r) => {
      if (f.q && !(r.id + r.title + r.categoryLabel).toLowerCase().includes(f.q.toLowerCase())) return false;
      if (f.status && r.status !== f.status) return false;
      if (f.type && r.type !== f.type) return false;
      if (f.category && r.category !== f.category) return false;
      return true;
    });
    if (f.sort === "id") items.sort((a, b) => a.id.localeCompare(b.id));
    else if (f.sort === "updated") items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    else items.sort((a, b) => a.deadline.localeCompare(b.deadline));

    const totalPages = Math.max(1, Math.ceil(items.length / wsState.pageSize));
    if (f.page > totalPages) f.page = 1;
    const paged = items.slice((f.page - 1) * wsState.pageSize, f.page * wsState.pageSize);
    const { caps } = ctx;

    const actionBtn = caps.canCreateRfq ? `<a href="#/buyer/rfqs/new" class="btn btn-primary btn-sm">+ Create RFQ (Phase 3.7)</a>` : "";
    const body = `
      <div class="card" style="margin-bottom:16px;">
        <div class="grid grid-4" style="gap:10px;">
          <div><label class="label" for="brfq-q">Search ID / Title</label><input id="brfq-q" class="input" value="${esc(f.q)}" placeholder="e.g., RFQ-2026-014" /></div>
          <div><label class="label" for="brfq-status">Lifecycle Status</label>
            <select id="brfq-status"><option value="">All 7 States</option>${Object.keys(B.rfqStatusMeta).map((k) => `<option value="${k}" ${f.status === k ? "selected" : ""}>${esc(B.rfqStatusMeta[k].label)}</option>`).join("")}</select>
          </div>
          <div><label class="label" for="brfq-type">Requirement Type</label>
            <select id="brfq-type"><option value="">All Requirement Types</option><option value="SUPPLY" ${f.type === "SUPPLY" ? "selected" : ""}>Products</option><option value="SERVICE_BASIC" ${f.type === "SERVICE_BASIC" ? "selected" : ""}>Services</option></select>
          </div>
          <div><label class="label" for="brfq-sort">Sort By</label>
            <select id="brfq-sort"><option value="deadline" ${f.sort === "deadline" ? "selected" : ""}>Deadline</option><option value="id" ${f.sort === "id" ? "selected" : ""}>RFQ ID</option><option value="updated" ${f.sort === "updated" ? "selected" : ""}>Recently Updated</option></select>
          </div>
        </div>
        <div style="margin-top:10px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;align-items:center;">
          <span style="font-size:12px;color:var(--color-text-secondary);">Showing <strong>${paged.length}</strong> of <strong>${items.length}</strong> inquiries</span>
          <button type="button" id="brfq-reset" class="btn btn-secondary btn-sm">Clear Filters</button>
        </div>
      </div>

      ${paged.length === 0
        ? `<div class="card"><h3 style="margin-top:0;">No Matching RFQs</h3><p style="color:var(--color-text-secondary);font-size:13px;">Adjust your filters or create a new structured inquiry.</p></div>`
        : `<div class="table-wrap"><table>
             <thead><tr><th>RFQ ID</th><th>Inquiry Title &amp; Policy</th><th>Type</th><th>Status</th><th>Deadline</th><th>Authorized Actions</th></tr></thead>
             <tbody>
               ${paged.map((r) => `
                 <tr>
                   <td class="mono" style="white-space:nowrap;">${esc(r.id)}</td>
                   <td><div style="font-weight:600;">${esc(r.title)}</div><div style="font-size:11px;color:var(--color-text-muted);">${esc(r.awardMode)} • ${esc(sealedStateLabel(r))}</div></td>
                   <td style="white-space:nowrap;"><span class="badge ${r.type === "SERVICE_BASIC" ? "badge-info" : "badge-declared"}">${esc(r.typeLabel)}</span></td>
                   <td style="white-space:nowrap;"><span class="badge ${B.rfqStatusMeta[r.status].badge}">${esc(B.rfqStatusMeta[r.status].label)}</span></td>
                   <td style="font-size:12px;white-space:nowrap;">${esc(r.deadlineLabel)}</td>
                   <td>
                     <div style="display:flex;gap:4px;flex-wrap:wrap;">
                       <a href="#/buyer/rfqs/${esc(r.id)}/qa" class="btn btn-secondary btn-sm" style="min-height:28px;padding:2px 8px;font-size:11px;">Q&amp;A</a>
                       ${caps.canTechEval ? `<a href="#/buyer/rfqs/${esc(r.id)}/tech-eval" class="btn btn-secondary btn-sm" style="min-height:28px;padding:2px 8px;font-size:11px;">Tech Eval</a>` : ""}
                       ${caps.canViewComm ? `<a href="#/buyer/rfqs/${esc(r.id)}/commercial" class="btn btn-secondary btn-sm" style="min-height:28px;padding:2px 8px;font-size:11px;">Comm Matrix</a>` : ""}
                       ${caps.canSelectAward ? `<a href="#/buyer/rfqs/${esc(r.id)}/award" class="btn btn-primary btn-sm" style="min-height:28px;padding:2px 8px;font-size:11px;">Award</a>` : ""}
                     </div>
                   </td>
                 </tr>`).join("")}
             </tbody>
           </table></div>`}

      <div style="margin-top:14px;display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:12px;color:var(--color-text-secondary);">Page ${f.page} of ${totalPages}</span>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn btn-secondary btn-sm" data-brfq-page="${f.page - 1}" ${f.page <= 1 ? "disabled" : ""}>← Previous</button>
          <button type="button" class="btn btn-secondary btn-sm" data-brfq-page="${f.page + 1}" ${f.page >= totalPages ? "disabled" : ""}>Next →</button>
        </div>
      </div>`;
    return renderShell("/buyer/rfqs", "My RFQs", "RFQ Management Overview", actionBtn, body, ctx);
  }

  function renderBuyerSuppliers(ctx) {
    const f = wsState.supFilters;
    const list = D.suppliers.filter((s) => {
      if (f.q && !(s.name + s.overview + s.city).toLowerCase().includes(f.q.toLowerCase())) return false;
      if (f.category && !s.categories.includes(f.category)) return false;
      if (f.state && s.state !== f.state) return false;
      if (f.certOnly && !s.hasValidCert) return false;
      return true;
    });
    const body = `
      <div class="card" style="margin-bottom:16px;">
        <div class="grid grid-4" style="gap:10px;">
          <div><label class="label" for="bsup-q">Keyword / City</label><input id="bsup-q" class="input" value="${esc(f.q)}" placeholder="e.g., Valves, Pune" /></div>
          <div><label class="label" for="bsup-cat">Category</label><select id="bsup-cat"><option value="">All Categories</option>${D.categories.map((c) => `<option value="${c.slug}" ${f.category === c.slug ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></div>
          <div><label class="label" for="bsup-state">State</label><select id="bsup-state"><option value="">All States</option><option ${f.state === "Maharashtra" ? "selected" : ""}>Maharashtra</option><option ${f.state === "Gujarat" ? "selected" : ""}>Gujarat</option><option ${f.state === "Tamil Nadu" ? "selected" : ""}>Tamil Nadu</option></select></div>
          <div style="display:flex;align-items:flex-end;"><label style="display:flex;gap:8px;align-items:center;font-size:13px;cursor:pointer;min-height:40px;"><input id="bsup-cert" type="checkbox" ${f.certOnly ? "checked" : ""} /> Valid Cert Only</label></div>
        </div>
      </div>
      <div class="grid grid-2">
        ${list.map((s) => {
          const saved = wsState.savedSuppliers.includes(s.slug);
          return `<div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
              <span class="badge badge-demo">Sample Demo — Not Live Verification</span>
              <span class="badge ${s.hasValidCert ? "badge-success" : "badge-declared"}">${esc(s.certSummary)}</span>
            </div>
            <h3 style="margin:0 0 4px;font-size:16px;"><a href="#/suppliers/${esc(s.slug)}">${esc(s.name)}</a></h3>
            <div style="font-size:12px;color:var(--color-text-secondary);margin-bottom:8px;">${esc(s.city)}, ${esc(s.state)} • ${esc(s.classification)} • Confirmed ${esc(s.profileConfirmedAt)}</div>
            <p style="font-size:13px;color:var(--color-text-secondary);margin:0 0 12px;">${esc(s.overview)}</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              ${ctx.caps.canManageSaved ? `<button type="button" class="btn ${saved ? "btn-accent" : "btn-secondary"} btn-sm" data-save-sup="${esc(s.slug)}">${saved ? "✓ Saved" : "+ Save Supplier"}</button>` : ""}
              <a href="#/suppliers/${esc(s.slug)}" class="btn btn-secondary btn-sm">View Profile</a>
              ${ctx.caps.canPublish ? `<a href="#/buyer/rfqs/new" class="btn btn-primary btn-sm">Invite to RFQ</a>` : ""}
            </div>
          </div>`;
        }).join("")}
      </div>`;
    return renderShell("/buyer/suppliers", "Supplier Discovery", "Authenticated Supplier Discovery", `<a href="#/buyer/saved-lists" class="btn btn-secondary btn-sm">Saved Lists (${wsState.savedSuppliers.length})</a>`, body, ctx);
  }

  function renderBuyerProducts(ctx) {
    const body = `
      <div class="grid grid-2">
        ${D.offerings.map((o) => {
          const saved = wsState.savedOfferings.includes(o.slug);
          return `<div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
              <span class="badge badge-demo">Sample Demo — Not Live Verification</span>
              <span class="badge ${o.offeringType === "SERVICE_BASIC" ? "badge-info" : "badge-declared"}">${o.offeringType === "SERVICE_BASIC" ? "Type 2A Service" : "Type 1 Supply"}</span>
            </div>
            <h3 style="margin:0 0 4px;font-size:16px;"><a href="#/products/${esc(o.slug)}">${esc(o.title)}</a></h3>
            <div class="mono" style="color:var(--color-text-secondary);margin-bottom:8px;">${esc(o.code)} • ${esc(o.supplierName)}</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              ${ctx.caps.canManageSaved ? `<button type="button" class="btn ${saved ? "btn-accent" : "btn-secondary"} btn-sm" data-save-off="${esc(o.slug)}">${saved ? "✓ Saved" : "+ Save Item"}</button>` : ""}
              <a href="#/products/${esc(o.slug)}" class="btn btn-secondary btn-sm">View Specs</a>
            </div>
          </div>`;
        }).join("")}
      </div>`;
    return renderShell("/buyer/products", "Products & Services", "Catalog Discovery for Buyers", `<a href="#/buyer/saved-lists" class="btn btn-secondary btn-sm">Saved Items (${wsState.savedOfferings.length})</a>`, body, ctx);
  }

  function renderSavedLists(ctx) {
    const empty = isEmptyOrg(window.AUTH_FLOWS.authState.session);
    const supItems = empty ? [] : D.suppliers.filter((s) => wsState.savedSuppliers.includes(s.slug));
    const offItems = empty ? [] : D.offerings.filter((o) => wsState.savedOfferings.includes(o.slug));
    const body = `
      <div class="alert alert-info">Org-private bookmark lists for rapid re-sourcing—<strong>distinct from formal enterprise Approved Vendor Lists (AVLs)</strong>.</div>
      <div class="tabs" role="tablist">
        <button type="button" class="tab-btn ${wsState.savedTab === "suppliers" ? "active" : ""}" data-bsaved-tab="suppliers">Saved Suppliers (${supItems.length})</button>
        <button type="button" class="tab-btn ${wsState.savedTab === "offerings" ? "active" : ""}" data-bsaved-tab="offerings">Saved Products &amp; Services (${offItems.length})</button>
      </div>
      ${wsState.savedTab === "suppliers"
        ? (supItems.length === 0 ? `<div class="card"><p style="margin:0;color:var(--color-text-secondary);">No saved suppliers yet. Browse Supplier Discovery to bookmark relevant organizations.</p></div>` : `<div class="grid grid-2">${supItems.map((s) => `<div class="card"><h3 style="margin:0 0 4px;">${esc(s.name)}</h3><div style="font-size:12px;color:var(--color-text-secondary);margin-bottom:10px;">${esc(s.city)}, ${esc(s.state)} • Confirmed ${esc(s.profileConfirmedAt)}</div><div style="display:flex;gap:8px;flex-wrap:wrap;"><a href="#/suppliers/${esc(s.slug)}" class="btn btn-secondary btn-sm">Profile</a>${ctx.caps.canManageSaved ? `<button type="button" class="btn btn-secondary btn-sm" data-save-sup="${esc(s.slug)}">Remove</button>` : ""}</div></div>`).join("")}</div>`)
        : (offItems.length === 0 ? `<div class="card"><p style="margin:0;color:var(--color-text-secondary);">No saved products or services yet.</p></div>` : `<div class="grid grid-2">${offItems.map((o) => `<div class="card"><h3 style="margin:0 0 4px;">${esc(o.title)}</h3><div class="mono" style="color:var(--color-text-secondary);margin-bottom:10px;">${esc(o.code)}</div><div style="display:flex;gap:8px;flex-wrap:wrap;"><a href="#/products/${esc(o.slug)}" class="btn btn-secondary btn-sm">Specs</a>${ctx.caps.canManageSaved ? `<button type="button" class="btn btn-secondary btn-sm" data-save-off="${esc(o.slug)}">Remove</button>` : ""}</div></div>`).join("")}</div>`)}`;
    return renderShell("/buyer/saved-lists", "Saved Lists", "Saved Suppliers & Offerings", "", body, ctx);
  }

  function renderPlaceholder(activePath, title, msg, ctx) {
    const body = `<div class="card"><span class="badge badge-info" style="margin-bottom:8px;">Phase 3.7 Procurement Interface Placeholder</span><h2 style="margin:0 0 8px;font-size:18px;">${esc(title)}</h2><p style="color:var(--color-text-secondary);font-size:13px;">${esc(msg)}</p><a href="#/buyer/rfqs" class="btn btn-secondary btn-sm">← Back to My RFQs</a></div>`;
    return renderShell(activePath, esc(title), title, "", body, ctx);
  }

  function route(path) {
    if (!path.startsWith("/buyer/")) return null;
    const guard = guardBuyerAccess(window.AUTH_FLOWS?.authState?.session);
    if (!guard.ok) return guard.html;
    const { caps } = guard;

    if (path === "/buyer/dashboard") return renderDashboard(guard);
    if (path === "/buyer/rfqs") return renderRfqOverview(guard);
    if (path === "/buyer/suppliers") return renderBuyerSuppliers(guard);
    if (path === "/buyer/products") return renderBuyerProducts(guard);
    if (path === "/buyer/saved-lists") return renderSavedLists(guard);
    if (path === "/buyer/notifications") {
      const notifs = getAuthorizedNotifs(window.AUTH_FLOWS.authState.session, caps);
      return renderShell("/buyer/notifications", "Notifications", "Transactional Alerts (MVP 0.1–0.4 Preview)", `<span class="badge badge-info">Full Notification Center: MVP 0.5 (M25)</span>`, `<div class="alert alert-info" style="margin-bottom:14px;">Essential transactional alerts are active from MVP 0.1–0.4 (redacted of rival rates &amp; private notes). The persistent in-app Notification Center &amp; preference matrix (M25) remain scoped for <strong>MVP 0.5</strong>.</div><div class="card">${notifs.length ? `<ul style="margin:0;padding-left:18px;display:grid;gap:8px;">${notifs.map((n) => `<li><strong>${esc(n.date)}:</strong> ${esc(n.text)}</li>`).join("")}</ul>` : `<p style="margin:0;">No notifications.</p>`}</div>`, guard);
    }
    if (path === "/buyer/exports") {
      if (!caps.canExport) return renderShell("/buyer/exports", "Exports", "403 — Export Restricted", "", `<div class="alert alert-danger">Commercial exports require authorized commercial/selection permissions. Technical-only evaluators and ORG_ADMIN-only accounts are denied.</div>`, guard);
      return renderShell("/buyer/exports", "Reports & Exports", "Authorized Comparison Exports", "", `<div class="table-wrap"><table><thead><tr><th>Export ID</th><th>RFQ</th><th>Format</th><th>Generated</th><th>Note</th></tr></thead><tbody>${B.exportsHistory.map((e) => `<tr><td class="mono">${esc(e.id)}</td><td class="mono">${esc(e.rfqId)}</td><td>${esc(e.format)}</td><td>${esc(e.generatedAt)}</td><td>${esc(e.note)}</td></tr>`).join("")}</tbody></table></div>`, guard);
    }
    if (path === "/buyer/rfqs/new") {
      if (window.PROC_FLOWS) return renderShell("/buyer/rfqs", "Create RFQ", "Adaptive Industrial Inquiry Builder", "", window.PROC_FLOWS.renderBuyerRfqBuilder(guard), guard);
      return renderPlaceholder("/buyer/rfqs", "Adaptive RFQ Builder (Type 1 & Type 2A)", "Scheduled for Phase 3.7.", guard);
    }
    if (path.endsWith("/tech-eval")) {
      if (!caps.canTechEval) return `<section class="section"><div class="container"><div class="card auth-shell"><span class="badge badge-danger">403 — Role Restricted</span><h1>Technical Evaluation Denied</h1><p>Commercial-only or admin-only roles cannot modify technical evaluations.</p><a href="#/buyer/rfqs" class="btn btn-primary btn-sm">Back to RFQs</a></div></div></section>`;
      const rfqId = path.split("/")[3] || "RFQ-2026-012";
      if (window.PROC_FLOWS) return renderShell("/eval", `${esc(rfqId)} > Tech Evaluation`, `Technical Evaluation — ${rfqId}`, "", window.PROC_FLOWS.renderBuyerTechEval(rfqId, guard), guard);
      return renderPlaceholder("/eval", "Isolated Technical Evaluation", "Scheduled for Phase 3.7.", guard);
    }
    if (path.endsWith("/commercial")) {
      if (!caps.canViewComm) return `<section class="section"><div class="container"><div class="card auth-shell"><span class="badge badge-danger">403 — Commercial Confidentiality</span><h1>Commercial Comparison Denied</h1><p>Technical Evaluators do not receive commercial quotation totals, unit rates, or comparison exports.</p><a href="#/buyer/rfqs" class="btn btn-primary btn-sm">Back to RFQs</a></div></div></section>`;
      const rfqId = path.split("/")[3] || "RFQ-2026-012";
      if (window.PROC_FLOWS) return renderShell("/eval", `${esc(rfqId)} > Commercial Matrix`, `Commercial Evaluation — ${rfqId}`, "", window.PROC_FLOWS.renderBuyerCommercial(rfqId, guard), guard);
      return renderPlaceholder("/eval", "Equivalent-Coverage Commercial Matrix", "Scheduled for Phase 3.7.", guard);
    }
    if (path.endsWith("/award")) {
      if (!caps.canSelectAward) return `<section class="section"><div class="container"><div class="card auth-shell"><span class="badge badge-danger">403 — Selection Authority Required</span><h1>Supplier Selection &amp; Closure Denied</h1><p>Final award selection requires BUYER_SELECTION_LEAD, BUYER_PURCHASE_MANAGER, or BUYER_SOLO_COMPLETE permission.</p><a href="#/buyer/rfqs" class="btn btn-primary btn-sm">Back to RFQs</a></div></div></section>`;
      const rfqId = path.split("/")[3] || "RFQ-2026-011";
      if (window.PROC_FLOWS) return renderShell("/award", `${esc(rfqId)} > Award & Selection`, `Award & Atomic Closure — ${rfqId}`, "", window.PROC_FLOWS.renderBuyerAward(rfqId, guard), guard);
      return renderPlaceholder("/award", "Atomic Supplier Selection & Closure", "Scheduled for Phase 3.7.", guard);
    }
    if (path.endsWith("/qa")) {
      const rfqId = path.split("/")[3] || "RFQ-2026-014";
      if (window.PROC_FLOWS) return renderShell("/buyer/rfqs", `${esc(rfqId)} > Clarifications`, `Clarifications — ${rfqId}`, "", window.PROC_FLOWS.renderBuyerQa(rfqId, guard), guard);
      return renderPlaceholder("/buyer/rfqs", "RFQ Clarifications (Private & Anonymized Broadcast)", "Scheduled for Phase 3.7.", guard);
    }
    if (/^\/buyer\/rfqs\/[^/]+$/.test(path)) {
      const rfqId = path.split("/")[3];
      if (window.PROC_FLOWS) return renderShell("/buyer/rfqs", esc(rfqId), `RFQ Workspace — ${rfqId}`, "", window.PROC_FLOWS.renderBuyerRfqDetail(rfqId, guard), guard);
    }
    return renderDashboard(guard);
  }

  function toggleSavedSupplier(slug) {
    const guard = guardBuyerAccess(window.AUTH_FLOWS?.authState?.session);
    if (!guard.ok || !guard.caps.manageSavedLists) return { ok: false, error: "403_SAVED_LIST_WRITE_DENIED" };
    wsState.savedSuppliers = wsState.savedSuppliers.includes(slug) ? wsState.savedSuppliers.filter((x) => x !== slug) : [...wsState.savedSuppliers, slug];
    return { ok: true, saved: wsState.savedSuppliers.includes(slug) };
  }

  function toggleSavedOffering(slug) {
    const guard = guardBuyerAccess(window.AUTH_FLOWS?.authState?.session);
    if (!guard.ok || !guard.caps.manageSavedLists) return { ok: false, error: "403_SAVED_LIST_WRITE_DENIED" };
    wsState.savedOfferings = wsState.savedOfferings.includes(slug) ? wsState.savedOfferings.filter((x) => x !== slug) : [...wsState.savedOfferings, slug];
    return { ok: true, saved: wsState.savedOfferings.includes(slug) };
  }

  function bindHandlers(rerender) {
    const sbToggle = document.getElementById("buyer-sidebar-toggle");
    if (sbToggle) sbToggle.onclick = () => { wsState.sidebarOpen = !wsState.sidebarOpen; rerender(); };

    const bindRfq = (id, key) => { const el = document.getElementById(id); if (el) el.onchange = el.oninput = () => { wsState.rfqFilters[key] = el.value; wsState.rfqFilters.page = 1; rerender(); }; };
    bindRfq("brfq-q", "q"); bindRfq("brfq-status", "status"); bindRfq("brfq-type", "type"); bindRfq("brfq-sort", "sort");
    const brfqReset = document.getElementById("brfq-reset");
    if (brfqReset) brfqReset.onclick = () => { wsState.rfqFilters = { q: "", status: "", type: "", category: "", sort: "deadline", page: 1 }; rerender(); };
    document.querySelectorAll("[data-brfq-page]").forEach((b) => { b.onclick = () => { wsState.rfqFilters.page = Number(b.getAttribute("data-brfq-page")); rerender(); }; });

    const bindSup = (id, key, chk = false) => { const el = document.getElementById(id); if (el) el.onchange = el.oninput = () => { wsState.supFilters[key] = chk ? el.checked : el.value; rerender(); }; };
    bindSup("bsup-q", "q"); bindSup("bsup-cat", "category"); bindSup("bsup-state", "state"); bindSup("bsup-cert", "certOnly", true);

    document.querySelectorAll("[data-save-sup]").forEach((b) => {
      b.onclick = () => { toggleSavedSupplier(b.getAttribute("data-save-sup")); rerender(); };
    });
    document.querySelectorAll("[data-save-off]").forEach((b) => {
      b.onclick = () => { toggleSavedOffering(b.getAttribute("data-save-off")); rerender(); };
    });
    document.querySelectorAll("[data-bsaved-tab]").forEach((b) => { b.onclick = () => { wsState.savedTab = b.getAttribute("data-bsaved-tab"); rerender(); }; });
  }

  window.BUYER_WS = { route, bindHandlers, resetBuyerState, isClosingSoon, sealedStateLabel, toggleSavedSupplier, toggleSavedOffering, getCaps };
})();
