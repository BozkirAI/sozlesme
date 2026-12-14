import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  BookmarkPlus,
  Check,
  Coins,
  Download,
  FilePlus2,
  FileText,
  PenTool,
  Plus,
  RefreshCw,
  Shield,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import type {
  ContractDocument,
  CurrencyCode,
  MilestoneItem,
  SavedProfile,
  SealRecord,
  VatMode,
} from "../types/contract";
import {
  recalcMilestonesTotal,
  syncMilestoneAmountsFromTotal,
} from "../lib/templates";
import {
  formatCurrencyTR,
  numberToTurkishCurrencyWords,
} from "../lib/turkishNumber";
import { TURKISH_PROVINCES } from "../lib/provinces";
import {
  deleteProfileFromDb,
  listSavedProfiles,
  saveProfileToDb,
} from "../lib/profileDb";
import { SignaturePadPanel } from "./SignaturePadPanel";
import { IconMorphButton } from "./IconMorphButton";

export type ConfigTabId =
  | "taraflar"
  | "kapsam"
  | "ucret"
  | "koruma"
  | "maddeler"
  | "imza";

const CONFIG_TABS: readonly {
  id: ConfigTabId;
  label: string;
  icon: typeof Users;
}[] = [
  { id: "taraflar", label: "Taraflar", icon: Users },
  { id: "kapsam", label: "Kapsam", icon: FileText },
  { id: "ucret", label: "Ücret", icon: Coins },
  { id: "koruma", label: "Koruma", icon: Shield },
  { id: "maddeler", label: "Maddeler", icon: FilePlus2 },
  { id: "imza", label: "İmza & Mühür", icon: PenTool },
];

interface ContractConfiguratorProps {
  doc: ContractDocument;
  onUpdate: (updater: (prev: ContractDocument) => ContractDocument) => void;
  onSpotlightClause: (clauseKey: string) => void;
  onConfirmSignature: (side: "provider" | "client") => void;
  onSealDocument: () => Promise<void>;
  onDownloadSignedJson: () => void;
  onCaptureBaseline: () => void;
  seal: SealRecord | null;
  isSealing: boolean;
  activeTab: ConfigTabId;
  onChangeTab: (tab: ConfigTabId) => void;
}

export function ContractConfigurator({
  doc,
  onUpdate,
  onSpotlightClause,
  onConfirmSignature,
  onSealDocument,
  onDownloadSignedJson,
  onCaptureBaseline,
  seal,
  isSealing,
  activeTab,
  onChangeTab,
}: ContractConfiguratorProps) {
  const [profiles, setProfiles] = useState<SavedProfile[]>([]);
  const [profileSavedFlash, setProfileSavedFlash] = useState(false);
  const [baselineFlash, setBaselineFlash] = useState(false);
  const [jsonFlash, setJsonFlash] = useState(false);

  // Sliding pill measurement for shared CSS linear() spring indicator
  const tabListRef = useRef<HTMLDivElement | null>(null);
  const tabButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [pillTransform, setPillTransform] = useState<{
    x: number;
    width: number;
    ready: boolean;
  }>({ x: 0, width: 0, ready: false });

  useLayoutEffect(() => {
    const measure = () => {
      const btn = tabButtonRefs.current[activeTab];
      const container = tabListRef.current;
      if (!btn || !container) return;
      const bRect = btn.getBoundingClientRect();
      const cRect = container.getBoundingClientRect();
      setPillTransform({
        x: bRect.left - cRect.left + container.scrollLeft,
        width: bRect.width,
        ready: true,
      });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [activeTab]);

  useEffect(() => {
    void listSavedProfiles().then(setProfiles);
  }, []);

  const handleSaveProviderProfile = async () => {
    const label = doc.provider.fullName.trim() || "Kayıtlı Firma Profili";
    const profile: SavedProfile = {
      id: `prof-${label.toLocaleLowerCase("tr-TR").replace(/[^a-z0-9ğüşöçı]+/g, "-")}`,
      label,
      party: structuredClone(doc.provider),
      signatureDataUrl: doc.providerSignature.dataUrl,
      stampDataUrl: doc.providerSignature.stampDataUrl,
      savedAt: new Date().toISOString(),
    };
    await saveProfileToDb(profile);
    const updated = await listSavedProfiles();
    setProfiles(updated);
    setProfileSavedFlash(true);
    window.setTimeout(() => setProfileSavedFlash(false), 1600);
  };

  const handleApplyProfile = (profile: SavedProfile) => {
    onUpdate((prev) => ({
      ...prev,
      provider: {
        ...profile.party,
        roleLabel: prev.provider.roleLabel,
      },
      providerSignature: {
        ...prev.providerSignature,
        dataUrl: profile.signatureDataUrl ?? prev.providerSignature.dataUrl,
        stampDataUrl: profile.stampDataUrl ?? prev.providerSignature.stampDataUrl,
      },
    }));
    onSpotlightClause("parties");
  };

  const handleDeleteProfile = async (id: string) => {
    await deleteProfileFromDb(id);
    setProfiles(await listSavedProfiles());
  };

  const milestoneSum = recalcMilestonesTotal(doc.milestones);
  const milestonePercentSum = doc.milestones.reduce((s, m) => s + m.percent, 0);
  const hasMilestoneMismatch =
    doc.milestones.length > 0 && Math.abs(milestoneSum - doc.totalAmount) > 0.5;

  const updateMilestone = (idx: number, patch: Partial<MilestoneItem>) => {
    onUpdate((prev) => {
      const nextList = prev.milestones.map((item, i) =>
        i === idx ? { ...item, ...patch } : item
      );
      return { ...prev, milestones: nextList };
    });
    onSpotlightClause("payment");
  };

  return (
    <section
      aria-label="Sözleşme yapılandırıcı"
      className="no-print flex h-full min-w-0 flex-col border-r border-[var(--border-hairline)] bg-[var(--surface-page)]"
    >
      {/* Tab Strip with Shared Sliding Spring Pill */}
      <div className="border-b border-[var(--border-hairline)] bg-[var(--surface-page)] px-3 py-2.5">
        <div
          ref={tabListRef}
          role="tablist"
          aria-label="Sözleşme bölümleri"
          className="thin-scroll relative flex items-center gap-1 overflow-x-auto rounded-[var(--radius-control)] border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-[3px]"
        >
          {pillTransform.ready && (
            <span
              aria-hidden="true"
              className="tab-pill-indicator"
              style={{
                width: `${pillTransform.width}px`,
                transform: `translateX(${pillTransform.x}px)`,
              }}
            />
          )}
          {CONFIG_TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                ref={(el) => {
                  tabButtonRefs.current[t.id] = el;
                }}
                type="button"
                role="tab"
                id={`tab-${t.id}`}
                aria-selected={active}
                aria-controls={`panel-${t.id}`}
                onClick={() => onChangeTab(t.id)}
                className={`relative z-10 inline-flex shrink-0 items-center gap-1.5 rounded-[6px] px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors duration-150 ${
                  active
                    ? "text-[var(--inv-ink)]"
                    : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Tab Body */}
      <div className="thin-scroll flex-1 overflow-y-auto p-4 sm:p-5">
        {/* TAB 1: TARAFLAR */}
        {activeTab === "taraflar" && (
          <div
            id="panel-taraflar"
            role="tabpanel"
            aria-labelledby="tab-taraflar"
            className="space-y-5"
          >
            {/* Saved IndexedDB Profiles */}
            <div className="rounded-[var(--radius-card)] border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-xs font-bold text-[var(--ink-primary)]">
                    Kayıtlı Firma / Kişi Profili (IndexedDB)
                  </h2>
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    Kendi bilgilerinizi yalnızca bu cihaza kaydedin; yeni sözleşmelerde tek tıkla doldurun.
                  </p>
                </div>
                <IconMorphButton
                  active={profileSavedFlash}
                  defaultIcon={<BookmarkPlus className="h-3.5 w-3.5" />}
                  activeIcon={<Check className="h-3.5 w-3.5" />}
                  defaultLabel="Profilimi Kaydet"
                  activeLabel="Cihaza Kaydedildi"
                  onClick={() => void handleSaveProviderProfile()}
                  className="btn-outline px-2.5 py-1.5 text-xs font-semibold"
                />
              </div>

              {profiles.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {profiles.map((p) => (
                    <div
                      key={p.id}
                      className="inline-flex items-center gap-1 rounded-[var(--radius-control)] border border-[var(--border-hairline)] bg-[var(--surface-page)] px-2.5 py-1 text-xs"
                    >
                      <button
                        type="button"
                        onClick={() => handleApplyProfile(p)}
                        className="font-semibold text-[var(--ink-primary)] hover:underline"
                      >
                        {p.label}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteProfile(p.id)}
                        aria-label={`${p.label} profilini sil`}
                        className="ml-1 text-[var(--ink-muted)] hover:text-[var(--status-danger-ink)]"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Provider Party */}
            <fieldset className="surface-card space-y-3 p-4">
              <legend className="px-1 text-xs font-bold tracking-wide text-[var(--ink-primary)] uppercase">
                {doc.provider.roleLabel}
              </legend>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="provider-fullname"
                    className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]"
                  >
                    Ad Soyad / Şirket Unvanı
                  </label>
                  <input
                    id="provider-fullname"
                    type="text"
                    value={doc.provider.fullName}
                    onChange={(e) => {
                      const val = e.target.value;
                      onUpdate((p) => ({
                        ...p,
                        provider: { ...p.provider, fullName: val },
                      }));
                      onSpotlightClause("parties");
                    }}
                    className="studio-input"
                  />
                </div>
                <div>
                  <label
                    htmlFor="provider-taxid"
                    className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]"
                  >
                    TCKN / VKN
                  </label>
                  <input
                    id="provider-taxid"
                    type="text"
                    value={doc.provider.taxId}
                    onChange={(e) => {
                      const val = e.target.value;
                      onUpdate((p) => ({
                        ...p,
                        provider: { ...p.provider, taxId: val },
                      }));
                      onSpotlightClause("parties");
                    }}
                    className="studio-input font-mono-code tabular-nums"
                  />
                </div>
                <div>
                  <label
                    htmlFor="provider-taxoffice"
                    className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]"
                  >
                    Vergi Dairesi
                  </label>
                  <input
                    id="provider-taxoffice"
                    type="text"
                    value={doc.provider.taxOffice}
                    onChange={(e) => {
                      const val = e.target.value;
                      onUpdate((p) => ({
                        ...p,
                        provider: { ...p.provider, taxOffice: val },
                      }));
                      onSpotlightClause("parties");
                    }}
                    className="studio-input"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="provider-address"
                    className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]"
                  >
                    Tebligat Adresi
                  </label>
                  <input
                    id="provider-address"
                    type="text"
                    value={doc.provider.address}
                    onChange={(e) => {
                      const val = e.target.value;
                      onUpdate((p) => ({
                        ...p,
                        provider: { ...p.provider, address: val },
                      }));
                      onSpotlightClause("parties");
                    }}
                    className="studio-input"
                  />
                </div>
                <div>
                  <label
                    htmlFor="provider-email"
                    className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]"
                  >
                    E-posta
                  </label>
                  <input
                    id="provider-email"
                    type="email"
                    value={doc.provider.email}
                    onChange={(e) => {
                      const val = e.target.value;
                      onUpdate((p) => ({
                        ...p,
                        provider: { ...p.provider, email: val },
                      }));
                      onSpotlightClause("parties");
                    }}
                    className="studio-input"
                  />
                </div>
                <div>
                  <label
                    htmlFor="provider-rep"
                    className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]"
                  >
                    Yetkili Kişi
                  </label>
                  <input
                    id="provider-rep"
                    type="text"
                    value={doc.provider.representative}
                    onChange={(e) => {
                      const val = e.target.value;
                      onUpdate((p) => ({
                        ...p,
                        provider: { ...p.provider, representative: val },
                      }));
                      onSpotlightClause("parties");
                    }}
                    className="studio-input"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="provider-iban"
                    className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]"
                  >
                    IBAN (Ödeme Hesabı)
                  </label>
                  <input
                    id="provider-iban"
                    type="text"
                    value={doc.provider.iban}
                    onChange={(e) => {
                      const val = e.target.value;
                      onUpdate((p) => ({
                        ...p,
                        provider: { ...p.provider, iban: val },
                      }));
                      onSpotlightClause("payment");
                    }}
                    placeholder="TR00 0000 0000 0000 0000 0000 00"
                    className="studio-input font-mono-code tabular-nums"
                  />
                </div>
              </div>
            </fieldset>

            {/* Client Party */}
            <fieldset className="surface-card space-y-3 p-4">
              <legend className="px-1 text-xs font-bold tracking-wide text-[var(--ink-primary)] uppercase">
                {doc.client.roleLabel}
              </legend>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="client-fullname"
                    className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]"
                  >
                    Ad Soyad / Kurum Unvanı
                  </label>
                  <input
                    id="client-fullname"
                    type="text"
                    value={doc.client.fullName}
                    onChange={(e) => {
                      const val = e.target.value;
                      onUpdate((p) => ({
                        ...p,
                        client: { ...p.client, fullName: val },
                      }));
                      onSpotlightClause("parties");
                    }}
                    className="studio-input"
                  />
                </div>
                <div>
                  <label
                    htmlFor="client-taxid"
                    className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]"
                  >
                    TCKN / VKN
                  </label>
                  <input
                    id="client-taxid"
                    type="text"
                    value={doc.client.taxId}
                    onChange={(e) => {
                      const val = e.target.value;
                      onUpdate((p) => ({
                        ...p,
                        client: { ...p.client, taxId: val },
                      }));
                      onSpotlightClause("parties");
                    }}
                    className="studio-input font-mono-code tabular-nums"
                  />
                </div>
                <div>
                  <label
                    htmlFor="client-taxoffice"
                    className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]"
                  >
                    Vergi Dairesi
                  </label>
                  <input
                    id="client-taxoffice"
                    type="text"
                    value={doc.client.taxOffice}
                    onChange={(e) => {
                      const val = e.target.value;
                      onUpdate((p) => ({
                        ...p,
                        client: { ...p.client, taxOffice: val },
                      }));
                      onSpotlightClause("parties");
                    }}
                    className="studio-input"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="client-address"
                    className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]"
                  >
                    Tebligat Adresi
                  </label>
                  <input
                    id="client-address"
                    type="text"
                    value={doc.client.address}
                    onChange={(e) => {
                      const val = e.target.value;
                      onUpdate((p) => ({
                        ...p,
                        client: { ...p.client, address: val },
                      }));
                      onSpotlightClause("parties");
                    }}
                    className="studio-input"
                  />
                </div>
                <div>
                  <label
                    htmlFor="client-email"
                    className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]"
                  >
                    E-posta
                  </label>
                  <input
                    id="client-email"
                    type="email"
                    value={doc.client.email}
                    onChange={(e) => {
                      const val = e.target.value;
                      onUpdate((p) => ({
                        ...p,
                        client: { ...p.client, email: val },
                      }));
                      onSpotlightClause("parties");
                    }}
                    className="studio-input"
                  />
                </div>
                <div>
                  <label
                    htmlFor="client-rep"
                    className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]"
                  >
                    Yetkili Kişi
                  </label>
                  <input
                    id="client-rep"
                    type="text"
                    value={doc.client.representative}
                    onChange={(e) => {
                      const val = e.target.value;
                      onUpdate((p) => ({
                        ...p,
                        client: { ...p.client, representative: val },
                      }));
                      onSpotlightClause("parties");
                    }}
                    className="studio-input"
                  />
                </div>
              </div>
            </fieldset>
          </div>
        )}

        {/* TAB 2: KAPSAM */}
        {activeTab === "kapsam" && (
          <div
            id="panel-kapsam"
            role="tabpanel"
            aria-labelledby="tab-kapsam"
            className="space-y-4"
          >
            <div className="surface-card space-y-3 p-4">
              <div>
                <label
                  htmlFor="doc-title"
                  className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]"
                >
                  Belge Başlığı
                </label>
                <input
                  id="doc-title"
                  type="text"
                  value={doc.title}
                  onChange={(e) => {
                    const val = e.target.value;
                    onUpdate((p) => ({ ...p, title: val }));
                    onSpotlightClause("parties");
                  }}
                  className="studio-input font-semibold"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="doc-ref"
                    className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]"
                  >
                    Belge Referans No
                  </label>
                  <input
                    id="doc-ref"
                    type="text"
                    value={doc.referenceNo}
                    onChange={(e) => {
                      const val = e.target.value;
                      onUpdate((p) => ({ ...p, referenceNo: val }));
                    }}
                    className="studio-input font-mono-code tabular-nums"
                  />
                </div>
                <div>
                  <label
                    htmlFor="doc-date"
                    className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]"
                  >
                    Sözleşme Tarihi
                  </label>
                  <input
                    id="doc-date"
                    type="date"
                    value={doc.contractDate}
                    onChange={(e) => {
                      const val = e.target.value;
                      onUpdate((p) => ({ ...p, contractDate: val }));
                      onSpotlightClause("parties");
                    }}
                    className="studio-input tabular-nums"
                  />
                </div>
                <div>
                  <label
                    htmlFor="start-date"
                    className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]"
                  >
                    Başlangıç Tarihi
                  </label>
                  <input
                    id="start-date"
                    type="date"
                    value={doc.startDate}
                    onChange={(e) => {
                      const val = e.target.value;
                      onUpdate((p) => ({ ...p, startDate: val }));
                      onSpotlightClause("scope");
                    }}
                    className="studio-input tabular-nums"
                  />
                </div>
                <div>
                  <label
                    htmlFor="delivery-date"
                    className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]"
                  >
                    Teslim / Bitiş Tarihi
                  </label>
                  <input
                    id="delivery-date"
                    type="date"
                    value={doc.deliveryDate}
                    onChange={(e) => {
                      const val = e.target.value;
                      onUpdate((p) => ({ ...p, deliveryDate: val }));
                      onSpotlightClause("scope");
                    }}
                    className="studio-input tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="project-name"
                  className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]"
                >
                  Proje / İş Adı
                </label>
                <input
                  id="project-name"
                  type="text"
                  value={doc.projectName}
                  onChange={(e) => {
                    const val = e.target.value;
                    onUpdate((p) => ({ ...p, projectName: val }));
                    onSpotlightClause("scope");
                  }}
                  className="studio-input"
                />
              </div>

              <div>
                <label
                  htmlFor="scope-summary"
                  className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]"
                >
                  Konu ve İş Özeti
                </label>
                <textarea
                  id="scope-summary"
                  rows={3}
                  value={doc.scopeSummary}
                  onChange={(e) => {
                    const val = e.target.value;
                    onUpdate((p) => ({ ...p, scopeSummary: val }));
                    onSpotlightClause("scope");
                  }}
                  className="studio-input resize-y"
                />
              </div>
            </div>

            {/* Deliverables */}
            <div className="surface-card space-y-2.5 p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-[var(--ink-primary)] uppercase">
                  Teslimat Kalemleri
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    onUpdate((p) => ({
                      ...p,
                      deliverables: [...p.deliverables, "Yeni teslimat kalemi"],
                    }));
                    onSpotlightClause("scope");
                  }}
                  className="btn-subtle pressable inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Kalem Ekle
                </button>
              </div>
              <div className="space-y-2">
                {doc.deliverables.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="font-mono-code w-5 shrink-0 text-xs text-[var(--ink-muted)]">
                      {String.fromCharCode(97 + (idx % 26))})
                    </span>
                    <input
                      type="text"
                      value={item}
                      aria-label={`Teslimat kalemi ${idx + 1}`}
                      onChange={(e) => {
                        const val = e.target.value;
                        onUpdate((p) => ({
                          ...p,
                          deliverables: p.deliverables.map((d, i) =>
                            i === idx ? val : d
                          ),
                        }));
                        onSpotlightClause("scope");
                      }}
                      className="studio-input"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        onUpdate((p) => ({
                          ...p,
                          deliverables: p.deliverables.filter(
                            (_, i) => i !== idx
                          ),
                        }));
                        onSpotlightClause("scope");
                      }}
                      aria-label={`Teslimat kalemi ${idx + 1} sil`}
                      className="btn-subtle pressable inline-flex h-9 w-9 shrink-0 items-center justify-center text-[var(--ink-muted)] hover:text-[var(--status-danger-ink)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: ÜCRET */}
        {activeTab === "ucret" && (
          <div
            id="panel-ucret"
            role="tabpanel"
            aria-labelledby="tab-ucret"
            className="space-y-4"
          >
            <div className="surface-card space-y-3 p-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="total-amount"
                    className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]"
                  >
                    Toplam Bedel
                  </label>
                  <input
                    id="total-amount"
                    type="number"
                    min={0}
                    step={100}
                    value={doc.totalAmount}
                    onChange={(e) => {
                      const val = Math.max(0, Number(e.target.value) || 0);
                      onUpdate((p) => ({
                        ...p,
                        totalAmount: val,
                        milestones: syncMilestoneAmountsFromTotal(
                          p.milestones,
                          val
                        ),
                      }));
                      onSpotlightClause("payment");
                    }}
                    className="studio-input font-mono-code tabular-nums font-semibold"
                  />
                </div>
                <div>
                  <label
                    htmlFor="currency-select"
                    className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]"
                  >
                    Para Birimi
                  </label>
                  <select
                    id="currency-select"
                    value={doc.currency}
                    onChange={(e) => {
                      const val = e.target.value as CurrencyCode;
                      onUpdate((p) => ({ ...p, currency: val }));
                      onSpotlightClause("payment");
                    }}
                    className="studio-input"
                  >
                    <option value="TRY">TRY (Türk Lirası)</option>
                    <option value="USD">USD (Amerikan Doları)</option>
                    <option value="EUR">EUR (Avro)</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="vat-mode"
                    className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]"
                  >
                    KDV Durumu
                  </label>
                  <select
                    id="vat-mode"
                    value={doc.vatMode}
                    onChange={(e) => {
                      const val = e.target.value as VatMode;
                      onUpdate((p) => ({ ...p, vatMode: val }));
                      onSpotlightClause("payment");
                    }}
                    className="studio-input"
                  >
                    <option value="haric">KDV Hariç</option>
                    <option value="dahil">KDV Dahil</option>
                    <option value="muaf">KDV Muaf / İstisna</option>
                  </select>
                </div>
              </div>

              <div className="rounded-[var(--radius-control)] border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-3">
                <div className="text-[11px] font-semibold text-[var(--ink-muted)] uppercase">
                  Otomatik Türkçe Yazıyla Tutar
                </div>
                <div className="mt-1 font-mono-code tabular-nums text-sm font-bold text-[var(--ink-primary)]">
                  {formatCurrencyTR(doc.totalAmount, doc.currency)}
                </div>
                <div className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                  Yalnız {numberToTurkishCurrencyWords(doc.totalAmount, doc.currency)}
                </div>
              </div>
            </div>

            {/* Milestone Payment Table */}
            <div className="surface-card space-y-3 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-bold text-[var(--ink-primary)] uppercase">
                    Ön Ödeme ve Aşamalı (Milestone) Takvim
                  </h3>
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    Toplam Oran: <span className="tabular-nums font-semibold">%{milestonePercentSum}</span> • Aşama Toplamı:{" "}
                    <span className="font-mono-code tabular-nums font-semibold">
                      {formatCurrencyTR(milestoneSum, doc.currency)}
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  {hasMilestoneMismatch && (
                    <button
                      type="button"
                      onClick={() => {
                        onUpdate((p) => ({
                          ...p,
                          milestones: syncMilestoneAmountsFromTotal(
                            p.milestones,
                            p.totalAmount
                          ),
                        }));
                        onSpotlightClause("payment");
                      }}
                      className="btn-outline pressable inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold"
                    >
                      <RefreshCw className="h-3 w-3" aria-hidden="true" />
                      Toplama Eşitle
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      onUpdate((p) => ({
                        ...p,
                        milestones: [
                          ...p.milestones,
                          {
                            id: `ms-${Date.now()}`,
                            title: `Aşama ${p.milestones.length + 1}`,
                            percent: 0,
                            amount: 0,
                            dueCondition: "İlgili teslimat onayı ile birlikte",
                          },
                        ],
                      }));
                      onSpotlightClause("payment");
                    }}
                    className="btn-subtle pressable inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Aşama Ekle
                  </button>
                </div>
              </div>

              {doc.milestones.length === 0 ? (
                <p className="rounded-[var(--radius-control)] border border-dashed border-[var(--border-hairline)] p-3 text-xs text-[var(--ink-muted)]">
                  Bu şablonda ödeme takvimi bulunmuyor. İsterseniz yukarıdan aşama ekleyebilirsiniz.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {doc.milestones.map((m, idx) => (
                    <div
                      key={m.id}
                      className="rounded-[var(--radius-control)] border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-3"
                    >
                      <div className="grid grid-cols-12 gap-2">
                        <div className="col-span-12 sm:col-span-6">
                          <label className="mb-1 block text-[11px] text-[var(--ink-muted)]">
                            Aşama Adı
                          </label>
                          <input
                            type="text"
                            value={m.title}
                            onChange={(e) =>
                              updateMilestone(idx, { title: e.target.value })
                            }
                            className="studio-input !h-8 !min-h-0 !text-xs"
                          />
                        </div>
                        <div className="col-span-4 sm:col-span-2">
                          <label className="mb-1 block text-[11px] text-[var(--ink-muted)]">
                            Oran (%)
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={m.percent}
                            onChange={(e) => {
                              const pct = Math.max(0, Math.min(100, Number(e.target.value) || 0));
                              const amt = Math.round(((doc.totalAmount * pct) / 100) * 100) / 100;
                              updateMilestone(idx, { percent: pct, amount: amt });
                            }}
                            className="studio-input font-mono-code tabular-nums !h-8 !min-h-0 !text-xs"
                          />
                        </div>
                        <div className="col-span-6 sm:col-span-3">
                          <label className="mb-1 block text-[11px] text-[var(--ink-muted)]">
                            Tutar ({doc.currency})
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={m.amount}
                            onChange={(e) =>
                              updateMilestone(idx, {
                                amount: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                            className="studio-input font-mono-code tabular-nums !h-8 !min-h-0 !text-xs"
                          />
                        </div>
                        <div className="col-span-2 flex items-end justify-end sm:col-span-1">
                          <button
                            type="button"
                            onClick={() => {
                              onUpdate((p) => ({
                                ...p,
                                milestones: p.milestones.filter(
                                  (_, i) => i !== idx
                                ),
                              }));
                              onSpotlightClause("payment");
                            }}
                            aria-label={`${m.title} aşamasını sil`}
                            className="btn-subtle pressable inline-flex h-8 w-8 items-center justify-center text-[var(--ink-muted)] hover:text-[var(--status-danger-ink)]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                        <div className="col-span-12">
                          <label className="mb-1 block text-[11px] text-[var(--ink-muted)]">
                            Ödeme Koşulu / Vade
                          </label>
                          <input
                            type="text"
                            value={m.dueCondition}
                            onChange={(e) =>
                              updateMilestone(idx, {
                                dueCondition: e.target.value,
                              })
                            }
                            className="studio-input !h-8 !min-h-0 !text-xs"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: KORUMA MADDELERİ */}
        {activeTab === "koruma" && (
          <div
            id="panel-koruma"
            role="tabpanel"
            aria-labelledby="tab-koruma"
            className="space-y-3"
          >
            <p className="text-xs text-[var(--ink-secondary)]">
              Aşağıdaki hukuki koruma modüllerini açıp kapattığınızda sağdaki A4 sözleşmesinde
              maddeler FLIP animasyonuyla yerleşir ve tüm madde numaraları anında yeniden sayılır.
            </p>

            {/* 1. IP Transfer */}
            <ProtectionSwitchCard
              title="Fikri Mülkiyet ve Kaynak Kod Devri"
              description="5846 sayılı FSEK kapsamında kaynak kod ve tasarım haklarının devir zamanını belirler."
              checked={doc.protections.ipTransfer.enabled}
              onToggle={(enabled) => {
                onUpdate((p) => ({
                  ...p,
                  protections: {
                    ...p.protections,
                    ipTransfer: { ...p.protections.ipTransfer, enabled },
                  },
                }));
                if (enabled) onSpotlightClause("prot-ip");
              }}
            >
              <label className="mb-1 block text-[11px] font-medium text-[var(--ink-secondary)]">
                Hakların Devir Zamanı
              </label>
              <select
                value={doc.protections.ipTransfer.timing}
                onChange={(e) => {
                  const timing = e.target.value as "full-payment" | "delivery";
                  onUpdate((p) => ({
                    ...p,
                    protections: {
                      ...p.protections,
                      ipTransfer: { ...p.protections.ipTransfer, timing },
                    },
                  }));
                  onSpotlightClause("prot-ip");
                }}
                className="studio-input !h-8 !min-h-0 !text-xs"
              >
                <option value="full-payment">Tam Ödeme Sonrası Devir (Önerilen)</option>
                <option value="delivery">Fiili Teslim Anında Devir</option>
              </select>
            </ProtectionSwitchCard>

            {/* 2. Revision Limit */}
            <ProtectionSwitchCard
              title="Ücretsiz Revizyon Turu Sınırı"
              description="Sınırsız revizyon döngüsünü önler; aşan taleplerin ek ücretini netleştirir."
              checked={doc.protections.revisionLimit.enabled}
              onToggle={(enabled) => {
                onUpdate((p) => ({
                  ...p,
                  protections: {
                    ...p.protections,
                    revisionLimit: { ...p.protections.revisionLimit, enabled },
                  },
                }));
                if (enabled) onSpotlightClause("prot-revision");
              }}
            >
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-[11px] text-[var(--ink-secondary)]">
                    Ücretsiz Revizyon Turu
                  </label>
                  <select
                    value={doc.protections.revisionLimit.freeRounds}
                    onChange={(e) => {
                      const freeRounds = Number(e.target.value);
                      onUpdate((p) => ({
                        ...p,
                        protections: {
                          ...p.protections,
                          revisionLimit: {
                            ...p.protections.revisionLimit,
                            freeRounds,
                          },
                        },
                      }));
                      onSpotlightClause("prot-revision");
                    }}
                    className="studio-input tabular-nums !h-8 !min-h-0 !text-xs"
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        {n} Tur
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-[var(--ink-secondary)]">
                    Ek Tur Ücreti ({doc.currency})
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={250}
                    value={doc.protections.revisionLimit.extraRoundFee}
                    onChange={(e) => {
                      const extraRoundFee = Math.max(0, Number(e.target.value) || 0);
                      onUpdate((p) => ({
                        ...p,
                        protections: {
                          ...p.protections,
                          revisionLimit: {
                            ...p.protections.revisionLimit,
                            extraRoundFee,
                          },
                        },
                      }));
                      onSpotlightClause("prot-revision");
                    }}
                    className="studio-input font-mono-code tabular-nums !h-8 !min-h-0 !text-xs"
                  />
                </div>
              </div>
            </ProtectionSwitchCard>

            {/* 3. Confidentiality */}
            <ProtectionSwitchCard
              title="Gizlilik ve Ticari Sır Yükümlülüğü"
              description="Kaynak kod, müşteri verisi ve ticari bilgilerin paylaşımını süre sınırlı yasaklar."
              checked={doc.protections.confidentiality.enabled}
              onToggle={(enabled) => {
                onUpdate((p) => ({
                  ...p,
                  protections: {
                    ...p.protections,
                    confidentiality: {
                      ...p.protections.confidentiality,
                      enabled,
                    },
                  },
                }));
                if (enabled) onSpotlightClause("prot-confidentiality");
              }}
            >
              <label className="mb-1 block text-[11px] text-[var(--ink-secondary)]">
                Sözleşme Sonrası Gizlilik Süresi
              </label>
              <select
                value={doc.protections.confidentiality.years}
                onChange={(e) => {
                  const years = Number(e.target.value);
                  onUpdate((p) => ({
                    ...p,
                    protections: {
                      ...p.protections,
                      confidentiality: {
                        ...p.protections.confidentiality,
                        years,
                      },
                    },
                  }));
                  onSpotlightClause("prot-confidentiality");
                }}
                className="studio-input tabular-nums !h-8 !min-h-0 !text-xs"
              >
                {[1, 2, 3, 5, 10].map((y) => (
                  <option key={y} value={y}>
                    {y} Yıl
                  </option>
                ))}
              </select>
            </ProtectionSwitchCard>

            {/* 4. Non-Compete */}
            <ProtectionSwitchCard
              title="Rekabet Yasağı ve Personel Ayartmama"
              description="Proje ekibi ve münhasır müşterilerin sözleşme dışı yönlendirilmesini önler."
              checked={doc.protections.nonCompete.enabled}
              onToggle={(enabled) => {
                onUpdate((p) => ({
                  ...p,
                  protections: {
                    ...p.protections,
                    nonCompete: { ...p.protections.nonCompete, enabled },
                  },
                }));
                if (enabled) onSpotlightClause("prot-noncompete");
              }}
            >
              <label className="mb-1 block text-[11px] text-[var(--ink-secondary)]">
                Süre (Ay)
              </label>
              <select
                value={doc.protections.nonCompete.months}
                onChange={(e) => {
                  const months = Number(e.target.value);
                  onUpdate((p) => ({
                    ...p,
                    protections: {
                      ...p.protections,
                      nonCompete: { ...p.protections.nonCompete, months },
                    },
                  }));
                  onSpotlightClause("prot-noncompete");
                }}
                className="studio-input tabular-nums !h-8 !min-h-0 !text-xs"
              >
                {[6, 12, 18, 24].map((m) => (
                  <option key={m} value={m}>
                    {m} Ay
                  </option>
                ))}
              </select>
            </ProtectionSwitchCard>

            {/* 5. Late Penalty */}
            <ProtectionSwitchCard
              title="Gecikme Cezası ve Temerrüt"
              description="Vadesi geçen ödeme veya geciken teslimat için üst sınırlı günlük binde oranı ekler."
              checked={doc.protections.latePenalty.enabled}
              onToggle={(enabled) => {
                onUpdate((p) => ({
                  ...p,
                  protections: {
                    ...p.protections,
                    latePenalty: { ...p.protections.latePenalty, enabled },
                  },
                }));
                if (enabled) onSpotlightClause("prot-late-penalty");
              }}
            >
              <label className="mb-1 block text-[11px] text-[var(--ink-secondary)]">
                Günlük Gecikme Oranı (Binde ‰)
              </label>
              <select
                value={doc.protections.latePenalty.dailyPermille}
                onChange={(e) => {
                  const dailyPermille = Number(e.target.value);
                  onUpdate((p) => ({
                    ...p,
                    protections: {
                      ...p.protections,
                      latePenalty: {
                        ...p.protections.latePenalty,
                        dailyPermille,
                      },
                    },
                  }));
                  onSpotlightClause("prot-late-penalty");
                }}
                className="studio-input tabular-nums !h-8 !min-h-0 !text-xs"
              >
                {[1, 2, 3, 5].map((r) => (
                  <option key={r} value={r}>
                    Binde {r} (‰{r})
                  </option>
                ))}
              </select>
            </ProtectionSwitchCard>

            {/* 6. Force Majeure */}
            <ProtectionSwitchCard
              title="Mücbir Sebep"
              description="Afet, yaygın altyapı kesintisi ve kamu kararlarında yükümlülüklerin askıya alınması."
              checked={doc.protections.forceMajeure.enabled}
              onToggle={(enabled) => {
                onUpdate((p) => ({
                  ...p,
                  protections: {
                    ...p.protections,
                    forceMajeure: { enabled },
                  },
                }));
                if (enabled) onSpotlightClause("prot-force-majeure");
              }}
            />

            {/* 7. Termination Notice */}
            <ProtectionSwitchCard
              title="Cayma ve Fesih Bildirim Süresi"
              description="Yazılı fesih bildirim süresini ve tamamlanan aşamaların mahsubunu düzenler."
              checked={doc.protections.terminationNotice.enabled}
              onToggle={(enabled) => {
                onUpdate((p) => ({
                  ...p,
                  protections: {
                    ...p.protections,
                    terminationNotice: {
                      ...p.protections.terminationNotice,
                      enabled,
                    },
                  },
                }));
                if (enabled) onSpotlightClause("prot-termination");
              }}
            >
              <label className="mb-1 block text-[11px] text-[var(--ink-secondary)]">
                Önceden Yazılı Bildirim Süresi
              </label>
              <select
                value={doc.protections.terminationNotice.noticeDays}
                onChange={(e) => {
                  const noticeDays = Number(e.target.value);
                  onUpdate((p) => ({
                    ...p,
                    protections: {
                      ...p.protections,
                      terminationNotice: {
                        ...p.protections.terminationNotice,
                        noticeDays,
                      },
                    },
                  }));
                  onSpotlightClause("prot-termination");
                }}
                className="studio-input tabular-nums !h-8 !min-h-0 !text-xs"
              >
                {[7, 15, 30, 60].map((d) => (
                  <option key={d} value={d}>
                    {d} Gün
                  </option>
                ))}
              </select>
            </ProtectionSwitchCard>

            {/* 8. Jurisdiction Province */}
            <ProtectionSwitchCard
              title="Uyuşmazlık ve Yetkili Mahkeme"
              description="Türkiye Cumhuriyeti kanunları ve seçilen ilin mahkeme/icra dairelerini yetkilendirir."
              checked={doc.protections.jurisdiction.enabled}
              onToggle={(enabled) => {
                onUpdate((p) => ({
                  ...p,
                  protections: {
                    ...p.protections,
                    jurisdiction: { ...p.protections.jurisdiction, enabled },
                  },
                }));
                onSpotlightClause("jurisdiction-final");
              }}
            >
              <label className="mb-1 block text-[11px] text-[var(--ink-secondary)]">
                Yetkili Mahkeme İli (81 İl)
              </label>
              <select
                value={doc.protections.jurisdiction.city}
                onChange={(e) => {
                  const city = e.target.value;
                  onUpdate((p) => ({
                    ...p,
                    protections: {
                      ...p.protections,
                      jurisdiction: { ...p.protections.jurisdiction, city },
                    },
                  }));
                  onSpotlightClause("jurisdiction-final");
                }}
                className="studio-input !h-8 !min-h-0 !text-xs"
              >
                {TURKISH_PROVINCES.map((prov) => (
                  <option key={prov} value={prov}>
                    {prov}
                  </option>
                ))}
              </select>
            </ProtectionSwitchCard>
          </div>
        )}

        {/* TAB 5: ÖZEL MADDELER */}
        {activeTab === "maddeler" && (
          <div
            id="panel-maddeler"
            role="tabpanel"
            aria-labelledby="tab-maddeler"
            className="space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-[var(--ink-primary)]">
                  Özel Maddeler
                </h2>
                <p className="text-xs text-[var(--ink-muted)]">
                  Eklediğiniz maddeler yürürlük maddesinden hemen önce otomatik numaralandırılır.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const id = `c-${Date.now()}`;
                  onUpdate((p) => ({
                    ...p,
                    customClauses: [
                      ...p.customClauses,
                      {
                        id,
                        title: "ÜÇÜNCÜ PARTİ LİSANS VE SUNUCU GİDERLERİ",
                        paragraphs: [
                          "Projenin çalışması için gereken alan adı, bulut sunucu, e-posta servisi ve üçüncü parti API abonelikleri doğrudan Hizmet Alan adına açılır ve Hizmet Alan tarafından karşılanır.",
                        ],
                      },
                    ],
                  }));
                  onSpotlightClause(`custom-${id}`);
                }}
                className="btn-ink pressable inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Özel Madde Ekle
              </button>
            </div>

            {doc.customClauses.length === 0 ? (
              <div className="rounded-[var(--radius-card)] border border-dashed border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-6 text-center">
                <p className="text-sm font-semibold text-[var(--ink-primary)]">
                  Henüz özel madde eklenmedi
                </p>
                <p className="mt-1 text-xs text-[var(--ink-muted)]">
                  Portföy izni, bulut maliyeti, donanım teslimi veya özel SLA koşulu eklemek için yukarıdaki düğmeyi ya da Madde Asistanını kullanın.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {doc.customClauses.map((clause, idx) => (
                  <div key={clause.id} className="surface-card space-y-2.5 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-code text-[11px] font-semibold text-[var(--ink-muted)]">
                        ÖZEL MADDE #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdate((p) => ({
                            ...p,
                            customClauses: p.customClauses.filter(
                              (c) => c.id !== clause.id
                            ),
                          }))
                        }
                        aria-label={`${clause.title} özel maddesini sil`}
                        className="btn-subtle pressable inline-flex items-center gap-1 px-2 py-1 text-xs text-[var(--status-danger-ink)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Sil
                      </button>
                    </div>
                    <input
                      type="text"
                      value={clause.title}
                      aria-label={`Özel madde ${idx + 1} başlığı`}
                      onChange={(e) => {
                        const val = e.target.value;
                        onUpdate((p) => ({
                          ...p,
                          customClauses: p.customClauses.map((c) =>
                            c.id === clause.id ? { ...c, title: val } : c
                          ),
                        }));
                        onSpotlightClause(`custom-${clause.id}`);
                      }}
                      placeholder="Madde başlığı"
                      className="studio-input font-semibold"
                    />
                    <textarea
                      rows={3}
                      value={clause.paragraphs.join("\n")}
                      aria-label={`Özel madde ${idx + 1} metni`}
                      onChange={(e) => {
                        const lines = e.target.value.split("\n");
                        onUpdate((p) => ({
                          ...p,
                          customClauses: p.customClauses.map((c) =>
                            c.id === clause.id ? { ...c, paragraphs: lines } : c
                          ),
                        }));
                        onSpotlightClause(`custom-${clause.id}`);
                      }}
                      placeholder="Her satır ayrı bir alt fıkra (X.1, X.2) olarak dizilir."
                      className="studio-input resize-y"
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Baseline Snapshot for Diff */}
            <div className="rounded-[var(--radius-card)] border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-bold text-[var(--ink-primary)]">
                    Sürüm Karşılaştırma Referansı (İlk Taslak)
                  </h3>
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    Mevcut metni yeni karşılaştırma temeli olarak kaydedin; sonraki müşteri revizelerini Sürüm Farkı sekmesinde izleyin.
                  </p>
                </div>
                <IconMorphButton
                  active={baselineFlash}
                  defaultIcon={<RefreshCw className="h-3.5 w-3.5" />}
                  activeIcon={<Check className="h-3.5 w-3.5" />}
                  defaultLabel="İlk Taslağı Güncelle"
                  activeLabel="Referans Güncellendi"
                  onClick={() => {
                    onCaptureBaseline();
                    setBaselineFlash(true);
                    window.setTimeout(() => setBaselineFlash(false), 1500);
                  }}
                  className="btn-outline px-2.5 py-1.5 text-xs font-semibold"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: İMZA VE KRİPTOGRAFİK MÜHÜR */}
        {activeTab === "imza" && (
          <div
            id="panel-imza"
            role="tabpanel"
            aria-labelledby="tab-imza"
            className="space-y-4"
          >
            <SignaturePadPanel
              partyLabel={doc.provider.roleLabel}
              partyDefaultName={doc.provider.representative || doc.provider.fullName}
              signature={doc.providerSignature}
              onChange={(next) =>
                onUpdate((p) => ({ ...p, providerSignature: next }))
              }
              onConfirmSignature={() => onConfirmSignature("provider")}
            />

            <SignaturePadPanel
              partyLabel={doc.client.roleLabel}
              partyDefaultName={doc.client.representative || doc.client.fullName}
              signature={doc.clientSignature}
              onChange={(next) =>
                onUpdate((p) => ({ ...p, clientSignature: next }))
              }
              onConfirmSignature={() => onConfirmSignature("client")}
            />

            {/* Web Crypto SHA-256 Seal Box */}
            <div className="surface-card border-[var(--border-strong)] p-4">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-control)] bg-[var(--inv-bg)] text-[var(--inv-ink)]">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold text-[var(--ink-primary)]">
                    Web Crypto SHA-256 Belge Bütünlük Mührü
                  </h3>
                  <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                    Sözleşme metni, taraflar, ödeme takvimi ve imzalar tarayıcınızın{" "}
                    <code className="text-[11px]">crypto.subtle.digest</code> motoruyla deterministik
                    olarak özetlenir ve A4 alt bilgisine QR kod ile işlenir.
                  </p>

                  {seal && (
                    <div className="mt-2.5 rounded-[var(--radius-control)] border border-[var(--status-verified-border)] bg-[var(--status-verified-bg)] p-2.5">
                      <div className="text-[11px] font-bold text-[var(--status-verified-ink)]">
                        MÜHÜRLENDİ • {seal.algorithm}
                      </div>
                      <div className="font-mono-code mt-1 break-all text-[11px] text-[var(--status-verified-ink)]">
                        {seal.hash}
                      </div>
                    </div>
                  )}

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void onSealDocument()}
                      disabled={isSealing}
                      className="btn-ink pressable inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold disabled:opacity-50"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {isSealing
                          ? "Mühür Hesaplanıyor..."
                          : seal
                            ? "Belgeyi Yeniden Mühürle"
                            : "Belgeyi Mühürle (SHA-256)"}
                      </span>
                    </button>

                    <IconMorphButton
                      active={jsonFlash}
                      defaultIcon={<Download className="h-3.5 w-3.5" />}
                      activeIcon={<Check className="h-3.5 w-3.5" />}
                      defaultLabel=".bozkirsozlesme.json İndir"
                      activeLabel="Paket İndirildi"
                      onClick={() => {
                        onDownloadSignedJson();
                        setJsonFlash(true);
                        window.setTimeout(() => setJsonFlash(false), 1600);
                      }}
                      className="btn-outline px-3 py-2 text-xs font-semibold"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

interface ProtectionSwitchCardProps {
  title: string;
  description: string;
  checked: boolean;
  onToggle: (next: boolean) => void;
  children?: React.ReactNode;
}

function ProtectionSwitchCard({
  title,
  description,
  checked,
  onToggle,
  children,
}: ProtectionSwitchCardProps) {
  return (
    <div
      className={`surface-card p-3.5 transition-colors ${
        checked ? "border-[var(--border-strong)]" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-sm font-semibold text-[var(--ink-primary)]">
            {title}
          </div>
          <p className="mt-0.5 text-xs text-[var(--ink-muted)]">{description}</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          aria-label={title}
          onClick={() => onToggle(!checked)}
          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors ${
            checked
              ? "border-[var(--inv-bg)] bg-[var(--inv-bg)]"
              : "border-[var(--border-hairline)] bg-[var(--surface-elevated)]"
          }`}
        >
          <span
            className={`inline-block h-4 w-4 rounded-full transition-transform duration-200 ${
              checked
                ? "translate-x-[22px] bg-[var(--inv-ink)]"
                : "translate-x-[3px] bg-[var(--ink-muted)]"
            }`}
          />
        </button>
      </div>
      {checked && children && (
        <div className="mt-3 border-t border-[var(--border-hairline)] pt-2.5">
          {children}
        </div>
      )}
    </div>
  );
}
