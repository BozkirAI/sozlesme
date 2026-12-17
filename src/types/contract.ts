export type AppLocale = "tr" | "en";

export type TemplateId =
  | "freelance-yazilim"
  | "grafik-uiux"
  | "gizlilik-nda"
  | "teslim-tutanagi"
  | "bakim-destek"
  | "kvkk-aydinlatma";

export type ContractStatus = "taslak" | "incelemede" | "imzalandi";

export type DocumentFont = "serif" | "sans";

export type CurrencyCode = "TRY" | "USD" | "EUR";

export type VatMode = "haric" | "dahil" | "muaf";

export type ThemePreset = "bw-light" | "bw-dark" | "paper" | "midnight";

export interface PartyInfo {
  roleLabel: string;
  fullName: string;
  taxId: string;
  taxOffice: string;
  address: string;
  email: string;
  phone: string;
  iban: string;
  representative: string;
}

export interface MilestoneItem {
  id: string;
  title: string;
  percent: number;
  amount: number;
  dueCondition: string;
}

export interface ProtectionModules {
  ipTransfer: {
    enabled: boolean;
    timing: "full-payment" | "delivery";
  };
  revisionLimit: {
    enabled: boolean;
    freeRounds: number;
    extraRoundFee: number;
  };
  nonCompete: {
    enabled: boolean;
    months: number;
  };
  confidentiality: {
    enabled: boolean;
    years: number;
  };
  forceMajeure: {
    enabled: boolean;
  };
  latePenalty: {
    enabled: boolean;
    dailyPermille: number;
  };
  terminationNotice: {
    enabled: boolean;
    noticeDays: number;
  };
  jurisdiction: {
    enabled: boolean;
    city: string;
  };
}

export interface CustomClause {
  id: string;
  title: string;
  paragraphs: string[];
}

export interface SignatureData {
  mode: "draw" | "type" | "none";
  dataUrl: string | null;
  typedName: string;
  typedStyle: 0 | 1 | 2 | 3;
  stampDataUrl: string | null;
  confirmedAt: string | null;
  signerTitle: string;
}

export interface ContractDocument {
  id: string;
  locale?: AppLocale;
  referenceNo: string;
  templateId: TemplateId;
  title: string;
  subtitle: string;
  status: ContractStatus;
  font: DocumentFont;
  contractDate: string;
  startDate: string;
  deliveryDate: string;
  projectName: string;
  scopeSummary: string;
  deliverables: string[];
  currency: CurrencyCode;
  vatMode: VatMode;
  totalAmount: number;
  milestones: MilestoneItem[];
  provider: PartyInfo;
  client: PartyInfo;
  protections: ProtectionModules;
  customClauses: CustomClause[];
  providerSignature: SignatureData;
  clientSignature: SignatureData;
  notes: string;
}

export interface RenderedClause {
  key: string;
  number: number;
  title: string;
  paragraphs: string[];
  category: "core" | "protection" | "custom";
}

export interface SealRecord {
  hash: string;
  sealedAt: string;
  algorithm: "SHA-256";
  canonicalVersion: "bozkir-sozlesme-v1";
  clauseCount: number;
  referenceNo: string;
}

export interface SignedPackage {
  schema: "bozkir-sozlesme-paket-v1";
  exportedAt: string;
  document: ContractDocument;
  renderedClauses: RenderedClause[];
  seal: SealRecord;
}

export interface SavedProfile {
  id: string;
  label: string;
  party: PartyInfo;
  signatureDataUrl?: string | null;
  stampDataUrl?: string | null;
  savedAt: string;
}

export interface TemplateMeta {
  id: TemplateId;
  shortTitle: string;
  fullTitle: string;
  category: string;
  summary: string;
  badge: string;
  clauseEstimate: string;
  hasPaymentSchedule: boolean;
}
