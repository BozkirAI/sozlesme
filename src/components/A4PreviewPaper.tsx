import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Scale, ShieldCheck } from "lucide-react";
import type {
  AppLocale,
  ContractDocument,
  RenderedClause,
  SealRecord,
} from "../types/contract";
import {
  formatCurrency,
  formatDate,
  formatVatMode,
  numberToCurrencyWords,
} from "../lib/turkishNumber";
import { generateQrMatrix, qrMatrixToSvgPath } from "../lib/qrSvg";
import { getUiStrings } from "../lib/i18n";

interface A4PreviewPaperProps {
  locale: AppLocale;
  doc: ContractDocument;
  clauses: RenderedClause[];
  seal: SealRecord | null;
  spotlightEvent: { key: string; seq: number } | null;
  stampPulse: { side: "provider" | "client"; seq: number } | null;
  sealScrambleSeq: number;
}

const HEX_CHARS = "0123456789abcdef";

export function A4PreviewPaper({
  locale,
  doc,
  clauses,
  seal,
  spotlightEvent,
  stampPulse,
  sealScrambleSeq,
}: A4PreviewPaperProps) {
  const docLocale: AppLocale = doc.locale ?? locale;
  const t = getUiStrings(docLocale);
  const ui = getUiStrings(locale);

  const stageRef = useRef<HTMLElement | null>(null);
  const clauseRefs = useRef<Map<string, HTMLElement>>(new Map());
  const prevTopsRef = useRef<Map<string, number>>(new Map());

  const [displayedHash, setDisplayedHash] = useState<string>(seal?.hash ?? "");
  const [sealBadgePulse, setSealBadgePulse] = useState(0);

  useEffect(() => {
    if (!seal) {
      setDisplayedHash("");
      return;
    }
    const target = seal.hash;
    const reduced =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.dataset.animations === "off";

    if (reduced || sealScrambleSeq === 0) {
      setDisplayedHash(target);
      return;
    }

    const duration = 400;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const lockedCount = Math.floor(progress * target.length);
      let out = target.slice(0, lockedCount);
      for (let i = lockedCount; i < target.length; i++) {
        const idx = (Math.floor(now / 28) + i * 7) % HEX_CHARS.length;
        out += HEX_CHARS[idx];
      }
      setDisplayedHash(out);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplayedHash(target);
        setSealBadgePulse((n) => n + 1);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [seal?.hash, sealScrambleSeq]);

  const clauseOrderSignature = clauses.map((c) => c.key).join("|");
  useLayoutEffect(() => {
    const reduced =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.dataset.animations === "off";

    const nextTops = new Map<string, number>();
    clauseRefs.current.forEach((el, key) => {
      nextTops.set(key, el.getBoundingClientRect().top);
    });

    if (!reduced && prevTopsRef.current.size > 0) {
      const animated: { el: HTMLElement; dy: number; isNew: boolean }[] = [];
      clauseRefs.current.forEach((el, key) => {
        const nextTop = nextTops.get(key);
        if (nextTop === undefined) return;
        const prevTop = prevTopsRef.current.get(key);
        if (prevTop === undefined) {
          animated.push({ el, dy: -10, isNew: true });
        } else {
          const dy = prevTop - nextTop;
          if (Math.abs(dy) > 1.5 && Math.abs(dy) < 600) {
            animated.push({ el, dy, isNew: false });
          }
        }
      });

      for (const item of animated) {
        item.el.style.transition = "none";
        item.el.style.transform = `translateY(${item.dy}px)`;
        if (item.isNew) item.el.style.opacity = "0";
      }

      if (animated.length > 0) {
        requestAnimationFrame(() => {
          for (const item of animated) {
            item.el.style.transition =
              "transform 340ms cubic-bezier(0.23, 1, 0.32, 1), opacity 240ms ease-out";
            item.el.style.transform = "translateY(0)";
            if (item.isNew) item.el.style.opacity = "1";
          }
          window.setTimeout(() => {
            for (const item of animated) {
              item.el.style.transition = "";
              item.el.style.transform = "";
              item.el.style.opacity = "";
            }
          }, 380);
        });
      }
    }

    prevTopsRef.current = nextTops;
  }, [clauseOrderSignature]);

  useEffect(() => {
    if (!spotlightEvent) return;
    const el = clauseRefs.current.get(spotlightEvent.key);
    const stage = stageRef.current;
    if (!el || !stage) return;
    const reduced =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.dataset.animations === "off";
    const stageRect = stage.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    const targetTop = stage.scrollTop + (elRect.top - stageRect.top) - 48;
    stage.scrollTo({
      top: Math.max(0, targetTop),
      behavior: reduced ? "auto" : "smooth",
    });
  }, [spotlightEvent]);

  const qrSvg = useMemo(() => {
    const shortHash = seal ? seal.hash.slice(0, 24) : "TASLAK";
    const verifyUrl = `https://sozlesme.bozkiredu.org/#dogrula?ref=${encodeURIComponent(
      doc.referenceNo
    )}&sha=${shortHash}`;
    try {
      const matrix = generateQrMatrix(verifyUrl);
      return qrMatrixToSvgPath(matrix, 2);
    } catch {
      return null;
    }
  }, [doc.referenceNo, seal?.hash]);

  const estimatedPages = useMemo(() => {
    const charTotal = clauses.reduce(
      (sum, c) => sum + c.title.length + c.paragraphs.join(" ").length,
      0
    );
    return Math.max(1, Math.ceil((charTotal + 950) / 3100));
  }, [clauses]);

  const activeHashDisplay = displayedHash || t.a4.unsealedPlaceholder;

  return (
    <section
      ref={stageRef}
      aria-label={ui.a4.previewAria}
      className="a4-stage print-only-container thin-scroll flex-1 overflow-y-auto px-3 py-4 sm:px-6 sm:py-6"
    >
      {/* Transparent non-printed legal disclaimer ribbon */}
      <div className="no-print mx-auto mb-3 flex max-w-[210mm] items-center justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--border-hairline)] bg-[var(--surface-page)] px-3 py-2 text-[11px] text-[var(--ink-secondary)]">
        <span className="inline-flex items-center gap-1.5">
          <Scale
            className="h-3.5 w-3.5 shrink-0 text-[var(--ink-primary)]"
            aria-hidden="true"
          />
          <span>{ui.a4.disclaimerShort}</span>
        </span>
        <span className="font-mono-code tabular-nums shrink-0 text-[11px] text-[var(--ink-muted)]">
          A4 • {clauses.length} {ui.a4.clauseCountUnit} • ~{estimatedPages}{" "}
          {ui.a4.pageCountUnit}
        </span>
      </div>

      {/* Pure White Official A4 Legal Sheet */}
      <article
        className={`a4-paper ${
          doc.font === "serif" ? "a4-font-serif" : "a4-font-sans"
        }`}
        aria-label={doc.title}
      >
        {/* Official Letterhead (Antet) */}
        <header className="a4-avoid-break border-b-2 border-black pb-3.5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="text-[9pt] font-semibold tracking-[0.14em] text-neutral-600 uppercase">
                {doc.provider.fullName || "BOZKIREDU × KONPLR"}
              </div>
              <h1 className="mt-1 text-[14.5pt] leading-[1.22] font-bold tracking-[-0.015em] text-black">
                {doc.title}
              </h1>
              {doc.subtitle && (
                <p className="mt-0.5 text-[9.5pt] text-neutral-700">
                  {doc.subtitle}
                </p>
              )}
            </div>
            <div className="shrink-0 text-right font-mono-code text-[8.5pt] leading-[1.45] text-neutral-800 tabular-nums">
              <div>
                <span className="text-neutral-500">{t.a4.refLabel}</span>
                <strong>{doc.referenceNo}</strong>
              </div>
              <div>
                <span className="text-neutral-500">{t.a4.dateLabel}</span>
                <strong>{formatDate(doc.contractDate, docLocale)}</strong>
              </div>
              <div>
                <span className="text-neutral-500">{t.a4.statusLabel}</span>
                <strong>
                  {seal
                    ? t.a4.statusSealed
                    : doc.status === "incelemede"
                      ? t.a4.statusReview
                      : t.a4.statusDraft}
                </strong>
              </div>
            </div>
          </div>
        </header>

        {/* Compact Structured Party Summary Table */}
        <section
          className="a4-avoid-break mt-4 grid grid-cols-1 gap-3 border border-neutral-300 bg-neutral-50/70 p-3 text-[8.8pt] sm:grid-cols-2"
          aria-label={t.a4.partySummaryAria}
        >
          <div>
            <div className="text-[7.8pt] font-bold tracking-wider text-neutral-600 uppercase">
              {doc.provider.roleLabel}
            </div>
            <div className="mt-0.5 font-bold text-black">
              {doc.provider.fullName || "—"}
            </div>
            <div className="mt-0.5 text-neutral-700">
              {t.a4.taxIdShort}{" "}
              <span className="font-mono-code tabular-nums">
                {doc.provider.taxId || "—"}
              </span>
              {doc.provider.taxOffice ? ` (${doc.provider.taxOffice})` : ""}
            </div>
            <div className="text-neutral-700">{doc.provider.address || "—"}</div>
            <div className="font-mono-code text-[8pt] text-neutral-700">
              {doc.provider.email || "—"}
            </div>
          </div>
          <div className="border-t border-neutral-300 pt-2 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-3">
            <div className="text-[7.8pt] font-bold tracking-wider text-neutral-600 uppercase">
              {doc.client.roleLabel}
            </div>
            <div className="mt-0.5 font-bold text-black">
              {doc.client.fullName || "—"}
            </div>
            <div className="mt-0.5 text-neutral-700">
              {t.a4.taxIdShort}{" "}
              <span className="font-mono-code tabular-nums">
                {doc.client.taxId || "—"}
              </span>
              {doc.client.taxOffice ? ` (${doc.client.taxOffice})` : ""}
            </div>
            <div className="text-neutral-700">{doc.client.address || "—"}</div>
            <div className="font-mono-code text-[8pt] text-neutral-700">
              {doc.client.email || "—"}
            </div>
          </div>
        </section>

        {/* Rendered Dynamic Clauses */}
        <div className="mt-5 flex-1 space-y-3.5">
          {clauses.map((clause) => {
            const isHighlighted = spotlightEvent?.key === clause.key;
            return (
              <section
                key={clause.key}
                ref={(el) => {
                  if (el) clauseRefs.current.set(clause.key, el);
                  else clauseRefs.current.delete(clause.key);
                }}
                data-clause-key={clause.key}
                className={`a4-clause ${
                  isHighlighted ? "clause-spotlight-active" : ""
                }`}
              >
                <h2 className="a4-clause-heading text-[10.2pt] font-bold tracking-tight text-black">
                  <span className="tabular-nums">
                    {t.a4.articlePrefix} {clause.number}
                  </span>{" "}
                  — {clause.title}
                </h2>

                <div className="mt-1.5 space-y-1.5 text-justify text-neutral-900">
                  {clause.paragraphs.map((para, pIdx) => (
                    <div key={pIdx} className="a4-subclause">
                      <span className="a4-subclause-num text-[9.2pt]">
                        {clause.number}.{pIdx + 1}.
                      </span>
                      <p className="m-0">{para}</p>
                    </div>
                  ))}
                </div>

                {/* Structured Milestone Payment Schedule Table inside Payment Clause */}
                {clause.key === "payment" && doc.milestones.length > 0 && (
                  <div className="a4-avoid-break mt-3 overflow-x-auto">
                    <table className="w-full border-collapse border border-neutral-400 text-[8.6pt]">
                      <thead>
                        <tr className="bg-neutral-100 text-left text-black">
                          <th className="border border-neutral-400 px-2 py-1.5 font-bold">
                            {t.a4.tableStage}
                          </th>
                          <th className="border border-neutral-400 px-2 py-1.5 font-bold">
                            {t.a4.tableCondition}
                          </th>
                          <th className="border border-neutral-400 px-2 py-1.5 text-right font-bold tabular-nums">
                            {t.a4.tableShare}
                          </th>
                          <th className="border border-neutral-400 px-2 py-1.5 text-right font-bold tabular-nums">
                            {t.a4.tableAmount} ({formatVatMode(doc.vatMode, docLocale)})
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {doc.milestones.map((m, idx) => (
                          <tr key={m.id}>
                            <td className="border border-neutral-300 px-2 py-1.5 font-medium text-black">
                              {idx + 1}. {m.title}
                            </td>
                            <td className="border border-neutral-300 px-2 py-1.5 text-neutral-700">
                              {m.dueCondition}
                            </td>
                            <td className="border border-neutral-300 px-2 py-1.5 text-right font-mono-code tabular-nums">
                              {docLocale === "en" ? `${m.percent}%` : `%${m.percent}`}
                            </td>
                            <td className="border border-neutral-300 px-2 py-1.5 text-right font-mono-code tabular-nums font-semibold">
                              {formatCurrency(m.amount, doc.currency, docLocale)}
                            </td>
                          </tr>
                        ))}
                        <tr className="bg-neutral-100 font-bold text-black">
                          <td
                            colSpan={2}
                            className="border border-neutral-400 px-2 py-1.5"
                          >
                            {t.a4.tableTotal} (
                            {numberToCurrencyWords(
                              doc.totalAmount,
                              doc.currency,
                              docLocale
                            )}
                            )
                          </td>
                          <td className="border border-neutral-400 px-2 py-1.5 text-right font-mono-code tabular-nums">
                            {docLocale === "en"
                              ? `${doc.milestones.reduce((s, m) => s + m.percent, 0)}%`
                              : `%${doc.milestones.reduce((s, m) => s + m.percent, 0)}`}
                          </td>
                          <td className="border border-neutral-400 px-2 py-1.5 text-right font-mono-code tabular-nums">
                            {formatCurrency(doc.totalAmount, doc.currency, docLocale)}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            );
          })}
        </div>

        {/* Dual Party Signature & Stamp Block (protected from page split) */}
        <section
          aria-label={t.a4.signaturesAria}
          className="a4-avoid-break mt-8 border-t border-neutral-400 pt-5"
        >
          <div className="grid grid-cols-2 gap-6">
            {/* Provider Box */}
            <div className="flex flex-col justify-between rounded border border-neutral-300 p-3">
              <div>
                <div className="text-[8pt] font-bold tracking-wider text-neutral-600 uppercase">
                  {doc.provider.roleLabel}
                </div>
                <div className="mt-0.5 text-[9.5pt] font-bold text-black">
                  {doc.provider.fullName || "—"}
                </div>
                <div className="text-[8.2pt] text-neutral-700">
                  {doc.provider.representative ||
                    doc.providerSignature.signerTitle}
                </div>
              </div>

              <div className="relative mt-3 flex min-h-[76px] items-center justify-center border-b border-dashed border-neutral-300 py-1">
                {doc.providerSignature.dataUrl ? (
                  <img
                    key={`p-sig-${stampPulse?.side === "provider" ? stampPulse.seq : 0}`}
                    src={doc.providerSignature.dataUrl}
                    alt={t.a4.signatureImgAlt(doc.provider.roleLabel)}
                    className={`max-h-[68px] max-w-full object-contain ${
                      stampPulse?.side === "provider"
                        ? "stamp-impact-animate"
                        : ""
                    }`}
                  />
                ) : (
                  <span className="text-[8pt] text-neutral-400 italic">
                    {t.a4.signaturePlaceholder}
                  </span>
                )}
                {doc.providerSignature.stampDataUrl && (
                  <img
                    src={doc.providerSignature.stampDataUrl}
                    alt={t.a4.providerStampAlt}
                    className="pointer-events-none absolute right-1 bottom-1 h-14 w-14 object-contain opacity-85"
                  />
                )}
              </div>

              <div className="mt-1.5 flex items-center justify-between text-[7.8pt] text-neutral-600">
                <span>{doc.providerSignature.signerTitle}</span>
                <span className="font-mono-code tabular-nums">
                  {formatDate(doc.contractDate, docLocale)}
                </span>
              </div>
            </div>

            {/* Client Box */}
            <div className="flex flex-col justify-between rounded border border-neutral-300 p-3">
              <div>
                <div className="text-[8pt] font-bold tracking-wider text-neutral-600 uppercase">
                  {doc.client.roleLabel}
                </div>
                <div className="mt-0.5 text-[9.5pt] font-bold text-black">
                  {doc.client.fullName || "—"}
                </div>
                <div className="text-[8.2pt] text-neutral-700">
                  {doc.client.representative || doc.clientSignature.signerTitle}
                </div>
              </div>

              <div className="relative mt-3 flex min-h-[76px] items-center justify-center border-b border-dashed border-neutral-300 py-1">
                {doc.clientSignature.dataUrl ? (
                  <img
                    key={`c-sig-${stampPulse?.side === "client" ? stampPulse.seq : 0}`}
                    src={doc.clientSignature.dataUrl}
                    alt={t.a4.signatureImgAlt(doc.client.roleLabel)}
                    className={`max-h-[68px] max-w-full object-contain ${
                      stampPulse?.side === "client" ? "stamp-impact-animate" : ""
                    }`}
                  />
                ) : (
                  <span className="text-[8pt] text-neutral-400 italic">
                    {t.a4.signaturePlaceholder}
                  </span>
                )}
                {doc.clientSignature.stampDataUrl && (
                  <img
                    src={doc.clientSignature.stampDataUrl}
                    alt={t.a4.clientStampAlt}
                    className="pointer-events-none absolute right-1 bottom-1 h-14 w-14 object-contain opacity-85"
                  />
                )}
              </div>

              <div className="mt-1.5 flex items-center justify-between text-[7.8pt] text-neutral-600">
                <span>{doc.clientSignature.signerTitle}</span>
                <span className="font-mono-code tabular-nums">
                  {formatDate(doc.contractDate, docLocale)}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Official SHA-256 Integrity Digest + Offline Vector QR Footer */}
        <footer className="a4-avoid-break a4-print-footer mt-7 border-t border-black pt-3 text-[7.8pt] text-neutral-800">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold tracking-wide text-black uppercase">
                  {t.a4.integrityHeading}
                </span>
                {seal && (
                  <span
                    key={`seal-badge-${sealBadgePulse}`}
                    className="stamp-impact-animate inline-flex items-center gap-1 rounded border border-emerald-700 bg-emerald-50 px-1.5 py-0.5 font-mono-code text-[7.2pt] font-bold text-emerald-900"
                  >
                    <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                    {t.a4.verifiedBadge}
                  </span>
                )}
              </div>
              <div className="font-mono-code mt-1 break-all text-[7.6pt] text-neutral-900 tabular-nums">
                {activeHashDisplay}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[7.4pt] text-neutral-600">
                <span>Ref: {doc.referenceNo}</span>
                <span>
                  {t.a4.verifyUrlLabel} sozlesme.bozkiredu.org/#dogrula
                </span>
                <span className="tabular-nums">
                  {t.a4.pageLabel(1, estimatedPages)}
                </span>
              </div>
            </div>

            {qrSvg && (
              <div
                className="shrink-0 rounded border border-neutral-300 bg-white p-1"
                title={t.a4.qrTitle}
              >
                <svg
                  viewBox={qrSvg.viewBox}
                  width="62"
                  height="62"
                  role="img"
                  aria-label={t.a4.qrAria}
                  className="block"
                >
                  <rect width="100%" height="100%" fill="#ffffff" />
                  <path d={qrSvg.pathD} fill="#000000" />
                </svg>
              </div>
            )}
          </div>

          <p
            data-print-disclaimer="true"
            className="a4-legal-disclaimer mt-2.5 border-t border-neutral-300 pt-2 text-[7.2pt] leading-[1.38] text-neutral-700"
          >
            {t.a4.printDisclaimer}
          </p>
        </footer>
      </article>
    </section>
  );
}
