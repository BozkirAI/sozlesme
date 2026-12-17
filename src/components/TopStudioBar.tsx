import type { MouseEvent } from "react";
import {
  GitCompareArrows,
  Layers,
  Moon,
  PenTool,
  Printer,
  Redo2,
  ShieldCheck,
  Sparkles,
  Sun,
  Undo2,
  Zap,
  ZapOff,
} from "lucide-react";
import type {
  AppLocale,
  ContractDocument,
  ContractStatus,
  DocumentFont,
  TemplateId,
  ThemePreset,
} from "../types/contract";
import { getTemplateCatalog } from "../lib/templates";
import { getUiStrings } from "../lib/i18n";

export type AppView = "vitrin" | "studyo" | "diff" | "dogrula";

interface TopStudioBarProps {
  locale: AppLocale;
  onChangeLocale: (locale: AppLocale) => void;
  view: AppView;
  onChangeView: (v: AppView) => void;
  doc: ContractDocument;
  onSelectTemplate: (id: TemplateId) => void;
  onChangeFont: (font: DocumentFont) => void;
  onCycleStatus: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onPrintPdf: () => void;
  onOpenAiDrawer: () => void;
  themePreset: ThemePreset;
  onToggleTheme: (e: MouseEvent<HTMLButtonElement>) => void;
  lowRam: boolean;
  onToggleLowRam: () => void;
  isSealed: boolean;
  diffChangedCount: number;
}

export function TopStudioBar({
  locale,
  onChangeLocale,
  view,
  onChangeView,
  doc,
  onSelectTemplate,
  onChangeFont,
  onCycleStatus,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onPrintPdf,
  onOpenAiDrawer,
  themePreset,
  onToggleTheme,
  lowRam,
  onToggleLowRam,
  isSealed,
  diffChangedCount,
}: TopStudioBarProps) {
  const t = getUiStrings(locale);
  const catalog = getTemplateCatalog(locale);

  const statusMeta: Record<
    ContractStatus,
    { label: string; dotClass: string; badgeStyle: string }
  > = {
    taslak: {
      label: t.nav.statusDraft,
      dotClass: "bg-[var(--ink-muted)]",
      badgeStyle:
        "border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink-secondary)]",
    },
    incelemede: {
      label: t.nav.statusReview,
      dotClass: "bg-[#f59e0b]",
      badgeStyle:
        "border-[var(--status-review-border)] bg-[var(--status-review-bg)] text-[var(--status-review-ink)]",
    },
    imzalandi: {
      label: t.nav.statusSigned,
      dotClass: "bg-[#10b981]",
      badgeStyle:
        "border-[var(--status-verified-border)] bg-[var(--status-verified-bg)] text-[var(--status-verified-ink)]",
    },
  };

  const statusInfo = statusMeta[isSealed ? "imzalandi" : doc.status];
  const isDark = themePreset === "bw-dark" || themePreset === "midnight";

  return (
    <header className="no-print glass-header sticky top-0 z-40 border-b border-[var(--border-hairline)]">
      <div className="mx-auto flex max-w-[1680px] flex-wrap items-center justify-between gap-2 px-3 py-2 lg:flex-nowrap sm:px-4">
        {/* Left: Brand + Workspace Navigation */}
        <div className="flex min-w-0 shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => onChangeView("vitrin")}
            className="pressable inline-flex items-center gap-2 rounded-[var(--radius-control)] px-1.5 py-1 text-left"
            aria-label={t.nav.brandBackAria}
          >
            <img
              src={
                isDark
                  ? "./brand/bozkiredu-white.png"
                  : "./brand/bozkiredu-black.png"
              }
              alt="BozkırEdu"
              width={91}
              height={16}
              className="h-4 w-auto object-contain"
            />
            <span
              className="hidden h-4 w-px bg-[var(--border-hairline)] sm:inline-block"
              aria-hidden="true"
            />
            <img
              src={
                isDark ? "./brand/konplr-white.png" : "./brand/konplr-black.png"
              }
              alt="KonPLR"
              width={71}
              height={15}
              className="hidden h-[15px] w-auto object-contain sm:block"
            />
          </button>

          <nav
            aria-label={t.nav.ariaMain}
            className="flex items-center gap-0.5 rounded-[var(--radius-control)] border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-0.5"
          >
            {(
              [
                { id: "vitrin", label: t.nav.templates, icon: Layers },
                { id: "studyo", label: t.nav.studio, icon: PenTool },
                { id: "diff", label: t.nav.diff, icon: GitCompareArrows },
                { id: "dogrula", label: t.nav.verify, icon: ShieldCheck },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeView(item.id)}
                  aria-current={active ? "page" : undefined}
                  className={`pressable inline-flex items-center gap-1.5 rounded-[6px] px-2 py-1.5 text-xs font-semibold whitespace-nowrap ${
                    active
                      ? "bg-[var(--inv-bg)] text-[var(--inv-ink)]"
                      : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">{item.label}</span>
                  {item.id === "diff" && diffChangedCount > 0 && (
                    <span
                      className={`tabular-nums rounded px-1 text-[10px] font-bold ${
                        active
                          ? "bg-[var(--inv-ink)] text-[var(--inv-bg)]"
                          : "bg-[var(--surface-elevated)] text-[var(--ink-primary)]"
                      }`}
                    >
                      {diffChangedCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Center/Right: Studio Controls */}
        <div className="flex min-w-0 flex-wrap items-center justify-end gap-1.5 lg:flex-nowrap">
          {view === "studyo" && (
            <>
              <label className="sr-only" htmlFor="topbar-template-select">
                {t.nav.selectTemplateAria}
              </label>
              <select
                id="topbar-template-select"
                value={doc.templateId}
                onChange={(e) => onSelectTemplate(e.target.value as TemplateId)}
                className="studio-input !h-8 !min-h-0 !w-auto max-w-[146px] !py-1 !text-xs font-medium"
                title={t.nav.selectTemplateTitle}
              >
                {catalog.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {tpl.shortTitle}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={onCycleStatus}
                title={t.nav.statusCycleTitle}
                className={`pressable inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-[11px] font-semibold whitespace-nowrap ${statusInfo.badgeStyle}`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${statusInfo.dotClass}`}
                  aria-hidden="true"
                />
                <span>{statusInfo.label}</span>
              </button>

              <div
                className="hidden items-center rounded-[var(--radius-control)] border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-0.5 xl:inline-flex"
                role="group"
                aria-label={t.nav.fontGroupAria}
              >
                <button
                  type="button"
                  onClick={() => onChangeFont("serif")}
                  aria-pressed={doc.font === "serif"}
                  className={`rounded-[6px] px-2 py-1 text-[11px] font-semibold ${
                    doc.font === "serif"
                      ? "bg-[var(--inv-bg)] text-[var(--inv-ink)]"
                      : "text-[var(--ink-secondary)]"
                  }`}
                >
                  {t.nav.fontSerif}
                </button>
                <button
                  type="button"
                  onClick={() => onChangeFont("sans")}
                  aria-pressed={doc.font === "sans"}
                  className={`rounded-[6px] px-2 py-1 text-[11px] font-semibold ${
                    doc.font === "sans"
                      ? "bg-[var(--inv-bg)] text-[var(--inv-ink)]"
                      : "text-[var(--ink-secondary)]"
                  }`}
                >
                  {t.nav.fontSans}
                </button>
              </div>

              <div className="hidden items-center gap-1 md:inline-flex">
                <button
                  type="button"
                  onClick={onUndo}
                  disabled={!canUndo}
                  aria-label={t.nav.undoAria}
                  title={t.nav.undoAria}
                  className="btn-subtle pressable inline-flex h-8 w-8 items-center justify-center disabled:opacity-40"
                >
                  <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onRedo}
                  disabled={!canRedo}
                  aria-label={t.nav.redoAria}
                  title={t.nav.redoAria}
                  className="btn-subtle pressable inline-flex h-8 w-8 items-center justify-center disabled:opacity-40"
                >
                  <Redo2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </>
          )}

          {/* TR | EN Language Switcher */}
          <div
            className="inline-flex items-center rounded-[var(--radius-control)] border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-0.5"
            role="group"
            aria-label={t.nav.languageSwitchAria}
          >
            <button
              type="button"
              onClick={() => onChangeLocale("tr")}
              aria-pressed={locale === "tr"}
              className={`rounded-[6px] px-1.5 py-1 font-mono-code text-[11px] font-bold ${
                locale === "tr"
                  ? "bg-[var(--inv-bg)] text-[var(--inv-ink)]"
                  : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              }`}
            >
              TR
            </button>
            <button
              type="button"
              onClick={() => onChangeLocale("en")}
              aria-pressed={locale === "en"}
              className={`rounded-[6px] px-1.5 py-1 font-mono-code text-[11px] font-bold ${
                locale === "en"
                  ? "bg-[var(--inv-bg)] text-[var(--inv-ink)]"
                  : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              }`}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenAiDrawer}
            className="btn-subtle pressable inline-flex h-8 items-center gap-1.5 px-2.5 text-xs font-semibold whitespace-nowrap"
            title={t.nav.aiAssistantTitle}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden 2xl:inline">{t.nav.aiAssistant}</span>
          </button>

          <button
            type="button"
            onClick={onToggleLowRam}
            aria-pressed={lowRam}
            aria-label={lowRam ? t.nav.lowRamOnAria : t.nav.lowRamOffAria}
            title={lowRam ? t.nav.lowRamOnTitle : t.nav.lowRamOffTitle}
            className={`btn-subtle pressable inline-flex h-8 w-8 items-center justify-center ${
              lowRam
                ? "border-[var(--border-strong)] bg-[var(--surface-elevated)]"
                : ""
            }`}
          >
            {lowRam ? (
              <ZapOff className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={t.nav.toggleThemeAria}
            title={t.nav.toggleThemeTitle}
            className="btn-subtle pressable inline-flex h-8 w-8 items-center justify-center"
          >
            {isDark ? (
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onPrintPdf}
            className="btn-ink pressable inline-flex h-8 items-center gap-1.5 px-3 text-xs font-semibold whitespace-nowrap"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.nav.downloadPdf}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
