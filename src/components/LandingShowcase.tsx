import type { PointerEvent } from "react";
import {
  ArrowRight,
  FileSignature,
  GitCompareArrows,
  Lock,
  Printer,
  Scale,
  ShieldCheck,
  WifiOff,
} from "lucide-react";
import type { AppLocale, TemplateId } from "../types/contract";
import { getTemplateCatalog } from "../lib/templates";
import { getUiStrings } from "../lib/i18n";

interface LandingShowcaseProps {
  locale: AppLocale;
  onSelectTemplate: (id: TemplateId) => void;
  onOpenStudio: () => void;
  onOpenVerify: () => void;
  onOpenDiff: () => void;
}

export function LandingShowcase({
  locale,
  onSelectTemplate,
  onOpenStudio,
  onOpenVerify,
  onOpenDiff,
}: LandingShowcaseProps) {
  const t = getUiStrings(locale);
  const catalog = getTemplateCatalog(locale);

  const handlePointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:py-14">
      {/* Editorial Hero */}
      <section className="border-b border-[var(--border-hairline)] pb-10">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--ink-secondary)]">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-3 py-1">
            <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
            {t.landing.badgeOffline}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-3 py-1">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            {t.landing.badgeCrypto}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-3 py-1">
            {t.landing.badgeLicense}
          </span>
        </div>

        <h1 className="mt-5 max-w-3xl text-3xl font-extrabold tracking-tight text-[var(--ink-primary)] sm:text-5xl sm:leading-[1.08]">
          {t.landing.heroTitle}
        </h1>

        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[var(--ink-secondary)] sm:text-lg">
          {t.landing.heroSubtitle}
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onOpenStudio}
            className="btn-ink pressable inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold"
          >
            <span>{t.landing.ctaOpenStudio}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onOpenVerify}
            className="btn-outline pressable inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>{t.landing.ctaVerify}</span>
          </button>
          <button
            type="button"
            onClick={onOpenDiff}
            className="btn-subtle pressable inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold"
          >
            <GitCompareArrows className="h-4 w-4" aria-hidden="true" />
            <span>{t.landing.ctaDiff}</span>
          </button>
        </div>
      </section>

      {/* 6 Comprehensive Offline Templates */}
      <section className="py-10" aria-labelledby="templates-heading">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2
              id="templates-heading"
              className="text-xl font-bold text-[var(--ink-primary)] sm:text-2xl"
            >
              {t.landing.templatesHeading}
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">
              {t.landing.templatesSubtitle}
            </p>
          </div>
          <span className="font-mono-code text-xs text-[var(--ink-muted)]">
            sozlesme.bozkiredu.org
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {catalog.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => onSelectTemplate(tpl.id)}
              onPointerMove={handlePointerMove}
              className="surface-card spotlight-card pressable group flex flex-col justify-between p-5 text-left"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-[var(--radius-chip)] border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ink-secondary)]">
                    {tpl.category}
                  </span>
                  <span className="font-mono-code tabular-nums text-[11px] text-[var(--ink-muted)]">
                    {tpl.clauseEstimate}
                  </span>
                </div>
                <h3 className="mt-3 text-base font-bold text-[var(--ink-primary)]">
                  {tpl.fullTitle}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {tpl.summary}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[var(--border-hairline)] pt-3 text-xs font-semibold text-[var(--ink-primary)]">
                <span>{tpl.badge}</span>
                <span className="inline-flex items-center gap-1 transition-transform duration-150 group-hover:translate-x-0.5">
                  {t.landing.startWithTemplate}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Signature Capabilities */}
      <section
        className="grid grid-cols-1 gap-4 border-t border-[var(--border-hairline)] py-10 md:grid-cols-3"
        aria-label={t.landing.capabilitiesAria}
      >
        <div className="surface-card p-5">
          <div className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] bg-[var(--inv-bg)] text-[var(--inv-ink)]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          </div>
          <h3 className="mt-3 text-base font-bold text-[var(--ink-primary)]">
            {t.landing.cap1Title}
          </h3>
          <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">
            {t.landing.cap1Desc}
          </p>
        </div>

        <div className="surface-card p-5">
          <div className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] bg-[var(--inv-bg)] text-[var(--inv-ink)]">
            <GitCompareArrows className="h-4 w-4" aria-hidden="true" />
          </div>
          <h3 className="mt-3 text-base font-bold text-[var(--ink-primary)]">
            {t.landing.cap2Title}
          </h3>
          <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">
            {t.landing.cap2Desc}
          </p>
        </div>

        <div className="surface-card p-5">
          <div className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] bg-[var(--inv-bg)] text-[var(--inv-ink)]">
            <FileSignature className="h-4 w-4" aria-hidden="true" />
          </div>
          <h3 className="mt-3 text-base font-bold text-[var(--ink-primary)]">
            {t.landing.cap3Title}
          </h3>
          <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">
            {t.landing.cap3Desc}
          </p>
        </div>
      </section>

      {/* Transparent Legal & BYOK Privacy Notice */}
      <aside
        aria-label={t.landing.disclaimerAria}
        className="flex items-start gap-3 rounded-[var(--radius-card)] border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-4 text-xs leading-relaxed text-[var(--ink-secondary)]"
      >
        <Scale
          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-primary)]"
          aria-hidden="true"
        />
        <div className="space-y-1.5">
          <p className="m-0">
            <strong className="font-semibold text-[var(--ink-primary)]">
              {t.landing.disclaimerLabel}
            </strong>{" "}
            {t.landing.disclaimerBody}
          </p>
          <p className="m-0">
            <strong className="font-semibold text-[var(--ink-primary)]">
              {t.landing.privacyNoteLabel}
            </strong>{" "}
            {t.landing.privacyNoteBody}
          </p>
        </div>
      </aside>

      {/* Footer */}
      <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-6 text-xs text-[var(--ink-muted)]">
        <div className="flex flex-wrap items-center gap-2">
          <Printer className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {t.landing.developerLabel}{" "}
            <strong className="text-[var(--ink-primary)]">
              Deniz Çınar Güven
            </strong>{" "}
            (BozkırAI / BozkırEdu × KonPLR) • {t.landing.licenseShort}
          </span>
        </div>
        <div className="flex items-center gap-4">
          <a
            href="https://mtal.bozkiredu.org"
            target="_blank"
            rel="noreferrer"
            className="underline decoration-[var(--border-hairline)] underline-offset-4 hover:text-[var(--ink-primary)]"
          >
            {t.landing.mtalLink}
          </a>
          <a
            href="https://github.com/BozkirAI/sozlesme"
            target="_blank"
            rel="noreferrer"
            className="underline decoration-[var(--border-hairline)] underline-offset-4 hover:text-[var(--ink-primary)]"
          >
            GitHub / BozkirAI/sozlesme
          </a>
        </div>
      </footer>
    </div>
  );
}
