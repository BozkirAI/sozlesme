import { useState } from "react";
import type { ChangeEvent, DragEvent } from "react";
import {
  AlertTriangle,
  FileJson,
  FlaskConical,
  FolderOpen,
  ShieldAlert,
  ShieldCheck,
  Upload,
} from "lucide-react";
import type {
  AppLocale,
  ContractDocument,
  SignedPackage,
} from "../types/contract";
import {
  sealContractPackage,
  verifySignedPackage,
  type VerificationResult,
} from "../lib/cryptoSeal";
import { formatDate } from "../lib/turkishNumber";
import { getUiStrings } from "../lib/i18n";

interface VerifyGateViewProps {
  locale: AppLocale;
  currentDoc: ContractDocument;
  currentPackage: SignedPackage | null;
  onImportToStudio: (pkg: SignedPackage) => void;
}

export function VerifyGateView({
  locale,
  currentDoc,
  currentPackage,
  onImportToStudio,
}: VerifyGateViewProps) {
  const t = getUiStrings(locale);
  const [dragging, setDragging] = useState(false);
  const [rawJson, setRawJson] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [loadedPkg, setLoadedPkg] = useState<SignedPackage | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);

  const runVerificationOnText = async (text: string, label: string) => {
    setRawJson(text);
    setFileName(label);
    setParseError(null);
    try {
      const parsed: unknown = JSON.parse(text);
      const res = await verifySignedPackage(parsed, locale);
      setResult(res);
      if (
        res.valid &&
        parsed &&
        typeof parsed === "object" &&
        (parsed as Partial<SignedPackage>).schema === "bozkir-sozlesme-paket-v1"
      ) {
        setLoadedPkg(parsed as SignedPackage);
      } else {
        setLoadedPkg(null);
      }
    } catch {
      setResult(null);
      setLoadedPkg(null);
      setParseError(t.verify.parseErrorBody);
    }
  };

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        void runVerificationOnText(reader.result, file.name);
      }
    };
    reader.readAsText(file, "utf-8");
  };

  const handleFileInput = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = "";
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const handleTestValidDemo = async () => {
    const pkg = currentPackage ?? (await sealContractPackage(currentDoc));
    await runVerificationOnText(
      JSON.stringify(pkg, null, 2),
      `${pkg.document.referenceNo}.bozkirsozlesme.json`
    );
  };

  const handleTestTamperedDemo = async () => {
    const pkg = structuredClone(
      currentPackage ?? (await sealContractPackage(currentDoc))
    );
    if (pkg.document.totalAmount > 0) {
      pkg.document.totalAmount += 1;
    } else if (pkg.renderedClauses[0]?.paragraphs[0]) {
      pkg.renderedClauses[0].paragraphs[0] =
        pkg.renderedClauses[0].paragraphs[0].replace(",", ";");
    }
    await runVerificationOnText(
      JSON.stringify(pkg, null, 2),
      `${pkg.document.referenceNo}-${locale === "en" ? "tampered" : "degistirilmis"}.bozkirsozlesme.json`
    );
  };

  return (
    <div className="mx-auto max-w-[980px] px-4 py-8 sm:px-6">
      <div className="border-b border-[var(--border-hairline)] pb-6">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-3 py-1 text-xs font-semibold text-[var(--ink-secondary)]">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          {t.verify.badge}
        </div>
        <h1 className="mt-3 text-2xl font-extrabold text-[var(--ink-primary)] sm:text-3xl">
          {t.verify.heading}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--ink-secondary)]">
          {t.verify.subtitleBefore}{" "}
          <code className="text-xs">.bozkirsozlesme.json</code>{" "}
          {t.verify.subtitleAfter}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleTestValidDemo()}
            className="btn-ink pressable inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold"
          >
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {t.verify.testOriginalBtn}
          </button>
          <button
            type="button"
            onClick={() => void handleTestTamperedDemo()}
            className="btn-outline pressable inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold"
          >
            <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
            {t.verify.testTamperBtn}
          </button>
        </div>
      </div>

      {/* Drop Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`mt-6 flex flex-col items-center justify-center rounded-[var(--radius-panel)] border-2 border-dashed p-8 text-center transition-colors ${
          dragging
            ? "border-[var(--border-strong)] bg-[var(--surface-elevated)]"
            : "border-[var(--border-hairline)] bg-[var(--surface-subtle)]"
        }`}
      >
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--inv-bg)] text-[var(--inv-ink)]">
          <Upload className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="mt-3 text-base font-bold text-[var(--ink-primary)]">
          {t.verify.dropTitle}
        </h2>
        <p className="mt-1 text-xs text-[var(--ink-muted)]">
          {t.verify.dropSubtitle}
        </p>
        <label className="btn-outline pressable mt-4 inline-flex cursor-pointer items-center gap-1.5 px-4 py-2 text-xs font-semibold">
          <FileJson className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.verify.chooseFileBtn}</span>
          <input
            type="file"
            accept=".json,.bozkirsozlesme.json,application/json"
            onChange={handleFileInput}
            className="sr-only"
          />
        </label>
        {fileName && (
          <div className="mt-3 font-mono-code text-xs text-[var(--ink-secondary)]">
            {t.verify.loadedPackageLabel} {fileName}
          </div>
        )}
      </div>

      {/* Parse Error */}
      {parseError && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-3 rounded-[var(--radius-card)] border border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] p-4 text-sm text-[var(--status-danger-ink)]"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <div className="font-bold">{t.verify.parseErrorTitle}</div>
            <p className="mt-0.5 text-xs">{parseError}</p>
          </div>
        </div>
      )}

      {/* Verification Verdict Banner */}
      {result && (
        <section
          aria-live="polite"
          className={`mt-6 rounded-[var(--radius-panel)] border-2 p-5 ${
            result.valid
              ? "border-[var(--status-verified-border)] bg-[var(--status-verified-bg)] text-[var(--status-verified-ink)]"
              : "border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] text-[var(--status-danger-ink)]"
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              {result.valid ? (
                <ShieldCheck
                  className="mt-0.5 h-7 w-7 shrink-0"
                  aria-hidden="true"
                />
              ) : (
                <ShieldAlert
                  className="mt-0.5 h-7 w-7 shrink-0"
                  aria-hidden="true"
                />
              )}
              <div>
                <h2 className="text-lg font-extrabold tracking-tight">
                  {result.valid ? t.verify.verdictValid : t.verify.verdictTampered}
                </h2>
                <p className="mt-1 text-sm opacity-90">{result.reason}</p>
              </div>
            </div>

            {result.valid && loadedPkg && (
              <button
                type="button"
                onClick={() => onImportToStudio(loadedPkg)}
                className="btn-ink pressable inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold"
              >
                <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                {t.verify.openInStudio}
              </button>
            )}
          </div>

          {/* Hash Comparison */}
          <div className="mt-4 grid grid-cols-1 gap-2 rounded-[var(--radius-control)] bg-black/5 p-3 font-mono-code text-xs dark:bg-black/25">
            <div>
              <span className="font-bold opacity-75">
                {t.verify.expectedHashLabel}
              </span>
              <span className="break-all">{result.expectedHash || "—"}</span>
            </div>
            <div>
              <span className="font-bold opacity-75">
                {t.verify.computedHashLabel}
              </span>
              <span className="break-all">{result.computedHash || "—"}</span>
            </div>
          </div>

          {result.packageInfo && (
            <div className="mt-4 grid grid-cols-1 gap-3 border-t border-current/20 pt-4 text-xs sm:grid-cols-3">
              <div>
                <div className="opacity-70">{t.verify.metaTitleRef}</div>
                <div className="mt-0.5 font-bold">{result.packageInfo.title}</div>
                <div className="font-mono-code">
                  {result.packageInfo.referenceNo}
                </div>
              </div>
              <div>
                <div className="opacity-70">{t.verify.metaParties}</div>
                <div className="mt-0.5 font-semibold">
                  {result.packageInfo.providerName}
                </div>
                <div>{result.packageInfo.clientName}</div>
              </div>
              <div>
                <div className="opacity-70">{t.verify.metaSealSummary}</div>
                <div className="mt-0.5 tabular-nums">
                  {t.verify.metaDatePrefix}{" "}
                  {formatDate(result.packageInfo.sealedAt, locale)}
                </div>
                <div className="tabular-nums">
                  {t.verify.metaClausesAndSigs(
                    result.packageInfo.clauseCount,
                    result.packageInfo.hasProviderSignature,
                    result.packageInfo.hasClientSignature
                  )}
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Manual JSON Inspection / Paste */}
      <details className="mt-6 rounded-[var(--radius-card)] border border-[var(--border-hairline)] bg-[var(--surface-page)] p-4">
        <summary className="cursor-pointer text-xs font-semibold text-[var(--ink-primary)]">
          {t.verify.manualToggle}
        </summary>
        <textarea
          rows={8}
          value={rawJson}
          onChange={(e) => setRawJson(e.target.value)}
          placeholder='{"schema": "bozkir-sozlesme-paket-v1", ...}'
          className="studio-input font-mono-code mt-3 resize-y !text-xs"
          aria-label={t.verify.manualAria}
        />
        <div className="mt-2 flex justify-end">
          <button
            type="button"
            onClick={() =>
              void runVerificationOnText(
                rawJson,
                locale === "en"
                  ? "manual-input.bozkirsozlesme.json"
                  : "manuel-girdi.bozkirsozlesme.json"
              )
            }
            disabled={!rawJson.trim()}
            className="btn-ink pressable px-3.5 py-1.5 text-xs font-semibold disabled:opacity-40"
          >
            {t.verify.verifyTextBtn}
          </button>
        </div>
      </details>
    </div>
  );
}
