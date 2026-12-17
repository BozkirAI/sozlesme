import type {
  ContractDocument,
  RenderedClause,
  TemplateId,
  TemplateMeta,
} from "../types/contract";
import {
  formatCurrency,
  formatDate,
  formatVatMode,
  numberToCurrencyWords,
} from "./turkishNumber";

export const TEMPLATE_CATALOG_EN: readonly TemplateMeta[] = [
  {
    id: "freelance-yazilim",
    shortTitle: "Software Development",
    fullTitle: "Freelance Software, Web & Mobile Development Agreement",
    category: "Software & Engineering",
    summary:
      "Covers custom web, mobile, or API builds with source code IP transfer timing, milestone payment tables, revision caps, and acceptance criteria.",
    badge: "Most Popular",
    clauseEstimate: "9–13 Articles",
    hasPaymentSchedule: true,
  },
  {
    id: "grafik-uiux",
    shortTitle: "Graphic & UI/UX Design",
    fullTitle: "Graphic, Brand Identity & UI/UX Design Services Agreement",
    category: "Design & Creative",
    summary:
      "Structured for brand systems, Figma UI libraries, and print/digital assets with copyright assignment and revision round limits.",
    badge: "Designers",
    clauseEstimate: "9–13 Articles",
    hasPaymentSchedule: true,
  },
  {
    id: "gizlilik-nda",
    shortTitle: "Mutual NDA",
    fullTitle: "Mutual Non-Disclosure & Confidentiality Agreement (NDA)",
    category: "Commercial Protection",
    summary:
      "Protects trade secrets, source code, pricing, and technical architecture shared bilaterally prior to business or engineering partnerships.",
    badge: "Bilateral",
    clauseEstimate: "7–10 Articles",
    hasPaymentSchedule: false,
  },
  {
    id: "teslim-tutanagi",
    shortTitle: "Project Handover Record",
    fullTitle: "Project Delivery & Final Acceptance Certificate",
    category: "Official Record",
    summary:
      "Formally records full delivery, repository access transfer, and final client acceptance of a completed software or design engagement.",
    badge: "Sign-Off Record",
    clauseEstimate: "6–9 Articles",
    hasPaymentSchedule: true,
  },
  {
    id: "bakim-destek",
    shortTitle: "Maintenance & SLA",
    fullTitle: "Monthly Maintenance, Server & Technical Support Agreement",
    category: "Ongoing Retainer",
    summary:
      "Defines uptime monitoring, SLA incident response windows, security patching, backup verification, and monthly retainer billing.",
    badge: "SLA & Retainer",
    clauseEstimate: "8–12 Articles",
    hasPaymentSchedule: true,
  },
  {
    id: "kvkk-aydinlatma",
    shortTitle: "Data Privacy & Consent",
    fullTitle: "Personal Data Privacy Notice & Explicit Consent Declaration",
    category: "Compliance & Data",
    summary:
      "Outlines data controller identity, processing purposes, data categories, data subject rights (KVKK/GDPR aligned), and explicit consent sign-off.",
    badge: "Privacy Notice",
    clauseEstimate: "7–9 Articles",
    hasPaymentSchedule: false,
  },
];

function makeRefNo(templateId: TemplateId): string {
  const prefixMap: Record<TemplateId, string> = {
    "freelance-yazilim": "DEV",
    "grafik-uiux": "DSN",
    "gizlilik-nda": "NDA",
    "teslim-tutanagi": "HND",
    "bakim-destek": "SLA",
    "kvkk-aydinlatma": "PRV",
  };
  return `BZK-2026-${prefixMap[templateId]}-042`;
}

export function createEnglishDocumentFromTemplate(
  templateId: TemplateId
): ContractDocument {
  const baseDate = "2026-12-17";
  const startDate = "2026-12-21";
  const deliveryDate = "2027-02-20";

  const baseProvider = {
    roleLabel: "SERVICE PROVIDER (CONTRACTOR)",
    fullName: "Bozkır Software & Design Studio",
    taxId: "1234567890",
    taxOffice: "Konya Meram Tax Office",
    address: "Selçuklu, Konya, Türkiye",
    email: "hello@example-studio.com",
    phone: "+90 532 000 00 00",
    iban: "TR12 0006 1005 1978 6457 8413 26",
    representative: "Deniz Çınar Güven",
  };

  const baseClient = {
    roleLabel: "CLIENT (CUSTOMER)",
    fullName: "Anatolia Tech Inc.",
    taxId: "9876543210",
    taxOffice: "Çankaya Tax Office",
    address: "Çankaya, Ankara, Türkiye",
    email: "legal@example-client.com",
    phone: "+90 312 000 00 00",
    iban: "",
    representative: "Selin Kaya (Managing Director)",
  };

  const emptySig = (signerTitle: string) => ({
    mode: "none" as const,
    dataUrl: null,
    typedName: "",
    typedStyle: 0 as const,
    stampDataUrl: null,
    confirmedAt: null,
    signerTitle,
  });

  const baseProtections = {
    ipTransfer: { enabled: true, timing: "full-payment" as const },
    revisionLimit: { enabled: true, freeRounds: 2, extraRoundFee: 250 },
    nonCompete: { enabled: false, months: 12 },
    confidentiality: { enabled: true, years: 3 },
    forceMajeure: { enabled: true },
    latePenalty: { enabled: false, dailyPermille: 2 },
    terminationNotice: { enabled: true, noticeDays: 15 },
    jurisdiction: { enabled: true, city: "İstanbul" },
  };

  switch (templateId) {
    case "freelance-yazilim":
      return {
        id: `doc-${templateId}-en`,
        locale: "en",
        referenceNo: makeRefNo(templateId),
        templateId,
        title: "FREELANCE SOFTWARE, WEB & MOBILE DEVELOPMENT AGREEMENT",
        subtitle:
          "Custom Software Engineering, Deliverables & Intellectual Property Terms",
        status: "taslak",
        font: "serif",
        contractDate: baseDate,
        startDate,
        deliveryDate,
        projectName: "Customer Portal Web & Mobile PWA Application (v1.0)",
        scopeSummary:
          "The Service Provider agrees to design, engineer, test, and deploy a responsive web interface, administration dashboard, REST API integration, and production deployment setup in accordance with the Client's technical requirements.",
        deliverables: [
          "Technical architecture specification and responsive web/PWA user interface",
          "Authentication, role-based access control, and database schema",
          "Automated unit/integration test suite and production deployment guide",
          "Source repository handover and 30-day critical bug-fix warranty window",
        ],
        currency: "USD",
        vatMode: "haric",
        totalAmount: 4800,
        milestones: [
          {
            id: "ms-1",
            title: "Upfront Deposit & Kickoff",
            percent: 40,
            amount: 1920,
            dueCondition: "Within 3 business days after contract execution",
          },
          {
            id: "ms-2",
            title: "Beta Build & Staging Review",
            percent: 30,
            amount: 1440,
            dueCondition: "Upon staging environment delivery and interim sign-off",
          },
          {
            id: "ms-3",
            title: "Production Launch & Source Handover",
            percent: 30,
            amount: 1440,
            dueCondition: "Upon execution of the Final Acceptance Certificate",
          },
        ],
        provider: baseProvider,
        client: baseClient,
        protections: baseProtections,
        customClauses: [],
        providerSignature: emptySig("Authorized Signatory (Contractor)"),
        clientSignature: emptySig("Authorized Signatory (Client)"),
        notes: "",
      };

    case "grafik-uiux":
      return {
        id: `doc-${templateId}-en`,
        locale: "en",
        referenceNo: makeRefNo(templateId),
        templateId,
        title: "GRAPHIC, BRAND IDENTITY & UI/UX DESIGN SERVICES AGREEMENT",
        subtitle: "Brand System, Digital Product Interface & Design Handoff",
        status: "taslak",
        font: "serif",
        contractDate: baseDate,
        startDate,
        deliveryDate: "2027-01-30",
        projectName: "Brand Refresh & Figma UI/UX Design System",
        scopeSummary:
          "The Service Provider will create the primary logo suite, typography and color guidelines, token-driven Figma component library, and core product user flows ready for engineering handoff.",
        deliverables: [
          "Primary logo, monochrome variants, and 24-page Brand Usage Guide (PDF/SVG)",
          "Variable-based Figma UI component library (Light & Dark modes)",
          "18 responsive desktop/mobile product screens with clickable prototype",
          "Editable social media and presentation deck templates",
        ],
        currency: "USD",
        vatMode: "haric",
        totalAmount: 3000,
        milestones: [
          {
            id: "ms-1",
            title: "Discovery & Kickoff Deposit",
            percent: 50,
            amount: 1500,
            dueCondition: "Upon signing this agreement",
          },
          {
            id: "ms-2",
            title: "Final Source Files & Handoff",
            percent: 50,
            amount: 1500,
            dueCondition: "Prior to transfer of approved Figma and vector assets",
          },
        ],
        provider: baseProvider,
        client: baseClient,
        protections: {
          ...baseProtections,
          revisionLimit: { enabled: true, freeRounds: 3, extraRoundFee: 180 },
        },
        customClauses: [],
        providerSignature: emptySig("Lead Designer / Contractor"),
        clientSignature: emptySig("Authorized Client Signatory"),
        notes: "",
      };

    case "gizlilik-nda":
      return {
        id: `doc-${templateId}-en`,
        locale: "en",
        referenceNo: makeRefNo(templateId),
        templateId,
        title: "MUTUAL NON-DISCLOSURE & CONFIDENTIALITY AGREEMENT (NDA)",
        subtitle: "Bilateral Protection of Trade Secrets, Technical Data & Code",
        status: "taslak",
        font: "serif",
        contractDate: baseDate,
        startDate,
        deliveryDate: "2029-12-17",
        projectName: "Potential Software & Technology Partnership Discussions",
        scopeSummary:
          "The Parties establish mutual obligations to safeguard confidential business, technical, architectural, source code, customer, and pricing information disclosed orally, in writing, or digitally during partnership evaluation.",
        deliverables: [
          "All technical documents, diagrams, and source code shared in any format",
          "Customer lists, supplier records, pricing models, and financial projections",
          "API keys, staging credentials, and non-public product roadmaps",
        ],
        currency: "USD",
        vatMode: "muaf",
        totalAmount: 0,
        milestones: [],
        provider: {
          ...baseProvider,
          roleLabel: "PARTY A (DISCLOSING / RECEIVING)",
        },
        client: {
          ...baseClient,
          roleLabel: "PARTY B (DISCLOSING / RECEIVING)",
        },
        protections: {
          ipTransfer: { enabled: false, timing: "full-payment" },
          revisionLimit: { enabled: false, freeRounds: 2, extraRoundFee: 0 },
          nonCompete: { enabled: true, months: 12 },
          confidentiality: { enabled: true, years: 5 },
          forceMajeure: { enabled: true },
          latePenalty: { enabled: false, dailyPermille: 2 },
          terminationNotice: { enabled: true, noticeDays: 30 },
          jurisdiction: { enabled: true, city: "Ankara" },
        },
        customClauses: [],
        providerSignature: emptySig("Party A Authorized Signature"),
        clientSignature: emptySig("Party B Authorized Signature"),
        notes: "",
      };

    case "teslim-tutanagi":
      return {
        id: `doc-${templateId}-en`,
        locale: "en",
        referenceNo: makeRefNo(templateId),
        templateId,
        title: "PROJECT DELIVERY & FINAL ACCEPTANCE CERTIFICATE",
        subtitle:
          "Official Record of Completed Deliverables, Handover & Final Sign-Off",
        status: "taslak",
        font: "serif",
        contractDate: baseDate,
        startDate: "2026-10-01",
        deliveryDate: baseDate,
        projectName: "Corporate Web Platform v1.0 Final Handover",
        scopeSummary:
          "This certificate formally confirms that all software builds, design assets, documentation, and administrative credentials covered by the engagement have been reviewed, tested, and accepted in full working order by the Client.",
        deliverables: [
          "Live production deployment with verified HTTPS/SSL and custom domain",
          "Git repository admin ownership transfer and environment template (.env)",
          "Administrator handbook and technical deployment documentation",
          "Verification test checklist confirming zero open critical defects",
        ],
        currency: "USD",
        vatMode: "dahil",
        totalAmount: 4800,
        milestones: [
          {
            id: "ms-1",
            title: "Amounts Paid in Prior Stages",
            percent: 70,
            amount: 3360,
            dueCondition: "Paid and reconciled",
          },
          {
            id: "ms-2",
            title: "Final Balance Upon Acceptance",
            percent: 30,
            amount: 1440,
            dueCondition: "Within 5 business days of signing this certificate",
          },
        ],
        provider: { ...baseProvider, roleLabel: "DELIVERING PARTY (CONTRACTOR)" },
        client: { ...baseClient, roleLabel: "ACCEPTING PARTY (CLIENT)" },
        protections: {
          ipTransfer: { enabled: true, timing: "full-payment" },
          revisionLimit: { enabled: false, freeRounds: 2, extraRoundFee: 0 },
          nonCompete: { enabled: false, months: 12 },
          confidentiality: { enabled: true, years: 2 },
          forceMajeure: { enabled: false },
          latePenalty: { enabled: false, dailyPermille: 2 },
          terminationNotice: { enabled: false, noticeDays: 15 },
          jurisdiction: { enabled: true, city: "İstanbul" },
        },
        customClauses: [],
        providerSignature: emptySig("Delivering Authorized Signatory"),
        clientSignature: emptySig("Accepting Authorized Signatory"),
        notes: "",
      };

    case "bakim-destek":
      return {
        id: `doc-${templateId}-en`,
        locale: "en",
        referenceNo: makeRefNo(templateId),
        templateId,
        title: "MONTHLY MAINTENANCE, SERVER & TECHNICAL SUPPORT AGREEMENT",
        subtitle:
          "Continuous Uptime Monitoring, Security Patching & SLA Response Terms",
        status: "taslak",
        font: "serif",
        contractDate: baseDate,
        startDate,
        deliveryDate: "2027-12-20",
        projectName: "Production Servers, Web App & Database Monthly SLA Retainer",
        scopeSummary:
          "The Service Provider provides routine monthly security updates, automated daily backup verification, 24/7 uptime monitoring, and an allocated monthly support quota to keep the Client's production systems reliable.",
        deliverables: [
          "24/7 automated uptime monitoring with 4-hour initial response for critical outages (SLA)",
          "Monthly dependency, OS, and security patch maintenance",
          "Weekly backup restoration checks and monthly system health report",
          "Up to 8 hours per month of minor enhancements and technical advisory",
        ],
        currency: "USD",
        vatMode: "haric",
        totalAmount: 750,
        milestones: [
          {
            id: "ms-1",
            title: "Fixed Monthly Maintenance & SLA Retainer",
            percent: 100,
            amount: 750,
            dueCondition: "Paid in advance within the first 5 business days of each month",
          },
        ],
        provider: baseProvider,
        client: baseClient,
        protections: {
          ...baseProtections,
          ipTransfer: { enabled: false, timing: "full-payment" },
          revisionLimit: { enabled: false, freeRounds: 2, extraRoundFee: 0 },
          terminationNotice: { enabled: true, noticeDays: 30 },
        },
        customClauses: [],
        providerSignature: emptySig("Technical Support Provider"),
        clientSignature: emptySig("Client Authorized Representative"),
        notes: "",
      };

    case "kvkk-aydinlatma":
      return {
        id: `doc-${templateId}-en`,
        locale: "en",
        referenceNo: makeRefNo(templateId),
        templateId,
        title: "PERSONAL DATA PRIVACY NOTICE & EXPLICIT CONSENT DECLARATION",
        subtitle:
          "Data Protection Information Notice (KVKK Law No. 6698 / GDPR Aligned)",
        status: "taslak",
        font: "serif",
        contractDate: baseDate,
        startDate: baseDate,
        deliveryDate: baseDate,
        projectName: "Digital Service Delivery, Client Communication & Contracting",
        scopeSummary:
          "Acting as the Data Controller under Law No. 6698 on the Protection of Personal Data (KVKK) and applicable privacy regulations, this notice explains which categories of personal data are processed, for what purposes, transfer safeguards, and the Data Subject's statutory rights.",
        deliverables: [
          "Identity Data: Full name, signature, and authorized representative title",
          "Contact Data: Email address, telephone number, and notice address",
          "Financial & Contract Data: Tax/national ID number, billing records, and IBAN",
          "Transaction Security Data: Sealing timestamp and SHA-256 integrity digest",
        ],
        currency: "USD",
        vatMode: "muaf",
        totalAmount: 0,
        milestones: [],
        provider: {
          ...baseProvider,
          roleLabel: "DATA CONTROLLER",
        },
        client: {
          ...baseClient,
          roleLabel: "DATA SUBJECT",
          fullName: "Ayşe Yılmaz",
          taxId: "10000000146",
          taxOffice: "",
          representative: "Ayşe Yılmaz",
        },
        protections: {
          ipTransfer: { enabled: false, timing: "full-payment" },
          revisionLimit: { enabled: false, freeRounds: 2, extraRoundFee: 0 },
          nonCompete: { enabled: false, months: 12 },
          confidentiality: { enabled: true, years: 5 },
          forceMajeure: { enabled: false },
          latePenalty: { enabled: false, dailyPermille: 2 },
          terminationNotice: { enabled: false, noticeDays: 15 },
          jurisdiction: { enabled: true, city: "Ankara" },
        },
        customClauses: [],
        providerSignature: emptySig("Data Controller Representative"),
        clientSignature: emptySig("Data Subject (Read, Understood & Approved)"),
        notes: "",
      };
  }
}

export function buildEnglishRenderedClauses(
  doc: ContractDocument,
  hasPaymentSchedule: boolean
): RenderedClause[] {
  const clauses: Omit<RenderedClause, "number">[] = [];
  const pName = doc.provider.fullName.trim() || "[Service Provider Name]";
  const cName = doc.client.fullName.trim() || "[Client Name]";
  const pRole = doc.provider.roleLabel || "SERVICE PROVIDER";
  const cRole = doc.client.roleLabel || "CLIENT";

  // 1. Parties
  clauses.push({
    key: "parties",
    title: "PARTIES AND NOTICE ADDRESSES",
    category: "core",
    paragraphs: [
      `This "${doc.title}" is entered into on ${formatDate(doc.contractDate, "en")} by and between ${pName}, located at ${doc.provider.address || "[Address]"} (Tax/ID No.: ${doc.provider.taxId || "—"}, Registry: ${doc.provider.taxOffice || "—"}; hereinafter referred to as "${pRole}"), and ${cName}, located at ${doc.client.address || "[Address]"} (Tax/ID No.: ${doc.client.taxId || "—"}, Registry: ${doc.client.taxOffice || "—"}; hereinafter referred to as "${cRole}").`,
      `The Parties confirm that the physical addresses and email accounts listed above (${doc.provider.email || "—"} and ${doc.client.email || "—"}) constitute valid legal notice addresses. Unless a change of address is notified in writing within 7 (seven) days, notices sent to these addresses shall be deemed duly delivered.`,
    ],
  });

  // 2. Scope
  const deliverablesList = doc.deliverables
    .filter((d) => d.trim().length > 0)
    .map((d, i) => `${String.fromCharCode(97 + (i % 26))}) ${d.trim()}`)
    .join(" ");

  if (doc.templateId === "kvkk-aydinlatma") {
    clauses.push({
      key: "scope",
      title: "CATEGORIES OF PERSONAL DATA AND PROCESSING PURPOSES",
      category: "core",
      paragraphs: [
        doc.scopeSummary.trim() ||
          "Personal data is processed lawfully, fairly, and transparently by the Data Controller.",
        `Covered engagement / process: "${doc.projectName || "General Service Process"}". Processed data categories: ${deliverablesList || "Identity and contact information."}`,
        "Personal data is processed strictly for contract execution, statutory invoicing and compliance obligations, client communication, and cryptographic document security.",
      ],
    });
    clauses.push({
      key: "kvkk-rights",
      title: "DATA SUBJECT RIGHTS AND EXPLICIT CONSENT",
      category: "core",
      paragraphs: [
        `The Data Subject may contact the Data Controller (${doc.provider.email || "the listed email"}) at any time to inquire whether personal data is processed, request access, rectification, or erasure, and exercise all remedies granted under applicable data protection statutes.`,
        "Explicit Consent Declaration: I confirm that I have read and understood this Privacy Notice and freely grant explicit consent to the processing of my personal data within the scope described above.",
      ],
    });
  } else if (doc.templateId === "gizlilik-nda") {
    clauses.push({
      key: "scope",
      title: "PURPOSE AND DEFINITION OF CONFIDENTIAL INFORMATION",
      category: "core",
      paragraphs: [
        doc.scopeSummary.trim(),
        `Evaluation context: "${doc.projectName || "Partnership Discussions"}". Confidential Information specifically includes: ${deliverablesList || "All technical, commercial, and operational records shared between the Parties."}`,
        "Confidentiality obligations do not apply to information that is already public, becomes publicly available without breach, or must be disclosed pursuant to a binding court or regulatory order.",
      ],
    });
  } else if (doc.templateId === "teslim-tutanagi") {
    clauses.push({
      key: "scope",
      title: "DELIVERED ITEMS AND FINAL ACCEPTANCE DECLARATION",
      category: "core",
      paragraphs: [
        doc.scopeSummary.trim(),
        `Delivered project: "${doc.projectName || "Project Handover"}". Start date is recorded as ${formatDate(doc.startDate, "en")}, and delivery/acceptance date as ${formatDate(doc.deliveryDate, "en")}.`,
        `Verified deliverables handed over: ${deliverablesList || "All project deliverables specified in the underlying agreement."}`,
        `${cRole} confirms having inspected and tested the deliverables listed above, received them in complete working order, and hereby grants Final Acceptance for the project.`,
      ],
    });
  } else {
    clauses.push({
      key: "scope",
      title: "SUBJECT, DELIVERABLES, AND PROJECT SCHEDULE",
      category: "core",
      paragraphs: [
        `The subject of this agreement is the delivery of professional services for "${doc.projectName || "[Project Name]"}": ${doc.scopeSummary.trim() || "as defined in the agreed project scope."}`,
        `Planned schedule: Work commences on ${formatDate(doc.startDate, "en")} with target final delivery on ${formatDate(doc.deliveryDate, "en")}.`,
        `Core deliverables include: ${deliverablesList || "All items approved in writing by the Parties."}`,
      ],
    });
  }

  // 3. Payment & Fee Schedule
  if (hasPaymentSchedule || doc.totalAmount > 0) {
    const formattedTotal = formatCurrency(doc.totalAmount, doc.currency, "en");
    const wordsTotal = numberToCurrencyWords(doc.totalAmount, doc.currency, "en");
    const vatLabel = formatVatMode(doc.vatMode, "en");
    const ibanLine = doc.provider.iban
      ? `All payments shall be remitted via bank transfer to ${pRole}'s account (${doc.provider.iban}) against a valid tax invoice.`
      : `All payments shall be remitted to the bank account designated in writing by ${pRole} against a valid tax invoice.`;

    const paymentParagraphs = [
      `The total fee under this agreement is ${formattedTotal} (${wordsTotal}), stated as ${vatLabel}.`,
      ibanLine,
    ];

    if (doc.milestones.length > 0) {
      const msTotal =
        Math.round(
          doc.milestones.reduce(
            (sum, item) => sum + (Number.isFinite(item.amount) ? item.amount : 0),
            0
          ) * 100
        ) / 100;
      const msSummary = doc.milestones
        .map(
          (m, idx) =>
            `Stage ${idx + 1} (${m.title}): ${m.percent}% — ${formatCurrency(m.amount, doc.currency, "en")} (${m.dueCondition})`
        )
        .join("; ");
      paymentParagraphs.push(
        `The payment schedule totals ${formatCurrency(msTotal, doc.currency, "en")} across the following milestones: ${msSummary}.`
      );
    }

    clauses.push({
      key: "payment",
      title:
        doc.templateId === "bakim-destek"
          ? "MONTHLY RETAINER FEE AND INVOICING"
          : "FEES, TAXATION, AND PAYMENT SCHEDULE",
      category: "core",
      paragraphs: paymentParagraphs,
    });
  }

  // 4. Dynamic Protection Modules
  if (doc.protections.revisionLimit.enabled) {
    const extraFee = formatCurrency(
      doc.protections.revisionLimit.extraRoundFee,
      doc.currency,
      "en"
    );
    clauses.push({
      key: "prot-revision",
      title: "REVISION ALLOWANCE AND OUT-OF-SCOPE REQUESTS",
      category: "protection",
      paragraphs: [
        `Deliverables include up to ${doc.protections.revisionLimit.freeRounds} complimentary revision rounds. Each revision round shall be consolidated by ${cRole} into a single written feedback list.`,
        `Changes exceeding the included revision cap or new features outside the agreed baseline scope constitute additional work, billed at ${extraFee} (${formatVatMode(doc.vatMode, "en")}) per additional round with a commensurate schedule adjustment.`,
      ],
    });
  }

  if (doc.protections.ipTransfer.enabled) {
    const timingText =
      doc.protections.ipTransfer.timing === "full-payment"
        ? "upon full and unconditional receipt of all fees due under this agreement"
        : `upon physical delivery of the relevant work product to ${cRole}`;
    clauses.push({
      key: "prot-ip",
      title: "INTELLECTUAL PROPERTY RIGHTS AND SOURCE CODE ASSIGNMENT",
      category: "protection",
      paragraphs: [
        `All economic intellectual property rights in the custom source code, design assets, and documentation created specifically for this project shall transfer to ${cRole} ${timingText}.`,
        `Pre-existing general-purpose utilities, open-source packages, and reusable developer libraries remain governed by their respective licenses, with a perpetual license granted to ${cRole} for use within this project.`,
      ],
    });
  }

  if (doc.protections.confidentiality.enabled) {
    clauses.push({
      key: "prot-confidentiality",
      title: "CONFIDENTIALITY AND TRADE SECRETS",
      category: "protection",
      paragraphs: [
        "Each Party shall keep strictly confidential all source code, credentials, user data, and commercial trade secrets obtained during performance of this agreement and shall not disclose them to third parties without prior written consent.",
        `This confidentiality obligation survives expiration or termination of this agreement for a period of ${doc.protections.confidentiality.years} years.`,
      ],
    });
  }

  if (doc.protections.nonCompete.enabled) {
    clauses.push({
      key: "prot-noncompete",
      title: "NON-COMPETE AND NON-SOLICITATION",
      category: "protection",
      paragraphs: [
        `During the term of this agreement and for ${doc.protections.nonCompete.months} months following its conclusion, neither Party shall directly solicit or hire core project personnel or exclusive clients introduced exclusively through this engagement without prior written consent.`,
      ],
    });
  }

  if (doc.protections.latePenalty.enabled) {
    clauses.push({
      key: "prot-late-penalty",
      title: "LATE DELIVERY AND PAYMENT DEFAULT",
      category: "protection",
      paragraphs: [
        `Excluding Force Majeure events or delays caused by the other Party's approvals or assets, any unexcused delay in delivery or overdue payment may incur a daily penalty of ${doc.protections.latePenalty.dailyPermille} per mille (‰${doc.protections.latePenalty.dailyPermille}) of the affected milestone, capped at 10% of the total contract value.`,
      ],
    });
  }

  if (doc.protections.forceMajeure.enabled) {
    clauses.push({
      key: "prot-force-majeure",
      title: "FORCE MAJEURE",
      category: "protection",
      paragraphs: [
        "Neither Party shall be liable for delays caused by events beyond reasonable control, including natural disasters, war, widespread power or network outages, or mandatory governmental orders, provided written notice is given within 5 (five) business days.",
        "Affected obligations remain suspended during the Force Majeure event. If the disruption exceeds 30 (thirty) days, either Party may terminate without penalty upon settling fees for completed work to date.",
      ],
    });
  }

  if (doc.protections.terminationNotice.enabled) {
    clauses.push({
      key: "prot-termination",
      title: "TERMINATION AND NOTICE PERIOD",
      category: "protection",
      paragraphs: [
        `Either Party may terminate this agreement for cause or by mutual consent upon providing at least ${doc.protections.terminationNotice.noticeDays} days' prior written notice to the other Party.`,
        `Upon termination, ${pRole} shall be compensated for all completed and approved milestones plus documented third-party expenses incurred to date; any unearned upfront balance shall be refunded within 7 business days.`,
      ],
    });
  }

  // 5. Custom Clauses
  for (const custom of doc.customClauses) {
    const cleanTitle = custom.title.trim();
    const cleanParas = custom.paragraphs.map((p) => p.trim()).filter(Boolean);
    if (!cleanTitle && cleanParas.length === 0) continue;
    clauses.push({
      key: `custom-${custom.id}`,
      title: (cleanTitle || "CUSTOM PROVISION").toUpperCase(),
      category: "custom",
      paragraphs:
        cleanParas.length > 0
          ? cleanParas
          : ["The Parties have mutually agreed upon this custom provision."],
    });
  }

  // 6. Governing Law & Execution
  const enforcementParagraphs: string[] = [];
  if (doc.protections.jurisdiction.enabled) {
    const city = doc.protections.jurisdiction.city || "İstanbul";
    enforcementParagraphs.push(
      `This agreement shall be governed by and construed under applicable law, and the Courts and Enforcement Offices of ${city} shall have competent jurisdiction over any disputes arising hereunder.`
    );
  }
  enforcementParagraphs.push(
    `This document consists of ${clauses.length + 1} articles in total and was reviewed and executed on ${formatDate(doc.contractDate, "en")} in duplicate and/or sealed digitally with a deterministic SHA-256 integrity digest.`
  );

  clauses.push({
    key: "jurisdiction-final",
    title: doc.protections.jurisdiction.enabled
      ? "DISPUTE RESOLUTION, JURISDICTION, AND EXECUTION"
      : "EXECUTION AND ENTRY INTO FORCE",
    category: "core",
    paragraphs: enforcementParagraphs,
  });

  return clauses.map((c, idx) => ({
    ...c,
    number: idx + 1,
  }));
}
