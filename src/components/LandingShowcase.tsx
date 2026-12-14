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
import type { TemplateId } from "../types/contract";
import { TEMPLATE_CATALOG } from "../lib/templates";

interface LandingShowcaseProps {
  onSelectTemplate: (id: TemplateId) => void;
  onOpenStudio: () => void;
  onOpenVerify: () => void;
  onOpenDiff: () => void;
}

export function LandingShowcase({
  onSelectTemplate,
  onOpenStudio,
  onOpenVerify,
  onOpenDiff,
}: LandingShowcaseProps) {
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
            Sunucusuz ve %100 Çevrimdışı PWA
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-3 py-1">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            Web Crypto SHA-256 Bütünlük Mührü
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-3 py-1">
            MIT Açık Kaynak • Reklamsız ve Filigransız
          </span>
        </div>

        <h1 className="mt-5 max-w-3xl text-3xl font-extrabold tracking-tight text-[var(--ink-primary)] sm:text-5xl sm:leading-[1.08]">
          BozkırEdu Sözleşme ve Resmi Tutanak Stüdyosu
        </h1>

        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[var(--ink-secondary)] sm:text-lg">
          Yazılımcılar, tasarımcılar, serbest çalışanlar ve kurumlar için tarayıcıda çalışan
          dinamik maddeli sözleşme stüdyosu. Çift taraflı el yazısı imza ekleyin, belgeyi
          SHA-256 ile mühürleyin ve filigransız vektörel A4 PDF alın.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onOpenStudio}
            className="btn-ink pressable inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold"
          >
            <span>Stüdyoyu Aç</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onOpenVerify}
            className="btn-outline pressable inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Belge Doğrula (SHA-256)</span>
          </button>
          <button
            type="button"
            onClick={onOpenDiff}
            className="btn-subtle pressable inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold"
          >
            <GitCompareArrows className="h-4 w-4" aria-hidden="true" />
            <span>Sürüm Farkı İncele</span>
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
              6 Kapsamlı Türkçe Şablon
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">
              Bir şablon seçin; tarafları, ödeme takvimini ve koruma maddelerini canlı A4 kâğıdı
              üzerinde düzenleyin.
            </p>
          </div>
          <span className="font-mono-code text-xs text-[var(--ink-muted)]">
            sozlesme.bozkiredu.org
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {TEMPLATE_CATALOG.map((tpl) => (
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
                  Şablonla Başla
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
        aria-label="Öne çıkan stüdyo özellikleri"
      >
        <div className="surface-card p-5">
          <div className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] bg-[var(--inv-bg)] text-[var(--inv-ink)]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          </div>
          <h3 className="mt-3 text-base font-bold text-[var(--ink-primary)]">
            Web Crypto SHA-256 Mührü ve Doğrulama Kapısı
          </h3>
          <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">
            Sözleşme metni, tutarlar ve imzalar tarayıcınızın yerleşik kriptografi motoruyla
            özetlenir. Sonradan tek bir virgül bile değiştirilse doğrulama kapısı sahteciliği
            yakalar.
          </p>
        </div>

        <div className="surface-card p-5">
          <div className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] bg-[var(--inv-bg)] text-[var(--inv-ink)]">
            <GitCompareArrows className="h-4 w-4" aria-hidden="true" />
          </div>
          <h3 className="mt-3 text-base font-bold text-[var(--ink-primary)]">
            Madde Bazlı Sürüm Farkı (Diff) İnceleyicisi
          </h3>
          <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">
            Müşteri revizesi geldiğinde İlk Taslak ile Güncel Taslak arasındaki eklenen ve silinen
            kelimeleri madde bazında yeşil ve kırmızı vurgularla inceleyin.
          </p>
        </div>

        <div className="surface-card p-5">
          <div className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] bg-[var(--inv-bg)] text-[var(--inv-ink)]">
            <FileSignature className="h-4 w-4" aria-hidden="true" />
          </div>
          <h3 className="mt-3 text-base font-bold text-[var(--ink-primary)]">
            Çift Taraflı El Yazısı İmza ve Vektörel A4 PDF
          </h3>
          <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">
            Hız duyarlı Bézier mürekkep çizimi, kaligrafik imza ve PNG firma kaşesi ekleyin;
            sayfa kırılımı korumalı, QR kodlu ve filigransız A4 çıktı alın.
          </p>
        </div>
      </section>

      {/* Transparent Legal Notice */}
      <aside
        aria-label="Hukuki bilgilendirme"
        className="flex items-start gap-3 rounded-[var(--radius-card)] border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-4 text-xs leading-relaxed text-[var(--ink-secondary)]"
      >
        <Scale className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-primary)]" aria-hidden="true" />
        <div>
          <strong className="font-semibold text-[var(--ink-primary)]">
            Şeffaf Bilgilendirme:
          </strong>{" "}
          Bu platformda sunulan şablonlar genel ticari örnek niteliğindedir ve resmi avukatlık ya
          da hukuk müşavirliği hizmeti yerine geçmez. Yüksek tutarlı veya özel düzenlemeye tabi
          sözleşmelerde yetkili bir hukukçudan görüş almanız önerilir.
        </div>
      </aside>

      {/* Footer */}
      <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-6 text-xs text-[var(--ink-muted)]">
        <div className="flex flex-wrap items-center gap-2">
          <Printer className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            Geliştirici: <strong className="text-[var(--ink-primary)]">Deniz Çınar Güven</strong>{" "}
            (BozkırAI / BozkırEdu × KonPLR) • MIT Lisansı
          </span>
        </div>
        <div className="flex items-center gap-4">
          <a
            href="https://mtal.bozkiredu.org"
            target="_blank"
            rel="noreferrer"
            className="underline decoration-[var(--border-hairline)] underline-offset-4 hover:text-[var(--ink-primary)]"
          >
            BozkırEdu MTAL Kampüsü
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
