/* Synthetic Demonstration Dataset — Reference Date: 2026-12-13 (13 Dec 2026) */
/* Strictly marked "Sample Demo — Not Live Verification". No confidential RFQs or bid prices. */

window.SYNTHETIC_DATA = {
  referenceDate: "13 Dec 2026",
  categories: [
    {
      slug: "electrical-equipment",
      name: "Electrical Equipment",
      icon: "zap",
      status: "Provisional Category — Pending Domain Validation",
      description: "High/medium voltage switchgear, distribution panels, power transformers, metering units, and industrial cables.",
      subcategories: ["Medium Voltage Switchgear", "Instrument Transformers", "Motor Control Panels", "Control & Power Cables"],
      seededTemplateFields: [
        { name: "Rated Voltage (kV / V)", required: true, example: "33 kV / 415 V" },
        { name: "Rated Current (A)", required: true, example: "1250 A" },
        { name: "Short-Circuit Rating (kA)", required: true, example: "25 kA / 3s" },
        { name: "IP Protection Class", required: false, example: "IP4X / IP55" },
        { name: "Applicable Standard", required: true, example: "IS/IEC 62271-100" }
      ]
    },
    {
      slug: "mechanical-components",
      name: "Mechanical Components",
      icon: "cog",
      status: "Provisional Category — Pending Domain Validation",
      description: "Industrial valves, precision fasteners, CNC machined shafts, couplings, and heavy mechanical assemblies.",
      subcategories: ["Control & Gate Valves", "Industrial Fasteners", "Bearings & Couplings", "Flanges & Piping Parts"],
      seededTemplateFields: [
        { name: "Material Grade (Cast vs. Wrought)", required: true, example: "ASTM A351 Gr. CF8M (Cast) / ASTM A276 Type 316 (Wrought)" },
        { name: "Pressure Rating (PN / Class)", required: true, example: "PN40 / Class 300" },
        { name: "Nominal Size (DN / mm)", required: true, example: "DN100" },
        { name: "Applicable Standard", required: true, example: "ASME B16.34 / IBR" }
      ]
    },
    {
      slug: "industrial-mro",
      name: "Industrial MRO & Technical Services",
      icon: "wrench",
      status: "Provisional Category — Pending Domain Validation",
      description: "Centrifugal pumps, mechanical seals, motor rewinding, valve calibration, and switchgear testing support.",
      subcategories: ["Centrifugal Pumps", "Mechanical Seals", "Motor Overhaul & Rewinding (Service)", "Valve Calibration & IBR Testing (Service)"],
      seededTemplateFields: [
        { name: "Rated Power (HP / kW) or Service Scope", required: true, example: "50 HP / Overhaul SOW" },
        { name: "Service Coverage Area / Delivery Mode", required: true, example: "On-site (MH, GJ)" },
        { name: "Turnaround / Typical Duration", required: true, example: "7–14 Days" },
        { name: "Required Certification", required: false, example: "ISO 9001 / NABL / ERDA" }
      ]
    },
    {
      slug: "general-industrial",
      name: "General Industrial",
      icon: "layers",
      status: "Universal Fallback Schema",
      description: "Fallback technical template for general factory consumables, custom fabrication, or multi-sector services.",
      subcategories: ["Custom Fabrication", "Plant Safety & PPE", "General Engineering Services"],
      seededTemplateFields: [
        { name: "Primary Material / Scope Summary", required: true, example: "IS 2062 Grade B" },
        { name: "Standard / Acceptance Criteria", required: false, example: "Visual & Dimensional Test" },
        { name: "UOM or Service Pricing Basis", required: true, example: "Nos / Fixed Fee" }
      ]
    }
  ],

  suppliers: [
    {
      slug: "bharat-switchgear-control",
      initials: "BS",
      name: "Bharat Switchgear & Control Pvt. Ltd.",
      city: "Pune",
      state: "Maharashtra",
      classification: "OEM / Manufacturer",
      categories: ["electrical-equipment", "industrial-mro"],
      gstStatus: "GST Registered (Checked on Intake — Demo)",
      basicIdentityVerified: true,
      hasValidCert: true,
      certSummary: "ISO 9001:2015 (Valid till 31 Dec 2027)",
      freshnessDays: 14,
      profileConfirmedAt: "29 Nov 2026",
      contactConfirmedAt: "29 Nov 2026",
      catalogConfirmedAt: "01 Dec 2026",
      overview: "Manufacturer of indoor 11kV/33kV vacuum switchgear panels, CT/PT metering cubicles, and authorized testing/commissioning support services.",
      verifiedCapabilities: [
        "33kV Indoor VCB Panel Assembly (Reviewed Evidence)",
        "CPRI Type-Tested Switchgear Enclosure Fabrication"
      ],
      declaredCapabilities: [
        "Retrofitting Legacy SCADA Protection Relays (Supplier Declared — Unverified)"
      ],
      dimensions: [
        { label: "Basic Business Identity", status: "Verified (Demo Record)", type: "verified" },
        { label: "Tax / GST Registration", status: "GST Registered", type: "verified" },
        { label: "Supplier Classification", status: "OEM / Manufacturer (Verified)", type: "verified" },
        { label: "ISO 9001:2015 Certificate", status: "Valid till 31 Dec 2027", type: "verified" },
        { label: "Dealership / OEM Auth", status: "OEM Direct Manufacturer", type: "verified" },
        { label: "Additional Services", status: "Relay Testing Declared Only", type: "declared" }
      ]
    },
    {
      slug: "vanguard-valves-flow",
      initials: "VV",
      name: "Vanguard Valves & Flow Systems LLP",
      city: "Vadodara",
      state: "Gujarat",
      classification: "Manufacturer",
      categories: ["mechanical-components", "industrial-mro"],
      gstStatus: "GST Registered (Demo)",
      basicIdentityVerified: true,
      hasValidCert: true,
      certSummary: "IBR Form III-C Authorized (Valid till 15 Aug 2027)",
      freshnessDays: 9,
      profileConfirmedAt: "04 Dec 2026",
      contactConfirmedAt: "04 Dec 2026",
      catalogConfirmedAt: "04 Dec 2026",
      overview: "Process valve and MRO pump assembly producer supplying chemical, power, and process industries with NABL-traceable hydro-test and calibration services.",
      verifiedCapabilities: [
        "ASTM A351 CF8M (Cast) & ASTM A182 F316 (Forged) Globe/Gate Valve Manufacturing (Demo)",
        "IBR Steam Line Valve Testing Bench (Demo)"
      ],
      declaredCapabilities: [
        "Turnkey Plant Shutdown Valve Servicing (Supplier Declared — Unverified)"
      ],
      dimensions: [
        { label: "Basic Business Identity", status: "Verified (Demo Record)", type: "verified" },
        { label: "Tax / GST Registration", status: "GST Registered", type: "verified" },
        { label: "Supplier Classification", status: "Manufacturer (Verified)", type: "verified" },
        { label: "IBR Authorization", status: "Valid till 15 Aug 2027", type: "verified" },
        { label: "Calibration Certs", status: "Declared (Pending Review)", type: "pending" }
      ]
    },
    {
      slug: "kaveri-industrial-services",
      initials: "KI",
      name: "Kaveri Electromechanical Services",
      city: "Chennai",
      state: "Tamil Nadu",
      classification: "Contractor / Service Provider",
      categories: ["industrial-mro", "general-industrial"],
      gstStatus: "Composition / Micro Enterprise (Demo)",
      basicIdentityVerified: true,
      hasValidCert: false,
      certSummary: "No Third-Party Cert Uploaded (Declared ISO Compliance)",
      freshnessDays: 22,
      profileConfirmedAt: "21 Nov 2026",
      contactConfirmedAt: "21 Nov 2026",
      catalogConfirmedAt: "21 Nov 2026",
      overview: "Field electromechanical maintenance specialist providing HT/LT industrial motor rewinding, dynamic balancing, and preventive AMC shutdown execution.",
      verifiedCapabilities: [
        "Basic Identity & Workshop Address Confirmed (Demo)"
      ],
      declaredCapabilities: [
        "Up to 500 kW Stator Rewinding & Vacuum Impregnation (Supplier Declared)",
        "On-Site Vibration & Thermal Audit (Supplier Declared)"
      ],
      dimensions: [
        { label: "Basic Business Identity", status: "Verified (Demo Record)", type: "verified" },
        { label: "Tax Registration", status: "Registered Composition Tax", type: "verified" },
        { label: "Supplier Classification", status: "Service Provider (Declared)", type: "declared" },
        { label: "ISO / Safety Certs", status: "Declared Only (Not Reviewed)", type: "declared" }
      ]
    }
  ],

  offerings: [
    {
      slug: "33kv-vcb-panel",
      offeringType: "SUPPLY",
      title: "33kV Indoor Vacuum Circuit Breaker Panel",
      code: "BSG-33KV-VCB",
      supplierSlug: "bharat-switchgear-control",
      supplierName: "Bharat Switchgear & Control Pvt. Ltd.",
      category: "electrical-equipment",
      uom: "Nos",
      availability: "In Stock",
      leadTime: "14–21 Days Dispatch",
      indicativePrice: "INR 4,85,000",
      indicativeNote: "Non-binding catalog indicator (Excl. Tax)",
      confirmedAt: "01 Dec 2026",
      freshnessDays: 12,
      specs: [
        { label: "Rated Voltage", value: "33 kV (36 kV max)" },
        { label: "Rated Normal Current", value: "1250 A" },
        { label: "Breaking Capacity", value: "25 kA / 3 sec" },
        { label: "Enclosure Protection", value: "IP4X Metal-Clad" },
        { label: "Applicable Standard", value: "IS/IEC 62271-100 & 200" }
      ]
    },
    {
      slug: "ct-pt-metering-unit",
      offeringType: "SUPPLY",
      title: "33kV Outdoor CT/PT Combined Metering Cubicle",
      code: "BSG-CTPT-33",
      supplierSlug: "bharat-switchgear-control",
      supplierName: "Bharat Switchgear & Control Pvt. Ltd.",
      category: "electrical-equipment",
      uom: "Nos",
      availability: "Made-to-Order",
      leadTime: "21 Days",
      indicativePrice: "INR 62,500",
      indicativeNote: "Non-binding catalog indicator (Excl. Tax)",
      confirmedAt: "01 Dec 2026",
      freshnessDays: 12,
      specs: [
        { label: "Accuracy Class", value: "0.2S Metering Core" },
        { label: "Insulation Medium", value: "Epoxy Cast Resin" },
        { label: "Standard", value: "IS 2705 / IS 3156" }
      ]
    },
    {
      slug: "cf8m-globe-valve-dn100",
      offeringType: "SUPPLY",
      title: "CF8M Cast-Body Flanged Globe Control Valve (Type 316 Trim) — DN100 PN40",
      code: "VVF-GLB-DN100",
      supplierSlug: "vanguard-valves-flow",
      supplierName: "Vanguard Valves & Flow Systems LLP",
      category: "mechanical-components",
      uom: "Nos",
      availability: "In Stock",
      leadTime: "7–10 Days",
      indicativePrice: "INR 38,200",
      indicativeNote: "Non-binding catalog indicator (Excl. Tax)",
      confirmedAt: "04 Dec 2026",
      freshnessDays: 9,
      specs: [
        { label: "Body Casting Material", value: "ASTM A351 Gr. CF8M (Cast Austenitic SS)" },
        { label: "Trim / Stem Material", value: "ASTM A276 Type 316 (Wrought SS)" },
        { label: "Nominal Size / Class", value: "DN100 / PN40" },
        { label: "Certification Basis", value: "IBR Form III-C Ready (Sample Spec)" },
        { label: "Design Standard", value: "ASME B16.34" }
      ]
    },
    {
      slug: "centrifugal-pump-50hp",
      offeringType: "SUPPLY",
      title: "Industrial MRO Centrifugal Process Pump (50 HP)",
      code: "VVF-PMP-50HP",
      supplierSlug: "vanguard-valves-flow",
      supplierName: "Vanguard Valves & Flow Systems LLP",
      category: "industrial-mro",
      uom: "Unit",
      availability: "Made-to-Order",
      leadTime: "14 Days",
      indicativePrice: null,
      indicativeNote: "Indicative price not published — Quote via RFQ",
      confirmedAt: "04 Dec 2026",
      freshnessDays: 9,
      specs: [
        { label: "Driver Rating", value: "50 HP (37 kW)" },
        { label: "Duty Head / Seal", value: "45 m Head | Mechanical Seal" },
        { label: "Casing Metallurgy", value: "ASTM A351 Gr. CF8M (Investment Cast SS)" },
        { label: "Standard", value: "ANSI B73.1" }
      ]
    },
    {
      slug: "motor-overhaul-rewinding-service",
      offeringType: "SERVICE_BASIC",
      title: "HT/LT Industrial Motor Overhaul & Rewinding Service (Up to 500 kW)",
      code: "SRV-MTR-REWIND",
      supplierSlug: "kaveri-industrial-services",
      supplierName: "Kaveri Electromechanical Services",
      category: "industrial-mro",
      scopeSummary: "Stator stripping, Class-H copper winding replacement, VPI varnish baking, bearing renewal, & no-load run test report.",
      coverageArea: "Tamil Nadu, Karnataka, Maharashtra (Pickup or On-site)",
      typicalDuration: "7–14 Days per Unit",
      pricingBasis: "Per HP / Fixed Tiered Rate Card (Quote Required)",
      qualifications: "Supplier Declared Experience; Basic Identity Verified",
      confirmedAt: "21 Nov 2026",
      freshnessDays: 22,
      specs: [
        { label: "Service Category", value: "Rotating Equipment Maintenance (Type 2A)" },
        { label: "Geographic Coverage", value: "South & West India Industrial Belts" },
        { label: "Typical Turnaround", value: "7–14 Days" },
        { label: "Pricing Basis", value: "Quantity/Rating Rate or Fixed SOW Quote" }
      ]
    },
    {
      slug: "switchgear-relay-testing-service",
      offeringType: "SERVICE_BASIC",
      title: "33kV Protection Relay Calibration & Secondary Injection Testing Service",
      code: "SRV-PANEL-TEST",
      supplierSlug: "bharat-switchgear-control",
      supplierName: "Bharat Switchgear & Control Pvt. Ltd.",
      category: "electrical-equipment",
      scopeSummary: "On-site secondary injection check, breaker contact resistance (CRM), timing signature & protection trip verification report.",
      coverageArea: "Maharashtra & Gujarat Plant Sites",
      typicalDuration: "2–5 Days Site Visit",
      pricingBasis: "Time-Based (Per Engineer-Day) or Fixed Site Visit Fee",
      qualifications: "ISO 9001:2015 Demo Record (Valid till Dec 2027); Field Team",
      confirmedAt: "01 Dec 2026",
      freshnessDays: 12,
      specs: [
        { label: "Service Category", value: "Electrical Testing & Preventive Inspection (Type 2A)" },
        { label: "Geographic Coverage", value: "Maharashtra & Gujarat" },
        { label: "Typical Duration", value: "2–5 Days per Substation" },
        { label: "Pricing Basis", value: "Fixed Fee / Per Day Rate" }
      ]
    }
  ]
};
