/* Synthetic Authentication, Organization & Onboarding Data (Phase 3.4 Static Prototype Only) */
/* Never store real credentials, passwords, OTPs, PANs, or real company KYC PDFs. */

window.SYNTHETIC_AUTH = {
  sampleGstins: [
    { gstin: "27AAACB1234F1Z5", orgDisplay: "Bharat Switchgear & Control Pvt. Ltd.", cityState: "Pune, Maharashtra" },
    { gstin: "24AABCV5678L1Z2", orgDisplay: "Vanguard Valves & Flow Systems LLP", cityState: "Vadodara, Gujarat" }
  ],

  rolePresets: {
    BUYER: [
      { id: "BUYER_SOLO_COMPLETE", label: "Solo Buyer Complete (Recommended for SMEs)", desc: "Includes RFQ authoring, technical evaluation, commercial comparison, and award authority." },
      { id: "BUYER_TECHNO_COMM_EXEC", label: "Techno-Commercial Executive", desc: "Covers RFQ creation, technical review, and commercial comparison (no final award)." },
      { id: "BUYER_PROCUREMENT_EXEC", label: "Procurement Executive", desc: "Supplier discovery, saved lists, drafting & publishing RFQs." },
      { id: "BUYER_TECH_EVALUATOR", label: "Technical Evaluator", desc: "Reviews technical specs & compliance only (unit prices hidden)." },
      { id: "BUYER_COMM_EVALUATOR", label: "Commercial Evaluator", desc: "Reviews pricing matrix & exports (technical sign-off kept separate)." },
      { id: "BUYER_PURCHASE_MANAGER", label: "Purchase Manager", desc: "Commercial comparison, shortlisting, award selection, & RFQ closure." },
      { id: "BUYER_SELECTION_LEAD", label: "Selection Lead (High-Privilege)", desc: "Authorized solely for final supplier selection & RFQ closure." }
    ],
    VENDOR: [
      { id: "VENDOR_SOLO_COMPLETE", label: "Solo Vendor Complete (Recommended for SMEs)", desc: "Covers business profile, product/service catalog, certs, opportunity feed & confidential quotes." },
      { id: "VENDOR_BID_MANAGER", label: "Bid Manager", desc: "Drafts, submits, revises, and extends validity on confidential quotations." },
      { id: "VENDOR_SALES_EXEC", label: "Sales Executive", desc: "Monitors opportunity feed, bookmarks RFQs, and posts clarifications (no price submit)." },
      { id: "VENDOR_CATALOG_MANAGER", label: "Catalog Manager", desc: "Maintains company capabilities, SKUs/services, and Freshness confirmations." },
      { id: "VENDOR_COMPLIANCE_MANAGER", label: "Compliance Manager", desc: "Uploads tax proofs, date-bound ISO/IBR certificates, and OEM authorizations." }
    ]
  },

  /* OD-AUTH-01 Provisional Parameters — Not Final Production Security Decisions */
  authPolicies: {
    failedLoginThreshold: 5,
    initialCooldownMinutes: 15,
    emailVerifyTokenTtlHours: 24,
    passwordResetTokenTtlMinutes: 30,
    orgInviteTokenTtlHours: 72,
    resendCooldownSeconds: 60,
    minPasswordLength: 15,
    maxPasswordLength: 64,
    sessionIdleMinutes: 30,
    sessionAbsoluteHours: 12,
    reauthFreshnessMinutes: 5,
    adminMfaMandatory: true,
    normalUserMfaOptional: true
  },

  candidateProofCategories: [
    "Identity of proprietor or authorized representative (provisional)",
    "Applicable PAN evidence (provisional)",
    "Business address evidence (provisional)",
    "Udyam registration, if available (provisional)",
    "Applicable business or trade registrations (provisional)",
    "Supporting business bank evidence, where appropriate (provisional)",
    "Declaration explaining GST non-registration (when applicable)",
    "Applicable exemption documentation (when applicable)"
  ],

  taxPathways: [
    { id: "GST_REGULAR", label: "GST Registered (Regular)", needsGstin: true, note: "Requires 15-character GSTIN and synthetic GST certificate placeholder." },
    { id: "GST_COMPOSITION", label: "GST Composition Taxpayer", needsGstin: true, note: "Includes composition status flag during quote & tax formatting." },
    { id: "UNREGISTERED_THRESHOLD", label: "Legally Unregistered / Below Threshold", needsGstin: false, note: "No universal document mandate; select applicable candidate proofs (pending domain/legal/tax review). Platform does not determine GST liability from turnover." },
    { id: "EXEMPT_ENTITY", label: "Tax-Exempt Supply / Institutional Entity", needsGstin: false, note: "Uses applicable exemption documentation or charter placeholder instead of GSTIN (pending domain/legal/tax review)." },
    { id: "OTHER_APPROVED", label: "Other Approved Business Registration", needsGstin: false, note: "Uses applicable business/trade or Udyam registration placeholder (pending domain/legal/tax review)." }
  ],

  verificationStates: {
    EMAIL_UNVERIFIED: { badge: "badge-warning", label: "Email Unverified", publishAllowed: false, quoteAllowed: false, summary: "Verify email ownership before creating or joining an organization." },
    REGISTERED_NO_ORG: { badge: "badge-info", label: "Verified Human (No Org)", publishAllowed: false, quoteAllowed: false, summary: "Email verified. Create an organization or accept an invitation to access workspaces." },
    ORG_DRAFT: { badge: "badge-declared", label: "Organization Draft", publishAllowed: false, quoteAllowed: false, summary: "Draft details saved locally in prototype session; submit evidence to enter review queue." },
    VERIFICATION_PENDING: { badge: "badge-warning", label: "Verification Pending", publishAllowed: false, quoteAllowed: false, summary: "Under simulated review. Buyers can browse/draft RFQs; Vendors can draft SKUs. Live publishing & bidding stay locked." },
    CORRECTION_REQUIRED: { badge: "badge-warning", label: "Correction Required", publishAllowed: false, quoteAllowed: false, summary: "Simulated reviewer note: Tax pathway document mismatched city address. Update & resubmit evidence." },
    VERIFIED: { badge: "badge-verified", label: "Basic Identity Verified (Demo)", publishAllowed: true, quoteAllowed: true, summary: "Basic verification active (synthetic). Eligible roles can publish RFQs or submit confidential quotes." },
    REJECTED: { badge: "badge-danger", label: "Verification Rejected", publishAllowed: false, quoteAllowed: false, summary: "Application rejected with documented rationale. Update details and resubmit or create another org." },
    SUSPENDED: { badge: "badge-danger", label: "Organization Suspended", publishAllowed: false, quoteAllowed: false, summary: "Procurement & public visibility locked. Access restricted strictly to Org Admin remediation." },
    DEACTIVATED: { badge: "badge-declared", label: "Deactivated Archive", publishAllowed: false, quoteAllowed: false, summary: "Organization archived. Historical audit records read-only; active sourcing disabled." }
  },

  invitations: {
    "valid-invite": {
      token: "valid-invite",
      status: "VALID",
      orgName: "Apex Process Automation Pvt. Ltd.",
      orgEligible: true,
      invitedEmail: "rajesh.kulkarni@acme-demo.in",
      assignedRoles: ["BUYER_TECH_EVALUATOR", "VENDOR_SALES_EXEC"],
      capability: "BOTH",
      expiresLabel: "Valid for 72 hours (16 Dec 2026 — Synthetic)"
    },
    "expired-invite": {
      token: "expired-invite",
      status: "EXPIRED",
      orgName: "Apex Process Automation Pvt. Ltd.",
      invitedEmail: "rajesh.kulkarni@acme-demo.in",
      assignedRoles: ["BUYER_PROCUREMENT_EXEC"],
      capability: "BUYER",
      expiresLabel: "Expired on 10 Dec 2026"
    },
    "revoked-invite": {
      token: "revoked-invite",
      status: "REVOKED",
      orgName: "Restricted Organization",
      invitedEmail: "",
      assignedRoles: [],
      capability: "BUYER",
      expiresLabel: "Revoked by Org Admin"
    },
    "mismatch-invite": {
      token: "mismatch-invite",
      status: "EMAIL_MISMATCH",
      orgName: "Delta Boilers & Piping Ltd.",
      invitedEmail: "meera.nair@delta-demo.in",
      assignedRoles: ["BUYER_COMM_EVALUATOR"],
      capability: "BUYER",
      expiresLabel: "Valid for 24 hours"
    }
  },

  personas: {
    anon: {
      id: "anon",
      label: "Anonymous Visitor",
      user: null,
      orgs: [],
      activeOrgId: null,
      activeWorkspace: null
    },
    no_org: {
      id: "no_org",
      label: "Verified User (0 Orgs)",
      user: { name: "Aarav Mehta", email: "aarav.mehta@demo-plant.in", accountStatus: "ACTIVE", emailVerified: true },
      orgs: [],
      activeOrgId: null,
      activeWorkspace: null
    },
    pending_buyer: {
      id: "pending_buyer",
      label: "Pending Verification Buyer Org",
      user: { name: "Meera Nair", email: "meera.nair@pune-tools-demo.in", accountStatus: "ACTIVE", emailVerified: true },
      orgs: [
        {
          orgId: "ORG-DEMO-201",
          legalName: "Pune Precision Tools Pvt. Ltd.",
          displayName: "Pune Precision Tools",
          cityState: "Pune, Maharashtra",
          capability: "BUYER",
          taxPathway: "GST_REGULAR",
          gstin: "27AAACP9981K1Z4",
          verificationState: "VERIFICATION_PENDING",
          roles: ["ORG_ADMIN", "BUYER_SOLO_COMPLETE"],
          reviewerNote: "Queued for Basic Identity & GST intake check (Sample Placeholder)."
        }
      ],
      activeOrgId: "ORG-DEMO-201",
      activeWorkspace: "BUYER"
    },
    multi_org_dual: {
      id: "multi_org_dual",
      label: "Multi-Org + Dual Workspace User",
      user: { name: "Rajesh Kulkarni", email: "rajesh.kulkarni@acme-demo.in", accountStatus: "ACTIVE", emailVerified: true },
      orgs: [
        {
          orgId: "ORG-DEMO-101",
          legalName: "Bharat Switchgear & Control Pvt. Ltd.",
          displayName: "Bharat Switchgear",
          cityState: "Pune, Maharashtra",
          capability: "BOTH",
          taxPathway: "GST_REGULAR",
          gstin: "27AAACB1234F1Z5",
          verificationState: "VERIFIED",
          roles: ["ORG_ADMIN", "BUYER_TECHNO_COMM_EXEC", "VENDOR_BID_MANAGER", "VENDOR_SALES_EXEC"],
          reviewerNote: "Basic Identity & Tax intake verified (Synthetic Demo — Not Live)."
        },
        {
          orgId: "ORG-DEMO-102",
          legalName: "Vanguard Valves & Flow Systems LLP",
          displayName: "Vanguard Valves",
          cityState: "Vadodara, Gujarat",
          capability: "VENDOR",
          taxPathway: "GST_REGULAR",
          gstin: "24AABCV5678L1Z2",
          verificationState: "VERIFIED",
          roles: ["VENDOR_CATALOG_MANAGER", "VENDOR_BID_MANAGER"],
          reviewerNote: "Basic Identity verified (Synthetic Demo — Not Live)."
        }
      ],
      activeOrgId: "ORG-DEMO-101",
      activeWorkspace: "BUYER"
    },
    org_admin_only: {
      id: "org_admin_only",
      label: "Org Admin Only (Quote-Isolated)",
      user: { name: "Kiran Deshmukh", email: "kiran.admin@switchgear-demo.in", accountStatus: "ACTIVE", emailVerified: true },
      orgs: [
        {
          orgId: "ORG-DEMO-101",
          legalName: "Bharat Switchgear & Control Pvt. Ltd.",
          displayName: "Bharat Switchgear",
          cityState: "Pune, Maharashtra",
          capability: "BOTH",
          taxPathway: "GST_REGULAR",
          gstin: "27AAACB1234F1Z5",
          verificationState: "VERIFIED",
          roles: ["ORG_ADMIN"],
          reviewerNote: "Organization governance permissions only; zero commercial bid permissions."
        }
      ],
      activeOrgId: "ORG-DEMO-101",
      activeWorkspace: "ORG"
    },
    buyer_solo: {
      id: "buyer_solo",
      label: "Buyer: Solo Complete (SME)",
      user: { name: "Ananya Verma", email: "ananya.verma@solo-plant-demo.in", accountStatus: "ACTIVE", emailVerified: true },
      orgs: [{ orgId: "ORG-DEMO-101", legalName: "Bharat Switchgear & Control Pvt. Ltd.", displayName: "Bharat Switchgear", cityState: "Pune, Maharashtra", capability: "BUYER", taxPathway: "GST_REGULAR", gstin: "27AAACB1234F1Z5", verificationState: "VERIFIED", roles: ["ORG_ADMIN", "BUYER_SOLO_COMPLETE"], reviewerNote: "Verified SME solo operator (Synthetic Demo)." }],
      activeOrgId: "ORG-DEMO-101",
      activeWorkspace: "BUYER"
    },
    buyer_proc_exec: {
      id: "buyer_proc_exec",
      label: "Buyer: Procurement Exec (No Award)",
      user: { name: "Rohan Shah", email: "rohan.shah@switchgear-demo.in", accountStatus: "ACTIVE", emailVerified: true },
      orgs: [{ orgId: "ORG-DEMO-101", legalName: "Bharat Switchgear & Control Pvt. Ltd.", displayName: "Bharat Switchgear", cityState: "Pune, Maharashtra", capability: "BUYER", taxPathway: "GST_REGULAR", gstin: "27AAACB1234F1Z5", verificationState: "VERIFIED", roles: ["BUYER_PROCUREMENT_EXEC"], reviewerNote: "Procurement Executive — no final award authority." }],
      activeOrgId: "ORG-DEMO-101",
      activeWorkspace: "BUYER"
    },
    buyer_tech_eval: {
      id: "buyer_tech_eval",
      label: "Buyer: Tech Evaluator (0 Prices)",
      user: { name: "Dr. Priya Iyer", email: "priya.iyer@switchgear-demo.in", accountStatus: "ACTIVE", emailVerified: true },
      orgs: [{ orgId: "ORG-DEMO-101", legalName: "Bharat Switchgear & Control Pvt. Ltd.", displayName: "Bharat Switchgear", cityState: "Pune, Maharashtra", capability: "BUYER", taxPathway: "GST_REGULAR", gstin: "27AAACB1234F1Z5", verificationState: "VERIFIED", roles: ["BUYER_TECH_EVALUATOR"], reviewerNote: "Technical Evaluator — commercial prices & exports omitted." }],
      activeOrgId: "ORG-DEMO-101",
      activeWorkspace: "BUYER"
    },
    buyer_comm_eval: {
      id: "buyer_comm_eval",
      label: "Buyer: Comm Evaluator (0 Tech Docs)",
      user: { name: "Nikhil Patel", email: "nikhil.patel@switchgear-demo.in", accountStatus: "ACTIVE", emailVerified: true },
      orgs: [{ orgId: "ORG-DEMO-101", legalName: "Bharat Switchgear & Control Pvt. Ltd.", displayName: "Bharat Switchgear", cityState: "Pune, Maharashtra", capability: "BUYER", taxPathway: "GST_REGULAR", gstin: "27AAACB1234F1Z5", verificationState: "VERIFIED", roles: ["BUYER_COMM_EVALUATOR"], reviewerNote: "Commercial Evaluator — technical sign-off separated." }],
      activeOrgId: "ORG-DEMO-101",
      activeWorkspace: "BUYER"
    },
    buyer_purchase_mgr: {
      id: "buyer_purchase_mgr",
      label: "Buyer: Purchase Manager",
      user: { name: "Suresh Menon", email: "suresh.menon@switchgear-demo.in", accountStatus: "ACTIVE", emailVerified: true },
      orgs: [{ orgId: "ORG-DEMO-101", legalName: "Bharat Switchgear & Control Pvt. Ltd.", displayName: "Bharat Switchgear", cityState: "Pune, Maharashtra", capability: "BUYER", taxPathway: "GST_REGULAR", gstin: "27AAACB1234F1Z5", verificationState: "VERIFIED", roles: ["BUYER_PURCHASE_MANAGER"], reviewerNote: "Commercial eval, selection lead, & RFQ closure." }],
      activeOrgId: "ORG-DEMO-101",
      activeWorkspace: "BUYER"
    },
    buyer_selection_lead: {
      id: "buyer_selection_lead",
      label: "Buyer: Selection Lead",
      user: { name: "Kavita Nair", email: "kavita.nair@switchgear-demo.in", accountStatus: "ACTIVE", emailVerified: true },
      orgs: [{ orgId: "ORG-DEMO-101", legalName: "Bharat Switchgear & Control Pvt. Ltd.", displayName: "Bharat Switchgear", cityState: "Pune, Maharashtra", capability: "BUYER", taxPathway: "GST_REGULAR", gstin: "27AAACB1234F1Z5", verificationState: "VERIFIED", roles: ["BUYER_SELECTION_LEAD"], reviewerNote: "Award & closure authority." }],
      activeOrgId: "ORG-DEMO-101",
      activeWorkspace: "BUYER"
    },
    buyer_empty: {
      id: "buyer_empty",
      label: "Buyer: First-Time Empty Workspace",
      user: { name: "Devika Rao", email: "devika.rao@newplant-demo.in", accountStatus: "ACTIVE", emailVerified: true },
      orgs: [{ orgId: "ORG-DEMO-NEW", legalName: "Deccan New Plant Ltd.", displayName: "Deccan New Plant", cityState: "Nashik, Maharashtra", capability: "BUYER", taxPathway: "GST_REGULAR", gstin: "27AAACD1122K1Z9", verificationState: "VERIFIED", roles: ["ORG_ADMIN", "BUYER_SOLO_COMPLETE"], reviewerNote: "Fresh verified buyer workspace with zero RFQs or saved suppliers." }],
      activeOrgId: "ORG-DEMO-NEW",
      activeWorkspace: "BUYER",
      emptyWorkspace: true
    },
    vendor_solo: {
      id: "vendor_solo",
      label: "Vendor: Solo Complete (SME)",
      user: { name: "Amit Joshi", email: "amit.joshi@vanguard-demo.in", accountStatus: "ACTIVE", emailVerified: true },
      orgs: [{ orgId: "ORG-DEMO-102", legalName: "Vanguard Valves & Flow Systems LLP", displayName: "Vanguard Valves", cityState: "Vadodara, Gujarat", capability: "VENDOR", taxPathway: "GST_REGULAR", gstin: "24AABCV5678L1Z2", verificationState: "VERIFIED", roles: ["ORG_ADMIN", "VENDOR_SOLO_COMPLETE"], reviewerNote: "Verified SME Vendor preset (Synthetic Demo)." }],
      activeOrgId: "ORG-DEMO-102",
      activeWorkspace: "VENDOR"
    },
    vendor_sales: {
      id: "vendor_sales",
      label: "Vendor: Sales Exec (No Quote Submit)",
      user: { name: "Sneha Kulkarni", email: "sneha.k@vanguard-demo.in", accountStatus: "ACTIVE", emailVerified: true },
      orgs: [{ orgId: "ORG-DEMO-102", legalName: "Vanguard Valves & Flow Systems LLP", displayName: "Vanguard Valves", cityState: "Vadodara, Gujarat", capability: "VENDOR", taxPathway: "GST_REGULAR", gstin: "24AABCV5678L1Z2", verificationState: "VERIFIED", roles: ["VENDOR_SALES_EXEC"], reviewerNote: "Sales Exec — feed & view-own quotes only." }],
      activeOrgId: "ORG-DEMO-102",
      activeWorkspace: "VENDOR"
    },
    vendor_bid: {
      id: "vendor_bid",
      label: "Vendor: Bid Manager",
      user: { name: "Prakash Nair", email: "prakash.n@vanguard-demo.in", accountStatus: "ACTIVE", emailVerified: true },
      orgs: [{ orgId: "ORG-DEMO-102", legalName: "Vanguard Valves & Flow Systems LLP", displayName: "Vanguard Valves", cityState: "Vadodara, Gujarat", capability: "VENDOR", taxPathway: "GST_REGULAR", gstin: "24AABCV5678L1Z2", verificationState: "VERIFIED", roles: ["VENDOR_BID_MANAGER"], reviewerNote: "Bid Manager — confidential quote submission authority." }],
      activeOrgId: "ORG-DEMO-102",
      activeWorkspace: "VENDOR"
    },
    vendor_catalog: {
      id: "vendor_catalog",
      label: "Vendor: Catalog Manager",
      user: { name: "Ritu Sharma", email: "ritu.s@vanguard-demo.in", accountStatus: "ACTIVE", emailVerified: true },
      orgs: [{ orgId: "ORG-DEMO-102", legalName: "Vanguard Valves & Flow Systems LLP", displayName: "Vanguard Valves", cityState: "Vadodara, Gujarat", capability: "VENDOR", taxPathway: "GST_REGULAR", gstin: "24AABCV5678L1Z2", verificationState: "VERIFIED", roles: ["VENDOR_CATALOG_MANAGER"], reviewerNote: "Catalog & Freshness only — feed/quotes restricted." }],
      activeOrgId: "ORG-DEMO-102",
      activeWorkspace: "VENDOR"
    },
    vendor_compliance: {
      id: "vendor_compliance",
      label: "Vendor: Compliance Manager",
      user: { name: "Arjun Rao", email: "arjun.r@vanguard-demo.in", accountStatus: "ACTIVE", emailVerified: true },
      orgs: [{ orgId: "ORG-DEMO-102", legalName: "Vanguard Valves & Flow Systems LLP", displayName: "Vanguard Valves", cityState: "Vadodara, Gujarat", capability: "VENDOR", taxPathway: "GST_REGULAR", gstin: "24AABCV5678L1Z2", verificationState: "VERIFIED", roles: ["VENDOR_COMPLIANCE_MANAGER"], reviewerNote: "Compliance & Certificates — quotes restricted." }],
      activeOrgId: "ORG-DEMO-102",
      activeWorkspace: "VENDOR"
    },
    vendor_empty: {
      id: "vendor_empty",
      label: "Vendor: First-Time Empty Workspace",
      user: { name: "Farhan Khan", email: "farhan@newvendor-demo.in", accountStatus: "ACTIVE", emailVerified: true },
      orgs: [{ orgId: "ORG-DEMO-VNEW", legalName: "Western Industrial Supplies LLP", displayName: "Western Supplies", cityState: "Rajkot, Gujarat", capability: "VENDOR", taxPathway: "GST_REGULAR", gstin: "24AAACW1234L1Z1", verificationState: "VERIFIED", roles: ["ORG_ADMIN", "VENDOR_SOLO_COMPLETE"], reviewerNote: "First-time empty Vendor workspace." }],
      activeOrgId: "ORG-DEMO-VNEW",
      activeWorkspace: "VENDOR",
      emptyWorkspace: true
    },
    suspended_member: {
      id: "suspended_member",
      label: "Suspended Membership (Active Account & Org)",
      user: { name: "Vikram Joshi", email: "vikram.joshi@switchgear-demo.in", accountStatus: "ACTIVE", emailVerified: true },
      orgs: [
        {
          orgId: "ORG-DEMO-101",
          legalName: "Bharat Switchgear & Control Pvt. Ltd.",
          displayName: "Bharat Switchgear",
          cityState: "Pune, Maharashtra",
          capability: "BOTH",
          taxPathway: "GST_REGULAR",
          gstin: "27AAACB1234F1Z5",
          verificationState: "VERIFIED",
          membershipStatus: "SUSPENDED",
          roles: ["BUYER_TECH_EVALUATOR"],
          reviewerNote: "Organization is active, but this individual's membership is temporarily suspended by ORG_ADMIN."
        }
      ],
      activeOrgId: "ORG-DEMO-101",
      activeWorkspace: "BUYER"
    },
    suspended_org: {
      id: "suspended_org",
      label: "Suspended Org (Remediation Lock)",
      user: { name: "Sanjay Rao", email: "sanjay.rao@alloys-demo.in", accountStatus: "ACTIVE", emailVerified: true },
      orgs: [
        {
          orgId: "ORG-DEMO-301",
          legalName: "Deccan Alloy Castings LLP",
          displayName: "Deccan Alloy Castings",
          cityState: "Coimbatore, Tamil Nadu",
          capability: "VENDOR",
          taxPathway: "UNREGISTERED_THRESHOLD",
          gstin: "",
          verificationState: "SUSPENDED",
          roles: ["ORG_ADMIN", "VENDOR_COMPLIANCE_MANAGER"],
          reviewerNote: "Simulated Suspension: Outdated statutory safety exemption record requires updated confirmation."
        }
      ],
      activeOrgId: "ORG-DEMO-301",
      activeWorkspace: "ORG"
    }
  }
};
