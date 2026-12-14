import type { RenderedClause } from "../types/contract";

export type DiffTokenType = "equal" | "added" | "removed";

export interface DiffToken {
  type: DiffTokenType;
  text: string;
}

export interface ClauseDiffItem {
  key: string;
  status: "unchanged" | "added" | "removed" | "modified";
  oldNumber?: number;
  newNumber?: number;
  title: string;
  oldTitle?: string;
  tokens: DiffToken[];
  addedWords: number;
  removedWords: number;
}

export interface ContractDiffReport {
  items: ClauseDiffItem[];
  summary: {
    addedClauses: number;
    removedClauses: number;
    modifiedClauses: number;
    unchangedClauses: number;
    addedWords: number;
    removedWords: number;
  };
}

function tokenizeWords(text: string): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  return trimmed.split(/\s+/);
}

/**
 * Word-level Longest Common Subsequence diff.
 * Merges consecutive tokens of the same type for clean visual spans.
 */
export function diffWords(oldText: string, newText: string): DiffToken[] {
  const a = tokenizeWords(oldText);
  const b = tokenizeWords(newText);

  if (a.length === 0 && b.length === 0) return [];
  if (a.length === 0) return [{ type: "added", text: b.join(" ") }];
  if (b.length === 0) return [{ type: "removed", text: a.join(" ") }];

  // Guard for very long texts: fallback to prefix/suffix trimming first
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) {
    start++;
  }
  let endA = a.length - 1;
  let endB = b.length - 1;
  while (endA >= start && endB >= start && a[endA] === b[endB]) {
    endA--;
    endB--;
  }

  const raw: DiffToken[] = [];
  if (start > 0) {
    raw.push({ type: "equal", text: a.slice(0, start).join(" ") });
  }

  const midA = a.slice(start, endA + 1);
  const midB = b.slice(start, endB + 1);
  const m = midA.length;
  const n = midB.length;

  if (m === 0 && n > 0) {
    raw.push({ type: "added", text: midB.join(" ") });
  } else if (n === 0 && m > 0) {
    raw.push({ type: "removed", text: midA.join(" ") });
  } else if (m > 0 && n > 0) {
    const dp: Uint16Array[] = Array.from({ length: m + 1 }, () =>
      new Uint16Array(n + 1)
    );
    for (let i = m - 1; i >= 0; i--) {
      for (let j = n - 1; j >= 0; j--) {
        if (midA[i] === midB[j]) {
          dp[i]![j] = dp[i + 1]![j + 1]! + 1;
        } else {
          dp[i]![j] = Math.max(dp[i + 1]![j]!, dp[i]![j + 1]!);
        }
      }
    }

    let i = 0;
    let j = 0;
    while (i < m && j < n) {
      if (midA[i] === midB[j]) {
        raw.push({ type: "equal", text: midA[i]! });
        i++;
        j++;
      } else if (dp[i + 1]![j]! >= dp[i]![j + 1]!) {
        raw.push({ type: "removed", text: midA[i]! });
        i++;
      } else {
        raw.push({ type: "added", text: midB[j]! });
        j++;
      }
    }
    while (i < m) {
      raw.push({ type: "removed", text: midA[i]! });
      i++;
    }
    while (j < n) {
      raw.push({ type: "added", text: midB[j]! });
      j++;
    }
  }

  if (endA < a.length - 1) {
    raw.push({ type: "equal", text: a.slice(endA + 1).join(" ") });
  }

  // Merge adjacent tokens of the same type
  const merged: DiffToken[] = [];
  for (const tok of raw) {
    if (!tok.text) continue;
    const prev = merged[merged.length - 1];
    if (prev && prev.type === tok.type) {
      prev.text = `${prev.text} ${tok.text}`;
    } else {
      merged.push({ ...tok });
    }
  }
  return merged;
}

export function diffClauses(
  baseline: RenderedClause[],
  current: RenderedClause[]
): ContractDiffReport {
  const baseMap = new Map<string, RenderedClause>();
  for (const c of baseline) baseMap.set(c.key, c);

  const currMap = new Map<string, RenderedClause>();
  for (const c of current) currMap.set(c.key, c);

  const orderedKeys: string[] = [];
  const seen = new Set<string>();
  for (const c of current) {
    if (!seen.has(c.key)) {
      orderedKeys.push(c.key);
      seen.add(c.key);
    }
  }
  for (const c of baseline) {
    if (!seen.has(c.key)) {
      orderedKeys.push(c.key);
      seen.add(c.key);
    }
  }

  const items: ClauseDiffItem[] = [];
  let addedClauses = 0;
  let removedClauses = 0;
  let modifiedClauses = 0;
  let unchangedClauses = 0;
  let totalAddedWords = 0;
  let totalRemovedWords = 0;

  for (const key of orderedKeys) {
    const oldC = baseMap.get(key);
    const newC = currMap.get(key);

    if (!oldC && newC) {
      const fullText = newC.paragraphs.join("\n");
      const wc = tokenizeWords(fullText).length;
      addedClauses++;
      totalAddedWords += wc;
      items.push({
        key,
        status: "added",
        newNumber: newC.number,
        title: newC.title,
        tokens: [{ type: "added", text: fullText }],
        addedWords: wc,
        removedWords: 0,
      });
    } else if (oldC && !newC) {
      const fullText = oldC.paragraphs.join("\n");
      const wc = tokenizeWords(fullText).length;
      removedClauses++;
      totalRemovedWords += wc;
      items.push({
        key,
        status: "removed",
        oldNumber: oldC.number,
        title: oldC.title,
        oldTitle: oldC.title,
        tokens: [{ type: "removed", text: fullText }],
        addedWords: 0,
        removedWords: wc,
      });
    } else if (oldC && newC) {
      const oldText = oldC.paragraphs.join(" ");
      const newText = newC.paragraphs.join(" ");
      const tokens = diffWords(oldText, newText);
      const addedWords = tokens
        .filter((t) => t.type === "added")
        .reduce((s, t) => s + tokenizeWords(t.text).length, 0);
      const removedWords = tokens
        .filter((t) => t.type === "removed")
        .reduce((s, t) => s + tokenizeWords(t.text).length, 0);
      const changed =
        addedWords > 0 || removedWords > 0 || oldC.title !== newC.title;

      if (changed) {
        modifiedClauses++;
        totalAddedWords += addedWords;
        totalRemovedWords += removedWords;
      } else {
        unchangedClauses++;
      }

      items.push({
        key,
        status: changed ? "modified" : "unchanged",
        oldNumber: oldC.number,
        newNumber: newC.number,
        title: newC.title,
        oldTitle: oldC.title,
        tokens,
        addedWords,
        removedWords,
      });
    }
  }

  return {
    items,
    summary: {
      addedClauses,
      removedClauses,
      modifiedClauses,
      unchangedClauses,
      addedWords: totalAddedWords,
      removedWords: totalRemovedWords,
    },
  };
}
