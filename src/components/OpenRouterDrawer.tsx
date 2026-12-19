import { useEffect, useRef, useState } from "react";
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Plus,
  RefreshCw,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import type {
  AppLocale,
  ContractDocument,
  RenderedClause,
} from "../types/contract";
import {
  buildKeylessPrompt,
  DEFAULT_FREE_MODELS,
  fetchLiveFreeModels,
  readOpenRouterKey,
  readOpenRouterModel,
  runOpenRouterCompletion,
  writeOpenRouterKey,
  writeOpenRouterModel,
  type AssistantTask,
  type FreeModelOption,
} from "../lib/openrouter";
import { getUiStrings } from "../lib/i18n";
import { IconMorphButton } from "./IconMorphButton";

interface OpenRouterDrawerProps {
  locale: AppLocale;
  open: boolean;
  onClose: () => void;
  doc: ContractDocument;
  clauses: RenderedClause[];
  onInsertCustomClause: (title: string, paragraphs: string[]) => void;
}

export function OpenRouterDrawer({
  locale,
  open,
  onClose,
  doc,
  clauses,
  onInsertCustomClause,
}: OpenRouterDrawerProps) {
  const t = getUiStrings(locale);
  const [apiKey, setApiKey] = useState(() => readOpenRouterKey());
  const [showKey, setShowKey] = useState(false);
  const [models, setModels] = useState<FreeModelOption[]>([
    ...DEFAULT_FREE_MODELS,
  ]);
  const [selectedModel, setSelectedModel] = useState(() =>
    readOpenRouterModel()
  );
  const [loadingModels, setLoadingModels] = useState(false);
  const [task, setTask] = useState<AssistantTask>("draft-clause");
  const [userNeed, setUserNeed] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [insertedFlash, setInsertedFlash] = useState(false);

  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const promptText = buildKeylessPrompt(task, doc, clauses, userNeed, locale);

  const handleRefreshModels = async () => {
    setLoadingModels(true);
    setError(null);
    try {
      const fresh = await fetchLiveFreeModels();
      setModels(fresh);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.ai.refreshError);
    } finally {
      setLoadingModels(false);
    }
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(promptText);
      setCopiedPrompt(true);
      window.setTimeout(() => setCopiedPrompt(false), 1600);
    } catch {
      setError(t.ai.copyBlockedError);
    }
  };

  const handleRunModel = async () => {
    if (!apiKey.trim()) {
      setError(t.ai.needKeyError);
      return;
    }
    setRunning(true);
    setError(null);
    try {
      const reply = await runOpenRouterCompletion({
        apiKey: apiKey.trim(),
        model: selectedModel,
        prompt: promptText,
        locale,
      });
      setOutput(reply);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.ai.runError);
    } finally {
      setRunning(false);
    }
  };

  const handleInsertResult = () => {
    if (!output.trim()) return;
    const lines = output
      .split(/\r?\n/)
      .map((l) => l.replace(/^#+\s*/, "").trim())
      .filter(Boolean);
    const title = lines[0]?.slice(0, 90) || t.ai.defaultCustomTitle;
    const paragraphs = lines.length > 1 ? lines.slice(1) : [output.trim()];
    onInsertCustomClause(title, paragraphs);
    setInsertedFlash(true);
    window.setTimeout(() => setInsertedFlash(false), 1500);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="openrouter-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="thin-scroll flex h-full w-full max-w-[460px] flex-col border-l border-[var(--border-hairline)] bg-[var(--surface-page)] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-4 py-3.5">
          <div className="flex items-center gap-2">
            <Sparkles
              className="h-4 w-4 text-[var(--ink-primary)]"
              aria-hidden="true"
            />
            <div>
              <h2
                id="openrouter-drawer-title"
                className="text-sm font-bold text-[var(--ink-primary)]"
              >
                {t.ai.title}
              </h2>
              <p className="text-[11px] text-[var(--ink-muted)]">
                {t.ai.subtitle}
              </p>
            </div>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={t.ai.closeAria}
            className="btn-subtle pressable inline-flex h-8 w-8 items-center justify-center"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="thin-scroll flex-1 space-y-4 overflow-y-auto p-4">
          {/* Task Selector */}
          <div>
            <div className="mb-1.5 text-xs font-semibold text-[var(--ink-secondary)]">
              {t.ai.taskPrompt}
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: "draft-clause", label: t.ai.taskDraft },
                  { id: "plain-summary", label: t.ai.taskSummary },
                  { id: "risk-check", label: t.ai.taskRisk },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTask(item.id)}
                  className={`pressable rounded-[var(--radius-control)] border px-2 py-2 text-xs font-semibold ${
                    task === item.id
                      ? "border-[var(--inv-bg)] bg-[var(--inv-bg)] text-[var(--inv-ink)]"
                      : "border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink-secondary)]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Need / Clause Input */}
          <div>
            <label
              htmlFor="ai-need-input"
              className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]"
            >
              {task === "draft-clause"
                ? t.ai.needLabelDraft
                : task === "plain-summary"
                  ? t.ai.needLabelSummary
                  : t.ai.needLabelRisk}
            </label>
            <textarea
              id="ai-need-input"
              rows={3}
              value={userNeed}
              onChange={(e) => setUserNeed(e.target.value)}
              placeholder={
                task === "draft-clause"
                  ? t.ai.needPlaceholderDraft
                  : t.ai.needPlaceholderSummary
              }
              className="studio-input resize-y"
            />
          </div>

          {/* Keyless Prompt Copy */}
          <div className="rounded-[var(--radius-card)] border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[var(--ink-primary)]">
                {t.ai.keylessTitle}
              </span>
              <IconMorphButton
                active={copiedPrompt}
                defaultIcon={<Copy className="h-3.5 w-3.5" />}
                activeIcon={<Check className="h-3.5 w-3.5" />}
                defaultLabel={t.ai.copyPromptBtn}
                activeLabel={t.ai.copiedPromptBtn}
                onClick={() => void handleCopyPrompt()}
                className="btn-outline px-2.5 py-1 text-xs font-semibold"
              />
            </div>
            <p className="mt-1 text-[11px] text-[var(--ink-muted)]">
              {t.ai.keylessDesc}
            </p>
          </div>

          {/* OpenRouter BYOK Key + Free Model Picker */}
          <div className="surface-card space-y-3 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--ink-primary)]">
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.ai.byokTitle}</span>
            </div>

            <div>
              <label
                htmlFor="openrouter-key"
                className="mb-1 block text-[11px] text-[var(--ink-secondary)]"
              >
                {t.ai.apiKeyLabel}
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="openrouter-key"
                  type={showKey ? "text" : "password"}
                  value={apiKey}
                  onChange={(e) => {
                    setApiKey(e.target.value);
                    writeOpenRouterKey(e.target.value);
                  }}
                  placeholder="sk-or-v1-..."
                  autoComplete="off"
                  className="studio-input font-mono-code !text-xs"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((s) => !s)}
                  aria-label={showKey ? t.ai.hideKeyAria : t.ai.showKeyAria}
                  className="btn-subtle pressable inline-flex h-9 w-9 shrink-0 items-center justify-center"
                >
                  {showKey ? (
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label
                  htmlFor="openrouter-model"
                  className="text-[11px] text-[var(--ink-secondary)]"
                >
                  {t.ai.modelLabel}
                </label>
                <button
                  type="button"
                  onClick={() => void handleRefreshModels()}
                  disabled={loadingModels}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--ink-primary)] underline underline-offset-2 disabled:opacity-50"
                >
                  <RefreshCw
                    className={`h-3 w-3 ${loadingModels ? "animate-spin" : ""}`}
                    aria-hidden="true"
                  />
                  {t.ai.refreshModelsBtn}
                </button>
              </div>
              <select
                id="openrouter-model"
                value={selectedModel}
                onChange={(e) => {
                  setSelectedModel(e.target.value);
                  writeOpenRouterModel(e.target.value);
                }}
                className="studio-input !text-xs"
              >
                {models.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => void handleRunModel()}
              disabled={running || !apiKey.trim()}
              className="btn-ink pressable flex w-full items-center justify-center gap-1.5 py-2 text-xs font-semibold disabled:opacity-45"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{running ? t.ai.runningBtn : t.ai.runBtn}</span>
            </button>

            <p className="m-0 text-[11px] leading-relaxed text-[var(--ink-muted)]">
              {t.landing.privacyNoteBody}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-[var(--radius-control)] border border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] p-3 text-xs text-[var(--status-danger-ink)]"
            >
              {error}
            </div>
          )}

          {output && (
            <div className="surface-card space-y-2.5 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[var(--ink-primary)]">
                  {t.ai.outputTitle}
                </span>
                {task === "draft-clause" && (
                  <IconMorphButton
                    active={insertedFlash}
                    defaultIcon={<Plus className="h-3.5 w-3.5" />}
                    activeIcon={<Check className="h-3.5 w-3.5" />}
                    defaultLabel={t.ai.insertClauseBtn}
                    activeLabel={t.ai.insertedClauseBtn}
                    onClick={handleInsertResult}
                    className="btn-ink px-2.5 py-1 text-[11px] font-semibold"
                  />
                )}
              </div>
              <pre className="max-h-64 overflow-y-auto whitespace-pre-wrap font-sans text-xs leading-relaxed text-[var(--ink-primary)]">
                {output}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
