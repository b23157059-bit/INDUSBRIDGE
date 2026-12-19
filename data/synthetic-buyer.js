/* Synthetic Buyer Workspace Data (Phase 3.5 v1.1 Static Prototype Only) */
/* Reference Clock (IST): 2026-12-13T10:00:00+05:30 — No live quotations, buyer internal estimates, or confidential bids. */

window.SYNTHETIC_BUYER = {
  referenceClockIso: "2026-12-13T10:00:00+05:30",
  rfqStatusMeta: {
    DRAFT: { label: "Draft", badge: "badge-declared" },
    PUBLISHED: { label: "Published", badge: "badge-info" },
    EXPIRED: { label: "Submission Closed", badge: "badge-warning" },
    UNDER_EVALUATION: { label: "Under Evaluation", badge: "badge-warning" },
    CLOSED: { label: "Closed (Awarded)", badge: "badge-success" },
    CLOSED_WITHOUT_AWARD: { label: "Closed Without Award", badge: "badge-declared" },
    CANCELLED: { label: "Cancelled", badge: "badge-danger" }
  },

  rfqs: [
    {
      id: "RFQ-2026-014",
      title: "33kV Indoor VCB Switchgear Panels (2 Bays)",
      type: "SUPPLY",
      typeLabel: "Type 1: Supply",
      awardMode: "Line Qty (Partial/Split Allowed)",
      category: "electrical-equipment",
      categoryLabel: "Electrical Equipment",
      status: "PUBLISHED",
      visibility: "MATCHED_ONLY",
      sealed: true,
      sealedContentDisclosedAt: null,
      deadline: "2026-12-18",
      deadlineIso: "2026-12-18T17:00:00+05:30",
      deadlineLabel: "18 Dec 2026, 17:00 IST",
      updatedAt: "12 Dec 2026",
      ownerNote: "Requires IS/IEC 62271-100 & valid ISO 9001:2015."
    },
    {
      id: "RFQ-2026-015",
      title: "Annual HT/LT Motor Rewinding & Dynamic Balancing Service",
      type: "SERVICE_BASIC",
      typeLabel: "Type 2A: Basic Service",
      awardMode: "Complete Scope Only (DEC-CR-06 Default)",
      category: "industrial-mro",
      categoryLabel: "Industrial MRO & Technical Services",
      status: "PUBLISHED",
      visibility: "NETWORK_PUBLIC",
      sealed: true,
      sealedContentDisclosedAt: null,
      deadline: "2026-12-24",
      deadlineIso: "2026-12-24T17:00:00+05:30",
      deadlineLabel: "24 Dec 2026, 17:00 IST",
      updatedAt: "11 Dec 2026",
      ownerNote: "Fixed fee basis; indivisible complete scope only."
    },
    {
      id: "RFQ-2026-012",
      title: "DN100 PN40 CF8M Cast-Body Globe Control Valves",
      type: "SUPPLY",
      typeLabel: "Type 1: Supply",
      awardMode: "Complete RFQ Only",
      category: "mechanical-components",
      categoryLabel: "Mechanical Components",
      status: "UNDER_EVALUATION",
      visibility: "MATCHED_ONLY",
      sealed: false,
      sealedContentDisclosedAt: "2026-12-11T09:15:00+05:30",
      deadline: "2026-12-10",
      deadlineIso: "2026-12-10T17:00:00+05:30",
      deadlineLabel: "10 Dec 2026 (Closed)",
      updatedAt: "12 Dec 2026",
      ownerNote: "Awaiting technical qualification before commercial matrix review."
    },
    {
      id: "RFQ-2026-011",
      title: "Substation Relay Calibration & CRM Testing (2 Sites)",
      type: "SERVICE_BASIC",
      typeLabel: "Type 2A: Basic Service",
      awardMode: "Separately Awardable Deliverables (2 Sites)",
      category: "electrical-equipment",
      categoryLabel: "Electrical Equipment",
      status: "EXPIRED",
      visibility: "PRIVATE_INVITE",
      sealed: true,
      sealedContentDisclosedAt: null,
      deadline: "2026-12-12",
      deadlineIso: "2026-12-12T17:00:00+05:30",
      deadlineLabel: "12 Dec 2026 (Submission Closed — Sealed)",
      updatedAt: "12 Dec 2026",
      ownerNote: "Deadline expiry closed submissions only; authorized disclosure has not yet occurred."
    },
    {
      id: "RFQ-2026-016",
      title: "50 HP Centrifugal Process Pump Replacement (Draft)",
      type: "SUPPLY",
      typeLabel: "Type 1: Supply",
      awardMode: "Line Qty (Exact Qty Required)",
      category: "industrial-mro",
      categoryLabel: "Industrial MRO & Technical Services",
      status: "DRAFT",
      visibility: "MATCHED_ONLY",
      sealed: true,
      sealedContentDisclosedAt: null,
      deadline: "2026-12-29",
      deadlineIso: "2026-12-29T17:00:00+05:30",
      deadlineLabel: "29 Dec 2026 (Draft Target)",
      updatedAt: "13 Dec 2026",
      ownerNote: "Awaiting attachment check before publish."
    },
    {
      id: "RFQ-2026-009",
      title: "CT/PT Metering Cubicle Replacement Batch",
      type: "SUPPLY",
      typeLabel: "Type 1: Supply",
      awardMode: "Complete RFQ Only",
      category: "electrical-equipment",
      categoryLabel: "Electrical Equipment",
      status: "CLOSED",
      visibility: "NETWORK_PUBLIC",
      sealed: false,
      sealedContentDisclosedAt: "2026-12-02T11:00:00+05:30",
      deadline: "2026-12-01",
      deadlineIso: "2026-12-01T17:00:00+05:30",
      deadlineLabel: "01 Dec 2026 (Closed)",
      updatedAt: "06 Dec 2026",
      ownerNote: "Award finalized atomically; offline PO handled outside platform."
    },
    {
      id: "RFQ-2026-008",
      title: "General Plant Fabrication Batch (No Award)",
      type: "SUPPLY",
      typeLabel: "Type 1: Supply",
      awardMode: "Complete RFQ Only",
      category: "general-industrial",
      categoryLabel: "General Industrial",
      status: "CLOSED_WITHOUT_AWARD",
      visibility: "NETWORK_PUBLIC",
      sealed: false,
      sealedContentDisclosedAt: "2026-11-29T10:00:00+05:30",
      deadline: "2026-11-28",
      deadlineIso: "2026-11-28T17:00:00+05:30",
      deadlineLabel: "28 Nov 2026 (Closed)",
      updatedAt: "03 Dec 2026",
      ownerNote: "Closed without award — scope postponed."
    },
    {
      id: "RFQ-2026-007",
      title: "Temporary Cooling Pump Overhaul (Cancelled)",
      type: "SERVICE_BASIC",
      typeLabel: "Type 2A: Basic Service",
      awardMode: "Complete Scope Only",
      category: "industrial-mro",
      categoryLabel: "Industrial MRO & Technical Services",
      status: "CANCELLED",
      visibility: "PRIVATE_INVITE",
      sealed: true,
      sealedContentDisclosedAt: null,
      deadline: "2026-12-02",
      deadlineIso: "2026-12-02T17:00:00+05:30",
      deadlineLabel: "02 Dec 2026 (Cancelled)",
      updatedAt: "29 Nov 2026",
      ownerNote: "Cancelled prior to deadline; revised requirement planned."
    }
  ],

  tasks: [
    { id: "TSK-01", rfqId: "RFQ-2026-012", scope: "TECH", title: "Complete technical compliance check for CF8M valve body & trim specs", due: "14 Dec 2026", target: "#/buyer/rfqs/RFQ-2026-012/tech-eval" },
    { id: "TSK-02", rfqId: "RFQ-2026-012", scope: "COMM", title: "Review equivalent-coverage commercial matrix (post tech sign-off)", due: "16 Dec 2026", target: "#/buyer/rfqs/RFQ-2026-012/commercial" },
    { id: "TSK-03", rfqId: "RFQ-2026-014", scope: "PROC", title: "Answer 1 pending technical clarification question (anonymized broadcast)", due: "15 Dec 2026", target: "#/buyer/rfqs/RFQ-2026-014/qa" },
    { id: "TSK-04", rfqId: "RFQ-2026-011", scope: "AWARD", title: "Review eligible deliverable selection readiness (2 separate sites)", due: "17 Dec 2026", target: "#/buyer/rfqs/RFQ-2026-011/award" },
    { id: "TSK-05", rfqId: "RFQ-2026-016", scope: "PROC", title: "Finalize mandatory pump curve attachment before publishing draft", due: "19 Dec 2026", target: "#/buyer/rfqs/new" }
  ],

  notifications: [
    { id: "N-01", scope: "ALL", date: "13 Dec 2026", text: "RFQ-2026-014 approaches submission deadline in 5 days (18 Dec 2026)." },
    { id: "N-02", scope: "TECH", date: "12 Dec 2026", text: "Technical evaluation queue ready for RFQ-2026-012 (unit prices excluded)." },
    { id: "N-03", scope: "COMM", date: "12 Dec 2026", text: "Commercial comparison access enabled for RFQ-2026-012 (no auto-winner recommendation)." },
    { id: "N-04", scope: "PROC", date: "11 Dec 2026", text: "Draft RFQ-2026-016 saved cleanly. Publish remains gated on complete specifications." }
  ],

  activities: [
    { scope: "ALL", date: "13 Dec 2026", text: "Draft RFQ-2026-016 updated (50 HP Centrifugal Process Pump)." },
    { scope: "TECH", date: "12 Dec 2026", text: "RFQ-2026-012 moved to Under Evaluation for engineering compliance check." },
    { scope: "COMM", date: "12 Dec 2026", text: "Equivalent-scope comparison template prepared for RFQ-2026-012." },
    { scope: "ALL", date: "11 Dec 2026", text: "RFQ-2026-015 published with Complete Scope Only default policy." }
  ],

  exportsHistory: [
    { id: "EXP-2026-004", rfqId: "RFQ-2026-009", format: "CSV (Formula-Escaped)", generatedAt: "06 Dec 2026", note: "Synthetic watermarked comparison summary" },
    { id: "EXP-2026-003", rfqId: "RFQ-2026-009", format: "PDF (Print-Ready)", generatedAt: "06 Dec 2026", note: "Authorized commercial export placeholder" }
  ],

  defaultSavedSuppliers: ["bharat-switchgear-control", "vanguard-valves-flow"],
  defaultSavedOfferings: ["33kv-vcb-panel", "motor-overhaul-rewinding-service"]
};
