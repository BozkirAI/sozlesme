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
  AppLocale,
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
  formatCurrency,
  numberToCurrencyWords,
} from "../lib/turkishNumber";
import { TURKISH_PROVINCES } from "../lib/provinces";
import {
  deleteProfileFromDb,
  listSavedProfiles,
  saveProfileToDb,
} from "../lib/profileDb";
import { getUiStrings } from "../lib/i18n";
import { SignaturePadPanel } from "./SignaturePadPanel";
import { IconMorphButton } from "./IconMorphButton";

export type ConfigTabId =
  | "taraflar"
  | "kapsam"
  | "ucret"
  | "koruma"
  | "maddeler"
  | "imza";

const CONFIG_TAB_ICONS: readonly {
  id: ConfigTabId;
  icon: typeof Users;
}[] = [
  { id: "taraflar", icon: Users },
  { id: "kapsam", icon: FileText },
  { id: "ucret", icon: Coins },
  { id: "koruma", icon: Shield },
  { id: "maddeler", icon: FilePlus2 },
  { id: "imza", icon: PenTool },
];

interface ContractConfiguratorProps {
  locale: AppLocale;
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
  locale,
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
  const t = getUiStrings(locale);
  const docLocale: AppLocale = doc.locale ?? locale;

  const [profiles, setProfiles] = useState<SavedProfile[]>([]);
  const [profileSavedFlash, setProfileSavedFlash] = useState(false);
  const [baselineFlash, setBaselineFlash] = useState(false);
  const [jsonFlash, setJsonFlash] = useState(false);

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
  }, [activeTab, locale]);

  useEffect(() => {
    void listSavedProfiles().then(setProfiles);
  }, []);

  const handleSaveProviderProfile = async () => {
    const label =
      doc.provider.fullName.trim() ||
      (locale === "en" ? "Saved Company Profile" : "Kayıtlı Firma Profili");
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
        stampDataUrl:
          profile.stampDataUrl ?? prev.providerSignature.stampDataUrl,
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
      aria-label={t.config.sectionAria}
      className="no-print flex h-full min-w-0 flex-col border-r border-[var(--border-hairline)] bg-[var(--surface-page)]"
    >
      {/* Tab Strip with Shared Sliding Spring Pill */}
      <div className="border-b border-[var(--border-hairline)] bg-[var(--surface-page)] px-3 py-2.5">
        <div
          ref={tabListRef}
          role="tablist"
          aria-label={t.config.tablistAria}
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
          {CONFIG_TAB_ICONS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabButtonRefs.current[tab.id] = el;
                }}
                type="button"
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={active}
                aria-controls={`panel-${tab.id}`}
                onClick={() => onChangeTab(tab.id)}
                className={`relative z-10 inline-flex shrink-0 items-center gap-1.5 rounded-[6px] px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors duration-150 ${
                  active
                    ? "text-[var(--inv-ink)]"
                    : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t.config.tabs[tab.id]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Tab Body */}
      <div className="thin-scroll flex-1 overflow-y-auto p-4 sm:p-5">
        {/* TAB 1: PARTIES */}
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
                    {t.config.profilesTitle}
                  </h2>
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    {t.config.profilesDesc}
                  </p>
                </div>
                <IconMorphButton
                  active={profileSavedFlash}
                  defaultIcon={<BookmarkPlus className="h-3.5 w-3.5" />}
                  activeIcon={<Check className="h-3.5 w-3.5" />}
                  defaultLabel={t.config.saveProfile}
                  activeLabel={t.config.profileSaved}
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
                        aria-label={t.config.deleteProfileAria(p.label)}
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
                    {t.config.fullNameLabel}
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
                    {t.config.taxIdLabel}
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
                    {t.config.taxOfficeLabel}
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
                    {t.config.addressLabel}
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
                    {t.config.emailLabel}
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
                    {t.config.repLabel}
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
                    {t.config.ibanLabel}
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
                    {t.config.clientFullNameLabel}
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
                    {t.config.taxIdLabel}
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
                    {t.config.taxOfficeLabel}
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
                    {t.config.addressLabel}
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
                    {t.config.emailLabel}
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
                    {t.config.repLabel}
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

        {/* TAB 2: SCOPE */}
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
                  {t.config.docTitleLabel}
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
                    {t.config.refNoLabel}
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
                    {t.config.contractDateLabel}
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
                    {t.config.startDateLabel}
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
                    {t.config.deliveryDateLabel}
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
                  {t.config.projectNameLabel}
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
                  {t.config.scopeSummaryLabel}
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
                  {t.config.deliverablesHeading}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    onUpdate((p) => ({
                      ...p,
                      deliverables: [
                        ...p.deliverables,
                        t.config.newDeliverableDefault,
                      ],
                    }));
                    onSpotlightClause("scope");
                  }}
                  className="btn-subtle pressable inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.config.addDeliverable}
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
                      aria-label={t.config.deliverableItemAria(idx + 1)}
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
                      aria-label={t.config.deleteDeliverableAria(idx + 1)}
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

        {/* TAB 3: FEES & PAYMENT */}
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
                    {t.config.totalAmountLabel}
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
                    {t.config.currencyLabel}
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
                    <option value="TRY">{t.config.currencyTry}</option>
                    <option value="USD">{t.config.currencyUsd}</option>
                    <option value="EUR">{t.config.currencyEur}</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="vat-mode"
                    className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]"
                  >
                    {t.config.vatModeLabel}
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
                    <option value="haric">{t.config.vatExcl}</option>
                    <option value="dahil">{t.config.vatIncl}</option>
                    <option value="muaf">{t.config.vatExempt}</option>
                  </select>
                </div>
              </div>

              <div className="rounded-[var(--radius-control)] border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-3">
                <div className="text-[11px] font-semibold text-[var(--ink-muted)] uppercase">
                  {t.config.amountInWordsHeading}
                </div>
                <div className="mt-1 font-mono-code tabular-nums text-sm font-bold text-[var(--ink-primary)]">
                  {formatCurrency(doc.totalAmount, doc.currency, docLocale)}
                </div>
                <div className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                  {t.config.amountInWordsPrefix}{" "}
                  {numberToCurrencyWords(doc.totalAmount, doc.currency, docLocale)}
                </div>
              </div>
            </div>

            {/* Milestone Payment Table */}
            <div className="surface-card space-y-3 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-bold text-[var(--ink-primary)] uppercase">
                    {t.config.milestonesHeading}
                  </h3>
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    {t.config.milestoneSummaryRatio}{" "}
                    <span className="tabular-nums font-semibold">
                      {locale === "en"
                        ? `${milestonePercentSum}%`
                        : `%${milestonePercentSum}`}
                    </span>{" "}
                    • {t.config.milestoneSummarySum}{" "}
                    <span className="font-mono-code tabular-nums font-semibold">
                      {formatCurrency(milestoneSum, doc.currency, docLocale)}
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
                      {t.config.syncToTotal}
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
                            title: t.config.newMilestoneTitle(
                              p.milestones.length + 1
                            ),
                            percent: 0,
                            amount: 0,
                            dueCondition: t.config.newMilestoneDue,
                          },
                        ],
                      }));
                      onSpotlightClause("payment");
                    }}
                    className="btn-subtle pressable inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.config.addMilestone}
                  </button>
                </div>
              </div>

              {doc.milestones.length === 0 ? (
                <p className="rounded-[var(--radius-control)] border border-dashed border-[var(--border-hairline)] p-3 text-xs text-[var(--ink-muted)]">
                  {t.config.noMilestonesEmpty}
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
                            {t.config.milestoneNameLabel}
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
                            {t.config.milestonePercentLabel}
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={m.percent}
                            onChange={(e) => {
                              const pct = Math.max(
                                0,
                                Math.min(100, Number(e.target.value) || 0)
                              );
                              const amt =
                                Math.round(((doc.totalAmount * pct) / 100) * 100) /
                                100;
                              updateMilestone(idx, { percent: pct, amount: amt });
                            }}
                            className="studio-input font-mono-code tabular-nums !h-8 !min-h-0 !text-xs"
                          />
                        </div>
                        <div className="col-span-6 sm:col-span-3">
                          <label className="mb-1 block text-[11px] text-[var(--ink-muted)]">
                            {t.config.milestoneAmountLabel} ({doc.currency})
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
                            aria-label={t.config.deleteMilestoneAria(m.title)}
                            className="btn-subtle pressable inline-flex h-8 w-8 items-center justify-center text-[var(--ink-muted)] hover:text-[var(--status-danger-ink)]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                        <div className="col-span-12">
                          <label className="mb-1 block text-[11px] text-[var(--ink-muted)]">
                            {t.config.milestoneDueLabel}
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

        {/* TAB 4: PROTECTION MODULES */}
        {activeTab === "koruma" && (
          <div
            id="panel-koruma"
            role="tabpanel"
            aria-labelledby="tab-koruma"
            className="space-y-3"
          >
            <p className="text-xs text-[var(--ink-secondary)]">
              {t.config.protectionsIntro}
            </p>

            {/* 1. IP Transfer */}
            <ProtectionSwitchCard
              title={t.config.prot.ipTitle}
              description={t.config.prot.ipDesc}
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
                {t.config.prot.ipTimingLabel}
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
                <option value="full-payment">{t.config.prot.ipFullPayment}</option>
                <option value="delivery">{t.config.prot.ipDelivery}</option>
              </select>
            </ProtectionSwitchCard>

            {/* 2. Revision Limit */}
            <ProtectionSwitchCard
              title={t.config.prot.revTitle}
              description={t.config.prot.revDesc}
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
                    {t.config.prot.revRoundsLabel}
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
                        {n} {t.config.prot.revRoundsUnit}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-[var(--ink-secondary)]">
                    {t.config.prot.revExtraFeeLabel} ({doc.currency})
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={250}
                    value={doc.protections.revisionLimit.extraRoundFee}
                    onChange={(e) => {
                      const extraRoundFee = Math.max(
                        0,
                        Number(e.target.value) || 0
                      );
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
              title={t.config.prot.confTitle}
              description={t.config.prot.confDesc}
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
                {t.config.prot.confYearsLabel}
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
                    {y} {t.config.prot.confYearsUnit}
                  </option>
                ))}
              </select>
            </ProtectionSwitchCard>

            {/* 4. Non-Compete */}
            <ProtectionSwitchCard
              title={t.config.prot.ncTitle}
              description={t.config.prot.ncDesc}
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
                {t.config.prot.ncMonthsLabel}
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
                    {m} {t.config.prot.ncMonthsUnit}
                  </option>
                ))}
              </select>
            </ProtectionSwitchCard>

            {/* 5. Late Penalty */}
            <ProtectionSwitchCard
              title={t.config.prot.lateTitle}
              description={t.config.prot.lateDesc}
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
                {t.config.prot.lateRateLabel}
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
                    {t.config.prot.lateRatePrefix} {r} (‰{r})
                  </option>
                ))}
              </select>
            </ProtectionSwitchCard>

            {/* 6. Force Majeure */}
            <ProtectionSwitchCard
              title={t.config.prot.fmTitle}
              description={t.config.prot.fmDesc}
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
              title={t.config.prot.termTitle}
              description={t.config.prot.termDesc}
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
                {t.config.prot.termDaysLabel}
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
                    {d} {t.config.prot.termDaysUnit}
                  </option>
                ))}
              </select>
            </ProtectionSwitchCard>

            {/* 8. Jurisdiction Province */}
            <ProtectionSwitchCard
              title={t.config.prot.jurTitle}
              description={t.config.prot.jurDesc}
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
                {t.config.prot.jurCityLabel}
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

        {/* TAB 5: CUSTOM CLAUSES */}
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
                  {t.config.customClausesHeading}
                </h2>
                <p className="text-xs text-[var(--ink-muted)]">
                  {t.config.customClausesDesc}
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
                        title: t.config.defaultCustomTitle,
                        paragraphs: [t.config.defaultCustomBody],
                      },
                    ],
                  }));
                  onSpotlightClause(`custom-${id}`);
                }}
                className="btn-ink pressable inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                {t.config.addCustomClause}
              </button>
            </div>

            {doc.customClauses.length === 0 ? (
              <div className="rounded-[var(--radius-card)] border border-dashed border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-6 text-center">
                <p className="text-sm font-semibold text-[var(--ink-primary)]">
                  {t.config.noCustomClausesTitle}
                </p>
                <p className="mt-1 text-xs text-[var(--ink-muted)]">
                  {t.config.noCustomClausesDesc}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {doc.customClauses.map((clause, idx) => (
                  <div key={clause.id} className="surface-card space-y-2.5 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-code text-[11px] font-semibold text-[var(--ink-muted)]">
                        {t.config.customClauseTag(idx + 1)}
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
                        aria-label={t.config.deleteCustomClauseAria(clause.title)}
                        className="btn-subtle pressable inline-flex items-center gap-1 px-2 py-1 text-xs text-[var(--status-danger-ink)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {t.config.deleteBtn}
                      </button>
                    </div>
                    <input
                      type="text"
                      value={clause.title}
                      aria-label={t.config.customClauseTitleAria(idx + 1)}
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
                      placeholder={t.config.customClauseTitlePlaceholder}
                      className="studio-input font-semibold"
                    />
                    <textarea
                      rows={3}
                      value={clause.paragraphs.join("\n")}
                      aria-label={t.config.customClauseBodyAria(idx + 1)}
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
                      placeholder={t.config.customClauseBodyPlaceholder}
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
                    {t.config.baselineHeading}
                  </h3>
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    {t.config.baselineDesc}
                  </p>
                </div>
                <IconMorphButton
                  active={baselineFlash}
                  defaultIcon={<RefreshCw className="h-3.5 w-3.5" />}
                  activeIcon={<Check className="h-3.5 w-3.5" />}
                  defaultLabel={t.config.updateBaseline}
                  activeLabel={t.config.baselineUpdated}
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

        {/* TAB 6: SIGNATURES & CRYPTOGRAPHIC SEAL */}
        {activeTab === "imza" && (
          <div
            id="panel-imza"
            role="tabpanel"
            aria-labelledby="tab-imza"
            className="space-y-4"
          >
            <SignaturePadPanel
              locale={locale}
              partyLabel={doc.provider.roleLabel}
              partyDefaultName={
                doc.provider.representative || doc.provider.fullName
              }
              signature={doc.providerSignature}
              onChange={(next) =>
                onUpdate((p) => ({ ...p, providerSignature: next }))
              }
              onConfirmSignature={() => onConfirmSignature("provider")}
            />

            <SignaturePadPanel
              locale={locale}
              partyLabel={doc.client.roleLabel}
              partyDefaultName={
                doc.client.representative || doc.client.fullName
              }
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
                    {t.config.sealHeading}
                  </h3>
                  <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                    {t.config.sealDescBefore}{" "}
                    <code className="text-[11px]">crypto.subtle.digest</code>{" "}
                    {t.config.sealDescAfter}
                  </p>

                  {seal && (
                    <div className="mt-2.5 rounded-[var(--radius-control)] border border-[var(--status-verified-border)] bg-[var(--status-verified-bg)] p-2.5">
                      <div className="text-[11px] font-bold text-[var(--status-verified-ink)]">
                        {t.config.sealedBadge} • {seal.algorithm}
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
                          ? t.config.sealingBtn
                          : seal
                            ? t.config.resealBtn
                            : t.config.sealBtn}
                      </span>
                    </button>

                    <IconMorphButton
                      active={jsonFlash}
                      defaultIcon={<Download className="h-3.5 w-3.5" />}
                      activeIcon={<Check className="h-3.5 w-3.5" />}
                      defaultLabel={t.config.downloadJson}
                      activeLabel={t.config.jsonDownloaded}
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
