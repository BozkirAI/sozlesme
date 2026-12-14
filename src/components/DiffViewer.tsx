import { useMemo, useState } from "react";
import { Check, GitCompareArrows, RefreshCw } from "lucide-react";
import type { ContractDocument } from "../types/contract";
import { buildRenderedClauses } from "../lib/templates";
import { diffClauses } from "../lib/diffEngine";
import { IconMorphButton } from "./IconMorphButton";

interface DiffViewerProps {
  baselineDoc: ContractDocument;
  currentDoc: ContractDocument;
  onCaptureBaseline: () => void;
  onBackToStudio: () => void;
}

export function DiffViewer({
  baselineDoc,
  currentDoc,
  onCaptureBaseline,
  onBackToStudio,
}: DiffViewerProps) {
  const [onlyChanged, setOnlyChanged] = useState(false);
  const [capturedFlash, setCapturedFlash] = useState(false);

  const report = useMemo(() => {
    const baseClauses = buildRenderedClauses(baselineDoc);
    const currClauses = buildRenderedClauses(currentDoc);
    return diffClauses(baseClauses, currClauses);
  }, [baselineDoc, currentDoc]);

  const visibleItems = onlyChanged
    ? report.items.filter((i) => i.status !== "unchanged")
    : report.items;

  const totalChangedClauses =
    report.summary.addedClauses +
    report.summary.removedClauses +
    report.summary.modifiedClauses;

  return (
    <div className="mx-auto max-w-[1060px] px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-3 py-1 text-xs font-semibold text-[var(--ink-secondary)]">
            <GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" />
            Sözleşme Sürüm Farkı (Madde Diff) İnceleyicisi
          </div>
          <h1 className="mt-3 text-2xl font-extrabold text-[var(--ink-primary)] sm:text-3xl">
            İlk Taslak ↔ Güncel Taslak Karşılaştırması
          </h1>
          <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">
            Müşteri revizesi veya madde değişikliği sonrasında eklenen kelimeler yeşil, silinen
            kelimeler kırmızı vurgulanır.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <IconMorphButton
            active={capturedFlash}
            defaultIcon={<RefreshCw className="h-3.5 w-3.5" />}
            activeIcon={<Check className="h-3.5 w-3.5" />}
            defaultLabel="Güncel Hali Yeni Referans Yap"
            activeLabel="Referans Güncellendi"
            onClick={() => {
              onCaptureBaseline();
              setCapturedFlash(true);
              window.setTimeout(() => setCapturedFlash(false), 1500);
            }}
            className="btn-outline px-3 py-2 text-xs font-semibold"
          />
          <button
            type="button"
            onClick={onBackToStudio}
            className="btn-ink pressable px-3.5 py-2 text-xs font-semibold"
          >
            Stüdyoya Dön
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-4">
        <div className="flex flex-wrap items-center gap-4 text-xs tabular-nums">
          <span>
            <strong className="text-[var(--ink-primary)]">{totalChangedClauses}</strong> değişen madde
          </span>
          <span className="font-semibold text-emerald-700 dark:text-emerald-400">
            +{report.summary.addedWords} eklenen kelime ({report.summary.addedClauses} yeni madde)
          </span>
          <span className="font-semibold text-red-700 dark:text-red-400">
            -{report.summary.removedWords} silinen kelime ({report.summary.removedClauses} kaldırılan madde)
          </span>
        </div>

        <div className="inline-flex rounded-[var(--radius-control)] border border-[var(--border-hairline)] bg-[var(--surface-page)] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setOnlyChanged(false)}
            className={`rounded-[6px] px-2.5 py-1 font-semibold ${
              !onlyChanged
                ? "bg-[var(--inv-bg)] text-[var(--inv-ink)]"
                : "text-[var(--ink-secondary)]"
            }`}
          >
            Tüm Maddeler ({report.items.length})
          </button>
          <button
            type="button"
            onClick={() => setOnlyChanged(true)}
            className={`rounded-[6px] px-2.5 py-1 font-semibold ${
              onlyChanged
                ? "bg-[var(--inv-bg)] text-[var(--inv-ink)]"
                : "text-[var(--ink-secondary)]"
            }`}
          >
            Yalnızca Değişenler ({totalChangedClauses})
          </button>
        </div>
      </div>

      {/* Clause-by-Clause Diff List */}
      <div className="mt-6 space-y-3">
        {visibleItems.length === 0 ? (
          <div className="surface-card p-8 text-center">
            <h2 className="text-base font-bold text-[var(--ink-primary)]">
              İlk taslak ile güncel taslak birebir aynı
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">
              Stüdyo ekranında ücret, taraf adı, teslim süresi veya koruma maddelerini değiştirdiğinizde
              farklar burada kelime bazında listelenir.
            </p>
          </div>
        ) : (
          visibleItems.map((item) => {
            const badgeMap = {
              unchanged: {
                label: "Değişmedi",
                cls: "border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink-muted)]",
              },
              modified: {
                label: "Düzenlendi",
                cls: "border-[var(--status-review-border)] bg-[var(--status-review-bg)] text-[var(--status-review-ink)]",
              },
              added: {
                label: "Yeni Madde",
                cls: "border-[var(--status-verified-border)] bg-[var(--status-verified-bg)] text-[var(--status-verified-ink)]",
              },
              removed: {
                label: "Kaldırıldı",
                cls: "border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] text-[var(--status-danger-ink)]",
              },
            }[item.status];

            return (
              <article key={item.key} className="surface-card p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-code tabular-nums text-xs font-bold text-[var(--ink-muted)]">
                      {item.oldNumber && item.newNumber
                        ? item.oldNumber === item.newNumber
                          ? `MADDE ${item.newNumber}`
                          : `MADDE ${item.oldNumber} → ${item.newNumber}`
                        : item.newNumber
                          ? `YENİ MADDE ${item.newNumber}`
                          : `ESKİ MADDE ${item.oldNumber}`}
                    </span>
                    <h2 className="text-sm font-bold text-[var(--ink-primary)]">
                      {item.title}
                    </h2>
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badgeMap.cls}`}
                  >
                    {badgeMap.label}
                  </span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[var(--ink-primary)]">
                  {item.tokens.map((tok, idx) => {
                    if (tok.type === "added") {
                      return (
                        <ins
                          key={idx}
                          className="mx-0.5 rounded bg-emerald-500/20 px-1 py-0.5 text-emerald-900 no-underline dark:text-emerald-200"
                        >
                          {tok.text}
                        </ins>
                      );
                    }
                    if (tok.type === "removed") {
                      return (
                        <del
                          key={idx}
                          className="mx-0.5 rounded bg-red-500/20 px-1 py-0.5 text-red-900 line-through dark:text-red-200"
                        >
                          {tok.text}
                        </del>
                      );
                    }
                    return <span key={idx}> {tok.text} </span>;
                  })}
                </p>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
