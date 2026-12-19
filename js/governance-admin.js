/* Phase 3.8 Organization Governance Console & Isolated Platform Admin Portal Prototype */
/* Synthetic simulation only — NEVER represents production auth, MFA, KYC verification, or security. */

(function () {
  const G = window.SYNTHETIC_GOVERNANCE;

  function esc(str) {
    return String(str ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[m]));
  }

  const gState = {
    orgSidebarOpen: false,
    adminSidebarOpen: false,
    adminAuthed: false,
    adminMfaMsg: "",
    orgActionMsg: "",
    adminActionMsg: "",
    members: G.teamMembers.map((m) => ({ ...m, roles: [...m.roles] })),
    invites: G.orgInvites.map((i) => ({ ...i })),
    orgAudit: G.orgAuditLog.map((a) => ({ ...a })),
    kyc: G.kycQueue.map((k) => ({ ...k })),
    certs: G.certQueue.map((c) => ({ ...c })),
    modCases: G.moderationCases.map((m) => ({ ...m })),
    breakGlass: G.breakGlassRequests.map((b) => ({ ...b })),
    platformAudit: G.platformAuditLog.map((a) => ({ ...a }))
  };

  function resetGovernanceState() {
    gState.adminAuthed = false;
    gState.adminMfaMsg = "";
    gState.orgActionMsg = "";
    gState.adminActionMsg = "";
    gState.members = G.teamMembers.map((m) => ({ ...m, roles: [...m.roles] }));
    gState.invites = G.orgInvites.map((i) => ({ ...i }));
    gState.orgAudit = G.orgAuditLog.map((a) => ({ ...a }));
    gState.kyc = G.kycQueue.map((k) => ({ ...k }));
    gState.certs = G.certQueue.map((c) => ({ ...c }));
    gState.modCases = G.moderationCases.map((m) => ({ ...m }));
    gState.breakGlass = G.breakGlassRequests.map((b) => ({ ...b }));
    gState.platformAudit = G.platformAuditLog.map((a) => ({ ...a }));
  }

  function hasOrgAdmin(session) {
    if (!session || !session.user) return false;
    const org = session.orgs.find((o) => o.orgId === session.activeOrgId);
    return Boolean(org && (org.roles || []).includes("ORG_ADMIN"));
  }

  function suspendMember(memberId) {
    const m = gState.members.find((x) => x.id === memberId);
    if (!m) return { ok: false, error: "NOT_FOUND" };
    if (m.isLastAdmin && m.status === "ACTIVE") {
      return { ok: false, error: "LAST_ADMIN_LOCK_PROTECTED" };
    }
    m.status = m.status === "ACTIVE" ? "SUSPENDED_MEMBER" : "ACTIVE";
    gState.orgAudit.unshift({ id: `AUD-ORG-${Date.now().toString().slice(-4)}`, ts: "13 Dec 2026 (Sim)", actor: "ORG_ADMIN", action: m.status === "SUSPENDED_MEMBER" ? "MEMBER_SUSPENDED" : "MEMBER_RESTORED", resource: m.id, outcome: "SUCCESS", note: "Unrelated organization memberships unaffected." });
    return { ok: true, status: m.status };
  }

  function updateBreakGlass(id, action) {
    const bg = gState.breakGlass.find((b) => b.id === id);
    if (!bg) return { ok: false };
    if (action === "NON_CONSENTED_ATTEMPT") return { ok: false, error: "DISABLED_BY_OD_M5" };
    if (action === "CONSENT") bg.consentStatus = "CONSENTED_ACTIVE";
    if (action === "REVOKE") bg.consentStatus = "REVOKED";
    gState.platformAudit.unshift({ id: `AUD-PLT-${Date.now().toString().slice(-4)}`, ts: "13 Dec 2026 (Sim)", actor: action === "CONSENT" ? "RESOURCE_OWNER_ORG_ADMIN" : "ORG_ADMIN/PLATFORM_ADMIN", org: bg.ownerOrg, action: `BREAK_GLASS_${action}`, resource: bg.id, outcome: bg.consentStatus, note: "Consent-only bounded access; zero counterparty override." });
    return { ok: true, status: bg.consentStatus };
  }

  function renderOrgShell(activeKey, title, innerHtml) {
    const session = window.AUTH_FLOWS?.authState?.session;
    const org = session?.orgs?.find((o) => o.orgId === session.activeOrgId);
    if (!session || !session.user) {
      return `<section class="section"><div class="container"><div class="card auth-shell"><span class="badge badge-warning">Sign In Required</span><h1 style="margin:8px 0;font-size:22px;">Organization Governance Requires Sign In</h1><a href="#/login" class="btn btn-primary btn-sm">Sign In</a></div></div></section>`;
    }
    if (!org || !hasOrgAdmin(session)) {
      return `<section class="section"><div class="container"><div class="card auth-shell"><span class="badge badge-danger">403 — Governance Restricted</span><h1 style="margin:8px 0;font-size:22px;">ORG_ADMIN Role Required</h1><p style="font-size:13px;color:var(--color-text-secondary);">Operational Buyer/Vendor roles cannot modify organization team, invitations, or governance audit records.</p><a href="#/" class="btn btn-secondary btn-sm">Return Home</a></div></div></section>`;
    }
    const nav = [
      { key: "overview", href: "#/org/overview", label: "Overview" },
      { key: "profile", href: "#/org/profile", label: "Business Profile" },
      { key: "team", href: "#/org/team", label: "Team & Roles" },
      { key: "invitations", href: "#/org/invitations", label: "Invitations" },
      { key: "verification", href: "#/org/verification", label: "Verification (3.4)" },
      { key: "audit", href: "#/org/audit", label: "Audit History" }
    ];
    return `
      <section class="section-tight"><div class="container">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
          <div style="font-size:12px;color:var(--color-text-secondary);"><a href="#/org/overview">Org Governance</a> &gt; ${esc(title)}</div>
          <button type="button" id="org-sb-toggle" class="btn btn-secondary btn-sm buyer-menu-toggle">Org Menu</button>
        </div>
        <div class="buyer-shell">
          <aside class="buyer-sidebar ${gState.orgSidebarOpen ? "open" : ""}" aria-label="Organization Governance Navigation">
            <div style="padding:8px 10px 10px;border-bottom:1px solid var(--color-border-subtle);margin-bottom:6px;">
              <div style="font-size:13px;font-weight:700;color:var(--color-brand-primary);">${esc(org.displayName)}</div>
              <div style="font-size:11px;color:var(--color-text-muted);">Org Governance • Zero Bid Access</div>
            </div>
            <div class="buyer-nav-group">Governance</div>
            ${nav.map((n) => `<a href="${n.href}" class="buyer-nav-link ${activeKey === n.key ? "active" : ""}">${n.label}</a>`).join("")}
          </aside>
          <div style="min-width:0;">
            <h1 style="margin:0 0 4px;font-size:24px;">${esc(title)}</h1>
            <div style="font-size:12px;color:var(--color-text-secondary);margin-bottom:16px;">Active Org: <strong>${esc(org.legalName)}</strong> • Confidential RFQs &amp; Quotations remain isolated from ORG_ADMIN-only accounts.</div>
            ${gState.orgActionMsg ? `<div class="alert alert-info" style="margin-bottom:14px;"><span>${esc(gState.orgActionMsg)}</span></div>` : ""}
            ${innerHtml}
          </div>
        </div>
      </div></section>`;
  }

  function renderAdminShell(activeKey, title, innerHtml) {
    if (!gState.adminAuthed) {
      return `
        <section class="section"><div class="container"><div class="card auth-shell">
          <span class="badge badge-danger" style="margin-bottom:8px;">Isolated Admin Realm — Prototype Simulation</span>
          <h1 style="margin:0 0 6px;font-size:22px;">Platform Admin Portal Sign In</h1>
          <p style="font-size:13px;color:var(--color-text-secondary);margin:0 0 12px;">Separate from Buyer/Vendor workspace switchers. Mandatory MFA simulation (demo code: <span class="mono">123456</span>). Zero routine access to confidential commercial quotations.</p>
          <label class="label" for="adm-mfa-input">6-Digit Demo MFA Code</label>
          <input id="adm-mfa-input" class="input mono" placeholder="Enter 123456" style="margin-bottom:10px;" />
          <button type="button" id="adm-mfa-submit" class="btn btn-primary">Verify MFA &amp; Enter Admin Portal</button>
          ${gState.adminMfaMsg ? `<div class="alert alert-danger" style="margin-top:10px;"><span>${esc(gState.adminMfaMsg)}</span></div>` : ""}
        </div></div></section>`;
    }
    const nav = [
      { key: "dashboard", href: "#/admin/dashboard", label: "Dashboard" },
      { key: "kyc", href: "#/admin/kyc", label: "Verification Queue" },
      { key: "certs", href: "#/admin/certs", label: "Certificate Review" },
      { key: "moderation", href: "#/admin/moderation", label: "Moderation & Abuse" },
      { key: "break-glass", href: "#/admin/break-glass", label: "Break-Glass (Consent)" },
      { key: "audit", href: "#/admin/audit", label: "Platform Audit" }
    ];
    return `
      <section class="section-tight"><div class="container">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
          <div style="font-size:12px;color:var(--color-text-secondary);"><a href="#/admin/dashboard">Platform Admin Portal</a> &gt; ${esc(title)}</div>
          <div style="display:flex;gap:8px;align-items:center;">
            <button type="button" id="adm-sb-toggle" class="btn btn-secondary btn-sm buyer-menu-toggle">Admin Menu</button>
            <button type="button" id="adm-logout" class="btn btn-secondary btn-sm">Exit Admin Realm</button>
          </div>
        </div>
        <div class="buyer-shell">
          <aside class="buyer-sidebar ${gState.adminSidebarOpen ? "open" : ""}" aria-label="Platform Admin Navigation">
            <div style="padding:8px 10px 10px;border-bottom:1px solid var(--color-border-subtle);margin-bottom:6px;">
              <div style="font-size:13px;font-weight:700;color:var(--color-danger);">PLATFORM_ADMIN</div>
              <div style="font-size:11px;color:var(--color-text-muted);">MFA Verified (Simulated)</div>
            </div>
            <div class="buyer-nav-group">Platform Operations</div>
            ${nav.map((n) => `<a href="${n.href}" class="buyer-nav-link ${activeKey === n.key ? "active" : ""}">${n.label}</a>`).join("")}
          </aside>
          <div style="min-width:0;">
            <h1 style="margin:0 0 4px;font-size:24px;">${esc(title)}</h1>
            <div style="font-size:12px;color:var(--color-text-secondary);margin-bottom:16px;">Isolated realm • Routine confidential quotation access blocked (DEC-004) • Non-consented Break-Glass disabled (OD-M5).</div>
            ${gState.adminActionMsg ? `<div class="alert alert-info" style="margin-bottom:14px;"><span>${esc(gState.adminActionMsg)}</span></div>` : ""}
            ${innerHtml}
          </div>
        </div>
      </div></section>`;
  }

  function route(path) {
    if (path === "/org/overview") {
      const active = gState.members.filter((m) => m.status === "ACTIVE").length;
      const pendingInv = gState.invites.filter((i) => i.status === "PENDING_INVITE").length;
      const body = `<div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-label">Active Members</div><div class="kpi-value">${active}</div><div class="kpi-sub">Current organization only</div></div>
        <div class="kpi-card"><div class="kpi-label">Pending Invitations</div><div class="kpi-value">${pendingInv}</div><div class="kpi-sub">72h TTL (OD-AUTH-01)</div></div>
        <div class="kpi-card"><div class="kpi-label">Verification Tasks</div><div class="kpi-value">0</div><div class="kpi-sub">Identity verified (Demo)</div></div>
        <div class="kpi-card"><div class="kpi-label">Audit Events</div><div class="kpi-value">${gState.orgAudit.length}</div><div class="kpi-sub">Governance metadata only</div></div>
      </div>
      <div class="alert alert-info"><span><strong>No Procurement Metrics Shown:</strong> Organization Governance KPIs exclude RFQs, quotation counts, pricing, and evaluation totals.</span></div>`;
      return renderOrgShell("overview", "Organization Overview", body);
    }
    if (path === "/org/profile") {
      return renderOrgShell("profile", "Business Profile & Legal Identity", `<div class="grid grid-2">
        <div class="card"><h3 style="margin:0 0 8px;font-size:15px;">Legal &amp; Registration Identity</h3><p style="font-size:13px;color:var(--color-text-secondary);margin:0;">Legal name, tax pathway (GST / Unregistered / Exempt per DEC-022), and registered address. Edits post-verification trigger re-verification.</p></div>
        <div class="card"><h3 style="margin:0 0 8px;font-size:15px;">Private KYC Vault (Non-Public)</h3><p style="font-size:13px;color:var(--color-text-secondary);margin:0;">Private verification evidence is never exposed in public directories or supplier profiles.</p></div>
      </div>`);
    }
    if (path === "/org/team") {
      const body = `<div class="alert alert-warning" style="margin-bottom:14px;"><span><strong>Last-Admin Protection (atomicOrgAdminLock):</strong> The sole active ORG_ADMIN cannot be suspended, offboarded, or stripped of ORG_ADMIN. No custom role builder is permitted (DEC-018).</span></div>
        <div class="table-wrap"><table><thead><tr><th>Member</th><th>Status</th><th>Fixed Role Presets</th><th>Other Orgs</th><th>Action</th></tr></thead><tbody>
        ${gState.members.map((m) => `<tr>
          <td><strong>${esc(m.name)}</strong><div style="font-size:11px;color:var(--color-text-muted);">${esc(m.email)}</div></td>
          <td><span class="badge ${m.status === "ACTIVE" ? "badge-success" : m.status === "SUSPENDED_MEMBER" ? "badge-warning" : "badge-declared"}">${esc(m.status)}</span></td>
          <td style="font-size:12px;" class="mono">${esc(m.roles.join(", ") || "None")}${m.isLastAdmin ? " ★" : ""}</td>
          <td style="font-size:12px;">${m.otherOrgs} unrelated</td>
          <td>${m.status === "OFFBOARDED_MEMBER" ? `<span style="font-size:11px;color:var(--color-text-muted);">Terminal</span>` : `<button type="button" class="btn btn-secondary btn-sm" data-org-toggle-mem="${esc(m.id)}">${m.status === "ACTIVE" ? "Suspend" : "Restore"}</button>`}</td>
        </tr>`).join("")}
      </tbody></table></div>`;
      return renderOrgShell("team", "Team & Role Assignment", body);
    }
    if (path === "/org/invitations") {
      const body = `<div class="card" style="margin-bottom:14px;">
        <h3 style="margin:0 0 8px;font-size:15px;">Invite Member (Fixed Role Preset)</h3>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <input id="org-inv-email" class="input" type="email" placeholder="colleague@company-demo.in" style="flex:1;min-width:200px;" />
          <select id="org-inv-preset" style="min-width:200px;"><option value="BUYER_TECH_EVALUATOR">BUYER_TECH_EVALUATOR</option><option value="BUYER_COMM_EVALUATOR">BUYER_COMM_EVALUATOR</option><option value="VENDOR_SALES_EXEC">VENDOR_SALES_EXEC</option><option value="VENDOR_BID_MANAGER">VENDOR_BID_MANAGER</option></select>
          <button type="button" id="org-inv-send" class="btn btn-primary btn-sm">Send Invite</button>
        </div>
      </div>
      <div class="table-wrap"><table><thead><tr><th>Invite ID</th><th>Recipient</th><th>Role Preset</th><th>Status</th><th>Expiry</th></tr></thead><tbody>
        ${gState.invites.map((i) => `<tr><td class="mono">${esc(i.id)}</td><td>${esc(i.email)}</td><td class="mono" style="font-size:12px;">${esc(i.preset)}</td><td><span class="badge ${i.status === "PENDING_INVITE" ? "badge-info" : "badge-declared"}">${esc(i.status)}</span></td><td style="font-size:12px;">${esc(i.expires)}</td></tr>`).join("")}
      </tbody></table></div>`;
      return renderOrgShell("invitations", "Member Invitations", body);
    }
    if (path === "/org/audit") {
      const body = `<div class="table-wrap"><table><thead><tr><th>Event ID</th><th>Timestamp</th><th>Actor</th><th>Action</th><th>Resource</th><th>Note (Redacted)</th></tr></thead><tbody>
        ${gState.orgAudit.map((a) => `<tr><td class="mono">${esc(a.id)}</td><td style="font-size:12px;">${esc(a.ts)}</td><td>${esc(a.actor)}</td><td class="mono" style="font-size:12px;">${esc(a.action)}</td><td class="mono">${esc(a.resource)}</td><td style="font-size:12px;color:var(--color-text-secondary);">${esc(a.note)}</td></tr>`).join("")}
      </tbody></table></div>`;
      return renderOrgShell("audit", "Organization Governance Audit History", body);
    }

    if (path === "/admin/login") return renderAdminShell("dashboard", "Admin Sign In", "");
    if (path === "/admin/dashboard") {
      const body = `<div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-label">Pending KYC Reviews</div><div class="kpi-value">${gState.kyc.filter((k) => k.status === "PENDING_REVIEW").length}</div><div class="kpi-sub">Queue: /admin/kyc</div></div>
        <div class="kpi-card"><div class="kpi-label">Pending Cert Reviews</div><div class="kpi-value">${gState.certs.filter((c) => c.status === "PENDING_VERIFICATION").length}</div><div class="kpi-sub">Date-bound vs Tax</div></div>
        <div class="kpi-card"><div class="kpi-label">Moderation Reports</div><div class="kpi-value">${gState.modCases.length}</div><div class="kpi-sub">Zero bid access</div></div>
        <div class="kpi-card"><div class="kpi-label">Break-Glass Requests</div><div class="kpi-value">${gState.breakGlass.length}</div><div class="kpi-sub">Consent-only (OD-M5)</div></div>
      </div>`;
      return renderAdminShell("dashboard", "Platform Admin Dashboard", body);
    }
    if (path === "/admin/kyc") {
      const body = `<div class="table-wrap"><table><thead><tr><th>Request</th><th>Organization</th><th>Pathway</th><th>AV Scan</th><th>Status</th><th>Action</th></tr></thead><tbody>
        ${gState.kyc.map((k) => `<tr><td class="mono">${esc(k.id)}</td><td><strong>${esc(k.org)}</strong><div style="font-size:11px;color:var(--color-text-muted);">${esc(k.note)}</div></td><td class="mono" style="font-size:12px;">${esc(k.pathway)}</td><td><span class="badge badge-success">${esc(k.avScan)}</span></td><td><span class="badge ${k.status === "BASIC_VERIFIED" ? "badge-success" : k.status === "CORRECTION_REQUIRED" ? "badge-warning" : "badge-info"}">${esc(k.status)}</span></td><td>${k.status !== "BASIC_VERIFIED" ? `<button type="button" class="btn btn-primary btn-sm" data-kyc-act="${esc(k.id)}:BASIC_VERIFIED">Approve</button> <button type="button" class="btn btn-secondary btn-sm" data-kyc-act="${esc(k.id)}:CORRECTION_REQUIRED">Request Fix</button>` : "Reviewed"}</td></tr>`).join("")}
      </tbody></table></div>`;
      return renderAdminShell("kyc", "Verification Review Queue", body);
    }
    if (path === "/admin/certs") {
      const body = `<div class="table-wrap"><table><thead><tr><th>ID</th><th>Organization</th><th>Evidence</th><th>Kind</th><th>Valid Until</th><th>Status</th></tr></thead><tbody>
        ${gState.certs.map((c) => `<tr><td class="mono">${esc(c.id)}</td><td>${esc(c.org)}</td><td><strong>${esc(c.name)}</strong></td><td class="mono" style="font-size:11px;">${esc(c.kind)}</td><td class="mono" style="font-size:12px;">${esc(c.validUntil)}</td><td><span class="badge ${c.status === "ACTIVE_VERIFIED" ? "badge-success" : "badge-warning"}">${esc(c.status)}</span></td></tr>`).join("")}
      </tbody></table></div>`;
      return renderAdminShell("certs", "Certificate & Authorization Review", body);
    }
    if (path === "/admin/moderation") {
      const body = `<div class="table-wrap"><table><thead><tr><th>Case</th><th>Target</th><th>Category</th><th>Status</th><th>Action</th></tr></thead><tbody>
        ${gState.modCases.map((m) => `<tr><td class="mono">${esc(m.id)}</td><td><strong>${esc(m.target)}</strong><div style="font-size:11px;color:var(--color-text-muted);">${esc(m.note)}</div></td><td>${esc(m.category)}</td><td><span class="badge ${m.status === "RESOLVED" ? "badge-success" : "badge-warning"}">${esc(m.status)}</span></td><td>${m.status !== "RESOLVED" ? `<button type="button" class="btn btn-secondary btn-sm" data-mod-resolve="${esc(m.id)}">Resolve &amp; Log</button>` : "Closed"}</td></tr>`).join("")}
      </tbody></table></div>`;
      return renderAdminShell("moderation", "Moderation & Abuse Queue", body);
    }
    if (path === "/admin/break-glass") {
      const body = `<div class="alert alert-warning" style="margin-bottom:14px;"><span><strong>Consent-Only Break-Glass (DEC-025 / OD-M5):</strong> Non-consented exceptional access is strictly disabled. One organization can never authorize disclosure of another organization's confidential records.</span></div>
        <div class="table-wrap"><table><thead><tr><th>Grant ID</th><th>Scoped Resource</th><th>Purpose</th><th>Consent Status</th><th>Actions</th></tr></thead><tbody>
        ${gState.breakGlass.map((b) => `<tr><td class="mono">${esc(b.id)}</td><td class="mono" style="font-size:12px;">${esc(b.resourceRef)}</td><td style="font-size:12px;">${esc(b.purpose)}</td><td><span class="badge ${b.consentStatus === "CONSENTED_ACTIVE" ? "badge-success" : b.consentStatus === "REVOKED" ? "badge-danger" : "badge-warning"}">${esc(b.consentStatus)}</span></td><td style="display:flex;gap:6px;flex-wrap:wrap;"><button type="button" class="btn btn-primary btn-sm" data-bg-act="${esc(b.id)}:CONSENT">Simulate Owner Consent</button><button type="button" class="btn btn-secondary btn-sm" data-bg-act="${esc(b.id)}:REVOKE">Revoke</button><button type="button" class="btn btn-secondary btn-sm" disabled>Non-Consented Override (Disabled)</button></td></tr>`).join("")}
      </tbody></table></div>`;
      return renderAdminShell("break-glass", "Consent-Only Break-Glass Governance", body);
    }
    if (path === "/admin/audit") {
      const body = `<div class="table-wrap"><table><thead><tr><th>Event ID</th><th>Timestamp</th><th>Actor</th><th>Org</th><th>Action</th><th>Resource</th><th>Note</th></tr></thead><tbody>
        ${gState.platformAudit.map((a) => `<tr><td class="mono">${esc(a.id)}</td><td style="font-size:12px;">${esc(a.ts)}</td><td class="mono" style="font-size:11px;">${esc(a.actor)}</td><td>${esc(a.org)}</td><td class="mono" style="font-size:11px;">${esc(a.action)}</td><td class="mono">${esc(a.resource)}</td><td style="font-size:12px;">${esc(a.note)}</td></tr>`).join("")}
      </tbody></table></div>`;
      return renderAdminShell("audit", "Platform Metadata Audit Log", body);
    }
    return null;
  }

  function bindHandlers(rerender) {
    const orgSb = document.getElementById("org-sb-toggle");
    if (orgSb) orgSb.onclick = () => { gState.orgSidebarOpen = !gState.orgSidebarOpen; rerender(); };
    const admSb = document.getElementById("adm-sb-toggle");
    if (admSb) admSb.onclick = () => { gState.adminSidebarOpen = !gState.adminSidebarOpen; rerender(); };
    const mfaBtn = document.getElementById("adm-mfa-submit");
    if (mfaBtn) mfaBtn.onclick = () => {
      const v = (document.getElementById("adm-mfa-input")?.value || "").trim();
      if (v === "123456") { gState.adminAuthed = true; gState.adminMfaMsg = ""; window.location.hash = "#/admin/dashboard"; }
      else { gState.adminMfaMsg = "Invalid demo MFA code. Enter 123456 for prototype simulation."; }
      rerender();
    };
    const logoutBtn = document.getElementById("adm-logout");
    if (logoutBtn) logoutBtn.onclick = () => { gState.adminAuthed = false; window.location.hash = "#/admin/login"; rerender(); };

    document.querySelectorAll("[data-org-toggle-mem]").forEach((b) => {
      b.onclick = () => {
        const res = suspendMember(b.getAttribute("data-org-toggle-mem"));
        gState.orgActionMsg = res.ok ? `Membership updated to ${res.status}. Audit event recorded.` : `Blocked: ${res.error} — sole active ORG_ADMIN is protected.`;
        rerender();
      };
    });
    const invBtn = document.getElementById("org-inv-send");
    if (invBtn) invBtn.onclick = () => {
      const em = (document.getElementById("org-inv-email")?.value || "").trim();
      const pr = document.getElementById("org-inv-preset")?.value || "BUYER_TECH_EVALUATOR";
      if (!em.includes("@")) { gState.orgActionMsg = "Enter a valid recipient email address."; rerender(); return; }
      gState.invites.unshift({ id: `INV-2026-${Math.floor(Math.random() * 90 + 10)}`, email: em, preset: pr, status: "PENDING_INVITE", expires: "72h TTL (Simulated)" });
      gState.orgActionMsg = `Simulated invitation created for ${em} (${pr}).`;
      rerender();
    };
    document.querySelectorAll("[data-kyc-act]").forEach((b) => {
      b.onclick = () => {
        const [id, st] = b.getAttribute("data-kyc-act").split(":");
        const k = gState.kyc.find((x) => x.id === id);
        if (k) { k.status = st; gState.adminActionMsg = `${id} updated to ${st}. Audit logged.`; }
        rerender();
      };
    });
    document.querySelectorAll("[data-mod-resolve]").forEach((b) => {
      b.onclick = () => {
        const id = b.getAttribute("data-mod-resolve");
        const m = gState.modCases.find((x) => x.id === id);
        if (m) { m.status = "RESOLVED"; gState.adminActionMsg = `${id} resolved & logged cleanly.`; }
        rerender();
      };
    });
    document.querySelectorAll("[data-bg-act]").forEach((b) => {
      b.onclick = () => {
        const [id, act] = b.getAttribute("data-bg-act").split(":");
        const res = updateBreakGlass(id, act);
        gState.adminActionMsg = res.ok ? `${id} status: ${res.status}. Audit logged.` : `Blocked: ${res.error}`;
        rerender();
      };
    });
  }

  window.GOV_ADMIN = { route, bindHandlers, resetGovernanceState, suspendMember, updateBreakGlass };
})();
