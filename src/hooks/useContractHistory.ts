import { useCallback, useEffect, useState } from "react";
import type { AppLocale, ContractDocument, TemplateId } from "../types/contract";
import { createDocumentFromTemplate } from "../lib/templates";

const DRAFT_STORAGE_KEY = "bozkir-sozlesme-draft-v1";
const BASELINE_STORAGE_KEY = "bozkir-sozlesme-baseline-v1";
const MAX_HISTORY = 40;

interface HistoryState {
  past: ContractDocument[];
  present: ContractDocument;
  future: ContractDocument[];
}

function loadInitialDocument(): ContractDocument {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ContractDocument;
      if (parsed && parsed.templateId && parsed.provider && parsed.protections) {
        return parsed;
      }
    }
  } catch {
    // ignore malformed draft
  }
  return createDocumentFromTemplate("freelance-yazilim");
}

function loadInitialBaseline(fallback: ContractDocument): ContractDocument {
  try {
    const raw = localStorage.getItem(BASELINE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ContractDocument;
      if (parsed && parsed.templateId && parsed.provider) {
        return parsed;
      }
    }
  } catch {
    // ignore
  }
  return structuredClone(fallback);
}

export function useContractHistory() {
  const [history, setHistory] = useState<HistoryState>(() => {
    const initial = loadInitialDocument();
    return { past: [], present: initial, future: [] };
  });

  const [baseline, setBaseline] = useState<ContractDocument>(() =>
    loadInitialBaseline(history.present)
  );

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(history.present));
    } catch {
      // ignore storage errors
    }
  }, [history.present]);

  useEffect(() => {
    try {
      localStorage.setItem(BASELINE_STORAGE_KEY, JSON.stringify(baseline));
    } catch {
      // ignore
    }
  }, [baseline]);

  const updateDocument = useCallback(
    (updater: (prev: ContractDocument) => ContractDocument) => {
      setHistory((prev) => {
        const next = updater(prev.present);
        if (next === prev.present) return prev;
        const past = [...prev.past.slice(-(MAX_HISTORY - 1)), prev.present];
        return { past, present: next, future: [] };
      });
    },
    []
  );

  const loadTemplate = useCallback(
    (templateId: TemplateId, locale: AppLocale = "tr") => {
      const fresh = createDocumentFromTemplate(templateId, locale);
      setHistory((prev) => ({
        past: [...prev.past.slice(-(MAX_HISTORY - 1)), prev.present],
        present: fresh,
        future: [],
      }));
      setBaseline(structuredClone(fresh));
    },
    []
  );

  const replaceDocument = useCallback((doc: ContractDocument, resetBase = false) => {
    setHistory((prev) => ({
      past: [...prev.past.slice(-(MAX_HISTORY - 1)), prev.present],
      present: doc,
      future: [],
    }));
    if (resetBase) {
      setBaseline(structuredClone(doc));
    }
  }, []);

  const undo = useCallback(() => {
    setHistory((prev) => {
      if (prev.past.length === 0) return prev;
      const previous = prev.past[prev.past.length - 1]!;
      return {
        past: prev.past.slice(0, -1),
        present: previous,
        future: [prev.present, ...prev.future.slice(0, MAX_HISTORY - 1)],
      };
    });
  }, []);

  const redo = useCallback(() => {
    setHistory((prev) => {
      if (prev.future.length === 0) return prev;
      const next = prev.future[0]!;
      return {
        past: [...prev.past.slice(-(MAX_HISTORY - 1)), prev.present],
        present: next,
        future: prev.future.slice(1),
      };
    });
  }, []);

  const captureBaseline = useCallback(() => {
    setBaseline(structuredClone(history.present));
  }, [history.present]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTextField =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      if (isTextField) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [undo, redo]);

  return {
    document: history.present,
    baseline,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    updateDocument,
    loadTemplate,
    replaceDocument,
    undo,
    redo,
    captureBaseline,
  };
}
