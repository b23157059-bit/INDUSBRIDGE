/* Phase 3.4 Simulated Authentication & Organization Onboarding Flows */
/* Static browser memory simulation only — zero passwords or sensitive files stored in localStorage/servers. */

(function () {
  const A = window.SYNTHETIC_AUTH;

  function esc(str) {
    return String(str ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[m]));
  }

  function clonePersona(id) {
    return JSON.parse(JSON.stringify(A.personas[id] || A.personas.anon));
  }

  const authState = {
    personaId: "anon",
    session: clonePersona("anon"),
    pendingSignup: { name: "", email: "", intent: "", phone: "", verified: false, tokenExpired: false, resendNotice: "" },
    loginMode: "normal", // normal | invalid | ratelimit | suspended
    showPwd: false,
    forgotSent: false,
    resetDone: false,
    inviteFeedback: "",
    wizard: {
      step: 1,
      submitted: false,
      avScanError: false,
      duplicateGstin: false,
      capability: "BUYER",
      legalName: "",
      displayName: "",
      orgType: "Private Limited",
      country: "India",
      state: "Maharashtra",
      city: "",
      contactEmail: "",
      contactPhone: "",
      taxPathway: "GST_REGULAR",
      gstin: "",
      categories: ["electrical-equipment"],
      activities: "",
      supplierClass: "Manufacturer",
      regions: "Maharashtra, Gujarat",
      buyerPresets: ["BUYER_SOLO_COMPLETE"],
      vendorPresets: ["VENDOR_SOLO_COMPLETE"],
      reauthConfirmed: true,
      evidenceFile: "Sample_Entity_Proof_Placeholder.pdf (Synthetic)"
    }
  };

  function getActiveOrg() {
    if (!authState.session.user || !authState.session.activeOrgId) return null;
    return authState.session.orgs.find((o) => o.orgId === authState.session.activeOrgId) || null;
  }

  function hasRole(org, prefixOrExact) {
    if (!org) return false;
    return org.roles.some((r) => r === prefixOrExact || r.startsWith(prefixOrExact));
  }

  /* A9: Normalize & allowlist post-login redirects strictly (reject external URLs & malformed paths) */
  function safeRedirectTarget(nextParam) {
    const allowed = ["/onboarding", "/orgs/new", "/suppliers", "/products", "/buyer/dashboard", "/vendor/dashboard", "/org/verification"];
    if (!nextParam) return null;
    try {
      const raw = String(nextParam).trim();
      if (/^(https?:)?\/\//i.test(raw) || /\\/.test(raw) || raw.includes("..")) return null;
      const clean = raw.replace(/^#/, "").split("?")[0];
      if (!clean.startsWith("/")) return null;
      return allowed.some((p) => clean === p || clean.startsWith(p + "/")) ? clean : null;
    } catch {
      return null;
    }
  }

  function applyPersona(id) {
    authState.personaId = id;
    authState.session = clonePersona(id);
    const sel = document.getElementById("sim-persona-select");
    if (sel) sel.value = id;
  }

  function resetAllAuth(defaultIntent = "") {
    applyPersona("anon");
    authState.pendingSignup = { name: "", email: "", intent: defaultIntent, phone: "", verified: false, tokenExpired: false, resendNotice: "" };
    authState.loginMode = "normal";
    authState.forgotSent = false;
    authState.resetDone = false;
    authState.wizard.step = 1;
    authState.wizard.submitted = false;
    authState.wizard.duplicateGstin = false;
    authState.wizard.avScanError = false;
    authState.wizard.capability = defaultIntent === "vendor" ? "VENDOR" : "BUYER";
  }

  function renderHeaderAuthControls() {
    const loginLink = document.getElementById("header-login-link");
    const regLink = document.getElementById("header-register-link");
    const ctxBar = document.getElementById("auth-context-bar");
    const user = authState.session.user;

    if (!user) {
      if (loginLink) { loginLink.href = "#/login"; loginLink.textContent = "Log In"; }
      if (regLink) { regLink.href = "#/register"; regLink.textContent = "Join Network"; regLink.className = "btn btn-primary btn-sm"; }
      if (ctxBar) { ctxBar.hidden = true; ctxBar.innerHTML = ""; }
      return;
    }

    if (loginLink) { loginLink.href = "#/account/settings"; loginLink.textContent = user.name.split(" ")[0]; }
    if (regLink) {
      regLink.href = user.emailVerified ? (getActiveOrg() ? "#/org/verification" : "#/onboarding") : "#/verify-email";
      regLink.textContent = getActiveOrg() ? "Company Settings" : (user.emailVerified ? "Set Up Company" : "Verify Email");
      regLink.className = "btn btn-accent btn-sm";
    }

    if (!ctxBar) return;
    const org = getActiveOrg();
    const orgs = authState.session.orgs;
    const vInfo = org ? (A.verificationStates[org.verificationState] || A.verificationStates.VERIFICATION_PENDING) : null;
    const canBuyer = org && (org.capability === "BUYER" || org.capability === "BOTH") && hasRole(org, "BUYER_");
    const canVendor = org && (org.capability === "VENDOR" || org.capability === "BOTH") && hasRole(org, "VENDOR_");

    ctxBar.hidden = false;
    ctxBar.innerHTML = `
      <div class="container auth-context-inner">
        <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
          <span class="badge badge-demo">Simulated Session</span>
          <span style="font-size:12px;"><strong>${esc(user.name)}</strong> (${esc(user.email)})</span>
          ${orgs.length > 1
            ? `<label style="display:inline-flex;align-items:center;gap:6px;font-size:12px;">
                 <span>Org:</span>
                 <select id="ctx-org-switch" aria-label="Switch Active Organization" style="min-height:30px;padding:3px 8px;width:auto;font-size:12px;">
                   ${orgs.map((o) => `<option value="${esc(o.orgId)}" ${o.orgId === org.orgId ? "selected" : ""}>${esc(o.displayName)} (${esc(o.capability)})</option>`).join("")}
                 </select>
               </label>`
            : org
              ? `<span style="font-size:12px;color:var(--color-brand-primary);"><strong>Org:</strong> ${esc(org.displayName)}</span>`
              : `<span class="badge badge-info">No Organization Active</span>`}
          ${org && vInfo ? `<a href="#/org/verification" class="badge ${vInfo.badge}" style="text-decoration:none;">${esc(vInfo.label)}</a>` : ""}
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
          ${org && (canBuyer || canVendor) && org.verificationState !== "SUSPENDED"
            ? `<div class="segmented" role="group" aria-label="Workspace Switcher">
                 ${canBuyer ? `<button type="button" class="seg-btn ${authState.session.activeWorkspace === "BUYER" ? "active" : ""}" data-ws-switch="BUYER">Buyer Workspace</button>` : ""}
                 ${canVendor ? `<button type="button" class="seg-btn ${authState.session.activeWorkspace === "VENDOR" ? "active" : ""}" data-ws-switch="VENDOR">Vendor Workspace</button>` : ""}
               </div>`
            : ""}
          ${org && org.roles.includes("ORG_ADMIN") && !canBuyer && !canVendor
            ? `<span class="badge badge-declared" title="ORG_ADMIN alone never grants procurement bid viewing">Org Governance Only</span>` : ""}
          ${org ? `<a href="#/orgs/new" class="btn btn-secondary btn-sm" style="min-height:30px;padding:3px 10px;font-size:12px;">+ New Org</a>` : `<a href="#/onboarding" class="btn btn-primary btn-sm" style="min-height:30px;padding:3px 10px;font-size:12px;">Complete Onboarding</a>`}
          <a href="#/account/settings" class="btn btn-secondary btn-sm" style="min-height:30px;padding:3px 10px;font-size:12px;">Account</a>
          <a href="#/logout" class="btn btn-secondary btn-sm" style="min-height:30px;padding:3px 10px;font-size:12px;">Sign Out</a>
        </div>
      </div>`;
  }

  function pwdInputHtml(id, label, placeholder) {
    const t = authState.showPwd ? "text" : "password";
    return `
      <div>
        <label class="label" for="${id}">${esc(label)}</label>
        <div class="password-wrap">
          <input id="${id}" class="input" type="${t}" required placeholder="${esc(placeholder)}" autocomplete="off" />
          <button type="button" class="btn btn-secondary btn-sm toggle-pwd-btn" aria-label="${authState.showPwd ? "Hide password" : "Show password"}" style="min-height:40px;white-space:nowrap;">${authState.showPwd ? "Hide" : "Show"}</button>
        </div>
      </div>`;
  }

  function renderLogin(qs) {
    const reason = qs.get("reason");
    const nextUrl = safeRedirectTarget(qs.get("next"));
    return `
      <section class="section"><div class="container">
        <div class="card auth-shell">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            <span class="badge badge-demo">Simulated Auth Only — No Real Credentials</span>
            <span style="font-size:12px;color:var(--color-text-muted);">Open B2B Network</span>
          </div>
          <h1 style="margin:0 0 6px;font-size:22px;">Member Sign In</h1>
          <p style="margin:0 0 16px;color:var(--color-text-secondary);font-size:13px;">Sign in to your personal account to access your authorized organizations and procurement workspaces.</p>
          ${reason === "expired" ? `<div class="alert alert-warning" role="alert">Your previous session expired. Sign in again to continue safely${nextUrl ? ` to <span class="mono">${esc(nextUrl)}</span>` : ""}.</div>` : ""}
          ${authState.loginMode === "invalid" ? `<div class="alert alert-danger" role="alert">Email or password did not match any active account. *(Generic message prevents account enumeration.)*</div>` : ""}
          ${authState.loginMode === "ratelimit" ? `<div class="alert alert-warning" role="alert"><strong>Too Many Attempts (429 Cooldown):</strong> Please wait before retrying sign-in.</div>` : ""}

          <form id="sim-login-form" novalidate style="display:grid;gap:14px;">
            <div>
              <label class="label" for="login-email">Work Email *</label>
              <input id="login-email" class="input" type="email" required value="rajesh.kulkarni@acme-demo.in" />
            </div>
            ${pwdInputHtml("login-pwd", "Password *", "Enter any sample password (never saved)")}
            <div id="login-inline-err"></div>
            <button type="submit" class="btn btn-primary" ${authState.loginMode === "ratelimit" ? "disabled" : ""}>Sign In (Simulated)</button>
          </form>

          <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--color-border-subtle);display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;font-size:13px;">
            <a href="#/forgot-password">Forgot password?</a>
            <a href="#/register">New user? Create Account →</a>
          </div>

          <div style="margin-top:14px;background:var(--color-bg-page);border:1px solid var(--color-border-subtle);border-radius:var(--radius-md);padding:10px;">
            <div style="font-size:12px;font-weight:600;margin-bottom:6px;color:var(--color-text-secondary);">Simulate Auth States:</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              <button type="button" class="btn btn-secondary btn-sm" data-login-sim="normal">Valid Dual-Org Sign In</button>
              <button type="button" class="btn btn-secondary btn-sm" data-login-sim="invalid">Invalid Creds</button>
              <button type="button" class="btn btn-secondary btn-sm" data-login-sim="ratelimit">Rate Limit (429)</button>
              <a href="#/account-suspended" class="btn btn-secondary btn-sm">Suspended Account</a>
              <a href="#/errors/session-expired" class="btn btn-secondary btn-sm">Session Expired</a>
            </div>
          </div>
        </div>
      </div></section>`;
  }

  function renderRegister(qs) {
    const intent = qs.get("intent") || authState.pendingSignup.intent;
    if (intent === "buyer" || intent === "vendor") {
      authState.pendingSignup.intent = intent;
      authState.wizard.capability = intent === "vendor" ? "VENDOR" : "BUYER";
    }
    return `
      <section class="section"><div class="container">
        <div class="card auth-shell">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            <span class="badge badge-demo">Simulated Registration — Zero Real DB</span>
          </div>
          <h1 style="margin:0 0 6px;font-size:22px;">Create Your Personal Account</h1>
          <p style="margin:0 0 12px;color:var(--color-text-secondary);font-size:13px;">Register your individual identity first, verify your work email, then create or join an organization (one organization can operate as Buyer, Supplier, or Both).</p>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-bottom:14px;">
            <a href="#/register?intent=buyer" class="choice-card" style="padding:12px;text-decoration:none;border:2px solid ${intent === "buyer" ? "var(--color-brand-primary)" : "var(--color-border-subtle)"};border-radius:8px;display:block;">
              <strong style="font-size:14px;color:var(--color-brand-primary);">Join as Buyer</strong>
              <div style="font-size:11px;color:var(--color-text-secondary);margin-top:3px;">Initial setup asks for organization, <em>industry sector</em>, and location. Industry sector never restricts what you can source.</div>
            </a>
            <a href="#/register?intent=vendor" class="choice-card" style="padding:12px;text-decoration:none;border:2px solid ${intent === "vendor" ? "var(--color-brand-accent)" : "var(--color-border-subtle)"};border-radius:8px;display:block;">
              <strong style="font-size:14px;color:var(--color-brand-accent);">Join as Supplier</strong>
              <div style="font-size:11px;color:var(--color-text-secondary);margin-top:3px;">Initial setup asks for organization, <em>products/services offered</em>, and location. Detailed classifications &amp; catalogs are added progressively.</div>
            </a>
          </div>
          ${intent === "buyer" || intent === "vendor"
            ? `<div class="alert alert-info"><span><strong>Suggested Path Preserved:</strong> Onboarding will suggest <strong>${intent === "buyer" ? "Buyer" : "Supplier"}</strong> capability (you can enable Both later with verification — selecting a path never grants procurement permissions automatically).</span></div>` : ""}

          <form id="sim-register-form" novalidate style="display:grid;gap:14px;">
            <div>
              <label class="label" for="reg-name">Full Name *</label>
              <input id="reg-name" class="input" required value="${esc(authState.pendingSignup.name)}" placeholder="e.g., Aarav Mehta" />
            </div>
            <div>
              <label class="label" for="reg-email">Work Email *</label>
              <input id="reg-email" class="input" type="email" required value="${esc(authState.pendingSignup.email)}" placeholder="name@company.in" />
            </div>
            <div style="font-size:12px;color:var(--color-text-muted);"><strong>Ownership-first signup:</strong> Confirm your email first, then choose your password (15–128 characters, password manager friendly). No password is stored before email ownership is verified.</div>
            <div>
              <label class="label" for="reg-phone">Phone Number (Optional)</label>
              <input id="reg-phone" class="input" type="tel" value="${esc(authState.pendingSignup.phone)}" placeholder="+91 98XXXXXXXX (Optional)" />
            </div>
            <label style="display:flex;gap:8px;align-items:flex-start;font-size:12px;color:var(--color-text-secondary);cursor:pointer;">
              <input type="checkbox" id="reg-terms" checked />
              <span>I acknowledge the placeholder Terms of Use &amp; Privacy Notice (Subject to legal review prior to commercial launch).</span>
            </label>
            <div id="reg-inline-err"></div>
            <button type="submit" class="btn btn-primary">Continue &amp; Verify Email</button>
          </form>

          <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--color-border-subtle);font-size:13px;">
            Already have an account? <a href="#/login">Sign In →</a>
          </div>
        </div>
      </div></section>`;
  }

  function renderVerifyEmail(qs) {
    const isInvalid = qs.get("state") === "invalid" || authState.pendingSignup.tokenExpired;
    const email = authState.pendingSignup.email || "aarav.mehta@demo-plant.in";
    return `
      <section class="section"><div class="container">
        <div class="card auth-shell">
          <span class="badge badge-demo" style="margin-bottom:10px;">Simulated Email Verification</span>
          <h1 style="margin:0 0 8px;font-size:22px;">${isInvalid ? "Verification Link Expired or Invalid" : "Verify Your Work Email"}</h1>
          ${isInvalid
            ? `<div class="alert alert-danger" role="alert">This single-use email verification link has expired (24-hour TTL) or was already consumed.</div>`
            : `<p style="color:var(--color-text-secondary);font-size:13px;">We dispatched a purpose-bound single-use verification link (24h TTL, 60s resend cooldown) to <strong>${esc(email)}</strong>. Email verification is required before creating an organization.</p>`}
          ${authState.pendingSignup.resendNotice ? `<div class="alert alert-success">${esc(authState.pendingSignup.resendNotice)}</div>` : ""}
          <div style="display:grid;gap:10px;margin-top:16px;">
            ${!isInvalid && !authState.pendingSignup.verified
              ? `<button type="button" id="sim-verify-complete" class="btn btn-primary">Confirm Email Address →</button>`
              : ""}
            ${!isInvalid && authState.pendingSignup.verified
              ? `<form id="sim-setup-pwd-form" novalidate style="display:grid;gap:10px;border-top:1px solid var(--color-border-subtle);padding-top:12px;">
                   <div class="alert alert-success">Email confirmed! Review your name and set your password (simulated 15-minute setup window).</div>
                   <div><label class="label" for="setup-sim-name">Full Name *</label><input id="setup-sim-name" class="input" value="${esc(authState.pendingSignup.name)}" /></div>
                   ${pwdInputHtml("setup-sim-pwd", "Set Password * (Min 15 characters)", "Passphrase or password manager (15–128 chars)")}
                   <div id="setup-sim-err"></div>
                   <button type="submit" class="btn btn-primary">Finish Account Setup →</button>
                 </form>`
              : ""}
            <button type="button" id="sim-resend-verify" class="btn btn-secondary">Resend Verification Link</button>
            <a href="#/verify-email?state=${isInvalid ? "pending" : "invalid"}" class="btn btn-ghost">${isInvalid ? "Return to Pending Verification View" : "Simulate Expired / Invalid Link State"}</a>
          </div>
        </div>
      </div></section>`;
  }

  function renderForgotReset(mode, qs) {
    if (mode === "forgot") {
      return `
        <section class="section"><div class="container">
          <div class="card auth-shell">
            <span class="badge badge-demo" style="margin-bottom:10px;">Simulated Password Recovery</span>
            <h1 style="margin:0 0 6px;font-size:22px;">Reset Your Password</h1>
            <p style="color:var(--color-text-secondary);font-size:13px;">Enter your work email address to receive a single-use expiring recovery link.</p>
            ${authState.forgotSent
              ? `<div class="alert alert-success" role="status">If an active account matches that email, a single-use reset link has been sent cleanly without revealing registration status.</div>
                 <a href="#/reset-password" class="btn btn-primary" style="width:100%;">Simulate Opening Single-Use Reset Link →</a>`
              : `<form id="sim-forgot-form" novalidate style="display:grid;gap:14px;">
                   <div><label class="label" for="forgot-email">Work Email *</label><input id="forgot-email" class="input" type="email" required placeholder="name@company.in" /></div>
                   <div id="forgot-err"></div>
                   <button type="submit" class="btn btn-primary">Send Recovery Instructions</button>
                 </form>`}
            <div style="margin-top:14px;font-size:13px;"><a href="#/login">← Back to Sign In</a></div>
          </div>
        </div></section>`;
    }

    const done = qs.get("state") === "confirmed" || authState.resetDone;
    return `
      <section class="section"><div class="container">
        <div class="card auth-shell">
          <span class="badge badge-demo" style="margin-bottom:10px;">Simulated Recovery Step</span>
          ${done
            ? `<h1 style="margin:0 0 8px;font-size:22px;">Password Updated &amp; Sessions Revoked</h1>
               <div class="alert alert-success">Password updated cleanly. All prior active sessions across browsers were revoked for account safety.</div>
               <a href="#/login" class="btn btn-primary" style="width:100%;">Continue to Member Sign In →</a>`
            : `<h1 style="margin:0 0 6px;font-size:22px;">Choose a New Password</h1>
               <p style="color:var(--color-text-secondary);font-size:13px;">Saving a new password will immediately revoke all existing sessions on other devices.</p>
               <form id="sim-reset-form" novalidate style="display:grid;gap:14px;">
                 ${pwdInputHtml("reset-pwd1", "New Password *", "Minimum 10 characters")}
                 ${pwdInputHtml("reset-pwd2", "Confirm New Password *", "Repeat password")}
                 <div id="reset-err"></div>
                 <button type="submit" class="btn btn-primary">Save Password &amp; Revoke Old Sessions</button>
               </form>`}
        </div>
      </div></section>`;
  }

  function renderOnboardingHub() {
    const user = authState.session.user;
    if (!user) {
      applyPersona("no_org");
    }
    return `
      <section class="section"><div class="container">
        <div style="font-size:12px;color:var(--color-text-secondary);margin-bottom:8px;"><a href="#/">Home</a> &gt; Account Onboarding</div>
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
          <div>
            <h1 style="margin:0 0 4px;font-size:24px;">Welcome, ${esc(authState.session.user.name)}</h1>
            <p style="margin:0;color:var(--color-text-secondary);font-size:13px;">Your personal email is verified. Choose how you want to connect your business organization—automatic joining by domain name is disabled for security.</p>
          </div>
          <span class="badge badge-info">Verified Human (0 Active Orgs)</span>
        </div>

        <div class="grid grid-3">
          <div class="card" style="border-top:3px solid var(--color-brand-primary);display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
            <div>
              <h2 style="margin:0 0 8px;font-size:17px;color:var(--color-brand-primary);">1. Create New Organization</h2>
              <p style="color:var(--color-text-secondary);font-size:13px;">Register your company as a <strong>Buyer</strong>, <strong>Vendor</strong>, or <strong>Dual-Capability</strong> entity in 7 quick steps.</p>
            </div>
            <a href="#/orgs/new" class="btn btn-primary">Start 7-Step Wizard →</a>
          </div>

          <div class="card" style="border-top:3px solid var(--color-accent-interactive);display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
            <div>
              <h2 style="margin:0 0 8px;font-size:17px;color:var(--color-accent-interactive);">2. Accept Organization Invite</h2>
              <p style="color:var(--color-text-secondary);font-size:13px;">Joining an existing company team? Test synthetic invitation token flows below:</p>
              <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">
                <a href="#/invitations/valid-invite" class="btn btn-secondary btn-sm">Valid Invite</a>
                <a href="#/invitations/mismatch-invite" class="btn btn-secondary btn-sm">Email Mismatch</a>
                <a href="#/invitations/expired-invite" class="btn btn-secondary btn-sm">Expired Invite</a>
                <a href="#/invitations/revoked-invite" class="btn btn-secondary btn-sm">Revoked Invite</a>
              </div>
            </div>
          </div>

          <div class="card" style="border-top:3px solid var(--color-border-control);display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
            <div>
              <h2 style="margin:0 0 8px;font-size:17px;">3. Continue Public Discovery</h2>
              <p style="color:var(--color-text-secondary);font-size:13px;">Explore industrial categories, supplier profiles, and product specifications freely without setting up an organization yet.</p>
            </div>
            <a href="#/suppliers" class="btn btn-secondary">Browse Public Directory →</a>
          </div>
        </div>
      </div></section>`;
  }

  function renderInvitation(token) {
    const inv = A.invitations[token] || A.invitations["revoked-invite"];
    const user = authState.session.user;
    return `
      <section class="section"><div class="container">
        <div class="card auth-shell" style="max-width:560px;">
          <span class="badge badge-demo" style="margin-bottom:10px;">Simulated Invitation Landing</span>
          ${inv.status === "EXPIRED"
            ? `<h1 style="margin:0 0 8px;font-size:22px;">Invitation Expired</h1>
               <div class="alert alert-warning">This invitation for <strong>${esc(inv.orgName)}</strong> expired (${esc(inv.expiresLabel)}). Ask your Organization Administrator to issue a fresh invite.</div>
               <a href="#/onboarding" class="btn btn-secondary">Return to Onboarding Hub</a>`
            : inv.status === "REVOKED"
            ? `<h1 style="margin:0 0 8px;font-size:22px;">Invitation Unavailable</h1>
               <div class="alert alert-danger">This invitation link is no longer active or has been revoked. *(Internal membership audit details omitted.)*</div>
               <a href="#/" class="btn btn-secondary">Return to Homepage</a>`
            : inv.status === "EMAIL_MISMATCH"
            ? `<h1 style="margin:0 0 8px;font-size:22px;">Account Email Mismatch</h1>
               <div class="alert alert-danger">This invitation targets a different email address (<strong>${esc(inv.invitedEmail)}</strong>) than the currently signed-in account${user ? ` (${esc(user.email)})` : ""}. Auto-joining is blocked cleanly.</div>
               <div style="display:flex;gap:10px;flex-wrap:wrap;">
                 <a href="#/logout" class="btn btn-primary btn-sm">Sign Out &amp; Switch Account</a>
                 <a href="#/onboarding" class="btn btn-secondary btn-sm">Back to Onboarding</a>
               </div>`
            : `<h1 style="margin:0 0 8px;font-size:22px;">Organization Team Invitation</h1>
               <p style="color:var(--color-text-secondary);font-size:13px;">You have been invited to join <strong>${esc(inv.orgName)}</strong> (${esc(inv.expiresLabel)}).</p>
               <div style="padding:12px;background:var(--color-bg-page);border:1px solid var(--color-border-subtle);border-radius:var(--radius-md);margin-bottom:14px;">
                 <div style="font-size:12px;color:var(--color-text-muted);">Pre-Assigned Capability &amp; Roles:</div>
                 <div style="font-weight:600;margin:4px 0;">Capability: ${esc(inv.capability)}</div>
                 <div style="display:flex;flex-wrap:wrap;gap:6px;">
                   ${inv.assignedRoles.map((r) => `<span class="badge badge-info">${esc(r)}</span>`).join("")}
                 </div>
               </div>
               ${authState.inviteFeedback ? `<div class="alert alert-success">${esc(authState.inviteFeedback)}</div>` : ""}
               <div style="display:flex;flex-wrap:wrap;gap:10px;">
                 <button type="button" id="sim-accept-invite" class="btn btn-primary" data-inv-token="${esc(inv.token)}">Accept Invitation &amp; Activate Membership →</button>
                 ${!user ? `<a href="#/login" class="btn btn-secondary">Sign In with Existing Account</a>` : ""}
               </div>`}
        </div>
      </div></section>`;
  }

  function renderWizard() {
    if (!authState.session.user) applyPersona("no_org");
    const w = authState.wizard;
    const stepLabels = ["Business Role", "Business Info", "Registration", "Industrial Profile", "Initial Roles", "Verification Docs", "Review & Submit"];
    const pct = Math.round((w.step / 7) * 100);

    if (w.submitted) {
      const org = getActiveOrg();
      return `
        <section class="section"><div class="container">
          <div class="card wizard-shell">
            <span class="badge badge-demo" style="margin-bottom:10px;">Simulated Submission — Pending Review State</span>
            <h1 style="margin:0 0 8px;font-size:24px;">Organization Application Submitted</h1>
            <div class="alert alert-warning">
              <span><strong>Verification Pending:</strong> <strong>${esc(org?.legalName || w.legalName)}</strong> has been initialized cleanly. You can explore workspaces and save draft RFQs/catalog items, while live RFQ publication and confidential quoting unlock only after Basic Verification passes.</span>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:16px;">
              <a href="#/org/verification" class="btn btn-primary">Inspect Verification Status &amp; Simulator →</a>
              ${w.capability !== "VENDOR" ? `<a href="#/buyer/dashboard" class="btn btn-secondary">Preview Buyer Workspace (Pending State)</a>` : ""}
              ${w.capability !== "BUYER" ? `<a href="#/vendor/dashboard" class="btn btn-secondary">Preview Vendor Workspace (Pending State)</a>` : ""}
            </div>
          </div>
        </div></section>`;
    }

    let stepBody = "";
    if (w.step === 1) {
      stepBody = `
        <h2 style="margin:0 0 6px;font-size:18px;">Step 1: Select Organization Capability</h2>
        <p style="margin:0 0 14px;color:var(--color-text-secondary);font-size:13px;">Choose how your organization operates on the network. Capability configures workspace availability; procurement roles are explicitly assigned in Step 5.</p>
        <div style="display:grid;gap:10px;">
          ${[
            { id: "BUYER", title: "Buyer Organization", desc: "Source industrial equipment & services, manage saved vendor lists, publish RFQs, evaluate & award." },
            { id: "VENDOR", title: "Vendor / Manufacturer / Service Provider", desc: "Showcase capabilities & SKUs, manage certs & freshness, discover opportunity feeds, submit quotes." },
            { id: "BOTH", title: "Both (Dual-Capability Organization)", desc: "Single verified entity enabling both Buyer & Vendor workspaces with workspace switching (self-bidding blocked)." }
          ].map((c) => `
            <label class="choice-card ${w.capability === c.id ? "selected" : ""}">
              <input type="radio" name="wiz-cap" value="${c.id}" ${w.capability === c.id ? "checked" : ""} />
              <div><strong>${c.title}</strong><div style="font-size:12px;color:var(--color-text-secondary);">${c.desc}</div></div>
            </label>`).join("")}
        </div>`;
    } else if (w.step === 2) {
      stepBody = `
        <h2 style="margin:0 0 6px;font-size:18px;">Step 2: Business Identity Information</h2>
        <p style="margin:0 0 14px;color:var(--color-text-secondary);font-size:13px;">Provide core legal and location details. Keep optional details lightweight.</p>
        <div class="grid grid-2">
          <div><label class="label" for="w-legal">Legal Business Name *</label><input id="w-legal" class="input" value="${esc(w.legalName)}" placeholder="e.g., Western Switchgear Systems Pvt. Ltd." /></div>
          <div><label class="label" for="w-display">Public Display Name *</label><input id="w-display" class="input" value="${esc(w.displayName)}" placeholder="e.g., Western Switchgear" /></div>
          <div><label class="label" for="w-orgtype">Entity Type</label>
            <select id="w-orgtype">${["Private Limited", "LLP", "Proprietorship", "Partnership", "Public Sector"].map((t) => `<option ${w.orgType === t ? "selected" : ""}>${t}</option>`).join("")}</select>
          </div>
          <div><label class="label" for="w-country">Country</label><input id="w-country" class="input" value="${esc(w.country)}" /></div>
          <div><label class="label" for="w-state">State / UT *</label>
            <select id="w-state">${["Maharashtra", "Gujarat", "Tamil Nadu", "Karnataka", "Delhi NCR", "Other"].map((st) => `<option ${w.state === st ? "selected" : ""}>${st}</option>`).join("")}</select>
          </div>
          <div><label class="label" for="w-city">City *</label><input id="w-city" class="input" value="${esc(w.city)}" placeholder="e.g., Pune" /></div>
          <div><label class="label" for="w-cemail">Business Contact Email *</label><input id="w-cemail" class="input" type="email" value="${esc(w.contactEmail || authState.session.user.email)}" /></div>
          <div><label class="label" for="w-cphone">Business Phone *</label><input id="w-cphone" class="input" type="tel" value="${esc(w.contactPhone || "+91 20-0000-0000")}" /></div>
        </div>`;
    } else if (w.step === 3) {
      const selectedPath = A.taxPathways.find((t) => t.id === w.taxPathway) || A.taxPathways[0];
      stepBody = `
        <h2 style="margin:0 0 6px;font-size:18px;">Step 3: Business Tax &amp; Registration Pathway</h2>
        <p style="margin:0 0 14px;color:var(--color-text-secondary);font-size:13px;">GSTIN is not forced on legitimately unregistered or tax-exempt organizations (exact eligibility rules subject to domain &amp; legal validation).</p>
        <div style="display:grid;gap:8px;margin-bottom:14px;">
          ${A.taxPathways.map((tp) => `
            <label class="choice-card ${w.taxPathway === tp.id ? "selected" : ""}">
              <input type="radio" name="wiz-tax" value="${tp.id}" ${w.taxPathway === tp.id ? "checked" : ""} />
              <div><strong>${esc(tp.label)}</strong><div style="font-size:12px;color:var(--color-text-secondary);">${esc(tp.note)}</div></div>
            </label>`).join("")}
        </div>
        ${selectedPath.needsGstin ? `
          <div style="padding:12px;background:var(--color-bg-page);border:1px solid var(--color-border-subtle);border-radius:var(--radius-md);">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
              <label class="label" for="w-gstin" style="margin:0;">15-Character GSTIN *</label>
              <button type="button" id="sim-dup-gstin" class="btn btn-secondary btn-sm">Simulate Duplicate GSTIN (27AAACB1234F1Z5)</button>
            </div>
            <input id="w-gstin" class="input mono" value="${esc(w.gstin)}" maxlength="15" placeholder="e.g., 27AABCU9603R1ZM" />
            <div style="font-size:12px;color:var(--color-text-muted);margin-top:6px;">Distinct corporate branches operating under different valid GSTINs may onboard independently.</div>
          </div>` : ""}
        ${w.duplicateGstin ? `
          <div class="alert alert-danger" style="margin-top:12px;" role="alert">
            <div>
              <strong>Duplicate Active GSTIN Detected:</strong> An organization using this GSTIN is already registered on the network. Existing company staff, RFQs, and quotes remain strictly private.
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
                <a href="#/contact" class="btn btn-secondary btn-sm">Request Admin Invite / Disputed Claim</a>
                <button type="button" id="clear-dup-gstin" class="btn btn-secondary btn-sm">Use Different Branch GSTIN</button>
              </div>
            </div>
          </div>` : ""}`;
    } else if (w.step === 4) {
      stepBody = `
        <h2 style="margin:0 0 6px;font-size:18px;">Step 4: Lightweight Industrial Profile</h2>
        <p style="margin:0 0 14px;color:var(--color-text-secondary);font-size:13px;">Full product/service catalog setup happens inside your workspace after onboarding—only basic categories are needed now.</p>
        <div style="display:grid;gap:14px;">
          <div>
            <div class="label">Primary Industrial Categories (Pending Domain Validation)</div>
            <div class="grid grid-2">
              ${window.SYNTHETIC_DATA.categories.map((c) => `
                <label class="choice-card ${w.categories.includes(c.slug) ? "selected" : ""}">
                  <input type="checkbox" class="wiz-cat-chk" value="${esc(c.slug)}" ${w.categories.includes(c.slug) ? "checked" : ""} />
                  <span><strong>${esc(c.name)}</strong></span>
                </label>`).join("")}
            </div>
          </div>
          ${w.capability !== "BUYER" ? `
            <div><label class="label" for="w-sclass">Supplier Classification</label>
              <select id="w-sclass">${["Manufacturer", "OEM", "Authorized Distributor", "Contractor / Service Provider", "Trader"].map((cl) => `<option ${w.supplierClass === cl ? "selected" : ""}>${cl}</option>`).join("")}</select>
            </div>` : ""}
          <div class="grid grid-2">
            <div><label class="label" for="w-act">Core Business Activities</label><input id="w-act" class="input" value="${esc(w.activities)}" placeholder="e.g., HT switchgear assembly & testing" /></div>
            <div><label class="label" for="w-reg">Geographic Coverage</label><input id="w-reg" class="input" value="${esc(w.regions)}" /></div>
          </div>
        </div>`;
    } else if (w.step === 5) {
      stepBody = `
        <h2 style="margin:0 0 6px;font-size:18px;">Step 5: Initial Operational Roles &amp; Governance Separation</h2>
        <div class="alert alert-info"><span><strong>Organization Admin (Auto-Assigned to Creator):</strong> Manages company details, team invitations, and verification files. <strong>ORG_ADMIN does NOT automatically inherit commercial bid-viewing or quoting rights</strong> unless you also assign an operational role preset below.</span></div>
        ${w.capability !== "VENDOR" ? `
          <div style="margin-bottom:14px;">
            <div class="label">Buyer Workspace Operational Presets</div>
            <div style="display:grid;gap:8px;">
              ${A.rolePresets.BUYER.slice(0, 4).map((rp) => `
                <label class="choice-card ${w.buyerPresets.includes(rp.id) ? "selected" : ""}">
                  <input type="checkbox" class="wiz-buy-role" value="${rp.id}" ${w.buyerPresets.includes(rp.id) ? "checked" : ""} />
                  <div><strong>${esc(rp.label)}</strong><div style="font-size:12px;color:var(--color-text-secondary);">${esc(rp.desc)}</div></div>
                </label>`).join("")}
            </div>
          </div>` : ""}
        ${w.capability !== "BUYER" ? `
          <div>
            <div class="label">Vendor Workspace Operational Presets</div>
            <div style="display:grid;gap:8px;">
              ${A.rolePresets.VENDOR.slice(0, 3).map((rp) => `
                <label class="choice-card ${w.vendorPresets.includes(rp.id) ? "selected" : ""}">
                  <input type="checkbox" class="wiz-vnd-role" value="${rp.id}" ${w.vendorPresets.includes(rp.id) ? "checked" : ""} />
                  <div><strong>${esc(rp.label)}</strong><div style="font-size:12px;color:var(--color-text-secondary);">${esc(rp.desc)}</div></div>
                </label>`).join("")}
            </div>
          </div>` : ""}`;
    } else if (w.step === 6) {
      stepBody = `
        <h2 style="margin:0 0 6px;font-size:18px;">Step 6: Verification Evidence (Synthetic Placeholder Only)</h2>
        <div class="alert alert-warning"><span><strong>Important Safety Boundary:</strong> Document submission initiates review—it does <strong>not</strong> make your organization verified. Never upload real PAN, Aadhaar, or confidential certificates in this prototype.</span></div>
        <div style="padding:16px;border:1px dashed var(--color-border-control);border-radius:var(--radius-md);background:var(--color-bg-page);margin-bottom:14px;">
          <div style="font-weight:600;margin-bottom:6px;">Selected Pathway Proof Guidance:</div>
          <div style="font-size:13px;color:var(--color-text-secondary);margin-bottom:12px;">${esc((A.taxPathways.find((t) => t.id === w.taxPathway) || A.taxPathways[0]).note)}</div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
            <span class="mono badge badge-info">${esc(w.evidenceFile)}</span>
            <button type="button" id="sim-av-fail" class="btn btn-secondary btn-sm">${w.avScanError ? "Reset Malware Scanner to Clean" : "Simulate Malware Scan Unavailable (503)"}</button>
          </div>
          ${w.taxPathway === "UNREGISTERED_THRESHOLD" || w.taxPathway === "EXEMPT_ENTITY" || w.taxPathway === "OTHER_APPROVED"
            ? `<div style="margin-top:12px;padding-top:10px;border-top:1px solid var(--color-border-subtle);font-size:12px;color:var(--color-text-secondary);">
                 <strong>Adaptive Candidate Proof Guidance (Provisional — Not Universally Required):</strong>
                 <ul style="margin:6px 0 0;padding-left:18px;display:grid;gap:3px;">
                   ${A.candidateProofCategories.map((cp) => `<li>${esc(cp)}</li>`).join("")}
                 </ul>
               </div>` : ""}
        </div>
        ${w.avScanError ? `<div class="alert alert-danger" role="alert"><strong>Upload Blocked (Fail-Closed):</strong> Security malware scan service unavailable. Unscanned files cannot be accepted, verified, or accessed.</div>` : ""}`;
    } else {
        const effectiveRoles = [
          "ORG_ADMIN",
          ...(w.capability !== "VENDOR" ? w.buyerPresets : []),
          ...(w.capability !== "BUYER" ? w.vendorPresets : []),
        ];
        const reviewLegalName = w.legalName || "Western Switchgear Systems Pvt. Ltd.";
        const reviewDisplayName = w.displayName || reviewLegalName;
        stepBody = `
        <h2 style="margin:0 0 6px;font-size:18px;">Step 7: Review &amp; Submit Application</h2>
        <p style="margin:0 0 14px;color:var(--color-text-secondary);font-size:13px;">Confirm your details before submitting for verification review. Use Edit links to adjust any step.</p>
        <div class="table-wrap" style="margin-bottom:14px;">
          <table><tbody>
            <tr><th>Business Role</th><td>${esc(w.capability === "BOTH" ? "Buyer & Supplier (Both)" : (w.capability === "VENDOR" ? "Supplier" : "Buyer"))}</td><td><button type="button" class="btn btn-secondary btn-sm" data-wiz-jump="1">Edit</button></td></tr>
            <tr><th>Legal / Display Name</th><td>${esc(reviewLegalName)} — Display: <strong>${esc(reviewDisplayName)}</strong> (${esc(w.city || w.state)})</td><td><button type="button" class="btn btn-secondary btn-sm" data-wiz-jump="2">Edit</button></td></tr>
            <tr><th>Tax Pathway</th><td>${esc(w.taxPathway)} ${w.gstin ? `• <span class="mono">${esc(w.gstin)}</span>` : ""}</td><td><button type="button" class="btn btn-secondary btn-sm" data-wiz-jump="3">Edit</button></td></tr>
            <tr><th>Initial Roles</th><td>${esc(effectiveRoles.join(", "))}</td><td><button type="button" class="btn btn-secondary btn-sm" data-wiz-jump="5">Edit</button></td></tr>
            <tr><th>Verification Evidence</th><td>${esc(w.evidenceFile)}</td><td><button type="button" class="btn btn-secondary btn-sm" data-wiz-jump="6">Edit</button></td></tr>
          </tbody></table>
        </div>
        <div class="alert alert-demo">Placeholder compliance acknowledgment only — legal agreements remain subject to formal review prior to production launch.</div>`;
    }

    return `
      <section class="section-tight"><div class="container">
        <div style="font-size:12px;color:var(--color-text-secondary);margin-bottom:8px;"><a href="#/onboarding">Onboarding</a> &gt; Create Organization Wizard</div>
        <div class="wizard-shell">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
            <h1 style="margin:0;font-size:22px;">Set Up Your Company</h1>
            <span class="badge badge-demo">Sample Demo</span>
          </div>

          <div class="stepper" role="navigation" aria-label="Onboarding Steps">
            ${stepLabels.map((lbl, idx) => {
              const num = idx + 1;
              return `<button type="button" class="step-pill ${w.step === num ? "current" : (num < w.step ? "completed" : "")}" data-wiz-jump="${num}">${num}. ${lbl}</button>`;
            }).join("")}
          </div>

          <div class="mobile-step-summary" aria-live="polite">
            <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:600;">
              <span>Step ${w.step} of 7: ${stepLabels[w.step - 1]}</span>
              <span class="tabular-nums">${pct}%</span>
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
          </div>

          <div class="card">
            ${stepBody}
            <div id="wiz-inline-err" style="margin-top:12px;"></div>
            <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:18px;padding-top:14px;border-top:1px solid var(--color-border-subtle);">
              <button type="button" id="wiz-prev" class="btn btn-secondary" ${w.step === 1 ? "disabled" : ""}>← Back</button>
              ${w.step < 7
                ? `<button type="button" id="wiz-next" class="btn btn-primary">Save &amp; Continue →</button>`
                : `<button type="button" id="wiz-submit" class="btn btn-primary">Submit Organization Application →</button>`}
            </div>
          </div>
        </div>
      </div></section>`;
  }

  function renderVerificationConsole() {
    const org = getActiveOrg();
    if (!org) return renderOnboardingHub();
    const vInfo = A.verificationStates[org.verificationState] || A.verificationStates.VERIFICATION_PENDING;
    return `
      <section class="section-tight"><div class="container">
        <div style="font-size:12px;color:var(--color-text-secondary);margin-bottom:8px;"><a href="#/">Home</a> &gt; Organization Verification</div>
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:14px;">
            <div>
              <h1 style="margin:0 0 4px;font-size:22px;">Verification &amp; Access Status: ${esc(org.displayName)}</h1>
              <div style="font-size:13px;color:var(--color-text-secondary);">Capability: <strong>${esc(org.capability)}</strong> • Pathway: <strong>${esc(org.taxPathway)}</strong></div>
            </div>
            <span class="badge ${vInfo.badge}">${esc(vInfo.label)}</span>
          </div>

          <div class="alert ${vInfo.publishAllowed ? "alert-success" : "alert-warning"}">${esc(vInfo.summary)}</div>
          <p style="font-size:13px;color:var(--color-text-secondary);"><strong>Simulated Reviewer Feedback:</strong> ${esc(org.reviewerNote)}</p>

          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:18px;">
            <a href="#/buyer/dashboard" class="btn btn-secondary btn-sm">Test Buyer Workspace Gate →</a>
            <a href="#/vendor/dashboard" class="btn btn-secondary btn-sm">Test Vendor Workspace Gate →</a>
            ${org.verificationState === "CORRECTION_REQUIRED" || org.verificationState === "REJECTED" || org.verificationState === "SUSPENDED"
              ? `<button type="button" id="sim-resubmit-kyc" class="btn btn-primary btn-sm">Simulate Submitting Updated Evidence</button>` : ""}
          </div>

          <div style="padding:14px;background:var(--color-bg-page);border:1px solid var(--color-border-subtle);border-radius:var(--radius-md);">
            <div style="font-size:12px;font-weight:700;margin-bottom:8px;color:var(--color-brand-primary);">Simulate Verification State Transitions (Prototype Only):</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              ${["ORG_DRAFT", "VERIFICATION_PENDING", "CORRECTION_REQUIRED", "VERIFIED", "REJECTED", "SUSPENDED", "DEACTIVATED"].map((st) => `
                <button type="button" class="btn ${org.verificationState === st ? "btn-primary" : "btn-secondary"} btn-sm" data-set-vstate="${st}">${st}</button>
              `).join("")}
            </div>
          </div>
        </div>
      </div></section>`;
  }

  function renderWorkspacePlaceholder(kind) {
    const user = authState.session.user;
    if (!user) return renderLogin(new URLSearchParams("reason=expired"));
    const org = getActiveOrg();
    if (!org) return renderOnboardingHub();
    const vInfo = A.verificationStates[org.verificationState] || A.verificationStates.VERIFICATION_PENDING;
    const isBuyer = kind === "buyer";

    if (org.membershipStatus === "SUSPENDED") {
      return renderErrorView("403", "Your individual membership in this organization is suspended by the Organization Administrator. Other unrelated organizations remain unaffected.");
    }
    if (org.verificationState === "SUSPENDED" || org.verificationState === "DEACTIVATED") {
      return `
        <section class="section"><div class="container">
          <div class="card">
            <span class="badge badge-danger" style="margin-bottom:8px;">${esc(vInfo.label)}</span>
            <h1 style="margin:0 0 8px;font-size:22px;">${isBuyer ? "Buyer" : "Vendor"} Workspace Locked</h1>
            <p style="color:var(--color-text-secondary);">${esc(vInfo.summary)}</p>
            <a href="#/org/verification" class="btn btn-primary btn-sm">Go to Organization Remediation Console</a>
          </div>
        </div></section>`;
    }

    const capAllowed = isBuyer ? (org.capability === "BUYER" || org.capability === "BOTH") : (org.capability === "VENDOR" || org.capability === "BOTH");
    const roleAllowed = isBuyer ? hasRole(org, "BUYER_") : hasRole(org, "VENDOR_");
    if (!capAllowed || !roleAllowed) {
      return renderErrorView("403", `${org.roles.includes("ORG_ADMIN") && !roleAllowed ? "ORG_ADMIN does not grant confidential RFQ/quotation access without an explicit operational role." : "Your active organization capability or assigned role does not cover this workspace."}`);
    }

    return `
      <section class="section"><div class="container">
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
            <span class="badge badge-info">${isBuyer ? "Phase 3.5 Buyer Workspace Placeholder" : "Phase 3.6 Vendor Workspace Placeholder"}</span>
            <span class="badge ${vInfo.badge}">${esc(vInfo.label)}</span>
          </div>
          <h1 style="margin:0 0 8px;font-size:24px;">${esc(org.displayName)} — ${isBuyer ? "Buyer Sourcing Workspace" : "Vendor Opportunity & Quote Workspace"}</h1>
          <p style="color:var(--color-text-secondary);">Active Role(s): <span class="mono">${esc(org.roles.join(", "))}</span></p>
          ${!vInfo.publishAllowed
            ? `<div class="alert alert-warning"><strong>Verification Gate Active:</strong> While status is <strong>${esc(vInfo.label)}</strong>, ${isBuyer ? "creating RFQ drafts is permitted while live RFQ publication remains locked" : "catalog drafting is permitted while public listing & confidential bidding remain locked"}.</div>`
            : `<div class="alert alert-success">Verified organization state verified in simulation—full ${isBuyer ? "Buyer sourcing (Phase 3.5)" : "Vendor feed & quoting (Phase 3.6)"} designs are queued next after Phase 3.4 sign-off.</div>`}
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <a href="#/org/verification" class="btn btn-secondary btn-sm">Inspect Verification Console</a>
            <a href="#/suppliers" class="btn btn-secondary btn-sm">Browse Public Directory</a>
          </div>
        </div>
      </div></section>`;
  }

  function renderErrorView(code, detailMsg = "") {
    if (code === "suspended") {
      return `<section class="section"><div class="container"><div class="card auth-shell"><span class="badge badge-danger" style="margin-bottom:8px;">Account Suspended</span><h1 style="margin:0 0 8px;font-size:22px;">Account Access Suspended</h1><p style="color:var(--color-text-secondary);">This personal user account has been temporarily suspended pending governance review. Contact platform support for appeal guidance.</p><a href="#/contact" class="btn btn-primary btn-sm">Contact Support</a></div></div></section>`;
    }
    if (code === "logout") {
      return `<section class="section"><div class="container"><div class="card auth-shell"><span class="badge badge-info" style="margin-bottom:8px;">Signed Out Cleanly</span><h1 style="margin:0 0 8px;font-size:22px;">You Have Signed Out</h1><p style="color:var(--color-text-secondary);">Your simulated authentication session and workspace context have been cleared.</p><div style="display:flex;gap:10px;flex-wrap:wrap;"><a href="#/" class="btn btn-primary btn-sm">Homepage</a><a href="#/login" class="btn btn-secondary btn-sm">Sign In Again</a></div></div></div></section>`;
    }
    return `
      <section class="section"><div class="container"><div class="card auth-shell">
        <span class="badge badge-danger" style="margin-bottom:8px;">Access Control Boundary (${esc(code)})</span>
        <h1 style="margin:0 0 8px;font-size:22px;">${code === "session-expired" ? "Session Expired" : "403 — Access Denied"}</h1>
        <p style="color:var(--color-text-secondary);">${esc(detailMsg || "Your current account role or organization verification state does not permit accessing this resource.")}</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <a href="#/" class="btn btn-primary btn-sm">Return Home</a>
          <a href="#/login" class="btn btn-secondary btn-sm">Sign In</a>
        </div>
      </div></div></section>`;
  }

  function renderAccountSettings() {
    const user = authState.session.user;
    if (!user) return renderLogin(new URLSearchParams("reason=expired"));
    return `
      <section class="section-tight"><div class="container" style="max-width:760px;">
        <h1 style="margin:0 0 8px;font-size:24px;">Personal Account Settings</h1>
        <p style="color:var(--color-text-secondary);margin:0 0 16px;font-size:13px;">Personal credentials and alerts remain separated from Organization Governance settings.</p>
        <div class="card">
          <div class="grid grid-2">
            <div><div class="label">Full Name</div><div style="font-weight:600;">${esc(user.name)}</div></div>
            <div><div class="label">Verified Email</div><div class="mono">${esc(user.email)}</div></div>
          </div>
          <div style="margin-top:16px;display:flex;gap:10px;flex-wrap:wrap;">
            <a href="#/reset-password" class="btn btn-secondary btn-sm">Change Password (Revokes Sessions)</a>
            <a href="#/onboarding" class="btn btn-secondary btn-sm">Manage Org Entry / Create Another Org</a>
          </div>
        </div>
      </div></section>`;
  }

  function route(path, qs, rerender) {
    renderHeaderAuthControls();
    if (path === "/login") return renderLogin(qs);
    if (path === "/register") return renderRegister(qs);
    if (path === "/verify-email") return renderVerifyEmail(qs);
    if (path === "/forgot-password") return renderForgotReset("forgot", qs);
    if (path === "/reset-password") return renderForgotReset("reset", qs);
    const currentUser = authState.session && authState.session.user;
    const isIncompleteRegistration = Boolean(
      currentUser &&
        (currentUser.accountStatus === "PENDING_EMAIL_VERIFICATION" ||
          currentUser.accountStatus === "EMAIL_VERIFIED_PASSWORD_PENDING"),
    );
    if (isIncompleteRegistration) {
      if (
        path === "/onboarding" ||
        path === "/orgs/new" ||
        path === "/org/verification" ||
        path === "/org/profile" ||
        path.startsWith("/invitations/") ||
        path === "/buyer/dashboard" ||
        path === "/vendor/dashboard" ||
        path === "/account/settings"
      ) {
        return renderVerifyEmail(qs);
      }
    }
    if (path === "/onboarding") return renderOnboardingHub();
    if (path.startsWith("/invitations/")) return renderInvitation(path.replace("/invitations/", ""));
    if (path === "/orgs/new") return renderWizard();
    if (path === "/org/verification" || path === "/org/profile") return renderVerificationConsole();
    if (path === "/buyer/dashboard") return renderWorkspacePlaceholder("buyer");
    if (path === "/vendor/dashboard") return renderWorkspacePlaceholder("vendor");
    if (path === "/account/settings") return renderAccountSettings();
    if (path === "/account-suspended") return renderErrorView("suspended");
    if (path === "/errors/403") return renderErrorView("403");
    if (path === "/errors/session-expired") return renderErrorView("session-expired", "Your session timed out cleanly. Please authenticate again.");
    if (path === "/errors/context-mismatch") return renderErrorView("403", "Organization context changed in another tab. Reloaded safely.");
    if (path === "/logout") { applyPersona("anon"); renderHeaderAuthControls(); return renderErrorView("logout"); }
    return null;
  }

  function bindHandlers(rerender) {
    const orgSw = document.getElementById("ctx-org-switch");
    if (orgSw) orgSw.onchange = () => {
      authState.session.activeOrgId = orgSw.value;
      const org = getActiveOrg();
      authState.session.activeWorkspace = org.capability === "VENDOR" ? "VENDOR" : "BUYER";
      /* A6: Reset resource-specific route on activeOrgId switch to clear stale cross-tenant context */
      window.location.hash = org.verificationState === "SUSPENDED" ? "#/org/verification" : (org.capability === "VENDOR" ? "#/vendor/dashboard" : "#/buyer/dashboard");
      rerender();
    };
    document.querySelectorAll("[data-ws-switch]").forEach((b) => {
      b.onclick = () => {
        const target = b.getAttribute("data-ws-switch");
        authState.session.activeWorkspace = target;
        window.location.hash = target === "BUYER" ? "#/buyer/dashboard" : "#/vendor/dashboard";
        rerender();
      };
    });
    document.querySelectorAll(".toggle-pwd-btn").forEach((b) => {
      b.onclick = () => { authState.showPwd = !authState.showPwd; rerender(); };
    });

    const loginForm = document.getElementById("sim-login-form");
    if (loginForm) loginForm.onsubmit = (e) => {
      e.preventDefault();
      const em = document.getElementById("login-email").value.trim();
      const pw = document.getElementById("login-pwd").value;
      if (!em.includes("@") || !pw) {
        document.getElementById("login-inline-err").innerHTML = `<div class="alert alert-danger">Enter a valid work email and sample password.</div>`;
        return;
      }
      applyPersona("multi_org_dual");
      window.location.hash = "#/buyer/dashboard";
      rerender();
    };
    document.querySelectorAll("[data-login-sim]").forEach((b) => {
      b.onclick = () => {
        const m = b.getAttribute("data-login-sim");
        authState.loginMode = m;
        if (m === "normal") { applyPersona("multi_org_dual"); window.location.hash = "#/buyer/dashboard"; }
        rerender();
      };
    });

    const regForm = document.getElementById("sim-register-form");
    if (regForm) regForm.onsubmit = (e) => {
      e.preventDefault();
      const name = document.getElementById("reg-name").value.trim();
      const email = document.getElementById("reg-email").value.trim();
      if (!name || !email.includes("@")) {
        document.getElementById("reg-inline-err").innerHTML = `<div class="alert alert-danger">Complete Full Name and valid Work Email to continue.</div>`;
        return;
      }
      authState.pendingSignup = { ...authState.pendingSignup, name, email, phone: document.getElementById("reg-phone").value.trim(), verified: false, tokenExpired: false, resendNotice: "" };
      authState.session = { user: { name, email, accountStatus: "PENDING_EMAIL_VERIFICATION", emailVerified: false }, orgs: [], activeOrgId: null, activeWorkspace: null };
      window.location.hash = "#/verify-email";
      rerender();
    };

    const verifyBtn = document.getElementById("sim-verify-complete");
    if (verifyBtn) verifyBtn.onclick = () => {
      authState.pendingSignup.verified = true;
      if (authState.session.user) {
        authState.session.user.emailVerified = true;
        authState.session.user.accountStatus = "EMAIL_VERIFIED_PASSWORD_PENDING";
      } else applyPersona("no_org");
      rerender();
    };
    const setupForm = document.getElementById("sim-setup-pwd-form");
    if (setupForm) setupForm.onsubmit = (e) => {
      e.preventDefault();
      const name = document.getElementById("setup-sim-name").value.trim();
      const pwd = document.getElementById("setup-sim-pwd").value;
      if (!name || pwd.length < A.authPolicies.minPasswordLength) {
        document.getElementById("setup-sim-err").innerHTML = `<div class="alert alert-danger">Enter your name and a password with at least ${A.authPolicies.minPasswordLength} characters.</div>`;
        return;
      }
      authState.pendingSignup.name = name;
      if (authState.session.user) {
        authState.session.user.name = name;
        authState.session.user.accountStatus = "ACTIVE";
      }
      window.location.hash = "#/onboarding";
      rerender();
    };
    const resendBtn = document.getElementById("sim-resend-verify");
    if (resendBtn) resendBtn.onclick = () => {
      authState.pendingSignup.tokenExpired = false;
      authState.pendingSignup.resendNotice = "Fresh single-use verification link dispatched cleanly (simulated cooldown active).";
      window.location.hash = "#/verify-email";
      rerender();
    };

    const forgotForm = document.getElementById("sim-forgot-form");
    if (forgotForm) forgotForm.onsubmit = (e) => {
      e.preventDefault();
      const em = document.getElementById("forgot-email").value.trim();
      if (!em.includes("@")) { document.getElementById("forgot-err").innerHTML = `<div class="alert alert-danger">Enter a valid email address.</div>`; return; }
      authState.forgotSent = true;
      rerender();
    };
    const resetForm = document.getElementById("sim-reset-form");
    if (resetForm) resetForm.onsubmit = (e) => {
      e.preventDefault();
      const p1 = document.getElementById("reset-pwd1").value;
      const p2 = document.getElementById("reset-pwd2").value;
      if (p1.length < A.authPolicies.minPasswordLength || p1 !== p2) { document.getElementById("reset-err").innerHTML = `<div class="alert alert-danger">Passwords must match and be at least ${A.authPolicies.minPasswordLength} characters.</div>`; return; }
      authState.resetDone = true;
      applyPersona("anon");
      window.location.hash = "#/reset-password?state=confirmed";
      rerender();
    };

    const invBtn = document.getElementById("sim-accept-invite");
    if (invBtn) invBtn.onclick = () => {
      applyPersona("multi_org_dual");
      authState.inviteFeedback = "Invitation accepted cleanly! Apex / Bharat membership activated.";
      window.location.hash = "#/buyer/dashboard";
      rerender();
    };

    // Wizard bindings
    const w = authState.wizard;
    document.querySelectorAll('input[name="wiz-cap"]').forEach((r) => { r.onchange = () => { w.capability = r.value; rerender(); }; });
    document.querySelectorAll('input[name="wiz-tax"]').forEach((r) => { r.onchange = () => { w.taxPathway = r.value; w.duplicateGstin = false; rerender(); }; });
    document.querySelectorAll(".wiz-cat-chk").forEach((c) => {
      c.onchange = () => {
        if (c.checked && !w.categories.includes(c.value)) w.categories.push(c.value);
        else if (!c.checked) w.categories = w.categories.filter((x) => x !== c.value);
        rerender();
      };
    });
    document.querySelectorAll(".wiz-buy-role").forEach((c) => {
      c.onchange = () => {
        if (c.checked && !w.buyerPresets.includes(c.value)) w.buyerPresets.push(c.value);
        else if (!c.checked) w.buyerPresets = w.buyerPresets.filter((x) => x !== c.value);
        rerender();
      };
    });
    document.querySelectorAll(".wiz-vnd-role").forEach((c) => {
      c.onchange = () => {
        if (c.checked && !w.vendorPresets.includes(c.value)) w.vendorPresets.push(c.value);
        else if (!c.checked) w.vendorPresets = w.vendorPresets.filter((x) => x !== c.value);
        rerender();
      };
    });

    const saveStepInputs = () => {
      const g = (id) => document.getElementById(id)?.value;
      if (g("w-legal") !== undefined) w.legalName = g("w-legal").trim();
      if (g("w-display") !== undefined) w.displayName = g("w-display").trim();
      if (g("w-orgtype") !== undefined) w.orgType = g("w-orgtype");
      if (g("w-state") !== undefined) w.state = g("w-state");
      if (g("w-city") !== undefined) w.city = g("w-city").trim();
      if (g("w-cemail") !== undefined) w.contactEmail = g("w-cemail").trim();
      if (g("w-cphone") !== undefined) w.contactPhone = g("w-cphone").trim();
      if (g("w-gstin") !== undefined) w.gstin = g("w-gstin").trim().toUpperCase();
      if (g("w-sclass") !== undefined) w.supplierClass = g("w-sclass");
      if (g("w-act") !== undefined) w.activities = g("w-act").trim();
      if (g("w-reg") !== undefined) w.regions = g("w-reg").trim();
    };

    const dupBtn = document.getElementById("sim-dup-gstin");
    if (dupBtn) dupBtn.onclick = () => { w.gstin = "27AAACB1234F1Z5"; w.duplicateGstin = true; rerender(); };
    const clrDup = document.getElementById("clear-dup-gstin");
    if (clrDup) clrDup.onclick = () => { w.gstin = ""; w.duplicateGstin = false; rerender(); };
    const avBtn = document.getElementById("sim-av-fail");
    if (avBtn) avBtn.onclick = () => { w.avScanError = !w.avScanError; rerender(); };

    document.querySelectorAll("[data-wiz-jump]").forEach((b) => {
      b.onclick = () => { saveStepInputs(); w.step = Number(b.getAttribute("data-wiz-jump")); rerender(); };
    });
    const wPrev = document.getElementById("wiz-prev");
    if (wPrev) wPrev.onclick = () => { saveStepInputs(); if (w.step > 1) w.step -= 1; rerender(); };
    const wNext = document.getElementById("wiz-next");
    if (wNext) wNext.onclick = () => {
      saveStepInputs();
      if (w.step === 2 && !w.legalName) { w.legalName = "Western Switchgear Systems Pvt. Ltd."; w.displayName = w.displayName || "Western Switchgear"; w.city = w.city || "Pune"; }
      if (w.step === 3 && w.taxPathway.startsWith("GST_") && A.sampleGstins.some((x) => x.gstin === w.gstin)) {
        w.duplicateGstin = true; rerender(); return;
      }
      if (w.step === 6 && w.avScanError) {
        const errBox = document.getElementById("wiz-inline-err");
        if (errBox) errBox.innerHTML = `<div class="alert alert-danger" role="alert">Fail-Closed Guard: Resolve malware scan outage before continuing.</div>`;
        return;
      }
      if (w.step < 7) w.step += 1;
      rerender();
    };
    const wSub = document.getElementById("wiz-submit");
    if (wSub) wSub.onclick = () => {
      const roles = ["ORG_ADMIN", ...(w.capability !== "VENDOR" ? w.buyerPresets : []), ...(w.capability !== "BUYER" ? w.vendorPresets : [])];
      const finalLegalName = w.legalName || "Western Switchgear Systems Pvt. Ltd.";
      const finalDisplayName = w.displayName || finalLegalName;
      const newOrg = {
        orgId: "ORG-NEW-304",
        legalName: finalLegalName,
        displayName: finalDisplayName,
        cityState: `${w.city || "Pune"}, ${w.state}`,
        capability: w.capability,
        taxPathway: w.taxPathway,
        gstin: w.gstin,
        verificationState: "VERIFICATION_PENDING",
        isEmptyOrg: true,
        roles,
        reviewerNote: "Application received in simulated review queue (Sample Demo)."
      };
      authState.session.orgs.push(newOrg);
      authState.session.activeOrgId = newOrg.orgId;
      authState.session.activeWorkspace = w.capability === "VENDOR" ? "VENDOR" : "BUYER";
      authState.session.emptyWorkspace = true;
      w.submitted = true;
      rerender();
    };

    document.querySelectorAll("[data-set-vstate]").forEach((b) => {
      b.onclick = () => {
        const org = getActiveOrg();
        if (org) { org.verificationState = b.getAttribute("data-set-vstate"); rerender(); }
      };
    });
    const resBtn = document.getElementById("sim-resubmit-kyc");
    if (resBtn) resBtn.onclick = () => {
      const org = getActiveOrg();
      if (org) { org.verificationState = "VERIFICATION_PENDING"; org.reviewerNote = "Updated evidence resubmitted to review queue."; rerender(); }
    };
  }

  window.AUTH_FLOWS = { authState, applyPersona, resetAllAuth, renderHeaderAuthControls, route, bindHandlers };
})();
