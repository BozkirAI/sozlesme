import { useCallback, useEffect, useMemo, useState } from "react";
import type { MouseEvent } from "react";
import { Eye, SlidersHorizontal } from "lucide-react";
import type {
  AppLocale,
  ContractStatus,
  DocumentFont,
  SealRecord,
  SignedPackage,
  TemplateId,
  ThemePreset,
} from "./types/contract";
import { buildRenderedClauses } from "./lib/templates";
import {
  sealContractPackage,
  serializeSignedPackage,
} from "./lib/cryptoSeal";
import { diffClauses } from "./lib/diffEngine";
import {
  applyLowRamMode,
  applyThemeWithTransition,
  getInitialLowRamMode,
  getInitialThemePreset,
  THEME_PRESETS,
} from "./lib/theme";
import {
  getInitialLocale,
  getUiStrings,
  persistLocale,
} from "./lib/i18n";
import { useContractHistory } from "./hooks/useContractHistory";
import { TopStudioBar, type AppView } from "./components/TopStudioBar";
import { LandingShowcase } from "./components/LandingShowcase";
import {
  ContractConfigurator,
  type ConfigTabId,
} from "./components/ContractConfigurator";
import { A4PreviewPaper } from "./components/A4PreviewPaper";
import { VerifyGateView } from "./components/VerifyGateView";
import { DiffViewer } from "./components/DiffViewer";
import { OpenRouterDrawer } from "./components/OpenRouterDrawer";

function getInitialViewFromHash(): AppView {
  const hash = window.location.hash.toLowerCase();
  if (hash.startsWith("#dogrula") || hash.startsWith("#verify")) return "dogrula";
  if (hash.startsWith("#fark") || hash.startsWith("#diff")) return "diff";
  if (hash.startsWith("#studyo") || hash.startsWith("#studio")) return "studyo";
  return "vitrin";
}

export function App() {
  const {
    document: doc,
    baseline,
    canUndo,
    canRedo,
    updateDocument,
    loadTemplate,
    replaceDocument,
    undo,
    redo,
    captureBaseline,
  } = useContractHistory();

  const [locale, setLocale] = useState<AppLocale>(() => getInitialLocale());
  const [view, setView] = useState<AppView>(() => getInitialViewFromHash());
  const [configTab, setConfigTab] = useState<ConfigTabId>("taraflar");
  const [mobilePane, setMobilePane] = useState<"edit" | "preview">("edit");
  const [themePreset, setThemePreset] = useState<ThemePreset>(() =>
    getInitialThemePreset()
  );
  const [lowRam, setLowRam] = useState<boolean>(() => getInitialLowRamMode());
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);

  const [seal, setSeal] = useState<SealRecord | null>(null);
  const [sealedPkg, setSealedPkg] = useState<SignedPackage | null>(null);
  const [isSealing, setIsSealing] = useState(false);
  const [sealScrambleSeq, setSealScrambleSeq] = useState(0);

  const [spotlightEvent, setSpotlightEvent] = useState<{
    key: string;
    seq: number;
  } | null>(null);
  const [stampPulse, setStampPulse] = useState<{
    side: "provider" | "client";
    seq: number;
  } | null>(null);

  const t = getUiStrings(locale);

  useEffect(() => {
    persistLocale(locale);
  }, [locale]);

  // Dismiss zero-flash boot curtain with GPU clip-path ink wipe
  useEffect(() => {
    const curtain = window.document.getElementById("bozkir-boot-curtain");
    if (!curtain) return;
    const raf = requestAnimationFrame(() => {
      curtain.dataset.state = "open";
      window.setTimeout(() => {
        curtain.dataset.state = "done";
      }, 560);
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const changeView = useCallback((next: AppView) => {
    setView(next);
    window.scrollTo({ top: 0, behavior: "auto" });
    const hashMap: Record<AppView, string> = {
      vitrin: "",
      studyo: "#studyo",
      diff: "#fark",
      dogrula: "#dogrula",
    };
    const nextHash = hashMap[next];
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, "", nextHash || window.location.pathname);
    }
  }, []);

  const handleDocumentUpdate = useCallback(
    (updater: (prev: typeof doc) => typeof doc) => {
      updateDocument(updater);
      setSeal(null);
      setSealedPkg(null);
    },
    [updateDocument]
  );

  const handleChangeLocale = useCallback(
    (nextLocale: AppLocale) => {
      if (nextLocale === locale) return;
      setLocale(nextLocale);
      // If draft has not diverged from initial baseline, switch active template cleanly to the chosen language.
      // Otherwise keep user's custom edits and switch the clause renderer locale so no data is lost.
      const isPristine = JSON.stringify(doc) === JSON.stringify(baseline);
      if (isPristine) {
        loadTemplate(doc.templateId, nextLocale);
      } else {
        updateDocument((prev) => ({ ...prev, locale: nextLocale }));
      }
      setSeal(null);
      setSealedPkg(null);
    },
    [locale, doc, baseline, loadTemplate, updateDocument]
  );

  const clauses = useMemo(() => buildRenderedClauses(doc), [doc]);

  const diffChangedCount = useMemo(() => {
    const report = diffClauses(buildRenderedClauses(baseline), clauses);
    return (
      report.summary.addedClauses +
      report.summary.removedClauses +
      report.summary.modifiedClauses
    );
  }, [baseline, clauses]);

  const triggerSpotlight = useCallback((key: string) => {
    setSpotlightEvent((prev) => ({ key, seq: (prev?.seq ?? 0) + 1 }));
  }, []);

  const handleSelectTemplate = useCallback(
    (id: TemplateId) => {
      loadTemplate(id, locale);
      setSeal(null);
      setSealedPkg(null);
      changeView("studyo");
    },
    [loadTemplate, locale, changeView]
  );

  const handleCycleStatus = useCallback(() => {
    const order: ContractStatus[] = ["taslak", "incelemede", "imzalandi"];
    const next = order[(order.indexOf(doc.status) + 1) % order.length]!;
    updateDocument((prev) => ({ ...prev, status: next }));
  }, [doc.status, updateDocument]);

  const handleChangeFont = useCallback(
    (font: DocumentFont) => {
      updateDocument((prev) => ({ ...prev, font }));
    },
    [updateDocument]
  );

  const handleToggleTheme = useCallback(
    (e: MouseEvent<HTMLButtonElement>) => {
      const idx = THEME_PRESETS.findIndex((p) => p.id === themePreset);
      const next = THEME_PRESETS[(idx + 1) % THEME_PRESETS.length]!.id;
      const rect = e.currentTarget.getBoundingClientRect();
      applyThemeWithTransition(next, {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      });
      setThemePreset(next);
    },
    [themePreset]
  );

  const handleToggleLowRam = useCallback(() => {
    setLowRam((prev) => {
      const next = !prev;
      applyLowRamMode(next);
      return next;
    });
  }, []);

  const handleConfirmSignature = useCallback(
    (side: "provider" | "client") => {
      setStampPulse((prev) => ({ side, seq: (prev?.seq ?? 0) + 1 }));
      setSeal(null);
      setSealedPkg(null);
      window.setTimeout(() => {
        setStampPulse((curr) => (curr?.side === side ? null : curr));
      }, 520);
    },
    []
  );

  const handleSealDocument = useCallback(async () => {
    setIsSealing(true);
    try {
      const pkg = await sealContractPackage(doc);
      setSeal(pkg.seal);
      setSealedPkg(pkg);
      setSealScrambleSeq((n) => n + 1);
      updateDocument((prev) => ({ ...prev, status: "imzalandi" }));
    } finally {
      setIsSealing(false);
    }
  }, [doc, updateDocument]);

  const handleDownloadSignedJson = useCallback(async () => {
    const pkg = sealedPkg ?? (await sealContractPackage(doc));
    if (!sealedPkg) {
      setSeal(pkg.seal);
      setSealedPkg(pkg);
      setSealScrambleSeq((n) => n + 1);
    }
    const blob = new Blob([serializeSignedPackage(pkg)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = window.document.createElement("a");
    a.href = url;
    a.download = `${pkg.document.referenceNo || "sozlesme"}.bozkirsozlesme.json`;
    window.document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }, [doc, sealedPkg]);

  const handlePrintPdf = useCallback(() => {
    if (view !== "studyo") {
      changeView("studyo");
      window.setTimeout(() => window.print(), 120);
      return;
    }
    window.print();
  }, [view, changeView]);

  const handleImportVerifiedPackage = useCallback(
    (pkg: SignedPackage) => {
      replaceDocument(pkg.document, true);
      if (pkg.document.locale === "en" || pkg.document.locale === "tr") {
        setLocale(pkg.document.locale);
      }
      setSeal(pkg.seal);
      setSealedPkg(pkg);
      changeView("studyo");
    },
    [replaceDocument, changeView]
  );

  const handleInsertAiClause = useCallback(
    (title: string, paragraphs: string[]) => {
      const id = `ai-${Date.now()}`;
      handleDocumentUpdate((prev) => ({
        ...prev,
        customClauses: [...prev.customClauses, { id, title, paragraphs }],
      }));
      changeView("studyo");
      setConfigTab("maddeler");
      triggerSpotlight(`custom-${id}`);
    },
    [handleDocumentUpdate, changeView, triggerSpotlight]
  );

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main-content" className="skip-link no-print">
        {t.skipToContent}
      </a>

      <TopStudioBar
        locale={locale}
        onChangeLocale={handleChangeLocale}
        view={view}
        onChangeView={changeView}
        doc={doc}
        onSelectTemplate={handleSelectTemplate}
        onChangeFont={handleChangeFont}
        onCycleStatus={handleCycleStatus}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={undo}
        onRedo={redo}
        onPrintPdf={handlePrintPdf}
        onOpenAiDrawer={() => setAiDrawerOpen(true)}
        themePreset={themePreset}
        onToggleTheme={handleToggleTheme}
        lowRam={lowRam}
        onToggleLowRam={handleToggleLowRam}
        isSealed={Boolean(seal)}
        diffChangedCount={diffChangedCount}
      />

      <main id="main-content" className="flex flex-1 flex-col">
        {view === "vitrin" && (
          <LandingShowcase
            locale={locale}
            onSelectTemplate={handleSelectTemplate}
            onOpenStudio={() => changeView("studyo")}
            onOpenVerify={() => changeView("dogrula")}
            onOpenDiff={() => changeView("diff")}
          />
        )}

        {view === "studyo" && (
          <div className="flex flex-1 flex-col">
            {/* Mobile Pane Switcher (hidden on desktop & print) */}
            <div className="no-print flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-3 py-2 lg:hidden">
              <button
                type="button"
                onClick={() => setMobilePane("edit")}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-[var(--radius-control)] py-1.5 text-xs font-semibold ${
                  mobilePane === "edit"
                    ? "bg-[var(--inv-bg)] text-[var(--inv-ink)]"
                    : "text-[var(--ink-secondary)]"
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                {t.mobile.configurator}
              </button>
              <button
                type="button"
                onClick={() => setMobilePane("preview")}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-[var(--radius-control)] py-1.5 text-xs font-semibold ${
                  mobilePane === "preview"
                    ? "bg-[var(--inv-bg)] text-[var(--inv-ink)]"
                    : "text-[var(--ink-secondary)]"
                }`}
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                {t.mobile.preview}
              </button>
            </div>

            {/* Split Studio Workspace: Left Configurator / Right Pure White A4 Paper */}
            <div className="studio-split-grid grid flex-1 grid-cols-1 lg:h-[calc(100dvh-53px)] lg:grid-cols-[minmax(0,46%)_minmax(0,54%)] lg:overflow-hidden">
              <div
                className={`no-print h-full min-h-0 min-w-0 ${
                  mobilePane === "edit" ? "block" : "hidden lg:block"
                }`}
              >
                <ContractConfigurator
                  locale={locale}
                  doc={doc}
                  onUpdate={handleDocumentUpdate}
                  onSpotlightClause={triggerSpotlight}
                  onConfirmSignature={handleConfirmSignature}
                  onSealDocument={handleSealDocument}
                  onDownloadSignedJson={() => void handleDownloadSignedJson()}
                  onCaptureBaseline={captureBaseline}
                  seal={seal}
                  isSealing={isSealing}
                  activeTab={configTab}
                  onChangeTab={setConfigTab}
                />
              </div>

              <div
                className={`studio-preview-col h-full min-h-0 min-w-0 ${
                  mobilePane === "preview"
                    ? "flex flex-col"
                    : "hidden lg:flex lg:flex-col"
                }`}
              >
                <A4PreviewPaper
                  locale={locale}
                  doc={doc}
                  clauses={clauses}
                  seal={seal}
                  spotlightEvent={spotlightEvent}
                  stampPulse={stampPulse}
                  sealScrambleSeq={sealScrambleSeq}
                />
              </div>
            </div>
          </div>
        )}

        {view === "diff" && (
          <DiffViewer
            locale={locale}
            baselineDoc={baseline}
            currentDoc={doc}
            onCaptureBaseline={captureBaseline}
            onBackToStudio={() => changeView("studyo")}
          />
        )}

        {view === "dogrula" && (
          <VerifyGateView
            locale={locale}
            currentDoc={doc}
            currentPackage={sealedPkg}
            onImportToStudio={handleImportVerifiedPackage}
          />
        )}
      </main>

      <OpenRouterDrawer
        locale={locale}
        open={aiDrawerOpen}
        onClose={() => setAiDrawerOpen(false)}
        doc={doc}
        clauses={clauses}
        onInsertCustomClause={handleInsertAiClause}
      />
    </div>
  );
}
export default App;
