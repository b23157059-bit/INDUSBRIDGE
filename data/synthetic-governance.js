/* Synthetic Governance, Organization & Platform Admin Data (Phase 3.8 Static Prototype Only) */
/* Zero real credentials, MFA secrets, KYC PDFs, or confidential procurement bid amounts. */

window.SYNTHETIC_GOVERNANCE = {
  teamMembers: [
    { id: "MEM-01", name: "Kiran Deshmukh", email: "kiran.admin@switchgear-demo.in", status: "ACTIVE", roles: ["ORG_ADMIN"], isLastAdmin: true, otherOrgs: 0, joined: "01 Nov 2026" },
    { id: "MEM-02", name: "Rajesh Kulkarni", email: "rajesh.kulkarni@acme-demo.in", status: "ACTIVE", roles: ["BUYER_TECHNO_COMM_EXEC", "VENDOR_SALES_EXEC"], isLastAdmin: false, otherOrgs: 1, joined: "05 Nov 2026" },
    { id: "MEM-03", name: "Dr. Priya Iyer", email: "priya.iyer@switchgear-demo.in", status: "ACTIVE", roles: ["BUYER_TECH_EVALUATOR"], isLastAdmin: false, otherOrgs: 0, joined: "10 Nov 2026" },
    { id: "MEM-04", name: "Vikram Joshi", email: "vikram.joshi@switchgear-demo.in", status: "SUSPENDED_MEMBER", roles: ["BUYER_TECH_EVALUATOR"], isLastAdmin: false, otherOrgs: 1, joined: "12 Nov 2026" },
    { id: "MEM-05", name: "Meera Shah", email: "meera.old@switchgear-demo.in", status: "OFFBOARDED_MEMBER", roles: [], isLastAdmin: false, otherOrgs: 0, joined: "02 Oct 2026" }
  ],

  orgInvites: [
    { id: "INV-2026-11", email: "suresh.m@switchgear-demo.in", preset: "BUYER_PURCHASE_MANAGER", status: "PENDING_INVITE", expires: "16 Dec 2026 (72h TTL)" },
    { id: "INV-2026-09", email: "old.user@switchgear-demo.in", preset: "BUYER_COMM_EVALUATOR", status: "EXPIRED", expires: "Expired 09 Dec 2026" }
  ],

  orgAuditLog: [
    { id: "AUD-ORG-105", ts: "13 Dec 2026, 09:40 IST", actor: "Kiran Deshmukh", action: "MEMBER_INVITED", resource: "INV-2026-11", outcome: "SUCCESS", note: "Preset: BUYER_PURCHASE_MANAGER (no quote values logged)." },
    { id: "AUD-ORG-104", ts: "12 Dec 2026, 16:10 IST", actor: "Kiran Deshmukh", action: "MEMBER_SUSPENDED", resource: "MEM-04", outcome: "SUCCESS", note: "Suspended in Bharat Switchgear only; unrelated orgs unaffected." },
    { id: "AUD-ORG-103", ts: "11 Dec 2026, 11:25 IST", actor: "Kiran Deshmukh", action: "ROLE_ASSIGNED", resource: "MEM-03", outcome: "SUCCESS", note: "Assigned BUYER_TECH_EVALUATOR (reauth verified)." }
  ],

  kycQueue: [
    { id: "KYC-2026-31", org: "Pune Precision Tools Pvt. Ltd.", pathway: "GST_REGULAR", dimension: "Business Identity & Tax Evidence", submitted: "12 Dec 2026", avScan: "CLEAN", status: "PENDING_REVIEW", note: "Synthetic placeholder GST proof awaiting review." },
    { id: "KYC-2026-29", org: "Deccan Alloy Castings LLP", pathway: "UNREGISTERED_THRESHOLD", dimension: "Adaptive Non-GST Proof", submitted: "10 Dec 2026", avScan: "CLEAN", status: "CORRECTION_REQUIRED", note: "Address evidence mismatch flagged (unregistered not treated as fraud)." },
    { id: "KYC-2026-25", org: "Vanguard Valves & Flow Systems LLP", pathway: "GST_REGULAR", dimension: "Business Identity & Tax Evidence", submitted: "04 Dec 2026", avScan: "CLEAN", status: "BASIC_VERIFIED", note: "Verified baseline (synthetic demo)." }
  ],

  certQueue: [
    { id: "CERT-REV-08", org: "Vanguard Valves & Flow Systems LLP", name: "ISO 9001:2015 Quality Management", kind: "DATE_BOUND_CERT", validUntil: "2027-08-31", status: "ACTIVE_VERIFIED" },
    { id: "CERT-REV-09", org: "Bharat Switchgear & Control Pvt. Ltd.", name: "GST Registration Evidence (Non-Expiring)", kind: "TAX_REGISTRATION", validUntil: "N/A (No Fixed Expiry)", status: "ACTIVE_VERIFIED" },
    { id: "CERT-REV-10", org: "Deccan Alloy Castings LLP", name: "OEM Dealership Authorization", kind: "DATE_BOUND_CERT", validUntil: "2027-03-31", status: "PENDING_VERIFICATION" }
  ],

  moderationCases: [
    { id: "MOD-2026-04", target: "Catalog Listing: Unverified Pump Spec", reporter: "Member Report", category: "Misleading Public Information", status: "OPEN", note: "Public catalog claims certification without active evidence (no bid prices accessed)." },
    { id: "MOD-2026-02", target: "Org Duplicate GSTIN Alert", reporter: "System Integrity Check", category: "Duplicate Registration Concern", status: "UNDER_REVIEW", note: "Manual verification required; non-blocking to existing legitimate org." }
  ],

  breakGlassRequests: [
    { id: "BG-2026-01", resourceRef: "ORG-DEMO-201 / KYC-2026-31", purpose: "Troubleshoot failed document preview rendering", admin: "Platform Admin (MFA Verified)", ownerOrg: "Pune Precision Tools", consentStatus: "PENDING_OWNER_CONSENT", expiresAt: "4 hours from consent", nonConsentedAllowed: false }
  ],

  platformAuditLog: [
    { id: "AUD-PLT-904", ts: "13 Dec 2026, 09:50 IST", actor: "PLATFORM_ADMIN (MFA)", org: "Global", action: "BREAK_GLASS_REQUESTED", resource: "BG-2026-01", outcome: "AWAITING_CONSENT", note: "Consent-only policy (OD-M5 non-consented disabled)." },
    { id: "AUD-PLT-903", ts: "12 Dec 2026, 14:20 IST", actor: "PLATFORM_ADMIN (MFA)", org: "Deccan Alloy Castings", action: "KYC_CORRECTION_REQUESTED", resource: "KYC-2026-29", outcome: "SUCCESS", note: "Address mismatch reason recorded (zero commercial bids exposed)." },
    { id: "AUD-PLT-902", ts: "11 Dec 2026, 10:05 IST", actor: "PLATFORM_ADMIN (MFA)", org: "Global", action: "MODERATION_CASE_OPENED", resource: "MOD-2026-04", outcome: "SUCCESS", note: "Public catalog listing review." }
  ]
};
