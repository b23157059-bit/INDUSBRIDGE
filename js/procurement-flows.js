/* Phase 3.7 Detailed Procurement Interfaces Prototype */
/* Synthetic client simulation only — never constitutes real backend security, tax advice, or live transactions. */

(function () {
  const P = window.SYNTHETIC_PROCUREMENT;
  const B = window.SYNTHETIC_BUYER;

  function esc(str) {
    return String(str ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[m]));
  }
  function inr(n) {
    return "₹" + Number(n || 0).toLocaleString("en-IN");
  }

  const pState = {
    selectedType: "SUPPLY",
    serviceAwardMode: "COMPLETE_ONLY",
    draftTitle: "",
    draftCategory: "electrical-equipment",
    draftSavedMsg: "",
    techStatuses: { "QT-2026-201": "QUALIFIED", "QT-2026-202": "CLARIFICATION_NEEDED", "QT-2026-203": "QUALIFIED" },
    selectedVendorId: "QT-2026-201",
    awardRationale: "",
    awardResult: "",
    quoteQty: 2,
    quoteRate: 185000,
    quoteFreight: 12000,
    quoteSubmitMsg: "",
    qaInput: "",
    amendNote: "",
    amendResult: "",
    // Phase 3.10 WP-2: Optional RFQ Reference Images (DEC-P3-09 Proposed; max 10, max 10MB, JPG/JPEG/PNG/WEBP)
    refImages: [],
    refImgError: "",
    // P01: Continuous Journey A record carried across Buyer -> Vendor -> Eval -> Award -> Close
    journeyA: { rfqId: "RFQ-2026-JA01", status: "DRAFT", rfqVersion: 1, quoteId: null, quoteStatus: null, disclosedAt: null, techStatus: null, closedOutcome: null },
    // P07: Idempotency & optimistic version conflict simulation store
    idempotencyStore: {}
  };

  function canReopenRfq(rfq, caps) {
    // P03: Never treat missing sealedContentDisclosedAt alone as sufficient permission to reopen
    if (!rfq || !caps || !caps.extendDeadline) return { ok: false, reason: "403_ROLE_DENIED" };
    if (rfq.status !== "EXPIRED") return { ok: false, reason: "409_INVALID_STATE_NOT_EXPIRED" };
    if (rfq.sealedContentDisclosedAt) return { ok: false, reason: "409_SEALED_BIDS_ALREADY_DISCLOSED" };
    if (rfq.hasEvaluations) return { ok: false, reason: "409_EVALUATIONS_ALREADY_RECORDED" };
    return { ok: true, reason: "PERMITTED_PRE_DISCLOSURE_REOPEN" };
  }

  function submitAwardBatch(payload, idempotencyKey) {
    // P06 & P07: Atomic award validation + idempotency + stale version conflict simulation
    if (!payload || !payload.rationale || !payload.rationale.trim()) return { code: 422, status: "RATIONALE_REQUIRED" };
    if (payload.allocatedQty > payload.offeredQty || payload.totalAllocatedQty > payload.requestedQty) return { code: 422, status: "INVALID_ALLOCATION" };
    if (pState.journeyA.status === "CLOSED" && (!idempotencyKey || !pState.idempotencyStore[idempotencyKey])) return { code: 409, status: "ALREADY_CLOSED" };
    const sig = JSON.stringify({ rfqId: payload.rfqId, vendorId: payload.vendorId, allocatedQty: payload.allocatedQty, rationale: payload.rationale.trim() });
    if (idempotencyKey && pState.idempotencyStore[idempotencyKey]) {
      return pState.idempotencyStore[idempotencyKey].sig === sig
        ? { code: 200, status: "IDEMPOTENT_REPLAY", result: pState.idempotencyStore[idempotencyKey].result }
        : { code: 422, status: "IDEMPOTENCY_PAYLOAD_MISMATCH" };
    }
    if (payload.expectedRfqVersion !== undefined && payload.expectedRfqVersion !== pState.journeyA.rfqVersion) {
      return { code: 409, status: "CONCURRENT_VERSION_CONFLICT" };
    }
    if (payload.rfqId === pState.journeyA.rfqId && pState.journeyA.techStatus !== "QUALIFIED") {
      return { code: 422, status: "TECH_EVALUATION_REQUIRED" };
    }
    const res = { rfqId: payload.rfqId, rfqStatus: "CLOSED", quoteOutcome: payload.allocatedQty === payload.offeredQty ? "SELECTED_FULL" : "SELECTED_PARTIAL" };
    if (payload.rfqId === pState.journeyA.rfqId) {
      pState.journeyA.status = "CLOSED";
      pState.journeyA.closedOutcome = res.quoteOutcome;
      pState.journeyA.quoteStatus = res.quoteOutcome;
    }
    if (idempotencyKey) pState.idempotencyStore[idempotencyKey] = { sig, result: res };
    return { code: 200, status: "ATOMIC_COMMITTED", result: res };
  }

  function advanceJourneyA(step) {
    const j = pState.journeyA;
    if (step === "publish" && j.status === "DRAFT") { j.status = "PUBLISHED"; }
    else if (step === "quote_submit" && j.status === "PUBLISHED") { j.quoteId = "QT-2026-JA01"; j.quoteStatus = "SUBMITTED_ACTIVE"; }
    else if (step === "expire" && j.status === "PUBLISHED") { j.status = "EXPIRED"; }
    else if (step === "disclose" && j.status === "EXPIRED") { j.disclosedAt = "2026-12-13T10:05:00+05:30"; j.status = "UNDER_EVALUATION"; }
    else if (step === "tech_qualify" && j.status === "UNDER_EVALUATION") { j.techStatus = "QUALIFIED"; }
    return { ...j };
  }

  function resetProcState() {
    pState.selectedType = "SUPPLY";
    pState.serviceAwardMode = "COMPLETE_ONLY";
    pState.draftTitle = "";
    pState.draftSavedMsg = "";
    pState.awardResult = "";
    pState.quoteSubmitMsg = "";
    pState.amendResult = "";
    pState.journeyA = { rfqId: "RFQ-2026-JA01", status: "DRAFT", rfqVersion: 1, quoteId: null, quoteStatus: null, disclosedAt: null, techStatus: null, closedOutcome: null };
    pState.idempotencyStore = {};
  }

  function renderRfqTabs(rfqId, activeTab, caps) {
    const tabs = [
      { id: "overview", label: "Overview", href: `#/buyer/rfqs/${esc(rfqId)}` },
      { id: "qa", label: "Clarifications", href: `#/buyer/rfqs/${esc(rfqId)}/qa` },
      ...(caps.canTechEval ? [{ id: "tech", label: "Technical Evaluation", href: `#/buyer/rfqs/${esc(rfqId)}/tech-eval` }] : []),
      ...(caps.canViewComm ? [{ id: "comm", label: "Commercial Evaluation", href: `#/buyer/rfqs/${esc(rfqId)}/commercial` }] : []),
      ...(caps.canSelectAward ? [{ id: "award", label: "Award & Closure", href: `#/buyer/rfqs/${esc(rfqId)}/award` }] : [])
    ];
    return `<div class="tabs" role="tablist" style="margin-bottom:16px;">${tabs.map((t) => `<a href="${t.href}" class="tab-btn ${activeTab === t.id ? "active" : ""}" style="text-decoration:none;">${t.label}</a>`).join("")}</div>`;
  }

  function renderBuyerRfqBuilder(ctx) {
    const { caps, vInfo } = ctx;
    if (!caps.createDraft) {
      return `<div class="alert alert-danger">403 — Creating or editing RFQ drafts requires BUYER_PROCUREMENT_EXEC, BUYER_TECHNO_COMM_EXEC, or BUYER_SOLO_COMPLETE.</div>`;
    }
    const isService = pState.selectedType === "SERVICE_BASIC";
    const typeCards = P.inquiryTypes.map((t) => `
      <div class="card" style="padding:12px;border:${pState.selectedType === t.id ? "2px solid var(--color-accent-interactive)" : "1px solid var(--color-border-subtle)"};opacity:${t.live ? "1" : "0.78"};">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;">
          <strong style="font-size:13px;">${esc(t.title)}</strong>
          <span class="badge ${t.live ? "badge-success" : "badge-declared"}">${t.live ? "Core MVP" : "Future Preview"}</span>
        </div>
        <p style="font-size:12px;color:var(--color-text-secondary);margin:0 0 8px;">${esc(t.desc)}</p>
        ${t.live
          ? `<button type="button" class="btn ${pState.selectedType === t.id ? "btn-accent" : "btn-secondary"} btn-sm" data-proc-type="${t.id}">${pState.selectedType === t.id ? "✓ Selected" : "Select Type"}</button>`
          : `<button type="button" class="btn btn-secondary btn-sm" disabled>Non-Submittable Preview</button>`}
      </div>`).join("");

    const formFields = isService
      ? `<div class="grid grid-2" style="gap:12px;">
           <div><label class="label" for="rfq-title">Service Inquiry Title *</label><input id="rfq-title" class="input" value="${esc(pState.draftTitle)}" placeholder="e.g., Substation Relay Calibration & CRM Testing" /></div>
           <div><label class="label" for="rfq-cat">Service Category</label><select id="rfq-cat"><option value="industrial-mro">Industrial MRO &amp; Technical Services</option><option value="electrical-equipment">Electrical Equipment</option><option value="general-industrial">General Industrial (Fallback)</option></select></div>
           <div style="grid-column:1 / -1;"><label class="label" for="rfq-sow">Scope of Work (SOW) *</label><textarea id="rfq-sow" rows="2" placeholder="Describe deliverables, acceptance criteria, safety/site coverage, and expected duration..."></textarea></div>
           <div><label class="label" for="rfq-div">DEC-CR-06 Award Divisibility</label><select id="rfq-div"><option value="COMPLETE_ONLY" ${pState.serviceAwardMode === "COMPLETE_ONLY" ? "selected" : ""}>Complete Scope Only (Default — Indivisible)</option><option value="DELIVERABLES" ${pState.serviceAwardMode === "DELIVERABLES" ? "selected" : ""}>Separately Awardable Deliverables</option></select></div>
           <div><label class="label" for="rfq-pbasis">Simple Pricing Basis</label><select id="rfq-pbasis"><option>Fixed Lump Sum</option><option>Simple Rate Schedule</option></select></div>
         </div>
         ${pState.serviceAwardMode === "DELIVERABLES" ? `<div class="alert alert-info" style="margin-top:10px;font-size:12px;"><strong>Separately Awardable Deliverables:</strong> Each deliverable requires a unique ID, scope, acceptance criteria, and qualification check prior to publication. Duplicate awards blocked atomically.</div>` : ""}`
      : `<div class="grid grid-2" style="gap:12px;">
           <div><label class="label" for="rfq-title">Equipment / Supply RFQ Title *</label><input id="rfq-title" class="input" value="${esc(pState.draftTitle)}" placeholder="e.g., 33kV Indoor VCB Switchgear Panels (2 Bays)" /></div>
           <div><label class="label" for="rfq-cat">Industrial Category (Seeded Template)</label><select id="rfq-cat"><option value="electrical-equipment">Electrical Equipment</option><option value="mechanical-components">Mechanical Components</option><option value="industrial-mro">Industrial MRO</option><option value="general-industrial">General Industrial (Fallback)</option></select></div>
           <div><label class="label" for="rfq-qty">Item Quantity &amp; UOM *</label><input id="rfq-qty" class="input" value="2 Bays" /></div>
           <div><label class="label" for="rfq-loc">Delivery Location *</label><input id="rfq-loc" class="input" value="Pune Plant, Maharashtra" /></div>
           <div><label class="label" for="rfq-vis">Visibility Policy</label><select id="rfq-vis"><option value="MATCHED_ONLY">Matched Suppliers Only</option><option value="NETWORK_PUBLIC">Network-Public (Verified Vendors)</option><option value="PRIVATE_INVITE">Private Invitation-Only</option></select></div>
           <div><label class="label" for="rfq-seal">Quotation Disclosure Mode</label><select id="rfq-seal"><option value="SEALED">Sealed (Disclosure Locked Post-Deadline)</option><option value="BLIND">Confidential Blind</option></select></div>
         </div>`;

    return `
      <div class="alert alert-info" style="margin-bottom:14px;"><span><strong>Step 0 — Adaptive Procurement Engine:</strong> Select <strong>Type 1 (Supply)</strong> or <strong>Type 2A (Basic Service)</strong>. Future types (2B, 3, EPS, EPC) are non-submittable roadmap previews.</span></div>
      <div class="grid grid-3" style="gap:12px;margin-bottom:18px;">${typeCards}</div>
      <div class="card">
        <h2 style="margin:0 0 12px;font-size:17px;">${isService ? "Type 2A — Basic Structured Services Inquiry" : "Type 1 — Industrial Supply Inquiry"}</h2>
        ${formFields}
        <div style="margin-top:18px;padding-top:16px;border-top:1px solid var(--color-border-subtle);">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
            <div>
              <strong style="font-size:14px;">Optional Supporting Attachments (Images &amp; Documents)</strong>
              <span class="badge badge-declared" style="margin-left:6px;">Optional — Never Mandatory</span>
            </div>
            <span style="font-size:11px;color:var(--color-text-muted);">Images: max 10 (10 MiB each: JPG, JPEG, PNG, WEBP) • Docs: max 20 (25 MiB each: PDF, DOCX, XLSX, CSV, TXT) • Max 30 files / 100 MiB combined</span>
          </div>
          <div class="alert alert-info" style="margin-bottom:8px;font-size:11px;">
            <span><strong>Vendor-Facing Supporting Files:</strong> Shared only with authorized eligible suppliers after publish. <em>DOC, XLS, DWG &amp; DXF remain disabled until safe validation and malware scanning exist.</em> Never upload buyer-internal estimates or private evaluation notes here.</span>
          </div>
          <label for="rfq-img-input" id="rfq-dropzone" class="rfq-dropzone" style="display:block;">
            <div style="font-size:13px;font-weight:600;color:var(--color-brand-primary);">Click to attach or drag &amp; drop supporting images or documents</div>
            <div style="font-size:11px;color:var(--color-text-secondary);margin-top:2px;">Supports JPG, JPEG, PNG, WEBP, PDF, DOCX, XLSX, CSV, TXT (mobile camera capture supported). Simulated client-side preview only — content validation, EXIF stripping &amp; fail-closed malware scanning are enforced server-side in production.</div>
            <input id="rfq-img-input" type="file" accept=".jpg,.jpeg,.png,.webp,.pdf,.docx,.xlsx,.csv,.txt,image/jpeg,image/png,image/webp,application/pdf" capture="environment" multiple class="sr-only" />
          </label>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;">
            <button type="button" id="sim-add-ref-img" class="btn btn-secondary btn-sm">+ Add Sample Valve Photo</button>
            <button type="button" id="sim-bad-format" class="btn btn-secondary btn-sm">Simulate Invalid Format</button>
            <button type="button" id="sim-oversized" class="btn btn-secondary btn-sm">Simulate &gt;10 MB</button>
            <button type="button" id="sim-av-fail" class="btn btn-secondary btn-sm">Simulate Scan Fail</button>
          </div>
          ${pState.refImgError ? `<div class="alert alert-danger" style="margin-top:10px;"><span>${esc(pState.refImgError)}</span></div>` : ""}
          ${pState.refImages.length ? `<div class="ref-thumb-grid">${pState.refImages.map((img, i) => `
            <div class="ref-thumb">
              <img src="${esc(img.url)}" alt="${esc(img.caption || img.name)}" />
              <div style="font-size:11px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(img.name)}</div>
              <input class="input" data-ref-caption="${i}" value="${esc(img.caption)}" placeholder="Optional caption..." style="min-height:28px;padding:3px 6px;font-size:11px;margin:4px 0;" />
              <button type="button" class="btn btn-secondary btn-sm" data-ref-remove="${i}" style="width:100%;min-height:26px;font-size:11px;">Remove</button>
            </div>`).join("")}</div>` : `<div style="font-size:11px;color:var(--color-text-muted);margin-top:8px;">0 images attached — RFQ can still be published cleanly if all mandatory specifications are valid.</div>`}
        </div>
        <div style="margin-top:16px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <button type="button" id="proc-save-draft" class="btn btn-secondary">Save Draft</button>
          ${vInfo.publishAllowed ? `<button type="button" id="proc-publish-rfq" class="btn btn-primary">Review &amp; Publish RFQ</button>` : `<span class="badge badge-warning">Publish Gated: Organization Verification Required</span>`}
          <a href="#/buyer/rfqs" class="btn btn-secondary">Cancel</a>
        </div>
        ${pState.draftSavedMsg ? `<div class="alert alert-success" style="margin-top:12px;"><span>${esc(pState.draftSavedMsg)}</span></div>` : ""}
      </div>`;
  }

  function renderBuyerRfqDetail(rfqId, ctx) {
    const r = B.rfqs.find((x) => x.id === rfqId) || B.rfqs[0];
    return `${renderRfqTabs(r.id, "overview", ctx.caps)}
      <div class="card" style="margin-bottom:14px;">
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
          <span class="mono badge badge-declared">${esc(r.id)}</span>
          <span class="badge ${r.type === "SERVICE_BASIC" ? "badge-info" : "badge-declared"}">${esc(r.typeLabel)}</span>
          <span class="badge ${B.rfqStatusMeta[r.status].badge}">${esc(B.rfqStatusMeta[r.status].label)}</span>
          <span class="badge badge-verified">${esc(r.visibility)}</span>
        </div>
        <h2 style="margin:0 0 6px;font-size:18px;">${esc(r.title)}</h2>
        <p style="font-size:13px;color:var(--color-text-secondary);margin:0 0 8px;"><strong>Award Mode:</strong> ${esc(r.awardMode)} • <strong>Deadline:</strong> ${esc(r.deadlineLabel)}</p>
        <p style="font-size:13px;margin:0;"><strong>Note:</strong> ${esc(r.ownerNote)}</p>
      </div>
      ${ctx.caps.amendRfq ? `<div class="card"><h3 style="margin:0 0 8px;font-size:15px;">Amendment / Reconfirmation Control (Simulated)</h3><input id="proc-amend-note" class="input" placeholder="e.g., Update arc-fault vent duct rating (triggers Material Amendment)" value="${esc(pState.amendNote)}" style="margin-bottom:8px;" /><button type="button" id="proc-amend-btn" class="btn btn-secondary btn-sm">Issue Material Amendment (vN+1)</button>${pState.amendResult ? `<div class="alert alert-warning" style="margin-top:8px;">${esc(pState.amendResult)}</div>` : ""}</div>` : ""}`;
  }

  function renderBuyerQa(rfqId, ctx) {
    return `${renderRfqTabs(rfqId, "qa", ctx.caps)}
      <div class="card">
        <h2 style="margin:0 0 10px;font-size:16px;">Clarification Threads (Zero Competitor Identity Leakage)</h2>
        <div style="display:grid;gap:10px;margin-bottom:12px;">
          ${P.qaThreads.map((t) => `<div style="padding:10px;border:1px solid var(--color-border-subtle);border-radius:var(--radius-md);"><div style="display:flex;gap:6px;align-items:center;margin-bottom:4px;"><span class="badge badge-info">${esc(t.type)}</span><span style="font-size:11px;color:var(--color-text-muted);">${esc(t.date)}</span></div><div style="font-size:13px;"><strong>Q:</strong> ${esc(t.question)}</div><div style="font-size:13px;color:var(--color-text-secondary);margin-top:4px;"><strong>A:</strong> ${esc(t.answer)}</div></div>`).join("")}
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;"><input id="proc-qa-input" class="input" style="flex:1;min-width:200px;" placeholder="Post anonymized broadcast clarification..." value="${esc(pState.qaInput)}" /><button type="button" id="proc-qa-btn" class="btn btn-primary btn-sm">Post Reply</button></div>
      </div>`;
  }

  function renderBuyerTechEval(rfqId, ctx) {
    return `${renderRfqTabs(rfqId, "tech", ctx.caps)}
      <div class="alert alert-info" style="margin-bottom:14px;"><span><strong>Commercial Confidentiality Enforced:</strong> Unit prices, commercial totals, buyer internal estimates, and commercial/mixed attachments are <strong>omitted from this payload</strong>.</span></div>
      <div class="table-wrap"><table><thead><tr><th>Quotation</th><th>Offered Specification</th><th>Certificate</th><th>Deviation</th><th>Tech Attachment</th><th>Status</th></tr></thead><tbody>
        ${P.techQuotes.map((q) => `<tr>
          <td><div class="mono" style="font-size:12px;">${esc(q.id)} (${esc(q.version)})</div><div style="font-size:12px;">${esc(q.vendorAlias)}</div></td>
          <td style="font-size:12px;">${esc(q.offeredSpec)}</td>
          <td><span class="badge badge-success">${esc(q.certStatus)}</span></td>
          <td style="font-size:12px;">${esc(q.deviation)}</td>
          <td style="font-size:12px;">${esc(q.techDoc)}</td>
          <td><select data-tech-status="${esc(q.id)}" style="min-width:160px;"><option value="QUALIFIED" ${pState.techStatuses[q.id] === "QUALIFIED" ? "selected" : ""}>QUALIFIED</option><option value="CLARIFICATION_NEEDED" ${pState.techStatuses[q.id] === "CLARIFICATION_NEEDED" ? "selected" : ""}>CLARIFICATION_NEEDED</option><option value="NON_COMPLIANT" ${pState.techStatuses[q.id] === "NON_COMPLIANT" ? "selected" : ""}>NON_COMPLIANT</option></select></td>
        </tr>`).join("")}
      </tbody></table></div>`;
  }

  function renderBuyerCommercial(rfqId, ctx) {
    return `${renderRfqTabs(rfqId, "comm", ctx.caps)}
      <div class="alert alert-warning" style="margin-bottom:14px;"><span><strong>Synthetic Calculation Basis (FR-CALC-001):</strong> Illustrative 18% GST shown for comparison parity only. <strong>Zero automatic lowest-price winner badges.</strong> Partial offers are flagged non-equivalent.</span></div>
      <div class="table-wrap"><table><thead><tr><th>Vendor / Offer</th><th>Coverage</th><th>Unit Rate</th><th>Freight</th><th>GST (18% Illus.)</th><th>Total Cash Outlay</th><th>Net Economic (If Credit)</th><th>Tech Status</th></tr></thead><tbody>
        ${P.commercialMatrix.map((m) => `<tr>
          <td><strong>${esc(m.vendorAlias)}</strong><div class="mono" style="font-size:11px;color:var(--color-text-muted);">${esc(m.id)} • Valid ${esc(m.validUntil)}</div>${m.anomaly ? `<div style="font-size:11px;color:#B45309;margin-top:4px;">⚠ ${esc(m.anomaly)}</div>` : ""}</td>
          <td><span class="badge ${m.equivalent ? "badge-success" : "badge-warning"}">${esc(m.coverage)}</span></td>
          <td class="tabular-nums">${inr(m.unitRate)}</td>
          <td class="tabular-nums">${inr(m.freight)}</td>
          <td class="tabular-nums">${inr(m.gstIllustrative)}</td>
          <td class="tabular-nums"><strong>${inr(m.cashOutlay)}</strong>${!m.equivalent ? `<div style="font-size:11px;color:#B45309;">Non-Equivalent</div>` : ""}</td>
          <td class="tabular-nums">${inr(m.netEconomic)}</td>
          <td><span class="badge ${m.techStatus === "QUALIFIED" ? "badge-success" : "badge-warning"}">${esc(m.techStatus)}</span></td>
        </tr>`).join("")}
      </tbody></table></div>`;
  }

  function renderBuyerAward(rfqId, ctx) {
    return `${renderRfqTabs(rfqId, "award", ctx.caps)}
      <div class="card">
        <h2 style="margin:0 0 10px;font-size:17px;">Finalize Selection &amp; Atomic Closure (DEC-023)</h2>
        <p style="font-size:13px;color:var(--color-text-secondary);margin:0 0 12px;">Transitions RFQ directly to <strong>CLOSED</strong> (no separate persisted AWARDED state) and cascades exact quote outcomes atomically. Zero auto PO created.</p>
        <div class="grid grid-2" style="gap:12px;margin-bottom:12px;">
          <div><label class="label" for="award-vendor">Select Qualified Quotation</label><select id="award-vendor">${P.commercialMatrix.filter((m) => m.techStatus === "QUALIFIED").map((m) => `<option value="${m.id}" ${pState.selectedVendorId === m.id ? "selected" : ""}>${esc(m.vendorAlias)} (${esc(m.coverage)} — ${inr(m.cashOutlay)})</option>`).join("")}</select></div>
          <div><label class="label" for="award-reason">Mandatory Selection Rationale *</label><input id="award-reason" class="input" value="${esc(pState.awardRationale)}" placeholder="e.g., Technically qualified complete scope meeting delivery target" /></div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" id="proc-finalize-award" class="btn btn-primary">Finalize Selection &amp; Close RFQ</button>
          <button type="button" id="proc-close-no-award" class="btn btn-secondary">Close Without Award</button>
        </div>
        ${pState.awardResult ? `<div class="alert alert-success" style="margin-top:12px;">${esc(pState.awardResult)}</div>` : ""}
      </div>`;
  }

  function renderVendorQuoteBuilder(rfqId, ctx) {
    if (!ctx.caps.quoteManage) {
      return `<div class="alert alert-danger">403 — Quotation drafting/submission requires VENDOR_BID_MANAGER or VENDOR_SOLO_COMPLETE. Sales Execs have view-own access only.</div>`;
    }
    const base = pState.quoteQty * pState.quoteRate;
    const taxable = base + pState.quoteFreight;
    const gst = Math.round(taxable * 0.18);
    const total = taxable + gst;
    const existingQuote = window.SYNTHETIC_VENDOR
      ? window.SYNTHETIC_VENDOR.quotations.find((q) => q.rfqId === rfqId)
      : null;
    const needsReconfirm = existingQuote && existingQuote.status === "RECONFIRMATION_REQUIRED";
    const submitLabel = needsReconfirm
      ? `Reconfirm Quotation (${existingQuote.version || "v1"} → Updated)`
      : (existingQuote ? `Submit Revised Quote` : "Submit Confidential Quote (v1)");
    return `
      <div class="card" style="margin-bottom:14px;">
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;"><span class="mono badge badge-declared">${esc(rfqId)}</span><span class="badge badge-info">Blind Confidential Quotation</span><span class="badge badge-declared">Zero Competitor Visibility</span>${needsReconfirm ? `<span class="badge badge-warning">Reconfirmation Required</span>` : ""}</div>
        ${needsReconfirm ? `<div class="alert alert-warning" style="margin-bottom:12px;"><span><strong>Material Amendment Notice:</strong> This requirement was amended after your previous quotation (${esc(existingQuote.version || "v1")}). Review changes and reconfirm or submit a revised version — do not create a duplicate v1 quote.</span></div>` : ""}
        <div class="grid grid-2" style="gap:14px;">
          <div style="padding:12px;border:1px solid var(--color-border-subtle);border-radius:var(--radius-md);">
            <h3 style="margin:0 0 8px;font-size:14px;">1. Technical Section (Isolated from Prices)</h3>
            <label class="label" for="q-spec">Offered Technical Compliance</label>
            <input id="q-spec" class="input" value="Compliant with IS/IEC 62271-100 & ISO 9001:2015" style="margin-bottom:8px;" />
            <div style="font-size:12px;color:var(--color-text-secondary);">Technical Attachment: <span class="mono">QUOTE_TECH_DOC</span> (Datasheet_v1.pdf — Placeholder)</div>
          </div>
          <div style="padding:12px;border:1px solid var(--color-border-subtle);border-radius:var(--radius-md);">
            <h3 style="margin:0 0 8px;font-size:14px;">2. Commercial Section (Restricted to Comm Roles)</h3>
            <div class="grid grid-3" style="gap:8px;">
              <div><label class="label" for="q-qty">Qty</label><input id="q-qty" type="number" min="1" class="input" value="${pState.quoteQty}" /></div>
              <div><label class="label" for="q-rate">Unit Rate (₹)</label><input id="q-rate" type="number" min="0" class="input" value="${pState.quoteRate}" /></div>
              <div><label class="label" for="q-fr">Freight (₹)</label><input id="q-fr" type="number" min="0" class="input" value="${pState.quoteFreight}" /></div>
            </div>
            <div style="margin-top:8px;font-size:12px;" class="tabular-nums">Taxable: <strong>${inr(taxable)}</strong> • GST (18% illus.): <strong>${inr(gst)}</strong> • Total Cash Outlay: <strong>${inr(total)}</strong></div>
            <div style="font-size:12px;color:var(--color-text-secondary);margin-top:4px;">Commercial Attachment: <span class="mono">QUOTE_COMM_DOC</span> (Separated from Tech Evaluators)</div>
          </div>
        </div>
        <div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <button type="button" id="proc-save-quote-draft" class="btn btn-secondary">Save Private Draft</button>
          ${ctx.vInfo && ctx.vInfo.quoteAllowed === false
            ? `<span class="badge badge-warning">Submission Gated: Organization Verification Required</span>`
            : `<button type="button" id="proc-submit-quote" class="btn btn-primary">${esc(submitLabel)}</button>`}
          <a href="#/vendor/quotes" class="btn btn-secondary">My Quotations</a>
        </div>
        ${pState.quoteSubmitMsg ? `<div class="alert alert-success" style="margin-top:12px;">${esc(pState.quoteSubmitMsg)}</div>` : ""}
      </div>`;
  }

  function renderVendorClarifications() {
    return `<div class="card"><h2 style="margin:0 0 10px;font-size:16px;">Vendor Clarifications (Competitor Identities Masked)</h2>${P.qaThreads.map((t) => `<div style="padding:10px;border:1px solid var(--color-border-subtle);border-radius:var(--radius-md);margin-bottom:8px;"><span class="badge badge-info">${esc(t.type)}</span> <span class="mono" style="font-size:11px;">${esc(t.rfqId)}</span><div style="font-size:13px;margin-top:4px;"><strong>Q:</strong> ${esc(t.question)}</div><div style="font-size:13px;color:var(--color-text-secondary);"><strong>A:</strong> ${esc(t.answer)}</div></div>`).join("")}</div>`;
  }

  function bindHandlers(rerender) {
    document.querySelectorAll("[data-proc-type]").forEach((b) => { b.onclick = () => { pState.selectedType = b.getAttribute("data-proc-type"); pState.draftSavedMsg = ""; rerender(); }; });
    const divSel = document.getElementById("rfq-div");
    if (divSel) divSel.onchange = () => { pState.serviceAwardMode = divSel.value; rerender(); };
    const titleEl = document.getElementById("rfq-title");
    if (titleEl) titleEl.oninput = () => { pState.draftTitle = titleEl.value; };
    const saveDraftBtn = document.getElementById("proc-save-draft");
    if (saveDraftBtn) saveDraftBtn.onclick = () => { pState.draftSavedMsg = `Simulated DRAFT saved (${pState.selectedType}${pState.selectedType === "SERVICE_BASIC" ? " • " + pState.serviceAwardMode : ""}). Persisted state: DRAFT.`; rerender(); };
    const pubBtn = document.getElementById("proc-publish-rfq");
    if (pubBtn) pubBtn.onclick = () => { pState.draftSavedMsg = `Simulated RFQ validated & published cleanly (DRAFT -> PUBLISHED). Synthetic demo only — no live email dispatched.`; rerender(); };
    const amendBtn = document.getElementById("proc-amend-btn");
    if (amendBtn) amendBtn.onclick = () => { pState.amendNote = document.getElementById("proc-amend-note")?.value || ""; pState.amendResult = "Material amendment issued (rfqVersion incremented). Active quotations flagged RECONFIRMATION_REQUIRED; prior evaluations marked OUTDATED."; rerender(); };
    const qaBtn = document.getElementById("proc-qa-btn");
    if (qaBtn) qaBtn.onclick = () => { const v = document.getElementById("proc-qa-input")?.value.trim(); if (v) { P.qaThreads.unshift({ id: "QA-NEW", rfqId: "RFQ-2026-014", type: "BROADCAST_ANONYMIZED", date: "13 Dec 2026", question: "Clarification Addendum", answer: v }); pState.qaInput = ""; rerender(); } };
    document.querySelectorAll("[data-tech-status]").forEach((s) => { s.onchange = () => { pState.techStatuses[s.getAttribute("data-tech-status")] = s.value; rerender(); }; });
    const awBtn = document.getElementById("proc-finalize-award");
    if (awBtn) awBtn.onclick = () => {
      const reason = document.getElementById("award-reason")?.value.trim();
      pState.awardRationale = reason || "";
      pState.awardResult = reason ? "Atomic FinalizeSelectionAndClose committed (RFQ -> CLOSED; winning offer SELECTED_FULL; others cascaded). Zero PO generated." : "Mandatory selection rationale is required before finalizing award.";
      rerender();
    };
    const noAwBtn = document.getElementById("proc-close-no-award");
    if (noAwBtn) noAwBtn.onclick = () => { pState.awardResult = "RFQ transitioned to CLOSED_WITHOUT_AWARD (terminal). Historical vendor quote statuses preserved."; rerender(); };
    const bindNum = (id, key) => { const el = document.getElementById(id); if (el) el.onchange = () => { pState[key] = Number(el.value) || 0; rerender(); }; };
    bindNum("q-qty", "quoteQty"); bindNum("q-rate", "quoteRate"); bindNum("q-fr", "quoteFreight");
    const qDraft = document.getElementById("proc-save-quote-draft");
    if (qDraft) qDraft.onclick = () => { pState.quoteSubmitMsg = "Private DRAFT saved — invisible to buyer and competitors."; rerender(); };
    const qSub = document.getElementById("proc-submit-quote");
    if (qSub) qSub.onclick = () => {
      const btnText = qSub.textContent || "";
      pState.quoteSubmitMsg = btnText.includes("Reconfirm")
        ? "Simulated quotation reconfirmation recorded against latest amended RFQ version (no duplicate v1 created; immutable post-submit)."
        : "Simulated immutable QuotationVersion submitted (SUBMITTED_ACTIVE). Blind confidentiality enforced.";
      rerender();
    };

    // Phase 3.10 WP-2: Optional RFQ Reference Image handlers
    const simAdd = document.getElementById("sim-add-ref-img");
    if (simAdd) simAdd.onclick = () => {
      if (pState.refImages.length >= 10) { pState.refImgError = "MAX_IMAGES_EXCEEDED: Maximum 10 reference images allowed per RFQ (provisional)."; rerender(); return; }
      pState.refImgError = "";
      pState.refImages.push({ name: `cf8m-valve-ref-${pState.refImages.length + 1}.jpg`, url: "assets/cat-mechanical.jpg", caption: "Illustrative valve flange geometry (Synthetic Demo)" });
      rerender();
    };
    const simBad = document.getElementById("sim-bad-format");
    if (simBad) simBad.onclick = () => { pState.refImgError = "INVALID_FORMAT: Only JPG, JPEG, PNG, and WEBP reference images are accepted (provisional)."; rerender(); };
    const simBig = document.getElementById("sim-oversized");
    if (simBig) simBig.onclick = () => { pState.refImgError = "FILE_TOO_LARGE: Exceeds provisional 10 MB maximum per image."; rerender(); };
    const simAv = document.getElementById("sim-av-fail");
    if (simAv) simAv.onclick = () => { pState.refImgError = "AV_SCAN_FAILED (Fail-Closed FR-FILE-001): Simulated malware check rejected attachment before storage."; rerender(); };
    document.querySelectorAll("[data-ref-remove]").forEach((b) => { b.onclick = () => { pState.refImages.splice(Number(b.getAttribute("data-ref-remove")), 1); pState.refImgError = ""; rerender(); }; });
    document.querySelectorAll("[data-ref-caption]").forEach((inp) => { inp.oninput = () => { const idx = Number(inp.getAttribute("data-ref-caption")); if (pState.refImages[idx]) pState.refImages[idx].caption = inp.value; }; });
    const fileInput = document.getElementById("rfq-img-input");
    if (fileInput) fileInput.onchange = (e) => {
      const files = Array.from(e.target.files || []);
      for (const file of files) {
        if (pState.refImages.length >= 10) { pState.refImgError = "MAX_IMAGES_EXCEEDED: Maximum 10 images per RFQ."; break; }
        if (!/^image\/(jpeg|png|webp)$/i.test(file.type)) { pState.refImgError = `INVALID_FORMAT: ${file.name} is not JPG/PNG/WEBP.`; continue; }
        if (file.size > 10 * 1024 * 1024) { pState.refImgError = `FILE_TOO_LARGE: ${file.name} exceeds 10 MB.`; continue; }
        pState.refImgError = "";
        const reader = new FileReader();
        reader.onload = () => { pState.refImages.push({ name: file.name, url: String(reader.result), caption: "" }); rerender(); };
        reader.readAsDataURL(file);
      }
    };
  }

  window.PROC_FLOWS = { renderBuyerRfqBuilder, renderBuyerRfqDetail, renderBuyerQa, renderBuyerTechEval, renderBuyerCommercial, renderBuyerAward, renderVendorQuoteBuilder, renderVendorClarifications, bindHandlers, resetProcState, canReopenRfq, submitAwardBatch, advanceJourneyA, getJourneyA: () => ({ ...pState.journeyA }) };
})();
