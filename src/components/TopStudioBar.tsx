import type { MouseEvent } from "react";
import {
  FileCheck2,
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
  ContractDocument,
  ContractStatus,
  DocumentFont,
  TemplateId,
  ThemePreset,
} from "../types/contract";
import { TEMPLATE_CATALOG } from "../lib/templates";

export type AppView = "vitrin" | "studyo" | "diff" | "dogrula";

interface TopStudioBarProps {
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

const STATUS_META: Record<
  ContractStatus,
  { label: string; dotClass: string; badgeStyle: string }
> = {
  taslak: {
    label: "Taslak",
    dotClass: "bg-[var(--ink-muted)]",
    badgeStyle:
      "border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink-secondary)]",
  },
  incelemede: {
    label: "İncelemede",
    dotClass: "bg-[#f59e0b]",
    badgeStyle:
      "border-[var(--status-review-border)] bg-[var(--status-review-bg)] text-[var(--status-review-ink)]",
  },
  imzalandi: {
    label: "İmzalandı ve Mühürlendi",
    dotClass: "bg-[#10b981]",
    badgeStyle:
      "border-[var(--status-verified-border)] bg-[var(--status-verified-bg)] text-[var(--status-verified-ink)]",
  },
};

export function TopStudioBar({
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
  const statusInfo = STATUS_META[isSealed ? "imzalandi" : doc.status];
  const isDark = themePreset === "bw-dark" || themePreset === "midnight";

  return (
    <header className="no-print glass-header sticky top-0 z-40 border-b border-[var(--border-hairline)]">
      <div className="mx-auto flex max-w-[1680px] flex-wrap items-center justify-between gap-2 px-3 py-2 lg:flex-nowrap sm:px-4">
        {/* Left: Brand + Workspace Navigation */}
        <div className="flex min-w-0 shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => onChangeView("vitrin")}
            className="pressable inline-flex items-center gap-2 rounded-[var(--radius-control)] px-1 py-0.5 text-left"
            aria-label="BozkırEdu Sözleşme Stüdyosu ana ekranına dön"
          >
            <span
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[7px] bg-[var(--inv-bg)] text-[var(--inv-ink)]"
              aria-hidden="true"
            >
              <FileCheck2 className="h-4 w-4" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-[15px] tracking-tight">
                <span className="brand-light">bozkır</span>
                <span className="brand-emphasis">edu</span>
              </span>
              <span className="text-[9.5px] font-semibold tracking-wider text-[var(--ink-muted)] uppercase">
                Sözleşme
              </span>
            </span>
            <span
              className="mx-0.5 hidden h-5 w-px bg-[var(--border-hairline)] sm:inline-block"
              aria-hidden="true"
            />
            <img
              src={isDark ? "./brand/konplr-white.png" : "./brand/konplr-black.png"}
              alt="KonPLR"
              width={57}
              height={12}
              className="hidden h-3 w-auto object-contain opacity-90 sm:block"
            />
          </button>

          <nav
            aria-label="Ana uygulama görünümleri"
            className="flex items-center gap-0.5 rounded-[var(--radius-control)] border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-0.5"
          >
            {(
              [
                { id: "vitrin", label: "Şablonlar", icon: Layers },
                { id: "studyo", label: "Stüdyo", icon: PenTool },
                { id: "diff", label: "Fark", icon: GitCompareArrows },
                { id: "dogrula", label: "Doğrula", icon: ShieldCheck },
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

        {/* Center/Right: Studio Controls (Template, Font, Status, Undo/Redo, AI, Theme, PDF) */}
        <div className="flex min-w-0 flex-wrap items-center justify-end gap-1.5 lg:flex-nowrap">
          {view === "studyo" && (
            <>
              <label className="sr-only" htmlFor="topbar-template-select">
                Sözleşme şablonu seç
              </label>
              <select
                id="topbar-template-select"
                value={doc.templateId}
                onChange={(e) => onSelectTemplate(e.target.value as TemplateId)}
                className="studio-input !h-8 !min-h-0 !w-auto max-w-[148px] !py-1 !text-xs font-medium"
                title="Aktif şablonu değiştir"
              >
                {TEMPLATE_CATALOG.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.shortTitle}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={onCycleStatus}
                title="Sözleşme durumunu değiştir (Taslak → İncelemede → İmzalandı)"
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
                aria-label="Belge yazı tipi seçimi"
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
                  Serif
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
                  Sans
                </button>
              </div>

              <div className="hidden items-center gap-1 md:inline-flex">
                <button
                  type="button"
                  onClick={onUndo}
                  disabled={!canUndo}
                  aria-label="Geri al (Ctrl+Z)"
                  title="Geri al (Ctrl+Z)"
                  className="btn-subtle pressable inline-flex h-8 w-8 items-center justify-center disabled:opacity-40"
                >
                  <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onRedo}
                  disabled={!canRedo}
                  aria-label="Yinele (Ctrl+Y)"
                  title="Yinele (Ctrl+Y)"
                  className="btn-subtle pressable inline-flex h-8 w-8 items-center justify-center disabled:opacity-40"
                >
                  <Redo2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </>
          )}

          <button
            type="button"
            onClick={onOpenAiDrawer}
            className="btn-subtle pressable inline-flex h-8 items-center gap-1.5 px-2.5 text-xs font-semibold whitespace-nowrap"
            title="İsteğe bağlı ücretsiz OpenRouter BYOK madde asistanı"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden 2xl:inline">Madde Asistanı</span>
          </button>

          <button
            type="button"
            onClick={onToggleLowRam}
            aria-pressed={lowRam}
            aria-label={
              lowRam
                ? "Animasyonsuz ve Düşük RAM modu açık, kapatmak için tıklayın"
                : "Animasyonsuz ve Düşük RAM modunu aç"
            }
            title={
              lowRam
                ? "Animasyonsuz / Düşük RAM Modu: Açık"
                : "Animasyonsuz / Düşük RAM Modu: Kapalı"
            }
            className={`btn-subtle pressable inline-flex h-8 w-8 items-center justify-center ${
              lowRam ? "border-[var(--border-strong)] bg-[var(--surface-elevated)]" : ""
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
            aria-label="Temayı değiştir"
            title="Temayı değiştir (Aydınlık / Koyu / Sıcak Kâğıt / Gece)"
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
            <span>A4 PDF İndir</span>
          </button>
        </div>
      </div>
    </header>
  );
}
