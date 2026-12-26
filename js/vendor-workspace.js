/* Phase 3.6 Authenticated Vendor Workspace Prototype */
/* Static client simulation only — unauthorized role fields & revoked RFQ details are suppressed from rendered HTML. */

(function () {
  const V = window.SYNTHETIC_VENDOR;
  const D = window.SYNTHETIC_DATA;
  const A = window.SYNTHETIC_AUTH;
  const REF_NOW_MS = Date.parse(V.referenceClockIso || "2026-12-13T10:00:00+05:30");
  const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

  function esc(str) {
    return String(str ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[m]));
  }

  const wsState = {
    sidebarOpen: false,
    feedTab: "all",
    savedOpps: [...V.defaultSavedOpps],
    feedFilters: { q: "", category: "", type: "", region: "", sort: "relevance", page: 1 },
    pageSize: 3,
    confirmedSignals: {}
  };

  function resetVendorState() {
    wsState.feedTab = "all";
    wsState.savedOpps = [...V.defaultSavedOpps];
    wsState.feedFilters = { q: "", category: "", type: "", region: "", sort: "relevance", page: 1 };
    wsState.confirmedSignals = {};
  }

  function getCaps(org) {
    const roles = org?.roles || [];
    const has = (r) => roles.includes(r);
    const solo = has("VENDOR_SOLO_COMPLETE");
    const sales = has("VENDOR_SALES_EXEC");
    const bid = has("VENDOR_BID_MANAGER");
    const cat = has("VENDOR_CATALOG_MANAGER");
    const comp = has("VENDOR_COMPLIANCE_MANAGER");
    return {
      isVendorRole: solo || sales || bid || cat || comp,
      isOrgAdmin: has("ORG_ADMIN"),
      feedView: solo || sales || bid,
      canSaveOpp: solo || sales || bid,
      viewGapsOnly: comp && !solo && !sales && !bid,
      quoteViewOwn: solo || sales || bid,
      quoteCreateDraft: solo || bid,
      quoteEditDraft: solo || bid,
      quoteSubmit: solo || bid,
      quoteRevise: solo || bid,
      quoteReconfirm: solo || bid,
      quoteExtendValidity: solo || bid,
      quoteWithdraw: solo || bid,
      quoteViewHistory: solo || sales || bid,
      quoteClarify: solo || sales || bid,
      quoteManage: solo || bid,
      profileEdit: solo || cat || has("ORG_ADMIN"),
      catalogManage: solo || cat,
      certManage: solo || comp,
      freshnessAccess: solo || cat || comp,
      roleSummary: roles.join(", ") || "None"
    };
  }

  function isEmptyOrg(session) {
    if (!session) return false;
    if (session.emptyWorkspace) return true;
    const activeOrg = (session.orgs || []).find((o) => o.orgId === session.activeOrgId);
    return Boolean(activeOrg && activeOrg.isEmptyOrg);
  }

  function isDeadlineFuture(o) {
    if (!o || (o.status && o.status !== "PUBLISHED")) return false;
    const dl = Date.parse(o.deadlineIso || "");
    return !Number.isNaN(dl) && dl > REF_NOW_MS;
  }

  function isClosingSoon(o) {
    if (!o || !o.eligible || o.invitationStatus === "REVOKED" || !isDeadlineFuture(o)) return false;
    const dl = Date.parse(o.deadlineIso || "");
    const diff = dl - REF_NOW_MS;
    return diff > 0 && diff <= SEVEN_DAYS_MS;
  }

  function isNewlyMatched(o) {
    // V01: Use actual authorized matchCreatedAt timestamp (includes NETWORK_PUBLIC matches), never RFQ publication date
    if (!o || !o.matched || !o.eligible || o.invitationStatus === "REVOKED" || !isDeadlineFuture(o) || !o.matchCreatedAt) return false;
    const mc = Date.parse(o.matchCreatedAt);
    return !Number.isNaN(mc) && mc <= REF_NOW_MS && (REF_NOW_MS - mc) <= SEVEN_DAYS_MS;
  }

  function getTabOpps(session, tab) {
    if (isEmptyOrg(session)) return [];
    const activeOrg = (session?.orgs || []).find((o) => o.orgId === session.activeOrgId);
    // P-04 Self-bidding / COI guard: never show an org's own Buyer RFQs in its Supplier feed
    const ownBuyerRfqIds = (activeOrg && activeOrg.capability === "BOTH" && window.SYNTHETIC_BUYER)
      ? new Set(window.SYNTHETIC_BUYER.rfqs.map((r) => r.id))
      : new Set();
    const base = V.opportunities.filter((o) => !ownBuyerRfqIds.has(o.id));
    const seen = new Set();
    const dedup = (arr) => arr.filter((o) => { if (seen.has(o.id)) return false; seen.add(o.id); return true; });
    if (tab === "all") return dedup(base.filter((o) => o.eligible && o.invitationStatus !== "REVOKED" && isDeadlineFuture(o)));
    if (tab === "public") return dedup(base.filter((o) => o.visibility === "NETWORK_PUBLIC" && isDeadlineFuture(o)));
    if (tab === "matched") return dedup(base.filter((o) => o.matched && o.eligible && o.invitationStatus !== "REVOKED" && isDeadlineFuture(o)));
    if (tab === "invited") return dedup(base.filter((o) => o.visibility === "PRIVATE_INVITE" && o.invitationStatus === "SENT_ACTIVE" && isDeadlineFuture(o)));
    if (tab === "saved") return dedup(base.filter((o) => wsState.savedOpps.includes(o.id)));
    return [];
  }

  function guardVendorAccess(session) {
    if (!session || !session.user) {
      return { ok: false, html: `<section class="section"><div class="container"><div class="card auth-shell"><span class="badge badge-warning" style="margin-bottom:8px;">Sign In Required</span><h1 style="margin:0 0 8px;font-size:22px;">Vendor Workspace Requires Authentication</h1><p style="color:var(--color-text-secondary);">Sign in with an active Vendor-capable organization account to continue.</p><a href="#/login?next=/vendor/dashboard" class="btn btn-primary btn-sm">Sign In</a></div></div></section>` };
    }
    const org = session.orgs.find((o) => o.orgId === session.activeOrgId);
    if (!org) {
      return { ok: false, html: `<section class="section"><div class="container"><div class="card auth-shell"><span class="badge badge-info" style="margin-bottom:8px;">No Organization Active</span><h1 style="margin:0 0 8px;font-size:22px;">Complete Organization Onboarding</h1><p style="color:var(--color-text-secondary);">Create or join a Vendor-capable organization first.</p><a href="#/onboarding" class="btn btn-primary btn-sm">Go to Onboarding</a></div></div></section>` };
    }
    if (org.membershipStatus === "SUSPENDED") {
      return { ok: false, html: `<section class="section"><div class="container"><div class="card auth-shell"><span class="badge badge-danger" style="margin-bottom:8px;">Membership Suspended</span><h1 style="margin:0 0 8px;font-size:22px;">403 — Access Denied</h1><p style="color:var(--color-text-secondary);">Your membership in this organization is suspended. Other unrelated organizations remain unaffected.</p><a href="#/" class="btn btn-primary btn-sm">Return Home</a></div></div></section>` };
    }
    if (org.verificationState === "SUSPENDED" || org.verificationState === "DEACTIVATED") {
      const vInfo = A.verificationStates[org.verificationState] || A.verificationStates.SUSPENDED;
      return { ok: false, html: `<section class="section"><div class="container"><div class="card"><span class="badge badge-danger" style="margin-bottom:8px;">${esc(vInfo.label)}</span><h1 style="margin:0 0 8px;font-size:22px;">Vendor Workspace Locked</h1><p style="color:var(--color-text-secondary);">${esc(vInfo.summary)}</p><a href="#/org/verification" class="btn btn-primary btn-sm">Go to Remediation Console</a></div></div></section>` };
    }
    const caps = getCaps(org);
    const capAllowed = org.capability === "VENDOR" || org.capability === "BOTH";
    if (!capAllowed || !caps.isVendorRole) {
      return { ok: false, html: `<section class="section"><div class="container"><div class="card auth-shell"><span class="badge badge-danger" style="margin-bottom:8px;">Access Control Boundary (403)</span><h1 style="margin:0 0 8px;font-size:22px;">403 — Access Denied</h1><p style="color:var(--color-text-secondary);">${caps.isOrgAdmin && !caps.isVendorRole ? "ORG_ADMIN does not grant confidential quotation or opportunity feed access without an explicit operational Vendor role." : "Your active organization capability or assigned role does not cover the Vendor Workspace."}</p><div style="display:flex;gap:8px;flex-wrap:wrap;"><a href="#/org/verification" class="btn btn-primary btn-sm">Org Governance Console</a><a href="#/suppliers" class="btn btn-secondary btn-sm">Public Directory</a></div></div></div></section>` };
    }
    return { ok: true, org, caps, vInfo: A.verificationStates[org.verificationState] || A.verificationStates.VERIFICATION_PENDING };
  }

  function renderShell(activePath, breadcrumb, title, actionHtml, innerHtml, ctx) {
    const session = window.AUTH_FLOWS.authState.session;
    const { org, caps, vInfo } = ctx;
    const empty = isEmptyOrg(session);
    const oppCount = caps.feedView ? getTabOpps(session, "all").length : 0;
    const quoteCount = (empty || !caps.quoteViewOwn) ? 0 : V.quotations.length;
    const notifs = empty ? [] : V.notifications.filter((n) => (n.scope === "BID" && caps.quoteViewOwn) || (n.scope === "SALES" && caps.feedView) || (n.scope === "COMP" && caps.certManage) || (n.scope === "CAT" && caps.catalogManage));

    const links = [
      { group: "Overview", items: [{ href: "#/vendor/dashboard", key: "/vendor/dashboard", label: "Dashboard" }] },
      ...(caps.feedView || caps.viewGapsOnly ? [{ group: "Opportunities", items: [
        ...(caps.feedView ? [{ href: "#/vendor/feed", key: "/vendor/feed", label: "Opportunity Feed", badge: oppCount }, { href: "#/vendor/feed?tab=saved", key: "/vendor/saved", label: "Saved Opportunities" }] : []),
        ...(caps.quoteViewOwn ? [{ href: "#/vendor/quotes", key: "/vendor/quotes", label: "My Quotations", badge: quoteCount }, { href: "#/vendor/clarifications", key: "/vendor/clarifications", label: "Clarifications" }] : [])
      ]}] : []),
      { group: "Company & Compliance", items: [
        { href: "#/vendor/profile", key: "/vendor/profile", label: "Company Profile" },
        { href: "#/vendor/catalog", key: "/vendor/catalog", label: "Products & Services" },
        { href: "#/vendor/compliance", key: "/vendor/compliance", label: "Certificates" },
        ...(caps.freshnessAccess ? [{ href: "#/vendor/freshness", key: "/vendor/freshness", label: "Freshness Center" }] : [])
      ]},
      { group: "Operations", items: [
        { href: "#/vendor/notifications", key: "/vendor/notifications", label: "Notifications", badge: notifs.length },
        ...(caps.isOrgAdmin ? [{ href: "#/org/verification", key: "/org/verification", label: "Organization Settings" }] : [])
      ]}
    ];

    const verifyBanner = !vInfo.quoteAllowed
      ? `<div class="alert alert-warning" style="margin-bottom:16px;"><span><strong>${esc(vInfo.label)}:</strong> ${esc(vInfo.summary)} <a href="#/org/verification"><strong>Manage Verification →</strong></a></span></div>`
      : "";

    return `
      <section class="section-tight"><div class="container">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
          <div style="font-size:12px;color:var(--color-text-secondary);"><a href="#/vendor/dashboard">Vendor Workspace</a> &gt; ${breadcrumb}</div>
          <button type="button" id="vendor-sidebar-toggle" class="btn btn-secondary btn-sm buyer-menu-toggle" aria-expanded="${wsState.sidebarOpen ? "true" : "false"}" aria-controls="vendor-sidebar-nav">Vendor Menu</button>
        </div>

        <div class="buyer-shell">
          <aside id="vendor-sidebar-nav" class="buyer-sidebar ${wsState.sidebarOpen ? "open" : ""}" aria-label="Vendor Workspace Navigation">
            <div style="padding:8px 10px 10px;border-bottom:1px solid var(--color-border-subtle);margin-bottom:6px;">
              <div style="font-size:13px;font-weight:700;color:var(--color-brand-primary);">${esc(org.displayName)}</div>
              <div style="font-size:11px;color:var(--color-text-muted);">Vendor Workspace • Synthetic</div>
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
    const { org, caps } = ctx;
    const empty = isEmptyOrg(session);
    const eligible = getTabOpps(session, "all");
    const invited = getTabOpps(session, "invited");
    const closing = eligible.filter(isClosingSoon);
    const newlyMatched = eligible.filter(isNewlyMatched);
    const quotes = (empty || !caps.quoteViewOwn) ? [] : V.quotations;
    const reconfirmCount = quotes.filter((q) => q.status === "RECONFIRMATION_REQUIRED").length;
    const certsExpiring = empty ? 0 : V.certificates.filter((c) => c.status === "ACTIVE_VERIFIED" && c.validUntil <= "2027-01-12").length;
    const staleCatalog = empty ? 0 : V.freshnessItems.filter((f) => f.status === "STALE" && !wsState.confirmedSignals[f.signal]).length;
    const notifs = empty ? [] : V.notifications.filter((n) => (n.scope === "BID" && caps.quoteViewOwn) || (n.scope === "SALES" && caps.feedView) || (n.scope === "COMP" && caps.certManage) || (n.scope === "CAT" && caps.catalogManage));

    const cta = caps.feedView
      ? `<a href="#/vendor/feed" class="btn btn-primary">Explore Opportunity Feed →</a>`
      : caps.catalogManage
        ? `<a href="#/vendor/catalog" class="btn btn-primary">Manage Catalog</a>`
        : `<a href="#/vendor/compliance" class="btn btn-primary">Review Certificates</a>`;

    const kpis = `
      <div class="kpi-grid">
        ${caps.feedView ? `<a href="#/vendor/feed" class="kpi-card" style="text-decoration:none;color:inherit;"><div class="kpi-label">Eligible Opportunities</div><div class="kpi-value">${eligible.length}</div><div class="kpi-sub">Deduplicated (IST clock)</div></a>` : ""}
        ${caps.feedView ? `<a href="#/vendor/feed?tab=matched" class="kpi-card" style="text-decoration:none;color:inherit;"><div class="kpi-label">Newly Matched (≤7d)</div><div class="kpi-value">${newlyMatched.length}</div><div class="kpi-sub">Active invitations: ${invited.length}</div></a>` : ""}
        ${caps.feedView ? `<a href="#/vendor/feed" class="kpi-card" style="text-decoration:none;color:inherit;"><div class="kpi-label">Closing Soon (≤7d)</div><div class="kpi-value">${closing.length}</div><div class="kpi-sub">Future deadlines only</div></a>` : ""}
        ${caps.quoteViewOwn ? `<a href="#/vendor/quotes" class="kpi-card" style="text-decoration:none;color:inherit;"><div class="kpi-label">Reconfirmations Due</div><div class="kpi-value">${reconfirmCount}</div><div class="kpi-sub">${quotes.length} total own quotes</div></a>` : ""}
        ${caps.certManage ? `<a href="#/vendor/compliance" class="kpi-card" style="text-decoration:none;color:inherit;"><div class="kpi-label">Certs Expiring (≤30d)</div><div class="kpi-value">${certsExpiring}</div><div class="kpi-sub">23:59:59 IST boundary</div></a>` : ""}
        ${caps.catalogManage ? `<a href="#/vendor/freshness" class="kpi-card" style="text-decoration:none;color:inherit;"><div class="kpi-label">Catalog Freshness Due</div><div class="kpi-value">${staleCatalog}</div><div class="kpi-sub">Explicit confirmation</div></a>` : ""}
      </div>`;

    const body = empty
      ? `<div class="card"><h2 style="margin:0 0 8px;font-size:18px;">Welcome to Your New Vendor Workspace</h2><p style="color:var(--color-text-secondary);font-size:13px;">Complete your capabilities, products/services catalog, and certificates so relevant industrial requirements can match deterministically.</p><div style="display:flex;gap:8px;flex-wrap:wrap;"><a href="#/vendor/catalog" class="btn btn-primary btn-sm">Add Catalog Items</a><a href="#/vendor/compliance" class="btn btn-secondary btn-sm">Upload Certificates</a></div></div>`
      : `${kpis}
         <div class="grid grid-2" style="margin-bottom:18px;">
           <div class="card">
             <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;"><h2 style="margin:0;font-size:16px;">${caps.feedView ? "Priority Opportunities" : "Workspace Status Summary"}</h2>${caps.feedView ? `<a href="#/vendor/feed" style="font-size:12px;">Open Feed →</a>` : ""}</div>
             ${caps.feedView ? `<div style="display:grid;gap:10px;">${eligible.slice(0, 3).map((o) => `<div style="padding:10px;border:1px solid var(--color-border-subtle);border-radius:var(--radius-md);"><div class="mono" style="color:var(--color-accent-interactive);">${esc(o.id)} • ${esc(o.typeLabel)}</div><div style="font-weight:600;font-size:13px;">${esc(o.title)}</div><div style="font-size:11px;color:var(--color-text-muted);">${esc(o.location)} • ${esc(o.deadlineLabel)}</div></div>`).join("")}</div>` : `<p style="font-size:13px;color:var(--color-text-secondary);margin:0;">Your role focuses on catalog, compliance, or freshness operations. Confidential opportunity feed &amp; quotation pricing remain restricted to Sales/Bid roles.</p>`}
           </div>
           <div class="card">
             <h2 style="margin:0 0 10px;font-size:16px;">Authorized Alerts (${notifs.length})</h2>
             ${notifs.length ? `<ul style="margin:0;padding-left:18px;font-size:12px;color:var(--color-text-secondary);display:grid;gap:8px;">${notifs.map((n) => `<li><strong>${esc(n.date)}:</strong> ${esc(n.text)}</li>`).join("")}</ul>` : `<p style="margin:0;font-size:13px;color:var(--color-text-secondary);">No pending alerts for your role.</p>`}
           </div>
         </div>
         <div class="alert alert-info" style="margin-bottom:0;"><span><strong>Core Procurement Scope:</strong> Opportunity Feed covers <strong>Type 1 (Industrial Supply)</strong> and <strong>Type 2A (Basic Structured Services)</strong>. Zero competitor bids, buyer estimates, or arbitrary match percentages are exposed.</span></div>`;

    return renderShell("/vendor/dashboard", "Dashboard", `Welcome, ${session.user.name} — ${org.displayName}`, cta, body, ctx);
  }

  function renderFeed(ctx, qs) {
    if (!ctx.caps.feedView) {
      return renderShell("/vendor/feed", "Opportunity Feed", "403 — Feed Restricted", "", `<div class="alert alert-danger">Opportunity Feed discovery requires VENDOR_SALES_EXEC, VENDOR_BID_MANAGER, or VENDOR_SOLO_COMPLETE permission.</div>`, ctx);
    }
    const tabParam = qs && qs.get("tab");
    if (tabParam && ["all", "public", "matched", "invited", "saved"].includes(tabParam)) wsState.feedTab = tabParam;
    const session = window.AUTH_FLOWS.authState.session;
    const f = wsState.feedFilters;
    let list = getTabOpps(session, wsState.feedTab).filter((o) => {
      if (o.invitationStatus === "REVOKED") return wsState.feedTab === "saved";
      if (f.q && !(o.id + o.title + o.categoryLabel + o.location).toLowerCase().includes(f.q.toLowerCase())) return false;
      if (f.category && o.category !== f.category) return false;
      if (f.type && o.type !== f.type) return false;
      if (f.region && o.region !== f.region) return false;
      return true;
    });
    if (f.sort === "deadline") list.sort((a, b) => a.deadlineIso.localeCompare(b.deadlineIso));
    else if (f.sort === "recent") list.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

    const totalPages = Math.max(1, Math.ceil(list.length / wsState.pageSize));
    if (f.page > totalPages) f.page = 1;
    const paged = list.slice((f.page - 1) * wsState.pageSize, f.page * wsState.pageSize);

    const tabs = [
      { id: "all", label: `All Eligible (${getTabOpps(session, "all").length})` },
      { id: "public", label: `Open Opportunities (${getTabOpps(session, "public").length})` },
      { id: "matched", label: `Matched (${getTabOpps(session, "matched").length})` },
      { id: "invited", label: `Invited (${getTabOpps(session, "invited").length})` },
      { id: "saved", label: `Saved (${getTabOpps(session, "saved").length})` }
    ];

    const body = `
      <div class="tabs" role="tablist">
        ${tabs.map((t) => `<button type="button" class="tab-btn ${wsState.feedTab === t.id ? "active" : ""}" data-vfeed-tab="${t.id}">${t.label}</button>`).join("")}
      </div>
      <div class="card" style="margin-bottom:16px;">
        <div class="grid grid-4" style="gap:10px;">
          <div><label class="label" for="vfeed-q">Keyword</label><input id="vfeed-q" class="input" value="${esc(f.q)}" placeholder="e.g., Switchgear, Valve" /></div>
          <div><label class="label" for="vfeed-type">Requirement Type</label><select id="vfeed-type"><option value="">All Requirement Types</option><option value="SUPPLY" ${f.type === "SUPPLY" ? "selected" : ""}>Products</option><option value="SERVICE_BASIC" ${f.type === "SERVICE_BASIC" ? "selected" : ""}>Services</option></select></div>
          <div><label class="label" for="vfeed-region">Region</label><select id="vfeed-region"><option value="">All Regions</option><option ${f.region === "Maharashtra" ? "selected" : ""}>Maharashtra</option><option ${f.region === "Gujarat" ? "selected" : ""}>Gujarat</option><option ${f.region === "Tamil Nadu" ? "selected" : ""}>Tamil Nadu</option></select></div>
          <div><label class="label" for="vfeed-sort">Sort By</label><select id="vfeed-sort"><option value="relevance" ${f.sort === "relevance" ? "selected" : ""}>Best Match</option><option value="deadline" ${f.sort === "deadline" ? "selected" : ""}>Soonest Deadline</option><option value="recent" ${f.sort === "recent" ? "selected" : ""}>Most Recent</option></select></div>
        </div>
        <div style="margin-top:10px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;align-items:center;">
          <span style="font-size:12px;color:var(--color-text-secondary);">Showing <strong>${paged.length}</strong> of <strong>${list.length}</strong> opportunities (zero duplicate RFQs per view)</span>
          <button type="button" id="vfeed-reset" class="btn btn-secondary btn-sm">Clear Filters</button>
        </div>
      </div>

      ${paged.length === 0
        ? `<div class="card"><h3 style="margin-top:0;">No Opportunities Found</h3><p style="margin:0;color:var(--color-text-secondary);font-size:13px;">Adjust your filters or check Compliance &amp; Freshness to improve eligibility.</p></div>`
        : `<div style="display:grid;gap:14px;">${paged.map((o) => {
            if (o.invitationStatus === "REVOKED") {
              return `<article class="card" style="border-left:4px solid var(--color-danger);">
                <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center;">
                  <span class="mono" style="font-weight:600;">${esc(o.id)}</span>
                  <span class="badge badge-danger">Access Revoked — Content Suppressed</span>
                </div>
                <p style="font-size:13px;color:var(--color-text-secondary);margin:8px 0;">${esc(o.revokedReason)}</p>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  ${ctx.caps.canSaveOpp ? `<button type="button" class="btn btn-secondary btn-sm" data-save-opp="${esc(o.id)}">Remove Bookmark</button>` : ""}
                  <a href="#/vendor/quotes" class="btn btn-secondary btn-sm">Check Historical Quotes</a>
                </div>
              </article>`;
            }
            const saved = wsState.savedOpps.includes(o.id);
            return `<article class="card">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <span class="badge badge-demo">Sample Demo</span>
                  <span class="badge ${o.type === "SERVICE_BASIC" ? "badge-info" : "badge-declared"}">${esc(o.typeLabel)}</span>
                  <span class="badge ${o.visibility === "PRIVATE_INVITE" ? "badge-verified" : o.visibility === "MATCHED_ONLY" ? "badge-info" : "badge-declared"}">${esc(o.visibility.replace("_", " "))}</span>
                </div>
                <span class="mono" style="font-size:12px;color:var(--color-text-secondary);">${esc(o.id)} • ${esc(o.rfqVersion)}</span>
              </div>
              <div style="display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap;">
                <div style="width:84px;height:64px;flex-shrink:0;border-radius:var(--radius-md);overflow:hidden;border:1px solid var(--color-border-subtle);background:var(--color-bg-page);display:flex;align-items:center;justify-content:center;" title="${o.refImages?.length ? "Buyer-provided RFQ reference image" : "No reference image attached — decorative category tile"}">
                  ${o.refImages?.length ? `<img src="${esc(o.refImages[0].url)}" alt="Buyer reference for ${esc(o.id)}" style="width:100%;height:100%;object-fit:cover;display:block;" loading="lazy" />` : `<span class="mono" style="font-size:10px;color:var(--color-text-muted);text-align:center;padding:4px;">${o.type === "SERVICE_BASIC" ? "TYPE 2A<br/>SERVICE" : "NO PHOTO<br/>ATTACHED"}</span>`}
                </div>
                <div style="flex:1;min-width:200px;">
                  <h3 style="margin:0 0 4px;font-size:17px;"><a href="#/vendor/rfqs/${esc(o.id)}">${esc(o.title)}</a></h3>
                  <div style="font-size:12px;color:var(--color-text-secondary);margin-bottom:8px;">${esc(o.location)} • <strong>Deadline:</strong> ${esc(o.deadlineLabel)} • ${esc(o.awardMode)}</div>
                </div>
              </div>
              ${!o.eligible ? `<div class="alert alert-warning" style="margin-bottom:10px;padding:8px 12px;font-size:12px;"><strong>Eligibility Gap:</strong> ${esc(o.eligibilityGap)}</div>` : ""}
              <div style="font-size:12px;background:var(--color-bg-page);border:1px solid var(--color-border-subtle);border-radius:var(--radius-md);padding:8px 10px;margin-bottom:12px;">
                <strong>Why visible / matched:</strong>
                <ul style="margin:4px 0 0;padding-left:18px;color:var(--color-text-secondary);">${o.matchReasons.map((m) => `<li>${esc(m)}</li>`).join("")}</ul>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                <a href="#/vendor/rfqs/${esc(o.id)}" class="btn btn-primary btn-sm">View Opportunity →</a>
                ${ctx.caps.canSaveOpp ? `<button type="button" class="btn ${saved ? "btn-accent" : "btn-secondary"} btn-sm" data-save-opp="${esc(o.id)}">${saved ? "✓ Saved" : "☆ Save"}</button>` : ""}
                <span style="font-size:11px;color:var(--color-text-muted);">Req: ${esc(o.certRequired)} (${o.certGatePassed ? "Valid" : "Missing/Expired"})</span>
              </div>
            </article>`;
          }).join("")}</div>`}

      <div style="margin-top:14px;display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:12px;color:var(--color-text-secondary);">Page ${f.page} of ${totalPages}</span>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn btn-secondary btn-sm" data-vfeed-page="${f.page - 1}" ${f.page <= 1 ? "disabled" : ""}>← Previous</button>
          <button type="button" class="btn btn-secondary btn-sm" data-vfeed-page="${f.page + 1}" ${f.page >= totalPages ? "disabled" : ""}>Next →</button>
        </div>
      </div>`;

    return renderShell(wsState.feedTab === "saved" ? "/vendor/saved" : "/vendor/feed", "Opportunity Feed", "Smart Opportunity Feed", "", body, ctx);
  }

  function isOwnBuyerRfq(org, rfqId) {
    if (!org || org.capability !== "BOTH" || !window.SYNTHETIC_BUYER) return false;
    return window.SYNTHETIC_BUYER.rfqs.some((r) => r.id === rfqId);
  }

  function renderOppDetail(ctx, id) {
    if (isOwnBuyerRfq(ctx.org, id)) {
      return renderShell("/vendor/feed", esc(id), "Conflict of Interest — Blocked", "", `<div class="alert alert-danger"><strong>403 — Self-Bidding Blocked:</strong> Your organization owns requirement <span class="mono">${esc(id)}</span>. You cannot view it as a competing supplier opportunity or submit a quotation.</div><a href="#/vendor/feed" class="btn btn-secondary btn-sm">Back to Opportunities</a>`, ctx);
    }
    const o = V.opportunities.find((x) => x.id === id);
    if (!o) return renderShell("/vendor/feed", "Not Found", "Opportunity Not Found", "", `<div class="card"><p>The requested opportunity could not be found.</p><a href="#/vendor/feed" class="btn btn-secondary btn-sm">Back to Feed</a></div>`, ctx);
    if (o.invitationStatus === "REVOKED") {
      return renderShell("/vendor/feed", esc(o.id), "Access Unavailable / Revoked", "", `<div class="alert alert-danger">${esc(o.revokedReason)}</div><a href="#/vendor/quotes" class="btn btn-secondary btn-sm">View Own Historical Quotations</a>`, ctx);
    }
    const quoteCta = !ctx.caps.quoteManage
      ? `<span class="badge badge-declared">Read-Only (Bid Manager Required)</span>`
      : !ctx.vInfo.quoteAllowed
        ? `<a href="#/org/verification" class="btn btn-secondary btn-sm">Verify Org to Quote</a>`
        : !o.eligible
          ? `<a href="#/vendor/compliance" class="btn btn-secondary btn-sm">Resolve Eligibility Gap</a>`
          : `<a href="#/vendor/quotes/new/${esc(o.id)}" class="btn btn-primary btn-sm">Prepare Quotation (Phase 3.7)</a>`;

    const body = `
      <div class="card" style="margin-bottom:16px;">
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
          <span class="badge badge-demo">Sample Demo</span>
          <span class="badge ${o.type === "SERVICE_BASIC" ? "badge-info" : "badge-declared"}">${esc(o.typeLabel)}</span>
          <span class="badge badge-verified">${esc(o.visibility.replace("_", " "))}</span>
          <span class="mono badge badge-declared">${esc(o.rfqVersion)}</span>
        </div>
        <p style="font-size:13px;color:var(--color-text-secondary);margin:0 0 10px;"><strong>Buyer:</strong> ${esc(o.buyerDisplay)} • <strong>Location:</strong> ${esc(o.location)} • <strong>Deadline:</strong> ${esc(o.deadlineLabel)}</p>
        <p style="font-size:13px;margin:0 0 10px;"><strong>Award Policy:</strong> ${esc(o.awardMode)}</p>
        ${o.amendmentNote ? `<div class="alert alert-warning" style="margin-bottom:10px;"><strong>Amendment Notice:</strong> ${esc(o.amendmentNote)}</div>` : ""}
        ${!o.eligible ? `<div class="alert alert-danger" style="margin-bottom:10px;"><strong>Quoting Blocked:</strong> ${esc(o.eligibilityGap)}</div>` : ""}
        <h3 style="font-size:15px;margin:14px 0 6px;">Requirements &amp; Specifications</h3>
        <ul style="margin:0;padding-left:18px;font-size:13px;color:var(--color-text-secondary);display:grid;gap:4px;">${o.specs.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
        <h3 style="font-size:15px;margin:14px 0 6px;">Authorized Attachments</h3>
        ${o.attachments.length ? `<ul style="margin:0;padding-left:18px;font-size:13px;">${o.attachments.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>` : `<p style="font-size:13px;color:var(--color-text-muted);margin:0;">No attachments accessible.</p>`}
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">${quoteCta}<a href="#/vendor/clarifications" class="btn btn-secondary btn-sm">Ask Clarification (Phase 3.7)</a><a href="#/vendor/feed" class="btn btn-secondary btn-sm">← Back to Feed</a></div>`;
    return renderShell("/vendor/feed", esc(o.id), o.title, quoteCta, body, ctx);
  }

  function renderQuotes(ctx) {
    if (!ctx.caps.quoteViewOwn) {
      return renderShell("/vendor/quotes", "My Quotations", "403 — Quotations Restricted", "", `<div class="alert alert-danger">Viewing organization quotations requires VENDOR_SALES_EXEC, VENDOR_BID_MANAGER, or VENDOR_SOLO_COMPLETE.</div>`, ctx);
    }
    const empty = isEmptyOrg(window.AUTH_FLOWS.authState.session);
    const items = empty ? [] : V.quotations;
    const body = items.length === 0
      ? `<div class="card"><p style="margin:0;color:var(--color-text-secondary);">No quotations submitted yet.</p></div>`
      : `<div class="alert alert-info" style="margin-bottom:14px;">Exact approved Phase 2.5 logical quotation states. Immutable versions preserved; validity-only extensions permit zero post-deadline price changes.</div>
         <div class="table-wrap"><table><thead><tr><th>Quotation</th><th>RFQ</th><th>Ver</th><th>Status</th><th>Validity (IST)</th><th>Outcome / Note</th></tr></thead><tbody>
           ${items.map((q) => `<tr>
             <td class="mono" style="white-space:nowrap;">${esc(q.id)}</td>
             <td><div class="mono" style="font-size:11px;color:var(--color-accent-interactive);">${esc(q.rfqId)}</div><div style="font-size:12px;">${esc(q.rfqTitle)}</div></td>
             <td class="mono">${esc(q.version)}</td>
             <td style="white-space:nowrap;"><span class="badge ${V.quoteStatusMeta[q.status].badge}">${esc(V.quoteStatusMeta[q.status].label)}</span></td>
             <td class="mono" style="white-space:nowrap;">${esc(q.validUntil)}</td>
             <td style="font-size:12px;"><strong>${esc(q.outcome)}</strong><div style="color:var(--color-text-muted);">${esc(q.note)}</div></td>
           </tr>`).join("")}
         </tbody></table></div>`;
    return renderShell("/vendor/quotes", "My Quotations", "Quotation Management Overview", "", body, ctx);
  }

  function renderProfile(ctx) {
    const body = `<div class="card">
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;"><span class="badge badge-demo">Sample Demo</span><span class="badge badge-verified">Basic Identity Verified</span><span class="badge badge-declared">No Universal Trust Score</span></div>
      <h2 style="margin:0 0 6px;font-size:18px;">${esc(ctx.org.legalName)}</h2>
      <p style="font-size:13px;color:var(--color-text-secondary);margin:0 0 12px;">${esc(ctx.org.cityState)} • Capability: <strong>${esc(ctx.org.capability)}</strong></p>
      <div class="grid grid-2">
        <div style="padding:10px;border:1px solid var(--color-border-subtle);border-radius:var(--radius-md);"><strong style="font-size:12px;">Publicly Visible Fields</strong><p style="font-size:12px;color:var(--color-text-secondary);margin:6px 0 0;">Company overview, declared categories, verified certificate names/expiry dates, public catalog items.</p></div>
        <div style="padding:10px;border:1px solid var(--color-border-subtle);border-radius:var(--radius-md);"><strong style="font-size:12px;">Private Governance Fields</strong><p style="font-size:12px;color:var(--color-text-secondary);margin:6px 0 0;">KYC PDFs, team member rosters, quotation prices, and internal audit history.</p></div>
      </div>
    </div>`;
    return renderShell("/vendor/profile", "Company Profile", "Company Profile & Capabilities", "", body, ctx);
  }

  function renderCatalog(ctx) {
    const body = `<div class="table-wrap"><table><thead><tr><th>SKU / Code</th><th>Offering</th><th>Type</th><th>Visibility</th><th>Confirmed</th></tr></thead><tbody>
      ${D.offerings.map((o) => `<tr><td class="mono">${esc(o.code)}</td><td><a href="#/products/${esc(o.slug)}">${esc(o.title)}</a></td><td><span class="badge ${o.offeringType === "SERVICE_BASIC" ? "badge-info" : "badge-declared"}">${o.offeringType === "SERVICE_BASIC" ? "Type 2A Service" : "Type 1 Supply"}</span></td><td><span class="badge badge-success">Public</span></td><td style="font-size:12px;">${esc(o.confirmedAt)}</td></tr>`).join("")}
    </tbody></table></div>`;
    return renderShell("/vendor/catalog", "Products & Services", "Catalog Overview (Type 1 & Type 2A)", ctx.caps.catalogManage ? `<span class="badge badge-info">Manage Enabled (MVP 0.2 Editor)</span>` : `<span class="badge badge-declared">View Only</span>`, body, ctx);
  }

  function renderCompliance(ctx) {
    const body = `<div class="table-wrap"><table><thead><tr><th>Certificate</th><th>Status</th><th>Valid Until (23:59:59 IST)</th><th>Impact</th></tr></thead><tbody>
      ${V.certificates.map((c) => `<tr><td><strong>${esc(c.name)}</strong></td><td><span class="badge ${c.status === "ACTIVE_VERIFIED" ? "badge-success" : "badge-danger"}">${esc(c.status)}</span></td><td class="mono">${esc(c.validUntil)}</td><td style="font-size:12px;color:var(--color-text-secondary);">${esc(c.note)}</td></tr>`).join("")}
    </tbody></table></div>`;
    return renderShell("/vendor/compliance", "Certificates & Verification", "Certificates & Authorization Evidence", "", body, ctx);
  }

  function renderFreshness(ctx) {
    if (!ctx.caps.freshnessAccess) return renderShell("/vendor/freshness", "Freshness Center", "403 — Restricted", "", `<div class="alert alert-danger">Freshness Center management requires Catalog Manager, Compliance Manager, or Solo Complete permissions.</div>`, ctx);
    const body = `<div class="alert alert-info" style="margin-bottom:14px;"><strong>7 Separate Freshness Signals:</strong> Logging in or submitting a quotation never auto-refreshes specification, availability, or pricing accuracy.</div>
      <div class="table-wrap"><table><thead><tr><th>Freshness Signal</th><th>Last Confirmed</th><th>Status</th><th>Action</th></tr></thead><tbody>
        ${V.freshnessItems.map((f) => {
          const done = Boolean(wsState.confirmedSignals[f.signal]);
          return `<tr><td><strong>${esc(f.signal)}</strong></td><td style="font-size:12px;">${done ? "13 Dec 2026 (Simulated)" : esc(f.lastConfirmed)}</td><td><span class="badge ${done || f.status === "FRESH" ? "badge-success" : f.status === "STALE" ? "badge-warning" : "badge-declared"}">${done ? "CONFIRMED" : esc(f.status)}</span></td><td>${f.status !== "INFO_ONLY" && !done ? `<button type="button" class="btn btn-secondary btn-sm" data-confirm-fresh="${esc(f.signal)}">Confirm Accurate</button>` : `<span style="font-size:11px;color:var(--color-text-muted);">${done ? "Up to date" : "Auto-info only"}</span>`}</td></tr>`;
        }).join("")}
      </tbody></table></div>`;
    return renderShell("/vendor/freshness", "Freshness Center", "7-Signal Data Freshness Center", "", body, ctx);
  }

  function route(path, qs) {
    if (!path.startsWith("/vendor/")) return null;
    const guard = guardVendorAccess(window.AUTH_FLOWS?.authState?.session);
    if (!guard.ok) return guard.html;
    if (path === "/vendor/dashboard") return renderDashboard(guard);
    if (path === "/vendor/feed") return renderFeed(guard, qs);
    if (path.startsWith("/vendor/rfqs/")) return renderOppDetail(guard, path.replace("/vendor/rfqs/", ""));
    if (path === "/vendor/quotes") return renderQuotes(guard);
    if (path.startsWith("/vendor/quotes/new/")) {
      const targetRfqId = path.replace("/vendor/quotes/new/", "");
      if (isOwnBuyerRfq(guard.org, targetRfqId)) {
        return renderShell("/vendor/quotes", "Quotation Builder", "403 — Self-Bidding Blocked", "", `<div class="alert alert-danger"><strong>403 — Conflict of Interest:</strong> Your organization owns requirement <span class="mono">${esc(targetRfqId)}</span> and cannot prepare or submit a supplier quotation against its own requirement.</div><a href="#/vendor/feed" class="btn btn-secondary btn-sm">Back to Opportunities</a>`, guard);
      }
      if (window.PROC_FLOWS) return renderShell("/vendor/quotes", "Quotation Builder", "Confidential Quotation Builder", "", window.PROC_FLOWS.renderVendorQuoteBuilder(targetRfqId, guard), guard);
      return renderShell("/vendor/quotes", "Quotation Builder", "Phase 3.7 Quotation Builder Placeholder", "", `<div class="card"><span class="badge badge-info" style="margin-bottom:8px;">Phase 3.7 Placeholder</span><p style="font-size:13px;color:var(--color-text-secondary);">Full line-item quotation builder scheduled for Phase 3.7.</p></div>`, guard);
    }
    if (path === "/vendor/clarifications") {
      if (window.PROC_FLOWS) return renderShell("/vendor/clarifications", "Clarifications", "Vendor RFQ Clarifications", "", window.PROC_FLOWS.renderVendorClarifications(guard), guard);
      return renderShell("/vendor/clarifications", "Clarifications", "Phase 3.7 Clarifications Placeholder", "", `<div class="card"><span class="badge badge-info" style="margin-bottom:8px;">Phase 3.7 Placeholder</span></div>`, guard);
    }
    if (path === "/vendor/profile") return renderProfile(guard);
    if (path === "/vendor/catalog") return renderCatalog(guard);
    if (path === "/vendor/compliance") return renderCompliance(guard);
    if (path === "/vendor/freshness") return renderFreshness(guard);
    if (path === "/vendor/notifications") {
      const notifs = isEmptyOrg(window.AUTH_FLOWS.authState.session) ? [] : V.notifications;
      return renderShell("/vendor/notifications", "Notifications", "Transactional Alerts (MVP 0.1–0.4 Preview)", `<span class="badge badge-info">Full Notification Center: MVP 0.5 (M25)</span>`, `<div class="card"><ul style="margin:0;padding-left:18px;display:grid;gap:8px;">${notifs.map((n) => `<li><strong>${esc(n.date)}:</strong> ${esc(n.text)}</li>`).join("")}</ul></div>`, guard);
    }
    return renderDashboard(guard);
  }

  function toggleSavedOpp(id) {
    const guard = guardVendorAccess(window.AUTH_FLOWS?.authState?.session);
    if (!guard.ok || !guard.caps.canSaveOpp) return { ok: false, error: "403_SAVE_OPP_DENIED" };
    wsState.savedOpps = wsState.savedOpps.includes(id) ? wsState.savedOpps.filter((x) => x !== id) : [...wsState.savedOpps, id];
    return { ok: true, saved: wsState.savedOpps.includes(id) };
  }

  function bindHandlers(rerender) {
    const sb = document.getElementById("vendor-sidebar-toggle");
    if (sb) sb.onclick = () => { wsState.sidebarOpen = !wsState.sidebarOpen; rerender(); };
    document.querySelectorAll("[data-vfeed-tab]").forEach((b) => { b.onclick = () => { wsState.feedTab = b.getAttribute("data-vfeed-tab"); wsState.feedFilters.page = 1; rerender(); }; });
    const bindF = (id, key) => { const el = document.getElementById(id); if (el) el.onchange = el.oninput = () => { wsState.feedFilters[key] = el.value; wsState.feedFilters.page = 1; rerender(); }; };
    bindF("vfeed-q", "q"); bindF("vfeed-type", "type"); bindF("vfeed-region", "region"); bindF("vfeed-sort", "sort");
    const rst = document.getElementById("vfeed-reset");
    if (rst) rst.onclick = () => { wsState.feedFilters = { q: "", category: "", type: "", region: "", sort: "relevance", page: 1 }; rerender(); };
    document.querySelectorAll("[data-vfeed-page]").forEach((b) => { b.onclick = () => { wsState.feedFilters.page = Number(b.getAttribute("data-vfeed-page")); rerender(); }; });
    document.querySelectorAll("[data-save-opp]").forEach((b) => { b.onclick = () => { toggleSavedOpp(b.getAttribute("data-save-opp")); rerender(); }; });
    document.querySelectorAll("[data-confirm-fresh]").forEach((b) => { b.onclick = () => { wsState.confirmedSignals[b.getAttribute("data-confirm-fresh")] = true; rerender(); }; });
  }

  window.VENDOR_WS = { route, bindHandlers, resetVendorState, toggleSavedOpp, getTabOpps, isClosingSoon, isNewlyMatched, isDeadlineFuture, getCaps };
})();
