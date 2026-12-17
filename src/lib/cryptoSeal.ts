import type {
  AppLocale,
  ContractDocument,
  RenderedClause,
  SealRecord,
  SignedPackage,
} from "../types/contract";
import { buildRenderedClauses } from "./templates";

/**
 * Deterministic recursive canonical JSON serializer.
 * Sorts object keys lexicographically so identical data always produces
 * the exact same UTF-8 byte stream for SHA-256 hashing.
 */
export function canonicalStringify(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalStringify(item)).join(",")}]`;
  }
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).sort();
  const entries = keys
    .filter((k) => obj[k] !== undefined)
    .map((k) => `${JSON.stringify(k)}:${canonicalStringify(obj[k])}`);
  return `{${entries.join(",")}}`;
}

export async function computeSha256Hex(input: string): Promise<string> {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new Error(
      "Tarayıcıda Web Crypto API (crypto.subtle) kullanılamıyor. Güvenli bağlam (HTTPS veya localhost) gereklidir."
    );
  }
  const bytes = new TextEncoder().encode(input);
  const digest = await subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function buildSealPayload(
  doc: ContractDocument,
  renderedClauses: RenderedClause[]
): Record<string, unknown> {
  return {
    canonicalVersion: "bozkir-sozlesme-v1",
    ...(doc.locale ? { locale: doc.locale } : {}),
    referenceNo: doc.referenceNo,
    templateId: doc.templateId,
    title: doc.title,
    subtitle: doc.subtitle,
    contractDate: doc.contractDate,
    startDate: doc.startDate,
    deliveryDate: doc.deliveryDate,
    projectName: doc.projectName,
    scopeSummary: doc.scopeSummary,
    deliverables: doc.deliverables,
    currency: doc.currency,
    vatMode: doc.vatMode,
    totalAmount: doc.totalAmount,
    milestones: doc.milestones,
    provider: doc.provider,
    client: doc.client,
    protections: doc.protections,
    customClauses: doc.customClauses,
    providerSignature: doc.providerSignature,
    clientSignature: doc.clientSignature,
    notes: doc.notes,
    renderedClauses: renderedClauses.map((c) => ({
      key: c.key,
      number: c.number,
      title: c.title,
      paragraphs: c.paragraphs,
    })),
  };
}

export async function computeContractHash(
  doc: ContractDocument,
  clauses?: RenderedClause[]
): Promise<string> {
  const rendered = clauses ?? buildRenderedClauses(doc);
  const payload = buildSealPayload(doc, rendered);
  return computeSha256Hex(canonicalStringify(payload));
}

export async function sealContractPackage(
  doc: ContractDocument,
  sealedAt = new Date().toISOString()
): Promise<SignedPackage> {
  const renderedClauses = buildRenderedClauses(doc);
  const hash = await computeContractHash(doc, renderedClauses);
  const seal: SealRecord = {
    hash,
    sealedAt,
    algorithm: "SHA-256",
    canonicalVersion: "bozkir-sozlesme-v1",
    clauseCount: renderedClauses.length,
    referenceNo: doc.referenceNo,
  };
  return {
    schema: "bozkir-sozlesme-paket-v1",
    exportedAt: sealedAt,
    document: { ...doc, status: "imzalandi" },
    renderedClauses,
    seal,
  };
}

export interface VerificationResult {
  valid: boolean;
  reason: string;
  expectedHash: string;
  computedHash: string;
  tamperedSection?: "schema" | "document-or-clauses" | "clause-mismatch";
  packageInfo?: {
    title: string;
    referenceNo: string;
    sealedAt: string;
    providerName: string;
    clientName: string;
    clauseCount: number;
    hasProviderSignature: boolean;
    hasClientSignature: boolean;
  };
}

export async function verifySignedPackage(
  raw: unknown,
  locale: AppLocale = "tr"
): Promise<VerificationResult> {
  const isEn = locale === "en";
  if (!raw || typeof raw !== "object") {
    return {
      valid: false,
      reason: isEn
        ? "No valid JSON object was found."
        : "Geçerli bir JSON nesnesi bulunamadı.",
      expectedHash: "",
      computedHash: "",
      tamperedSection: "schema",
    };
  }

  const pkg = raw as Partial<SignedPackage>;
  if (
    pkg.schema !== "bozkir-sozlesme-paket-v1" ||
    !pkg.document ||
    !pkg.seal ||
    typeof pkg.seal.hash !== "string" ||
    !Array.isArray(pkg.renderedClauses)
  ) {
    return {
      valid: false,
      reason: isEn
        ? "File format does not match the BozkırEdu sealed package (.bozkirsozlesme.json) schema."
        : "Dosya biçimi BozkırEdu Sözleşme mühürlü paketi (.bozkirsozlesme.json) şemasına uymuyor.",
      expectedHash: pkg.seal?.hash ?? "",
      computedHash: "",
      tamperedSection: "schema",
    };
  }

  const expectedHash = pkg.seal.hash.toLowerCase();

  // 1. Hash computed directly from packaged document + packaged renderedClauses
  const packagedHash = await computeContractHash(
    pkg.document,
    pkg.renderedClauses
  );

  // 2. Also recompute clauses deterministically from document to catch subtle edits
  //    where someone edited only renderedClauses OR only document fields.
  const recomputedClauses = buildRenderedClauses(pkg.document);
  const recomputedHash = await computeContractHash(
    pkg.document,
    recomputedClauses
  );

  const packageInfo = {
    title: pkg.document.title,
    referenceNo: pkg.document.referenceNo,
    sealedAt: pkg.seal.sealedAt,
    providerName: pkg.document.provider?.fullName ?? "—",
    clientName: pkg.document.client?.fullName ?? "—",
    clauseCount: pkg.renderedClauses.length,
    hasProviderSignature: Boolean(
      pkg.document.providerSignature?.dataUrl ||
        pkg.document.providerSignature?.typedName
    ),
    hasClientSignature: Boolean(
      pkg.document.clientSignature?.dataUrl ||
        pkg.document.clientSignature?.typedName
    ),
  };

  if (packagedHash !== expectedHash) {
    return {
      valid: false,
      reason: isEn
        ? "Modification detected in document text, party details, amounts, or signatures after sealing."
        : "Belge metninde, taraf bilgilerinde, tutarlarda veya imzalarda mühürleme sonrası değişiklik tespit edildi.",
      expectedHash,
      computedHash: packagedHash,
      tamperedSection: "document-or-clauses",
      packageInfo,
    };
  }

  if (recomputedHash !== expectedHash) {
    return {
      valid: false,
      reason: isEn
        ? "Mismatch detected between rendered clause text and underlying contract fields."
        : "Paket içindeki madde metinleri ile sözleşme alanları arasında tutarsızlık tespit edildi.",
      expectedHash,
      computedHash: recomputedHash,
      tamperedSection: "clause-mismatch",
      packageInfo,
    };
  }

  return {
    valid: true,
    reason: isEn
      ? "Document cryptographically verified. Not a single character has been modified since sealing."
      : "Belge kriptografik olarak doğrulandı. Mühürlenme anından bu yana tek bir karakter dahi değiştirilmedi.",
    expectedHash,
    computedHash: packagedHash,
    packageInfo,
  };
}

export function serializeSignedPackage(pkg: SignedPackage): string {
  return JSON.stringify(pkg, null, 2);
}

export function parseSignedPackageJson(jsonText: string): SignedPackage {
  const parsed: unknown = JSON.parse(jsonText);
  if (
    !parsed ||
    typeof parsed !== "object" ||
    (parsed as Partial<SignedPackage>).schema !== "bozkir-sozlesme-paket-v1"
  ) {
    throw new Error("Geçersiz .bozkirsozlesme.json paket biçimi.");
  }
  return parsed as SignedPackage;
}
