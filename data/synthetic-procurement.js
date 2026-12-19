/* Synthetic Procurement Data (Phase 3.7 Static Prototype Only) */
/* Zero real tenders, pricing secrets, market benchmarks, or production APIs. */

window.SYNTHETIC_PROCUREMENT = {
  inquiryTypes: [
    { id: "SUPPLY", title: "Type 1 — Industrial Supply", live: true, desc: "Standard equipment, valves, switchgear, materials, SKUs, qty/UOM, and technical specs." },
    { id: "SERVICE_BASIC", title: "Type 2A — Basic Structured Services", live: true, desc: "Maintenance, testing, rewinding, inspection, SOW, deliverables, and simple pricing basis." },
    { id: "SERVICE_ADV", title: "Type 2B — Advanced Services", live: false, desc: "Future roadmap preview: detailed BOQ, manpower deployment, and complex HSE/SLA matrices." },
    { id: "LINKED", title: "Type 3 — Linked Supply + Service", live: false, desc: "Future roadmap preview: coupled equipment supply & commissioning packages." },
    { id: "EPS", title: "Type 4 — EPS (Engineering, Procurement & Supervision)", live: false, desc: "Future roadmap preview (DEC-CR-02 terminology pending domain validation)." },
    { id: "EPC", title: "Type 5 — EPC (Terminology Validation Pending)", live: false, desc: "Future roadmap preview: Commissioning vs. Construction scope pending DEC-CR-02 validation." }
  ],

  techQuotes: [
    { id: "QT-2026-201", vendorAlias: "Vendor A — Vanguard Valves (Synthetic)", rfqId: "RFQ-2026-012", version: "v1", rfqVersion: "v1", offeredSpec: "ASTM A351 Gr. CF8M cast body, PN40, Stellite-6 trim", certStatus: "ISO 9001:2015 Valid", deviation: "None", status: "QUALIFIED", techDoc: "CF8M_Valve_Datasheet_v1.pdf (Placeholder)" },
    { id: "QT-2026-202", vendorAlias: "Vendor B — Apex Flow Systems (Synthetic)", rfqId: "RFQ-2026-012", version: "v1", rfqVersion: "v1", offeredSpec: "ASTM A351 Gr. CF8M cast body, PN40, SS316 trim", certStatus: "ISO 9001:2015 Valid", deviation: "Minor: Trim material SS316 instead of Stellite-6", status: "CLARIFICATION_NEEDED", techDoc: "Apex_Valve_Drawing_v1.pdf (Placeholder)" },
    { id: "QT-2026-203", vendorAlias: "Vendor C — Delta Alloys (Synthetic)", rfqId: "RFQ-2026-012", version: "v1", rfqVersion: "v1", offeredSpec: "Partial offer: 2 of 4 Nos only", certStatus: "ISO 9001:2015 Valid", deviation: "Partial quantity offered (2 Nos)", status: "QUALIFIED", techDoc: "Delta_MTC_Sample.pdf (Placeholder)" }
  ],

  commercialMatrix: [
    { id: "QT-2026-201", vendorAlias: "Vendor A — Vanguard Valves", coverage: "COMPLETE (4 Nos)", equivalent: true, offeredQty: 4, unitRate: 100000, baseAmount: 400000, freight: 12000, taxable: 412000, gstIllustrative: 74160, cashOutlay: 486160, netEconomic: 412000, delivery: "6 Weeks", validUntil: "2027-01-15", techStatus: "QUALIFIED", anomaly: null },
    { id: "QT-2026-202", vendorAlias: "Vendor B — Apex Flow Systems", coverage: "COMPLETE (4 Nos)", equivalent: true, offeredQty: 4, unitRate: 97000, baseAmount: 388000, freight: 20000, taxable: 408000, gstIllustrative: 73440, cashOutlay: 481440, netEconomic: 408000, delivery: "8 Weeks", validUntil: "2027-01-10", techStatus: "CLARIFICATION_NEEDED", anomaly: "Illustrative note: ~8% below Buyer internal reference estimate (non-blocking review flag; never auto-rejected)." },
    { id: "QT-2026-203", vendorAlias: "Vendor C — Delta Alloys", coverage: "PARTIAL (2 Nos)", equivalent: false, offeredQty: 2, unitRate: 95000, baseAmount: 190000, freight: 10000, taxable: 200000, gstIllustrative: 36000, cashOutlay: 236000, netEconomic: 200000, delivery: "5 Weeks", validUntil: "2027-01-20", techStatus: "QUALIFIED", anomaly: null }
  ],

  deliverablesSample: [
    { id: "DEL-SITE-1", label: "Site 1 — Substation Relay Calibration (Pune)", criteria: "Relay test kit report + signed checklist", awardedTo: "" },
    { id: "DEL-SITE-2", label: "Site 2 — CRM Contact Resistance Testing (Nashik)", criteria: "CRM log <= 50 µΩ + sign-off", awardedTo: "" }
  ],

  qaThreads: [
    { id: "QA-01", rfqId: "RFQ-2026-014", type: "BROADCAST_ANONYMIZED", date: "12 Dec 2026", question: "Please confirm IP rating requirement for indoor 33kV panel enclosure.", answer: "IP4X minimum enclosure rating applies per technical specification addendum v2." },
    { id: "QA-02", rfqId: "RFQ-2026-014", type: "PRIVATE_1TO1", date: "13 Dec 2026", question: "Can factory acceptance test (FAT) be witnessed remotely?", answer: "Awaiting Buyer engineering response." }
  ]
};
